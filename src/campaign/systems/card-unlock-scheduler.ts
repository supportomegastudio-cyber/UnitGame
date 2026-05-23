/**
 * Curated unlock scheduler for endless PvE progression.
 * - Enforces exact starter deck and world-1 unlock cadence (levels 1-50)
 * - Defers specified units to future worlds
 * - Supports additional card ids beyond mapped roster for long-tail progression
 */

export type CardUnlockTrigger =
  | 'starter'
  | 'level_clear'
  | 'mini_boss'
  | 'world_boss'
  | 'world_complete'
  | 'milestone'
  | 'reward_level'
  | 'chaos_clear';

export interface CardUnlockMilestone {
  cardId: string;
  globalLevel: number;
  worldId: string;
  worldLevel: number;
  trigger: CardUnlockTrigger;
  presentation: 'standard' | 'dramatic' | 'legendary';
}

export const UNIT_TO_CARD_ID = {
  Archer: 'card_002',
  AxeMan: 'card_009',
  BabyDragon: 'card_010',
  Balloon: 'card_011',
  Bandit: 'card_012',
  Barbarian: 'card_013',
  Bats: 'card_014',
  BattleRam: 'card_015',
  BlackKnight: 'card_016',
  BombTower: 'card_017',
  Bomber: 'card_018',
  Bowler: 'card_019',
  DarkWitch: 'card_020',
  ElectroWizard: 'card_021',
  ElixirCollector: 'card_022',
  FireFirespirit: 'card_023',
  FirespiritHut: 'card_024',
  FlyingMachine: 'card_025',
  Giant: 'card_026',
  GiantSkeleton: 'card_027',
  Goblin: 'card_028',
  GoblinArcher: 'card_029',
  GoblinBlowdart: 'card_030',
  GoblinHut: 'card_031',
  IceGolem: 'card_032',
  HogRider: 'card_033',
  IceSpirits: 'card_034',
  IceWizard: 'card_035',
  InfernoTower: 'card_036',
  Knight: 'card_037',
  LavaHound: 'card_038',
  LavaPups: 'card_039',
  MegaBomb: 'card_040',
  MegaKnight: 'card_041',
  MegaMinion: 'card_042',
  Miner: 'card_043',
  Minion: 'card_044',
  MiniPekka: 'card_045',
  Movingcannon: 'card_046',
  Musketeer: 'card_047',
  Pekka: 'card_048',
  Prince: 'card_049',
  Princess: 'card_050',
  RageBarbarian: 'card_051',
  RoyalGiant: 'card_052',
  Skeleton: 'card_053',
  SkeletonBalloon: 'card_054',
  SkeletonWarrior: 'card_055',
  Tombstone: 'card_056',
  Valkyrie: 'card_057',
  Witch: 'card_058',
  Wizard: 'card_059',
  Golem: 'card_060',
} as const;

export type CanonicalUnitName = keyof typeof UNIT_TO_CARD_ID;

const STARTER_UNITS: CanonicalUnitName[] = [
  'Knight',
  'Archer',
  'Goblin',
  'Bomber',
  'Barbarian',
  'Musketeer',
  'Skeleton',
  'IceGolem',
];

const STARTER_IDS: string[] = STARTER_UNITS.map((name) => UNIT_TO_CARD_ID[name]);

const FIRST_50_UNLOCKS: Array<{
  unit: CanonicalUnitName;
  level: number;
  trigger?: CardUnlockTrigger;
  presentation?: CardUnlockMilestone['presentation'];
}> = [
  { unit: 'Bats', level: 3 },
  { unit: 'IceSpirits', level: 5 },
  { unit: 'GoblinArcher', level: 8 },
  { unit: 'BombTower', level: 10, trigger: 'mini_boss', presentation: 'dramatic' },

  { unit: 'BabyDragon', level: 12 },
  { unit: 'FlyingMachine', level: 14 },
  { unit: 'BattleRam', level: 16 },
  { unit: 'HogRider', level: 18 },
  { unit: 'Valkyrie', level: 20, trigger: 'mini_boss', presentation: 'dramatic' },

  { unit: 'Giant', level: 22 },
  { unit: 'MegaMinion', level: 24 },
  { unit: 'Witch', level: 26 },
  { unit: 'GoblinHut', level: 28 },
  { unit: 'InfernoTower', level: 30, trigger: 'mini_boss', presentation: 'dramatic' },

  { unit: 'ElectroWizard', level: 32 },
  { unit: 'Bowler', level: 34 },
  { unit: 'Prince', level: 36 },
  { unit: 'DarkWitch', level: 38 },
  { unit: 'Miner', level: 40, trigger: 'mini_boss', presentation: 'dramatic' },

  { unit: 'Wizard', level: 42 },
  { unit: 'Balloon', level: 44 },
  { unit: 'MiniPekka', level: 46 },
  { unit: 'RoyalGiant', level: 48 },
  { unit: 'MegaKnight', level: 50, trigger: 'world_boss', presentation: 'legendary' },
];

const FUTURE_WORLD_UNLOCKS: Array<{
  unit: CanonicalUnitName;
  level: number;
  trigger?: CardUnlockTrigger;
  presentation?: CardUnlockMilestone['presentation'];
}> = [
  { unit: 'Bandit', level: 52 },
  { unit: 'ElixirCollector', level: 54 },
  { unit: 'GiantSkeleton', level: 56 },
  { unit: 'Minion', level: 58 },
  { unit: 'SkeletonWarrior', level: 60 },
  { unit: 'AxeMan', level: 65 },
  { unit: 'FireFirespirit', level: 70 },
  { unit: 'FirespiritHut', level: 74 },
  { unit: 'GoblinBlowdart', level: 78 },
  { unit: 'MegaBomb', level: 82 },
  { unit: 'Movingcannon', level: 86 },
  { unit: 'BlackKnight', level: 90 },
  { unit: 'Tombstone', level: 94 },
  { unit: 'IceWizard', level: 98 },
  { unit: 'Princess', level: 105 },
  { unit: 'RageBarbarian', level: 110 },
  { unit: 'SkeletonBalloon', level: 115 },
  { unit: 'LavaPups', level: 120 },
  { unit: 'LavaHound', level: 125 },
  { unit: 'Pekka', level: 130 },
  { unit: 'Golem', level: 150, trigger: 'world_boss', presentation: 'legendary' },
];

const WORLDS_ORDER = [
  'greenhaven_forest',
  'ember_volcano',
  'frostfang_kingdom',
  'sandspire_desert',
  'stormpeak_mountains',
  'shadow_realm',
  'crystal_sanctum',
  'sky_citadel',
  'mech_dominion',
  'void_dimension',
] as const;

const LEVELS_PER_WORLD = 50;

function toCardId(cardNum: number): string {
  return `card_${String(cardNum).padStart(3, '0')}`;
}

function pushUnlock(
  schedule: CardUnlockMilestone[],
  cardId: string,
  globalLevel: number,
  trigger: CardUnlockTrigger,
  presentation: CardUnlockMilestone['presentation'],
): void {
  const { worldId, worldLevel } = globalToWorld(globalLevel);
  schedule.push({
    cardId,
    globalLevel,
    worldId,
    worldLevel,
    trigger,
    presentation,
  });
}

export function globalToWorld(globalIndex: number): { worldId: string; worldLevel: number } {
  const idx = Math.max(0, globalIndex - 1);
  const worldIdx = Math.min(WORLDS_ORDER.length - 1, Math.floor(idx / LEVELS_PER_WORLD));
  const worldLevel = (idx % LEVELS_PER_WORLD) + 1;
  return { worldId: WORLDS_ORDER[worldIdx], worldLevel };
}

export function globalFromWorld(worldId: string, worldLevel: number): number {
  const wi = WORLDS_ORDER.indexOf(worldId as (typeof WORLDS_ORDER)[number]);
  if (wi < 0) return 1;
  return wi * LEVELS_PER_WORLD + worldLevel;
}

/** Build unlock schedule for N cards (default 125). */
export function buildCardUnlockSchedule(totalCards = 125): CardUnlockMilestone[] {
  const schedule: CardUnlockMilestone[] = [];
  const usedCardIds = new Set<string>();

  for (const starterId of STARTER_IDS) {
    usedCardIds.add(starterId);
    schedule.push({
      cardId: starterId,
      globalLevel: 0,
      worldId: WORLDS_ORDER[0],
      worldLevel: 0,
      trigger: 'starter',
      presentation: 'standard',
    });
  }

  for (const unlock of FIRST_50_UNLOCKS) {
    const cardId = UNIT_TO_CARD_ID[unlock.unit];
    usedCardIds.add(cardId);
    pushUnlock(
      schedule,
      cardId,
      unlock.level,
      unlock.trigger ?? 'level_clear',
      unlock.presentation ?? 'standard',
    );
  }

  for (const unlock of FUTURE_WORLD_UNLOCKS) {
    const cardId = UNIT_TO_CARD_ID[unlock.unit];
    usedCardIds.add(cardId);
    pushUnlock(
      schedule,
      cardId,
      unlock.level,
      unlock.trigger ?? 'milestone',
      unlock.presentation ?? 'dramatic',
    );
  }

  let levelCursor = 160;
  for (let num = 1; num <= totalCards; num += 1) {
    const cardId = toCardId(num);
    if (usedCardIds.has(cardId)) continue;
    usedCardIds.add(cardId);
    pushUnlock(schedule, cardId, levelCursor, 'milestone', 'dramatic');
    levelCursor += 4;
  }

  return schedule.sort((a, b) => {
    if (a.globalLevel !== b.globalLevel) return a.globalLevel - b.globalLevel;
    return a.cardId.localeCompare(b.cardId);
  });
}

const DEFAULT_SCHEDULE = buildCardUnlockSchedule(125);

export function getUnlockForLevel(globalLevel: number): CardUnlockMilestone | undefined {
  return DEFAULT_SCHEDULE.find((u) => u.globalLevel === globalLevel && u.trigger !== 'starter');
}

export function getUnlockForCard(cardId: string): CardUnlockMilestone | undefined {
  return DEFAULT_SCHEDULE.find((u) => u.cardId === cardId);
}

export function getCardsUnlockedAtOrBefore(globalLevel: number): string[] {
  return DEFAULT_SCHEDULE
    .filter((u) => u.globalLevel <= globalLevel || u.trigger === 'starter')
    .map((u) => u.cardId);
}

export { DEFAULT_SCHEDULE as CARD_UNLOCK_SCHEDULE, STARTER_IDS };
