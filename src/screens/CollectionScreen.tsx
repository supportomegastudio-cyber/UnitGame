import { useMemo } from 'react';
import { useGameStore } from '@/store/game-store';
import { filterCards, sortCards } from '@/systems/filter-sort';
import { CardTile } from '@/components/CardTile';
import type { SortField } from '@/types/card';
import './CollectionScreen.css';

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'rarity', label: 'Rarity' },
  { value: 'level', label: 'Level' },
  { value: 'cost', label: 'Cost' },
  { value: 'name', label: 'Name' },
  { value: 'upgrade_available', label: 'Upgrade' },
  { value: 'favorites', label: 'Favorites' },
];

export function CollectionScreen() {
  const catalog = useGameStore((s) => s.catalog);
  const cards = useGameStore((s) => s.cards);
  const filters = useGameStore((s) => s.filters);
  const sortField = useGameStore((s) => s.sortField);
  const viewMode = useGameStore((s) => s.viewMode);
  const gold = useGameStore((s) => s.gold);
  const upgradeFlashId = useGameStore((s) => s.upgradeFlashId);
  const setFilters = useGameStore((s) => s.setFilters);
  const setSort = useGameStore((s) => s.setSort);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const selectCard = useGameStore((s) => s.selectCard);
  const toggleCompare = useGameStore((s) => s.toggleCompare);

  const enriched = useMemo(
    () => catalog.map((def) => ({ def, player: cards[def.id] })),
    [catalog, cards],
  );

  const displayed = useMemo(() => {
    const filtered = filterCards(enriched, filters, gold);
    return sortCards(filtered, sortField, gold);
  }, [enriched, filters, sortField, gold]);

  const unlockedCount = enriched.filter((e) => e.player.isUnlocked).length;

  return (
    <div className="collection">
      <header className="collection__header">
        <div>
          <h1>Collection</h1>
          <p>{unlockedCount} / {catalog.length} unlocked</p>
        </div>
        <div className="collection__gold">🪙 {gold.toLocaleString()}</div>
      </header>

      <div className="collection__toolbar">
        <input
          type="search"
          placeholder="Search name, role, element..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="collection__search"
        />
        <div className="collection__controls">
          <select value={sortField} onChange={(e) => setSort(e.target.value as SortField)}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button
            type="button"
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
          >
            ⊞
          </button>
          <button
            type="button"
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => setViewMode('list')}
            aria-label="List view"
          >
            ☰
          </button>
        </div>
      </div>

      <div className="collection__chips">
        <button
          type="button"
          className={filters.upgradeReadyOnly ? 'active' : ''}
          onClick={() => setFilters({ upgradeReadyOnly: !filters.upgradeReadyOnly })}
        >
          Upgrade ready
        </button>
        <button
          type="button"
          className={filters.favoritesOnly ? 'active' : ''}
          onClick={() => setFilters({ favoritesOnly: !filters.favoritesOnly })}
        >
          Favorites
        </button>
        <button
          type="button"
          className={filters.showLocked ? 'active' : ''}
          onClick={() => setFilters({ showLocked: !filters.showLocked })}
        >
          Show locked
        </button>
      </div>

      <div className={`collection__grid ${viewMode}`}>
        {displayed.map(({ def, player }, i) => (
          <div key={def.id} style={{ '--i': i } as React.CSSProperties}>
            <CardTile
              card={def}
              player={player}
              gold={gold}
              compact={viewMode === 'list'}
              flash={upgradeFlashId === def.id}
              onPress={() => selectCard(def.id)}
              onLongPress={() => toggleCompare(def.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
