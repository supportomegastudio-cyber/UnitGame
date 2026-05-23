# Nexus Siege — Collection System Architecture

## Overview

Production-ready, data-driven card collection for 125 units (scalable to 1000+). React + TypeScript + Vite demo UI; logic is engine-agnostic for Unity/Godot/backend reuse.

## Screen Hierarchy

```
App
├── CollectionScreen (grid/list, search, sort, filter)
├── DetailScreen (preview, stats, skills, upgrade, evolve)
└── DeckScreen (8 slots, presets, balance warnings)
```

## Data Flow

```
cards.json (static content)
  → catalog Map
  → enriched with player state (game-store)
  → filter-sort / stats / deck systems
  → UI components
```

## Schemas

| File | Purpose |
|------|---------|
| `src/types/card.ts` | CardDefinition, PlayerCardState, filters |
| `src/data/cards.json` | 125 card definitions |
| `src/data/unlock-table.json` | Per-card unlock rules |
| `src/data/upgrade-table.json` | Per-level costs and stat bonuses |
| `src/data/evolution-table.json` | Evolution requirements |
| `src/data/deck-presets.json` | Default 8-card deck + recommendations |

## Systems (`src/systems/`)

- **rarity.ts** — Visual tokens, sort order
- **stats.ts** — Level scaling, upgrade costs, deltas
- **unlock.ts** — Progress gates
- **filter-sort.ts** — Collection query
- **deck.ts** — 8-card validation, analysis, auto-suggest

## Backend API Shape (pseudocode)

```typescript
GET /v1/cards              // paginated catalog
GET /v1/player/collection  // owned instances
POST /v1/player/cards/:id/upgrade
POST /v1/player/cards/:id/evolve
PUT  /v1/player/deck
```

## Replacing Placeholder Cards

1. Paste your 125 units into `scripts/generate-cards.ts` or a CSV importer.
2. Run `npm run generate:cards`.
3. Art assets: map `card.id` → `assets/cards/{id}/portrait.png`.

## Starting Deck

`card_001` … `card_008` — balanced starter (tank, melee, ranged, support mix).
