import type { PacingBeat, WorldDefinition } from '@/types/level';
import { getUnlockForLevel } from '@/campaign/systems/card-unlock-scheduler';
import { getPacingBeat, isRewardLevel } from '@/campaign/systems/pacing';

type SegmentKind = 'start' | 'mid' | 'end';
type AssetWorldKey = 'world1' | 'world2' | 'world3';

type CampaignNodeType = 'normal' | 'boss' | 'reward' | 'elite' | 'portal';

interface MapPoint {
  x: number;
  y: number;
}

interface ExclusionZone {
  x: number;
  y: number;
  r: number;
}

interface PathPayload {
  metadata: {
    imageWidth: number;
    imageHeight: number;
    targetDensity?: number;
    totalValidNodes?: number;
  };
  controlPoints: MapPoint[];
  exclusionZones?: ExclusionZone[];
  levelNodes?: Array<{
    id: number;
    x: number;
    y: number;
    type: string;
    connections: number[];
  }>;
}

interface ExceptionPayload {
  exclusionZones?: ExclusionZone[];
}

interface SegmentVariant {
  image: string;
  path: string;
  exception: string;
}

interface SegmentTemplate {
  kind: SegmentKind;
  imageSrc: string;
  path: PathPayload;
  exception: ExceptionPayload;
  imageWidth: number;
  imageHeight: number;
}

interface SegmentPlan {
  kind: SegmentKind;
  levelCount: number;
  variantIndex: number;
}

interface LayoutInput {
  world: WorldDefinition;
  worldStartGlobal: number;
  campaignCurrentGlobalLevel: number;
  starsByLevel: Record<string, number>;
  isLevelUnlocked: (globalIndex: number) => boolean;
  templates: Record<SegmentKind, SegmentTemplate[]>;
}

export interface CampaignWorldSegmentLayout {
  id: string;
  kind: SegmentKind;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  height: number;
  offsetY: number;
  worldLevelStart: number;
  worldLevelEnd: number;
}

export interface CampaignWorldNodeLayout {
  id: string;
  segmentId: string;
  worldLevel: number;
  globalIndex: number;
  levelId: string;
  type: CampaignNodeType;
  x: number;
  y: number;
  absoluteY: number;
  cardUnlockId: string | null;
  pacingBeat: PacingBeat;
  stars: number;
  locked: boolean;
  current: boolean;
}

export interface CampaignWorldLayout {
  segments: CampaignWorldSegmentLayout[];
  nodes: CampaignWorldNodeLayout[];
  totalHeight: number;
  worldGapStartY: number;
}

const SEGMENT_FILES: Record<AssetWorldKey, Record<SegmentKind, SegmentVariant[]>> = {
  world1: {
    start: [{ image: 'Start_green.png', path: 'path.json', exception: 'exception.json' }],
    mid: [{ image: 'Medium_green.png', path: 'path.json', exception: 'exception.json' }],
    end: [{ image: 'End_green.png', path: 'path.json', exception: 'exception.json' }],
  },
  world2: {
    start: [{ image: 'ice_start.png', path: 'path.json', exception: 'exception.json' }],
    mid: [{ image: 'middle_ice.png', path: 'path.json', exception: 'exception.json' }],
    end: [{ image: 'final_ice.png', path: 'path.json', exception: 'exception.json' }],
  },
  world3: {
    start: [{ image: 'Start_lava.png', path: 'path.json', exception: 'exception.json' }],
    mid: [{ image: 'medium_lava.png', path: 'path.json', exception: 'exception.json' }],
    end: [{ image: 'end_lava.png', path: 'path.json', exception: 'exception.json' }],
  },
};

const THEME_TO_ASSET: Record<string, AssetWorldKey> = {
  nature: 'world1',
  fire: 'world3',
  ice: 'world2',
  earth: 'world1',
  air: 'world2',
  shadow: 'world3',
  arcane: 'world2',
  light: 'world1',
  tech: 'world3',
  void: 'world2',
};

const SAMPLES_PER_SPLINE_SEGMENT = 36;
const EXCLUSION_PADDING = 12;
const MIN_NODE_SPACING = 20;
const WORLD_INTERNAL_GAP = 0;
const WORLD_SEGMENT_JOIN_OVERLAP = 48;
const WORLD_TO_WORLD_GAP = 190;
const WORLD_TO_WORLD_BLEND_OVERLAP = 56;

const templateCache = new Map<AssetWorldKey, Promise<Record<SegmentKind, SegmentTemplate[]>>>();

export function resolveAssetWorldKey(world: WorldDefinition): AssetWorldKey {
  const mapped = THEME_TO_ASSET[world.theme];
  if (mapped) return mapped;
  const cycle: AssetWorldKey[] = ['world1', 'world2', 'world3'];
  return cycle[world.order % cycle.length];
}

export async function loadWorldSegmentTemplates(assetKey: AssetWorldKey): Promise<Record<SegmentKind, SegmentTemplate[]>> {
  const existing = templateCache.get(assetKey);
  if (existing) return existing;

  const promise = (async () => {
    const definition = SEGMENT_FILES[assetKey];

    const [start, mid, end] = await Promise.all([
      Promise.all(definition.start.map((variant) => loadSegmentTemplate(assetKey, 'start', variant))),
      Promise.all(definition.mid.map((variant) => loadSegmentTemplate(assetKey, 'mid', variant))),
      Promise.all(definition.end.map((variant) => loadSegmentTemplate(assetKey, 'end', variant))),
    ]);

    return {
      start,
      mid,
      end,
    };
  })();

  templateCache.set(assetKey, promise);
  return promise;
}

export function buildCampaignWorldLayout(input: LayoutInput): CampaignWorldLayout {
  const plans = buildSegmentPlan(input.world.levelsPerWorld);

  const segments: CampaignWorldSegmentLayout[] = [];
  const nodes: CampaignWorldNodeLayout[] = [];

  let levelCursor = 1;
  let offsetY = 0;

  for (let i = 0; i < plans.length; i += 1) {
    const plan = plans[i];
    const templatesForKind = input.templates[plan.kind];
    const template = templatesForKind[plan.variantIndex % templatesForKind.length];

    const segmentId = `${plan.kind}-${i}`;
    const nodePoints = placeSegmentNodes(template.path, template.exception, plan.levelCount);

    const worldLevelStart = levelCursor;
    const worldLevelEnd = worldLevelStart + plan.levelCount - 1;

    segments.push({
      id: segmentId,
      kind: plan.kind,
      imageSrc: template.imageSrc,
      imageWidth: template.imageWidth,
      imageHeight: template.imageHeight,
      height: template.imageHeight,
      offsetY,
      worldLevelStart,
      worldLevelEnd,
    });

    for (let nodeIndex = 0; nodeIndex < nodePoints.length; nodeIndex += 1) {
      const point = nodePoints[nodeIndex];
      const worldLevel = worldLevelStart + nodeIndex;
      const globalIndex = input.worldStartGlobal + worldLevel;
      const levelId = `level_${String(globalIndex).padStart(5, '0')}`;
      const pacingBeat = getPacingBeat(globalIndex, worldLevel);
      const cardUnlockId = getUnlockForLevel(globalIndex)?.cardId ?? null;
      const isWorldBoss = worldLevel === input.world.worldBossLevel;
      const isMiniBoss = !isWorldBoss && worldLevel > 0 && worldLevel % input.world.miniBossEvery === 0;
      const stars = input.starsByLevel[levelId] ?? 0;

      nodes.push({
        id: `${segmentId}-lv-${worldLevel}`,
        segmentId,
        worldLevel,
        globalIndex,
        levelId,
        type: classifyNodeType({
          worldLevel,
          pacingBeat,
          cardUnlockId,
          isWorldBoss,
          isMiniBoss,
        }),
        x: point.x,
        y: point.y,
        absoluteY: offsetY + point.y,
        cardUnlockId,
        pacingBeat,
        stars,
        locked: !input.isLevelUnlocked(globalIndex),
        current: globalIndex === input.campaignCurrentGlobalLevel,
      });
    }

    levelCursor = worldLevelEnd + 1;
    offsetY += template.imageHeight;
    if (i !== plans.length - 1) {
      offsetY += WORLD_INTERNAL_GAP;
      offsetY -= WORLD_SEGMENT_JOIN_OVERLAP;
    }
  }

  const worldGapStartY = Math.max(0, offsetY - WORLD_TO_WORLD_BLEND_OVERLAP);

  return {
    segments,
    nodes,
    totalHeight: worldGapStartY + WORLD_TO_WORLD_GAP,
    worldGapStartY,
  };
}

function classifyNodeType(input: {
  worldLevel: number;
  pacingBeat: PacingBeat;
  cardUnlockId: string | null;
  isWorldBoss: boolean;
  isMiniBoss: boolean;
}): CampaignNodeType {
  const { worldLevel, pacingBeat, cardUnlockId, isWorldBoss, isMiniBoss } = input;
  if (worldLevel === 1) return 'portal';
  if (isWorldBoss) return 'boss';
  if (cardUnlockId || isRewardLevel(pacingBeat)) return 'reward';
  if (isMiniBoss || pacingBeat === 'challenge' || pacingBeat === 'chaos') {
    return 'elite';
  }
  return 'normal';
}

function buildSegmentPlan(levelsPerWorld: number): SegmentPlan[] {
  const levelTotal = Math.max(3, levelsPerWorld);

  const startBase = clamp(Math.round(levelTotal * 0.14), 8, 14);
  const endBase = clamp(Math.round(levelTotal * 0.14), 8, 14);

  let startCount = Math.min(startBase, Math.max(1, Math.floor(levelTotal / 3)));
  let endCount = Math.min(endBase, Math.max(1, Math.floor(levelTotal / 3)));

  let midTotal = levelTotal - startCount - endCount;
  if (midTotal < 1) {
    const needed = 1 - midTotal;
    if (startCount >= endCount) {
      startCount = Math.max(1, startCount - needed);
    } else {
      endCount = Math.max(1, endCount - needed);
    }
    midTotal = levelTotal - startCount - endCount;
  }

  const targetMidLevels = 18;
  const midCount = Math.max(1, Math.ceil(midTotal / targetMidLevels));
  const midDistribution = distributeEvenly(midTotal, midCount);

  const plans: SegmentPlan[] = [{ kind: 'start', levelCount: startCount, variantIndex: 0 }];
  for (let i = 0; i < midDistribution.length; i += 1) {
    plans.push({ kind: 'mid', levelCount: midDistribution[i], variantIndex: i });
  }
  plans.push({ kind: 'end', levelCount: endCount, variantIndex: 0 });

  return plans;
}

function distributeEvenly(total: number, buckets: number): number[] {
  if (buckets <= 0) return [];
  const base = Math.floor(total / buckets);
  let remainder = total % buckets;
  return Array.from({ length: buckets }, () => {
    const value = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return value;
  });
}

function placeSegmentNodes(path: PathPayload, exception: ExceptionPayload, targetCount: number): MapPoint[] {
  const controlPoints = path.controlPoints ?? [];
  const allZones = [
    ...(path.exclusionZones ?? []),
    ...(exception.exclusionZones ?? []),
  ];

  if (controlPoints.length < 2) {
    return fallbackLinearNodes(path.metadata.imageWidth, path.metadata.imageHeight, targetCount);
  }

  const splineSamples = sampleCatmullRom(controlPoints, SAMPLES_PER_SPLINE_SEGMENT);
  const arcLengths = buildArcLengths(splineSamples);
  const totalLength = arcLengths[arcLengths.length - 1] ?? 0;

  if (totalLength <= 0) {
    return fallbackLinearNodes(path.metadata.imageWidth, path.metadata.imageHeight, targetCount);
  }

  const minGap = Math.max(MIN_NODE_SPACING, totalLength / Math.max(2, targetCount * 1.9));
  const nodes: Array<{ point: MapPoint; distance: number }> = [];

  for (let i = 0; i < targetCount; i += 1) {
    const idealDistance = targetCount === 1 ? totalLength / 2 : (totalLength * i) / (targetCount - 1);
    const previous = nodes[nodes.length - 1];
    const minDistance = previous ? previous.distance + minGap * 0.72 : 0;
    const maxDistance = totalLength - (targetCount - i - 1) * minGap * 0.72;
    const clampedIdeal = clamp(idealDistance, minDistance, Math.max(minDistance, maxDistance));

    const found = findNearestValidPoint({
      baseDistance: clampedIdeal,
      minDistance,
      maxDistance: Math.max(minDistance, maxDistance),
      usedPoints: nodes.map((n) => n.point),
      minGap,
      zones: allZones,
      samples: splineSamples,
      arcLengths,
      totalLength,
      width: path.metadata.imageWidth,
      height: path.metadata.imageHeight,
    });

    if (found) {
      nodes.push(found);
    }
  }

  let output = nodes.map((n) => n.point);
  if (output.length < targetCount) {
    output = mergeFallbackPoints({
      existing: output,
      fallback: resampleFallbackNodes(path.levelNodes ?? [], targetCount),
      targetCount,
      zones: allZones,
      width: path.metadata.imageWidth,
      height: path.metadata.imageHeight,
      minGap: Math.max(12, minGap * 0.65),
    });
  }

  if (output.length < targetCount) {
    const extra = fallbackLinearNodes(path.metadata.imageWidth, path.metadata.imageHeight, targetCount);
    output = mergeFallbackPoints({
      existing: output,
      fallback: extra,
      targetCount,
      zones: allZones,
      width: path.metadata.imageWidth,
      height: path.metadata.imageHeight,
      minGap: 10,
    });
  }

  if (output.length > targetCount) {
    output = output.slice(0, targetCount);
  }

  return output;
}

function mergeFallbackPoints(params: {
  existing: MapPoint[];
  fallback: MapPoint[];
  targetCount: number;
  zones: ExclusionZone[];
  width: number;
  height: number;
  minGap: number;
}): MapPoint[] {
  const output = [...params.existing];

  for (const point of params.fallback) {
    if (output.length >= params.targetCount) break;
    if (!isInsideBounds(point, params.width, params.height)) continue;
    if (isInsideExclusion(point, params.zones, EXCLUSION_PADDING)) continue;
    if (isTooClose(point, output, params.minGap)) continue;
    output.push(point);
  }

  return output;
}

function fallbackLinearNodes(width: number, height: number, targetCount: number): MapPoint[] {
  if (targetCount <= 1) {
    return [{ x: width / 2, y: height / 2 }];
  }
  return Array.from({ length: targetCount }, (_, i) => {
    const ratio = i / (targetCount - 1);
    return {
      x: width / 2,
      y: height - ratio * height,
    };
  });
}

function resampleFallbackNodes(levelNodes: Array<{ x: number; y: number }>, targetCount: number): MapPoint[] {
  if (levelNodes.length === 0 || targetCount <= 0) return [];
  if (levelNodes.length === targetCount) {
    return levelNodes.map((n) => ({ x: n.x, y: n.y }));
  }

  return Array.from({ length: targetCount }, (_, i) => {
    const ratio = targetCount === 1 ? 0.5 : i / (targetCount - 1);
    const index = Math.round(ratio * (levelNodes.length - 1));
    const src = levelNodes[clamp(index, 0, levelNodes.length - 1)];
    return { x: src.x, y: src.y };
  });
}

function findNearestValidPoint(input: {
  baseDistance: number;
  minDistance: number;
  maxDistance: number;
  usedPoints: MapPoint[];
  minGap: number;
  zones: ExclusionZone[];
  samples: MapPoint[];
  arcLengths: number[];
  totalLength: number;
  width: number;
  height: number;
}): { point: MapPoint; distance: number } | null {
  const step = Math.max(input.totalLength / 240, 4);

  for (let i = 0; i < 48; i += 1) {
    const offsetIndex = i === 0 ? 0 : Math.ceil(i / 2) * (i % 2 === 0 ? -1 : 1);
    const candidateDistance = clamp(input.baseDistance + offsetIndex * step, input.minDistance, input.maxDistance);
    const point = pointAtDistance(input.samples, input.arcLengths, candidateDistance);

    if (!isInsideBounds(point, input.width, input.height)) continue;
    if (isInsideExclusion(point, input.zones, EXCLUSION_PADDING)) continue;
    if (isTooClose(point, input.usedPoints, Math.max(10, input.minGap * 0.75))) continue;

    return { point, distance: candidateDistance };
  }

  return null;
}

function isTooClose(point: MapPoint, others: MapPoint[], minDistance: number): boolean {
  const minDistanceSq = minDistance * minDistance;
  return others.some((other) => distanceSq(point, other) < minDistanceSq);
}

function isInsideBounds(point: MapPoint, width: number, height: number): boolean {
  return point.x >= 0 && point.y >= 0 && point.x <= width && point.y <= height;
}

function isInsideExclusion(point: MapPoint, zones: ExclusionZone[], padding: number): boolean {
  for (const zone of zones) {
    const radius = Math.max(0, zone.r + padding);
    if (distanceSq(point, zone) <= radius * radius) {
      return true;
    }
  }
  return false;
}

function distanceSq(a: MapPoint, b: MapPoint): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function sampleCatmullRom(points: MapPoint[], samplesPerSegment: number): MapPoint[] {
  if (points.length < 2) return [...points];

  const output: MapPoint[] = [];

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? points[i + 1];

    for (let s = 0; s < samplesPerSegment; s += 1) {
      const t = s / samplesPerSegment;
      output.push(catmullRomPoint(p0, p1, p2, p3, t));
    }
  }

  output.push(points[points.length - 1]);
  return output;
}

function catmullRomPoint(p0: MapPoint, p1: MapPoint, p2: MapPoint, p3: MapPoint, t: number): MapPoint {
  const t2 = t * t;
  const t3 = t2 * t;

  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

function buildArcLengths(points: MapPoint[]): number[] {
  const arc = new Array(points.length).fill(0);
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    arc[i] = arc[i - 1] + Math.hypot(dx, dy);
  }
  return arc;
}

function pointAtDistance(points: MapPoint[], arcLengths: number[], distance: number): MapPoint {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  if (distance <= 0) return points[0];
  const total = arcLengths[arcLengths.length - 1];
  if (distance >= total) return points[points.length - 1];

  let low = 0;
  let high = arcLengths.length - 1;

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (arcLengths[mid] < distance) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }

  const idx = clamp(low, 1, points.length - 1);
  const d0 = arcLengths[idx - 1];
  const d1 = arcLengths[idx];
  const ratio = d1 <= d0 ? 0 : (distance - d0) / (d1 - d0);

  return {
    x: points[idx - 1].x + (points[idx].x - points[idx - 1].x) * ratio,
    y: points[idx - 1].y + (points[idx].y - points[idx - 1].y) * ratio,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

async function loadSegmentTemplate(assetKey: AssetWorldKey, kind: SegmentKind, variant: SegmentVariant): Promise<SegmentTemplate> {
  const base = `/images/Worlds/${assetKey}/${kind}`;

  const [path, exception] = await Promise.all([
    fetchJson<PathPayload>(`${base}/${variant.path}`),
    fetchJson<ExceptionPayload>(`${base}/${variant.exception}`),
  ]);

  return {
    kind,
    imageSrc: `${base}/${variant.image}`,
    path,
    exception,
    imageWidth: path.metadata.imageWidth,
    imageHeight: path.metadata.imageHeight,
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url} (${response.status})`);
  }
  const payload = await response.json();
  return payload as T;
}
