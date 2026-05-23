import type {
  CardDefinition,
  CollectionFilters,
  PlayerCardState,
  SortField,
} from '@/types/card';
import { compareRarity } from '@/systems/rarity';
import { statsAtLevel } from '@/systems/stats';
import { canUpgrade } from '@/systems/stats';

export interface EnrichedCard {
  def: CardDefinition;
  player: PlayerCardState;
}

export function filterCards(
  items: EnrichedCard[],
  filters: CollectionFilters,
  gold: number,
): EnrichedCard[] {
  const q = filters.search.trim().toLowerCase();
  return items.filter(({ def, player }) => {
    if (!filters.showLocked && !player.isUnlocked) return false;
    if (filters.favoritesOnly && !player.isFavorite) return false;
    if (filters.upgradeReadyOnly && !canUpgrade(def, player, gold)) return false;
    if (filters.roles.length && !filters.roles.includes(def.role)) return false;
    if (filters.elements.length && !filters.elements.includes(def.element)) return false;
    if (filters.rarities.length && !filters.rarities.includes(def.rarity)) return false;

    if (filters.tags.includes('locked') && player.isUnlocked) return false;
    if (filters.tags.includes('unlocked') && !player.isUnlocked) return false;
    if (filters.tags.includes('starter-friendly') && !def.starterFriendly) return false;
    if (filters.tags.includes('evolved') && !player.evolved) return false;
    if (filters.tags.includes('legendary') && def.rarity !== 'legendary') return false;
    if (filters.tags.includes('upgrade-ready') && !canUpgrade(def, player, gold)) return false;

    for (const tag of filters.tags) {
      if ((['tank', 'melee', 'ranged', 'flying', 'magic', 'support', 'summoner', 'siege', 'boss-killer', 'crowd-control'] as const).includes(tag as never)) {
        if (def.role !== tag) return false;
      }
    }

    if (q) {
      const hay = `${def.name} ${def.role} ${def.element} ${def.rarity} ${def.cost}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortCards(items: EnrichedCard[], field: SortField, gold: number): EnrichedCard[] {
  const copy = [...items];
  copy.sort((a, b) => {
    const { def: da, player: pa } = a;
    const { def: db, player: pb } = b;
    switch (field) {
      case 'rarity':
        return compareRarity(da.rarity, db.rarity) || da.sortOrder - db.sortOrder;
      case 'level':
        return pb.level - pa.level || compareRarity(da.rarity, db.rarity);
      case 'cost':
        return da.cost - db.cost;
      case 'role':
        return da.role.localeCompare(db.role);
      case 'element':
        return da.element.localeCompare(db.element);
      case 'damage': {
        const sa = statsAtLevel(da, pa.level, pa.evolved);
        const sb = statsAtLevel(db, pb.level, pb.evolved);
        return sb.damage - sa.damage;
      }
      case 'health': {
        const sa = statsAtLevel(da, pa.level, pa.evolved);
        const sb = statsAtLevel(db, pb.level, pb.evolved);
        return sb.health - sa.health;
      }
      case 'dps': {
        const sa = statsAtLevel(da, pa.level, pa.evolved);
        const sb = statsAtLevel(db, pb.level, pb.evolved);
        return sb.dps - sa.dps;
      }
      case 'newest':
        return db.sortOrder - da.sortOrder;
      case 'favorites':
        return Number(pb.isFavorite) - Number(pa.isFavorite) || da.name.localeCompare(db.name);
      case 'upgrade_available':
        return Number(canUpgrade(db, pb, gold)) - Number(canUpgrade(da, pa, gold));
      case 'unlock_status':
        return Number(pb.isUnlocked) - Number(pa.isUnlocked);
      case 'name':
      default:
        return da.name.localeCompare(db.name);
    }
  });
  return copy;
}
