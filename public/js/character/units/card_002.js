/** Ember Archer — hooded bow unit */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_002 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawHumanoid, s, pal, animWalk } = C();
    const { atk } = animWalk(e, time);
    const p = pal(e.data, e.isEnemy);
    drawHumanoid(ctx, e, drawX, drawY, rX, time, {
      bodyW: 6,
      bodyH: 8,
      helm: p.lo,
      hair: '#ea580c',
      headExtra(c, x, y, r) {
        c.fillStyle = p.lo;
        c.beginPath();
        c.moveTo(x - s(6, r), y - s(18, r));
        c.quadraticCurveTo(x, y - s(26, r), x + s(6, r), y - s(18, r));
        c.fill();
      },
      weapon(c, x, y, r, pal2, atkA) {
        c.strokeStyle = '#78350f';
        c.lineWidth = s(1.4, r);
        c.beginPath();
        c.arc(x + s(11, r), y - s(14, r), s(10, r), -0.9 + atkA * 0.8, 0.4);
        c.stroke();
        c.strokeStyle = pal2.acc;
        c.beginPath();
        c.moveTo(x + s(8, r), y - s(12, r));
        c.lineTo(x + s(18, r), y - s(12, r));
        c.stroke();
      },
    });
  };
})();
