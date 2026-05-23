import { useState } from 'react';
import { useGameStore } from '@/store/game-store';
import { RARITY_VISUALS } from '@/systems/rarity';
import { statsAtLevel, upgradeCost, canUpgrade, statDelta } from '@/systems/stats';
import { unlockHint } from '@/systems/unlock';
import './DetailScreen.css';

type AnimMode = 'idle' | 'attack' | 'skill';

export function DetailScreen() {
  const selectedCardId = useGameStore((s) => s.selectedCardId);
  const cards = useGameStore((s) => s.cards);
  const gold = useGameStore((s) => s.gold);
  const getCard = useGameStore((s) => s.getCard);
  const selectCard = useGameStore((s) => s.selectCard);
  const upgradeCard = useGameStore((s) => s.upgradeCard);
  const evolveCard = useGameStore((s) => s.evolveCard);
  const toggleFavorite = useGameStore((s) => s.toggleFavorite);
  const markSeen = useGameStore((s) => s.markSeen);
  const [anim, setAnim] = useState<AnimMode>('idle');
  const [panel, setPanel] = useState<'stats' | 'skills' | 'lore' | 'counters'>('stats');

  if (!selectedCardId) return null;
  const def = getCard(selectedCardId);
  const player = cards[selectedCardId];
  if (!def || !player) return null;

  markSeen(selectedCardId);
  const rv = RARITY_VISUALS[def.rarity];
  const current = statsAtLevel(def, player.level, player.evolved);
  const next = statsAtLevel(def, player.level + 1, player.evolved);
  const delta = statDelta(current, next);
  const cost = upgradeCost(def, player.level);
  const ready = canUpgrade(def, player, gold);

  return (
    <div className="detail" style={{ '--rarity-color': rv.color, '--rarity-glow': rv.glow } as React.CSSProperties}>
      <header className="detail__header">
        <button type="button" className="detail__back" onClick={() => selectCard(null)}>← Back</button>
        <button type="button" onClick={() => toggleFavorite(selectedCardId)}>{player.isFavorite ? '★' : '☆'}</button>
      </header>

      <div className={`detail__preview anim-${anim}`}>
        <div className="detail__backdrop" data-element={def.element} />
        <div className="detail__unit" data-role={def.role}>
          <span className="detail__unit-glyph">{def.name.slice(0, 2)}</span>
          {player.evolved && <span className="detail__evo-aura">EVO</span>}
        </div>
        <div className="detail__anim-btns">
          {(['idle', 'attack', 'skill'] as AnimMode[]).map((m) => (
            <button key={m} type="button" className={anim === m ? 'active' : ''} onClick={() => setAnim(m)}>{m}</button>
          ))}
          <button type="button" title="Sound preview">🔊</button>
        </div>
      </div>

      <div className="detail__title">
        <span className="detail__rarity" style={{ color: rv.color }}>{rv.label}</span>
        <h2>{def.name}</h2>
        <p>{def.role} · {def.element} · Cost {def.cost}</p>
        {!player.isUnlocked && <p className="detail__locked">{unlockHint(def)}</p>}
      </div>

      <div className="detail__tabs">
        {(['stats', 'skills', 'lore', 'counters'] as const).map((p) => (
          <button key={p} type="button" className={panel === p ? 'active' : ''} onClick={() => setPanel(p)}>{p}</button>
        ))}
      </div>

      <div className="detail__panel">
        {panel === 'stats' && (
          <div className="stat-grid">
            {(['health', 'damage', 'dps', 'attackSpeed', 'attackRange', 'movementSpeed'] as const).map((k) => {
              const d = delta[k];
              return (
                <div key={k} className="stat-row">
                  <span>{k}</span>
                  <span>
                    {current[k]}
                    {ready && player.level < def.upgrade.maxLevel && d !== undefined && (
                      <em className={d >= 0 ? 'up' : 'down'}> {d >= 0 ? '+' : ''}{d}</em>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {panel === 'skills' && (
          <div className="skill-list">
            <div><strong>Special</strong><p>{def.description}</p></div>
            <div><strong>Passive</strong><p>Scales with card level.</p></div>
            <div><strong>Active</strong><p>Cooldown {def.activeSkill.cooldownSec}s</p></div>
            {def.evolution && (
              <div className="evo-block">
                <strong>Evolution</strong>
                <p>Lv.{def.evolution.unlockLevel} required. {player.evolved ? 'Complete' : 'Locked'}</p>
              </div>
            )}
          </div>
        )}
        {panel === 'lore' && <p className="lore-text">{def.lore}</p>}
        {panel === 'counters' && (
          <div>
            <p><strong>Strong vs:</strong> {def.counters.join(', ')}</p>
            <p><strong>Weak vs:</strong> {def.weaknesses.join(', ')}</p>
            <p><strong>Synergies:</strong> {def.synergies.join(', ')}</p>
          </div>
        )}
      </div>

      <footer className="detail__footer">
        {ready && cost && (
          <button type="button" className="btn-upgrade" onClick={() => upgradeCard(selectedCardId)}>
            Upgrade · 🪙 {cost.gold} · ◆ {cost.shards}
          </button>
        )}
        {def.evolution && !player.evolved && player.level >= def.evolution.unlockLevel && (
          <button type="button" className="btn-evo" onClick={() => evolveCard(selectedCardId)}>Evolve</button>
        )}
      </footer>
    </div>
  );
}
