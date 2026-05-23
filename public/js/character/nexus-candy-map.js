/** Premium single-biome vertical campaign map with segment architecture */
window.NexusCandyMap = (function () {
  const WORLD_INTERNAL_GAP = 0;
  const SEGMENT_BLEND_OVERLAP = 6;
  const WORLD_TO_WORLD_GAP = 190;
  const SAMPLES_PER_SEGMENT = 28;
  const EXCLUSION_PADDING = 16;
  const MIN_NODE_SPACING = 78;
  const MIN_NODE_COLLISION = 62;
  const SEGMENT_EDGE_PADDING = 122;
  const WORLD_UNLOCK_REVEAL_MS = 1750;
  const SKY_BACKGROUND_SRC = 'images/Worlds/sky_bg.png';
  const CLOUD_TEXTURE_SRC = 'images/Worlds/cloud1.png';
  const CLOUD_TEXTURE_CANDIDATES = [
    'images/Worlds/cloud1.png',
    'images/Worlds/cloud2.png',
    'images/Worlds/cloud3.png',
  ];

  const SEGMENT_FILES = {
    world1: {
      start: { image: 'Start_green.png', path: 'path.json', exception: 'exception.json' },
      mid: { image: 'Medium_green.png', path: 'path.json', exception: 'exception.json' },
      end: { image: 'End_green.png', path: 'path.json', exception: 'exception.json' },
    },
    world2: {
      start: { image: 'ice_start.png', path: 'path.json', exception: 'exception.json' },
      mid: { image: 'middle_ice.png', path: 'path.json', exception: 'exception.json' },
      end: { image: 'final_ice.png', path: 'path.json', exception: 'exception.json' },
    },
    world3: {
      start: { image: 'Start_lava.png', path: 'path.json', exception: 'exception.json' },
      mid: { image: 'medium_lava.png', path: 'path.json', exception: 'exception.json' },
      end: { image: 'end_lava.png', path: 'path.json', exception: 'exception.json' },
    },
  };

  const styleId = 'nexus-premium-map-style';
  const templateCache = {};
  const jsonCache = {};
  let cloudTexturePoolPromise = null;
  let renderToken = 0;

  function ensureStyles() {
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .nexus-map-viewport {
        position: relative;
        min-height: 100%;
        overflow-y: auto;
        overflow-x: hidden;
        touch-action: pan-y;
        background-image: var(--nexus-sky-bg, url("images/Worlds/sky_bg.png"));
        background-repeat: no-repeat;
        background-size: cover;
        background-position: center top;
        background-attachment: scroll;
      }
      .nexus-map-loading {
        min-height: 320px;
        margin: 14px 10px;
        border-radius: 18px;
        border: 2px solid rgba(132,184,255,0.52);
        background: linear-gradient(180deg, rgba(15,35,83,0.8) 0%, rgba(6,16,48,0.92) 100%);
        color: #e8f2ff;
        font-family: 'Lilita One', cursive;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-shadow: 0 2px 0 rgba(0,0,0,0.45);
      }
      .nexus-map-stage {
        position: relative;
        width: min(100vw, 452px);
        margin: 0 auto;
        border-radius: 0;
      }
      .nexus-map-segment {
        position: absolute;
        left: -5%;
        width: 110%;
        z-index: 8;
        border-radius: 0;
        overflow: hidden;
        border: 0;
        box-shadow: none;
        will-change: transform;
      }
      .nexus-map-segment img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .nexus-map-segment-shade {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: none;
      }
      .nexus-map-node {
        position: absolute;
        transform: translate(-50%, -50%);
        appearance: none;
        border-radius: 0;
        width: 58px;
        height: 58px;
        border: 0;
        box-shadow: 0 8px 12px rgba(0,0,0,0.34);
        color: #fff;
        font-family: 'Lilita One', cursive;
        font-size: 24px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding-top: 0;
        text-shadow: 0 1px 2px rgba(0,0,0,0.62);
        cursor: pointer;
        background: center / contain no-repeat url("images/ui/unlocked_level.png");
      }
      .nexus-map-node.normal {}
      .nexus-map-node.reward {}
      .nexus-map-node.elite {}
      .nexus-map-node.portal {}
      .nexus-map-node.boss {}
      .nexus-map-node.completed {
        background-image: url("images/ui/finished_level.png");
      }
      .nexus-map-node.locked {
        filter: none;
        background-image: url("images/ui/locked.png");
        cursor: default;
      }
      .nexus-map-node.current {
        animation: nexusNodePulse 1.7s ease-in-out infinite;
        box-shadow: 0 10px 16px rgba(0,0,0,0.58), 0 0 0 6px rgba(94, 187, 255, 0.3), 0 0 22px rgba(73, 171, 255, 0.62);
      }
      .nexus-map-node-level {
        font-family: 'Lilita One', cursive;
        font-size: 30px;
        line-height: 1;
        transform: translateY(1px);
        color: #f3f7ff;
        text-shadow: 0 2px 0 rgba(0,0,0,0.65), 0 5px 8px rgba(0,0,0,0.45);
      }
      .nexus-map-node-stars {
        display: none;
      }
      .nexus-map-node-lock {
        display: none;
      }
      .nexus-map-node-tag {
        display: none;
      }
      .nexus-map-gap {
        position: absolute;
        left: 0;
        width: 100%;
        height: ${WORLD_TO_WORLD_GAP}px;
        pointer-events: none;
        z-index: 20;
      }
      .nexus-map-gap-clouds {
        position: absolute;
        left: -10%;
        top: -8px;
        width: 120%;
        height: calc(100% + 16px);
        background-image: var(--nexus-cloud-asset, none);
        background-repeat: repeat-x;
        background-size: 340px auto;
        background-position: 0 50%;
        filter: blur(0.95px);
        opacity: 0.16;
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
        animation: nexusGapCloudDrift 30s linear infinite;
      }
      .nexus-map-gap-clouds.accent {
        opacity: 0.11;
        filter: blur(1.45px);
        animation-duration: 38s;
      }
      .nexus-map-gap-clouds.locked {
        opacity: 0.62;
        filter: blur(1.85px);
        animation-duration: 22s;
      }
      .nexus-map-gap-clouds.locked.heavy {
        opacity: 0.78;
        filter: blur(2.5px);
        animation: nexusLockedCloudSurge 24s ease-in-out infinite;
      }
      .nexus-map-gap-lock-fog {
        position: absolute;
        inset: -10px -8% -10px -8%;
        background: linear-gradient(180deg, rgba(190, 222, 248, 0.14) 0%, rgba(190, 222, 248, 0.3) 50%, rgba(190, 222, 248, 0.16) 100%);
        opacity: 0.6;
        filter: blur(1.4px);
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%);
      }
      .nexus-map-gap-label {
        display: none;
      }
      .nexus-map-gap-label small {
        display: none;
      }
      .nexus-map-future-fog {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 70px;
        pointer-events: none;
        background:
          radial-gradient(82% 70% at 50% 0%, rgba(240,248,255,0.2), rgba(240,248,255,0) 72%),
          linear-gradient(180deg, rgba(231,245,255,0.12) 0%, rgba(231,245,255,0.04) 42%, rgba(231,245,255,0) 100%);
        filter: blur(0.45px);
        z-index: 18;
        opacity: 0.45;
      }
      .nexus-map-cloud-layer {
        position: absolute;
        left: -10%;
        width: 120%;
        pointer-events: none;
        z-index: 12;
        opacity: 0.14;
        background-image: var(--nexus-cloud-asset, none);
        background-repeat: repeat-x;
        background-size: 300px auto;
        background-position: 0 50%;
        filter: blur(1.15px);
      }
      .nexus-map-cloud-layer.near {
        opacity: 0.13;
        filter: blur(1.65px);
        animation: nexusCloudFloatNear 48s ease-in-out infinite;
      }
      .nexus-map-cloud-layer.far {
        opacity: 0.1;
        filter: blur(1.05px);
        animation: nexusCloudFloatFar 66s linear infinite;
      }
      .nexus-map-seam-cloud {
        position: absolute;
        left: 0;
        width: 100%;
        height: 96px;
        pointer-events: none;
        z-index: 14;
        background:
          radial-gradient(130% 85% at 50% 50%, rgba(247,252,255,0.22) 0%, rgba(247,252,255,0.12) 24%, rgba(247,252,255,0.05) 42%, rgba(247,252,255,0) 72%);
        filter: blur(1.4px);
        opacity: 0.24;
        animation: nexusSeamCloudDrift 42s ease-in-out infinite;
      }
      .nexus-map-bottom-cloud-bank {
        position: absolute;
        left: -14%;
        width: 128%;
        height: 260px;
        bottom: -38px;
        pointer-events: none;
        z-index: 15;
        opacity: 0.24;
        background-image: var(--nexus-cloud-asset, none);
        background-repeat: repeat-x;
        background-size: 360px auto;
        background-position: 0 65%;
        filter: blur(2.3px);
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 24%, #000 56%, #000 100%);
        mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 24%, #000 56%, #000 100%);
        animation: nexusCloudFloatNear 52s ease-in-out infinite;
      }
      .nexus-map-cinematic-vignette {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 19;
        background:
          radial-gradient(120% 46% at 50% -14%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 68%),
          radial-gradient(130% 80% at 50% 105%, rgba(14,30,62,0.32) 0%, rgba(14,30,62,0) 68%),
          linear-gradient(90deg, rgba(16,38,72,0.22) 0%, rgba(16,38,72,0) 14%, rgba(16,38,72,0) 86%, rgba(16,38,72,0.22) 100%);
      }
      .nexus-map-world-intro {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        min-width: 210px;
        max-width: min(86vw, 340px);
        padding: 8px 16px 10px;
        border-radius: 16px;
        border: 2px solid rgba(186, 224, 255, 0.78);
        background: linear-gradient(180deg, rgba(34, 84, 162, 0.9) 0%, rgba(20, 55, 115, 0.95) 100%);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.26), 0 8px 18px rgba(0,0,0,0.4);
        text-align: center;
        pointer-events: none;
        z-index: 22;
      }
      .nexus-map-world-intro-name {
        color: #ffe276;
        font-family: 'Lilita One', cursive;
        font-size: 28px;
        letter-spacing: 0.04em;
        line-height: 1;
        text-transform: uppercase;
        text-shadow: 0 2px 0 #854b00, 0 4px 10px rgba(0,0,0,0.45);
      }
      .nexus-map-world-intro-sub {
        margin-top: 4px;
        color: #e7f5ff;
        font-family: 'Open Sans', sans-serif;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        text-shadow: 0 1px 0 rgba(0,0,0,0.58);
      }
      .nexus-map-future-teaser {
        position: absolute;
        left: 0;
        top: -24px;
        width: 100%;
        height: ${WORLD_TO_WORLD_GAP + 70}px;
        pointer-events: none;
        z-index: 7;
        opacity: 0.3;
        filter: saturate(0.62) brightness(0.9);
        -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 55%, transparent 100%);
        mask-image: linear-gradient(180deg, #000 0%, #000 55%, transparent 100%);
      }
      .nexus-map-future-teaser img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center bottom;
        display: block;
      }
      .nexus-map-world-reveal {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 30;
        opacity: 1;
      }
      .nexus-map-world-reveal.play {
        animation: nexusWorldUnlockReveal ${WORLD_UNLOCK_REVEAL_MS}ms ease-out forwards;
      }
      .nexus-map-world-reveal-layer {
        position: absolute;
        inset: -2% -8%;
        background-image:
          var(--nexus-cloud-asset, none),
          radial-gradient(70% 55% at 50% 34%, rgba(255,255,255,0.7), rgba(255,255,255,0.15) 45%, rgba(255,255,255,0) 78%);
        background-repeat: repeat-x, no-repeat;
        background-size: 260px auto, 100% 100%;
        background-position: 0 36%, center;
        filter: blur(1.9px);
      }
      .nexus-map-world-reveal-layer.back {
        opacity: 0.78;
        animation: nexusCloudFloatFar 16s linear infinite;
      }
      .nexus-map-world-reveal-layer.front {
        opacity: 0.94;
        animation: nexusCloudFloatNear 12s ease-in-out infinite;
      }
      @keyframes nexusNodePulse {
        0%,100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.08); }
      }
      @keyframes nexusGapCloudDrift {
        0% { transform: translateY(-6px); }
        50% { transform: translateY(8px); }
        100% { transform: translateY(-6px); }
      }
      @keyframes nexusCloudFloatNear {
        0% { transform: translate3d(-4%, 0, 0); }
        50% { transform: translate3d(3%, -8px, 0); }
        100% { transform: translate3d(-4%, 0, 0); }
      }
      @keyframes nexusCloudFloatFar {
        0% { transform: translate3d(4%, 0, 0); }
        50% { transform: translate3d(-5%, 10px, 0); }
        100% { transform: translate3d(4%, 0, 0); }
      }
      @keyframes nexusSeamCloudDrift {
        0% { transform: translate3d(-2%, 0, 0); }
        50% { transform: translate3d(2%, 4px, 0); }
        100% { transform: translate3d(-2%, 0, 0); }
      }
      @keyframes nexusLockedCloudSurge {
        0% { transform: translate3d(-2%, 0, 0) scale(1); }
        50% { transform: translate3d(2.5%, -3px, 0) scale(1.03); }
        100% { transform: translate3d(-2%, 0, 0) scale(1); }
      }
      @keyframes nexusWorldUnlockReveal {
        0% { opacity: 1; }
        65% { opacity: 0.82; }
        100% { opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  function worldStartIndex(order) {
    return NexusCampaign.WORLDS.slice(0, order).reduce((sum, world) => sum + world.levelsPerWorld, 0);
  }

  function resolveAssetKey(world) {
    return ['world1', 'world2', 'world3'][world.order % 3];
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function distanceSq(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  function isInsideExclusion(point, zones) {
    for (const zone of zones) {
      const r = Math.max(0, (zone.r || 0) + EXCLUSION_PADDING);
      if (distanceSq(point, zone) <= r * r) return true;
    }
    return false;
  }

  function catmullPoint(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return {
      x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    };
  }

  function sampleCatmull(points, perSegment) {
    if (!Array.isArray(points) || points.length < 2) return Array.isArray(points) ? points.slice() : [];
    const out = [];
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || points[i + 1];
      for (let s = 0; s < perSegment; s += 1) {
        out.push(catmullPoint(p0, p1, p2, p3, s / perSegment));
      }
    }
    out.push(points[points.length - 1]);
    return out;
  }

  function buildArcLengths(points) {
    const arc = new Array(points.length).fill(0);
    for (let i = 1; i < points.length; i += 1) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      arc[i] = arc[i - 1] + Math.hypot(dx, dy);
    }
    return arc;
  }

  function estimatePathLength(pathData) {
    if (!pathData?.controlPoints || pathData.controlPoints.length < 2) return 0;
    if (pathData.__nexusPathLen) return pathData.__nexusPathLen;
    const sampled = sampleCatmull(pathData.controlPoints, 14);
    const arc = buildArcLengths(sampled);
    pathData.__nexusPathLen = arc[arc.length - 1] || 0;
    return pathData.__nexusPathLen;
  }

  function pointAtDistance(points, arcLengths, dist) {
    if (!points.length) return { x: 0, y: 0 };
    if (points.length === 1) return points[0];
    if (dist <= 0) return points[0];
    const total = arcLengths[arcLengths.length - 1];
    if (dist >= total) return points[points.length - 1];

    let low = 0;
    let high = arcLengths.length - 1;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (arcLengths[mid] < dist) low = mid + 1;
      else high = mid;
    }

    const idx = clamp(low, 1, points.length - 1);
    const d0 = arcLengths[idx - 1];
    const d1 = arcLengths[idx];
    const ratio = d1 <= d0 ? 0 : (dist - d0) / (d1 - d0);
    return {
      x: points[idx - 1].x + (points[idx].x - points[idx - 1].x) * ratio,
      y: points[idx - 1].y + (points[idx].y - points[idx - 1].y) * ratio,
    };
  }

  function resampleFallback(levelNodes, targetCount) {
    if (!Array.isArray(levelNodes) || !levelNodes.length || targetCount <= 0) return [];
    if (levelNodes.length === targetCount) return levelNodes.map((n) => ({ x: n.x, y: n.y }));
    const out = [];
    for (let i = 0; i < targetCount; i += 1) {
      const ratio = targetCount === 1 ? 0.5 : i / (targetCount - 1);
      const idx = clamp(Math.round(ratio * (levelNodes.length - 1)), 0, levelNodes.length - 1);
      out.push({ x: levelNodes[idx].x, y: levelNodes[idx].y });
    }
    return out;
  }

  function placeNodes(path, exception, targetCount) {
    const zones = [
      ...((path && path.exclusionZones) || []),
      ...((exception && exception.exclusionZones) || []),
    ];
    const controlPoints = (path && path.controlPoints) || [];
    const width = path?.metadata?.imageWidth || 500;
    const height = path?.metadata?.imageHeight || 700;

    if (controlPoints.length < 2) {
      return resampleFallback(path?.levelNodes || [], targetCount);
    }

    const sampled = sampleCatmull(controlPoints, SAMPLES_PER_SEGMENT);
    const arc = buildArcLengths(sampled);
    const total = arc[arc.length - 1] || 0;
    if (!total) return resampleFallback(path?.levelNodes || [], targetCount);

    const safePad = clamp(Math.round(height * 0.16), 80, SEGMENT_EDGE_PADDING);

    const desiredGap = targetCount > 1 ? (total / (targetCount - 1)) : total;
    const minGap = Math.max(MIN_NODE_SPACING, desiredGap * 0.68);
    const placed = [];

    for (let i = 0; i < targetCount; i += 1) {
      const ideal = targetCount === 1 ? total / 2 : desiredGap * i;
      const prev = placed[placed.length - 1];
      const minDistance = prev ? prev.distance + minGap : 0;
      const maxDistance = total - (targetCount - i - 1) * minGap;
      const base = clamp(ideal, minDistance, Math.max(minDistance, maxDistance));
      const step = Math.max(desiredGap * 0.08, 6);

      let found = null;
      for (let probe = 0; probe < 120; probe += 1) {
        const offset = probe === 0 ? 0 : Math.ceil(probe / 2) * (probe % 2 === 0 ? 1 : -1);
        const d = clamp(base + offset * step, minDistance, Math.max(minDistance, maxDistance));
        const point = pointAtDistance(sampled, arc, d);
        const inside = point.x >= 0 && point.y >= safePad && point.x <= width && point.y <= (height - safePad);
        if (!inside) continue;
        if (isInsideExclusion(point, zones)) continue;
        const tooClose = placed.some((n) => distanceSq(point, n.point) < Math.max(MIN_NODE_COLLISION, minGap * 0.9) ** 2);
        if (tooClose) continue;
        found = { point, distance: d };
        break;
      }

      if (!found && prev) {
        for (let d = minDistance; d <= Math.max(minDistance, maxDistance); d += Math.max(6, desiredGap * 0.05)) {
          const point = pointAtDistance(sampled, arc, d);
          const inside = point.x >= 0 && point.y >= safePad && point.x <= width && point.y <= (height - safePad);
          if (!inside || isInsideExclusion(point, zones)) continue;
          const tooClose = placed.some((n) => distanceSq(point, n.point) < MIN_NODE_COLLISION ** 2);
          if (tooClose) continue;
          found = { point, distance: d };
          break;
        }
      }

      if (found) placed.push(found);
    }

    let points = placed.map((n) => n.point);
    if (points.length < targetCount) {
      const fallback = resampleFallback(path?.levelNodes || [], targetCount);
      for (const point of fallback) {
        if (points.length >= targetCount) break;
        if (point.y < safePad || point.y > (height - safePad)) continue;
        if (isInsideExclusion(point, zones)) continue;
        const tooClose = points.some((p) => distanceSq(point, p) < MIN_NODE_COLLISION * MIN_NODE_COLLISION);
        if (tooClose) continue;
        points.push(point);
      }
    }

    if (points.length < targetCount) {
      const relaxedGap = Math.max(32, Math.floor(minGap * 0.58));
      const stride = Math.max(1, Math.floor(sampled.length / Math.max(80, targetCount * 22)));
      for (let i = 0; i < sampled.length && points.length < targetCount; i += stride) {
        const point = sampled[i];
        const inside = point.x >= 0 && point.y >= safePad && point.x <= width && point.y <= (height - safePad);
        if (!inside || isInsideExclusion(point, zones)) continue;
        const tooClose = points.some((p) => distanceSq(point, p) < relaxedGap * relaxedGap);
        if (tooClose) continue;
        points.push(point);
      }
    }

    if (points.length > 1) {
      const nearestPathDistance = (point) => {
        let bestIdx = 0;
        let bestDist = Number.POSITIVE_INFINITY;
        for (let i = 0; i < sampled.length; i += 1) {
          const d = distanceSq(point, sampled[i]);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        return arc[bestIdx] || 0;
      };
      points.sort((a, b) => nearestPathDistance(a) - nearestPathDistance(b));
    }

    if (points.length > targetCount) points = points.slice(0, targetCount);
    return points;
  }

  function buildSegmentPlan(levelsPerWorld) {
    const total = Math.max(3, levelsPerWorld);
    let startCount = Math.min(clamp(Math.round(total * 0.06), 4, 6), Math.max(1, Math.floor(total / 4)));
    let endCount = Math.min(clamp(Math.round(total * 0.06), 4, 6), Math.max(1, Math.floor(total / 4)));
    let midTotal = total - startCount - endCount;
    if (midTotal < 1) {
      const needed = 1 - midTotal;
      if (startCount >= endCount) startCount = Math.max(1, startCount - needed);
      else endCount = Math.max(1, endCount - needed);
      midTotal = total - startCount - endCount;
    }

    const targetMidLevels = 6;
    const midCount = Math.max(1, Math.ceil(midTotal / targetMidLevels));
    const base = Math.floor(midTotal / midCount);
    let rem = midTotal % midCount;

    const plan = [{ kind: 'start', count: startCount, variantIndex: 0 }];
    for (let i = 0; i < midCount; i += 1) {
      plan.push({ kind: 'mid', count: base + (rem > 0 ? 1 : 0), variantIndex: i });
      if (rem > 0) rem -= 1;
    }
    plan.push({ kind: 'end', count: endCount, variantIndex: 0 });
    return plan;
  }

  function rebalanceSegmentCounts(plans, templates, totalLevels) {
    const minByKind = { start: 5, mid: 4, end: 6 };
    const maxByKind = { start: 12, mid: 9, end: 14 };
    const lengths = plans.map((plan) => Math.max(120, estimatePathLength(templates[plan.kind][0].path)));
    const totalLength = lengths.reduce((sum, len) => sum + len, 0) || 1;
    const rawCounts = lengths.map((len) => (len / totalLength) * totalLevels);
    const counts = rawCounts.map((raw, i) => {
      const kind = plans[i].kind;
      return clamp(Math.floor(raw), minByKind[kind], maxByKind[kind]);
    });

    let sum = counts.reduce((a, b) => a + b, 0);
    if (sum < totalLevels) {
      const order = rawCounts
        .map((raw, i) => ({ i, frac: raw - Math.floor(raw) }))
        .sort((a, b) => b.frac - a.frac);
      let idx = 0;
      while (sum < totalLevels && order.length) {
        const pick = order[idx % order.length].i;
        const kind = plans[pick].kind;
        if (counts[pick] < maxByKind[kind]) {
          counts[pick] += 1;
          sum += 1;
        }
        idx += 1;
        if (idx > order.length * 200) break;
      }
    } else if (sum > totalLevels) {
      const order = rawCounts
        .map((raw, i) => ({ i, frac: raw - Math.floor(raw) }))
        .sort((a, b) => a.frac - b.frac);
      let idx = 0;
      while (sum > totalLevels && order.length) {
        const pick = order[idx % order.length].i;
        const kind = plans[pick].kind;
        if (counts[pick] > minByKind[kind]) {
          counts[pick] -= 1;
          sum -= 1;
        }
        idx += 1;
        if (idx > order.length * 200) break;
      }
    }

    const finalCounts = counts.slice();
    sum = finalCounts.reduce((a, b) => a + b, 0);
    let safety = 0;
    while (sum !== totalLevels && safety < 5000) {
      const direction = sum < totalLevels ? 1 : -1;
      for (let i = 0; i < finalCounts.length && sum !== totalLevels; i += 1) {
        const kind = plans[i].kind;
        const next = finalCounts[i] + direction;
        if (next < minByKind[kind] || next > maxByKind[kind]) continue;
        finalCounts[i] = next;
        sum += direction;
      }
      safety += 1;
      if (safety > 100 && (sum < 0 || sum > totalLevels * 2)) break;
    }

    return plans.map((plan, i) => ({ ...plan, count: finalCounts[i] }));
  }

  function classifyNode(world, worldLevel, preview) {
    if (worldLevel === 1) return 'portal';
    if (preview.isWorldBoss) return 'boss';
    if (preview.cardUnlockId || preview.pacingBeat === 'reward' || preview.pacingBeat === 'power_fantasy') return 'reward';
    if (preview.isMiniBoss || preview.pacingBeat === 'challenge' || preview.pacingBeat === 'chaos') return 'elite';
    return 'normal';
  }

  async function fetchJson(url) {
    if (jsonCache[url]) return jsonCache[url];
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to load ${url} (${response.status})`);
    const json = await response.json();
    jsonCache[url] = json;
    return json;
  }

  async function loadTemplates(assetKey) {
    if (templateCache[assetKey]) return templateCache[assetKey];

    const def = SEGMENT_FILES[assetKey];
    const templatePromise = (async () => {
      const kinds = ['start', 'mid', 'end'];
      const output = {};
      await Promise.all(kinds.map(async (kind) => {
        const variant = def[kind];
        const base = `images/Worlds/${assetKey}/${kind}`;
        const [path, exception] = await Promise.all([
          fetchJson(`${base}/${variant.path}`),
          fetchJson(`${base}/${variant.exception}`),
        ]);
        output[kind] = [{
          kind,
          imageSrc: `${base}/${variant.image}`,
          imageFallbackSrc: `./images/Worlds/${assetKey}/${kind}/${variant.image}`,
          path,
          exception,
          imageWidth: path?.metadata?.imageWidth || 500,
          imageHeight: path?.metadata?.imageHeight || 700,
        }];
      }));
      return output;
    })();

    templateCache[assetKey] = templatePromise;
    return templatePromise;
  }

  function preloadSegmentImage(src, fallbackSrc) {
    return new Promise((resolve) => {
      const primary = new Image();
      primary.onload = () => resolve(src);
      primary.onerror = () => {
        if (!fallbackSrc || fallbackSrc === src) {
          resolve(null);
          return;
        }
        const fallback = new Image();
        fallback.onload = () => resolve(fallbackSrc);
        fallback.onerror = () => resolve(null);
        fallback.src = fallbackSrc;
      };
      primary.src = src;
    });
  }

  async function resolveCloudTextures() {
    if (cloudTexturePoolPromise) return cloudTexturePoolPromise;
    cloudTexturePoolPromise = (async () => {
      const attempts = await Promise.all(
        CLOUD_TEXTURE_CANDIDATES.map((src) => preloadSegmentImage(src, null)),
      );
      const unique = [...new Set(attempts.filter(Boolean))];
      return unique.length ? unique : [CLOUD_TEXTURE_SRC];
    })();
    return cloudTexturePoolPromise;
  }

  function pickCloudTexture(pool, index, salt = 0) {
    if (!Array.isArray(pool) || !pool.length) return CLOUD_TEXTURE_SRC;
    const seed = ((index + 1) * 131 + (salt + 7) * 53 + 17) % 997;
    return pool[seed % pool.length];
  }

  function pickNamedCloud(pool, name) {
    if (!Array.isArray(pool) || !pool.length) return null;
    const lowerName = String(name || '').toLowerCase();
    return pool.find((src) => String(src).toLowerCase().includes(lowerName)) || null;
  }

  function pickCloudTextureByRole(pool, role, index = 0) {
    if (!Array.isArray(pool) || !pool.length) return CLOUD_TEXTURE_SRC;
    const common = pickNamedCloud(pool, 'cloud1') || pool[0] || CLOUD_TEXTURE_SRC;
    const accentA = pickNamedCloud(pool, 'cloud2') || common;
    const accentB = pickNamedCloud(pool, 'cloud3') || accentA;

    if (role === 'locked-heavy' || role === 'locked-soft' || role === 'reveal') {
      return index % 2 === 0 ? accentA : accentB;
    }
    if (role === 'accent') return index % 2 === 0 ? accentA : common;
    return common;
  }

  function buildWorldLayout(world, cur, campaignState, templates, stageWidth) {
    const worldStart = worldStartIndex(world.order);
    const plans = rebalanceSegmentCounts(buildSegmentPlan(world.levelsPerWorld), templates, world.levelsPerWorld);

    const segments = [];
    const nodes = [];

    let offsetY = 0;
    let levelCursor = 1;

    for (let i = 0; i < plans.length; i += 1) {
      const plan = plans[i];
      const template = templates[plan.kind][0];
      const segmentId = `${plan.kind}-${i}`;
      const points = placeNodes(template.path, template.exception, plan.count);
      const worldLevelStart = levelCursor;
      const scale = stageWidth / Math.max(1, template.imageWidth);
      const renderHeight = template.imageHeight * scale;

      segments.push({
        id: segmentId,
        kind: plan.kind,
        offsetY,
        height: renderHeight,
        scale,
        imageSrc: template.imageSrc,
        imageFallbackSrc: template.imageFallbackSrc,
        imageWidth: template.imageWidth,
        imageHeight: template.imageHeight,
      });

      for (let n = 0; n < points.length; n += 1) {
        const worldLevel = worldLevelStart + n;
        const globalIndex = worldStart + worldLevel;
        const preview = NexusCampaign.generateLevel(globalIndex, campaignState);

        nodes.push({
          id: `${segmentId}-${worldLevel}`,
          segmentId,
          worldLevel,
          globalIndex,
          x: points[n].x,
          y: points[n].y,
          localY: points[n].y * scale,
          absY: offsetY + points[n].y * scale,
          preview,
          type: classifyNode(world, worldLevel, preview),
          locked: globalIndex > cur,
          current: globalIndex === cur,
          completed: globalIndex < cur,
        });
      }

      levelCursor += plan.count;
      offsetY += renderHeight;
      if (i < plans.length - 1) offsetY += WORLD_INTERNAL_GAP - SEGMENT_BLEND_OVERLAP;
    }

    const contentHeight = offsetY;
    const segmentById = {};
    segments.forEach((segment) => {
      segment.offsetY = contentHeight - segment.offsetY - segment.height + WORLD_TO_WORLD_GAP;
      segmentById[segment.id] = segment;
    });
    nodes.forEach((node) => {
      const segment = segmentById[node.segmentId];
      node.absY = segment.offsetY + node.localY;
    });

    return {
      segments,
      nodes,
      totalHeight: contentHeight + WORLD_TO_WORLD_GAP,
      gapTop: 0,
    };
  }

  function createNodeEl(node, segment, cur) {
    const nodeEl = document.createElement(node.locked ? 'div' : 'button');
    nodeEl.className = `nexus-map-node ${node.type} ${node.locked ? 'locked' : ''} ${node.completed ? 'completed' : ''} ${node.current ? 'current' : ''}`;
    nodeEl.style.left = `${(node.x / segment.imageWidth) * 100}%`;
    nodeEl.style.top = `${(node.y / segment.imageHeight) * 100}%`;

    const levelLabel = document.createElement('span');
    levelLabel.className = 'nexus-map-node-level';
    levelLabel.textContent = String(node.worldLevel);
    nodeEl.appendChild(levelLabel);

    const stars = document.createElement('span');
    stars.className = 'nexus-map-node-stars';
    stars.textContent = node.completed ? '\u2605\u2605\u2605' : (node.current ? '\u2605\u2605\u2605' : '');
    nodeEl.appendChild(stars);

    if (!node.locked) {
      nodeEl.onclick = () => showBattleIntro(node.globalIndex);
    }

    return nodeEl;
  }

  function addAmbientCloudLayers(stage, totalHeight, cloudTextures) {
    const stride = 620;
    const startY = 150;
    for (let y = startY, i = 0; y < totalHeight - 180; y += stride, i += 1) {
      const far = document.createElement('div');
      far.className = 'nexus-map-cloud-layer far';
      far.style.top = `${y}px`;
      far.style.height = '165px';
      far.dataset.cloudRole = 'common';
      far.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'common', i)}")`);
      far.style.backgroundPosition = `${(i * 47) % 180}px 50%, center, center, center`;
      stage.appendChild(far);

      if (i % 3 !== 2) {
        const near = document.createElement('div');
        near.className = 'nexus-map-cloud-layer near';
        near.style.top = `${y + 280}px`;
        near.style.height = '178px';
        near.style.opacity = i % 2 === 0 ? '0.15' : '0.12';
        near.dataset.cloudRole = 'common';
        near.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'common', i + 1)}")`);
        near.style.backgroundPosition = `${(90 + i * 31) % 220}px 50%, center, center, center`;
        stage.appendChild(near);
      }
    }
  }

  function addSeamClouds(stage, segments, cloudTextures) {
    const sorted = segments.slice().sort((a, b) => a.offsetY - b.offsetY);
    for (let i = 0; i < sorted.length - 1; i += 1) {
      const seamY = sorted[i].offsetY + sorted[i].height - 16;
      const seam = document.createElement('div');
      seam.className = 'nexus-map-seam-cloud';
      seam.style.top = `${Math.round(seamY - 38)}px`;
      seam.dataset.cloudRole = 'common';
      seam.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'common', i + 2)}")`);
      seam.style.backgroundPosition = `${(40 + i * 29) % 170}px 50%, center, center`;
      stage.appendChild(seam);
    }
  }

  function addFutureWorldTeaser(stage, nextWorld) {
    if (!nextWorld) return null;
    const assetKey = resolveAssetKey(nextWorld);
    const startDef = SEGMENT_FILES[assetKey]?.start;
    if (!startDef) return null;
    const teaser = document.createElement('div');
    teaser.className = 'nexus-map-future-teaser';

    const img = document.createElement('img');
    img.src = `images/Worlds/${assetKey}/start/${startDef.image}`;
    img.loading = 'eager';
    img.decoding = 'async';
    img.alt = `${nextWorld.name} locked teaser`;
    img.onerror = () => { img.style.display = 'none'; };
    teaser.appendChild(img);

    stage.appendChild(teaser);
    return teaser;
  }

  function addGapCloudCover(gap, cloudTextures, locked, seed = 0) {
    const base = document.createElement('div');
    base.className = `nexus-map-gap-clouds ${locked ? 'locked' : ''}`;
    base.dataset.cloudRole = locked ? 'locked-soft' : 'common';
    base.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, base.dataset.cloudRole, seed)}")`);
    base.style.backgroundPosition = `${(seed * 43) % 220}px 50%, center, center, center`;
    gap.appendChild(base);

    if (!locked) {
      const accent = document.createElement('div');
      accent.className = 'nexus-map-gap-clouds accent';
      accent.dataset.cloudRole = 'accent';
      accent.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'accent', seed + 1)}")`);
      accent.style.backgroundPosition = `${(70 + seed * 31) % 210}px 48%, center, center, center`;
      gap.appendChild(accent);
      return;
    }

    const heavy = document.createElement('div');
    heavy.className = 'nexus-map-gap-clouds locked heavy';
    heavy.dataset.cloudRole = 'locked-heavy';
    heavy.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'locked-heavy', seed + 1)}")`);
    heavy.style.backgroundPosition = `${(90 + seed * 29) % 240}px 52%, center, center, center`;
    gap.appendChild(heavy);

    const fog = document.createElement('div');
    fog.className = 'nexus-map-gap-lock-fog';
    gap.appendChild(fog);
  }

  function playWorldUnlockReveal(stage, cloudTextures) {
    const overlay = document.createElement('div');
    overlay.className = 'nexus-map-world-reveal';

    const back = document.createElement('div');
    back.className = 'nexus-map-world-reveal-layer back';
    back.dataset.cloudRole = 'reveal';
    back.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'reveal', 1)}")`);
    overlay.appendChild(back);

    const front = document.createElement('div');
    front.className = 'nexus-map-world-reveal-layer front';
    front.dataset.cloudRole = 'reveal';
    front.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'reveal', 2)}")`);
    overlay.appendChild(front);

    stage.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('play'));
    setTimeout(() => overlay.remove(), WORLD_UNLOCK_REVEAL_MS + 120);
  }

  function addBottomCloudBank(stage, totalHeight, cloudTextures) {
    const bottomCloud = document.createElement('div');
    bottomCloud.className = 'nexus-map-bottom-cloud-bank';
    bottomCloud.style.bottom = `${Math.max(-42, Math.round(totalHeight * 0.01) - 46)}px`;
    bottomCloud.dataset.cloudRole = 'common';
    bottomCloud.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(cloudTextures, 'common', 0)}")`);
    stage.appendChild(bottomCloud);
  }

  function addWorldIntro(stage, layout, world, currentLevelInWorld, worldStart) {
    const startSegment = layout.segments.find((s) => s.kind === 'start') || layout.segments[layout.segments.length - 1];
    if (!startSegment) return;
    const intro = document.createElement('div');
    intro.className = 'nexus-map-world-intro';
    const introTop = Math.round(startSegment.offsetY + startSegment.height - 188);
    intro.style.top = `${Math.max(24, introTop)}px`;
    intro.innerHTML = `
      <div class="nexus-map-world-intro-name">${world.name}</div>
      <div class="nexus-map-world-intro-sub">Level ${currentLevelInWorld} - Campaign ${worldStart + currentLevelInWorld} / ${NexusCampaign.TOTAL_LEVELS}</div>
    `;
    stage.appendChild(intro);
  }

  async function render(mapContainer, state) {
    ensureStyles();
    const myToken = ++renderToken;

    const cur = Math.max(1, state.currentLevel || 1);
    const campaignState = state.campaignState || { recentFamilies: [], unlockSchedule: [] };
    const { world } = NexusCampaign.resolveWorld(cur);
    const nextWorld = NexusCampaign.WORLDS[world.order + 1] || null;

    if (state.onWorldChange) state.onWorldChange(world);

    const oldBar = document.getElementById('nexus-world-bar');
    if (oldBar) oldBar.remove();

    mapContainer.className = 'home-map-scroll flex-1 overflow-y-auto relative w-full nexus-map-viewport';
    mapContainer.style.scrollBehavior = 'smooth';
    mapContainer.style.setProperty('--nexus-sky-bg', `url("${SKY_BACKGROUND_SRC}")`);
    mapContainer.innerHTML = '<div class="nexus-map-loading">Forging World Path...</div>';

    let templates;
    try {
      templates = await loadTemplates(resolveAssetKey(world));
    } catch (error) {
      if (myToken !== renderToken) return;
      mapContainer.innerHTML = `<div class="nexus-map-loading">Failed to load world assets.</div>`;
      return;
    }

    if (myToken !== renderToken) return;

    const stageWidth = clamp(Math.round(Math.min(mapContainer.clientWidth * 1.02, 452)), 320, 452);
    const layout = buildWorldLayout(world, cur, campaignState, templates, stageWidth);
    const worldStart = worldStartIndex(world.order);
    const currentWorldLevel = clamp(cur - worldStart, 1, world.levelsPerWorld);
    const worldEndLevel = worldStart + world.levelsPerWorld;
    const hasLockedNextWorld = Boolean(nextWorld && cur <= worldEndLevel);
    const shouldPlayUnlockReveal = world.order > 0 && currentWorldLevel === 1;

    const preloadCache = {};
    await Promise.all(layout.segments.map(async (segment) => {
      const key = `${segment.imageSrc}|${segment.imageFallbackSrc || ''}`;
      if (!preloadCache[key]) {
        preloadCache[key] = preloadSegmentImage(segment.imageSrc, segment.imageFallbackSrc);
      }
      segment.resolvedImageSrc = await preloadCache[key];
    }));
    const cloudTextures = [CLOUD_TEXTURE_SRC];

    const stage = document.createElement('div');
    stage.className = 'nexus-map-stage';
    stage.style.width = `${stageWidth}px`;
    stage.style.height = `${layout.totalHeight}px`;
    stage.style.setProperty('--world-color-a', world.palette[0]);
    stage.style.setProperty('--world-color-b', world.palette[1]);
    stage.style.setProperty('--nexus-cloud-asset', `url("${cloudTextures[0] || CLOUD_TEXTURE_SRC}")`);

    for (let i = 0; i < layout.segments.length; i += 1) {
      const segment = layout.segments[i];
      const section = document.createElement('section');
      section.className = `nexus-map-segment ${segment.kind}`;
      section.style.top = `${Math.floor(segment.offsetY)}px`;
      section.style.height = `${Math.ceil(segment.height) + 2}px`;

      const img = document.createElement('img');
      img.src = segment.resolvedImageSrc || segment.imageSrc;
      img.loading = 'eager';
      img.decoding = 'sync';
      img.fetchPriority = i <= 2 ? 'high' : 'auto';
      img.alt = `${world.name} ${segment.kind} segment`;
      img.onerror = () => {
        if (!img.dataset.retryDone) {
          img.dataset.retryDone = '1';
          img.src = segment.imageFallbackSrc || segment.imageSrc.replace(/^\/+/, '');
          return;
        }
        img.style.display = 'none';
      };
      section.appendChild(img);

      layout.nodes
        .filter((node) => node.segmentId === segment.id)
        .forEach((node) => section.appendChild(createNodeEl(node, segment, cur)));

      stage.appendChild(section);
    }

    addAmbientCloudLayers(stage, layout.totalHeight, cloudTextures);
    addSeamClouds(stage, layout.segments, cloudTextures);
    if (hasLockedNextWorld) addFutureWorldTeaser(stage, nextWorld);

    // Upgrade cloud texture variety asynchronously so map render isn't blocked.
    resolveCloudTextures().then((resolvedClouds) => {
      if (myToken !== renderToken) return;
      const pool = Array.isArray(resolvedClouds) && resolvedClouds.length ? resolvedClouds : [CLOUD_TEXTURE_SRC];
      const cloudEls = stage.querySelectorAll('[data-cloud-role]');
      cloudEls.forEach((el, idx) => {
        const role = el.dataset.cloudRole || 'common';
        el.style.setProperty('--nexus-cloud-asset', `url("${pickCloudTextureByRole(pool, role, idx)}")`);
      });
    }).catch(() => {});

    const gap = document.createElement('div');
    gap.className = 'nexus-map-gap';
    gap.style.top = `${layout.gapTop}px`;
    addGapCloudCover(gap, cloudTextures, hasLockedNextWorld, world.order + 1);
    stage.appendChild(gap);

    const fog = document.createElement('div');
    fog.className = 'nexus-map-future-fog';
    stage.appendChild(fog);

    addBottomCloudBank(stage, layout.totalHeight, cloudTextures);

    const vignette = document.createElement('div');
    vignette.className = 'nexus-map-cinematic-vignette';
    stage.appendChild(vignette);

    mapContainer.innerHTML = '';
    mapContainer.appendChild(stage);
    if (shouldPlayUnlockReveal) playWorldUnlockReveal(stage, cloudTextures);

    requestAnimationFrame(() => {
      const currentNode =
        layout.nodes.find((node) => node.current)
        || layout.nodes.find((node) => !node.locked)
        || layout.nodes[0];
      if (!currentNode) return;
      const targetTop = Math.max(0, currentNode.absY - mapContainer.clientHeight * 0.66);
      mapContainer.scrollTop = targetTop;
    });
  }

  return { render };
})();
