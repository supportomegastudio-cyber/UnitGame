/** Stone Guardian — rocky golem tank */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_005 = function (ctx, e, drawX, drawY, rX, time) {
    const { animWalk, drawShadow, drawChassis, s, pal, outline } = C();
    const { leg, bounce, faceLeft } = animWalk(e, time);
    const p = pal(e.data, e.isEnemy);
    ctx.save();
    ctx.translate(drawX, drawY - bounce);
    if (faceLeft) ctx.scale(-1, 1);
    drawShadow(ctx, 0, 0, rX * 1.2);
    [-1, 1].forEach((side, i) => {
      ctx.save();
      ctx.translate(s(6 * side, rX), s(-2, rX));
      ctx.rotate((i === 0 ? -leg : leg) * 0.35);
      drawChassis(ctx, 0, 0, rX, 4.5, 7, '#78716c', '#57534e', '#292524');
      ctx.restore();
    });
    drawChassis(ctx, 0, s(-10, rX), rX, 10, 12, '#a8a29e', '#78716c', '#44403c');
    ctx.fillStyle = '#d6d3d1';
    ctx.beginPath();
    ctx.arc(0, s(-22, rX), s(8, rX), 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = '#292524';
    ctx.fillRect(s(-5, rX), s(-24, rX), s(10, rX), s(3, rX));
    ctx.restore();
  };
})();
