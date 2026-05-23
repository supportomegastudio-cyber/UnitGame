# Campaign & Curated Procedural Levels

## Philosophy

Levels are **not random**. They are assembled from curated templates with deterministic seeds, retention pacing, and anti-repetition memory.

```
World Theme + Arena + Level Family + Enemies + Hazards + Objective + Modifiers + Pacing Beat → GeneratedLevel
```

## Scale

| Layer | Count |
|-------|-------|
| Worlds | 10 × 80 levels = **800** campaign levels |
| Endless | World 10 loops with `isEndless` flag |
| Level families | 15 strategic templates |
| Arena templates | 12 layouts |
| Enemy archetypes | 14 AI behaviors |

## Pacing (Candy Crush psychology)

20-level macro cycle in `pacing.ts`:

`easy → easy → medium → reward → challenge → boss → …`

World onboarding: first 3 levels per world forced `easy`. Mini-boss every 20, world boss at 80.

## Anti-Repetition

Tracks last 8: families, arenas, hazards. Cooldown weighting reduces stale repeats. `detectStaleness()` can force surprise beat.

## Difficulty

Never HP-only. Scales via wave count, elite flags, hazard stack, AI archetype mix, objective pressure. `fairnessScore` validates generator output (40–100).

## 125 Card Integration

| Cards | When |
|-------|------|
| `card_001`–`008` | Starter deck (level 0) |
| `card_009`–`125` | Milestones on level clear, mini-boss (every 20), world boss (every 80), reward levels |

See `src/campaign/systems/card-unlock-scheduler.ts` and `npm run generate:unlocks`.

When you provide final 125 cards, re-run unlock generator — only `cardId` strings change; levels stay mapped by index.

## API

```typescript
import { generateLevel } from '@/campaign/systems/level-generator';

const level = generateLevel(globalIndex, campaignState, winRate);
// level.id, level.waves, level.cardUnlockId, level.fairnessScore
```

## Engine Integration

1. Load `GeneratedLevel` by `globalIndex`
2. Instantiate arena prefab from `level.arena`
3. Spawn waves from `level.waves`
4. Apply `level.hazards` + `level.obstacles`
5. On win: grant `level.rewards`, unlock `level.cardUnlockId`

## Files

- `src/types/level.ts` — schemas
- `src/campaign/content/` — worlds, families, arenas
- `src/campaign/systems/level-generator.ts` — main generator
- `src/store/campaign-store.ts` — player progress
- `src/screens/CampaignScreen.tsx` — map UI
