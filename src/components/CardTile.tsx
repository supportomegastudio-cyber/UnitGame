import type { CardDefinition, PlayerCardState } from '@/types/card';
import { RARITY_VISUALS } from '@/systems/rarity';
import { canUpgrade } from '@/systems/stats';
import './CardTile.css';

interface Props {
  card: CardDefinition;
  player: PlayerCardState;
  gold: number;
  compact?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  flash?: boolean;
}

export function CardTile({ card, player, gold, compact, onPress, onLongPress, flash }: Props) {
  const rv = RARITY_VISUALS[card.rarity];
  const upgradeReady = canUpgrade(card, player, gold);
  let pressTimer: ReturnType<typeof setTimeout> | null = null;

  const handleTouchStart = () => {
    if (!onLongPress) return;
    pressTimer = setTimeout(() => onLongPress(), 450);
  };
  const handleTouchEnd = () => {
    if (pressTimer) clearTimeout(pressTimer);
  };

  return (
    <button
      type="button"
      className={`card-tile ${!player.isUnlocked ? 'locked' : ''} ${compact ? 'compact' : ''} ${flash ? 'flash' : ''}`}
      onClick={onPress}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      style={{ '--rarity-color': rv.color, '--rarity-glow': rv.glow, '--rarity-border': rv.border } as React.CSSProperties}
    >
      <div className="card-tile__frame">
        <span className="card-tile__shine" />
        {!player.isUnlocked && <span className="card-tile__lock">🔒</span>}
        <div className="card-tile__portrait" data-element={card.element} data-role={card.role}>
          <span className="card-tile__glyph">{card.name.charAt(0)}</span>
        </div>
        <span className="card-tile__cost">{card.cost}</span>
        {player.isUnlocked && <span className="card-tile__level">Lv.{player.level}</span>}
        <span className="card-tile__role">{card.role}</span>
      </div>
      {!compact && <span className="card-tile__name">{card.name}</span>}
      {player.isNew && <span className="badge badge--new">NEW</span>}
      {upgradeReady && <span className="badge badge--up">↑</span>}
      {player.isFavorite && <span className="badge badge--fav">★</span>}
    </button>
  );
}
