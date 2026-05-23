import { create } from 'zustand';
import cardsData from '@/data/cards.json';
import deckPresets from '@/data/deck-presets.json';
import type { CardDefinition, CollectionFilters, PlayerCardState, SortField } from '@/types/card';
import type { PlayerProgress } from '@/systems/unlock';
import { canUpgrade, upgradeCost } from '@/systems/stats';
import { DECK_SIZE } from '@/systems/deck';

const catalog = cardsData as CardDefinition[];
const catalogMap = new Map(catalog.map((c) => [c.id, c]));
const defaultDeck = (deckPresets as { defaultDeck: string[] }).defaultDeck;

function initialPlayerState(): Record<string, PlayerCardState> {
  const state: Record<string, PlayerCardState> = {};
  catalog.forEach((c, i) => {
    const isStarter = i < 8;
    state[c.id] = {
      cardId: c.id,
      level: isStarter ? 1 : 1,
      shards: isStarter ? 10 : 0,
      isUnlocked: isStarter || i < 15,
      isNew: isStarter,
      isFavorite: false,
      evolved: false,
    };
  });
  return state;
}

export type Screen = 'campaign' | 'collection' | 'detail' | 'deck';

interface GameStore {
  screen: Screen;
  selectedCardId: string | null;
  viewMode: 'grid' | 'list';
  sortField: SortField;
  filters: CollectionFilters;
  gold: number;
  cards: Record<string, PlayerCardState>;
  deck: string[];
  deckPresets: { id: string; name: string; cardIds: string[] }[];
  progress: PlayerProgress;
  compareIds: string[];
  upgradeFlashId: string | null;
  catalog: CardDefinition[];
  setScreen: (s: Screen) => void;
  selectCard: (id: string | null) => void;
  setViewMode: (m: 'grid' | 'list') => void;
  setSort: (f: SortField) => void;
  setFilters: (f: Partial<CollectionFilters>) => void;
  toggleFavorite: (id: string) => void;
  markSeen: (id: string) => void;
  upgradeCard: (id: string) => boolean;
  evolveCard: (id: string) => boolean;
  setDeckSlot: (index: number, cardId: string) => void;
  loadPreset: (presetId: string) => void;
  toggleCompare: (id: string) => void;
  getCard: (id: string) => CardDefinition | undefined;
  unlockCard: (id: string) => void;
  addGold: (amount: number) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'campaign',
  selectedCardId: null,
  viewMode: 'grid',
  sortField: 'rarity',
  filters: {
    search: '',
    roles: [],
    elements: [],
    rarities: [],
    tags: [],
    showLocked: true,
    favoritesOnly: false,
    upgradeReadyOnly: false,
  },
  gold: 25000,
  cards: initialPlayerState(),
  deck: [...defaultDeck],
  deckPresets: ((deckPresets as { recommended: { id: string; name: string; cardIds: string[] }[] }).recommended),
  progress: {
    playerLevel: 12,
    worldsCleared: ['ember_rift'],
    arenasReached: ['training_grounds', 'bronze_gate'],
    completedQuests: [],
    defeatedBosses: [],
    completedChallenges: [],
    activeEvents: [],
  },
  compareIds: [],
  upgradeFlashId: null,
  catalog,

  setScreen: (screen) => set({ screen }),
  selectCard: (id) => set({ selectedCardId: id, screen: id ? 'detail' : 'collection' }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSort: (sortField) => set({ sortField }),
  setFilters: (partial) => set((s) => ({ filters: { ...s.filters, ...partial } })),
  toggleFavorite: (id) =>
    set((s) => ({
      cards: { ...s.cards, [id]: { ...s.cards[id], isFavorite: !s.cards[id].isFavorite } },
    })),
  markSeen: (id) =>
    set((s) => ({
      cards: { ...s.cards, [id]: { ...s.cards[id], isNew: false } },
    })),
  upgradeCard: (id) => {
    const s = get();
    const def = catalogMap.get(id);
    const player = s.cards[id];
    if (!def || !player) return false;
    const cost = upgradeCost(def, player.level);
    if (!cost || !canUpgrade(def, player, s.gold)) return false;
    set({
      gold: s.gold - cost.gold,
      upgradeFlashId: id,
      cards: {
        ...s.cards,
        [id]: {
          ...player,
          level: player.level + 1,
          shards: player.shards - cost.shards,
        },
      },
    });
    setTimeout(() => set({ upgradeFlashId: null }), 600);
    return true;
  },
  evolveCard: (id) => {
    const s = get();
    const def = catalogMap.get(id);
    const player = s.cards[id];
    if (!def?.evolution || !player || player.evolved || player.level < def.evolution.unlockLevel) return false;
    if (s.gold < 5000 || player.shards < 50) return false;
    set({
      gold: s.gold - 5000,
      cards: {
        ...s.cards,
        [id]: { ...player, evolved: true, shards: player.shards - 50 },
      },
    });
    return true;
  },
  setDeckSlot: (index, cardId) => {
    if (index < 0 || index >= DECK_SIZE) return;
    set((s) => {
      const deck = [...s.deck];
      deck[index] = cardId;
      return { deck };
    });
  },
  loadPreset: (presetId) => {
    const preset = get().deckPresets.find((p) => p.id === presetId);
    if (preset) set({ deck: [...preset.cardIds] });
  },
  toggleCompare: (id) =>
    set((s) => {
      const has = s.compareIds.includes(id);
      if (has) return { compareIds: s.compareIds.filter((x) => x !== id) };
      if (s.compareIds.length >= 2) return { compareIds: [s.compareIds[1], id] };
      return { compareIds: [...s.compareIds, id] };
    }),
  getCard: (id) => catalogMap.get(id),
  unlockCard: (id) =>
    set((s) => {
      const existing = s.cards[id];
      if (!existing) return s;
      return {
        cards: {
          ...s.cards,
          [id]: { ...existing, isUnlocked: true, isNew: true },
        },
      };
    }),
  addGold: (amount) => set((s) => ({ gold: s.gold + amount })),
}));

export { catalogMap, catalog };
