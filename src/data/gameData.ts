import {
  ComputedStats,
  EquipSlot,
  FantomonDef,
  GameState,
  GearItem,
  HeroClassId,
  OutfitAppearance,
  QuestDef,
  Rarity,
  SkillDef,
  StageDef,
} from '../types/game';

export const RANK_TIERS = [
  { name: 'Novice', cap: 20, bonusMult: 1.0, badgeColor: '#64748B' },
  { name: 'Adept', cap: 40, bonusMult: 1.15, badgeColor: '#3B82F6' },
  { name: 'Vanguard', cap: 60, bonusMult: 1.32, badgeColor: '#8B5CF6' },
  { name: 'Expert I', cap: 80, bonusMult: 1.55, badgeColor: '#7C3AED' },
  { name: 'Master', cap: 100, bonusMult: 1.85, badgeColor: '#D97706' },
  { name: 'Celestial', cap: 120, bonusMult: 2.25, badgeColor: '#E11D48' },
];

export const HERO_CLASSES: Record<
  HeroClassId,
  {
    id: HeroClassId;
    name: string;
    subtitle: string;
    primaryWeapon: string;
    accentColor: string;
    crestBg: string;
    description: string;
    statWeights: { atk: number; def: number; hp: number; spd: number; crit: number };
  }
> = {
  sorcerer: {
    id: 'sorcerer',
    name: 'Sorcerer',
    subtitle: 'Staff & Grimoire',
    primaryWeapon: 'Astral Staff',
    accentColor: '#4B8BF4',
    crestBg: 'from-sky-400/30 to-blue-500/10',
    description: 'Channels luminous astral spells through sun-forged staves and floating grimoires.',
    statWeights: { atk: 1.18, def: 0.92, hp: 0.96, spd: 1.08, crit: 12 },
  },
  bladewarden: {
    id: 'bladewarden',
    name: 'Bladewarden',
    subtitle: 'Greatsword & Aegis',
    primaryWeapon: 'Runic Greatsword',
    accentColor: '#E05252',
    crestBg: 'from-rose-400/30 to-amber-500/10',
    description: 'Commands heavy crimson steel with unbreakable guard and devastating cleave combos.',
    statWeights: { atk: 1.08, def: 1.24, hp: 1.22, spd: 0.94, crit: 10 },
  },
  spellblade: {
    id: 'spellblade',
    name: 'Spellblade',
    subtitle: 'Sword × Staff Dual',
    primaryWeapon: 'Twin Runeblade & Focus',
    accentColor: '#8B5CF6',
    crestBg: 'from-violet-400/30 to-amber-400/15',
    description: 'Masters the true Sword × Staff union, weaving rapid blade arcs with starfall magic.',
    statWeights: { atk: 1.15, def: 1.06, hp: 1.06, spd: 1.16, crit: 16 },
  },
};

export const RARITY_CONFIG: Record<
  Rarity,
  { label: string; ring: string; bg: string; text: string; mult: number; salvageGold: number; salvageShards: number }
> = {
  common: {
    label: 'Common',
    ring: 'border-slate-400',
    bg: 'bg-slate-700',
    text: 'text-slate-300',
    mult: 1.0,
    salvageGold: 120,
    salvageShards: 2,
  },
  rare: {
    label: 'Rare',
    ring: 'border-sky-400',
    bg: 'bg-sky-950',
    text: 'text-sky-300',
    mult: 1.28,
    salvageGold: 280,
    salvageShards: 5,
  },
  epic: {
    label: 'Epic',
    ring: 'border-violet-400',
    bg: 'bg-violet-950',
    text: 'text-violet-300',
    mult: 1.62,
    salvageGold: 620,
    salvageShards: 10,
  },
  mythic: {
    label: 'Mythic',
    ring: 'border-[#E8793A]',
    bg: 'bg-orange-950',
    text: 'text-orange-300',
    mult: 2.1,
    salvageGold: 1400,
    salvageShards: 22,
  },
  celestial: {
    label: 'Celestial',
    ring: 'border-amber-300',
    bg: 'bg-amber-950',
    text: 'text-amber-300',
    mult: 2.75,
    salvageGold: 3200,
    salvageShards: 45,
  },
};

export const SKILLS: SkillDef[] = [
  {
    id: 'astral_bolt',
    name: 'Astral Starfall',
    affinity: 'staff',
    description: 'Calls down 3 concentrated star-shards onto enemies.',
    cooldownSec: 4,
    powerMultiplier: 1.75,
    hits: 3,
    color: '#4B8BF4',
    unlockCostGold: 0,
  },
  {
    id: 'crimson_cleave',
    name: 'Crimson Cleave',
    affinity: 'sword',
    description: 'Sweeps a blazing greatsword arc for massive single-target burst.',
    cooldownSec: 5,
    powerMultiplier: 2.35,
    hits: 1,
    color: '#E05252',
    unlockCostGold: 0,
  },
  {
    id: 'grimoire_ward',
    name: 'Sanctuary Bloom',
    affinity: 'staff',
    description: 'Restores 22% Max HP and blasts nearby foes with radiant light.',
    cooldownSec: 8,
    powerMultiplier: 1.2,
    healPercent: 22,
    hits: 1,
    color: '#22C55E',
    unlockCostGold: 0,
  },
  {
    id: 'sword_x_staff',
    name: 'Crossed Eclipse',
    affinity: 'dual',
    description: 'Signature Sword × Staff finisher striking 4 times with astral steel.',
    cooldownSec: 7,
    powerMultiplier: 3.1,
    hits: 4,
    color: '#8B5CF6',
    unlockCostGold: 0,
  },
  {
    id: 'tempest_flurry',
    name: 'Gale Blade Dance',
    affinity: 'sword',
    description: 'Unleashes 5 rapid gale-infused sword strikes.',
    cooldownSec: 6,
    powerMultiplier: 2.6,
    hits: 5,
    color: '#F59E0B',
    unlockCostGold: 1500,
  },
  {
    id: 'sunfire_meteor',
    name: 'Solar Meteor',
    affinity: 'staff',
    description: 'Summons a blazing sun-gem meteor that crushes stage bosses.',
    cooldownSec: 9,
    powerMultiplier: 3.6,
    hits: 2,
    color: '#EA580C',
    unlockCostGold: 2400,
  },
];

export const FANTOMONS: FantomonDef[] = [
  {
    id: 'lumihorn',
    name: 'Lumihorn',
    title: 'Twilight Spirit Fox',
    element: 'Astral',
    description: 'A playful horned spirit that amplifies arcane flow and quickens strides.',
    atkBonusPct: 12,
    defBonusPct: 6,
    hpBonusPct: 8,
    spdBonusPct: 14,
    critBonusPct: 4,
    bubbleText: 'Ready!',
    primaryColor: '#A78BFA',
    accentColor: '#DDD6FE',
  },
  {
    id: 'emberkit',
    name: 'Emberkit',
    title: 'Sunflare Lynx',
    element: 'Ember',
    description: 'A fiery companion whose sparks sharpen every sword strike and spell.',
    atkBonusPct: 18,
    defBonusPct: 4,
    hpBonusPct: 6,
    spdBonusPct: 8,
    critBonusPct: 8,
    bubbleText: 'Fierce!',
    primaryColor: '#F97316',
    accentColor: '#FED7AA',
  },
  {
    id: 'mossbear',
    name: 'Bramblecub',
    title: 'Meadow Guardian',
    element: 'Verdant',
    description: 'Sturdy woodland spirit that shields its master with ancient bark.',
    atkBonusPct: 6,
    defBonusPct: 20,
    hpBonusPct: 22,
    spdBonusPct: 4,
    critBonusPct: 2,
    bubbleText: 'Guard!',
    primaryColor: '#22C55E',
    accentColor: '#BBF7D0',
  },
  {
    id: 'zephyrowl',
    name: 'Aeroowl',
    title: 'Skycrest Sage',
    element: 'Gale',
    description: 'Glides above the meadow, accelerating cooldown tempo and precision.',
    atkBonusPct: 10,
    defBonusPct: 10,
    hpBonusPct: 10,
    spdBonusPct: 22,
    critBonusPct: 6,
    bubbleText: 'Swift!',
    primaryColor: '#38BDF8',
    accentColor: '#BAE6FD',
  },
];

export const OUTFITS: OutfitAppearance[] = [
  {
    id: 'blossom_noble',
    name: 'Blossom Noble',
    hairColor: '#F3F4F6',
    cloakColor: '#B91C1C',
    tunicColor: '#1E293B',
    accessory: 'blossom',
    earStyle: 'fox',
  },
  {
    id: 'azure_scholar',
    name: 'Azure Scholar',
    hairColor: '#E0F2FE',
    cloakColor: '#2563EB',
    tunicColor: '#1E293B',
    accessory: 'ribbon',
    earStyle: 'human',
  },
  {
    id: 'suncrest_royal',
    name: 'Suncrest Royal',
    hairColor: '#FEF3C7',
    cloakColor: '#D97706',
    tunicColor: '#312E81',
    accessory: 'crown',
    earStyle: 'fox',
  },
  {
    id: 'verdant_ranger',
    name: 'Verdant Strider',
    hairColor: '#D1FAE5',
    cloakColor: '#15803D',
    tunicColor: '#292524',
    accessory: 'feather',
    earStyle: 'human',
  },
];

export const STAGES: StageDef[] = [
  {
    id: 1,
    code: '1-1',
    name: 'Sunlit Meadow',
    biome: 'meadow',
    recommendedCp: 4500,
    enemyName: 'Dewdrop Slime',
    bossName: 'King Petal Slime',
    enemyHp: 580,
    enemyAtk: 34,
    goldReward: 240,
    expReward: 160,
    shardReward: 6,
  },
  {
    id: 2,
    code: '1-2',
    name: 'Clover Ridge',
    biome: 'meadow',
    recommendedCp: 9500,
    enemyName: 'Bramble Horn-Hare',
    bossName: 'Elder Briar Boar',
    enemyHp: 1280,
    enemyAtk: 68,
    goldReward: 420,
    expReward: 290,
    shardReward: 8,
  },
  {
    id: 3,
    code: '1-3',
    name: 'Whispering Woods',
    biome: 'woods',
    recommendedCp: 18000,
    enemyName: 'Moss Spriggan',
    bossName: 'Ancient Treant Warden',
    enemyHp: 2650,
    enemyAtk: 130,
    goldReward: 740,
    expReward: 520,
    shardReward: 10,
  },
  {
    id: 4,
    code: '2-1',
    name: 'Azure Sky Ruins',
    biome: 'ruins',
    recommendedCp: 34000,
    enemyName: 'Rune Sentinel',
    bossName: 'Colossus of Wind',
    enemyHp: 5400,
    enemyAtk: 240,
    goldReward: 1250,
    expReward: 880,
    shardReward: 14,
  },
  {
    id: 5,
    code: '2-2',
    name: 'Twilight Shrine',
    biome: 'shrine',
    recommendedCp: 64000,
    enemyName: 'Astral Imp',
    bossName: 'Eclipse Kitsune',
    enemyHp: 11200,
    enemyAtk: 460,
    goldReward: 2200,
    expReward: 1550,
    shardReward: 18,
  },
  {
    id: 6,
    code: '3-1',
    name: 'Crimson Spire',
    biome: 'spire',
    recommendedCp: 120000,
    enemyName: 'Ember Drake',
    bossName: 'Obsidian Dragonlord',
    enemyHp: 24500,
    enemyAtk: 880,
    goldReward: 4100,
    expReward: 2800,
    shardReward: 25,
  },
];

export const QUESTS: QuestDef[] = [
  {
    id: 'q_slime_10',
    title: 'Meadow Patrol',
    description: 'Defeat 10 monsters in Adventure stages.',
    target: 10,
    metric: 'kills',
    rewardGold: 850,
    rewardShards: 20,
    rewardExp: 400,
  },
  {
    id: 'q_enhance_5',
    title: 'Artisan Spark',
    description: 'Enhance equipment 5 times at the forge.',
    target: 5,
    metric: 'enhances',
    rewardGold: 1200,
    rewardShards: 25,
    rewardExp: 600,
  },
  {
    id: 'q_stage_2',
    title: 'Ridge Conqueror',
    description: 'Clear Stage 1-2 (Clover Ridge).',
    target: 3,
    metric: 'stage',
    rewardGold: 1800,
    rewardShards: 35,
    rewardExp: 900,
  },
  {
    id: 'q_summon_3',
    title: 'Shrine Caller',
    description: 'Perform 3 summons at the Sanctuary Shrine.',
    target: 3,
    metric: 'summons',
    rewardGold: 2200,
    rewardShards: 40,
    rewardExp: 1100,
  },
  {
    id: 'q_boss_5',
    title: 'Boss Vanguard',
    description: 'Vanquish 5 Stage or Trial Bosses.',
    target: 5,
    metric: 'bosses',
    rewardGold: 3600,
    rewardShards: 60,
    rewardExp: 2000,
  },
];

const GEAR_TEMPLATES: Record<EquipSlot, { name: string; baseAtk: number; baseDef: number; baseHp: number; baseSpd: number; description: string }[]> = {
  weapon: [
    { name: 'Sun-Ruby Scepter', baseAtk: 140, baseDef: 18, baseHp: 180, baseSpd: 45, description: 'Crowned with an ornate sun-crest and ruby core.' },
    { name: 'Crimson Runeblade', baseAtk: 155, baseDef: 24, baseHp: 210, baseSpd: 38, description: 'Double-edged knightly steel etched with astral runes.' },
    { name: 'Astral Crescent Staff', baseAtk: 170, baseDef: 22, baseHp: 230, baseSpd: 54, description: 'Harmonizes dual blade & spell resonance.' },
  ],
  offhand: [
    { name: 'Sapphire Grimoire', baseAtk: 68, baseDef: 35, baseHp: 280, baseSpd: 42, description: 'A levitating tome bound in silver starlight.' },
    { name: 'Vanguard Buckler', baseAtk: 42, baseDef: 65, baseHp: 390, baseSpd: 26, description: 'Compact enchanted kite shield for parrying.' },
    { name: 'Codex of Eclipse', baseAtk: 85, baseDef: 45, baseHp: 340, baseSpd: 48, description: 'Pages glow with twin sword and staff sigils.' },
  ],
  helm: [
    { name: 'Skywing Circlet', baseAtk: 34, baseDef: 52, baseHp: 320, baseSpd: 44, description: 'Featherlight metallic wings that steady focus.' },
    { name: 'Aegis Visor', baseAtk: 28, baseDef: 64, baseHp: 410, baseSpd: 28, description: 'Forged visor worn by royal castle wardens.' },
    { name: 'Starlight Diadem', baseAtk: 46, baseDef: 58, baseHp: 370, baseSpd: 52, description: 'Enhances reaction speed in dense mana storms.' },
  ],
  armor: [
    { name: 'Cloudweaver Robe', baseAtk: 25, baseDef: 84, baseHp: 680, baseSpd: 32, description: 'Layered cerulean-trimmed mantle with steel pauldrons.' },
    { name: 'Noble Brigandine', baseAtk: 30, baseDef: 98, baseHp: 780, baseSpd: 25, description: 'Tailored dark coat reinforced beneath crimson silk.' },
    { name: 'Celestial Vestments', baseAtk: 38, baseDef: 108, baseHp: 860, baseSpd: 38, description: 'Woven with dawn thread that deflects lethal blows.' },
  ],
  boots: [
    { name: 'Cobalt Striders', baseAtk: 22, baseDef: 46, baseHp: 310, baseSpd: 78, description: 'Buckled midnight boots enchanted for swift dashes.' },
    { name: 'Meadow Greaves', baseAtk: 26, baseDef: 54, baseHp: 360, baseSpd: 68, description: 'Reinforced leather greaves built for long marches.' },
    { name: 'Windrunner Sabatons', baseAtk: 34, baseDef: 58, baseHp: 410, baseSpd: 94, description: 'Leaves faint cerulean sparks with each step.' },
  ],
};

export function createGearItem(slot: EquipSlot, rarity: Rarity, enhanceLevel = 1, variant?: number): GearItem {
  const pool = GEAR_TEMPLATES[slot];
  const idx = variant !== undefined ? variant % pool.length : Math.floor(Math.random() * pool.length);
  const tpl = pool[idx];
  const mult = RARITY_CONFIG[rarity].mult;
  return {
    uid: `${slot}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    templateId: `${slot}_${idx}`,
    name: `${rarity === 'celestial' ? 'Celestial ' : rarity === 'mythic' ? 'Mythic ' : ''}${tpl.name}`,
    slot,
    rarity,
    enhanceLevel,
    baseAtk: Math.round(tpl.baseAtk * mult),
    baseDef: Math.round(tpl.baseDef * mult),
    baseHp: Math.round(tpl.baseHp * mult),
    baseSpd: Math.round(tpl.baseSpd * mult),
    styleVariant: idx,
    description: tpl.description,
  };
}

export function getGearStats(item: GearItem) {
  const scale = 1 + item.enhanceLevel * 0.14;
  return {
    atk: Math.round(item.baseAtk * scale),
    def: Math.round(item.baseDef * scale),
    hp: Math.round(item.baseHp * scale),
    spd: Math.round(item.baseSpd * scale),
  };
}

export function getEnhanceCost(item: GearItem): number {
  const rarityFactor = RARITY_CONFIG[item.rarity].mult;
  return Math.round((80 + item.enhanceLevel * 45) * rarityFactor);
}

export function getExpForNextLevel(level: number): number {
  return Math.round(140 * Math.pow(1.16, level - 1));
}

export function computeHeroStats(state: GameState): ComputedStats {
  const cls = HERO_CLASSES[state.heroClass];
  const rank = RANK_TIERS[Math.min(state.rankIndex, RANK_TIERS.length - 1)];
  const fantomon = FANTOMONS.find((f) => f.id === state.activeFantomonId) ?? FANTOMONS[0];
  const fantomonLv = state.ownedFantomons[fantomon.id] ?? 1;
  const fantomonScale = 1 + (fantomonLv - 1) * 0.12;

  let rawAtk = 180 + state.level * 48;
  let rawDef = 110 + state.level * 30;
  let rawHp = 950 + state.level * 220;
  let rawSpd = 120 + state.level * 24;

  (Object.keys(state.equipped) as EquipSlot[]).forEach((slot) => {
    const g = getGearStats(state.equipped[slot]);
    rawAtk += g.atk;
    rawDef += g.def;
    rawHp += g.hp;
    rawSpd += g.spd;
  });

  const atk = Math.round(rawAtk * cls.statWeights.atk * rank.bonusMult * (1 + (fantomon.atkBonusPct * fantomonScale) / 100));
  const def = Math.round(rawDef * cls.statWeights.def * rank.bonusMult * (1 + (fantomon.defBonusPct * fantomonScale) / 100));
  const maxHp = Math.round(rawHp * cls.statWeights.hp * rank.bonusMult * (1 + (fantomon.hpBonusPct * fantomonScale) / 100));
  const spd = Math.round(rawSpd * cls.statWeights.spd * rank.bonusMult * (1 + (fantomon.spdBonusPct * fantomonScale) / 100));
  const critRate = Math.min(65, Math.round(cls.statWeights.crit + fantomon.critBonusPct * fantomonScale * 0.5));
  const critDmg = 165 + state.rankIndex * 12;

  const combatPower = Math.round(atk * 3.1 + def * 2.4 + maxHp * 0.48 + spd * 1.8);

  return { atk, def, maxHp, spd, critRate, critDmg, combatPower };
}

export function createInitialState(): GameState {
  return {
    heroName: 'Aiden',
    heroClass: 'sorcerer',
    level: 12,
    exp: 180,
    rankIndex: 0,
    gold: 2850,
    starShards: 120,
    equipped: {
      weapon: createGearItem('weapon', 'mythic', 8, 0),
      offhand: createGearItem('offhand', 'epic', 6, 0),
      helm: createGearItem('helm', 'epic', 6, 0),
      armor: createGearItem('armor', 'mythic', 7, 0),
      boots: createGearItem('boots', 'epic', 6, 1),
    },
    inventory: [
      createGearItem('weapon', 'epic', 4, 1),
      createGearItem('offhand', 'rare', 3, 1),
    ],
    equippedSkills: ['astral_bolt', 'crimson_cleave', 'grimoire_ward', 'sword_x_staff'],
    skillLevels: {
      astral_bolt: 3,
      crimson_cleave: 2,
      grimoire_ward: 2,
      sword_x_staff: 2,
      tempest_flurry: 1,
      sunfire_meteor: 1,
    },
    unlockedSkills: ['astral_bolt', 'crimson_cleave', 'grimoire_ward', 'sword_x_staff'],
    activeFantomonId: 'lumihorn',
    ownedFantomons: {
      lumihorn: 3,
      mossbear: 1,
    },
    outfitId: 'blossom_noble',
    currentStage: 1,
    highestStage: 1,
    currentContinentId: 'water',
    reclaimedContinents: [],
    activatedShrines: [],
    salvagedNodes: {},
    completedContracts: [],
    clearedOutposts: [],
    liberatedNodes: [],
    discoveredLore: [],
    smugglerUnlocked: false,
    autoBattle: true,
    soundEnabled: true,
    lastIdleCollectAt: Date.now() - 45 * 1000,
    claimedQuests: [],
    statsTracker: {
      kills: 0,
      enhances: 0,
      summons: 0,
      bosses: 0,
    },
  };
}
