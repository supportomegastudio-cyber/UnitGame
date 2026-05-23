import { promises as fs } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('public/images/units');
const OUT = path.resolve('public/images/units_split');
const LAYOUT_OVERRIDES_PATH = path.resolve('tmp/unit-layout-overrides.json');
const FRAME_FILTER_PATH = path.resolve('tmp/unit-frame-filter.json');
const DIRECTION_LABEL_OVERRIDES_PATH = path.resolve('tmp/unit-direction-label-overrides.json');

const PLANS = {
  chr_knight_out: {
    move: { start: 0, end: 116, dirs: 9 },
    attack: { start: 360, end: 485, dirs: 9 },
    special: [{ start: 243, end: 359 }],
  },
  chr_archer_out: {
    move: { start: 0, end: 71, dirs: 9 },
    attack: { start: 216, end: 251, dirs: 9 },
    special: [{ start: 84, end: 215 }],
  },
  chr_goblin_out: {
    move: { start: 0, end: 71, dirs: 9 },
    attack: { start: 216, end: 287, dirs: 9 },
    special: [{ start: 72, end: 215 }],
  },
  chr_ice_wizard_out: {
    move: { start: 0, end: 71, dirs: 9 },
    attack: { start: 264, end: 334, dirs: 9 },
    special: [{ start: 72, end: 263 }],
  },
  chr_golem_out: {
    move: { start: 0, end: 107, dirs: 9 },
    attack: { start: 318, end: 360, dirs: 9 },
    special: [{ start: 108, end: 317 }],
  },
  chr_mega_minion_out: {
    move: { start: 0, end: 71, dirs: 9 },
    attack: { start: 216, end: 251, dirs: 9 },
    special: [{ start: 72, end: 215 }],
  },
  chr_witch_out: {
    move: { start: 0, end: 83, dirs: 9 },
    attack: { start: 216, end: 252, dirs: 9 },
    special: [{ start: 84, end: 215 }],
  },
  chr_movingcannon_out: {
    move: { start: 0, end: 71, dirs: 12 },
    attack: { start: 0, end: 71, dirs: 12 },
    special: [{ start: 72, end: 144 }],
  },
};

function byNumericName(a, b) {
  const na = Number((a.match(/(\d+)\.png$/) || [])[1] || -1);
  const nb = Number((b.match(/(\d+)\.png$/) || [])[1] || -1);
  return na - nb;
}

function clampRange(r, n) {
  const start = Math.max(0, Math.min(n - 1, r.start | 0));
  const end = Math.max(start, Math.min(n - 1, r.end | 0));
  return { ...r, start, end };
}

function baseDirectionLabels(dirs) {
  if (dirs === 1) return ['front'];
  if (dirs === 12) {
    return [
      'front',
      'front_right',
      'right_front',
      'right',
      'right_back',
      'back_right',
      'back',
      'back_left',
      'left_back',
      'left',
      'left_front',
      'front_left',
    ];
  }
  if (dirs === 9) {
    // These 9-dir strips are a right-side arc that is mirrored at runtime for left headings.
    return [
      'front',
      'front_right',
      'right_front',
      'right',
      'right_back',
      'back_right',
      'back',
      'back_left',
      'left_back',
    ];
  }
  if (dirs === 8) {
    return [
      'front',
      'front_right',
      'right',
      'back_right',
      'back',
      'back_left',
      'left',
      'front_left',
    ];
  }
  return Array.from({ length: dirs }, (_, i) => `dir_${String(i).padStart(2, '0')}`);
}

function giantStyleName(base, phaseName) {
  if (base === 'front') return 'attack_front_00';
  if (base === 'front_right') return 'attack_front_right_15';
  if (base === 'right_front') return 'attack_front_right_45';
  if (base === 'right') return phaseName === 'move' ? 'move_right_90' : 'attack_right_90';
  if (base === 'right_back') return 'move_back_right_45';
  if (base === 'back_right') return 'move_back_right_30';
  if (base === 'back') return 'move_back_00';
  if (base === 'back_left') return 'move_back_left_30';
  if (base === 'left_back') return 'move_back_left_45';
  if (base === 'left') return 'move_left_90';
  if (base === 'left_front') return 'attack_front_left_45';
  if (base === 'front_left') return 'attack_front_left_15';
  return `${phaseName}_${base}`;
}

function uniquifyLabels(labels) {
  const seen = new Map();
  return labels.map((n) => {
    const c = (seen.get(n) || 0) + 1;
    seen.set(n, c);
    if (c === 1) return n;
    return `${n}_alt_${String(c - 1).padStart(2, '0')}`;
  });
}

function directionLabels(dirs, override, phaseName) {
  if (Array.isArray(override) && override.length >= dirs) {
    return uniquifyLabels(override.slice(0, dirs));
  }
  const base = baseDirectionLabels(dirs);
  return uniquifyLabels(base.map((b) => giantStyleName(b, phaseName)));
}

function makeAutoPlan(total) {
  // Safe fallback for unknown packs:
  // keep one consistent directional loop instead of guessing action boundaries.
  const dirs = total % 12 === 0 ? 12 : total % 9 === 0 ? 9 : total % 8 === 0 ? 8 : 9;
  const usable = Math.max(1, total - (total % dirs));
  const move = { start: 0, end: usable - 1, dirs };
  const attack = { start: 0, end: usable - 1, dirs };
  const special = usable <= total - 1 ? [{ start: usable, end: total - 1 }] : [];
  return { move, attack, special };
}

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

async function linkOrCopy(src, dst) {
  try {
    await fs.link(src, dst);
  } catch {
    await fs.copyFile(src, dst);
  }
}

function pickLayout(overrides, unit, phase, manualLayout) {
  if (manualLayout) return manualLayout;
  const byUnit = overrides[unit] || {};
  if (byUnit[phase]) return byUnit[phase];
  return 'grouped';
}

async function writeDirectionalPhase(unitOut, phaseName, range, dirs, files, layoutMode = 'grouped', labelsOverride = null) {
  const total = range.end - range.start + 1;
  const effectiveDirs = Math.max(1, Math.min(dirs, total));
  const perDir = Math.max(1, Math.floor(total / effectiveDirs));
  const used = perDir * effectiveDirs;
  const labels = directionLabels(effectiveDirs, labelsOverride, phaseName);
  const phaseOut = path.join(unitOut, phaseName);
  await ensureDir(phaseOut);

  for (let d = 0; d < effectiveDirs; d += 1) {
    const dirOut = path.join(phaseOut, labels[d] || `dir_${String(d).padStart(2, '0')}`);
    await ensureDir(dirOut);
    for (let i = 0; i < perDir; i += 1) {
      const srcIdx = layoutMode === 'interleaved'
        ? range.start + i * effectiveDirs + d
        : range.start + d * perDir + i;
      const src = files[srcIdx];
      if (!src) continue;
      const dst = path.join(dirOut, `frame_${String(i).padStart(3, '0')}.png`);
      await linkOrCopy(src, dst);
    }
  }

  return {
    type: 'directional',
    start: range.start,
    end: range.end,
    dirs: effectiveDirs,
    dirLabels: labels.slice(0, effectiveDirs),
    layout: layoutMode,
    framesPerDir: perDir,
    usedFrames: used,
  };
}

async function writeLinearPhase(unitOut, phaseName, range, files) {
  const phaseOut = path.join(unitOut, phaseName);
  await ensureDir(phaseOut);
  let k = 0;
  for (let i = range.start; i <= range.end; i += 1) {
    const src = files[i];
    if (!src) continue;
    const dst = path.join(phaseOut, `frame_${String(k).padStart(3, '0')}.png`);
    await linkOrCopy(src, dst);
    k += 1;
  }
  return {
    type: 'linear',
    start: range.start,
    end: range.end,
    frames: k,
  };
}

async function main() {
  await fs.rm(OUT, { recursive: true, force: true });
  await ensureDir(OUT);

  const units = (await fs.readdir(ROOT, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const globalManifest = {
    generatedAt: new Date().toISOString(),
    root: 'public/images/units_split',
    units: {},
  };

  let layoutOverrides = {};
  try {
    const raw = await fs.readFile(LAYOUT_OVERRIDES_PATH, 'utf8');
    layoutOverrides = JSON.parse(raw) || {};
  } catch (_) {
    layoutOverrides = {};
  }

  let frameFilter = {};
  try {
    const raw = await fs.readFile(FRAME_FILTER_PATH, 'utf8');
    frameFilter = JSON.parse(raw) || {};
  } catch (_) {
    frameFilter = {};
  }

  let directionLabelOverrides = {};
  try {
    const raw = await fs.readFile(DIRECTION_LABEL_OVERRIDES_PATH, 'utf8');
    directionLabelOverrides = JSON.parse(raw) || {};
  } catch (_) {
    directionLabelOverrides = {};
  }

  for (const unit of units) {
    const unitDir = path.join(ROOT, unit);
    const png = (await fs.readdir(unitDir))
      .filter((n) => n.toLowerCase().endsWith('.png') && /_sprite_\d+\.png$/i.test(n))
      .sort(byNumericName);

    if (!png.length) continue;

    let files = png.map((n) => path.join(unitDir, n));
    const filter = frameFilter[unit];
    if (filter && (filter.keepParity === 'even' || filter.keepParity === 'odd')) {
      const wantEven = filter.keepParity === 'even';
      files = files.filter((_, idx) => (idx % 2 === 0) === wantEven);
    }
    const total = files.length;
    const basePlan = PLANS[unit] || makeAutoPlan(total);

    const move = clampRange(basePlan.move, total);
    const attack = clampRange(basePlan.attack, total);
    const special = (basePlan.special || []).map((r) => clampRange(r, total));

    const outUnit = path.join(OUT, unit, 'player');
    await ensureDir(outUnit);

    const moveLayout = pickLayout(layoutOverrides, unit, 'move', PLANS[unit]?.move?.layout);
    const attackLayout = pickLayout(layoutOverrides, unit, 'attack', PLANS[unit]?.attack?.layout);
    const labelOv = directionLabelOverrides[unit] || {};

    const manifest = {
      source: path.relative(process.cwd(), unitDir).replace(/\\/g, '/'),
      totalFrames: total,
      sourceFrames: png.length,
      planSource: PLANS[unit] ? 'manual' : 'auto',
      frameFilter: filter || null,
      move: await writeDirectionalPhase(
        outUnit,
        'move',
        move,
        Math.max(1, move.dirs | 0),
        files,
        moveLayout,
        Array.isArray(labelOv.move) ? labelOv.move : null,
      ),
      attack: await writeDirectionalPhase(
        outUnit,
        'attack',
        attack,
        Math.max(1, attack.dirs | 0),
        files,
        attackLayout,
        Array.isArray(labelOv.attack) ? labelOv.attack : null,
      ),
      special: [],
    };

    for (let i = 0; i < special.length; i += 1) {
      manifest.special.push(await writeLinearPhase(outUnit, `special_${String(i + 1).padStart(2, '0')}`, special[i], files));
    }

    await fs.writeFile(path.join(OUT, unit, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    globalManifest.units[unit] = manifest;
  }

  await fs.writeFile(path.join(OUT, 'manifest.json'), `${JSON.stringify(globalManifest, null, 2)}\n`, 'utf8');
  console.log(`unit split complete: ${Object.keys(globalManifest.units).length} units -> ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
