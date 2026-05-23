import type { CardDefinition, Role } from '@/types/card';

export const DECK_SIZE = 8;

export interface DeckAnalysis {
  averageCost: number;
  roleCounts: Record<Role, number>;
  warnings: DeckWarning[];
  synergyScore: number;
}

export type DeckWarningType = 'too_heavy' | 'too_light' | 'no_tank' | 'no_ranged' | 'duplicate_role' | 'low_synergy';

export interface DeckWarning {
  type: DeckWarningType;
  message: string;
  severity: 'info' | 'warn' | 'error';
}

export function analyzeDeck(cards: CardDefinition[]): DeckAnalysis {
  const roleCounts = {} as Record<Role, number>;
  let totalCost = 0;
  const elements = new Set<string>();

  for (const c of cards) {
    roleCounts[c.role] = (roleCounts[c.role] ?? 0) + 1;
    totalCost += c.cost;
    elements.add(c.element);
  }

  const averageCost = cards.length ? totalCost / cards.length : 0;
  const warnings: DeckWarning[] = [];

  if (averageCost > 5.2) {
    warnings.push({ type: 'too_heavy', message: 'Deck average cost is high — cycles may be slow.', severity: 'warn' });
  }
  if (averageCost < 2.8 && cards.length === DECK_SIZE) {
    warnings.push({ type: 'too_light', message: 'Very low average cost — may lack late-game power.', severity: 'info' });
  }
  if (!roleCounts.tank && cards.length >= 4) {
    warnings.push({ type: 'no_tank', message: 'No frontline tank — consider adding one.', severity: 'warn' });
  }
  if (!roleCounts.ranged && !roleCounts.siege && cards.length >= 4) {
    warnings.push({ type: 'no_ranged', message: 'No ranged or siege — air targets may be hard.', severity: 'warn' });
  }

  for (const [role, count] of Object.entries(roleCounts)) {
    if (count >= 4) {
      warnings.push({
        type: 'duplicate_role',
        message: `Heavy ${role} focus (${count} cards).`,
        severity: 'info',
      });
    }
  }

  const synergyScore = Math.min(100, elements.size * 12 + Object.keys(roleCounts).length * 8);

  if (synergyScore < 40 && cards.length === DECK_SIZE) {
    warnings.push({ type: 'low_synergy', message: 'Low elemental/role diversity synergy.', severity: 'info' });
  }

  return { averageCost, roleCounts, warnings, synergyScore };
}

export function validateDeck(cardIds: string[], catalog: Map<string, CardDefinition>): string | null {
  if (cardIds.length !== DECK_SIZE) return `Deck must have exactly ${DECK_SIZE} cards`;
  const seen = new Set<string>();
  for (const id of cardIds) {
    if (!catalog.has(id)) return `Unknown card: ${id}`;
    if (seen.has(id)) return 'Duplicate cards not allowed';
    seen.add(id);
  }
  return null;
}

export function autoSuggestDeck(
  unlocked: CardDefinition[],
  preferStarter = true,
): string[] {
  const pool = preferStarter
    ? unlocked.filter((c) => c.starterFriendly || c.cost <= 4)
    : unlocked;
  const sorted = [...pool].sort((a, b) => a.cost - b.cost);
  const picked: CardDefinition[] = [];
  const rolesNeeded: Role[] = ['tank', 'ranged', 'melee', 'support'];

  for (const role of rolesNeeded) {
    const match = sorted.find((c) => c.role === role && !picked.includes(c));
    if (match) picked.push(match);
  }
  for (const c of sorted) {
    if (picked.length >= DECK_SIZE) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked.slice(0, DECK_SIZE).map((c) => c.id);
}
