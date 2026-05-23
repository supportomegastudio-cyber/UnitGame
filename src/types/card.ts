/** Core card/unit schemas — backend-friendly, localization-ready */

export const RARITIES = [
  'common',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'ancient',
  'divine',
] as const;
export type Rarity = (typeof RARITIES)[number];

export const ELEMENTS = [
  'fire',
  'water',
  'earth',
  'air',
  'light',
  'shadow',
  'arcane',
  'nature',
  'tech',
] as const;
export type Element = (typeof ELEMENTS)[number];

export const ROLES = [
  'tank',
  'melee',
  'ranged',
  'flying',
  'magic',
  'support',
  'summoner',
  'siege',
  'boss-killer',
  'crowd-control',
] as const;
export type Role = (typeof ROLES)[number];

export const ATTACK_TYPES = ['physical', 'magic', 'siege', 'hybrid'] as const;
export type AttackType = (typeof ATTACK_TYPES)[number];

export type UnlockSource =
  | 'player_level'
  | 'world'
  | 'arena'
  | 'boss'
  | 'quest'
  | 'event'
  | 'drop'
  | 'challenge'
  | 'evolution_quest'
  | 'starter';

export interface UnlockCondition {
  source: UnlockSource;
  playerLevel?: number;
  worldId?: string;
  arenaId?: string;
  questId?: string;
  bossId?: string;
  eventId?: string;
  challengeId?: string;
  descriptionKey: string;
}

export interface CombatStats {
  health: number;
  damage: number;
  dps: number;
  attackSpeed: number;
  attackRange: number;
  movementSpeed: number;
}

export interface AbilityDef {
  id: string;
  nameKey: string;
  descriptionKey: string;
  /** Human-readable ability name shown in-game */
  name?: string;
  description?: string;
  cooldownSec?: number;
  type: 'special' | 'passive' | 'active';
}

export interface EvolutionDef {
  id: string;
  nameKey: string;
  /** Evolved form display name */
  displayName?: string;
  unlockLevel: number;
  unlockConditionKey: string;
  statMultiplier: { health: number; damage: number; dps: number };
  newPassiveKey?: string;
  newActiveKey?: string;
  vfxTheme: string;
  sfxTheme: string;
  frameAura: string;
  transformNotesKey: string;
}

export interface UpgradeScaling {
  healthPerLevel: number;
  damagePerLevel: number;
  dpsPerLevel: number;
  goldCostBase: number;
  goldCostGrowth: number;
  shardCostBase: number;
  shardCostGrowth: number;
  maxLevel: number;
}

export interface CardArtDirection {
  portraitPalette: string[];
  silhouette: string;
  vfxTheme: string;
  sfxTheme: string;
  previewAnimationNotes: string;
}

/** Static card definition (content DB) */
export interface CardDefinition {
  id: string;
  sortOrder: number;
  nameKey: string;
  name: string;
  role: Role;
  rarity: Rarity;
  element: Element;
  cost: number;
  unlock: UnlockCondition;
  descriptionKey: string;
  description: string;
  loreKey: string;
  lore: string;
  attackType: AttackType;
  baseStats: CombatStats;
  specialAbility: AbilityDef;
  passiveAbility: AbilityDef;
  activeSkill: AbilityDef;
  counters: string[];
  weaknesses: string[];
  synergies: string[];
  upgrade: UpgradeScaling;
  evolution?: EvolutionDef;
  art: CardArtDirection;
  tags: string[];
  starterFriendly: boolean;
}

/** Player-owned card instance */
export interface PlayerCardState {
  cardId: string;
  level: number;
  shards: number;
  isUnlocked: boolean;
  isNew: boolean;
  isFavorite: boolean;
  evolved: boolean;
  unlockedAt?: number;
}

export interface DeckSlot {
  cardId: string;
  slotIndex: number;
}

export interface DeckPreset {
  id: string;
  nameKey: string;
  name: string;
  cardIds: string[];
  isRecommended?: boolean;
  missionTag?: string;
}

export type SortField =
  | 'rarity'
  | 'level'
  | 'cost'
  | 'role'
  | 'element'
  | 'damage'
  | 'health'
  | 'dps'
  | 'newest'
  | 'favorites'
  | 'upgrade_available'
  | 'unlock_status'
  | 'name';

export type FilterTag =
  | Role
  | 'starter-friendly'
  | 'evolved'
  | 'legendary'
  | 'locked'
  | 'unlocked'
  | 'upgrade-ready';

export interface CollectionFilters {
  search: string;
  roles: Role[];
  elements: Element[];
  rarities: Rarity[];
  tags: FilterTag[];
  showLocked: boolean;
  favoritesOnly: boolean;
  upgradeReadyOnly: boolean;
}
