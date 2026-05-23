# Implementation Reference

## UI State Flow

```
collection ──tap card──► detail
collection ◄──back──── detail
collection ◄──nav────── deck
deck ──tap card in slot──► picker ──select──► deck updated
long-press card ──► compareIds (max 2)
```

## Upgrade Pseudocode

```
function upgrade(cardId):
  def = catalog[cardId]
  player = state.cards[cardId]
  cost = upgradeCost(def, player.level)
  if !canUpgrade(def, player, gold): return false
  player.level += 1
  player.shards -= cost.shards
  gold -= cost.gold
  playVFX('upgrade_flash')
  return true
```

## Evolution Pseudocode

```
function evolve(cardId):
  if !def.evolution: return false
  if player.level < def.evolution.unlockLevel: return false
  if player.evolved: return false
  if gold < 5000 or shards < 50: return false
  player.evolved = true
  playVFX('evolution_celebration')
```

## Sort/Filter Pseudocode

```
items = catalog.map(enrich with player)
items = filter(items, filters)  // search, role, rarity, tags
items = sort(items, sortField)  // rarity uses RARITY_VISUALS.order
render grid with virtual scroll if count > 50
```

## Deck Validation

```
validateDeck(ids):
  if len(ids) != 8: error
  if duplicates: error
  return analyzeDeck(cards) // warnings + avg cost
```

## Sample Card Record

See `src/data/cards.json` entry `card_001` — all 125 cards share the same schema with unique stats, unlock, and optional evolution.
