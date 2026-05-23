import type { DifficultyTier, PacingBeat } from '@/types/level';

/**
 * Mobile retention pacing loop.
 * Easy -> Easy -> Medium -> Reward -> Hard -> Easy -> Challenge -> Reward -> Boss -> Relaxation -> Chaos
 */
const PACING_CYCLE: PacingBeat[] = [
  'easy',
  'easy',
  'medium',
  'reward',
  'hard',
  'easy',
  'challenge',
  'reward',
  'boss',
  'relaxation',
  'chaos',
];

const BEAT_TO_DIFFICULTY: Record<PacingBeat, DifficultyTier> = {
  easy: 'easy',
  medium: 'medium',
  hard: 'hard',
  reward: 'easy',
  challenge: 'expert',
  boss: 'expert',
  relaxation: 'easy',
  chaos: 'chaos',
};

const LEVELS_PER_WORLD = 50;
const MINI_BOSS_EVERY = 10;

export function getPacingBeat(globalIndex: number, worldLevel: number): PacingBeat {
  const safeIndex = Math.max(1, globalIndex);
  const cyclePos = (safeIndex - 1) % PACING_CYCLE.length;
  let beat = PACING_CYCLE[cyclePos];

  const inWorld = ((Math.max(1, worldLevel) - 1) % LEVELS_PER_WORLD) + 1;

  if (inWorld === LEVELS_PER_WORLD) {
    return 'boss';
  }

  if (inWorld % MINI_BOSS_EVERY === 0) {
    return 'challenge';
  }

  if (inWorld <= 3) {
    beat = 'easy';
  }

  return beat;
}

export function difficultyFromBeat(beat: PacingBeat, skillOffset: number): DifficultyTier {
  const base = BEAT_TO_DIFFICULTY[beat];
  const tiers: DifficultyTier[] = ['easy', 'medium', 'hard', 'expert', 'nightmare', 'chaos', 'endless'];
  const idx = Math.min(tiers.length - 1, Math.max(0, tiers.indexOf(base) + skillOffset));
  return tiers[idx];
}

export function isRewardLevel(beat: PacingBeat): boolean {
  return beat === 'reward';
}

export function shouldGrantBonusChest(beat: PacingBeat, stars: number): boolean {
  return beat === 'reward' || (beat === 'boss' && stars >= 2);
}
