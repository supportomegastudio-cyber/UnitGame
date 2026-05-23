import type {
  ArenaTemplateId,
  HazardId,
  LevelFamilyId,
  PlayerCampaignState,
} from '@/types/level';

const RECENT_WINDOW = 8;
const COOLDOWN_PENALTY = 0.15;

export function scoreCandidate<T extends string>(
  id: T,
  recent: T[],
  baseWeight: number,
): number {
  const idx = recent.indexOf(id);
  if (idx === -1) return baseWeight;
  const recency = 1 - idx / RECENT_WINDOW;
  return Math.max(0.01, baseWeight * (1 - COOLDOWN_PENALTY * (recency + 1)));
}

export function pickWithAntiRepeat<T extends string>(
  rng: () => number,
  candidates: { id: T; weight: number }[],
): T {
  const total = candidates.reduce((s, c) => s + c.weight, 0);
  let roll = rng() * total;
  for (const c of candidates) {
    roll -= c.weight;
    if (roll <= 0) return c.id;
  }
  return candidates[candidates.length - 1].id;
}

export function updateRecentHistory(
  state: PlayerCampaignState,
  family: LevelFamilyId,
  arena: ArenaTemplateId,
  hazards: HazardId[],
): PlayerCampaignState {
  const trim = <T,>(arr: T[]) => arr.slice(-RECENT_WINDOW);
  return {
    ...state,
    recentFamilies: trim([...state.recentFamilies, family]),
    recentArenas: trim([...state.recentArenas, arena]),
    recentHazards: trim([...state.recentHazards, ...hazards]),
  };
}

export function detectStaleness(state: PlayerCampaignState): boolean {
  if (state.recentFamilies.length < RECENT_WINDOW) return false;
  const unique = new Set(state.recentFamilies.slice(-5));
  return unique.size <= 2;
}
