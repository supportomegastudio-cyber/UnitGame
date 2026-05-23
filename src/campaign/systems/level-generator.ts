import { WORLDS } from '@/campaign/content/worlds';
import { LEVEL_FAMILIES } from '@/campaign/content/level-families';
import { ARENA_TEMPLATES } from '@/campaign/content/arenas';
import type {
  ArenaTemplateId,
  BossPhase,
  EnemyArchetypeId,
  EnemyWave,
  GeneratedLevel,
  HazardId,
  LevelFamilyId,
  MasteryGoal,
  ModifierId,
  ObjectiveType,
  PlayerCampaignState,
  PacingBeat,
  WorldDefinition,
} from '@/types/level';
import { createRng, hashSeed, pickOne, pickWeighted, shuffle } from './seeded-rng';
import { getPacingBeat, difficultyFromBeat, isRewardLevel, shouldGrantBonusChest } from './pacing';
import { pickWithAntiRepeat, scoreCandidate, updateRecentHistory } from './anti-repetition';
import { scaleWaves, computeFairnessScore, skillOffsetFromProgress } from './difficulty';
import { getUnlockForLevel } from './card-unlock-scheduler';

const OBSTACLES = [
  'destructible_wall',
  'bridge',
  'moving_gate',
  'barricade',
  'crystal_barrier',
  'spike_trap',
  'teleporter',
  'conveyor',
  'healing_zone',
  'slow_zone',
  'stealth_bush',
  'jump_pad',
  'wind_tunnel',
] as const;

const MODIFIER_POOL: ModifierId[] = [
  'double_elixir',
  'sudden_death',
  'bonus_gold',
  'elite_enemies',
  'hazard_intensity',
  'swarm_mode',
  'limited_elixir',
  'overtime_rage',
];

const RARE_EVENTS = [
  'surprise_boss',
  'arena_mutation',
  'golden_enemy',
  'corruption_storm',
  'reinforcement_event',
  'treasure_encounter',
  'elite_invasion',
] as const;

const BOSS_IDS = [
  'boss_forest_guardian',
  'boss_magma_titan',
  'boss_frost_queen',
  'boss_sand_colossus',
  'boss_storm_harbinger',
  'boss_shadow_lord',
  'boss_crystal_seer',
  'boss_sky_sovereign',
  'boss_mech_overlord',
  'boss_void_emperor',
] as const;

const TOTAL_WORLD_LEVELS = WORLDS.reduce((sum, world) => sum + world.levelsPerWorld, 0);

function resolveWorld(globalIndex: number): { world: WorldDefinition; worldLevel: number } {
  let remaining = globalIndex;
  for (const world of WORLDS) {
    if (remaining <= world.levelsPerWorld) {
      return { world, worldLevel: remaining };
    }
    remaining -= world.levelsPerWorld;
  }

  const last = WORLDS[WORLDS.length - 1];
  const endlessOffset = remaining % last.levelsPerWorld || last.levelsPerWorld;
  return { world: last, worldLevel: endlessOffset };
}

function resolveChapter(world: WorldDefinition, worldLevel: number) {
  const chapter = world.chapters.find((c) => worldLevel >= c.startLevel && worldLevel <= c.endLevel);
  return chapter ?? world.chapters[world.chapters.length - 1];
}

function chapterFamilyFocus(chapterIndex: number): LevelFamilyId[] {
  const focus: Record<number, LevelFamilyId[]> = {
    1: ['tutorial_discovery', 'basic_strategy', 'rush_defense'],
    2: ['split_lane', 'air_assault', 'resource_pressure'],
    3: ['tank_pressure', 'multi_objective', 'control_zone'],
    4: ['hazard_mastery', 'elite_assault', 'puzzle_trial'],
    5: ['boss_raid', 'chaos_mode', 'endless_survival'],
  };
  return focus[chapterIndex] ?? focus[5];
}

function chapterArenaFocus(chapterIndex: number): ArenaTemplateId[] {
  const focus: Record<number, ArenaTemplateId[]> = {
    1: ['single_lane', 'double_lane', 'escort_path'],
    2: ['split_bridge', 'double_lane', 'triple_lane'],
    3: ['triple_lane', 'maze_paths', 'fortress_layout'],
    4: ['collapsing_paths', 'moving_platforms', 'floating_islands'],
    5: ['boss_arena', 'survival_circle', 'fortress_layout'],
  };
  return focus[chapterIndex] ?? focus[5];
}

function pickFamily(
  rng: () => number,
  world: WorldDefinition,
  beat: PacingBeat,
  chapterIndex: number,
  recent: LevelFamilyId[],
): LevelFamilyId {
  const chapterFocus = new Set(chapterFamilyFocus(chapterIndex));

  const candidates = world.familyBias.map((id) => {
    const fam = LEVEL_FAMILIES.find((f) => f.id === id);
    if (!fam) return { id, weight: 0.01 };

    let weight = fam.pacingBeats.includes(beat) ? 2 : 0.8;

    if (chapterFocus.has(id)) weight *= 1.7;
    if (beat === 'boss' && id === 'boss_raid') weight *= 4;
    if (beat === 'chaos' && (id === 'chaos_mode' || id === 'endless_survival')) weight *= 2.4;

    weight = scoreCandidate(id, recent, weight);
    return { id, weight };
  });

  return pickWithAntiRepeat(rng, candidates);
}

function pickArena(
  rng: () => number,
  world: WorldDefinition,
  family: LevelFamilyId,
  beat: PacingBeat,
  chapterIndex: number,
  recent: ArenaTemplateId[],
): ArenaTemplateId {
  const chapterFocus = new Set(chapterArenaFocus(chapterIndex));

  const candidates = world.arenaBias.map((id) => {
    const arena = ARENA_TEMPLATES.find((a) => a.id === id);
    let weight = arena ? Math.max(1, arena.complexity) : 1;

    if (chapterFocus.has(id)) weight *= 1.8;
    if (beat === 'boss' && id === 'boss_arena') weight *= 4;
    if (family === 'escort_mission' && id === 'escort_path') weight *= 2.4;
    if ((family === 'survival' || family === 'endless_survival') && id === 'survival_circle') weight *= 2.1;

    weight = scoreCandidate(id, recent, weight);
    return { id, weight };
  });

  return pickWithAntiRepeat(rng, candidates);
}

function pickObjective(
  rng: () => number,
  familyId: LevelFamilyId,
): ObjectiveType {
  const fam = LEVEL_FAMILIES.find((f) => f.id === familyId)!;
  return pickOne(rng, fam.preferredObjectives);
}

function composeWaves(input: {
  rng: () => number;
  familyId: LevelFamilyId;
  world: WorldDefinition;
  difficulty: GeneratedLevel['difficulty'];
  beat: PacingBeat;
  worldLevel: number;
  arenaId: ArenaTemplateId;
  chapterIndex: number;
  isWorldBoss: boolean;
}): EnemyWave[] {
  const { rng, familyId, world, difficulty, beat, worldLevel, arenaId, chapterIndex, isWorldBoss } = input;
  const fam = LEVEL_FAMILIES.find((f) => f.id === familyId)!;

  const weights = { ...fam.enemyWeights } as Partial<Record<EnemyArchetypeId, number>>;
  for (const archetype of world.enemyBias) {
    weights[archetype] = (weights[archetype] ?? 0) + 1;
  }

  if (chapterIndex >= 3) {
    weights.adaptive_ai = (weights.adaptive_ai ?? 0) + 1;
    weights.support_combo = (weights.support_combo ?? 0) + 1;
  }
  if (chapterIndex >= 4) {
    weights.control_lock = (weights.control_lock ?? 0) + 1;
  }
  if (beat === 'chaos') {
    weights.rage_push = (weights.rage_push ?? 0) + 2;
    weights.summon_army = (weights.summon_army ?? 0) + 2;
  }
  if (isWorldBoss) {
    weights.boss_guard = (weights.boss_guard ?? 0) + 4;
    weights.summon_army = (weights.summon_army ?? 0) + 3;
  }

  const arena = ARENA_TEMPLATES.find((a) => a.id === arenaId);
  const laneCount = Math.max(1, arena?.lanes ?? 1);

  const waveCountByBeat: Record<PacingBeat, [number, number]> = {
    easy: [3, 4],
    medium: [4, 5],
    hard: [5, 6],
    reward: [3, 4],
    challenge: [6, 7],
    boss: [6, 7],
    relaxation: [3, 4],
    chaos: [7, 8],
  };

  const [minW, maxW] = waveCountByBeat[beat];
  const waveCount = minW + Math.floor(rng() * (maxW - minW + 1));

  const tierBump = difficulty === 'easy'
    ? 0
    : difficulty === 'medium'
      ? 1
      : difficulty === 'hard'
        ? 2
        : difficulty === 'expert'
          ? 3
          : difficulty === 'nightmare'
            ? 4
            : 5;

  const baseCount = Math.max(2, Math.floor(worldLevel / 12) + tierBump + 2);

  const waves: EnemyWave[] = [];
  for (let i = 0; i < waveCount; i++) {
    const archetype = pickWeighted(rng, weights);
    const lane = i % laneCount;
    const count = baseCount + Math.floor(rng() * 3);
    const delayBase = 8 + i * (beat === 'chaos' ? 4 : 6);
    const delaySec = Math.max(2, delayBase + rng() * 3 - chapterIndex);

    waves.push({
      archetype,
      count,
      delaySec,
      lane,
      elite: difficulty === 'expert' || difficulty === 'nightmare' || difficulty === 'chaos',
    });
  }

  return scaleWaves(waves, difficulty);
}

function pickHazards(
  rng: () => number,
  world: WorldDefinition,
  beat: PacingBeat,
  recent: HazardId[],
  chapterIndex: number,
): HazardId[] {
  const maxHazards = beat === 'chaos' || beat === 'boss' ? 3 : beat === 'easy' || beat === 'reward' || beat === 'relaxation' ? 1 : 2;
  const pool = world.hazardPool;

  const picked: HazardId[] = [];
  for (let i = 0; i < maxHazards; i++) {
    const candidates = pool.map((id) => {
      let weight = scoreCandidate(id, [...recent, ...picked], 1);
      if (chapterIndex >= 4) weight *= 1.25;
      if (beat === 'chaos') weight *= 1.35;
      return { id, weight };
    });
    picked.push(pickWithAntiRepeat(rng, candidates));
  }

  return picked;
}

function buildModifiers(
  rng: () => number,
  beat: PacingBeat,
  isWorldBoss: boolean,
): ModifierId[] {
  const modifiers: ModifierId[] = [];

  if (beat === 'reward') modifiers.push('bonus_gold');
  if (beat === 'hard' || beat === 'challenge') modifiers.push('elite_enemies');
  if (beat === 'chaos') modifiers.push('double_elixir', 'sudden_death', 'hazard_intensity', 'swarm_mode');
  if (isWorldBoss) modifiers.push('overtime_rage');

  if (rng() > 0.78) {
    const randomMod = pickOne(rng, MODIFIER_POOL);
    if (!modifiers.includes(randomMod)) modifiers.push(randomMod);
  }

  return modifiers;
}

function buildMasteryGoals(
  rng: () => number,
  objective: ObjectiveType,
  isBoss: boolean,
): MasteryGoal[] {
  const pool: MasteryGoal[] = [
    {
      id: 'finish_under_time_limit',
      description: 'Finish under time limit',
      targetValue: isBoss ? 420 : 240,
    },
    {
      id: 'use_fewer_deployments',
      description: 'Use fewer deployments',
      targetValue: isBoss ? 24 : 16,
    },
    {
      id: 'keep_all_towers_alive',
      description: 'Keep all towers alive',
      targetValue: 3,
    },
    {
      id: 'spend_limited_elixir',
      description: 'Spend limited elixir',
      targetValue: isBoss ? 85 : 55,
    },
    {
      id: 'take_minimal_damage',
      description: 'Take minimal core damage',
      targetValue: objective === 'defend_crystal' ? 5 : 10,
    },
  ];

  return shuffle(rng, pool).slice(0, 3);
}

function buildBossPhases(world: WorldDefinition, chapterMechanic: string): BossPhase[] {
  return [
    {
      phase: 1,
      hpThreshold: 0.75,
      mechanics: [chapterMechanic, world.uniqueMechanics[0] ?? 'phase_opening'],
    },
    {
      phase: 2,
      hpThreshold: 0.5,
      mechanics: [world.uniqueMechanics[1] ?? 'summon_adds', 'arena_shift_minor'],
      arenaChange: 'lane_reconfiguration',
    },
    {
      phase: 3,
      hpThreshold: 0.25,
      mechanics: [world.uniqueMechanics[2] ?? 'hazard_spike', 'rage_window'],
      arenaChange: 'hazard_intensity_up',
    },
    {
      phase: 4,
      hpThreshold: 0.1,
      mechanics: ['final_desperation', 'summon_army', 'overtime_rage'],
      arenaChange: 'full_arena_pressure',
    },
  ];
}

function pickSpecialEvent(
  rng: () => number,
  beat: PacingBeat,
  isWorldBoss: boolean,
): string | undefined {
  if (isWorldBoss) return undefined;
  const chance = beat === 'challenge' || beat === 'chaos' ? 0.12 : 0.06;
  if (rng() > chance) return undefined;
  return pickOne(rng, RARE_EVENTS);
}

function buildRewards(beat: PacingBeat, globalIndex: number, isWorldBoss: boolean): GeneratedLevel['rewards'] {
  const base = 45 + globalIndex * 3;
  const gold = isWorldBoss
    ? Math.round(base * 2.5)
    : isRewardLevel(beat)
      ? Math.round(base * 1.9)
      : base;

  return {
    gold,
    shards: isWorldBoss ? 20 : beat === 'challenge' ? 8 : 3 + Math.floor(globalIndex / 18),
    stars: 3,
    bonusChest: shouldGrantBonusChest(beat, 3),
    xp: 18 + globalIndex,
  };
}

function estimateDurationSec(beat: PacingBeat, waveCount: number, isMiniBoss: boolean, isWorldBoss: boolean): number {
  if (isWorldBoss) return 300 + waveCount * 14;
  if (isMiniBoss || beat === 'challenge') return 180 + waveCount * 16;
  if (beat === 'chaos') return 220 + waveCount * 12;
  return 120 + waveCount * 18;
}

export function generateLevel(
  globalIndex: number,
  campaign: PlayerCampaignState,
  winRate = 0.7,
): GeneratedLevel {
  const safeIndex = Math.max(1, globalIndex);
  const { world, worldLevel } = resolveWorld(safeIndex);
  const chapter = resolveChapter(world, worldLevel);

  const seed = hashSeed(safeIndex);
  const rng = createRng(seed);

  const pacingBeat = getPacingBeat(safeIndex, worldLevel);
  const skillOff = skillOffsetFromProgress(safeIndex, winRate);
  const difficulty = difficultyFromBeat(pacingBeat, skillOff);

  const isWorldBoss = worldLevel === world.worldBossLevel;
  const isMiniBoss = !isWorldBoss && worldLevel > 0 && worldLevel % world.miniBossEvery === 0;
  const isEndless = safeIndex > TOTAL_WORLD_LEVELS;

  const family = isWorldBoss
    ? 'boss_raid'
    : pickFamily(rng, world, pacingBeat, chapter.index, campaign.recentFamilies);

  const arena = isWorldBoss
    ? 'boss_arena'
    : pickArena(rng, world, family, pacingBeat, chapter.index, campaign.recentArenas);

  const objective = isWorldBoss ? 'defeat_boss' : pickObjective(rng, family);

  const hazards = pickHazards(rng, world, pacingBeat, campaign.recentHazards, chapter.index);
  const obstacles = Array.from({ length: 1 + Math.floor(rng() * 3) }, () => pickOne(rng, OBSTACLES));
  const modifiers = buildModifiers(rng, pacingBeat, isWorldBoss);

  const waves = composeWaves({
    rng,
    familyId: family,
    world,
    difficulty,
    beat: pacingBeat,
    worldLevel,
    arenaId: arena,
    chapterIndex: chapter.index,
    isWorldBoss,
  });

  const cardUnlock = getUnlockForLevel(safeIndex);
  const specialEvent = pickSpecialEvent(rng, pacingBeat, isWorldBoss);

  const level: GeneratedLevel = {
    id: `level_${String(safeIndex).padStart(5, '0')}`,
    seed,
    globalIndex: safeIndex,
    worldId: world.id,
    worldLevel,
    chapterIndex: chapter.index,
    chapterName: chapter.name,
    chapterMechanic: chapter.majorMechanic,
    displayName: `${world.name} - ${worldLevel}`,
    pacingBeat,
    difficulty,
    family,
    arena,
    objective,
    modifiers,
    hazards,
    obstacles,
    waves,
    bossId: isWorldBoss || isMiniBoss ? BOSS_IDS[world.order] : undefined,
    bossPhases: isWorldBoss ? buildBossPhases(world, chapter.majorMechanic) : undefined,
    isMiniBoss,
    isWorldBoss,
    isEndless,
    rewards: buildRewards(pacingBeat, safeIndex, isWorldBoss),
    cardUnlockId: cardUnlock?.cardId,
    specialEvent,
    optionalStars: buildMasteryGoals(rng, objective, isWorldBoss),
    performanceBudget: {
      maxActiveUnits: 40,
      maxActiveHazards: 3,
      maxMajorVfx: 12,
      maxSimultaneousBosses: 1,
    },
    fairnessScore: 0,
    narrativeHook: `${chapter.majorMechanic.replace(/_/g, ' ')} pressure escalates across ${world.theme} battlefields.`,
    estimatedDurationSec: estimateDurationSec(pacingBeat, waves.length, isMiniBoss, isWorldBoss),
  };

  level.fairnessScore = computeFairnessScore(level);
  return level;
}

export function generateLevelBatch(
  startIndex: number,
  count: number,
  campaign: PlayerCampaignState,
): GeneratedLevel[] {
  let state = { ...campaign };
  const levels: GeneratedLevel[] = [];

  for (let i = 0; i < count; i++) {
    const idx = startIndex + i;
    const level = generateLevel(idx, state);
    levels.push(level);
    state = updateRecentHistory(state, level.family, level.arena, level.hazards);
  }

  return levels;
}

export function getWorldForGlobalIndex(globalIndex: number) {
  return resolveWorld(globalIndex);
}

export { WORLDS };
