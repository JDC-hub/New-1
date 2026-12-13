import React, { useEffect, useState } from 'react';
import { Flame, Gift, Hammer, Sparkles, Trash2 } from 'lucide-react';
import { EquipSlot, GameState, GearItem } from '../types/game';
import { FANTOMONS, RARITY_CONFIG } from '../data/gameData';
import { formatCompact } from '../utils/format';
import { FantomonSprite, GearIcon } from './GameArt';

interface SanctuaryViewProps {
  state: GameState;
  onCollectIdle: (gold: number, exp: number) => void;
  onSummonGear: (count: 1 | 5) => GearItem[] | null;
  onSummonFantomon: () => { id: string; isNew: boolean } | null;
  onEquipItem: (item: GearItem) => void;
  onSalvageAllLower: () => { count: number; gold: number; shards: number };
}

export const SanctuaryView: React.FC<SanctuaryViewProps> = ({
  state,
  onCollectIdle,
  onSummonGear,
  onSummonFantomon,
  onEquipItem,
  onSalvageAllLower,
}) => {
  const [now, setNow] = useState(Date.now());
  const [summonResult, setSummonResult] = useState<GearItem[] | null>(null);
  const [petResult, setPetResult] = useState<{ id: string; isNew: boolean } | null>(null);
  const [salvageMsg, setSalvageMsg] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(id);
  }, []);

  const elapsedSec = Math.max(0, Math.min(8 * 3600, Math.floor((now - state.lastIdleCollectAt) / 1000)));
  const goldPerMin = 45 + state.highestStage * 28;
  const expPerMin = 30 + state.highestStage * 20;
  const idleGold = Math.floor((elapsedSec / 60) * goldPerMin);
  const idleExp = Math.floor((elapsedSec / 60) * expPerMin);

  const handleGearPull = (count: 1 | 5) => {
    const pulled = onSummonGear(count);
    if (pulled) {
      setPetResult(null);
      setSummonResult(pulled);
    }
  };

  const handlePetPull = () => {
    const res = onSummonFantomon();
    if (res) {
      setSummonResult(null);
      setPetResult(res);
    }
  };

  const handleSalvage = () => {
    const res = onSalvageAllLower();
    if (res.count === 0) {
      setSalvageMsg('Your bag is already tidy.');
    } else {
      setSalvageMsg(`Salvaged ${res.count} items for ${formatCompact(res.gold)} Gold & ${res.shards} Star Shards.`);
    }
    setTimeout(() => setSalvageMsg(null), 3500);
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Sanctuary Header Banner */}
      <div className="rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white p-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold font-pixel text-pink-300">
            Cherry Blossom Sanctuary
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gather idle campfire treasures, wish at the shrine, and manage your armory.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-[#1D2330] border border-slate-700 text-xs font-bold font-mono-num text-orange-300 whitespace-nowrap">
          ✦ {formatCompact(state.starShards)}
        </div>
      </div>

      {/* Campfire Idle Chest */}
      <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-950/80 border-2 border-amber-500/60 flex items-center justify-center text-amber-400 shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-extrabold font-pixel text-white">Campfire Rest Chest</div>
              <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                +{goldPerMin} Gold/m · +{expPerMin} EXP/m
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={idleGold < 5 && idleExp < 5}
            onClick={() => onCollectIdle(idleGold, idleExp)}
            className="pixel-btn px-4 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-40 whitespace-nowrap"
          >
            Collect ({formatCompact(idleGold)} G)
          </button>
        </div>
      </div>

      {/* Wishing Shrine (Summon) */}
      <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-orange-400" />
          <h3 className="text-xs font-extrabold font-pixel text-white">Astral Wishing Shrine</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            disabled={state.starShards < 25}
            onClick={() => handleGearPull(1)}
            className="pixel-btn flex flex-col items-center justify-center p-3 rounded-xl bg-[#22293A] border-2 border-sky-500/60 hover:border-sky-400 disabled:opacity-40 transition"
          >
            <Gift className="w-5 h-5 text-sky-400 mb-1" />
            <span className="text-xs font-extrabold text-white">Forge Wish ×1</span>
            <span className="text-[11px] font-bold text-sky-300 font-mono-num mt-0.5">25 ✦ Shards</span>
          </button>

          <button
            type="button"
            disabled={state.starShards < 110}
            onClick={() => handleGearPull(5)}
            className="pixel-btn flex flex-col items-center justify-center p-3 rounded-xl bg-[#27223B] border-2 border-violet-500/60 hover:border-violet-400 disabled:opacity-40 transition"
          >
            <Hammer className="w-5 h-5 text-violet-400 mb-1" />
            <span className="text-xs font-extrabold text-white">Mythic Forge ×5</span>
            <span className="text-[11px] font-bold text-violet-300 font-mono-num mt-0.5">110 ✦ Shards</span>
          </button>

          <button
            type="button"
            disabled={state.starShards < 40}
            onClick={handlePetPull}
            className="pixel-btn flex flex-col items-center justify-center p-3 rounded-xl bg-[#2D241C] border-2 border-amber-500/60 hover:border-amber-400 disabled:opacity-40 transition"
          >
            <Sparkles className="w-5 h-5 text-amber-400 mb-1" />
            <span className="text-xs font-extrabold text-white">Summon Fantomon</span>
            <span className="text-[11px] font-bold text-amber-300 font-mono-num mt-0.5">40 ✦ Shards</span>
          </button>
        </div>

        {summonResult && (
          <div className="mt-3 p-3 rounded-xl bg-[#131722] border border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold font-pixel text-amber-300">Summoned Gear</span>
              <button
                type="button"
                onClick={() => setSummonResult(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {summonResult.map((item) => {
                const rar = RARITY_CONFIG[item.rarity];
                return (
                  <div
                    key={item.uid}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#1D2332] border border-slate-700"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-9 h-9 rounded-xl border-2 ${rar.ring} bg-[#10141C] flex items-center justify-center shrink-0`}>
                        <GearIcon slot={item.slot} variant={item.styleVariant} size={28} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{item.name}</div>
                        <div className={`text-[10px] font-bold ${rar.text}`}>
                          {rar.label} · +{item.enhanceLevel}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEquipItem(item)}
                      className="px-2.5 py-1 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-[11px] font-extrabold hover:brightness-105 shrink-0"
                    >
                      Equip
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {petResult && (
          <div className="mt-3 p-3 rounded-xl bg-violet-950/60 border border-violet-500/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FantomonSprite fantomonId={petResult.id} size={52} />
              <div>
                <div className="text-xs font-extrabold text-white">
                  {FANTOMONS.find((f) => f.id === petResult.id)?.name}{' '}
                  {petResult.isNew ? 'Joined Your Party!' : 'Spirit Leveled Up!'}
                </div>
                <div className="text-[11px] text-violet-200">
                  Lv.{state.ownedFantomons[petResult.id] ?? 1} Companion Bonus Active
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPetResult(null)}
              className="text-xs font-semibold text-slate-300 hover:text-white"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* Bag & Salvage */}
      <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-xs font-extrabold font-pixel text-white">
              Armory Bag ({state.inventory.length})
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Equip upgrades or salvage spares for Gold & Shards.</p>
          </div>
          <button
            type="button"
            onClick={handleSalvage}
            className="pixel-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252B3B] border border-slate-600 hover:border-rose-400 text-xs font-bold text-slate-100 whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>Salvage Spares</span>
          </button>
        </div>

        {salvageMsg && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-xs font-semibold text-emerald-300">
            {salvageMsg}
          </div>
        )}

        {state.inventory.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No spare equipment in your bag. Defeat bosses or wish at the shrine to collect loot.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
            {state.inventory.map((item) => {
              const rar = RARITY_CONFIG[item.rarity];
              const equippedSlot = state.equipped[item.slot as EquipSlot];
              return (
                <div
                  key={item.uid}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#141822] border border-slate-700"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl border-2 ${rar.ring} bg-[#0B0E14] flex items-center justify-center shrink-0`}>
                      <GearIcon slot={item.slot} variant={item.styleVariant} size={28} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{item.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono-num">
                        <span className={rar.text}>{rar.label}</span> · +{item.enhanceLevel} (vs +{equippedSlot.enhanceLevel})
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEquipItem(item)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold hover:brightness-105 shrink-0"
                  >
                    Equip
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
