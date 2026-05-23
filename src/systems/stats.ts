import type { CardDefinition, CombatStats, PlayerCardState } from '@/types/card';

export function statsAtLevel(card: CardDefinition, level: number, evolved: boolean): CombatStats {
  const lv = Math.max(1, Math.min(level, card.upgrade.maxLevel));
  const bonus = lv - 1;
  let stats: CombatStats = {
    health: card.baseStats.health + card.upgrade.healthPerLevel * bonus,
    damage: card.baseStats.damage + card.upgrade.damagePerLevel * bonus,
    dps: card.baseStats.dps + card.upgrade.dpsPerLevel * bonus,
    attackSpeed: card.baseStats.attackSpeed,
    attackRange: card.baseStats.attackRange,
    movementSpeed: card.baseStats.movementSpeed,
  };
  if (evolved && card.evolution) {
    const m = card.evolution.statMultiplier;
    stats = {
      ...stats,
      health: Math.round(stats.health * m.health),
      damage: Math.round(stats.damage * m.damage),
      dps: Math.round(stats.dps * m.dps),
    };
  }
  return stats;
}

export function upgradeCost(card: CardDefinition, currentLevel: number): { gold: number; shards: number } | null {
  if (currentLevel >= card.upgrade.maxLevel) return null;
  const lv = currentLevel;
  return {
    gold: Math.round(card.upgrade.goldCostBase * Math.pow(card.upgrade.goldCostGrowth, lv)),
    shards: Math.round(card.upgrade.shardCostBase * Math.pow(card.upgrade.shardCostGrowth, lv)),
  };
}

export function canUpgrade(
  card: CardDefinition,
  player: PlayerCardState,
  gold: number,
): boolean {
  if (!player.isUnlocked) return false;
  const cost = upgradeCost(card, player.level);
  if (!cost) return false;
  return gold >= cost.gold && player.shards >= cost.shards;
}

export function statDelta(current: CombatStats, next: CombatStats): Partial<CombatStats> {
  return {
    health: next.health - current.health,
    damage: next.damage - current.damage,
    dps: next.dps - current.dps,
  };
}
