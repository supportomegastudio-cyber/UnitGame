/** Sky Hunter — winged anti-air */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_006 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawHumanoid, s, pal, animWalk, isoEllipse } = C();
    const { bounce } = animWalk(e, time);
    const hover = Math.sin(time * 0.01) * 6;
    drawHumanoid(ctx, e, drawX, drawY - hover, rX, time, {
      bodyW: 5,
      bodyH: 8,
      weapon(c, x, y, r) {
        c.fillStyle = '#475569';
        c.fillRect(x + s(8, r), y - s(12, r), s(10, r), s(2, r));
      },
    });
    ctx.save();
    ctx.translate(drawX, drawY - bounce - hover);
    const p = pal(e.data, e.isEnemy);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    isoEllipse(ctx, s(-10, rX), s(-16, rX), s(12, rX), s(5, rX), true);
    isoEllipse(ctx, s(10, rX), s(-16, rX), s(12, rX), s(5, rX), true);
    ctx.fillStyle = p.acc;
    ctx.globalAlpha = 0.35;
    isoEllipse(ctx, 0, s(4, rX), s(14, rX), s(5, rX), true);
    ctx.restore();
  };
})();
