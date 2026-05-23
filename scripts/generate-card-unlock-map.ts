import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { ROSTER_125 } from './roster-125';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_SRC = join(__dirname, '../src/data/card-unlock-map.json');
const OUT_PUBLIC = join(__dirname, '../public/data/card-unlock-map.json');

const LEVELS_PER_WORLD = 80;

function triggerFor(worldLevel: number) {
  if (worldLevel >= LEVELS_PER_WORLD) return { trigger: 'world_boss' as const, presentation: 'legendary' as const };
  if (worldLevel % 20 === 0) return { trigger: 'mini_boss' as const, presentation: 'dramatic' as const };
  return { trigger: 'level_clear' as const, presentation: 'standard' as const };
}

const schedule = ROSTER_125.map((entry) => {
  const cardId = `card_${String(entry.num).padStart(3, '0')}`;
  if (entry.starter) {
    return {
      cardId,
      globalLevel: 0,
      worldId: 'greenhaven_forest',
      worldLevel: 0,
      trigger: 'starter' as const,
      presentation: 'standard' as const,
    };
  }
  const worldIndex = entry.worldIndex ?? 0;
  const worldLevel = entry.worldLevel ?? 1;
  const worldOrder = [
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
  const worldId = worldOrder[Math.max(0, Math.min(worldOrder.length - 1, worldIndex))];
  const globalLevel = worldIndex * LEVELS_PER_WORLD + worldLevel;
  const meta = triggerFor(worldLevel);
  return {
    cardId,
    globalLevel,
    worldId,
    worldLevel,
    trigger: meta.trigger,
    presentation: meta.presentation,
  };
});

mkdirSync(dirname(OUT_SRC), { recursive: true });
mkdirSync(dirname(OUT_PUBLIC), { recursive: true });
writeFileSync(OUT_SRC, JSON.stringify({ version: 1, totalCards: 125, schedule }, null, 2));
writeFileSync(OUT_PUBLIC, JSON.stringify({ version: 1, totalCards: 125, schedule }, null, 2));
console.log(`Wrote ${schedule.length} unlock milestones → ${OUT_PUBLIC}`);
