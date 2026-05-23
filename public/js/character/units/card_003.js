/** Goblin Pack — small green swarm */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_003 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawGoblin, s } = C();
    const n = e.data.count || 3;
    for (let i = 0; i < n; i++) {
      const ox = (i - (n - 1) / 2) * s(8, rX);
      const oy = (i % 2) * s(3, rX);
      drawGoblin(ctx, e, drawX + ox, drawY + oy, rX * 0.82, time, 0.9);
    }
  };
})();
