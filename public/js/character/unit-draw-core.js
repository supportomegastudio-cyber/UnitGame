/** Shared 2.5D top-down unit drawing (Clash Royale–style procedural). */
window.NexusUnitCore = (function () {
  const EL_PAL = {
    nature: { hi: '#86efac', mid: '#166534', lo: '#052e16', acc: '#4ade80' },
    fire: { hi: '#fdba74', mid: '#c2410c', lo: '#431407', acc: '#fb923c' },
    earth: { hi: '#d6b48a', mid: '#92400e', lo: '#3f2c16', acc: '#d97706' },
    air: { hi: '#93c5fd', mid: '#1d4ed8', lo: '#0f172a', acc: '#38bdf8' },
    light: { hi: '#fef08a', mid: '#ca8a04', lo: '#422006', acc: '#facc15' },
    shadow: { hi: '#d8b4fe', mid: '#6b21a8', lo: '#1e1033', acc: '#a855f7' },
    arcane: { hi: '#e9d5ff', mid: '#7e22ce', lo: '#2e1065', acc: '#c084fc' },
    tech: { hi: '#67e8f9', mid: '#0e7490', lo: '#083344', acc: '#22d3ee' },
  };

  function pal(data, isEnemy) {
    const el = data.nexusElement || data.element || 'nature';
    const p = EL_PAL[el] || EL_PAL.nature;
    if (isEnemy) return { hi: '#fca5a5', mid: '#b91c1c', lo: '#450a0a', acc: '#ef4444', skin: '#fecaca' };
    return { ...p, skin: '#fde68a' };
  }

  function s(v, rX) {
    return v * (rX / 14);
  }

  function outline(ctx, w) {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = w || 1.2;
    ctx.lineJoin = 'round';
  }

  function isoEllipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) ctx.fill();
    else ctx.stroke();
  }

  function drawShadow(ctx, x, y, rX) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    isoEllipse(ctx, x + s(4, rX), y + s(5, rX), s(13, rX), s(5.5, rX), true);
  }

  function drawChassis(ctx, x, y, rX, w, h, top, mid, bot) {
    const hw = s(w, rX);
    const hh = s(h, rX);
    const g = ctx.createLinearGradient(x - hw, y, x + hw, y);
    g.addColorStop(0, bot);
    g.addColorStop(0.35, mid);
    g.addColorStop(0.7, mid);
    g.addColorStop(1, top);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - hw, y);
    ctx.lineTo(x - hw * 0.85, y - hh);
    ctx.lineTo(x + hw * 0.85, y - hh);
    ctx.lineTo(x + hw, y);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 1.1);
    ctx.stroke();
  }

  function drawHead(ctx, x, y, rX, skin, helm, opts = {}) {
    const r = s(opts.big ? 10 : 8.5, rX);
    const hy = y - s(20, rX);
    if (helm) {
      ctx.fillStyle = helm;
      ctx.beginPath();
      ctx.arc(x, hy, r + s(1.5, rX), 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 1.4);
      ctx.stroke();
    }
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(x - s(1, rX), hy - s(1, rX), r * 0.88, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 1.3);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x - s(2.5, rX), hy - s(1.5, rX), s(1.4, rX), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + s(1.5, rX), hy - s(1.5, rX), s(1, rX), 0, Math.PI * 2);
    ctx.fill();
    if (opts.hair) {
      ctx.fillStyle = opts.hair;
      ctx.beginPath();
      ctx.arc(x, hy - s(3, rX), r * 0.95, Math.PI, 0);
      ctx.fill();
    }
  }

  function animWalk(e, time) {
    const spd = (e.data.speed || 40) * (e.speedMult || 1) * 0.00035;
    const moving = e.state === 'walk';
    const leg = moving ? Math.sin(time * spd * Math.PI) : 0;
    const bounce = moving ? Math.abs(Math.cos(time * spd * Math.PI)) * 5.5 : Math.sin(time * 0.0025) * 1.2;
    let atk = 0;
    if (e.state === 'attack' && e.atkTimer > 0) {
      const raw = 1 - e.atkTimer / (e.atkSpeed || 1.2);
      atk = raw < 0.55 ? raw * -1.2 : 1 - (raw - 0.55) * 2.2;
    }
    return { leg, bounce, atk, faceLeft: Math.cos(e.lastAngle) < 0 };
  }

  function drawHumanoid(ctx, e, drawX, drawY, rX, time, opts) {
    const { leg, bounce, atk, faceLeft } = animWalk(e, time);
    const p = pal(e.data, e.isEnemy);
    const ox = faceLeft ? -1 : 1;
    ctx.save();
    ctx.translate(drawX, drawY - bounce);
    if (faceLeft) ctx.scale(-1, 1);

    drawShadow(ctx, 0, 0, rX);

    // legs
    ctx.fillStyle = p.lo;
    [-1, 1].forEach((side, i) => {
      ctx.save();
      ctx.translate(s(4 * side, rX), s(-2, rX));
      ctx.rotate((i === 0 ? -leg : leg) * 0.55);
      drawChassis(ctx, 0, 0, rX, 3.2, 7, p.mid, p.lo, '#020617');
      ctx.restore();
    });

    drawChassis(ctx, 0, s(-7, rX), rX, opts.bodyW || 7.5, opts.bodyH || 9, p.hi, p.mid, p.lo);

    ctx.save();
    ctx.translate(s(-8, rX), s(-11, rX));
    ctx.rotate(atk * 1.5 - leg * 0.4);
    drawChassis(ctx, 0, 0, rX, 3.2, 7.5, p.acc, p.mid, p.lo);
    ctx.restore();
    ctx.save();
    ctx.translate(s(8, rX), s(-10, rX));
    ctx.rotate(atk * -1.2 + leg * 0.4);
    drawChassis(ctx, 0, 0, rX, 3, 7, p.skin, p.mid, p.lo);
    ctx.restore();

    drawHead(ctx, 0, 0, rX, p.skin, opts.helm || p.mid, { big: true, hair: opts.hair });
    if (opts.headExtra) opts.headExtra(ctx, 0, 0, rX, p);

    if (opts.weapon) opts.weapon(ctx, 0, 0, rX, p, atk, ox);
    ctx.restore();
  }

  function registerRoleStubs() {
    window.NexusUnitCards = window.NexusUnitCards || {};
    const roles = {
      tank: (ctx, e, x, y, rX, t) =>
        drawHumanoid(ctx, e, x, y, rX, t, {
          bodyW: 8,
          bodyH: 11,
          helm: '#64748b',
          weapon: (c, x0, y0, r, p) => {
            c.fillStyle = p.acc;
            c.fillRect(x0 + s(8, r), y0 - s(14, r), s(3, r), s(12, r));
          },
        }),
      melee: (ctx, e, x, y, rX, t) => drawHumanoid(ctx, e, x, y, rX, t, { bodyW: 5.5, bodyH: 9 }),
      ranged: (ctx, e, x, y, rX, t) =>
        drawHumanoid(ctx, e, x, y, rX, t, {
          bodyW: 5,
          bodyH: 8,
          weapon: (c, x0, y0, r, p, atk) => {
            c.strokeStyle = '#78350f';
            c.lineWidth = s(1.5, r);
            c.beginPath();
            c.arc(x0 + s(10, r), y0 - s(14, r), s(9, r), -0.8 + atk, 0.5);
            c.stroke();
          },
        }),
      magic: (ctx, e, x, y, rX, t) =>
        drawHumanoid(ctx, e, x, y, rX, t, {
          bodyW: 6,
          bodyH: 10,
          helm: p => p.acc,
          weapon: (c, x0, y0, r, p) => {
            c.fillStyle = p.acc;
            c.fillRect(x0 + s(9, r), y0 - s(20, r), s(2, r), s(16, r));
            c.beginPath();
            c.arc(x0 + s(10, r), y0 - s(22, r), s(4, r), 0, Math.PI * 2);
            c.fill();
          },
        }),
      flying: (ctx, e, x, y, rX, t) => {
        const b = animWalk(e, t).bounce + Math.sin(t * 0.008) * 5;
        drawHumanoid(ctx, e, x, y - b * 0.3, rX, t, { bodyW: 4.5, bodyH: 7 });
        ctx.save();
        ctx.translate(x, y - b);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        isoEllipse(ctx, s(-8, rX), s(-14, rX), s(10, rX), s(4, rX), true);
        isoEllipse(ctx, s(8, rX), s(-14, rX), s(10, rX), s(4, rX), true);
        ctx.restore();
      },
      support: (ctx, e, x, y, rX, t) =>
        drawHumanoid(ctx, e, x, y, rX, t, {
          bodyW: 5,
          bodyH: 9,
          weapon: (c, x0, y0, r, p) => {
            const g = c.createRadialGradient(x0, y0 - s(20, r), 0, x0, y0 - s(20, r), s(6, r));
            g.addColorStop(0, '#fff');
            g.addColorStop(1, p.acc);
            c.fillStyle = g;
            c.beginPath();
            c.arc(x0 + s(9, r), y0 - s(20, r), s(5, r), 0, Math.PI * 2);
            c.fill();
          },
        }),
      siege: (ctx, e, x, y, rX, t) => drawSiegeCart(ctx, e, x, y, rX, t),
      summoner: (ctx, e, x, y, rX, t) => drawGoblin(ctx, e, x, y, rX, t, 1),
      'crowd-control': (ctx, e, x, y, rX, t) => drawGoblin(ctx, e, x, y, rX, t, 0.85),
      'boss-killer': (ctx, e, x, y, rX, t) =>
        drawHumanoid(ctx, e, x, y, rX, t, { bodyW: 9, bodyH: 12, helm: '#1e293b' }),
    };

    window.NexusUnitRoleDraw = roles;
    for (let i = 9; i <= 125; i++) {
      const id = `card_${String(i).padStart(3, '0')}`;
      if (!window.NexusUnitCards[id]) {
        window.NexusUnitCards[id] = (ctx, e, x, y, rX, time) => {
          const role = e.data.nexusRole || 'melee';
          (roles[role] || roles.melee)(ctx, e, x, y, rX, time);
        };
      }
    }
  }

  function drawGoblin(ctx, e, x, y, rX, time, scale) {
    const { leg, bounce, atk, faceLeft } = animWalk(e, time);
    const sc = scale || 1;
    ctx.save();
    ctx.translate(x, y - bounce);
    if (faceLeft) ctx.scale(-1, 1);
    drawShadow(ctx, 0, 0, rX * sc);
    ctx.fillStyle = '#4ade80';
    drawChassis(ctx, 0, s(-6, rX) * sc, rX * sc, 4 * sc, 6 * sc, '#86efac', '#16a34a', '#14532d');
    drawHead(ctx, 0, s(2, rX), rX * sc, '#86efac', '#15803d');
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.moveTo(s(-6, rX), s(-18, rX));
    ctx.lineTo(s(-2, rX), s(-24, rX));
    ctx.lineTo(s(2, rX), s(-18, rX));
    ctx.fill();
    ctx.restore();
  }

  function drawSiegeCart(ctx, e, x, y, rX, time) {
    const p = pal(e.data, e.isEnemy);
    const wobble = Math.sin(time * 0.004) * 1.5;
    ctx.save();
    ctx.translate(x, y + wobble);
    drawShadow(ctx, 0, 0, rX * 1.3);
    ctx.fillStyle = '#451a03';
    isoEllipse(ctx, 0, s(-2, rX), s(16, rX), s(7, rX), true);
    ctx.fillStyle = p.mid;
    drawChassis(ctx, 0, s(-10, rX), rX, 12, 8, p.hi, p.mid, p.lo);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(s(-4, rX), s(-18, rX), s(14, rX), s(5, rX));
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(s(3, rX), s(-20, rX), s(4, rX), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    isoEllipse(ctx, s(-12, rX), s(2, rX), s(4, rX), s(4, rX), true);
    isoEllipse(ctx, s(12, rX), s(2, rX), s(4, rX), s(4, rX), true);
    ctx.restore();
  }

  return {
    s,
    pal,
    outline,
    isoEllipse,
    drawShadow,
    drawChassis,
    drawHead,
    animWalk,
    drawHumanoid,
    drawGoblin,
    drawSiegeCart,
    registerRoleStubs,
    EL_PAL,
  };
})();
