import React from 'react';
import { EquipSlot, HeroClassId, OutfitAppearance } from '../types/game';
import { OUTFITS } from '../data/gameData';

interface PxProps {
  x: number;
  y: number;
  w?: number;
  h?: number;
  f: string;
}

const Px: React.FC<PxProps> = ({ x, y, w = 1, h = 1, f }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} />
);

const INK = '#0B0E14';

export const HeroSprite: React.FC<{
  heroClass: HeroClassId;
  outfitId: string;
  action?: 'idle' | 'attack' | 'hit';
  size?: number;
}> = ({ heroClass, outfitId, action = 'idle', size = 192 }) => {
  const outfit: OutfitAppearance = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const isAttack = action === 'attack';
  const eyeColor =
    heroClass === 'sorcerer' ? '#F43F5E' : heroClass === 'bladewarden' ? '#3B82F6' : '#A855F7';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className={`pixelated select-none overflow-visible transition-transform duration-100 ${
        action === 'idle' ? 'animate-breathe' : ''
      } ${isAttack ? 'translate-x-2 -translate-y-1' : ''} ${
        action === 'hit' ? '-translate-x-2 opacity-80' : ''
      }`}
    >
      {/* 64x64 Ground Shadow */}
      <Px x={18} y={59} w={28} h={2} f="rgba(0,0,0,0.35)" />
      <Px x={21} y={61} w={22} h={1} f="rgba(0,0,0,0.22)" />

      {/* Flowing Pixel Cloak */}
      <Px x={20} y={32} w={24} h={18} f={INK} />
      <Px x={18} y={36} w={28} h={14} f={INK} />
      <Px x={17} y={42} w={30} h={9} f={INK} />
      <Px x={19} y={34} w={26} h={15} f={outfit.cloakColor} />
      <Px x={18} y={42} w={28} h={8} f={outfit.cloakColor} />
      {/* Cloak Shadows */}
      <Px x={19} y={43} w={3} h={7} f="rgba(0,0,0,0.28)" />
      <Px x={42} y={43} w={3} h={7} f="rgba(0,0,0,0.28)" />

      {/* Floating Grimoire (Sorcerer & Spellblade) */}
      {(heroClass === 'sorcerer' || heroClass === 'spellblade') && (
        <g className="animate-float-slow">
          <Px x={47} y={18} w={13} h={12} f={INK} />
          <Px x={48} y={19} w={5} h={10} f="#60A5FA" />
          <Px x={54} y={19} w={5} h={10} f="#93C5FD" />
          <Px x={49} y={20} w={3} h={7} f="#EFF6FF" />
          <Px x={55} y={20} w={3} h={7} f="#DBEAFE" />
          <Px x={50} y={22} w={1} h={2} f="#2563EB" />
          <Px x={56} y={22} w={1} h={2} f="#2563EB" />
          <Px x={53} y={19} w={1} h={10} f={INK} />
        </g>
      )}

      {/* Floating Shield Relic (Bladewarden) */}
      {heroClass === 'bladewarden' && (
        <g className="animate-float-slow">
          <Px x={48} y={19} w={11} h={11} f={INK} />
          <Px x={49} y={20} w={9} h={8} f="#CBD5E1" />
          <Px x={51} y={28} w={5} h={2} f="#CBD5E1" />
          <Px x={50} y={21} w={7} h={6} f="#DC2626" />
          <Px x={52} y={23} w={3} h={3} f="#FBBF24" />
        </g>
      )}

      {/* Legs & Buckled Pixel Boots */}
      <Px x={24} y={47} w={6} h={13} f={INK} />
      <Px x={34} y={47} w={6} h={13} f={INK} />
      <Px x={25} y={47} w={4} h={5} f="#475569" />
      <Px x={35} y={47} w={4} h={5} f="#475569" />
      <Px x={23} y={52} w={7} h={7} f={INK} />
      <Px x={34} y={52} w={7} h={7} f={INK} />
      <Px x={24} y={53} w={5} h={5} f="#5C3A31" />
      <Px x={35} y={53} w={5} h={5} f="#5C3A31" />
      <Px x={24} y={57} w={5} h={1} f="#3A221C" />
      <Px x={35} y={57} w={5} h={1} f="#3A221C" />

      {/* Tunic & Shirt */}
      <Px x={23} y={32} w={18} h={16} f={INK} />
      <Px x={24} y={33} w={16} h={14} f={outfit.tunicColor} />
      {/* White V-Shirt */}
      <Px x={29} y={33} w={6} h={4} f="#F8FAFC" />
      <Px x={30} y={37} w={4} h={3} f="#F8FAFC" />
      <Px x={31} y={40} w={2} h={2} f="#E2E8F0" />
      {/* Gold Belt */}
      <Px x={24} y={43} w={16} h={2} f="#78350F" />
      <Px x={30} y={42} w={4} h={4} f={INK} />
      <Px x={31} y={43} w={2} h={2} f="#FBBF24" />

      {/* Fluffy White Collar Mantle */}
      <Px x={20} y={30} w={24} h={5} f={INK} />
      <Px x={21} y={31} w={22} h={3} f="#F8FAFC" />
      <Px x={23} y={34} w={18} h={1} f="#CBD5E1" />
      <Px x={31} y={32} w={2} h={2} f="#FBBF24" />

      {/* Weapon Held Diagonally */}
      {heroClass === 'sorcerer' && (
        <g transform={isAttack ? 'translate(2,-2)' : undefined}>
          {/* Staff Shaft */}
          <Px x={12} y={31} w={4} h={3} f={INK} />
          <Px x={15} y={33} w={4} h={3} f={INK} />
          <Px x={18} y={35} w={5} h={3} f={INK} />
          <Px x={22} y={37} w={5} h={3} f={INK} />
          <Px x={26} y={39} w={5} h={3} f={INK} />
          <Px x={30} y={41} w={5} h={3} f={INK} />
          <Px x={34} y={43} w={5} h={3} f={INK} />
          <Px x={38} y={45} w={5} h={3} f={INK} />

          <Px x={13} y={32} w={2} h={1} f="#D97706" />
          <Px x={16} y={34} w={3} h={1} f="#D97706" />
          <Px x={19} y={36} w={4} h={1} f="#D97706" />
          <Px x={23} y={38} w={4} h={1} f="#D97706" />
          <Px x={27} y={40} w={4} h={1} f="#D97706" />
          <Px x={31} y={42} w={4} h={1} f="#D97706" />
          <Px x={35} y={44} w={4} h={1} f="#D97706" />
          <Px x={39} y={46} w={3} h={1} f="#FBBF24" />

          {/* Sun-Ruby Staff Head */}
          <Px x={41} y={43} w={11} h={11} f={INK} />
          <Px x={42} y={44} w={9} h={9} f="#FBBF24" />
          <Px x={44} y={42} w={5} h={2} f="#FDE047" />
          <Px x={44} y={53} w={5} h={2} f="#D97706" />
          <Px x={45} y={46} w={3} h={5} f="#EF4444" />
          <Px x={44} y={47} w={5} h={3} f="#EF4444" />
          <Px x={45} y={47} w={1} h={1} f="#FCA5A5" />
        </g>
      )}

      {heroClass === 'bladewarden' && (
        <g transform={isAttack ? 'translate(3,-3)' : undefined}>
          {/* Crimson Greatsword */}
          <Px x={13} y={47} w={5} h={5} f={INK} />
          <Px x={14} y={48} w={3} h={3} f="#DC2626" />
          <Px x={16} y={43} w={6} h={6} f={INK} />
          <Px x={17} y={44} w={4} h={4} f="#FBBF24" />
          {/* Blade diagonal */}
          <Px x={20} y={41} w={5} h={4} f={INK} />
          <Px x={24} y={38} w={5} h={4} f={INK} />
          <Px x={28} y={35} w={5} h={4} f={INK} />
          <Px x={32} y={32} w={5} h={4} f={INK} />
          <Px x={36} y={29} w={5} h={4} f={INK} />
          <Px x={40} y={26} w={6} h={4} f={INK} />
          <Px x={44} y={23} w={5} h={4} f={INK} />

          <Px x={21} y={42} w={3} h={2} f="#E2E8F0" />
          <Px x={25} y={39} w={3} h={2} f="#E2E8F0" />
          <Px x={29} y={36} w={3} h={2} f="#F8FAFC" />
          <Px x={33} y={33} w={3} h={2} f="#E2E8F0" />
          <Px x={37} y={30} w={3} h={2} f="#F8FAFC" />
          <Px x={41} y={27} w={4} h={2} f="#F8FAFC" />
          <Px x={45} y={24} w={3} h={2} f="#FFFFFF" />
          {/* Crimson Fuller */}
          <Px x={26} y={39} w={2} h={1} f="#EF4444" />
          <Px x={34} y={33} w={2} h={1} f="#EF4444" />
        </g>
      )}

      {heroClass === 'spellblade' && (
        <g transform={isAttack ? 'translate(2,-2)' : undefined}>
          {/* Dual Staff + Runeblade */}
          <Px x={13} y={32} w={30} h={2} f={INK} />
          <Px x={14} y={33} w={28} h={1} f="#A855F7" />
          <Px x={42} y={44} w={8} h={8} f={INK} />
          <Px x={43} y={45} w={6} h={6} f="#FBBF24" />
          <Px x={45} y={47} w={2} h={2} f="#A855F7" />
          {/* Astral Blade */}
          <Px x={18} y={45} w={5} h={4} f={INK} />
          <Px x={22} y={42} w={5} h={4} f={INK} />
          <Px x={26} y={39} w={5} h={4} f={INK} />
          <Px x={30} y={36} w={5} h={4} f={INK} />
          <Px x={34} y={33} w={5} h={4} f={INK} />
          <Px x={38} y={30} w={5} h={4} f={INK} />
          <Px x={42} y={27} w={5} h={4} f={INK} />
          <Px x={23} y={43} w={3} h={2} f="#38BDF8" />
          <Px x={27} y={40} w={3} h={2} f="#E0F2FE" />
          <Px x={31} y={37} w={3} h={2} f="#38BDF8" />
          <Px x={35} y={34} w={3} h={2} f="#E0F2FE" />
          <Px x={39} y={31} w={3} h={2} f="#FFFFFF" />
          <Px x={43} y={28} w={3} h={2} f="#FFFFFF" />
        </g>
      )}

      {/* Pixel Hands */}
      <Px x={20} y={37} w={4} h={4} f={INK} />
      <Px x={21} y={38} w={2} h={2} f="#FDE6D8" />
      <Px x={40} y={38} w={4} h={4} f={INK} />
      <Px x={41} y={39} w={2} h={2} f="#FDE6D8" />

      {/* Fox Ears */}
      {outfit.earStyle === 'fox' && (
        <>
          {/* Left Ear */}
          <Px x={18} y={6} w={7} h={9} f={INK} />
          <Px x={19} y={7} w={5} h={7} f={outfit.hairColor} />
          <Px x={20} y={9} w={3} h={4} f="#F9A8D4" />
          {/* Right Ear */}
          <Px x={39} y={6} w={7} h={9} f={INK} />
          <Px x={40} y={7} w={5} h={7} f={outfit.hairColor} />
          <Px x={41} y={9} w={3} h={4} f="#F9A8D4" />
        </>
      )}

      {/* Chibi Head Silhouette */}
      <Px x={20} y={10} w={24} h={21} f={INK} />
      <Px x={18} y={13} w={28} h={15} f={INK} />
      {/* Hair Mass */}
      <Px x={21} y={11} w={22} h={18} f={outfit.hairColor} />
      <Px x={19} y={14} w={26} h={12} f={outfit.hairColor} />

      {/* Pixel Face */}
      <Px x={22} y={18} w={20} h={11} f="#FFE8DC" />
      <Px x={24} y={29} w={16} h={1} f="#F6C8B6" />

      {/* Hair Bangs */}
      <Px x={21} y={12} w={22} h={6} f={outfit.hairColor} />
      <Px x={23} y={18} w={4} h={2} f={outfit.hairColor} />
      <Px x={30} y={18} w={4} h={3} f={outfit.hairColor} />
      <Px x={37} y={18} w={4} h={2} f={outfit.hairColor} />
      <Px x={22} y={11} w={18} h={2} f="rgba(255,255,255,0.45)" />

      {/* Expressive Pixel Eyes */}
      {/* Left Eye */}
      <Px x={24} y={21} w={4} h={5} f={INK} />
      <Px x={25} y={22} w={2} h={3} f="#FFFFFF" />
      <Px x={26} y={23} w={2} h={2} f={eyeColor} />
      <Px x={25} y={22} w={1} h={1} f="#FFFFFF" />
      {/* Right Eye */}
      <Px x={36} y={21} w={4} h={5} f={INK} />
      <Px x={37} y={22} w={2} h={3} f="#FFFFFF" />
      <Px x={36} y={23} w={2} h={2} f={eyeColor} />
      <Px x={37} y={22} w={1} h={1} f="#FFFFFF" />

      {/* Cheeks & Pixel Smile */}
      <Px x={23} y={26} w={2} h={1} f="#FDA4AF" />
      <Px x={39} y={26} w={2} h={1} f="#FDA4AF" />
      <Px x={30} y={27} w={4} h={1} f={INK} />

      {/* Head Accessories */}
      {outfit.accessory === 'blossom' && (
        <g>
          <Px x={18} y={12} w={7} h={7} f={INK} />
          <Px x={19} y={13} w={5} h={5} f="#FB7185" />
          <Px x={20} y={12} w={3} h={1} f="#F43F5E" />
          <Px x={20} y={18} w={3} h={1} f="#F43F5E" />
          <Px x={21} y={15} w={1} h={1} f="#FDE047" />
        </g>
      )}
      {outfit.accessory === 'crown' && (
        <g>
          <Px x={26} y={6} w={12} h={5} f={INK} />
          <Px x={27} y={7} w={2} h={3} f="#FBBF24" />
          <Px x={31} y={6} w={2} h={4} f="#FDE047" />
          <Px x={35} y={7} w={2} h={3} f="#FBBF24" />
          <Px x={27} y={9} w={10} h={2} f="#F59E0B" />
        </g>
      )}
      {outfit.accessory === 'ribbon' && (
        <g>
          <Px x={18} y={12} w={7} h={5} f={INK} />
          <Px x={19} y={13} w={2} h={3} f="#3B82F6" />
          <Px x={22} y={13} w={2} h={3} f="#60A5FA" />
          <Px x={21} y={14} w={1} h={1} f="#EFF6FF" />
        </g>
      )}
      {outfit.accessory === 'feather' && (
        <g>
          <Px x={17} y={7} w={5} h={9} f={INK} />
          <Px x={18} y={8} w={3} h={7} f="#34D399" />
          <Px x={19} y={9} w={1} h={5} f="#A7F3D0" />
        </g>
      )}
    </svg>
  );
};

export const FantomonSprite: React.FC<{
  fantomonId: string;
  size?: number;
  bubbleText?: string;
}> = ({ fantomonId, size = 76, bubbleText }) => {
  const palette =
    fantomonId === 'emberkit'
      ? { body: '#FB923C', belly: '#FFF7ED', horn: '#EA580C', ear: '#F97316', eye: '#DC2626' }
      : fantomonId === 'mossbear'
      ? { body: '#4ADE80', belly: '#ECFDF5', horn: '#15803D', ear: '#22C55E', eye: '#166534' }
      : fantomonId === 'zephyrowl'
      ? { body: '#38BDF8', belly: '#F0F9FF', horn: '#0369A1', ear: '#0EA5E9', eye: '#0284C7' }
      : { body: '#A78BFA', belly: '#F5F3FF', horn: '#7E22CE', ear: '#8B5CF6', eye: '#6D28D9' };

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {bubbleText && (
        <div className="mb-0.5 px-1.5 py-0.5 bg-[#B9D86A] border-2 border-[#0B0E14] text-[8px] font-bold font-pixel text-[#0B0E14] leading-none shadow-xs">
          {bubbleText}
        </div>
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        className="pixelated animate-bob-pet overflow-visible"
      >
        <Px x={18} y={55} w={28} h={3} f="rgba(0,0,0,0.32)" />
        {/* Fluffy Pixel Tail */}
        <Px x={9} y={32} w={9} h={10} f={INK} />
        <Px x={10} y={33} w={7} h={8} f={palette.ear} />
        <Px x={11} y={34} w={3} h={4} f={palette.belly} />
        {/* Body */}
        <Px x={18} y={36} w={28} h={15} f={INK} />
        <Px x={19} y={37} w={26} h={13} f={palette.body} />
        <Px x={25} y={40} w={14} h={8} f={palette.belly} />
        {/* Legs */}
        <Px x={21} y={50} w={6} h={6} f={INK} />
        <Px x={22} y={50} w={4} h={5} f={palette.body} />
        <Px x={37} y={50} w={6} h={6} f={INK} />
        <Px x={38} y={50} w={4} h={5} f={palette.body} />
        {/* Head */}
        <Px x={19} y={18} w={26} h={20} f={INK} />
        <Px x={20} y={19} w={24} h={18} f={palette.belly} />
        {/* Ears */}
        <Px x={11} y={16} w={9} h={7} f={INK} />
        <Px x={12} y={17} w={7} h={5} f={palette.ear} />
        <Px x={44} y={16} w={9} h={7} f={INK} />
        <Px x={45} y={17} w={7} h={5} f={palette.ear} />
        {/* Horns */}
        <Px x={23} y={9} w={5} h={10} f={INK} />
        <Px x={24} y={10} w={3} h={8} f={palette.horn} />
        <Px x={36} y={9} w={5} h={10} f={INK} />
        <Px x={37} y={10} w={3} h={8} f={palette.horn} />
        {/* Head Tuft */}
        <Px x={29} y={13} w={6} h={6} f={INK} />
        <Px x={30} y={14} w={4} h={4} f={palette.body} />
        {/* Eyes */}
        <Px x={25} y={26} w={4} h={5} f={palette.eye} />
        <Px x={26} y={27} w={1} h={1} f="#FFFFFF" />
        <Px x={35} y={26} w={4} h={5} f={palette.eye} />
        <Px x={36} y={27} w={1} h={1} f="#FFFFFF" />
        {/* Nose/Smile */}
        <Px x={30} y={32} w={4} h={1} f={INK} />
      </svg>
    </div>
  );
};

export const ClassCrest: React.FC<{ heroClass: HeroClassId }> = ({ heroClass }) => {
  const color =
    heroClass === 'bladewarden' ? '#F87171' : heroClass === 'spellblade' ? '#C084FC' : '#60A5FA';

  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className="pixelated opacity-45 pointer-events-none select-none"
    >
      {/* Pixel Halo Ring */}
      <Px x={20} y={6} w={24} h={2} f={color} />
      <Px x={20} y={54} w={24} h={2} f={color} />
      <Px x={8} y={18} w={2} h={24} f={color} />
      <Px x={54} y={18} w={2} h={24} f={color} />
      <Px x={12} y={12} w={6} h={2} f={color} />
      <Px x={46} y={12} w={6} h={2} f={color} />
      <Px x={12} y={48} w={6} h={2} f={color} />
      <Px x={46} y={48} w={6} h={2} f={color} />

      {heroClass === 'bladewarden' && (
        <>
          <Px x={30} y={14} w={4} h={30} f={color} />
          <Px x={22} y={36} w={20} h={4} f={color} />
          <Px x={29} y={42} w={6} h={6} f={color} />
        </>
      )}
      {heroClass === 'sorcerer' && (
        <>
          <Px x={16} y={36} w={14} h={10} f={color} />
          <Px x={34} y={36} w={14} h={10} f={color} />
          <Px x={29} y={16} w={6} h={18} f={color} />
          <Px x={26} y={18} w={12} h={5} f={color} />
        </>
      )}
      {heroClass === 'spellblade' && (
        <>
          <Px x={18} y={42} w={28} h={4} f={color} />
          <Px x={30} y={16} w={4} h={32} f={color} />
          <Px x={22} y={24} w={20} h={4} f={color} />
        </>
      )}
    </svg>
  );
};

export const GearIcon: React.FC<{ slot: EquipSlot; variant?: number; size?: number }> = ({
  slot,
  variant = 0,
  size = 44,
}) => {
  if (slot === 'weapon') {
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
          <Px x={12} y={46} w={6} h={6} f={INK} />
          <Px x={13} y={47} w={4} h={4} f="#DC2626" />
          <Px x={16} y={38} w={10} h={10} f={INK} />
          <Px x={17} y={39} w={8} h={8} f="#FBBF24" />
          <Px x={24} y={34} w={8} h={6} f={INK} />
          <Px x={30} y={28} w={8} h={6} f={INK} />
          <Px x={36} y={22} w={8} h={6} f={INK} />
          <Px x={42} y={16} w={8} h={6} f={INK} />
          <Px x={46} y={12} w={6} h={6} f={INK} />
          <Px x={25} y={35} w={6} h={4} f="#E2E8F0" />
          <Px x={31} y={29} w={6} h={4} f="#F8FAFC" />
          <Px x={37} y={23} w={6} h={4} f="#E2E8F0" />
          <Px x={43} y={17} w={6} h={4} f="#F8FAFC" />
          <Px x={47} y={13} w={4} h={4} f="#FFFFFF" />
          <Px x={32} y={30} w={3} h={2} f="#EF4444" />
          <Px x={38} y={24} w={3} h={2} f="#EF4444" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
        <Px x={12} y={46} w={6} h={6} f={INK} />
        <Px x={16} y={42} w={6} h={6} f={INK} />
        <Px x={20} y={38} w={6} h={6} f={INK} />
        <Px x={24} y={34} w={6} h={6} f={INK} />
        <Px x={28} y={30} w={6} h={6} f={INK} />
        <Px x={13} y={47} w={4} h={4} f="#B45309" />
        <Px x={17} y={43} w={4} h={4} f="#D97706" />
        <Px x={21} y={39} w={4} h={4} f="#D97706" />
        <Px x={25} y={35} w={4} h={4} f="#F59E0B" />
        <Px x={29} y={31} w={4} h={4} f="#FBBF24" />
        {/* Sun Head */}
        <Px x={32} y={12} w={20} h={20} f={INK} />
        <Px x={34} y={14} w={16} h={16} f="#FBBF24" />
        <Px x={38} y={18} w={8} h={8} f="#3B82F6" />
        <Px x={39} y={19} w={3} h={3} f="#93C5FD" />
      </svg>
    );
  }

  if (slot === 'offhand') {
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
          <Px x={16} y={12} w={32} h={32} f={INK} />
          <Px x={20} y={44} w={24} h={6} f={INK} />
          <Px x={26} y={50} w={12} h={4} f={INK} />
          <Px x={18} y={14} w={28} h={28} f="#CBD5E1" />
          <Px x={22} y={42} w={20} h={6} f="#94A3B8" />
          <Px x={28} y={48} w={8} h={4} f="#94A3B8" />
          <Px x={21} y={17} w={22} h={22} f="#2563EB" />
          <Px x={28} y={24} w={8} h={8} f="#FBBF24" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
        <Px x={14} y={12} w={36} h={40} f={INK} />
        <Px x={16} y={14} w={6} h={36} f="#64748B" />
        <Px x={22} y={14} w={26} h={36} f="#334155" />
        <Px x={24} y={16} w={22} h={32} f="#475569" />
        <Px x={30} y={24} w={10} h={12} f="#38BDF8" />
        <Px x={32} y={26} w={4} h={4} f="#E0F2FE" />
      </svg>
    );
  }

  if (slot === 'helm') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
        <Px x={10} y={14} w={10} h={14} f={INK} />
        <Px x={44} y={14} w={10} h={14} f={INK} />
        <Px x={12} y={16} w={6} h={10} f="#38BDF8" />
        <Px x={46} y={16} w={6} h={10} f="#38BDF8" />
        <Px x={16} y={20} w={32} h={26} f={INK} />
        <Px x={18} y={22} w={28} h={22} f="#475569" />
        <Px x={20} y={24} w={24} h={8} f="#64748B" />
        <Px x={28} y={28} w={8} h={8} f="#38BDF8" />
        <Px x={30} y={30} w={3} h={3} f="#E0F2FE" />
      </svg>
    );
  }

  if (slot === 'armor') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
        <Px x={12} y={16} w={40} h={14} f={INK} />
        <Px x={18} y={14} w={28} h={36} f={INK} />
        <Px x={20} y={16} w={24} h={32} f="#F1F5F9" />
        <Px x={14} y={18} w={8} h={10} f="#64748B" />
        <Px x={42} y={18} w={8} h={10} f="#64748B" />
        <Px x={28} y={16} w={8} h={10} f="#2563EB" />
        <Px x={20} y={36} w={24} h={5} f="#1E293B" />
        <Px x={30} y={36} w={4} h={5} f="#FBBF24" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated">
      <Px x={12} y={14} w={16} h={36} f={INK} />
      <Px x={12} y={40} w={24} h={10} f={INK} />
      <Px x={14} y={16} w={12} h={24} f="#4F46E5" />
      <Px x={14} y={42} w={20} h={6} f="#3730A3" />
      <Px x={14} y={20} w={12} h={4} f="#94A3B8" />
      <Px x={34} y={18} w={16} h={34} f={INK} />
      <Px x={34} y={42} w={20} h={10} f={INK} />
      <Px x={36} y={20} w={12} h={22} f="#4338CA" />
      <Px x={36} y={44} w={16} h={6} f="#312E81" />
      <Px x={36} y={24} w={12} h={4} f="#94A3B8" />
    </svg>
  );
};

export const MonsterSprite: React.FC<{
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  isBoss: boolean;
  isHit?: boolean;
  size?: number;
}> = ({ biome, isBoss, isHit, size = 128 }) => {
  const colors =
    biome === 'meadow'
      ? { main: '#4ADE80', shade: '#15803D', accent: '#FEF08A' }
      : biome === 'woods'
      ? { main: '#84CC16', shade: '#3F6212', accent: '#FB923C' }
      : biome === 'ruins'
      ? { main: '#60A5FA', shade: '#1D4ED8', accent: '#E2E8F0' }
      : biome === 'shrine'
      ? { main: '#C084FC', shade: '#6B21A8', accent: '#F472B6' }
      : { main: '#F87171', shade: '#991B1B', accent: '#FBBF24' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className={`pixelated select-none overflow-visible transition-transform duration-100 ${
        isHit ? 'translate-x-2 brightness-125' : 'animate-breathe'
      }`}
    >
      <Px x={14} y={56} w={36} h={3} f="rgba(0,0,0,0.35)" />

      {isBoss ? (
        <g>
          {/* Boss Horns & Crown */}
          <Px x={12} y={8} w={7} h={10} f={INK} />
          <Px x={13} y={9} w={5} h={8} f={colors.accent} />
          <Px x={45} y={8} w={7} h={10} f={INK} />
          <Px x={46} y={9} w={5} h={8} f={colors.accent} />
          <Px x={22} y={8} w={20} h={9} f={INK} />
          <Px x={23} y={9} w={4} h={7} f="#FBBF24" />
          <Px x={30} y={7} w={4} h={9} f="#FDE047" />
          <Px x={37} y={9} w={4} h={7} f="#FBBF24" />
          <Px x={23} y={13} w={18} h={3} f="#F59E0B" />

          {/* Heavy Pixel Boss Body */}
          <Px x={10} y={18} w={44} h={36} f={INK} />
          <Px x={8} y={24} w={48} h={24} f={INK} />
          <Px x={12} y={20} w={40} h={32} f={colors.main} />
          <Px x={10} y={26} w={44} h={20} f={colors.main} />
          {/* Shading */}
          <Px x={12} y={44} w={40} h={8} f={colors.shade} />
          <Px x={16} y={22} w={8} h={4} f="rgba(255,255,255,0.35)" />
          {/* Angry Eyes */}
          <Px x={18} y={30} w={8} h={6} f={INK} />
          <Px x={20} y={32} w={5} h={3} f="#FEF08A" />
          <Px x={38} y={30} w={8} h={6} f={INK} />
          <Px x={39} y={32} w={5} h={3} f="#FEF08A" />
          {/* Jagged Fangs */}
          <Px x={22} y={40} w={20} h={4} f={INK} />
          <Px x={24} y={40} w={3} h={2} f="#FFFFFF" />
          <Px x={30} y={40} w={4} h={2} f="#FFFFFF" />
          <Px x={37} y={40} w={3} h={2} f="#FFFFFF" />
        </g>
      ) : (
        <g>
          {/* Sprout */}
          <Px x={29} y={13} w={7} h={8} f={INK} />
          <Px x={30} y={14} w={5} h={6} f={colors.accent} />
          {/* Slime/Creature Body */}
          <Px x={14} y={22} w={36} h={30} f={INK} />
          <Px x={12} y={28} w={40} h={20} f={INK} />
          <Px x={16} y={24} w={32} h={26} f={colors.main} />
          <Px x={14} y={30} w={36} h={16} f={colors.main} />
          <Px x={16} y={44} w={32} h={6} f={colors.shade} />
          <Px x={20} y={27} w={7} h={3} f="rgba(255,255,255,0.42)" />
          {/* Eyes */}
          <Px x={21} y={34} w={5} h={6} f={INK} />
          <Px x={22} y={35} w={2} h={2} f="#FFFFFF" />
          <Px x={38} y={34} w={5} h={6} f={INK} />
          <Px x={39} y={35} w={2} h={2} f="#FFFFFF" />
          {/* Mouth */}
          <Px x={29} y={41} w={6} h={2} f={INK} />
        </g>
      )}
    </svg>
  );
};

export const BossPortrait: React.FC<{
  bossId: string;
  size?: number;
}> = ({ bossId, size = 44 }) => {
  // Unique 64x64 pixel-art head/bust silhouette per Pelagos boss
  if (bossId === 'frostcrown_spire') {
    // Valkor — Glacial Yeti Warden with jagged ice horns & glowing cyan eyes
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={10} y={10} w={9} h={14} f={INK} />
        <Px x={12} y={12} w={5} h={10} f="#67E8F9" />
        <Px x={45} y={10} w={9} h={14} f={INK} />
        <Px x={47} y={12} w={5} h={10} f="#67E8F9" />
        <Px x={16} y={18} w={32} h={36} f={INK} />
        <Px x={12} y={26} w={40} h={24} f={INK} />
        <Px x={18} y={20} w={28} h={32} f="#E0F2FE" />
        <Px x={14} y={28} w={36} h={20} f="#BAE6FD" />
        <Px x={18} y={42} w={28} h={10} f="#7DD3FC" />
        <Px x={22} y={20} w={20} h={6} f="#38BDF8" />
        <Px x={20} y={30} w={8} h={5} f={INK} />
        <Px x={22} y={31} w={4} h={3} f="#22D3EE" />
        <Px x={36} y={30} w={8} h={5} f={INK} />
        <Px x={38} y={31} w={4} h={3} f="#22D3EE" />
        <Px x={24} y={40} w={16} h={4} f={INK} />
        <Px x={26} y={40} w={3} h={2} f="#FFFFFF" />
        <Px x={35} y={40} w={3} h={2} f="#FFFFFF" />
      </svg>
    );
  }

  if (bossId === 'outpost_ashen_fang') {
    // Vexar — Obsidian Fang Raider with crimson asymmetric horn & violet eyes
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={12} y={8} w={8} h={14} f={INK} />
        <Px x={14} y={10} w={4} h={10} f="#F43F5E" />
        <Px x={44} y={12} w={7} h={10} f={INK} />
        <Px x={45} y={14} w={4} h={6} f="#A855F7" />
        <Px x={16} y={18} w={32} h={34} f={INK} />
        <Px x={18} y={20} w={28} h={30} f="#3B0764" />
        <Px x={22} y={20} w={20} h={10} f="#581C87" />
        <Px x={14} y={38} w={36} h={14} f={INK} />
        <Px x={16} y={40} w={32} h={10} f="#4C1D95" />
        <Px x={20} y={28} w={9} h={5} f={INK} />
        <Px x={22} y={29} w={5} h={3} f="#F472B6" />
        <Px x={35} y={28} w={9} h={5} f={INK} />
        <Px x={37} y={29} w={5} h={3} f="#F472B6" />
        <Px x={26} y={37} w={12} h={3} f={INK} />
        <Px x={28} y={37} w={2} h={2} f="#FB7185" />
        <Px x={34} y={37} w={2} h={2} f="#FB7185" />
      </svg>
    );
  }

  if (bossId === 'outpost_dreadreef') {
    // Mordak — Barnacle Tide-Reaver with coral spikes & emerald glare
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={14} y={10} w={10} h={10} f={INK} />
        <Px x={16} y={12} w={6} h={6} f="#FB7185" />
        <Px x={40} y={12} w={8} h={8} f={INK} />
        <Px x={42} y={14} w={4} h={4} f="#F43F5E" />
        <Px x={15} y={18} w={34} h={34} f={INK} />
        <Px x={17} y={20} w={30} h={30} f="#115E59" />
        <Px x={17} y={40} w={30} h={10} f="#0F172A" />
        <Px x={21} y={29} w={8} h={5} f={INK} />
        <Px x={23} y={30} w={4} h={3} f="#A3E635" />
        <Px x={35} y={29} w={8} h={5} f={INK} />
        <Px x={37} y={30} w={4} h={3} f="#A3E635" />
        <Px x={24} y={39} w={16} h={4} f={INK} />
        <Px x={26} y={39} w={3} h={2} f="#FDE047" />
        <Px x={35} y={39} w={3} h={2} f="#FDE047" />
      </svg>
    );
  }

  if (bossId === 'outpost_rimeblight') {
    // Kaelis — Hooded Rimeblight Lich with pale ice skull mask & eclipse aura
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={14} y={10} w={36} h={42} f={INK} />
        <Px x={16} y={12} w={32} h={38} f="#4C1D95" />
        <Px x={20} y={16} w={24} h={28} f={INK} />
        <Px x={22} y={18} w={20} h={24} f="#E0F2FE" />
        <Px x={24} y={27} w={6} h={6} f={INK} />
        <Px x={26} y={29} w={3} h={3} f="#C084FC" />
        <Px x={34} y={27} w={6} h={6} f={INK} />
        <Px x={35} y={29} w={3} h={3} f="#C084FC" />
        <Px x={27} y={37} w={10} h={3} f={INK} />
        <Px x={29} y={14} w={6} h={4} f="#38BDF8" />
      </svg>
    );
  }

  if (bossId === 'outpost_gloomwake') {
    // Malrik — Obsidian Bastion Knight with iron crown & crimson visor
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={18} y={8} w={6} h={10} f={INK} />
        <Px x={20} y={10} w={2} h={6} f="#94A3B8" />
        <Px x={40} y={8} w={6} h={10} f={INK} />
        <Px x={42} y={10} w={2} h={6} f="#94A3B8" />
        <Px x={16} y={16} w={32} h={36} f={INK} />
        <Px x={18} y={18} w={28} h={32} f="#1E293B" />
        <Px x={20} y={20} w={24} h={8} f="#334155" />
        <Px x={20} y={29} w={24} h={6} f={INK} />
        <Px x={22} y={31} w={7} h={2} f="#EF4444" />
        <Px x={35} y={31} w={7} h={2} f="#EF4444" />
        <Px x={22} y={39} w={20} h={8} f="#0F172A" />
        <Px x={28} y={41} w={8} h={4} f="#A855F7" />
      </svg>
    );
  }

  if (bossId === 'smugglers_cove') {
    // Captain Marlowe — Black-Sail Corsair with tricorne hat & eyepatch
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={10} y={14} w={44} h={10} f={INK} />
        <Px x={18} y={8} w={28} h={8} f={INK} />
        <Px x={12} y={16} w={40} h={6} f="#1E293B" />
        <Px x={20} y={10} w={24} h={6} f="#334155" />
        <Px x={29} y={12} w={6} h={5} f="#FBBF24" />
        <Px x={18} y={24} w={28} h={26} f={INK} />
        <Px x={20} y={26} w={24} h={22} f="#F3C6AE" />
        <Px x={20} y={38} w={24} h={10} f="#BE123C" />
        <Px x={22} y={29} w={7} h={5} f={INK} />
        <Px x={20} y={28} w={11} h={2} f={INK} />
        <Px x={36} y={29} w={6} h={5} f={INK} />
        <Px x={37} y={30} w={3} h={3} f="#FFFFFF" />
        <Px x={27} y={40} w={10} h={2} f="#FDE047" />
      </svg>
    );
  }

  if (bossId === 'reef_trade_city') {
    // Vaelor, Reef Occupier — Deep-Sea Abyssal Kraken Knight
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={12} y={12} w={10} h={14} f={INK} />
        <Px x={14} y={14} w={6} h={10} f="#F43F5E" />
        <Px x={42} y={12} w={10} h={14} f={INK} />
        <Px x={44} y={14} w={6} h={10} f="#F43F5E" />
        <Px x={16} y={16} w={32} h={36} f={INK} />
        <Px x={18} y={18} w={28} h={32} f="#31102F" />
        <Px x={22} y={20} w={20} h={10} f="#881337" />
        <Px x={20} y={29} w={9} h={5} f={INK} />
        <Px x={22} y={30} w={5} h={3} f="#2DD4BF" />
        <Px x={35} y={29} w={9} h={5} f={INK} />
        <Px x={37} y={30} w={5} h={3} f="#2DD4BF" />
        <Px x={22} y={39} w={4} h={9} f="#9F1239" />
        <Px x={30} y={39} w={4} h={10} f="#BE123C" />
        <Px x={38} y={39} w={4} h={9} f="#9F1239" />
      </svg>
    );
  }

  if (bossId === 'solstice_harbor') {
    // Pyra, Harbor Warlord — Crimson-Iron Siege Commander
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={22} y={6} w={20} h={10} f={INK} />
        <Px x={24} y={8} w={16} h={6} f="#F97316" />
        <Px x={15} y={16} w={34} h={36} f={INK} />
        <Px x={17} y={18} w={30} h={32} f="#27272A" />
        <Px x={19} y={20} w={26} h={8} f="#7F1D1D" />
        <Px x={19} y={28} w={26} h={7} f={INK} />
        <Px x={21} y={30} w={8} h={3} f="#FBBF24" />
        <Px x={35} y={30} w={8} h={3} f="#FBBF24" />
        <Px x={22} y={39} w={20} h={9} f="#450A0A" />
        <Px x={28} y={40} w={8} h={5} f="#EF4444" />
      </svg>
    );
  }

  if (bossId === 'valenport_prologue') {
    // Siegebreaker Vorn — Valenport Siege Vanguard Commander
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={10} y={8} w={8} h={14} f={INK} />
        <Px x={12} y={10} w={4} h={10} f="#EF4444" />
        <Px x={46} y={8} w={8} h={14} f={INK} />
        <Px x={48} y={10} w={4} h={10} f="#EF4444" />
        <Px x={17} y={15} w={30} h={36} f={INK} />
        <Px x={19} y={17} w={26} h={32} f="#1F2937" />
        <Px x={21} y={19} w={22} h={8} f="#475569" />
        <Px x={19} y={27} w={26} h={7} f={INK} />
        <Px x={21} y={29} w={8} h={3} f="#F43F5E" />
        <Px x={35} y={29} w={8} h={3} f="#F43F5E" />
        <Px x={23} y={38} w={18} h={9} f="#7F1D1D" />
        <Px x={28} y={40} w={8} h={5} f="#FBBF24" />
      </svg>
    );
  }

  if (bossId !== 'water') {
    // Town Occupier — Shadow Vanguard Raider with horned iron helm & red eyes
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={14} y={10} w={6} h={10} f={INK} />
        <Px x={15} y={12} w={4} h={6} f="#94A3B8" />
        <Px x={44} y={10} w={6} h={10} f={INK} />
        <Px x={45} y={12} w={4} h={6} f="#94A3B8" />
        <Px x={17} y={17} w={30} h={34} f={INK} />
        <Px x={19} y={19} w={26} h={30} f="#2E1065" />
        <Px x={21} y={21} w={22} h={8} f="#4C1D95" />
        <Px x={20} y={29} w={9} h={5} f={INK} />
        <Px x={22} y={30} w={5} h={3} f="#F43F5E" />
        <Px x={35} y={29} w={9} h={5} f={INK} />
        <Px x={37} y={30} w={5} h={3} f="#F43F5E" />
        <Px x={24} y={39} w={16} h={5} f={INK} />
        <Px x={26} y={40} w={12} h={3} f="#64748B" />
      </svg>
    );
  }

  // Default ('water'): Thalassa — Pelagos Siren Empress with coral crown & glowing cyan eyes
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
      <Px x={12} y={14} w={8} h={16} f={INK} />
      <Px x={14} y={16} w={4} h={12} f="#38BDF8" />
      <Px x={44} y={14} w={8} h={16} f={INK} />
      <Px x={46} y={16} w={4} h={12} f="#38BDF8" />
      <Px x={22} y={8} w={20} h={9} f={INK} />
      <Px x={24} y={10} w={4} h={6} f="#FEF08A" />
      <Px x={30} y={8} w={4} h={8} f="#38BDF8" />
      <Px x={36} y={10} w={4} h={6} f="#FEF08A" />
      <Px x={18} y={17} w={28} h={34} f={INK} />
      <Px x={20} y={19} w={24} h={30} f="#0284C7" />
      <Px x={22} y={21} w={20} h={22} f="#7DD3FC" />
      <Px x={23} y={29} w={6} h={5} f={INK} />
      <Px x={25} y={30} w={3} h={3} f="#FEF08A" />
      <Px x={35} y={29} w={6} h={5} f={INK} />
      <Px x={36} y={30} w={3} h={3} f="#FEF08A" />
      <Px x={27} y={38} w={10} h={3} f="#0369A1" />
    </svg>
  );
};
