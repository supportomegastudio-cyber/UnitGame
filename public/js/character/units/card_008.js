/** Cannon Wagon — siege cart */
(function () {
  const C = () => window.NexusUnitCore;
  window.NexusUnitCards = window.NexusUnitCards || {};
  window.NexusUnitCards.card_008 = function (ctx, e, drawX, drawY, rX, time) {
    const { drawSiegeCart } = C();
    drawSiegeCart(ctx, e, drawX, drawY, rX, time);
  };
})();
