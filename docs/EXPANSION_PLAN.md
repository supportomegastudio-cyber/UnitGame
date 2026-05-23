# Expansion Plan (125 → 1000+ Cards)

## Data Partitioning

- `cards_index.json` — id, rarity, role (lightweight list)
- `cards/{bucket}/card_XXX.json` — full def per 100 ids
- Client loads index + detail on demand

## ID Scheme

`card_{nnn}` zero-padded; reserve bands:
- 001–199: launch roster
- 200–499: season 1
- 500+: events / collab

## Balance Pipeline

1. Design spreadsheet → CSV
2. `scripts/import-units.ts` validates schema
3. CI diff alerts on stat changes > 10%

## Localization

All display strings use `*Key` fields; JSON locale bundles:
`locales/en/cards.json` → `{ "card.card_001.name": "Void Guard" }`

## Feature Flags

```json
{ "card_126": { "enabled": false, "minClientVersion": "2.0" } }
```

## When You Send Final Units

Provide CSV/JSON with columns matching `CardDefinition` in `src/types/card.ts`. Run import script — UI and systems require no structural changes.
