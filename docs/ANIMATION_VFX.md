# Animation & VFX Guidelines

## Principles

- 60 FPS target; prefer CSS transforms/opacity over layout thrash
- Feedback within 100ms of tap
- Celebrations 400–800ms; idle loops 2–4s

## Card Collection

| Interaction | Animation |
|-------------|-----------|
| Idle grid | `card-idle` subtle Y bob |
| Rarity frame | `shine-sweep` + `rarity-pulse` glow |
| Tap | scale 0.94 |
| Upgrade ready | green `badge--up` |
| New card | `unlock-burst` + NEW badge |
| Upgrade success | `upgrade-flash` |

## Detail Preview

| Mode | CSS class |
|------|-----------|
| Idle | `preview-float` |
| Attack | `preview-attack` |
| Skill | `unlock-burst` |

## Unlock Reveal (implement in engine)

1. Screen dim 200ms
2. Card flip 400ms
3. Rarity particle burst (per `RARITY_VISUALS.particle`)
4. Sound: `soundCue` from rarity table
5. Reward text slide-up

## Evolution Milestone

- Full-screen vignette, 1.2s transform
- Frame aura swap (`evolution.frameAura`)
- Stat popup with gold dividers

## Performance

- Virtualize grid > 50 visible cells
- Pool particle systems
- Lazy-load portraits by viewport
