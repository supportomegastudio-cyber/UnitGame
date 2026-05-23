import type { DifficultyTier, EnemyWave, GeneratedLevel } from '@/types/level';

const TIER_POWER: Record<DifficultyTier, number> = {
  easy: 1,
  medium: 1.25,
  hard: 1.5,
  expert: 1.85,
  nightmare: 2.2,
  chaos: 2.6,
  endless: 3,
};

export function scaleWaves(waves: EnemyWave[], tier: DifficultyTier): EnemyWave[] {
  const mult = TIER_POWER[tier];
  return waves.map((w) => ({
    ...w,
    count: Math.max(1, Math.round(w.count * (0.85 + mult * 0.15))),
    delaySec: Math.max(2, w.delaySec * (1.1 - mult * 0.05)),
    elite: tier === 'expert' || tier === 'nightmare' || tier === 'chaos' ? w.elite ?? w.count > 3 : w.elite,
  }));
}

export function computeFairnessScore(level: Partial<GeneratedLevel>): number {
  let score = 100;
  const hazardCount = level.hazards?.length ?? 0;
  const modCount = level.modifiers?.length ?? 0;
  if (hazardCount > 3) score -= (hazardCount - 3) * 8;
  if (modCount > 2) score -= (modCount - 2) * 10;
  if (level.isWorldBoss && hazardCount > 2) score -= 5;
  return Math.max(40, Math.min(100, score));
}

export function skillOffsetFromProgress(globalIndex: number, winRate: number): number {
  if (winRate > 0.85 && globalIndex > 30) return 1;
  if (winRate < 0.45) return -1;
  return 0;
}
