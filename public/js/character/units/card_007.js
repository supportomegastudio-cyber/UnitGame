/** Healing Priestess — support with glow staff */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_007 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawHumanoid, s, pal } = C();
    const pulse = 0.85 + Math.sin(time * 0.006) * 0.15;
    drawHumanoid(ctx, e, drawX, drawY, rX, time, {
      bodyW: 5,
      bodyH: 9,
      helm: '#fce7f3',
      weapon(c, x, y, r, pal2) {
        c.fillStyle = '#f9a8d4';
        c.fillRect(x + s(8, r), y - s(20, r), s(2, r), s(16, r));
        const g = c.createRadialGradient(x + s(9, r), y - s(22, r), 0, x + s(9, r), y - s(22, r), s(7, r) * pulse);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.4, '#fbcfe8');
        g.addColorStop(1, 'rgba(236,72,153,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x + s(9, r), y - s(22, r), s(5, r) * pulse, 0, Math.PI * 2);
        c.fill();
      },
    });
  };
})();
