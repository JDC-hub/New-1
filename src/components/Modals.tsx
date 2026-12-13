import React, { useState } from 'react';
import { ArrowUp, Check, X } from 'lucide-react';
import { ComputedStats, EquipSlot, GameState, GearItem, HeroClassId } from '../types/game';
import {
  FANTOMONS,
  HERO_CLASSES,
  OUTFITS,
  RARITY_CONFIG,
  SKILLS,
  getEnhanceCost,
  getGearStats,
} from '../data/gameData';
import { formatCompact } from '../utils/format';
import { FantomonSprite, GearIcon, HeroSprite } from './GameArt';

interface ModalWrapperProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
    <div className="w-full sm:max-w-lg bg-[#1B202C] rounded-t-3xl sm:rounded-2xl border-2 border-[#0B0E14] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden text-white">
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#10141C] border-b border-slate-800">
        <h3 className="text-sm font-extrabold font-pixel text-white">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 overflow-y-auto flex-1">{children}</div>
    </div>
  </div>
);

export const EquipmentModal: React.FC<{
  slot: EquipSlot;
  state: GameState;
  onClose: () => void;
  onEnhance: (slot: EquipSlot) => void;
  onEquip: (item: GearItem) => void;
  onSalvage: (uid: string) => void;
}> = ({ slot, state, onClose, onEnhance, onEquip, onSalvage }) => {
  const item = state.equipped[slot];
  const rar = RARITY_CONFIG[item.rarity];
  const itemStats = getGearStats(item);
  const cost = getEnhanceCost(item);
  const compatible = state.inventory.filter((g) => g.slot === slot);

  return (
    <ModalWrapper title={`Equipped ${slot.charAt(0).toUpperCase() + slot.slice(1)}`} onClose={onClose}>
      <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4">
        <div className="flex items-center gap-3.5">
          <div className={`w-16 h-16 rounded-2xl border-[3px] ${rar.ring} bg-[#0B0E14] flex items-center justify-center shrink-0`}>
            <GearIcon slot={slot} variant={item.styleVariant} size={44} />
          </div>
          <div className="min-w-0 flex-1">
            <div className={`text-xs font-extrabold ${rar.text}`}>{rar.label}</div>
            <div className="text-sm font-extrabold text-white truncate">
              {item.name} <span className="font-mono-num text-amber-300">+{item.enhanceLevel}</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4 p-2.5 rounded-xl bg-[#1D2332] border border-slate-700/80 text-center font-mono-num">
          <div>
            <div className="text-[10px] font-bold text-slate-400">ATK</div>
            <div className="text-xs font-extrabold text-white">+{formatCompact(itemStats.atk)}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400">DEF</div>
            <div className="text-xs font-extrabold text-white">+{formatCompact(itemStats.def)}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400">HP</div>
            <div className="text-xs font-extrabold text-white">+{formatCompact(itemStats.hp)}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400">SPD</div>
            <div className="text-xs font-extrabold text-white">+{formatCompact(itemStats.spd)}</div>
          </div>
        </div>

        <button
          type="button"
          disabled={state.gold < cost}
          onClick={() => onEnhance(slot)}
          className="pixel-btn mt-3 w-full py-2.5 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-40"
        >
          <ArrowUp className="w-4 h-4" />
          <span>Enhance +1 ({formatCompact(cost)} Gold)</span>
        </button>
      </div>

      <div className="mt-4">
        <h4 className="text-xs font-extrabold text-slate-400 mb-2">
          In Bag ({compatible.length})
        </h4>
        {compatible.length === 0 ? (
          <div className="text-xs text-slate-400 bg-[#131722] rounded-xl p-4 border border-slate-800 text-center">
            No other {slot} items in bag.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {compatible.map((g) => {
              const gRar = RARITY_CONFIG[g.rarity];
              const gStat = getGearStats(g);
              return (
                <div key={g.uid} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#131722] border border-slate-700">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl border-2 ${gRar.ring} bg-[#0B0E14] flex items-center justify-center shrink-0`}>
                      <GearIcon slot={g.slot} variant={g.styleVariant} size={28} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {g.name} +{g.enhanceLevel}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-num">
                        ATK +{gStat.atk} · DEF +{gStat.def}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSalvage(g.uid)}
                      className="px-2 py-1 rounded-lg bg-[#252B3B] text-slate-300 text-[11px] font-bold hover:bg-rose-900 hover:text-white"
                    >
                      Salvage
                    </button>
                    <button
                      type="button"
                      onClick={() => onEquip(g)}
                      className="px-2.5 py-1 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-[11px] font-extrabold"
                    >
                      Equip
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalWrapper>
  );
};

export const ClassModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onSwitchClass: (cls: HeroClassId) => void;
}> = ({ state, onClose, onSwitchClass }) => (
  <ModalWrapper title="Choose Hero Class" onClose={onClose}>
    <div className="flex flex-col gap-3">
      {(Object.keys(HERO_CLASSES) as HeroClassId[]).map((clsId) => {
        const cls = HERO_CLASSES[clsId];
        const active = state.heroClass === clsId;

        return (
          <button
            key={clsId}
            type="button"
            onClick={() => onSwitchClass(clsId)}
            className={`text-left p-3.5 rounded-2xl border-2 transition flex items-center gap-3 ${
              active
                ? 'bg-[#252B3B] border-[#B9D86A]'
                : 'bg-[#131722] border-slate-700 hover:border-slate-500'
            }`}
          >
            <div className="w-16 h-16 rounded-xl bg-[#1A223A] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
              <HeroSprite heroClass={clsId} outfitId={state.outfitId} size={62} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold font-pixel text-white">{cls.name}</span>
                {active && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B9D86A]">
                    <Check className="w-3.5 h-3.5" /> Active
                  </span>
                )}
              </div>
              <div className="text-xs font-semibold text-sky-300 mt-0.5">{cls.subtitle}</div>
              <p className="text-xs text-slate-400 mt-1">{cls.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  </ModalWrapper>
);

export const SkillModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onUpgradeSkill: (skillId: string) => void;
  onToggleEquipSkill: (skillId: string) => void;
}> = ({ state, onClose, onUpgradeSkill, onToggleEquipSkill }) => (
  <ModalWrapper title="Sword & Staff Skills" onClose={onClose}>
    <div className="flex flex-col gap-2.5">
      {SKILLS.map((sk) => {
        const unlocked = state.unlockedSkills.includes(sk.id);
        const equipped = state.equippedSkills.includes(sk.id);
        const lv = state.skillLevels[sk.id] ?? 1;
        const cost = unlocked ? 180 * lv : sk.unlockCostGold;

        return (
          <div key={sk.id} className="rounded-2xl bg-[#131722] border border-slate-700 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-xs shrink-0"
                  style={{ backgroundColor: sk.color }}
                />
                <span className="text-xs sm:text-sm font-extrabold font-pixel text-white">{sk.name}</span>
                <span className="text-xs font-bold text-amber-300 font-mono-num">
                  {unlocked ? `Lv.${lv}` : 'Locked'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">{sk.description}</p>
              <div className="text-[11px] font-mono-num text-slate-400 mt-1">
                CD {sk.cooldownSec}s · Power {Math.round(sk.powerMultiplier * (1 + (lv - 1) * 0.14) * 100)}%
              </div>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                type="button"
                disabled={state.gold < cost}
                onClick={() => onUpgradeSkill(sk.id)}
                className="px-3 py-1.5 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold disabled:opacity-40"
              >
                {unlocked ? `Lv+1 (${formatCompact(cost)}G)` : `Unlock (${formatCompact(cost)}G)`}
              </button>
              {unlocked && (
                <button
                  type="button"
                  onClick={() => onToggleEquipSkill(sk.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    equipped ? 'bg-sky-500 text-white' : 'bg-[#252B3B] text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {equipped ? 'Equipped' : 'Equip'}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </ModalWrapper>
);

export const FantomonModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onSelectFantomon: (id: string) => void;
  onTrainFantomon: (id: string) => void;
}> = ({ state, onClose, onSelectFantomon, onTrainFantomon }) => (
  <ModalWrapper title="Fantomon Companions" onClose={onClose}>
    <div className="grid grid-cols-1 gap-3">
      {FANTOMONS.map((f) => {
        const lv = state.ownedFantomons[f.id] ?? 0;
        const owned = lv > 0;
        const active = state.activeFantomonId === f.id;
        const trainCost = 220 * Math.max(1, lv);

        return (
          <div
            key={f.id}
            className={`rounded-2xl border-2 p-3.5 flex items-center gap-3 ${
              active ? 'bg-[#252B3B] border-[#B9D86A]' : 'bg-[#131722] border-slate-700'
            }`}
          >
            <div className="w-16 h-16 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0">
              <FantomonSprite fantomonId={f.id} size={56} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold font-pixel text-white">{f.name}</span>
                {owned && <span className="text-xs font-bold text-violet-300 font-mono-num">Lv.{lv}</span>}
              </div>
              <div className="text-[11px] font-semibold text-slate-400">{f.title} · {f.element}</div>
              <div className="text-[11px] font-mono-num text-emerald-300 mt-1">
                ATK +{f.atkBonusPct}% · DEF +{f.defBonusPct}% · SPD +{f.spdBonusPct}%
              </div>
            </div>

            {owned ? (
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={state.gold < trainCost}
                  onClick={() => onTrainFantomon(f.id)}
                  className="px-2.5 py-1 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-[11px] font-extrabold disabled:opacity-40"
                >
                  Train ({formatCompact(trainCost)}G)
                </button>
                <button
                  type="button"
                  onClick={() => onSelectFantomon(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    active ? 'bg-sky-500 text-white' : 'bg-[#1B202C] text-slate-300 border border-slate-600'
                  }`}
                >
                  {active ? 'Active' : 'Deploy'}
                </button>
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-slate-500 shrink-0">Summon in Shrine</span>
            )}
          </div>
        );
      })}
    </div>
  </ModalWrapper>
);

export const OutfitModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onSelectOutfit: (id: string) => void;
}> = ({ state, onClose, onSelectOutfit }) => (
  <ModalWrapper title="Wardrobe & Appearance" onClose={onClose}>
    <div className="grid grid-cols-2 gap-3">
      {OUTFITS.map((o) => {
        const active = state.outfitId === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onSelectOutfit(o.id)}
            className={`p-3 rounded-2xl border-2 flex flex-col items-center transition ${
              active ? 'bg-[#252B3B] border-[#B9D86A]' : 'bg-[#131722] border-slate-700 hover:border-slate-500'
            }`}
          >
            <HeroSprite heroClass={state.heroClass} outfitId={o.id} size={96} />
            <div className="mt-1 text-xs font-extrabold font-pixel text-white">{o.name}</div>
            {active && <span className="text-[10px] font-bold text-[#B9D86A] mt-0.5">Equipped</span>}
          </button>
        );
      })}
    </div>
  </ModalWrapper>
);

export const StatsModal: React.FC<{
  stats: ComputedStats;
  state: GameState;
  onClose: () => void;
}> = ({ stats, state, onClose }) => (
  <ModalWrapper title="Detailed Hero Attributes" onClose={onClose}>
    <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4 flex flex-col gap-2.5 text-sm font-mono-num">
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Combat Power</span>
        <span className="font-extrabold text-amber-300">{stats.combatPower.toLocaleString()}</span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Attack (ATK)</span>
        <span className="font-bold text-white">{stats.atk.toLocaleString()}</span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Defense (DEF)</span>
        <span className="font-bold text-white">{stats.def.toLocaleString()}</span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Max Health (HP)</span>
        <span className="font-bold text-white">{stats.maxHp.toLocaleString()}</span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Speed (SPD)</span>
        <span className="font-bold text-white">{stats.spd.toLocaleString()}</span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Crit Rate / Crit DMG</span>
        <span className="font-bold text-amber-300">{stats.critRate}% / {stats.critDmg}%</span>
      </div>
      <div className="flex justify-between py-1.5">
        <span className="text-slate-400 font-sans font-semibold">Monsters Defeated</span>
        <span className="font-bold text-white">{state.statsTracker.kills.toLocaleString()}</span>
      </div>
    </div>
  </ModalWrapper>
);

export const ProfileModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onRename: (name: string) => void;
  onResetSave: () => void;
}> = ({ state, onClose, onRename, onResetSave }) => {
  const [nameInput, setNameInput] = useState(state.heroName);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ModalWrapper title="Hero Profile & Save" onClose={onClose}>
      <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4 flex flex-col gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">Hero Name</label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={16}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#1B202C] border border-slate-600 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
            <button
              type="button"
              onClick={() => {
                if (nameInput.trim()) onRename(nameInput.trim());
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold"
            >
              Save
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Progress auto-saves in this browser.</span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs font-bold text-rose-400 hover:underline"
            >
              Reset Save
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onResetSave();
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
            >
              Confirm Reset
            </button>
          )}
        </div>
      </div>
    </ModalWrapper>
  );
};
