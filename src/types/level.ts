/** Curated procedural level system - production schemas */

export type DifficultyTier =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'expert'
  | 'nightmare'
  | 'chaos'
  | 'endless';

export type PacingBeat =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'reward'
  | 'challenge'
  | 'boss'
  | 'relaxation'
  | 'chaos';

export type LevelFamilyId =
  | 'tutorial_discovery'
  | 'basic_strategy'
  | 'rush_defense'
  | 'tank_pressure'
  | 'split_lane'
  | 'air_assault'
  | 'escort_mission'
  | 'survival'
  | 'siege_break'
  | 'hazard_mastery'
  | 'boss_raid'
  | 'elite_assault'
  | 'resource_pressure'
  | 'timed_escape'
  | 'control_zone'
  | 'multi_objective'
  | 'chaos_mode'
  | 'puzzle_trial'
  | 'endless_survival';

export type ArenaTemplateId =
  | 'single_lane'
  | 'double_lane'
  | 'triple_lane'
  | 'split_bridge'
  | 'maze_paths'
  | 'moving_platforms'
  | 'floating_islands'
  | 'collapsing_paths'
  | 'fortress_layout'
  | 'boss_arena'
  | 'escort_path'
  | 'survival_circle';

export type ObjectiveType =
  | 'destroy_enemy_core'
  | 'survive_waves'
  | 'defend_crystal'
  | 'escort_objective'
  | 'defeat_boss'
  | 'capture_zones'
  | 'hybrid_multi_stage';

export type EnemyArchetypeId =
  | 'swarm_rush'
  | 'tank_push'
  | 'air_invasion'
  | 'siege_pressure'
  | 'support_combo'
  | 'stealth_attack'
  | 'split_lane_assault'
  | 'control_lock'
  | 'boss_guard'
  | 'summon_army'
  | 'rage_push'
  | 'poison_pressure'
  | 'freeze_control'
  | 'adaptive_ai';

export type HazardId =
  | 'lava_eruption'
  | 'poison_fog'
  | 'freezing_wind'
  | 'falling_rocks'
  | 'bridge_collapse'
  | 'meteor_strike'
  | 'lightning_storm'
  | 'laser_grid'
  | 'wind_push'
  | 'darkness_zone'
  | 'gravity_shift'
  | 'corruption_spread';

export type ModifierId =
  | 'double_elixir'
  | 'sudden_death'
  | 'bonus_gold'
  | 'elite_enemies'
  | 'hazard_intensity'
  | 'swarm_mode'
  | 'limited_elixir'
  | 'overtime_rage';

export type MasteryGoalId =
  | 'finish_under_time_limit'
  | 'use_fewer_deployments'
  | 'keep_all_towers_alive'
  | 'spend_limited_elixir'
  | 'take_minimal_damage';

export interface MasteryGoal {
  id: MasteryGoalId;
  description: string;
  targetValue: number;
}

export interface ChapterDefinition {
  index: 1 | 2 | 3 | 4 | 5;
  name: string;
  startLevel: number;
  endLevel: number;
  majorMechanic: string;
}

export interface WorldDefinition {
  id: string;
  name: string;
  nameKey: string;
  order: number;
  theme: string;
  palette: string[];
  levelsPerWorld: number;
  unlockPlayerLevel: number;
  uniqueMechanics: string[];
  chapters: ChapterDefinition[];
  hazardPool: HazardId[];
  enemyBias: EnemyArchetypeId[];
  familyBias: LevelFamilyId[];
  arenaBias: ArenaTemplateId[];
  atmosphereKey: string;
  miniBossEvery: number;
  worldBossLevel: number;
}

export interface LevelFamilyTemplate {
  id: LevelFamilyId;
  name: string;
  strategicIdentity: string;
  preferredObjectives: ObjectiveType[];
  enemyWeights: Partial<Record<EnemyArchetypeId, number>>;
  minDifficulty: DifficultyTier;
  pacingBeats: PacingBeat[];
  introducesMechanic?: string;
}

export interface ArenaTemplate {
  id: ArenaTemplateId;
  name: string;
  lanes: number;
  complexity: number;
  supportsHazards: boolean;
  pathingStyle: 'linear' | 'branching' | 'circular' | 'vertical';
}

export interface EnemyWave {
  archetype: EnemyArchetypeId;
  count: number;
  delaySec: number;
  lane?: number;
  elite?: boolean;
}

export interface BossPhase {
  phase: number;
  hpThreshold: number;
  mechanics: string[];
  arenaChange?: string;
}

export interface PerformanceBudget {
  maxActiveUnits: number;
  maxActiveHazards: number;
  maxMajorVfx: number;
  maxSimultaneousBosses: number;
}

export interface GeneratedLevel {
  id: string;
  seed: number;
  globalIndex: number;
  worldId: string;
  worldLevel: number;
  chapterIndex: number;
  chapterName: string;
  chapterMechanic: string;
  displayName: string;
  pacingBeat: PacingBeat;
  difficulty: DifficultyTier;
  family: LevelFamilyId;
  arena: ArenaTemplateId;
  objective: ObjectiveType;
  modifiers: ModifierId[];
  hazards: HazardId[];
  obstacles: string[];
  waves: EnemyWave[];
  bossId?: string;
  bossPhases?: BossPhase[];
  isMiniBoss: boolean;
  isWorldBoss: boolean;
  isEndless: boolean;
  rewards: LevelRewards;
  cardUnlockId?: string;
  specialEvent?: string;
  optionalStars: MasteryGoal[];
  performanceBudget: PerformanceBudget;
  fairnessScore: number;
  narrativeHook: string;
  estimatedDurationSec: number;
}

export interface LevelRewards {
  gold: number;
  shards: number;
  stars: 1 | 2 | 3;
  bonusChest: boolean;
  xp: number;
}

export interface PlayerCampaignState {
  currentGlobalLevel: number;
  starsByLevel: Record<string, number>;
  completedLevels: string[];
  recentFamilies: LevelFamilyId[];
  recentArenas: ArenaTemplateId[];
  recentHazards: HazardId[];
  streak: number;
  lives: number;
  lastPacingBeat?: PacingBeat;
}

export interface GenerationContext {
  globalIndex: number;
  world: WorldDefinition;
  worldLevel: number;
  playerPower: number;
  campaign: PlayerCampaignState;
  rng: () => number;
}
