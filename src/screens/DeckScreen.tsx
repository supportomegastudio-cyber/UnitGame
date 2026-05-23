import { useMemo, useState } from 'react';
import { useGameStore } from '@/store/game-store';
import { analyzeDeck, DECK_SIZE } from '@/systems/deck';
import { CardTile } from '@/components/CardTile';
import './DeckScreen.css';

export function DeckScreen() {
  const deck = useGameStore((s) => s.deck);
  const catalog = useGameStore((s) => s.catalog);
  const cards = useGameStore((s) => s.cards);
  const gold = useGameStore((s) => s.gold);
  const deckPresets = useGameStore((s) => s.deckPresets);
  const setDeckSlot = useGameStore((s) => s.setDeckSlot);
  const loadPreset = useGameStore((s) => s.loadPreset);
  const selectCard = useGameStore((s) => s.selectCard);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);

  const deckCards = useMemo(
    () => deck.map((id) => catalog.find((c) => c.id === id)).filter(Boolean),
    [deck, catalog],
  );

  const analysis = useMemo(() => analyzeDeck(deckCards as typeof catalog), [deckCards]);

  const unlocked = catalog.filter((c) => cards[c.id]?.isUnlocked);

  return (
    <div className="deck-screen">
      <header className="deck-screen__header">
        <h1>Deck</h1>
        <div className="deck-screen__meta">
          <span>Avg cost: {analysis.averageCost.toFixed(1)}</span>
          <span>Synergy: {analysis.synergyScore}%</span>
        </div>
      </header>

      {analysis.warnings.length > 0 && (
        <ul className="deck-warnings">
          {analysis.warnings.map((w, i) => (
            <li key={i} className={w.severity}>{w.message}</li>
          ))}
        </ul>
      )}

      <div className="deck-slots">
        {deck.map((cardId, i) => {
          const def = catalog.find((c) => c.id === cardId);
          const player = cards[cardId];
          if (!def || !player) return null;
          return (
            <button key={i} type="button" className="deck-slot" onClick={() => setPickerSlot(i)}>
              <CardTile
                card={def}
                player={player}
                gold={gold}
                compact
                onPress={() => selectCard(def.id)}
              />
            </button>
          );
        })}
      </div>

      <section className="deck-presets">
        <h3>Recommended decks</h3>
        <div className="preset-row">
          {deckPresets.map((p) => (
            <button key={p.id} type="button" onClick={() => loadPreset(p.id)}>{p.name}</button>
          ))}
        </div>
      </section>

      {pickerSlot !== null && (
        <div className="deck-picker">
          <div className="deck-picker__sheet">
            <h3>Replace slot {pickerSlot + 1}</h3>
            <div className="deck-picker__grid">
              {unlocked.map((def) => (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => {
                    setDeckSlot(pickerSlot, def.id);
                    setPickerSlot(null);
                  }}
                >
                  <CardTile
                    card={def}
                    player={cards[def.id]}
                    gold={gold}
                    compact
                    onPress={() => {}}
                  />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setPickerSlot(null)}>Cancel</button>
          </div>
        </div>
      )}

      <p className="deck-hint">{DECK_SIZE} cards · tap slot to replace</p>
    </div>
  );
}
