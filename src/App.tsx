import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CharacterDrawer,
  ContinentDef,
  EquipSlot,
  GameState,
  GearItem,
  HeroClassId,
  NavTab,
  Rarity,
  SettlementDef,
  StageDef,
} from './types/game';
import {
  FANTOMONS,
  QUESTS,
  RARITY_CONFIG,
  RANK_TIERS,
  SKILLS,
  STAGES,
  computeHeroStats,
  createGearItem,
  createInitialState,
  getEnhanceCost,
  getExpForNextLevel,
} from './data/gameData';
import {
  CONTINENTS,
  HIDDEN_CHAOS_CONTINENT,
  PelagosContractDef,
} from './data/worldMapData';
import { sound } from './utils/sound';
import { CharacterStage } from './components/CharacterStage';
import { BottomDock } from './components/BottomDock';
import { BattleArena } from './components/BattleArena';
import { SanctuaryView } from './components/SanctuaryView';
import { QuestsView } from './components/QuestsView';
import { TrialsView } from './components/TrialsView';
import { WorldMap3D } from './components/WorldMap3D';
import {
  ClassModal,
  EquipmentModal,
  FantomonModal,
  OutfitModal,
  ProfileModal,
  SkillModal,
  StatsModal,
} from './components/Modals';

const SAVE_KEY = 'sword_x_staff_save_v1';

function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      equipped: { ...base.equipped, ...(parsed.equipped ?? {}) },
      statsTracker: { ...base.statsTracker, ...(parsed.statsTracker ?? {}) },
      ownedFantomons: { ...base.ownedFantomons, ...(parsed.ownedFantomons ?? {}) },
      skillLevels: { ...base.skillLevels, ...(parsed.skillLevels ?? {}) },
      reclaimedContinents: (parsed.reclaimedContinents ?? base.reclaimedContinents).filter(
        (id) => id !== 'nexus'
      ),
      activatedShrines: Array.isArray(parsed.activatedShrines)
        ? parsed.activatedShrines
        : base.activatedShrines,
      salvagedNodes:
        parsed.salvagedNodes && typeof parsed.salvagedNodes === 'object'
          ? parsed.salvagedNodes
          : base.salvagedNodes,
      completedContracts: Array.isArray(parsed.completedContracts)
        ? parsed.completedContracts
        : base.completedContracts,
      clearedOutposts: Array.isArray(parsed.clearedOutposts)
        ? parsed.clearedOutposts
        : base.clearedOutposts,
      liberatedNodes: Array.isArray(parsed.liberatedNodes)
        ? parsed.liberatedNodes
        : base.liberatedNodes,
      discoveredLore: Array.isArray(parsed.discoveredLore)
        ? parsed.discoveredLore
        : base.discoveredLore,
      smugglerUnlocked: Boolean(parsed.smugglerUnlocked ?? base.smugglerUnlocked),
      currentContinentId:
        parsed.currentContinentId && CONTINENTS.some((c) => c.id === parsed.currentContinentId)
          ? parsed.currentContinentId
          : base.currentContinentId,
    };
  } catch {
    return createInitialState();
  }
}

interface ActiveEncounter extends StageDef {
  continentId?: string;
  encounterLabel?: string;
  contractId?: string;
  outpostId?: string;
  liberateNodeId?: string;
}

export default function App() {
  const [state, setState] = useState<GameState>(loadSavedState);
  const [activeTab, setActiveTab] = useState<NavTab>('map');
  const [selectedSlot, setSelectedSlot] = useState<EquipSlot | null>(null);
  const [drawer, setDrawer] = useState<CharacterDrawer>('none');
  const [showProfile, setShowProfile] = useState(false);
  const [trialStage, setTrialStage] = useState<ActiveEncounter | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    sound.enabled = state.soundEnabled;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  const stats = useMemo(() => computeHeroStats(state), [state]);

  const applyExpAndRewards = useCallback(
    (prev: GameState, addGold: number, addExp: number, addShards: number): GameState => {
      const rank = RANK_TIERS[Math.min(prev.rankIndex, RANK_TIERS.length - 1)];
      const shrineMult = 1 + (prev.activatedShrines?.length ?? 0) * 0.1;
      const scaledGold = Math.round(addGold * shrineMult);
      const scaledExp = Math.round(addExp * shrineMult);

      let lv = prev.level;
      let exp = prev.exp + scaledExp;

      while (lv < rank.cap) {
        const needed = getExpForNextLevel(lv);
        if (exp >= needed) {
          exp -= needed;
          lv += 1;
        } else {
          break;
        }
      }

      if (lv >= rank.cap) {
        exp = Math.min(exp, getExpForNextLevel(lv));
      }

      return {
        ...prev,
        gold: prev.gold + scaledGold,
        starShards: prev.starShards + addShards,
        level: lv,
        exp,
      };
    },
    []
  );

  const handleVictoryRewards = useCallback(
    (rewards: {
      gold: number;
      exp: number;
      shards: number;
      isBoss: boolean;
      stageClearedId?: number;
      droppedGear?: GearItem;
      isTrial?: boolean;
    }) => {
      const defeatedContinentId = trialStage?.continentId;
      const completedContractId = trialStage?.contractId;
      const clearedOutpostId = trialStage?.outpostId;
      const liberatedNodeId = trialStage?.liberateNodeId;
      const encounterLabel = trialStage?.encounterLabel;

      setState((prev) => {
        const updated = applyExpAndRewards(prev, rewards.gold, rewards.exp, rewards.shards);
        const nextHighest =
          rewards.stageClearedId && rewards.stageClearedId >= prev.highestStage
            ? Math.min(STAGES.length, rewards.stageClearedId + 1)
            : prev.highestStage;
        const nextInventory = rewards.droppedGear
          ? [rewards.droppedGear, ...prev.inventory].slice(0, 40)
          : prev.inventory;
        const nextReclaimed =
          defeatedContinentId && !prev.reclaimedContinents.includes(defeatedContinentId)
            ? [...prev.reclaimedContinents, defeatedContinentId]
            : prev.reclaimedContinents;
        const nextContracts =
          completedContractId && !prev.completedContracts.includes(completedContractId)
            ? [...prev.completedContracts, completedContractId]
            : prev.completedContracts;
        const nextOutposts =
          clearedOutpostId && !prev.clearedOutposts.includes(clearedOutpostId)
            ? [...prev.clearedOutposts, clearedOutpostId]
            : prev.clearedOutposts;

        const newlyFreed: string[] = [];
        if (liberatedNodeId) newlyFreed.push(liberatedNodeId);
        if (clearedOutpostId) newlyFreed.push(clearedOutpostId);
        if (completedContractId === 'contract_frostcrown') newlyFreed.push('frostcrown_spire');
        const nextLiberated = Array.from(new Set([...prev.liberatedNodes, ...newlyFreed]));

        return {
          ...updated,
          highestStage: nextHighest,
          inventory: nextInventory,
          reclaimedContinents: nextReclaimed,
          completedContracts: nextContracts,
          clearedOutposts: nextOutposts,
          liberatedNodes: nextLiberated,
          statsTracker: {
            ...updated.statsTracker,
            bosses: updated.statsTracker.bosses + (rewards.isBoss ? 1 : 0),
          },
        };
      });

      if (defeatedContinentId) {
        const allList = [...CONTINENTS, HIDDEN_CHAOS_CONTINENT];
        const c = allList.find((item) => item.id === defeatedContinentId);
        const alreadyHad = state.reclaimedContinents.includes(defeatedContinentId);
        const coreCountAfter =
          state.reclaimedContinents.filter((id) => CONTINENTS.some((item) => item.id === id))
            .length + (!alreadyHad && defeatedContinentId !== 'chaos' ? 1 : 0);

        if (c) {
          if (
            CONTINENTS.length >= 8 &&
            defeatedContinentId !== 'chaos' &&
            !alreadyHad &&
            coreCountAfter >= 8
          ) {
            showToast('All 8 Seals Broken! Hidden Chaos Spire Revealed!');
          } else {
            showToast(`Dominion Reclaimed: ${c.name}!`);
          }
        }
      } else if (encounterLabel) {
        showToast(encounterLabel);
      }
    },
    [
      applyExpAndRewards,
      showToast,
      state.reclaimedContinents,
      trialStage?.continentId,
      trialStage?.contractId,
      trialStage?.outpostId,
      trialStage?.liberateNodeId,
      trialStage?.encounterLabel,
    ]
  );

  const handleKillCount = useCallback(() => {
    setState((prev) => ({
      ...prev,
      statsTracker: { ...prev.statsTracker, kills: prev.statsTracker.kills + 1 },
    }));
  }, []);

  const handleEnhanceSlot = (slot: EquipSlot) => {
    const item = state.equipped[slot];
    const cost = getEnhanceCost(item);
    if (state.gold < cost) return;
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      equipped: {
        ...prev.equipped,
        [slot]: { ...prev.equipped[slot], enhanceLevel: prev.equipped[slot].enhanceLevel + 1 },
      },
      statsTracker: { ...prev.statsTracker, enhances: prev.statsTracker.enhances + 1 },
    }));
  };

  const handleEquipItem = (item: GearItem) => {
    sound.playClick();
    setState((prev) => {
      const oldItem = prev.equipped[item.slot];
      const nextInventory = prev.inventory.filter((g) => g.uid !== item.uid);
      nextInventory.unshift(oldItem);
      return {
        ...prev,
        equipped: { ...prev.equipped, [item.slot]: item },
        inventory: nextInventory.slice(0, 40),
      };
    });
    showToast(`Equipped ${item.name}!`);
  };

  const handleSalvageItem = (uid: string) => {
    sound.playClick();
    setState((prev) => {
      const target = prev.inventory.find((g) => g.uid === uid);
      if (!target) return prev;
      const rar = RARITY_CONFIG[target.rarity];
      return {
        ...prev,
        gold: prev.gold + rar.salvageGold,
        starShards: prev.starShards + rar.salvageShards,
        inventory: prev.inventory.filter((g) => g.uid !== uid),
      };
    });
  };

  const handleSalvageAllLower = () => {
    let count = 0;
    let totalGold = 0;
    let totalShards = 0;
    setState((prev) => {
      const kept: GearItem[] = [];
      prev.inventory.forEach((item) => {
        const rarOrder: Record<Rarity, number> = { common: 1, rare: 2, epic: 3, mythic: 4, celestial: 5 };
        const eq = prev.equipped[item.slot];
        if (rarOrder[item.rarity] < rarOrder[eq.rarity] || item.rarity === 'common') {
          count += 1;
          const rar = RARITY_CONFIG[item.rarity];
          totalGold += rar.salvageGold;
          totalShards += rar.salvageShards;
        } else {
          kept.push(item);
        }
      });
      if (count === 0) return prev;
      sound.playUpgrade();
      return {
        ...prev,
        gold: prev.gold + totalGold,
        starShards: prev.starShards + totalShards,
        inventory: kept,
      };
    });
    return { count, gold: totalGold, shards: totalShards };
  };

  const handleSwitchClass = (cls: HeroClassId) => {
    sound.playUpgrade();
    setState((prev) => ({ ...prev, heroClass: cls }));
    setDrawer('none');
    showToast(`Switched class to ${cls.charAt(0).toUpperCase() + cls.slice(1)}!`);
  };

  const handleUpgradeSkill = (skillId: string) => {
    const unlocked = state.unlockedSkills.includes(skillId);
    const sk = SKILLS.find((s) => s.id === skillId);
    if (!sk) return;
    const lv = state.skillLevels[skillId] ?? 1;
    const cost = unlocked ? 180 * lv : sk.unlockCostGold;
    if (state.gold < cost) return;
    sound.playUpgrade();

    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      unlockedSkills: unlocked ? prev.unlockedSkills : [...prev.unlockedSkills, skillId],
      skillLevels: {
        ...prev.skillLevels,
        [skillId]: unlocked ? lv + 1 : 1,
      },
    }));
  };

  const handleToggleEquipSkill = (skillId: string) => {
    sound.playClick();
    setState((prev) => {
      const exists = prev.equippedSkills.includes(skillId);
      if (exists) {
        if (prev.equippedSkills.length <= 1) return prev;
        return { ...prev, equippedSkills: prev.equippedSkills.filter((id) => id !== skillId) };
      }
      const next = [...prev.equippedSkills, skillId].slice(-4);
      return { ...prev, equippedSkills: next };
    });
  };

  const handleSelectFantomon = (id: string) => {
    sound.playClick();
    setState((prev) => ({ ...prev, activeFantomonId: id }));
  };

  const handleTrainFantomon = (id: string) => {
    const lv = state.ownedFantomons[id] ?? 1;
    const cost = 220 * lv;
    if (state.gold < cost) return;
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      ownedFantomons: { ...prev.ownedFantomons, [id]: lv + 1 },
    }));
  };

  const handlePromoteRank = () => {
    const rank = RANK_TIERS[Math.min(state.rankIndex, RANK_TIERS.length - 1)];
    if (state.level < rank.cap || state.rankIndex >= RANK_TIERS.length - 1) return;
    sound.playUpgrade();
    setState((prev) => ({ ...prev, rankIndex: prev.rankIndex + 1 }));
    showToast(`Promoted to ${RANK_TIERS[state.rankIndex + 1].name}!`);
  };

  const handleCollectIdle = (gold: number, exp: number) => {
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, gold, exp, 0),
      lastIdleCollectAt: Date.now(),
    }));
    showToast(`Collected ${gold} Gold & ${exp} EXP!`);
  };

  const handleSummonGear = (count: 1 | 5): GearItem[] | null => {
    const cost = count === 5 ? 110 : 25;
    if (state.starShards < cost) return null;
    sound.playUpgrade();

    const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
    const pulled: GearItem[] = Array.from({ length: count }, (_, idx) => {
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const roll = Math.random();
      let rarity: Rarity = 'rare';
      if (count === 5 && idx === 0) {
        rarity = roll > 0.72 ? 'celestial' : 'mythic';
      } else {
        rarity = roll > 0.9 ? 'celestial' : roll > 0.65 ? 'mythic' : roll > 0.28 ? 'epic' : 'rare';
      }
      return createGearItem(slot, rarity, Math.max(2, Math.floor(state.level / 3)));
    });

    setState((prev) => ({
      ...prev,
      starShards: prev.starShards - cost,
      inventory: [...pulled, ...prev.inventory].slice(0, 40),
      statsTracker: { ...prev.statsTracker, summons: prev.statsTracker.summons + count },
    }));
    return pulled;
  };

  const handleSummonFantomon = (): { id: string; isNew: boolean } | null => {
    if (state.starShards < 40) return null;
    sound.playUpgrade();
    const picked = FANTOMONS[Math.floor(Math.random() * FANTOMONS.length)];
    const isNew = !(state.ownedFantomons[picked.id] > 0);

    setState((prev) => ({
      ...prev,
      starShards: prev.starShards - 40,
      ownedFantomons: {
        ...prev.ownedFantomons,
        [picked.id]: (prev.ownedFantomons[picked.id] ?? 0) + 1,
      },
      statsTracker: { ...prev.statsTracker, summons: prev.statsTracker.summons + 1 },
    }));
    return { id: picked.id, isNew };
  };

  const handleClaimQuest = (questId: string) => {
    const q = QUESTS.find((item) => item.id === questId);
    if (!q || state.claimedQuests.includes(questId)) return;
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, q.rewardGold, q.rewardExp, q.rewardShards),
      claimedQuests: [...prev.claimedQuests, questId],
    }));
    showToast(`Claimed ${q.title} rewards!`);
  };

  const handleChallengeBoss = (stage: StageDef) => {
    sound.playSkill('dual');
    setTrialStage(stage);
    setActiveTab('portal');
  };

  const handleTravelToContinent = (continentId: string) => {
    setState((prev) => ({ ...prev, currentContinentId: continentId }));
  };

  const handleUseContinentFunction = (continent: ContinentDef) => {
    const fn = continent.specialFunction;
    if (!fn || state.currentContinentId !== continent.id) return;
    if (state.gold < fn.goldCost) {
      showToast(`Need ${fn.goldCost} Gold!`);
      return;
    }

    if (fn.id === 'sunforge_temper') {
      const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
      const pickedSlot = slots[Math.floor(Math.random() * slots.length)];
      const itemName = state.equipped[pickedSlot].name;
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - fn.goldCost,
        equipped: {
          ...prev.equipped,
          [pickedSlot]: {
            ...prev.equipped[pickedSlot],
            enhanceLevel: prev.equipped[pickedSlot].enhanceLevel + 1,
          },
        },
        statsTracker: { ...prev.statsTracker, enhances: prev.statsTracker.enhances + 1 },
      }));
      showToast(`Sunforge Tempered: ${itemName} +1!`);
    } else if (fn.id === 'tidal_charter') {
      sound.playUpgrade();
      setState((prev) => ({
        ...applyExpAndRewards(prev, 0, 220, 18),
        gold: prev.gold - fn.goldCost,
      }));
      showToast('Astral Harbor Trade: +18 Star Shards & +220 EXP!');
    }
  };

  const handleBattleContinent = (continent: ContinentDef) => {
    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: continent.id }));
    setTrialStage({
      id: 99,
      code: continent.name.slice(0, 4).toUpperCase(),
      name: continent.name,
      biome: continent.biome,
      recommendedCp: continent.recommendedCp,
      enemyName: `${continent.regionTitle} Stalker`,
      bossName: `${continent.harbingerName}, ${continent.harbingerTitle.replace('Harbinger · ', '')}`,
      enemyHp: Math.max(700, Math.round(continent.recommendedCp * 0.14)),
      enemyAtk: Math.max(45, Math.round(continent.recommendedCp * 0.008)),
      goldReward: Math.max(300, Math.round(continent.recommendedCp * 0.04)),
      expReward: Math.max(220, Math.round(continent.recommendedCp * 0.03)),
      shardReward: 12,
      continentId: continent.id,
    });
    setActiveTab('portal');
  };

  const handleEnterDungeon = (settlement: SettlementDef) => {
    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    const cp = settlement.recommendedCp ?? 16500;
    setTrialStage({
      id: 6,
      code: 'FROS',
      name: settlement.name,
      biome: 'shrine',
      recommendedCp: cp,
      enemyName: 'Glacial Yeti',
      bossName: settlement.bossName ?? 'Valkor, Frostcrown Warden',
      enemyHp: Math.round(cp * 0.14),
      enemyAtk: Math.round(cp * 0.008),
      goldReward: 340,
      expReward: 240,
      shardReward: 14,
      contractId: 'contract_frostcrown',
      liberateNodeId: settlement.id,
      encounterLabel: `${settlement.name} Liberated!`,
    });
    setActiveTab('portal');
  };

  const handleStartEscort = (settlement: SettlementDef) => {
    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    const cp = settlement.tier === 'settlement' ? 8500 : 11500;
    setTrialStage({
      id: 4,
      code: 'ESCT',
      name: `${settlement.name} Route`,
      biome: 'ruins',
      recommendedCp: cp,
      enemyName: 'Corsair Sea-Raider',
      bossName: `${settlement.name} Ambush Captain`,
      enemyHp: Math.round(cp * 0.13),
      enemyAtk: Math.round(cp * 0.0075),
      goldReward: 170,
      expReward: 130,
      shardReward: 7,
      encounterLabel: `${settlement.name} Trade Route Secured!`,
    });
    setActiveTab('portal');
  };

  const handleUseHubMarket = (settlement: SettlementDef) => {
    if (state.currentContinentId !== 'water') {
      showToast('Travel to Pelagos first!');
      return;
    }

    if (settlement.id === 'valenport') {
      if (state.gold < 300) {
        showToast('Need 300 Gold!');
        return;
      }
      sound.playUpgrade();
      setState((prev) => ({
        ...applyExpAndRewards(prev, 0, 220, 18),
        gold: prev.gold - 300,
      }));
      showToast('Valenport Charter: +18 Star Shards & +220 EXP!');
    } else if (settlement.id === 'reef_trade_city') {
      if (state.gold < 280) {
        showToast('Need 280 Gold!');
        return;
      }
      const activePet = FANTOMONS.find((f) => f.id === state.activeFantomonId);
      const curLv = state.ownedFantomons[state.activeFantomonId] ?? 1;
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - 280,
        ownedFantomons: {
          ...prev.ownedFantomons,
          [prev.activeFantomonId]: curLv + 1,
        },
      }));
      showToast(`Pearl Nursery: ${activePet?.name ?? 'Fantomon'} grew to Lv.${curLv + 1}!`);
    } else if (settlement.id === 'solstice_harbor') {
      if (state.gold < 320) {
        showToast('Need 320 Gold!');
        return;
      }
      const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const rarity: Rarity = Math.random() > 0.7 ? 'mythic' : 'epic';
      const forged = createGearItem(slot, rarity, Math.max(3, Math.floor(state.level / 2)));
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - 320,
        inventory: [forged, ...prev.inventory].slice(0, 40),
        statsTracker: { ...prev.statsTracker, summons: prev.statsTracker.summons + 1 },
      }));
      showToast(`Solstice Armory Forged: ${forged.name} (+${forged.enhanceLevel})!`);
    }
  };

  const handleActivateShrine = (settlement: SettlementDef) => {
    if (state.activatedShrines.includes(settlement.id)) {
      showToast('Tide Shrine blessing is already active!');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, 0, 150, 10),
      activatedShrines: [...prev.activatedShrines, settlement.id],
    }));
    showToast(`Awakened ${settlement.name}! +10% Gold & EXP permanently!`);
  };

  const handleSalvageWreck = (settlement: SettlementDef) => {
    const now = Date.now();
    const last = state.salvagedNodes[settlement.id] ?? 0;
    const remMs = 90_000 - (now - last);
    if (remMs > 0) {
      showToast(`Salvage recovers in ${Math.ceil(remMs / 1000)}s`);
      return;
    }
    const foundGold = 240 + Math.floor(Math.random() * 140);
    const foundShards = 6 + Math.floor(Math.random() * 5);
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, foundGold, 60, foundShards),
      salvagedNodes: { ...prev.salvagedNodes, [settlement.id]: now },
    }));
    showToast(`Salvaged ${settlement.name}: +${foundGold}g & +${foundShards} Star Shards!`);
  };

  const handleInteractSmuggler = (action: 'unlock' | 'raid' | 'buy') => {
    if (action === 'unlock') {
      if (state.gold < 150) {
        showToast('Need 150 Gold to charter a sloop!');
        return;
      }
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - 150,
        smugglerUnlocked: true,
      }));
      showToast("Chartered stealth sloop! Smuggler's Cove unlocked!");
    } else if (action === 'buy') {
      if (!state.smugglerUnlocked) return;
      if (state.gold < 240) {
        showToast('Need 240 Gold!');
        return;
      }
      const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const rarity: Rarity = Math.random() > 0.65 ? 'mythic' : 'epic';
      const relic = createGearItem(slot, rarity, Math.max(3, Math.floor(state.level / 2) + 1));
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - 240,
        inventory: [relic, ...prev.inventory].slice(0, 40),
      }));
      showToast(`Black-Market Relic: ${relic.name} (+${relic.enhanceLevel})!`);
    } else {
      sound.playSkill('dual');
      setMapExpanded(false);
      setState((prev) => ({ ...prev, currentContinentId: 'water' }));
      setTrialStage({
        id: 5,
        code: 'COVE',
        name: "Smuggler's Cove",
        biome: 'ruins',
        recommendedCp: 12000,
        enemyName: 'Corsair Cutthroat',
        bossName: 'Captain Marlowe, Black-Sail',
        enemyHp: 1580,
        enemyAtk: 96,
        goldReward: 260,
        expReward: 180,
        shardReward: 11,
        encounterLabel: "Smuggler's Cove Plundered!",
      });
      setActiveTab('portal');
    }
  };

  const handleRunContract = (contract: PelagosContractDef) => {
    if (state.completedContracts.includes(contract.id)) return;

    if (contract.kind === 'supply') {
      const cost = contract.goldCost ?? 180;
      if (state.gold < cost) {
        showToast(`Need ${cost} Gold to fund this shipment!`);
        return;
      }
      sound.playUpgrade();
      setState((prev) => ({
        ...applyExpAndRewards(prev, contract.rewardGold, contract.rewardExp, contract.rewardShards),
        gold: prev.gold - cost,
        completedContracts: [...prev.completedContracts, contract.id],
      }));
      showToast(`Contract Complete: ${contract.title}!`);
      return;
    }

    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    setTrialStage({
      id: contract.kind === 'dungeon' ? 6 : 4,
      code: contract.kind === 'dungeon' ? 'FROS' : 'CNTR',
      name: contract.hubName,
      biome: contract.kind === 'dungeon' ? 'shrine' : 'ruins',
      recommendedCp: contract.recommendedCp,
      enemyName: contract.enemyName ?? 'Pelagos Raider',
      bossName: contract.bossName ?? contract.hubName,
      enemyHp: Math.round(contract.recommendedCp * 0.14),
      enemyAtk: Math.round(contract.recommendedCp * 0.008),
      goldReward: Math.max(120, Math.round(contract.rewardGold / 3.5)),
      expReward: Math.max(90, Math.round(contract.rewardExp / 3.5)),
      shardReward: Math.max(4, Math.round(contract.rewardShards / 2)),
      contractId: contract.id,
      outpostId: contract.id === 'contract_ashenfang' ? 'outpost_ashen_fang' : undefined,
      liberateNodeId:
        contract.id === 'contract_frostcrown'
          ? 'frostcrown_spire'
          : contract.id === 'contract_ashenfang'
          ? 'outpost_ashen_fang'
          : undefined,
      encounterLabel: `Contract Complete: ${contract.title}!`,
    });
    setActiveTab('portal');
  };

  const handleRaidOutpost = (settlement: SettlementDef) => {
    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    const cp = settlement.recommendedCp ?? 10000;
    setTrialStage({
      id: cp >= 14000 ? 6 : cp >= 10000 ? 5 : 4,
      code: 'CAMP',
      name: settlement.name,
      biome: cp >= 13000 ? 'shrine' : 'ruins',
      recommendedCp: cp,
      enemyName: 'Eclipse Shadow-Raider',
      bossName: settlement.bossName ?? settlement.name,
      enemyHp: Math.round(cp * 0.14),
      enemyAtk: Math.round(cp * 0.008),
      goldReward: Math.max(150, Math.round(cp * 0.015)),
      expReward: Math.max(110, Math.round(cp * 0.011)),
      shardReward: cp >= 14000 ? 10 : 7,
      outpostId: settlement.id,
      liberateNodeId: settlement.id,
      contractId: settlement.id === 'outpost_ashen_fang' ? 'contract_ashenfang' : undefined,
      encounterLabel: `${settlement.name} Purged!`,
    });
    setActiveTab('portal');
  };

  const handleLiberateNode = (settlement: SettlementDef) => {
    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    const cp = settlement.recommendedCp ?? (settlement.tier === 'city' ? 12000 : 8500);
    setTrialStage({
      id: cp >= 13000 ? 6 : cp >= 9500 ? 5 : 4,
      code: settlement.tier === 'city' ? 'CITY' : 'TOWN',
      name: settlement.name,
      biome: cp >= 12000 ? 'shrine' : 'ruins',
      recommendedCp: cp,
      enemyName: settlement.tier === 'city' ? 'Abyssal Vanguard' : 'Darkness Occupier',
      bossName: settlement.bossName ?? `${settlement.name} Warlord`,
      enemyHp: Math.round(cp * 0.14),
      enemyAtk: Math.round(cp * 0.008),
      goldReward: Math.max(160, Math.round(cp * 0.016)),
      expReward: Math.max(120, Math.round(cp * 0.012)),
      shardReward: settlement.tier === 'city' ? 12 : 8,
      liberateNodeId: settlement.id,
      encounterLabel: `${settlement.name} Liberated!`,
    });
    setActiveTab('portal');
  };

  const handleReadLore = (settlement: SettlementDef) => {
    if (state.discoveredLore.includes(settlement.id)) {
      showToast(`Chronicle already recorded from ${settlement.name}.`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, 0, 160, 12),
      discoveredLore: [...prev.discoveredLore, settlement.id],
    }));
    showToast(`Discovered Lore: First Tide Covenant! (+12 Star Shards, +160 EXP)`);
  };

  const handleDefendPrologue = () => {
    sound.playSkill('dual');
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    const cp = 5800;
    setTrialStage({
      id: 3,
      code: 'PRLG',
      name: 'Valenport Siege',
      biome: 'ruins',
      recommendedCp: cp,
      enemyName: 'Darkness Siegebreaker',
      bossName: 'Siegebreaker Vorn',
      enemyHp: Math.round(cp * 0.14),
      enemyAtk: Math.round(cp * 0.008),
      goldReward: 180,
      expReward: 140,
      shardReward: 10,
      liberateNodeId: 'valenport_prologue',
      encounterLabel: 'Valenport Defended! Frontline Advancing!',
    });
    setActiveTab('portal');
  };

  const canUpgradeAnySkill = SKILLS.some((s) => {
    const unlocked = state.unlockedSkills.includes(s.id);
    const lv = state.skillLevels[s.id] ?? 1;
    const cost = unlocked ? 180 * lv : s.unlockCostGold;
    return state.gold >= cost;
  });

  const canUpgradeFantomon = Object.entries(state.ownedFantomons).some(
    ([, lv]) => state.gold >= 220 * lv
  );

  const hasQuestAlert = QUESTS.some((q) => {
    if (state.claimedQuests.includes(q.id)) return false;
    const metricVal =
      q.metric === 'kills'
        ? state.statsTracker.kills
        : q.metric === 'enhances'
        ? state.statsTracker.enhances
        : q.metric === 'summons'
        ? state.statsTracker.summons
        : q.metric === 'bosses'
        ? state.statsTracker.bosses
        : state.highestStage;
    return metricVal >= q.target;
  });

  const hasSanctuaryAlert = Date.now() - state.lastIdleCollectAt > 30 * 1000;

  const renderRightWorkspace = () => {
    if (activeTab === 'map' || activeTab === 'character') {
      return (
        <WorldMap3D
          currentContinentId={state.currentContinentId}
          reclaimedContinents={state.reclaimedContinents}
          activatedShrines={state.activatedShrines}
          salvagedNodes={state.salvagedNodes}
          completedContracts={state.completedContracts}
          clearedOutposts={state.clearedOutposts}
          liberatedNodes={state.liberatedNodes}
          discoveredLore={state.discoveredLore}
          smugglerUnlocked={state.smugglerUnlocked}
          heroClass={state.heroClass}
          combatPower={stats.combatPower}
          gold={state.gold}
          isExpanded={mapExpanded}
          onToggleExpand={() => setMapExpanded((v) => !v)}
          onTravelToContinent={handleTravelToContinent}
          onBattleContinent={handleBattleContinent}
          onUseContinentFunction={handleUseContinentFunction}
          onEnterDungeon={handleEnterDungeon}
          onStartEscort={handleStartEscort}
          onUseHubMarket={handleUseHubMarket}
          onActivateShrine={handleActivateShrine}
          onSalvageWreck={handleSalvageWreck}
          onInteractSmuggler={handleInteractSmuggler}
          onRunContract={handleRunContract}
          onRaidOutpost={handleRaidOutpost}
          onLiberateNode={handleLiberateNode}
          onReadLore={handleReadLore}
          onDefendPrologue={handleDefendPrologue}
        />
      );
    }
    if (activeTab === 'tome') {
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('tome')}
              className="px-3.5 py-1.5 rounded-xl bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold font-pixel"
            >
              Quests
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('arena')}
              className="px-3.5 py-1.5 rounded-xl bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white text-xs font-extrabold font-pixel"
            >
              Boss Trials
            </button>
          </div>
          <QuestsView state={state} onClaimQuest={handleClaimQuest} />
        </div>
      );
    }
    if (activeTab === 'sanctuary') {
      return (
        <SanctuaryView
          state={state}
          onCollectIdle={handleCollectIdle}
          onSummonGear={handleSummonGear}
          onSummonFantomon={handleSummonFantomon}
          onEquipItem={handleEquipItem}
          onSalvageAllLower={handleSalvageAllLower}
        />
      );
    }
    if (activeTab === 'arena') {
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('tome')}
              className="px-3.5 py-1.5 rounded-xl bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white text-xs font-extrabold font-pixel"
            >
              Quests
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('arena')}
              className="px-3.5 py-1.5 rounded-xl bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold font-pixel"
            >
              Boss Trials
            </button>
          </div>
          <TrialsView
            stats={stats}
            highestStage={state.highestStage}
            onChallengeBoss={handleChallengeBoss}
          />
        </div>
      );
    }
    return (
      <BattleArena
        state={state}
        stats={stats}
        trialStage={trialStage}
        onExitTrial={() => setTrialStage(null)}
        onToggleAuto={() => setState((p) => ({ ...p, autoBattle: !p.autoBattle }))}
        onSelectStage={(stageId) => {
          setTrialStage(null);
          setState((p) => ({ ...p, currentStage: Math.max(1, Math.min(STAGES.length, stageId)) }));
        }}
        onVictoryRewards={handleVictoryRewards}
        onKillCount={handleKillCount}
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#131720] bg-halftone-dark text-[#EEF2F7] pb-24 lg:pb-8">
      {/* Subtle Desktop Top Title Strip */}
      <header className="hidden lg:flex max-w-7xl mx-auto px-6 pt-5 pb-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-lg font-extrabold tracking-tight font-pixel text-white">
            Sword X Staff
          </span>
          <span className="text-xs font-semibold text-slate-400">
            {[...CONTINENTS, HIDDEN_CHAOS_CONTINENT].find((c) => c.id === state.currentContinentId)
              ?.name ?? 'Aethelis'}{' '}
            ·{' '}
            {
              state.reclaimedContinents.filter((id) =>
                CONTINENTS.some((item) => item.id === id)
              ).length
            }
            /{CONTINENTS.length} Shrines
          </span>
        </div>
        <div className="flex items-center gap-5 text-xs font-bold font-pixel text-slate-400">
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={activeTab === 'map' || activeTab === 'character' ? 'text-sky-300' : 'hover:text-[#B9D86A]'}
          >
            3D World Map
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('portal')}
            className={activeTab === 'portal' ? 'text-[#B9D86A]' : 'hover:text-[#B9D86A]'}
          >
            Adventure
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sanctuary')}
            className={activeTab === 'sanctuary' ? 'text-pink-300' : 'hover:text-[#B9D86A]'}
          >
            Sanctuary
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tome')}
            className={activeTab === 'tome' ? 'text-[#B9D86A]' : 'hover:text-[#B9D86A]'}
          >
            Quests
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('arena')}
            className={activeTab === 'arena' ? 'text-amber-300' : 'hover:text-[#B9D86A]'}
          >
            Trials
          </button>
        </div>
      </header>

      {/* Main Responsive Layout */}
      <main className="max-w-xl mx-auto lg:max-w-7xl lg:px-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Left Column (Character Showcase on Desktop, or Hero Tab on Mobile) */}
        <div className="lg:col-span-5">
          <div className={activeTab === 'character' ? 'block' : 'hidden lg:block'}>
            <CharacterStage
              state={state}
              stats={stats}
              onSelectSlot={(slot) => {
                sound.playClick();
                setSelectedSlot(slot);
              }}
              onOpenSkill={() => {
                sound.playClick();
                setDrawer('skill');
              }}
              onOpenClass={() => {
                sound.playClick();
                setDrawer('class');
              }}
              onOpenFantomon={() => {
                sound.playClick();
                setDrawer('fantomon');
              }}
              onOpenOutfit={() => {
                sound.playClick();
                setDrawer('outfit');
              }}
              onOpenStatsDetail={() => {
                sound.playClick();
                setDrawer('stats');
              }}
              onOpenProfile={() => {
                sound.playClick();
                setShowProfile(true);
              }}
              onPromoteRank={handlePromoteRank}
              onNavigate={(tab) => {
                sound.playClick();
                setActiveTab(tab);
              }}
              onToggleSound={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              canUpgradeAnySkill={canUpgradeAnySkill}
              canUpgradeFantomon={canUpgradeFantomon}
            />
          </div>

          <BottomDock
            activeTab={activeTab}
            onSelectTab={(tab) => {
              sound.playClick();
              setActiveTab(tab);
            }}
            heroClass={state.heroClass}
            outfitId={state.outfitId}
            hasSanctuaryAlert={hasSanctuaryAlert}
            hasQuestAlert={hasQuestAlert}
          />
        </div>

        {/* Right Column (Always Live on Desktop; Tabbed on Mobile when not on Character tab) */}
        <div
          className={`lg:col-span-7 px-3 pt-3 lg:px-0 lg:pt-0 ${
            activeTab === 'character' ? 'hidden lg:block' : 'block'
          }`}
        >
          {renderRightWorkspace()}
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#10141C] text-[#B9D86A] text-xs font-bold font-pixel shadow-xl border-2 border-[#B9D86A] pointer-events-none">
          {toast}
        </div>
      )}

      {/* Interactive Modals */}
      {selectedSlot && (
        <EquipmentModal
          slot={selectedSlot}
          state={state}
          onClose={() => setSelectedSlot(null)}
          onEnhance={handleEnhanceSlot}
          onEquip={handleEquipItem}
          onSalvage={handleSalvageItem}
        />
      )}

      {drawer === 'class' && (
        <ClassModal state={state} onClose={() => setDrawer('none')} onSwitchClass={handleSwitchClass} />
      )}

      {drawer === 'skill' && (
        <SkillModal
          state={state}
          onClose={() => setDrawer('none')}
          onUpgradeSkill={handleUpgradeSkill}
          onToggleEquipSkill={handleToggleEquipSkill}
        />
      )}

      {drawer === 'fantomon' && (
        <FantomonModal
          state={state}
          onClose={() => setDrawer('none')}
          onSelectFantomon={handleSelectFantomon}
          onTrainFantomon={handleTrainFantomon}
        />
      )}

      {drawer === 'outfit' && (
        <OutfitModal
          state={state}
          onClose={() => setDrawer('none')}
          onSelectOutfit={(id) => {
            sound.playClick();
            setState((p) => ({ ...p, outfitId: id }));
          }}
        />
      )}

      {drawer === 'stats' && (
        <StatsModal stats={stats} state={state} onClose={() => setDrawer('none')} />
      )}

      {showProfile && (
        <ProfileModal
          state={state}
          onClose={() => setShowProfile(false)}
          onRename={(name) => setState((p) => ({ ...p, heroName: name }))}
          onResetSave={() => {
            const fresh = createInitialState();
            setState(fresh);
            setTrialStage(null);
            showToast('Started a fresh adventure!');
          }}
        />
      )}
    </div>
  );
}
