/** Frost Mage — robe + ice staff */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_004 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawHumanoid, s, pal } = C();
    const p = pal(e.data, e.isEnemy);
    drawHumanoid(ctx, e, drawX, drawY, rX, time, {
      bodyW: 6.5,
      bodyH: 11,
      helm: p.acc,
      weapon(c, x, y, r, pal2) {
        c.fillStyle = '#bae6fd';
        c.fillRect(x + s(9, r), y - s(22, r), s(2, r), s(18, r));
        const g = c.createRadialGradient(x + s(10, r), y - s(24, r), 0, x + s(10, r), y - s(24, r), s(6, r));
        g.addColorStop(0, '#fff');
        g.addColorStop(0.5, '#7dd3fc');
        g.addColorStop(1, 'rgba(14,165,233,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x + s(10, r), y - s(24, r), s(5, r), 0, Math.PI * 2);
        c.fill();
      },
    });
  };
})();
