/** Ironclad Knight — armored tank with shield & blade */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_001 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawHumanoid, s, pal } = C();
    const p = pal(e.data, e.isEnemy);
    drawHumanoid(ctx, e, drawX, drawY, rX, time, {
      bodyW: 9.5,
      bodyH: 10,
      helm: '#94a3b8',
      hair: '#475569',
      headExtra(c, x, y, r) {
        c.fillStyle = '#cbd5e1';
        c.fillRect(x - s(5, r), y - s(24, r), s(10, r), s(3, r));
      },
      weapon(c, x, y, r, pal2, atk) {
        c.fillStyle = pal2.lo;
        c.beginPath();
        c.moveTo(x - s(12, r), y - s(10, r));
        c.lineTo(x - s(12, r), y - s(20, r));
        c.lineTo(x - s(6, r), y - s(20, r));
        c.lineTo(x - s(6, r), y - s(10, r));
        c.fill();
        c.fillStyle = '#e2e8f0';
        c.save();
        c.translate(x + s(10, r), y - s(12, r));
        c.rotate(atk * 1.2);
        c.fillRect(0, -s(2, r), s(3, r), s(14, r));
        c.restore();
      },
    });
  };
})();
