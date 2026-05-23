/**
 * Nexus unit sprite renderer.
 * - Uses explicit clip ranges for starter 8 cards.
 * - Keeps giant mapped-folder support for debug/legacy giant ids.
 * - Fixes facing mismatch by selecting direction from heading first, then anim phase.
 */
window.NexusUnits = (function () {
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const DIR_SLOT_VECTORS = {
    front_00: { x: 0, y: 1 },
    front_15: { x: Math.sin(15 * DEG), y: Math.cos(15 * DEG) },
    front_30: { x: Math.sin(30 * DEG), y: Math.cos(30 * DEG) },
    front_45: { x: Math.sin(45 * DEG), y: Math.cos(45 * DEG) },
    right_90: { x: 1, y: 0 },
    back_45: { x: Math.sin(45 * DEG), y: -Math.cos(45 * DEG) },
    back_30: { x: Math.sin(30 * DEG), y: -Math.cos(30 * DEG) },
    back_15: { x: Math.sin(15 * DEG), y: -Math.cos(15 * DEG) },
    back_00: { x: 0, y: -1 },
  };

  function buildFrameIndices(start, end, step = 1) {
    const out = [];
    const dir = step >= 0 ? 1 : -1;
    if (dir > 0) {
      for (let i = start; i <= end; i += Math.max(1, step)) out.push(i);
    } else {
      for (let i = start; i >= end; i += Math.min(-1, step)) out.push(i);
    }
    return out;
  }

  function buildClipFiles(pathPrefix, frameIndices) {
    return frameIndices.map((idx) => `${pathPrefix}${String(idx).padStart(3, '0')}.png`);
  }

  const STRIP_BY_CARD = {
    card_001: {
      key: 'knight',
      mode: 'strip',
      root: 'images/units/chr_knight_out',
      prefix: 'chr_knight_sprite_',
      frameCount: 486,
      move: { start: 0, end: 116, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      attack: { start: 360, end: 485, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      unitsPerFrame: 3.15,
      drawWidthPerRadius: 4.95,
      footSinkPerRadius: 0.08,
    },
    card_002: {
      key: 'archer',
      mode: 'folder_mapped',
      root: 'images/units_hierarchy/Archer',
      iconSrc: 'images/units_hierarchy/Archer/card.png',
      iconFit: 'contain',
      moveClips: [
        { slot: 'front_00', name: 'Move_front_Straight', files: buildClipFiles('Move/Move_front_Straight/chr_archer_sprite_', buildFrameIndices(0, 7, 1)) },
        { slot: 'front_15', name: 'Move_front_right_15', files: buildClipFiles('Move/Move_front_right_15/chr_archer_sprite_', buildFrameIndices(8, 15, 1)) },
        { slot: 'front_30', name: 'Move_front_right_30', files: buildClipFiles('Move/Move_front_right_30/chr_archer_sprite_', buildFrameIndices(16, 23, 1)) },
        { slot: 'front_45', name: 'Move_front_right_45', files: buildClipFiles('Move/Move_front_right_45/chr_archer_sprite_', buildFrameIndices(24, 31, 1)) },
        { slot: 'right_90', name: 'move_right_straight', files: buildClipFiles('Move/move_right_straight/chr_archer_sprite_', buildFrameIndices(32, 39, 1)) },
        { slot: 'back_45', name: 'move_back_right_45', files: buildClipFiles('Move/move_back_right_45/chr_archer_sprite_', buildFrameIndices(40, 47, 1)) },
        { slot: 'back_30', name: 'move_back_right_30', files: buildClipFiles('Move/move_back_right_30/chr_archer_sprite_', buildFrameIndices(48, 55, 1)) },
        { slot: 'back_15', name: 'move_back_right_15', files: buildClipFiles('Move/move_back_right_15/chr_archer_sprite_', buildFrameIndices(56, 63, 1)) },
        { slot: 'back_00', name: 'move_back_Straight', files: buildClipFiles('Move/move_back_Straight/chr_archer_sprite_', buildFrameIndices(64, 71, 1)) },
      ],
      attackClips: [
        { slot: 'front_00', name: 'attack_front_straight', files: buildClipFiles('Attack/attack_front_straight/chr_archer_sprite_', buildFrameIndices(81, 85, 1)) },
        { slot: 'front_15', name: 'attack_front_right_15', files: buildClipFiles('Attack/attack_front_right_15/chr_archer_sprite_', buildFrameIndices(86, 90, 1)) },
        { slot: 'front_30', name: 'attack_front_right_30', files: buildClipFiles('Attack/attack_front_right_30/chr_archer_sprite_', buildFrameIndices(91, 95, 1)) },
        { slot: 'front_45', name: 'Attack_front_right_45', files: buildClipFiles('Attack/Attack_front_right_45/chr_archer_sprite_', buildFrameIndices(96, 100, 1)) },
        { slot: 'right_90', name: 'attack_right_90', files: buildClipFiles('Attack/attack_right_90/chr_archer_sprite_', buildFrameIndices(101, 105, 1)) },
        { slot: 'back_45', name: 'attack_back_left_30', files: buildClipFiles('Attack/attack_back_left_30/chr_archer_sprite_', buildFrameIndices(106, 110, 1)) },
        { slot: 'back_15', name: 'attack_back_left_15', files: buildClipFiles('Attack/attack_back_left_15/chr_archer_sprite_', buildFrameIndices(111, 115, 1)) },
        { slot: 'back_00', name: 'attack_back_straight', files: buildClipFiles('Attack/attack_back_straight/chr_archer_sprite_', buildFrameIndices(116, 125, 1)) },
      ],
      unitsPerFrame: 3.0,
      drawWidthPerRadius: 5.0,
      footSinkPerRadius: 0.084,
    },
    card_003: {
      key: 'goblin',
      mode: 'strip',
      root: 'images/units/chr_goblin_out',
      prefix: 'chr_goblin_sprite_',
      frameCount: 288,
      move: { start: 0, end: 71, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      attack: { start: 216, end: 287, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      unitsPerFrame: 3.35,
      drawWidthPerRadius: 4.45,
      footSinkPerRadius: 0.08,
    },
    card_004: {
      key: 'ice_wizard',
      mode: 'strip',
      root: 'images/units/chr_ice_wizard_out',
      prefix: 'chr_ice_wizard_sprite_',
      frameCount: 335,
      move: { start: 0, end: 71, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      attack: { start: 264, end: 334, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      unitsPerFrame: 2.85,
      drawWidthPerRadius: 5.35,
      footSinkPerRadius: 0.082,
    },
    card_005: {
      key: 'golem',
      mode: 'strip',
      root: 'images/units/chr_golem_out',
      prefix: 'chr_golem_sprite_',
      frameCount: 361,
      move: { start: 0, end: 107, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      attack: { start: 318, end: 360, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      unitsPerFrame: 3.35,
      drawWidthPerRadius: 5.2,
      footSinkPerRadius: 0.1,
    },
    card_006: {
      key: 'mega_minion',
      mode: 'strip',
      root: 'images/units/chr_mega_minion_out',
      prefix: 'chr_mega_minion_sprite_',
      frameCount: 252,
      move: { start: 0, end: 71, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      attack: { start: 216, end: 251, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      unitsPerFrame: 3.5,
      drawWidthPerRadius: 4.95,
      footSinkPerRadius: 0.03,
      hoverShadowMul: 1.28,
      hoverYOffsetPerRadius: 0.075,
    },
    card_007: {
      key: 'witch',
      mode: 'strip',
      root: 'images/units/chr_witch_out',
      prefix: 'chr_witch_sprite_',
      frameCount: 253,
      move: { start: 0, end: 83, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      attack: { start: 216, end: 252, dirs: 9, arcIndices: [0, 1, 2, 3, 4, 5, 6] },
      unitsPerFrame: 2.95,
      drawWidthPerRadius: 5.15,
      footSinkPerRadius: 0.085,
    },
    card_008: {
      key: 'moving_cannon',
      mode: 'cannon',
      root: 'images/units/chr_movingcannon_out',
      prefix: 'chr_movingcannon_sprite_',
      frameCount: 145,
      move: { start: 0, end: 71, dirs: 12 },
      unitsPerFrame: 3.85,
      drawWidthPerRadius: 3.95,
      footSinkPerRadius: 0.09,
      invertDir: false,
    },
    card_009: {
      key: 'axeman',
      mode: 'folder_mapped',
      root: 'images/units_hierarchy/AxeMan',
      iconSrc: 'images/units_hierarchy/AxeMan/card.png',
      iconFit: 'contain',
      moveClips: [
        { slot: 'front_00', name: 'Move_front_Straight', files: buildClipFiles('Move/Move_front_Straight/chr_axe_man_sprite_', buildFrameIndices(0, 14, 2)) },
        { slot: 'front_15', name: 'Move_front_right_15', files: buildClipFiles('Move/Move_front_right_15/chr_axe_man_sprite_', buildFrameIndices(20, 30, 2)) },
        { slot: 'front_30', name: 'Move_front_right_30', files: buildClipFiles('Move/Move_front_right_30/chr_axe_man_sprite_', buildFrameIndices(32, 46, 2)) },
        { slot: 'front_45', name: 'Move_front_right_45', files: buildClipFiles('Move/Move_front_right_45/chr_axe_man_sprite_', buildFrameIndices(48, 62, 2)) },
        { slot: 'right_90', name: 'move_right_straight', files: buildClipFiles('Move/move_right_straight/chr_axe_man_sprite_', buildFrameIndices(80, 94, 2)) },
        { slot: 'back_45', name: 'move_back_right_45', files: buildClipFiles('Move/move_back_right_45/chr_axe_man_sprite_', buildFrameIndices(80, 94, 2)) },
        { slot: 'back_30', name: 'move_back_right_30', files: buildClipFiles('Move/move_back_right_30/chr_axe_man_sprite_', buildFrameIndices(96, 110, 2)) },
        { slot: 'back_15', name: 'move_back_right_15', files: buildClipFiles('Move/move_back_right_15/chr_axe_man_sprite_', buildFrameIndices(112, 126, 2)) },
        { slot: 'back_00', name: 'move_back_Straight', files: buildClipFiles('Move/move_back_Straight/chr_axe_man_sprite_', buildFrameIndices(128, 142, 2)) },
      ],
      attackClips: [
        { slot: 'front_00', name: 'attack_front_straight', files: buildClipFiles('Attack/attack_front_straight/chr_axe_man_sprite_', buildFrameIndices(180, 189, 1)) },
        { slot: 'front_15', name: 'attack_front_right_15', files: buildClipFiles('Attack/attack_front_right_15/chr_axe_man_sprite_', buildFrameIndices(190, 199, 1)) },
        { slot: 'front_45', name: 'attack_front_right_45', files: buildClipFiles('Attack/attack_front_right_45/chr_axe_man_sprite_', buildFrameIndices(200, 209, 1)) },
        { slot: 'right_90', name: 'attack_right_90', files: buildClipFiles('Attack/attack_right_90/chr_axe_man_sprite_', buildFrameIndices(220, 229, 1)) },
        { slot: 'back_45', name: 'attack_back_left_30', files: buildClipFiles('Attack/attack_back_left_30/chr_axe_man_sprite_', buildFrameIndices(240, 248, 1)) },
        { slot: 'back_15', name: 'attack_back_left_15', files: buildClipFiles('Attack/attack_back_left_15/chr_axe_man_sprite_', buildFrameIndices(250, 259, 1)) },
        { slot: 'back_00', name: 'attack_back_straight', files: buildClipFiles('Attack/attack_back_straight/chr_axe_man_sprite_', buildFrameIndices(340, 358, 2)) },
      ],
      unitsPerFrame: 3.0,
      drawWidthPerRadius: 5.0,
      footSinkPerRadius: 0.084,
    },
    card_010: {
      key: 'baby_dragon',
      mode: 'folder_mapped',
      root: 'images/units_hierarchy/BabyDragon',
      iconSrc: 'images/units_hierarchy/BabyDragon/card.png',
      iconFit: 'contain',
      moveClips: [
        { slot: 'front_00', name: 'Move_front_Straight', files: buildClipFiles('Move/Move_front_Straight/chr_baby_dragon_sprite_', [0, 3, 5, 7, 9, 11, 13, 15, 17]) },
        { slot: 'front_15', name: 'Move_front_right_15', files: buildClipFiles('Move/Move_front_right_15/chr_baby_dragon_sprite_', buildFrameIndices(19, 35, 2)) },
        { slot: 'front_30', name: 'Move_front_right_30', files: buildClipFiles('Move/Move_front_right_30/chr_baby_dragon_sprite_', buildFrameIndices(37, 53, 2)) },
        { slot: 'front_45', name: 'Move_front_right_45', files: buildClipFiles('Move/Move_front_right_45/chr_baby_dragon_sprite_', buildFrameIndices(55, 71, 2)) },
        { slot: 'right_90', name: 'move_right_straight', files: buildClipFiles('Move/move_right_straight/chr_baby_dragon_sprite_', buildFrameIndices(73, 89, 2)) },
        { slot: 'back_45', name: 'move_back_right_45', files: buildClipFiles('Move/move_back_right_45/chr_baby_dragon_sprite_', buildFrameIndices(91, 107, 2)) },
        { slot: 'back_30', name: 'move_back_right_30', files: buildClipFiles('Move/move_back_right_30/chr_baby_dragon_sprite_', buildFrameIndices(109, 125, 2)) },
        { slot: 'back_15', name: 'move_back_right_15', files: buildClipFiles('Move/move_back_right_15/chr_baby_dragon_sprite_', buildFrameIndices(127, 143, 2)) },
        { slot: 'back_00', name: 'move_back_Straight', files: buildClipFiles('Move/move_back_Straight/chr_baby_dragon_sprite_', buildFrameIndices(145, 161, 2)) },
      ],
      attackClips: [
        { slot: 'front_00', name: 'attack_front_straight', files: buildClipFiles('Attack/attack_front_straight/chr_baby_dragon_sprite_', [180, 245, 246, 247, 248, 249, 250, 251, 252, 253]) },
        { slot: 'front_15', name: 'attack_front_right_15', files: buildClipFiles('Attack/attack_front_right_15/chr_baby_dragon_sprite_', buildFrameIndices(255, 262, 1)) },
        { slot: 'front_45', name: 'attack_front_right_45', files: buildClipFiles('Attack/attack_front_right_45/chr_baby_dragon_sprite_', buildFrameIndices(272, 280, 1)) },
        { slot: 'right_90', name: 'attack_right_90', files: buildClipFiles('Attack/attack_right_90/chr_baby_dragon_sprite_', [205, 206, 207, 208, 209, 210, 211, 212, 281, 282, 283, 284, 285, 286, 287, 288, 289]) },
        { slot: 'back_45', name: 'attack_back_left_30', files: buildClipFiles('Attack/attack_back_left_30/chr_baby_dragon_sprite_', [227, 228, 299, 300, 301, 302, 303, 304, 305, 306, 307]) },
        { slot: 'back_15', name: 'attack_back_left_15', files: buildClipFiles('Attack/attack_back_left_15/chr_baby_dragon_sprite_', [236, 308, 309, 310, 311, 312, 313, 314, 315, 316]) },
        { slot: 'back_00', name: 'attack_back_straight', files: buildClipFiles('Attack/attack_back_straight/chr_baby_dragon_sprite_', buildFrameIndices(317, 325, 1)) },
      ],
      unitsPerFrame: 2.7,
      drawWidthPerRadius: 5.45,
      footSinkPerRadius: 0.045,
      hoverShadowMul: 1.28,
      hoverYOffsetPerRadius: 0.11,
    },
  };

  const FOLDER_MANIFEST = window.NexusUnitFolderManifest || {};
  Object.entries(FOLDER_MANIFEST).forEach(([cardId, cfg]) => {
    if (!cfg || !cfg.root) return;
    const keyBase = String(cfg.unit || cardId).toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const renderMode = cfg.renderMode === 'balloon_layered' ? 'balloon_layered' : 'folder_mapped';
    STRIP_BY_CARD[cardId] = {
      key: `folder_${keyBase}`,
      mode: renderMode,
      root: cfg.root,
      iconSrc: cfg.iconSrc,
      iconFit: cfg.iconFit || 'contain',
      moveClips: Array.isArray(cfg.moveClips) ? cfg.moveClips : [],
      attackClips: Array.isArray(cfg.attackClips) ? cfg.attackClips : [],
      speedMoveClips: Array.isArray(cfg.speedMoveClips) ? cfg.speedMoveClips : [],
      layeredBalloon: cfg.layeredBalloon || null,
      teamColorMode: cfg.teamColorMode || 'standard',
      unitsPerFrame: Number.isFinite(cfg.unitsPerFrame) ? cfg.unitsPerFrame : 3.0,
      drawWidthPerRadius: Number.isFinite(cfg.drawWidthPerRadius) ? cfg.drawWidthPerRadius : 5.0,
      footSinkPerRadius: Number.isFinite(cfg.footSinkPerRadius) ? cfg.footSinkPerRadius : 0.08,
      hoverShadowMul: Number.isFinite(cfg.hoverShadowMul) ? cfg.hoverShadowMul : undefined,
      hoverYOffsetPerRadius: Number.isFinite(cfg.hoverYOffsetPerRadius) ? cfg.hoverYOffsetPerRadius : undefined,
    };
  });

  const GIANT_MAP = {
    key: 'giant_mapped',
    mode: 'giant_mapped',
    root: 'images/units/Giant',
    iconSrc: 'images/units/Giant/Giant_card.png',
    drawWidthPerRadius: 4.95,
    footSinkPerRadius: 0.09,
    unitsPerFrame: 3.85,
    clips: {
      attack_front_00: 10,
      attack_front_right_15: 9,
      attack_front_right_45: 10,
      attack_right_90: 11,
      hit_tower: 10,
      move_back_00: 29,
      move_back_right_15_turn: 16,
      move_back_right_30: 16,
      move_back_right_45: 16,
      move_right_90: 31,
    },
  };

  const EXTRA_BY_ID = {
    __debug_giant_manual: GIANT_MAP,
  };
  if (STRIP_BY_CARD.card_026) EXTRA_BY_ID.giant = STRIP_BY_CARD.card_026;

  const cache = new Map();
  let iconRefreshPending = false;

  function pad3(n) {
    return String(n).padStart(3, '0');
  }

  function clamp01(v) {
    if (v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }

  function normalizeAngle(a) {
    let out = a;
    while (out > Math.PI) out -= TAU;
    while (out < -Math.PI) out += TAU;
    return out;
  }

  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;

    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6;
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    return { h, s, v };
  }

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0;
    let g = 0;
    let b = 0;

    if (h < 60) {
      r = c;
      g = x;
    } else if (h < 120) {
      r = x;
      g = c;
    } else if (h < 180) {
      g = c;
      b = x;
    } else if (h < 240) {
      g = x;
      b = c;
    } else if (h < 300) {
      r = x;
      b = c;
    } else {
      r = c;
      b = x;
    }

    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255),
    ];
  }

  function recolorBlueToRed(sourceImg) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceImg.width;
    canvas.height = sourceImg.height;
    const c = canvas.getContext('2d');
    if (!c) return sourceImg;

    c.drawImage(sourceImg, 0, 0);
    const img = c.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a < 10) continue;

      const hsv = rgbToHsv(d[i], d[i + 1], d[i + 2]);
      if (hsv.h >= 185 && hsv.h <= 265 && hsv.s >= 0.2 && hsv.v >= 0.08) {
        const sat = clamp01(Math.max(0.5, hsv.s * 0.95));
        const out = hsvToRgb(0, sat, hsv.v);
        d[i] = out[0];
        d[i + 1] = out[1];
        d[i + 2] = out[2];
      }
    }

    c.putImageData(img, 0, 0);
    return canvas;
  }

  function recolorRedToBlue(sourceImg) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceImg.width;
    canvas.height = sourceImg.height;
    const c = canvas.getContext('2d');
    if (!c) return sourceImg;

    c.drawImage(sourceImg, 0, 0);
    const img = c.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a < 10) continue;

      const hsv = rgbToHsv(d[i], d[i + 1], d[i + 2]);
      const isRedHue = hsv.h <= 18 || hsv.h >= 342;
      if (isRedHue && hsv.s >= 0.22 && hsv.v >= 0.08) {
        const sat = clamp01(Math.max(0.5, hsv.s * 0.95));
        const out = hsvToRgb(220, sat, hsv.v);
        d[i] = out[0];
        d[i + 1] = out[1];
        d[i + 2] = out[2];
      }
    }

    c.putImageData(img, 0, 0);
    return canvas;
  }

  function recolorBlackToRed(sourceImg) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceImg.width;
    canvas.height = sourceImg.height;
    const c = canvas.getContext('2d');
    if (!c) return sourceImg;

    c.drawImage(sourceImg, 0, 0);
    const img = c.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a < 10) continue;
      const hsv = rgbToHsv(d[i], d[i + 1], d[i + 2]);
      const dark = hsv.v <= 0.2;
      const nearGray = hsv.s <= 0.36;
      if (!dark || !nearGray) continue;

      const outV = clamp01(Math.max(0.18, hsv.v * 2.1 + 0.04));
      const out = hsvToRgb(0, 0.85, outV);
      d[i] = out[0];
      d[i + 1] = out[1];
      d[i + 2] = out[2];
    }

    c.putImageData(img, 0, 0);
    return canvas;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`failed to load ${src}`));
      img.src = src;
    });
  }

  function computeOpaqueBounds(img) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const cx = c.getContext('2d');
    if (!cx) return { minX: 0, minY: 0, width: img.width, height: img.height };
    cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, c.width, c.height).data;
    let minX = c.width;
    let minY = c.height;
    let maxX = -1;
    let maxY = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] <= 10) continue;
      const p = i >> 2;
      const x = p % c.width;
      const y = (p / c.width) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (maxX < minX || maxY < minY) return { minX: 0, minY: 0, width: c.width, height: c.height };
    return { minX, minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  }

  function computeFrameMeta(img) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const cx = c.getContext('2d');
    if (!cx) return { footX: img.width * 0.5, footY: img.height - 1 };
    cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, c.width, c.height).data;
    const w = c.width;
    const h = c.height;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] <= 20) continue;
      const p = i >> 2;
      const x = p % w;
      const y = (p / w) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (maxX < minX || maxY < minY) return { footX: img.width * 0.5, footY: img.height - 1 };

    const footBandStart = Math.max(minY, maxY - 2);
    let sx = 0;
    let cnt = 0;
    for (let y = footBandStart; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const idx = (y * w + x) * 4 + 3;
        if (d[idx] > 20) {
          sx += x;
          cnt += 1;
        }
      }
    }
    const footX = cnt > 0 ? sx / cnt : (minX + maxX) * 0.5;
    return { footX, footY: maxY };
  }

  function angleToDir(angle, dirs, offset, invert) {
    const off = offset || 0;
    const sign = invert ? -1 : 1;
    const v = sign * ((Math.PI / 2 - angle) / TAU);
    let idx = Math.floor(v * dirs + 0.5) + off;
    idx %= dirs;
    if (idx < 0) idx += dirs;
    return idx;
  }

  function angleToMirroredArcDir(angle, dirs, arcIndices) {
    // 9-dir troop strips are authored as a right-side arc (front -> right -> back)
    // and must be mirrored when moving/attacking to the left.
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const flipX = dx < 0;
    const theta = Math.atan2(Math.abs(dx), dy); // 0 (front/down) .. PI (back/up)

    let arc = Array.isArray(arcIndices) ? arcIndices : null;
    if (!arc || !arc.length) arc = Array.from({ length: Math.max(1, dirs) }, (_, i) => i);

    const maxPos = Math.max(1, arc.length - 1);
    let pos = Math.round((theta / Math.PI) * maxPos);
    if (pos < 0) pos = 0;
    if (pos > maxPos) pos = maxPos;

    const idx = arc[pos] == null ? 0 : arc[pos];
    return { dir: idx, flipX };
  }

  function computeAnchorMeta(metas, frames) {
    let sx = 0;
    let cnt = 0;
    let maxY = -1;
    for (let i = 0; i < frames.length; i += 1) {
      const frame = frames[i];
      const meta = metas[i];
      if (!frame) continue;
      const footX = meta?.footX ?? frame.width * 0.5;
      const footY = meta?.footY ?? frame.height - 1;
      sx += footX;
      cnt += 1;
      if (footY > maxY) maxY = footY;
    }
    const frame0 = frames[0];
    if (!frame0 || cnt <= 0 || maxY < 0) {
      return { footX: frame0 ? frame0.width * 0.5 : 0, footY: frame0 ? frame0.height - 1 : 0 };
    }
    return { footX: sx / cnt, footY: maxY };
  }

  function isTroopEntity(e) {
    const type = e?.data?.type;
    return type && type !== 'building' && type !== 'obstacle';
  }

  function drawLegacy(ctx, e, drawX, drawY, rX, time) {
    const id = e.data?.id;
    const fn =
      (window.NexusUnitCards && window.NexusUnitCards[id]) ||
      (window.NexusUnitCards && window.NexusUnitCards.__legacy);
    if (fn) {
      fn(ctx, e, drawX, drawY, rX, time);
      return true;
    }
    return false;
  }

  function readSmoothedAngle(e) {
    const t = performance.now ? performance.now() : Date.now();
    e.__spriteDir = e.__spriteDir || {
      a: Number.isFinite(e.lastAngle) ? e.lastAngle : e.isEnemy ? Math.PI / 2 : -Math.PI / 2,
      lastT: t,
      lastX: e.x || 0,
      lastY: e.y || 0,
      moveA: Number.isFinite(e.lastAngle) ? e.lastAngle : e.isEnemy ? Math.PI / 2 : -Math.PI / 2,
    };
    const st = e.__spriteDir;
    const rawA = Number.isFinite(e.lastAngle) ? e.lastAngle : st.a;
    const dx = (e.x || 0) - (st.lastX || 0);
    const dy = (e.y || 0) - (st.lastY || 0);
    const dist = Math.hypot(dx, dy);
    const vx = Number.isFinite(e.vx) ? e.vx : 0;
    const vy = Number.isFinite(e.vy) ? e.vy : 0;
    const velMag = Math.hypot(vx, vy);
    st.lastX = e.x || 0;
    st.lastY = e.y || 0;

    if (e.state === 'walk') {
      if (velMag > 0.08) st.moveA = Math.atan2(vy, vx);
      else if (dist > 0.02) st.moveA = Math.atan2(dy, dx);
      st.a = normalizeAngle(st.moveA);
      st.lastT = t;
      return st.a;
    }

    const desired = rawA;

    const dt = Math.max(0.001, (t - st.lastT) * 0.001);
    st.lastT = t;

    const maxTurn = dt * 18.0;
    let delta = normalizeAngle(desired - st.a);
    if (delta > maxTurn) delta = maxTurn;
    if (delta < -maxTurn) delta = -maxTurn;
    st.a = normalizeAngle(st.a + delta);
    return st.a;
  }

  function ensureMovePhase(e, unitsPerFrame, time) {
    e.__spriteAnim = e.__spriteAnim || {
      phase: 0,
      lastX: e.x,
      lastY: e.y,
      lastT: time || 0,
    };
    const st = e.__spriteAnim;
    const dx = (e.x || 0) - (st.lastX || e.x || 0);
    const dy = (e.y || 0) - (st.lastY || e.y || 0);
    const dist = Math.hypot(dx, dy);
    st.lastX = e.x;
    st.lastY = e.y;
    st.phase += dist / Math.max(0.1, unitsPerFrame || 3.0);

    const now = time || 0;
    const dtSec = Math.max(0, (now - (st.lastT || now)) * 0.001);
    st.lastT = now;
    if (dist < 0.02 && e.state === 'walk') st.phase += dtSec * 4.8;
    return st.phase;
  }

  function splitDirectionalClip(rawFrames, rawMeta, clipDef) {
    const start = Math.max(0, clipDef.start | 0);
    const end = Math.min(rawFrames.length - 1, clipDef.end | 0);
    const total = Math.max(0, end - start + 1);
    const dirs = Math.max(1, clipDef.dirs | 0);
    const perDir = Math.max(1, Math.floor(total / dirs));

    const frames = new Array(dirs);
    const metas = new Array(dirs);
    const anchors = new Array(dirs);
    for (let d = 0; d < dirs; d += 1) {
      frames[d] = new Array(perDir);
      metas[d] = new Array(perDir);
      for (let i = 0; i < perDir; i += 1) {
        const idx = start + d * perDir + i;
        frames[d][i] = rawFrames[idx];
        metas[d][i] = rawMeta[idx];
      }
      anchors[d] = computeAnchorMeta(metas[d], frames[d]);
    }

    const mirroredArc = clipDef.mirroredArc == null ? dirs === 9 : !!clipDef.mirroredArc;
    let arcIndices = null;
    if (Array.isArray(clipDef.arcIndices) && clipDef.arcIndices.length) {
      arcIndices = clipDef.arcIndices
        .map((n) => n | 0)
        .filter((n) => n >= 0 && n < dirs);
      if (!arcIndices.length) arcIndices = null;
    }
    if (!arcIndices && mirroredArc) {
      if (dirs === 9) arcIndices = [0, 1, 2, 3, 4, 5, 6];
      else arcIndices = Array.from({ length: dirs }, (_, i) => i);
    }

    return {
      dirs,
      perDir,
      frames,
      metas,
      anchors,
      dirOffset: clipDef.dirOffset || 0,
      invertDir: !!clipDef.invertDir,
      mirroredArc,
      arcIndices,
    };
  }

  async function loadStripUnit(def) {
    const raw = new Array(def.frameCount);
    const rawMeta = new Array(def.frameCount);
    const jobs = [];
    for (let i = 0; i < def.frameCount; i += 1) {
      const src = `${def.root}/${def.prefix}${pad3(i)}.png`;
      jobs.push(
        loadImage(src).then((img) => {
          raw[i] = img;
          rawMeta[i] = computeFrameMeta(img);
        }),
      );
    }
    await Promise.all(jobs);

    const move = splitDirectionalClip(raw, rawMeta, def.move);
    const attack = splitDirectionalClip(raw, rawMeta, def.attack);

    const movePlayerFrames = move.frames.map((dir) => dir.map((img) => recolorRedToBlue(img)));
    const attackPlayerFrames = attack.frames.map((dir) => dir.map((img) => recolorRedToBlue(img)));
    const moveEnemyFrames = move.frames.map((dir) => dir.map((img) => recolorBlueToRed(img)));
    const attackEnemyFrames = attack.frames.map((dir) => dir.map((img) => recolorBlueToRed(img)));

    const iconFrame = move.frames[0]?.[Math.floor(move.perDir * 0.35)] || move.frames[0]?.[0] || raw[0];
    return {
      mode: 'strip',
      def,
      move,
      attack,
      movePlayerFrames,
      attackPlayerFrames,
      moveEnemyFrames,
      attackEnemyFrames,
      icon: iconFrame,
      iconBounds: iconFrame ? computeOpaqueBounds(iconFrame) : null,
      ready: true,
    };
  }

  async function loadCannonUnit(def) {
    const raw = new Array(def.frameCount);
    const jobs = [];
    for (let i = 0; i < def.frameCount; i += 1) {
      const src = `${def.root}/${def.prefix}${pad3(i)}.png`;
      jobs.push(loadImage(src).then((img) => {
        raw[i] = img;
      }));
    }
    await Promise.all(jobs);

    const start = def.move.start | 0;
    const end = def.move.end | 0;
    const groups = [];
    for (let i = start; i + 5 <= end; i += 6) {
      const w0 = raw[i + 0];
      const w1 = raw[i + 1];
      const w2 = raw[i + 2];
      const w3 = raw[i + 3];
      const body = raw[i + 4];
      const cannon = raw[i + 5];
      if (!w0 || !w1 || !w2 || !w3 || !body || !cannon) continue;
      groups.push({
        wheels: [w0, w1, w2, w3],
        body,
        cannon,
        meta: computeFrameMeta(body),
      });
    }

    const playerGroups = groups.map((g) => ({
      wheels: g.wheels.map((x) => recolorRedToBlue(x)),
      body: recolorRedToBlue(g.body),
      cannon: recolorRedToBlue(g.cannon),
      meta: g.meta,
    }));

    const enemyGroups = groups.map((g) => ({
      wheels: g.wheels.map((x) => recolorBlueToRed(x)),
      body: recolorBlueToRed(g.body),
      cannon: recolorBlueToRed(g.cannon),
      meta: g.meta,
    }));

    const iconCanvas = document.createElement('canvas');
    const body0 = groups[0]?.body;
    const cannon0 = groups[0]?.cannon;
    const wheel0 = groups[0]?.wheels?.[0];
    if (body0 && cannon0 && wheel0) {
      iconCanvas.width = body0.width;
      iconCanvas.height = body0.height;
      const cx = iconCanvas.getContext('2d');
      if (cx) {
        cx.drawImage(wheel0, 0, 0);
        cx.drawImage(body0, 0, 0);
        cx.drawImage(cannon0, 0, 0);
      }
    }

    return {
      mode: 'cannon',
      def,
      dirs: groups.length,
      groups,
      playerGroups,
      enemyGroups,
      icon: iconCanvas.width ? iconCanvas : body0 || null,
      iconBounds: iconCanvas.width ? computeOpaqueBounds(iconCanvas) : body0 ? computeOpaqueBounds(body0) : null,
      ready: true,
    };
  }

  function pickMappedMoveClip(dx, dy) {
    const flipX = dx < 0;

    if (dy < -0.12) {
      const degFromBack = (Math.atan2(Math.abs(dx), Math.max(0.0001, -dy)) * 180) / Math.PI;
      if (degFromBack < 10) return { name: 'move_back_00', flipX };
      if (degFromBack < 24) return { name: 'move_back_right_15_turn', flipX };
      if (degFromBack < 38) return { name: 'move_back_right_30', flipX };
      if (degFromBack < 62) return { name: 'move_back_right_45', flipX };
      return { name: 'move_right_90', flipX };
    }

    if (Math.abs(dx) > 0.78) return { name: 'move_right_90', flipX };

    const degFromFront = (Math.atan2(Math.abs(dx), Math.max(0.0001, dy)) * 180) / Math.PI;
    if (degFromFront < 12) return { name: 'attack_front_00', flipX };
    if (degFromFront < 30) return { name: 'attack_front_right_15', flipX };
    if (degFromFront < 62) return { name: 'attack_front_right_45', flipX };
    return { name: 'attack_right_90', flipX };
  }

  function pickMappedAttackClip(e, dx, dy) {
    const flipX = dx < 0;
    const targetType = e?.target?.data?.type || '';

    if (!e.isEnemy && targetType === 'building' && dy < -0.2) {
      return { name: 'hit_tower', flipX };
    }

    if (dy < -0.15) {
      const degFromBack = (Math.atan2(Math.abs(dx), Math.max(0.0001, -dy)) * 180) / Math.PI;
      if (degFromBack < 16) return { name: 'hit_tower', flipX };
      if (degFromBack < 40) return { name: 'move_back_right_30', flipX };
      if (degFromBack < 65) return { name: 'move_back_right_45', flipX };
      return { name: 'move_right_90', flipX };
    }

    const degFromFront = (Math.atan2(Math.abs(dx), Math.max(0.0001, dy)) * 180) / Math.PI;
    if (degFromFront < 12) return { name: 'attack_front_00', flipX };
    if (degFromFront < 30) return { name: 'attack_front_right_15', flipX };
    if (degFromFront < 62) return { name: 'attack_front_right_45', flipX };
    return { name: 'attack_right_90', flipX };
  }

  function pickFolderMappedClip(clipDefs, dx, dy) {
    if (!Array.isArray(clipDefs) || !clipDefs.length) return null;
    const len = Math.hypot(dx, dy) || 1;
    const ux = Math.abs(dx) / len;
    const uy = dy / len;
    let best = clipDefs[0];
    let bestDot = -Infinity;
    for (let i = 0; i < clipDefs.length; i += 1) {
      const clip = clipDefs[i];
      const v = DIR_SLOT_VECTORS[clip.slot] || DIR_SLOT_VECTORS.front_00;
      const dot = ux * v.x + uy * v.y;
      if (dot > bestDot) {
        bestDot = dot;
        best = clip;
      }
    }
    return { clip: best, flipX: dx < 0 };
  }

  function pickBalloonLayer(dx, dy) {
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    if (dy < -0.24 && absDy >= absDx * 0.72) {
      return { layer: 'back', flipX: false };
    }
    if (absDx >= 0.34) {
      return { layer: 'side', flipX: dx > 0 };
    }
    return { layer: 'front', flipX: false };
  }

  async function loadGiantMapped(def) {
    const player = {};
    const enemy = {};
    const meta = {};
    const jobs = [];

    Object.entries(def.clips).forEach(([name, count]) => {
      player[name] = new Array(count);
      enemy[name] = new Array(count);
      meta[name] = new Array(count);
      for (let i = 0; i < count; i += 1) {
        const src = `${def.root}/${name}/frame_${pad3(i)}.png`;
        jobs.push(loadImage(src).then((img) => {
          player[name][i] = recolorRedToBlue(img);
          enemy[name][i] = recolorBlueToRed(img);
          meta[name][i] = computeFrameMeta(img);
        }));
      }
    });

    let icon = null;
    if (def.iconSrc) {
      try {
        icon = await loadImage(def.iconSrc);
      } catch (_) {
        icon = null;
      }
    }

    await Promise.all(jobs);
    const clipAnchors = {};
    Object.keys(meta).forEach((name) => {
      clipAnchors[name] = computeAnchorMeta(meta[name], player[name] || []);
    });
    return {
      mode: 'giant_mapped',
      def,
      clipsPlayer: player,
      clipsEnemy: enemy,
      clipMeta: meta,
      clipAnchors,
      icon,
      iconBounds: icon ? computeOpaqueBounds(icon) : null,
      ready: true,
    };
  }

  async function loadFolderMapped(def) {
    const player = {};
    const enemy = {};
    const meta = {};
    const jobs = [];

    const allClips = [...(def.moveClips || []), ...(def.attackClips || []), ...(def.speedMoveClips || [])];
    allClips.forEach((clip) => {
      if (!clip || !clip.name || !Array.isArray(clip.files) || !clip.files.length) return;
      player[clip.name] = new Array(clip.files.length);
      enemy[clip.name] = new Array(clip.files.length);
      meta[clip.name] = new Array(clip.files.length);
      for (let i = 0; i < clip.files.length; i += 1) {
        const src = `${def.root}/${clip.files[i]}`;
        jobs.push(loadImage(src).then((img) => {
          if (def.teamColorMode === 'ice_golem_black_red') {
            player[clip.name][i] = img;
            enemy[clip.name][i] = recolorBlackToRed(img);
          } else {
            player[clip.name][i] = recolorRedToBlue(img);
            enemy[clip.name][i] = recolorBlueToRed(img);
          }
          meta[clip.name][i] = computeFrameMeta(img);
        }));
      }
    });

    let icon = null;
    if (def.iconSrc) {
      try {
        icon = await loadImage(def.iconSrc);
      } catch (_) {
        icon = null;
      }
    }

    await Promise.all(jobs);
    const clipAnchors = {};
    Object.keys(meta).forEach((name) => {
      clipAnchors[name] = computeAnchorMeta(meta[name], player[name] || []);
    });

    if (!icon) {
      const firstMove = def.moveClips?.[0]?.name;
      icon = (firstMove && player[firstMove] && player[firstMove][0]) || null;
    }

    return {
      mode: 'folder_mapped',
      def,
      moveClipDefs: (def.moveClips || []).filter((c) => c && player[c.name]?.length),
      attackClipDefs: (def.attackClips || []).filter((c) => c && player[c.name]?.length),
      speedMoveClipDefs: (def.speedMoveClips || []).filter((c) => c && player[c.name]?.length),
      clipsPlayer: player,
      clipsEnemy: enemy,
      clipMeta: meta,
      clipAnchors,
      icon,
      iconBounds: icon ? computeOpaqueBounds(icon) : null,
      ready: true,
    };
  }

  async function loadBalloonLayered(def) {
    const cfg = def.layeredBalloon || {};
    const middle = cfg.middle || {};
    const frontFiles = Array.isArray(middle.front) ? middle.front : [];

    const loadByRelPath = async (relPath) => {
      if (!relPath) return null;
      return loadImage(`${def.root}/${relPath}`);
    };

    const [
      bottomFrame,
      middleLeftFrame,
      middleBackFrame,
      topPlayerFrame,
      topEnemyFrame,
      ...middleFrontFrames
    ] = await Promise.all([
      loadByRelPath(cfg.bottom),
      loadByRelPath(middle.left),
      loadByRelPath(middle.back),
      loadByRelPath(cfg.topPlayer),
      loadByRelPath(cfg.topEnemy),
      ...frontFiles.map((file) => loadByRelPath(file)),
    ]);

    let icon = null;
    if (def.iconSrc) {
      try {
        icon = await loadImage(def.iconSrc);
      } catch (_) {
        icon = null;
      }
    }

    const baseFrame = bottomFrame || middleFrontFrames[0] || middleLeftFrame || middleBackFrame || topPlayerFrame || topEnemyFrame;
    if (!baseFrame) {
      throw new Error('Balloon layered sprite setup has no drawable frames.');
    }

    return {
      mode: 'balloon_layered',
      def,
      bottomFrame,
      middleFrontFrames,
      middleLeftFrame,
      middleBackFrame,
      topPlayerFrame,
      topEnemyFrame,
      anchorMeta: computeFrameMeta(baseFrame),
      icon,
      iconBounds: icon ? computeOpaqueBounds(icon) : null,
      ready: true,
    };
  }

  function queueIconRefresh() {
    if (iconRefreshPending) return;
    iconRefreshPending = true;
    setTimeout(() => {
      iconRefreshPending = false;
      if (typeof window.initCardIcons === 'function') window.initCardIcons();
      if (typeof window.renderCardsScreen === 'function') window.renderCardsScreen();
      if (typeof window.renderBattleHand === 'function') window.renderBattleHand();
    }, 60);
  }

  function ensureAsset(def) {
    const key = def.key;
    const existing = cache.get(key);
    if (existing) return existing;

    const rec = {
      key,
      ready: false,
      failed: false,
      loading: null,
      mode: def.mode,
      def,
    };

    rec.loading = (async () => {
      if (def.mode === 'strip') return loadStripUnit(def);
      if (def.mode === 'cannon') return loadCannonUnit(def);
      if (def.mode === 'giant_mapped') return loadGiantMapped(def);
      if (def.mode === 'folder_mapped') return loadFolderMapped(def);
      if (def.mode === 'balloon_layered') return loadBalloonLayered(def);
      throw new Error(`Unknown unit mode: ${def.mode}`);
    })().then((loaded) => {
      Object.assign(rec, loaded);
      rec.ready = true;
      queueIconRefresh();
    }).catch((err) => {
      rec.failed = true;
      console.warn(`[NexusUnits] failed to load ${key}`, err);
    });

    cache.set(key, rec);
    return rec;
  }

  function resolveDef(id) {
    if (STRIP_BY_CARD[id]) return STRIP_BY_CARD[id];
    if (EXTRA_BY_ID[id]) return EXTRA_BY_ID[id];
    return null;
  }

  function drawFrame(ctx, frame, meta, drawX, drawY, rX, def, flipX, suppressShadow) {
    const scale = (rX * (def.drawWidthPerRadius || 5.0)) / Math.max(1, frame.width);
    const drawW = frame.width * scale;
    const drawH = frame.height * scale;
    const footX = (meta?.footX ?? frame.width * 0.5) * scale;
    const footY = (meta?.footY ?? frame.height - 1) * scale;
    const hoverY = rX * (def.hoverYOffsetPerRadius || 0);

    const x = drawX - footX;
    const y = drawY - footY + rX * (def.footSinkPerRadius || 0.08) - hoverY;

    ctx.save();
    if (!suppressShadow) {
      ctx.fillStyle = 'rgba(20,24,34,0.17)';
      ctx.beginPath();
      ctx.ellipse(
        drawX,
        drawY + rX * 0.03 + hoverY,
        rX * (def.hoverShadowMul || 1.16),
        rX * 0.53,
        0,
        0,
        TAU,
      );
      ctx.fill();
    }
    if (flipX) {
      ctx.translate(drawX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-drawX, 0);
    }
    ctx.drawImage(frame, x, y, drawW, drawH);
    ctx.restore();
  }

  function drawStrip(ctx, rec, e, drawX, drawY, rX, time) {
    const angle = readSmoothedAngle(e);
    const movingPhase = ensureMovePhase(e, rec.def.unitsPerFrame, time);

    const clip = e.state === 'attack' ? rec.attack : rec.move;
    let dir = 0;
    let flipX = false;
    if (clip.mirroredArc) {
      const picked = angleToMirroredArcDir(angle, clip.dirs, clip.arcIndices);
      dir = picked.dir;
      flipX = picked.flipX;
    } else {
      dir = angleToDir(angle, clip.dirs, clip.dirOffset, clip.invertDir);
    }

    let idx = 0;
    if (e.state === 'attack') {
      const atkSpeed = Math.max(0.05, e.atkSpeed || e.data?.hitSpeed || 1.2);
      const raw = 1 - (e.atkTimer || 0) / atkSpeed;
      idx = Math.floor(Math.min(0.999, Math.max(0, raw)) * clip.perDir);
    } else {
      idx = Math.floor(movingPhase) % clip.perDir;
    }

    const bank = e.isEnemy
      ? (e.state === 'attack' ? rec.attackEnemyFrames : rec.moveEnemyFrames)
      : (e.state === 'attack' ? (rec.attackPlayerFrames || clip.frames) : (rec.movePlayerFrames || clip.frames));
    const metaBank = clip.metas;

    const frame = bank[dir] && bank[dir][idx];
    const meta = (clip.anchors && clip.anchors[dir]) || (metaBank[dir] && metaBank[dir][idx]);
    if (!frame) return false;
    drawFrame(ctx, frame, meta, drawX, drawY, rX, rec.def, flipX, !!e.__suppressSpriteShadow);
    return true;
  }

  function drawCannon(ctx, rec, e, drawX, drawY, rX, time) {
    if (!rec.groups.length) return false;

    const angle = readSmoothedAngle(e);
    const phase = ensureMovePhase(e, rec.def.unitsPerFrame, time);
    const dir = angleToDir(angle, rec.dirs, 0, !!rec.def.invertDir);

    const groupBank = e.isEnemy ? rec.enemyGroups : (rec.playerGroups || rec.groups);
    const g = groupBank[dir % rec.dirs];
    if (!g) return false;

    let wheelIdx = Math.floor(phase) & 3;
    if (e.state === 'attack') {
      const atkSpeed = Math.max(0.05, e.atkSpeed || e.data?.hitSpeed || 1.2);
      const raw = 1 - (e.atkTimer || 0) / atkSpeed;
      wheelIdx = Math.floor(Math.min(0.999, Math.max(0, raw)) * 4);
      if (wheelIdx > 3) wheelIdx = 3;
    }

    const wheel = g.wheels[wheelIdx] || g.wheels[0];
    const body = g.body;
    const cannon = g.cannon;
    const meta = g.meta;

    const scale = (rX * (rec.def.drawWidthPerRadius || 4.8)) / Math.max(1, body.width);
    const drawW = body.width * scale;
    const drawH = body.height * scale;
    const footX = (meta?.footX ?? body.width * 0.5) * scale;
    const footY = (meta?.footY ?? body.height - 1) * scale;
    const x = drawX - footX;
    const y = drawY - footY + rX * (rec.def.footSinkPerRadius || 0.06);

    ctx.save();
    if (!e.__suppressSpriteShadow) {
      ctx.fillStyle = 'rgba(20,24,34,0.18)';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY + rX * 0.03, rX * 1.25, rX * 0.57, 0, 0, TAU);
      ctx.fill();
    }

    ctx.drawImage(wheel, x, y, drawW, drawH);
    ctx.drawImage(body, x, y, drawW, drawH);
    ctx.drawImage(cannon, x, y, drawW, drawH);
    ctx.restore();
    return true;
  }

  function drawGiantMapped(ctx, rec, e, drawX, drawY, rX, time) {
    const angle = readSmoothedAngle(e);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    const clip = e.state === 'attack' ? pickMappedAttackClip(e, dx, dy) : pickMappedMoveClip(dx, dy);
    const bank = e.isEnemy ? rec.clipsEnemy : rec.clipsPlayer;
    const arr = bank[clip.name];
    if (!arr || !arr.length) return false;

    let idx = 0;
    if (e.state === 'attack') {
      const atkSpeed = Math.max(0.05, e.atkSpeed || e.data?.hitSpeed || 1.2);
      const raw = 1 - (e.atkTimer || 0) / atkSpeed;
      idx = Math.floor(Math.min(0.999, Math.max(0, raw)) * arr.length);
    } else {
      const phase = ensureMovePhase(e, rec.def.unitsPerFrame, time);
      idx = Math.floor(phase) % arr.length;
    }

    const frame = arr[Math.max(0, Math.min(arr.length - 1, idx))];
    const meta = rec.clipAnchors?.[clip.name] || rec.clipMeta?.[clip.name]?.[Math.max(0, Math.min(arr.length - 1, idx))];
    if (!frame) return false;

    const scale = (rX * (rec.def.drawWidthPerRadius || 5.35)) / Math.max(1, frame.width);
    const drawW = frame.width * scale;
    const drawH = frame.height * scale;
    const footX = (meta?.footX ?? frame.width * 0.5) * scale;
    const footY = (meta?.footY ?? frame.height - 1) * scale;
    const x = drawX - footX;
    const y = drawY - footY + rX * (rec.def.footSinkPerRadius || 0.07);

    ctx.save();
    if (!e.__suppressSpriteShadow) {
      ctx.fillStyle = 'rgba(20,24,34,0.17)';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY + rX * 0.03, rX * 1.18, rX * 0.54, 0, 0, TAU);
      ctx.fill();
    }

    if (clip.flipX) {
      ctx.translate(drawX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-drawX, 0);
    }
    ctx.drawImage(frame, x, y, drawW, drawH);
    ctx.restore();
    return true;
  }

  function drawFolderMapped(ctx, rec, e, drawX, drawY, rX, time) {
    const angle = readSmoothedAngle(e);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const isAttack = e.state === 'attack';
    const isJump = e.state === 'jump';
    const attackState = isAttack || isJump;
    const useMoveForAttack = !!e.data?.attackUsesMoveAnimation;
    const speedVis = !attackState && !!e.__speedVisualActive && Array.isArray(rec.speedMoveClipDefs) && rec.speedMoveClipDefs.length;
    const moveDefs = speedVis ? rec.speedMoveClipDefs : rec.moveClipDefs;
    const atkDefs = rec.attackClipDefs.length ? rec.attackClipDefs : moveDefs;
    const picked = pickFolderMappedClip(attackState ? (useMoveForAttack ? moveDefs : atkDefs) : moveDefs, dx, dy);
    const clip = picked?.clip;
    if (!clip) return false;

    const bank = e.isEnemy ? rec.clipsEnemy : rec.clipsPlayer;
    const arr = bank[clip.name];
    if (!arr || !arr.length) return false;

    let idx = 0;
    if (attackState) {
      if (useMoveForAttack) {
        idx = 0;
      } else if (isJump && e.isJumping) {
        const t = Math.max(0, Math.min(1, (e.jumpTimer || 0) / Math.max(0.001, e.jumpDuration || 0.42)));
        if (arr.length >= 7) {
          const jumpIdxMap = [0, 1, 2, 3, 3, 3, 4, 5, 6];
          idx = jumpIdxMap[Math.min(jumpIdxMap.length - 1, Math.floor(t * jumpIdxMap.length))];
        } else {
          idx = Math.floor(t * arr.length);
        }
      } else {
        const atkSpeed = Math.max(0.05, e.atkSpeed || e.data?.hitSpeed || 1.2);
        const raw = 1 - (e.atkTimer || 0) / atkSpeed;
        if (e.data?.holdAttackLastFrame) {
          const holdStart = Number.isFinite(e.data?.attackHoldStart) ? e.data.attackHoldStart : 0.72;
          if (raw >= holdStart) idx = arr.length - 1;
          else idx = Math.floor(Math.min(0.999, Math.max(0, raw)) * arr.length);
        } else {
          idx = Math.floor(Math.min(0.999, Math.max(0, raw)) * arr.length);
        }
      }
    } else {
      const phase = ensureMovePhase(e, rec.def.unitsPerFrame, time);
      idx = Math.floor(phase) % arr.length;
    }
    idx = Math.max(0, Math.min(arr.length - 1, idx));

    const frame = arr[idx];
    const meta = rec.clipAnchors?.[clip.name] || rec.clipMeta?.[clip.name]?.[idx];
    if (!frame) return false;

    const scale = (rX * (rec.def.drawWidthPerRadius || 5.0)) / Math.max(1, frame.width);
    const drawW = frame.width * scale;
    const drawH = frame.height * scale;
    const footX = (meta?.footX ?? frame.width * 0.5) * scale;
    const footY = (meta?.footY ?? frame.height - 1) * scale;
    const hoverY = rX * (rec.def.hoverYOffsetPerRadius || 0);
    let x = drawX - footX;
    let y = drawY - footY + rX * (rec.def.footSinkPerRadius || 0.08) - hoverY;
    if (e.recoilTimer > 0 && Number.isFinite(e.data?.attackRecoilPx)) {
      const recoilT = Math.max(0, Math.min(1, e.recoilTimer / Math.max(0.001, e.recoilDur || 0.1)));
      x -= Math.cos(angle) * e.data.attackRecoilPx * recoilT;
      y -= Math.sin(angle) * e.data.attackRecoilPx * recoilT;
    }

    ctx.save();
    if (!e.__suppressSpriteShadow) {
      ctx.fillStyle = 'rgba(20,24,34,0.17)';
      ctx.beginPath();
      ctx.ellipse(
        drawX,
        drawY + rX * 0.03 + hoverY,
        rX * (rec.def.hoverShadowMul || 1.16),
        rX * 0.53,
        0,
        0,
        TAU,
      );
      ctx.fill();
    }

    if (picked.flipX) {
      ctx.translate(drawX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-drawX, 0);
    }
    ctx.drawImage(frame, x, y, drawW, drawH);
    ctx.restore();
    return true;
  }

  function drawBalloonLayered(ctx, rec, e, drawX, drawY, rX, time) {
    const angle = readSmoothedAngle(e);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const facing = pickBalloonLayer(dx, dy);

    const frontFrames = Array.isArray(rec.middleFrontFrames) ? rec.middleFrontFrames : [];
    let middleFrame = rec.middleLeftFrame || rec.middleBackFrame || frontFrames[0] || null;
    if (facing.layer === 'back') {
      middleFrame = rec.middleBackFrame || middleFrame;
    } else if (facing.layer === 'side') {
      middleFrame = rec.middleLeftFrame || middleFrame;
    } else if (frontFrames.length) {
      const phase = ensureMovePhase(e, rec.def.unitsPerFrame, time);
      middleFrame = frontFrames[Math.floor(phase) % frontFrames.length];
    }

    const baseFrame = rec.bottomFrame || middleFrame || rec.topPlayerFrame || rec.topEnemyFrame;
    if (!baseFrame || !middleFrame) return false;

    const topFrame = e.isEnemy
      ? (rec.topEnemyFrame || rec.topPlayerFrame)
      : (rec.topPlayerFrame || rec.topEnemyFrame);

    const meta = rec.anchorMeta || computeFrameMeta(baseFrame);
    const scale = (rX * (rec.def.drawWidthPerRadius || 5.0)) / Math.max(1, baseFrame.width);
    const drawW = baseFrame.width * scale;
    const drawH = baseFrame.height * scale;
    const footX = (meta?.footX ?? baseFrame.width * 0.5) * scale;
    const footY = (meta?.footY ?? baseFrame.height - 1) * scale;
    const hoverY = rX * (rec.def.hoverYOffsetPerRadius || 0);
    const x = drawX - footX;
    const y = drawY - footY + rX * (rec.def.footSinkPerRadius || 0.08) - hoverY;

    ctx.save();
    if (!e.__suppressSpriteShadow) {
      ctx.fillStyle = 'rgba(20,24,34,0.17)';
      ctx.beginPath();
      ctx.ellipse(
        drawX,
        drawY + rX * 0.03 + hoverY,
        rX * (rec.def.hoverShadowMul || 1.16),
        rX * 0.53,
        0,
        0,
        TAU,
      );
      ctx.fill();
    }

    if (facing.flipX) {
      ctx.translate(drawX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-drawX, 0);
    }

    if (rec.bottomFrame) ctx.drawImage(rec.bottomFrame, x, y, drawW, drawH);
    ctx.drawImage(middleFrame, x, y, drawW, drawH);
    if (topFrame) ctx.drawImage(topFrame, x, y, drawW, drawH);
    ctx.restore();
    return true;
  }

  function draw(ctx, e, drawX, drawY, rX, time) {
    if (!isTroopEntity(e)) return drawLegacy(ctx, e, drawX, drawY, rX, time);

    const def = resolveDef(e.data?.id);
    if (!def) return drawLegacy(ctx, e, drawX, drawY, rX, time);

    const rec = ensureAsset(def);
    if (!rec.ready || rec.failed) return drawLegacy(ctx, e, drawX, drawY, rX, time);

    if (rec.mode === 'strip') {
      if (drawStrip(ctx, rec, e, drawX, drawY, rX, time)) return true;
      return drawLegacy(ctx, e, drawX, drawY, rX, time);
    }
    if (rec.mode === 'cannon') {
      if (drawCannon(ctx, rec, e, drawX, drawY, rX, time)) return true;
      return drawLegacy(ctx, e, drawX, drawY, rX, time);
    }
    if (rec.mode === 'giant_mapped') {
      if (drawGiantMapped(ctx, rec, e, drawX, drawY, rX, time)) return true;
      return drawLegacy(ctx, e, drawX, drawY, rX, time);
    }
    if (rec.mode === 'folder_mapped') {
      if (drawFolderMapped(ctx, rec, e, drawX, drawY, rX, time)) return true;
      return drawLegacy(ctx, e, drawX, drawY, rX, time);
    }
    if (rec.mode === 'balloon_layered') {
      if (drawBalloonLayered(ctx, rec, e, drawX, drawY, rX, time)) return true;
      return drawLegacy(ctx, e, drawX, drawY, rX, time);
    }

    return drawLegacy(ctx, e, drawX, drawY, rX, time);
  }

  function renderIcon(ctx, cardId, data) {
    if (!data || data.typeCat === 'Obstacle') return false;

    const def = resolveDef(cardId);
    if (!def) return false;
    const rec = ensureAsset(def);
    if (!rec.ready || rec.failed) return false;

    const img = rec.icon;
    if (!img) return false;

    const b = rec.iconBounds || computeOpaqueBounds(img);
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#2f6cff');
    bg.addColorStop(1, '#12398f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const srcW = Math.max(1, b.width);
    const srcH = Math.max(1, b.height);
    if (def.iconFit === 'contain') {
      const scale = Math.min(w / srcW, h / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const dx = (w - drawW) * 0.5;
      const dy = (h - drawH) * 0.5;
      ctx.drawImage(img, b.minX, b.minY, srcW, srcH, dx, dy, drawW, drawH);
    } else {
      ctx.drawImage(img, b.minX, b.minY, srcW, srcH, 0, 0, w, h);
    }
    return true;
  }

  function init() {
    if (window.NexusUnitCore?.registerRoleStubs) NexusUnitCore.registerRoleStubs();
    window.NexusUnitCards = window.NexusUnitCards || {};
    Object.values(STRIP_BY_CARD).forEach((def) => ensureAsset(def));
  }

  init();
  return { draw, renderIcon, init, ensureAsset };
})();
