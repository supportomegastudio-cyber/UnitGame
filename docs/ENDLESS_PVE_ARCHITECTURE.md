# Endless PvE Tactical Royale Architecture

This document captures the production architecture now wired into the codebase for handcrafted-feeling endless offline PvE progression.

## Core Pillars
- Offline PvE tactical battles with mobile session cadence.
- Curated procedural generation with anti-repetition and chapter pacing.
- World/chapter progression with deterministic, remixable level composition.
- Long-tail unlock progression with retention-safe reveal order.

## Implemented System Contracts

### World Structure
- 10 worlds, each with 50 levels.
- 5 chapters per world (10 levels each).
- Chapter flow: introduction, expansion, combination, mastery, boss escalation.
- Mini-boss cadence: every 10 levels.
- World boss: level 50.

Source:
- `src/campaign/content/worlds.ts`
- `src/types/level.ts`

### Pacing Loop
- Global pacing cycle:
  - Easy, Easy, Medium, Reward, Hard, Easy, Challenge, Reward, Boss, Relaxation, Chaos
- World overrides:
  - Levels 1-3 in a world are onboarding-easy.
  - Every 10th level is challenge.
  - Every 50th level is boss.

Source:
- `src/campaign/systems/pacing.ts`

### Curated Procedural Generation
Each level is composed from:
- World theme
- Chapter mechanic focus
- Level family
- Arena template
- Objective type
- Enemy archetype distribution
- Hazard set
- Modifier set
- Boss/event logic
- Difficulty scaling

Generator also emits:
- Optional mastery goals (star objectives)
- Boss phase payloads (multi-phase raid behavior)
- Performance budget envelope

Source:
- `src/campaign/systems/level-generator.ts`

### Required Catalog Coverage
Implemented as typed catalogs:
- Level families (19)
- Arena templates (12)
- Enemy archetypes (14)
- Hazards (12)
- Objective set (7)

Source:
- `src/types/level.ts`
- `src/campaign/content/level-families.ts`
- `src/campaign/content/arenas.ts`

### Unlock Progression Rules
- Starter deck is exact:
  - Knight, Archer, Goblin, Bomber, Barbarian, Musketeer, Skeleton, IceGolem
- World 1 (levels 1-50) uses curated unlocks and world-boss MegaKnight payoff.
- Deferred units are moved to future-world levels (>50).
- Fallback unlock stream remains for higher non-canonical card ids to support endless content.

Source:
- `src/campaign/systems/card-unlock-scheduler.ts`

## Runtime Guarantees (Generator Output)
Each generated level now includes:
- `chapterIndex`, `chapterName`, `chapterMechanic`
- `optionalStars` (3 mastery goals)
- `bossPhases` for world bosses
- `performanceBudget` constraints:
  - max active units: 40
  - max active hazards: 3
  - max major VFX: 12
  - max simultaneous bosses: 1

## Next Production Steps
- Hook mastery goal completion into post-battle star scoring.
- Implement boss-phase behavior execution in combat runtime.
- Add event-specific UI treatments for rare events.
- Add chapter intro and mechanic tutorials at first level per chapter.
- Add economy balancing pass for post-world-1 unlock pacing.
