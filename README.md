# Nexus Siege — Production PvE Strategy Game

Complete mobile-first PvE tactical game: **125 collectible cards**, **10 worlds**, curated infinite campaign, deck builder, shop, chests, and canvas battles.

## Quick start (play now)

**Windows:** Double-click **`START_GAME.bat`** (installs, builds, opens browser).

**Or terminal:**

```bash
npm install
npm run play
```

Open **http://localhost:8080** in Chrome or Edge.

**Faster retest** (skip rebuild): double-click **`START_GAME_QUICK.bat`**

## Sellable release bundle

Build a folder you can zip and sell:

```bash
npm install
npm run build:release
```

Output: **`release/NexusSiege/`** — contains `index.html`, `js/`, `data/`, and `PLAY.txt`.

Share that folder online. Buyers run:

```bash
cd NexusSiege
npx --yes serve . -l 8080
```

## Project structure

| Path | Purpose |
|------|---------|
| `public/index.html` | Full game (Home, Cards, Shop, Battle, Clan) |
| `public/js/nexus-campaign.js` | 10 worlds, pacing, procedural levels |
| `public/js/nexus-integration.js` | 125 cards, saves, UI bridge |
| `public/data/cards.json` | All 125 cards (names, stats, abilities) |
| `public/data/card-unlock-map.json` | Unlock schedule per level |
| `scripts/roster-125.ts` | Source-of-truth card roster |
| `scripts/generate-cards.ts` | Regenerate card data |
| `dist/` | Production build (after `npm run build`) |
| `release/NexusSiege/` | Ready-to-ship bundle |

## Content pipeline (add cards later)

1. Edit `scripts/roster-125.ts` (add card #126+).
2. Run `npm run generate:all`.
3. Run `npm run build:release`.

## Features

- **125 cards** with real names, rarities, roles, signature abilities, evolution paths
- **Starter deck** (8 cards) + progressive unlocks across 10 worlds
- **Curated procedural levels** — pacing, bosses, hazards, anti-repetition
- **Collection UI** — browse, filter, upgrade, deck swap (drag-style)
- **Shop & chests** — Nexus card rewards only
- **localStorage** save — progress persists in browser

## Dev commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server (port 5173) |
| `npm run build` | Build to `dist/` |
| `npm run build:release` | Full release bundle |
| `npm run generate:all` | Regenerate cards + unlock map |

## React prototype (optional)

```bash
npm run dev:react
```

Port 5174 — earlier collection/campaign UI prototype (not required to play the game).
