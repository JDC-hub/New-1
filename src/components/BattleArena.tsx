import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles, Swords, Zap } from 'lucide-react';
import { ComputedStats, GameState, GearItem, Rarity, SkillDef, StageDef } from '../types/game';
import { FANTOMONS, HERO_CLASSES, SKILLS, STAGES, createGearItem } from '../data/gameData';
import { formatCompact } from '../utils/format';
import { sound } from '../utils/sound';
import { FantomonSprite, HeroSprite, MonsterSprite } from './GameArt';

interface FloatingText {
  id: number;
  text: string;
  isCrit?: boolean;
  isHeal?: boolean;
  side: 'hero' | 'enemy';
}

interface BattleArenaProps {
  state: GameState;
  stats: ComputedStats;
  trialStage: StageDef | null;
  onExitTrial: () => void;
  onToggleAuto: () => void;
  onSelectStage: (stageId: number) => void;
  onVictoryRewards: (rewards: {
    gold: number;
    exp: number;
    shards: number;
    isBoss: boolean;
    stageClearedId?: number;
    droppedGear?: GearItem;
    isTrial?: boolean;
  }) => void;
  onKillCount: () => void;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  state,
  stats,
  trialStage,
  onExitTrial,
  onToggleAuto,
  onSelectStage,
  onVictoryRewards,
  onKillCount,
}) => {
  const activeStage: StageDef =
    trialStage ?? STAGES.find((s) => s.id === state.currentStage) ?? STAGES[0];

  const [wave, setWave] = useState<number>(trialStage ? 3 : 1);
  const [heroHp, setHeroHp] = useState<number>(stats.maxHp);
  const [enemyHp, setEnemyHp] = useState<number>(activeStage.enemyHp);
  const [enemyMaxHp, setEnemyMaxHp] = useState<number>(activeStage.enemyHp);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});
  const [heroAction, setHeroAction] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [enemyHit, setEnemyHit] = useState<boolean>(false);
  const [slashColor, setSlashColor] = useState<string | null>(null);
  const [popups, setPopups] = useState<FloatingText[]>([]);
  const [battleLog, setBattleLog] = useState<string>('Battle started! Tap the enemy or cast skills.');
  const [defeated, setDefeated] = useState<boolean>(false);

  const popupCounter = useRef(1);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const isBossWave = wave === 3 || Boolean(trialStage);

  const spawnEnemyForWave = useCallback(
    (stageObj: StageDef, targetWave: number, isTrialMode: boolean) => {
      const bossMult = targetWave === 3 ? (isTrialMode ? 3.2 : 2.35) : targetWave === 2 ? 1.35 : 1.0;
      const hp = Math.round(stageObj.enemyHp * bossMult);
      setEnemyMaxHp(hp);
      setEnemyHp(hp);
    },
    []
  );

  // Reset stage when currentStage or trialStage changes
  useEffect(() => {
    const startWave = trialStage ? 3 : 1;
    setWave(startWave);
    setHeroHp(statsRef.current.maxHp);
    setDefeated(false);
    setCooldowns({});
    spawnEnemyForWave(activeStage, startWave, Boolean(trialStage));
    setBattleLog(
      trialStage
        ? `Boss Trial: ${trialStage.bossName} awaits!`
        : `Entered Stage ${activeStage.code} · ${activeStage.name}`
    );
  }, [activeStage.id, trialStage, spawnEnemyForWave]);

  // Keep hero HP clamped to maxHp if stats increase
  useEffect(() => {
    setHeroHp((prev) => Math.min(prev, stats.maxHp));
  }, [stats.maxHp]);

  const addPopup = useCallback((text: string, side: 'hero' | 'enemy', isCrit = false, isHeal = false) => {
    const id = popupCounter.current++;
    setPopups((prev) => [...prev.slice(-6), { id, text, side, isCrit, isHeal }]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  }, []);

  const rollLootDrop = useCallback(
    (isBoss: boolean): GearItem | undefined => {
      const chance = trialStage ? 1.0 : isBoss ? 0.55 : 0.14;
      if (Math.random() > chance) return undefined;
      const slots = ['weapon', 'offhand', 'helm', 'armor', 'boots'] as const;
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const roll = Math.random();
      let rarity: Rarity = 'common';
      if (trialStage) {
        rarity = roll > 0.72 ? 'celestial' : roll > 0.28 ? 'mythic' : 'epic';
      } else if (isBoss) {
        rarity = roll > 0.85 ? 'mythic' : roll > 0.45 ? 'epic' : 'rare';
      } else {
        rarity = roll > 0.82 ? 'epic' : roll > 0.45 ? 'rare' : 'common';
      }
      const enh = Math.max(1, Math.floor(activeStage.id * 1.5));
      return createGearItem(slot, rarity, enh);
    },
    [activeStage.id, trialStage]
  );

  const handleEnemyDefeated = useCallback(() => {
    onKillCount();
    const isBoss = wave === 3 || Boolean(trialStage);
    const mult = isBoss ? (trialStage ? 3.5 : 2.2) : 1;
    const gold = Math.round(activeStage.goldReward * mult);
    const exp = Math.round(activeStage.expReward * mult);
    const shards = isBoss ? activeStage.shardReward * (trialStage ? 2 : 1) : 1;
    const droppedGear = rollLootDrop(isBoss);

    onVictoryRewards({
      gold,
      exp,
      shards,
      isBoss,
      stageClearedId: !trialStage && isBoss ? activeStage.id : undefined,
      droppedGear,
      isTrial: Boolean(trialStage),
    });

    if (droppedGear) {
      setBattleLog(`Victory! Dropped ${droppedGear.name} (+${droppedGear.enhanceLevel}) & ${formatCompact(gold)} Gold!`);
    } else {
      setBattleLog(
        isBoss
          ? `Boss defeated! Earned ${formatCompact(gold)} Gold, ${formatCompact(exp)} EXP & ${shards} Star Shards.`
          : `Defeated ${activeStage.enemyName}! +${formatCompact(gold)} Gold`
      );
    }

    if (trialStage) {
      sound.playUpgrade();
      onExitTrial();
      return;
    }

    const nextWave = wave >= 3 ? 1 : wave + 1;
    setWave(nextWave);
    if (wave >= 3) {
      // Heal slightly between full stage clears
      setHeroHp((hp) => Math.min(statsRef.current.maxHp, hp + Math.round(statsRef.current.maxHp * 0.35)));
    }
    spawnEnemyForWave(activeStage, nextWave, false);
  }, [activeStage, onExitTrial, onKillCount, onVictoryRewards, rollLootDrop, spawnEnemyForWave, trialStage, wave]);

  const dealDamageToEnemy = useCallback(
    (multiplier: number, color?: string, hits = 1) => {
      if (defeated) return;
      const s = statsRef.current;
      const isCrit = Math.random() * 100 < s.critRate;
      const critMult = isCrit ? s.critDmg / 100 : 1;
      const variance = 0.92 + Math.random() * 0.16;
      const totalDmg = Math.max(12, Math.round(s.atk * multiplier * critMult * variance));

      setHeroAction('attack');
      setEnemyHit(true);
      if (color) setSlashColor(color);
      setTimeout(() => {
        setHeroAction('idle');
        setEnemyHit(false);
        setSlashColor(null);
      }, 240);

      sound.playHit(isCrit);
      const label = hits > 1 ? `${formatCompact(totalDmg)} ×${hits}` : formatCompact(totalDmg);
      addPopup(isCrit ? `CRIT ${label}!` : label, 'enemy', isCrit, false);

      setEnemyHp((prev) => {
        const next = prev - totalDmg;
        if (next <= 0) {
          setTimeout(() => handleEnemyDefeated(), 90);
          return 0;
        }
        return next;
      });
    },
    [addPopup, defeated, handleEnemyDefeated]
  );

  const castSkill = useCallback(
    (skill: SkillDef) => {
      if (defeated) return;
      if ((cooldowns[skill.id] ?? 0) > 0) return;

      const lv = state.skillLevels[skill.id] ?? 1;
      const lvBonus = 1 + (lv - 1) * 0.14;
      sound.playSkill(skill.affinity);

      if (skill.healPercent) {
        const healAmt = Math.round((statsRef.current.maxHp * skill.healPercent) / 100);
        setHeroHp((hp) => Math.min(statsRef.current.maxHp, hp + healAmt));
        addPopup(`+${formatCompact(healAmt)} HP`, 'hero', false, true);
      }

      dealDamageToEnemy(skill.powerMultiplier * lvBonus, skill.color, skill.hits);
      setCooldowns((prev) => ({ ...prev, [skill.id]: skill.cooldownSec }));
      setBattleLog(`Cast ${skill.name}!`);
    },
    [addPopup, cooldowns, dealDamageToEnemy, defeated, state.skillLevels]
  );

  // Keyboard shortcuts 1-4 for active skills
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        const skillId = state.equippedSkills[idx];
        const skill = SKILLS.find((sk) => sk.id === skillId);
        if (skill) castSkill(skill);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [castSkill, state.equippedSkills]);

  // Main Battle Loop (tick every 1s for cooldowns, auto-attacks, enemy strikes)
  useEffect(() => {
    if (defeated) return;

    const timer = setInterval(() => {
      // Tick cooldowns down
      setCooldowns((prev) => {
        const next: Record<string, number> = {};
        let changed = false;
        Object.keys(prev).forEach((k) => {
          if (prev[k] > 0) {
            next[k] = Math.max(0, Number((prev[k] - 1).toFixed(1)));
            changed = true;
          }
        });
        return changed ? next : prev;
      });

      if (state.autoBattle) {
        // Check if an equipped skill is ready to auto-cast
        const readySkill = state.equippedSkills
          .map((id) => SKILLS.find((s) => s.id === id))
          .find((s) => s && (cooldowns[s.id] ?? 0) <= 0);

        if (readySkill) {
          castSkill(readySkill);
        } else {
          dealDamageToEnemy(0.88, HERO_CLASSES[state.heroClass].accentColor, 1);
        }
      }

      // Enemy counter-attack
      if (enemyHp > 0) {
        const bossMult = isBossWave ? 1.55 : 1;
        const rawEnemyAtk = activeStage.enemyAtk * bossMult;
        const mitigation = 100 / (100 + statsRef.current.def * 0.45);
        const dmg = Math.max(8, Math.round(rawEnemyAtk * mitigation * (0.9 + Math.random() * 0.2)));

        setHeroHp((prev) => {
          const next = prev - dmg;
          if (next <= 0) {
            setDefeated(true);
            setBattleLog('Hero overwhelmed! Revive to continue.');
            return 0;
          }
          return next;
        });
        setHeroAction('hit');
        setTimeout(() => setHeroAction('idle'), 180);
        addPopup(`-${formatCompact(dmg)}`, 'hero');
      }
    }, 1050);

    return () => clearInterval(timer);
  }, [
    activeStage.enemyAtk,
    addPopup,
    castSkill,
    cooldowns,
    dealDamageToEnemy,
    defeated,
    enemyHp,
    isBossWave,
    state.autoBattle,
    state.equippedSkills,
    state.heroClass,
  ]);

  const handleRevive = () => {
    setHeroHp(stats.maxHp);
    setDefeated(false);
    setWave(trialStage ? 3 : 1);
    spawnEnemyForWave(activeStage, trialStage ? 3 : 1, Boolean(trialStage));
    setBattleLog('Restored to full strength!');
  };

  const skyGradient =
    activeStage.biome === 'meadow'
      ? 'from-[#18223C] via-[#223548] to-[#28483D]'
      : activeStage.biome === 'woods'
      ? 'from-[#142529] via-[#1C3836] to-[#23432C]'
      : activeStage.biome === 'ruins'
      ? 'from-[#172136] via-[#243452] to-[#2A3347]'
      : activeStage.biome === 'shrine'
      ? 'from-[#221A36] via-[#31244B] to-[#29273F]'
      : 'from-[#2C161D] via-[#412127] to-[#2F2124]';

  const heroHpPct = Math.max(0, Math.min(100, (heroHp / stats.maxHp) * 100));
  const enemyHpPct = Math.max(0, Math.min(100, (enemyHp / enemyMaxHp) * 100));
  const activeFantomon = FANTOMONS.find((f) => f.id === state.activeFantomonId) ?? FANTOMONS[0];

  return (
    <div className="flex flex-col bg-[#1B202C] rounded-2xl border-2 border-[#0B0E14] pixel-panel overflow-hidden">
      {/* Stage Top Bar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#10141C] border-b border-slate-800 text-white">
        <div className="flex items-center gap-2 min-w-0">
          {trialStage ? (
            <button
              type="button"
              onClick={onExitTrial}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold whitespace-nowrap"
            >
              Exit Trial
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={state.currentStage <= 1}
                onClick={() => onSelectStage(state.currentStage - 1)}
                className="w-7 h-7 rounded-lg bg-[#1D2330] border border-slate-700 hover:border-slate-500 disabled:opacity-35 flex items-center justify-center"
                aria-label="Previous stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={state.currentStage >= state.highestStage}
                onClick={() => onSelectStage(state.currentStage + 1)}
                className="w-7 h-7 rounded-lg bg-[#1D2330] border border-slate-700 hover:border-slate-500 disabled:opacity-35 flex items-center justify-center"
                aria-label="Next stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate font-pixel text-white">
              {trialStage ? `Trial · ${trialStage.bossName}` : `Stage ${activeStage.code} · ${activeStage.name}`}
            </div>
            <div className="text-[11px] text-slate-400 font-mono-num">
              {trialStage ? 'Boss Duel' : `Wave ${wave}/3`} · Rec. CP {formatCompact(activeStage.recommendedCp)}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleAuto}
          className={`pixel-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#0B0E14] text-xs font-bold whitespace-nowrap shrink-0 ${
            state.autoBattle
              ? 'bg-[#B9D86A] text-[#0B0E14]'
              : 'bg-[#252B3B] text-white hover:bg-[#2F374B]'
          }`}
        >
          {state.autoBattle ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{state.autoBattle ? 'Auto On' : 'Manual'}</span>
        </button>
      </div>

      {/* Live 64x64 Pixel Combat Canvas */}
      <div className={`relative h-[285px] sm:h-[310px] bg-gradient-to-b ${skyGradient} p-4 flex flex-col justify-between overflow-hidden`}>
        {/* Pixel Floor Horizon Line */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-black/20 border-t-2 border-white/10 pointer-events-none" />

        {/* Wave Boss Warning */}
        {isBossWave && (
          <div className="relative z-10 self-center px-3 py-1 rounded-md bg-rose-600 border-2 border-[#0B0E14] text-white text-[10px] font-bold font-pixel tracking-wide shadow-sm">
            BOSS · {activeStage.bossName}
          </div>
        )}

        {/* Fighters Row */}
        <div className="relative z-10 flex items-end justify-between px-2 sm:px-6 my-auto">
          {/* Hero Side */}
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
              {popups
                .filter((p) => p.side === 'hero')
                .map((p) => (
                  <span
                    key={p.id}
                    className={`animate-damage-pop font-mono-num font-extrabold text-sm whitespace-nowrap drop-shadow-[0_2px_0_#0B0E14] ${
                      p.isHeal ? 'text-emerald-300' : 'text-rose-400'
                    }`}
                  >
                    {p.text}
                  </span>
                ))}
            </div>

            <div className="flex items-end">
              <div className="-mr-5 mb-1">
                <FantomonSprite fantomonId={activeFantomon.id} size={52} />
              </div>
              <HeroSprite heroClass={state.heroClass} outfitId={state.outfitId} action={heroAction} size={126} />
            </div>

            {/* Hero HP Bar */}
            <div className="w-32 mt-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-100 font-mono-num">
                <span>{state.heroName}</span>
                <span>{formatCompact(heroHp)}</span>
              </div>
              <div className="h-2.5 rounded-xs bg-[#0B0E14] border border-slate-700 p-[1px] overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-200"
                  style={{ width: `${heroHpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Enemy Side */}
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
              {popups
                .filter((p) => p.side === 'enemy')
                .map((p) => (
                  <span
                    key={p.id}
                    className={`animate-damage-pop font-mono-num font-extrabold whitespace-nowrap drop-shadow-[0_2px_0_#0B0E14] ${
                      p.isCrit ? 'text-amber-300 text-lg' : 'text-white text-sm'
                    }`}
                  >
                    {p.text}
                  </span>
                ))}
            </div>

            {/* Pixel Slash VFX */}
            {slashColor && (
              <svg
                width="96"
                height="96"
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-20 animate-slash"
              >
                <rect x="11" y="2" width="3" height="3" fill={slashColor} />
                <rect x="8" y="5" width="4" height="3" fill={slashColor} />
                <rect x="5" y="8" width="4" height="3" fill={slashColor} />
                <rect x="2" y="11" width="4" height="3" fill={slashColor} />
              </svg>
            )}

            <button
              type="button"
              onClick={() => dealDamageToEnemy(0.65, '#FBBF24', 1)}
              className="group relative cursor-pointer focus-visible:outline-none active:scale-95 transition-transform"
              title="Tap to strike!"
            >
              <MonsterSprite
                biome={activeStage.biome}
                isBoss={isBossWave}
                isHit={enemyHit}
                size={isBossWave ? 136 : 112}
              />
            </button>

            {/* Enemy HP Bar */}
            <div className="w-36 mt-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-100 font-mono-num">
                <span className="truncate max-w-[85px]">
                  {isBossWave ? activeStage.bossName : activeStage.enemyName}
                </span>
                <span>{formatCompact(enemyHp)}</span>
              </div>
              <div className="h-2.5 rounded-xs bg-[#0B0E14] border border-slate-700 p-[1px] overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-200"
                  style={{ width: `${enemyHpPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Defeat Overlay */}
        {defeated && (
          <div className="absolute inset-0 z-30 bg-[#0B0E14]/85 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-white text-center">
            <div className="text-base font-extrabold font-pixel text-rose-400">Your Hero Fell!</div>
            <p className="text-xs text-slate-300 mt-1.5 max-w-xs">
              Enhance your equipment or level up skills, then jump right back into battle.
            </p>
            <button
              type="button"
              onClick={handleRevive}
              className="pixel-btn mt-3 flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Revive & Retry</span>
            </button>
          </div>
        )}
      </div>

      {/* Battle Log Strip */}
      <div className="px-4 py-2 bg-[#141822] border-t border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-300">
        <div className="flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate font-medium">{battleLog}</span>
        </div>
        <span className="text-[11px] text-slate-500 whitespace-nowrap hidden sm:inline">
          Tap monster or press 1-4
        </span>
      </div>

      {/* 4 Active Skill Cast Buttons */}
      <div className="p-3 bg-[#1B202C] border-t border-slate-800 grid grid-cols-4 gap-2">
        {state.equippedSkills.map((skillId, index) => {
          const skill = SKILLS.find((s) => s.id === skillId);
          if (!skill) return null;
          const cd = cooldowns[skill.id] ?? 0;
          const ready = cd <= 0;

          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => castSkill(skill)}
              disabled={!ready || defeated}
              className={`pixel-btn relative flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all min-h-[68px] ${
                ready
                  ? 'bg-[#252B3B] border-[#0B0E14] hover:border-slate-500'
                  : 'bg-[#141822] border-[#0B0E14] opacity-65 cursor-not-allowed'
              }`}
            >
              <span className="absolute top-1 left-1.5 text-[10px] font-bold text-slate-400 font-mono-num">
                {index + 1}
              </span>
              <div
                className="w-7 h-7 rounded-lg border border-[#0B0E14] flex items-center justify-center text-white mb-1"
                style={{ backgroundColor: skill.color }}
              >
                {skill.affinity === 'sword' ? (
                  <Swords className="w-4 h-4" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
              </div>
              <span className="text-[10px] font-bold text-slate-100 leading-tight text-center line-clamp-1">
                {skill.name}
              </span>
              {!ready && (
                <div className="absolute inset-0 rounded-xl bg-[#0B0E14]/80 flex items-center justify-center text-amber-300 font-mono-num font-extrabold text-sm">
                  {cd.toFixed(0)}s
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
