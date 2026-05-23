import type { CardDefinition, UnlockCondition } from '@/types/card';

export interface PlayerProgress {
  playerLevel: number;
  worldsCleared: string[];
  arenasReached: string[];
  completedQuests: string[];
  defeatedBosses: string[];
  completedChallenges: string[];
  activeEvents: string[];
}

export function isCardUnlocked(card: CardDefinition, progress: PlayerProgress, ownedUnlocked: boolean): boolean {
  if (ownedUnlocked) return true;
  return checkUnlockCondition(card.unlock, progress);
}

export function checkUnlockCondition(unlock: UnlockCondition, progress: PlayerProgress): boolean {
  switch (unlock.source) {
    case 'starter':
      return true;
    case 'player_level':
      return progress.playerLevel >= (unlock.playerLevel ?? 1);
    case 'world':
      return unlock.worldId ? progress.worldsCleared.includes(unlock.worldId) : false;
    case 'arena':
      return unlock.arenaId ? progress.arenasReached.includes(unlock.arenaId) : false;
    case 'quest':
      return unlock.questId ? progress.completedQuests.includes(unlock.questId) : false;
    case 'boss':
      return unlock.bossId ? progress.defeatedBosses.includes(unlock.bossId) : false;
    case 'challenge':
      return unlock.challengeId ? progress.completedChallenges.includes(unlock.challengeId) : false;
    case 'event':
      return unlock.eventId ? progress.activeEvents.includes(unlock.eventId) : false;
    default:
      return progress.playerLevel >= (unlock.playerLevel ?? 99);
  }
}

export function unlockHint(card: CardDefinition): string {
  const u = card.unlock;
  if (u.source === 'starter') return 'Starter unit';
  if (u.playerLevel) return `Reach Commander Level ${u.playerLevel}`;
  if (u.worldId) return `Clear ${u.worldId.replace(/_/g, ' ')}`;
  if (u.arenaId) return `Reach ${u.arenaId.replace(/_/g, ' ')}`;
  return 'Complete special conditions';
}
