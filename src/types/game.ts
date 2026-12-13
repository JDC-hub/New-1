export type HeroClassId = 'sorcerer' | 'bladewarden' | 'spellblade';

export type EquipSlot = 'weapon' | 'offhand' | 'helm' | 'armor' | 'boots';

export type Rarity = 'common' | 'rare' | 'epic' | 'mythic' | 'celestial';

export type NavTab = 'character' | 'map' | 'tome' | 'sanctuary' | 'arena' | 'portal';

export type CharacterDrawer = 'none' | 'skill' | 'class' | 'fantomon' | 'inventory' | 'outfit' | 'stats';

export type ElementType =
  | 'Earth'
  | 'Fire'
  | 'Water'
  | 'Air'
  | 'Blight'
  | 'Shadow'
  | 'Ash'
  | 'Void'
  | 'Chaos';

export interface ContinentFunctionDef {
  id: 'sunforge_temper' | 'tidal_charter' | 'none';
  title: string;
  actionLabel: string;
  description: string;
  goldCost: number;
}

export type SettlementTier =
  | 'capital'
  | 'city'
  | 'settlement'
  | 'dungeon'
  | 'lore'
  | 'outpost'
  | 'shrine'
  | 'wreck'
  | 'cove';

export interface SettlementDef {
  id: string;
  name: string;
  tier: SettlementTier;
  role: string;
  description: string;
  position: [number, number]; // world [x, z]
  color: string;
  recommendedCp?: number;
  bossName?: string;
  loreEntry?: string;
  occupiedByDarkness?: boolean;
}

export interface ContinentDef {
  id: string;
  name: string;
  regionTitle: string;
  element: ElementType;
  origin: 'Light' | 'Dark' | 'Nexus';
  harbingerName: string;
  harbingerTitle: string;
  lore: string;
  position: [number, number]; // x, z on 3D world map
  primaryColor: number;
  secondaryColor: number;
  glowColor: number;
  hexColor: string;
  recommendedCp: number;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  links: string[];
  specialFunction?: ContinentFunctionDef;
  settlements?: SettlementDef[];
}

export interface GearItem {
  uid: string;
  templateId: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  enhanceLevel: number;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseSpd: number;
  styleVariant: number;
  description: string;
}

export interface SkillDef {
  id: string;
  name: string;
  affinity: 'sword' | 'staff' | 'dual';
  description: string;
  cooldownSec: number;
  powerMultiplier: number;
  healPercent?: number;
  hits: number;
  color: string;
  unlockCostGold: number;
}

export interface FantomonDef {
  id: string;
  name: string;
  title: string;
  element: 'Astral' | 'Ember' | 'Verdant' | 'Gale';
  description: string;
  atkBonusPct: number;
  defBonusPct: number;
  hpBonusPct: number;
  spdBonusPct: number;
  critBonusPct: number;
  bubbleText: string;
  primaryColor: string;
  accentColor: string;
}

export interface StageDef {
  id: number;
  code: string;
  name: string;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  recommendedCp: number;
  enemyName: string;
  bossName: string;
  enemyHp: number;
  enemyAtk: number;
  goldReward: number;
  expReward: number;
  shardReward: number;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  target: number;
  metric: 'kills' | 'enhances' | 'stage' | 'summons' | 'bosses';
  rewardGold: number;
  rewardShards: number;
  rewardExp: number;
}

export interface OutfitAppearance {
  id: string;
  name: string;
  hairColor: string;
  cloakColor: string;
  tunicColor: string;
  accessory: 'blossom' | 'crown' | 'ribbon' | 'feather';
  earStyle: 'fox' | 'human';
}

export interface ComputedStats {
  atk: number;
  def: number;
  maxHp: number;
  spd: number;
  critRate: number;
  critDmg: number;
  combatPower: number;
}

export interface GameState {
  heroName: string;
  heroClass: HeroClassId;
  level: number;
  exp: number;
  rankIndex: number;
  gold: number;
  starShards: number;
  equipped: Record<EquipSlot, GearItem>;
  inventory: GearItem[];
  equippedSkills: string[];
  skillLevels: Record<string, number>;
  unlockedSkills: string[];
  activeFantomonId: string;
  ownedFantomons: Record<string, number>; // id -> level
  outfitId: string;
  currentStage: number;
  highestStage: number;
  currentContinentId: string;
  reclaimedContinents: string[];
  activatedShrines: string[];
  salvagedNodes: Record<string, number>;
  completedContracts: string[];
  clearedOutposts: string[];
  liberatedNodes: string[];
  discoveredLore: string[];
  smugglerUnlocked: boolean;
  autoBattle: boolean;
  soundEnabled: boolean;
  lastIdleCollectAt: number;
  claimedQuests: string[];
  statsTracker: {
    kills: number;
    enhances: number;
    summons: number;
    bosses: number;
  };
}
