/**
 * Arena layout/runtime profile loader.
 * Uses arena details.json files (arena1..arena4) to provide exact tower/deploy/path/obstacle geometry.
 */
(function () {
    if (typeof window !== 'undefined' && window.ArenaLayout) return;

    const ArenaLayout = (function () {
        const DEFAULT_TEX = {
            w: 612,
            h: 1024,
            src: 'images/arena/image.png',
        };

        const DEFAULT_MARKERS = {
            eKing: { x: 306, y: 185 },
            ePrincessL: { x: 152, y: 228 },
            ePrincessR: { x: 452, y: 228 },
            pPrincessL: { x: 152, y: 647 },
            pPrincessR: { x: 452, y: 647 },
            pKing: { x: 306, y: 730 },
            riverY: 450,
        };

        const PROFILE_SOURCES = [
            { id: 'arena1', details: 'images/arena/arena1/details.json', fallbackImage: 'images/arena/arena1/arena1.png' },
            { id: 'arena2', details: 'images/arena/arena2/details.json', fallbackImage: 'images/arena/arena2/arena2.png' },
            { id: 'arena3', details: 'images/arena/arena3/details.json', fallbackImage: 'images/arena/arena3/arena3.png' },
            { id: 'arena4', details: 'images/arena/arena4/details.json', fallbackImage: 'images/arena/arena4/arena4.png' },
        ];

        const LEVEL_ARENA_SCHEDULE = [
            { maxLevel: 5, arenaId: 'arena1' },
            { maxLevel: 10, arenaId: 'arena2' },
            { maxLevel: 20, arenaId: 'arena3' },
            { maxLevel: 50, arenaId: 'arena4' },
        ];

        const profileMap = new Map();
        const imgMap = new Map();
        let activeProfileId = 'arena1';
        let loadPromise = null;

        const fallbackImage = new Image();
        fallbackImage.src = DEFAULT_TEX.src;

        function num(v, d) {
            const n = Number(v);
            return Number.isFinite(n) ? n : d;
        }

        function deepClone(obj) {
            return JSON.parse(JSON.stringify(obj));
        }

        function ensureImage(src) {
            if (!src) return fallbackImage;
            if (imgMap.has(src)) return imgMap.get(src);
            const img = new Image();
            img.src = src;
            imgMap.set(src, img);
            return img;
        }

        function profileForLevel(level) {
            const lv = Math.max(1, Math.floor(num(level, 1)));
            for (let i = 0; i < LEVEL_ARENA_SCHEDULE.length; i += 1) {
                if (lv <= LEVEL_ARENA_SCHEDULE[i].maxLevel) return LEVEL_ARENA_SCHEDULE[i].arenaId;
            }
            // For late game, keep using arena4 as default to preserve readability.
            return 'arena4';
        }

        function normalizeTower(raw) {
            return {
                id: String(raw?.id || `tower_${Math.random().toString(36).slice(2, 8)}`),
                team: String(raw?.team || '').toLowerCase() === 'enemy' ? 'enemy' : 'player',
                type: String(raw?.type || 'side_tower').toLowerCase(),
                x: num(raw?.x, 0),
                y: num(raw?.y, 0),
                radius: Math.max(8, num(raw?.radius, 45)),
                hp: Math.max(1, Math.floor(num(raw?.hp, 4000))),
            };
        }

        function normalizeNode(raw) {
            return { x: num(raw?.x, 0), y: num(raw?.y, 0) };
        }

        function normalizeObstacle(raw) {
            const shape = String(raw?.shape || 'circle').toLowerCase();
            if (shape === 'rectangle') {
                return {
                    id: String(raw?.id || `ob_${Math.random().toString(36).slice(2, 8)}`),
                    shape: 'rectangle',
                    x: num(raw?.x, 0),
                    y: num(raw?.y, 0),
                    width: Math.max(1, num(raw?.width, 1)),
                    height: Math.max(1, num(raw?.height, 1)),
                };
            }
            return {
                id: String(raw?.id || `ob_${Math.random().toString(36).slice(2, 8)}`),
                shape: 'circle',
                x: num(raw?.x, 0),
                y: num(raw?.y, 0),
                radius: Math.max(1, num(raw?.radius, 20)),
            };
        }

        function normalizeZone(raw) {
            return {
                id: String(raw?.id || `zone_${Math.random().toString(36).slice(2, 8)}`),
                team: String(raw?.team || '').toLowerCase(),
                shape: String(raw?.shape || 'rectangle').toLowerCase(),
                x: num(raw?.x, 0),
                y: num(raw?.y, 0),
                width: Math.max(1, num(raw?.width, 1)),
                height: Math.max(1, num(raw?.height, 1)),
            };
        }

        function normalizeProfile(raw, srcDef) {
            const dimW = Math.max(64, num(raw?.dimensions?.width, DEFAULT_TEX.w));
            const dimH = Math.max(64, num(raw?.dimensions?.height, DEFAULT_TEX.h));
            const towers = Array.isArray(raw?.towers) ? raw.towers.map(normalizeTower) : [];
            const navigationPaths = (Array.isArray(raw?.navigation_paths) ? raw.navigation_paths : [])
                .map((p, idx) => ({
                    id: String(p?.id || `path_${idx + 1}`),
                    team: String(p?.team || 'ground_units').toLowerCase(),
                    nodes: (Array.isArray(p?.nodes) ? p.nodes : []).map(normalizeNode).filter((n) => Number.isFinite(n.x) && Number.isFinite(n.y)),
                }))
                .filter((p) => p.nodes.length >= 2);
            const obstacles = (Array.isArray(raw?.collision_obstacles) ? raw.collision_obstacles : []).map(normalizeObstacle);
            const zones = (Array.isArray(raw?.deployment_zones) ? raw.deployment_zones : []).map(normalizeZone);

            // Fix common data issue: bad/missing team labels in zones.
            let playerZones = zones.filter((z) => z.team === 'player');
            let enemyZones = zones.filter((z) => z.team === 'enemy');
            if (!playerZones.length || !enemyZones.length) {
                const byCenterY = [...zones].sort((a, b) => (a.y + a.height * 0.5) - (b.y + b.height * 0.5));
                if (byCenterY.length >= 2) {
                    byCenterY[0].team = 'enemy';
                    byCenterY[byCenterY.length - 1].team = 'player';
                } else if (byCenterY.length === 1) {
                    byCenterY[0].team = byCenterY[0].y > dimH * 0.5 ? 'player' : 'enemy';
                }
                playerZones = zones.filter((z) => z.team === 'player');
                enemyZones = zones.filter((z) => z.team === 'enemy');
            }

            let imageSrc = srcDef.fallbackImage;
            const arenaImage = String(raw?.arena_image || '').trim();
            if (arenaImage) {
                if (arenaImage.startsWith('images/')) imageSrc = arenaImage;
                else if (arenaImage.includes('/')) imageSrc = arenaImage;
                else imageSrc = `images/arena/${srcDef.id}/${arenaImage}`;
            }

            return {
                id: srcDef.id,
                arenaId: String(raw?.arena_id || srcDef.id),
                arenaName: String(raw?.arena_name || srcDef.id),
                arenaType: String(raw?.arena_type || 'dual_lane').toLowerCase(),
                imageSrc,
                dimensions: { width: dimW, height: dimH },
                gameplay: {
                    laneCount: Math.max(1, Math.floor(num(raw?.gameplay?.lane_count, 2))),
                    bridgeCount: Math.max(1, Math.floor(num(raw?.gameplay?.bridge_count, 2))),
                    supportsSplitPaths: (srcDef.id === 'arena3' || srcDef.id === 'arena4')
                        ? true
                        : !!raw?.gameplay?.supports_split_paths,
                    supportsAirUnits: raw?.gameplay?.supports_air_units !== false,
                },
                towers,
                navigationPaths,
                collisionObstacles: obstacles,
                deploymentZones: zones,
                hazards: Array.isArray(raw?.hazards) ? raw.hazards : [],
                tags: Array.isArray(raw?.tags) ? raw.tags.map((t) => String(t)) : [],
            };
        }

        function loadProfiles() {
            if (loadPromise) return loadPromise;
            loadPromise = Promise.all(PROFILE_SOURCES.map(async (srcDef) => {
                try {
                    const res = await fetch(srcDef.details, { cache: 'no-store' });
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    const raw = await res.json();
                    const profile = normalizeProfile(raw, srcDef);
                    profileMap.set(srcDef.id, profile);
                    ensureImage(profile.imageSrc);
                } catch (err) {
                    // Keep fallback behavior alive even if profile load fails.
                    console.warn(`[ArenaLayout] Failed to load ${srcDef.details}:`, err);
                }
            }));
            return loadPromise;
        }

        function scaleProfile(profile, gw, gh) {
            if (!profile) return null;
            const sx = gw / Math.max(1, profile.dimensions.width);
            const sy = gh / Math.max(1, profile.dimensions.height);
            const s = (p) => ({ x: p.x * sx, y: p.y * sy });
            const sZone = (z) => ({
                ...z,
                x: z.x * sx,
                y: z.y * sy,
                width: z.width * sx,
                height: z.height * sy,
            });
            const sObstacle = (o) => {
                if (o.shape === 'rectangle') {
                    return {
                        ...o,
                        x: o.x * sx,
                        y: o.y * sy,
                        width: o.width * sx,
                        height: o.height * sy,
                    };
                }
                return {
                    ...o,
                    x: o.x * sx,
                    y: o.y * sy,
                    radius: o.radius * ((sx + sy) * 0.5),
                };
            };

            const towers = profile.towers.map((t) => ({
                ...t,
                x: t.x * sx,
                y: t.y * sy,
                radius: t.radius * ((sx + sy) * 0.5),
            }));
            const paths = profile.navigationPaths.map((p) => ({
                ...p,
                nodes: p.nodes.map(s),
            }));
            const zones = profile.deploymentZones.map(sZone);
            const obstacles = profile.collisionObstacles.map(sObstacle);
            return {
                ...profile,
                dimensions: { width: gw, height: gh },
                towers,
                navigationPaths: paths,
                deploymentZones: zones,
                collisionObstacles: obstacles,
            };
        }

        function estimateRiverY(runtime) {
            const enemyZones = runtime.deploymentZones.filter((z) => z.team === 'enemy');
            const playerZones = runtime.deploymentZones.filter((z) => z.team === 'player');
            if (enemyZones.length && playerZones.length) {
                const enemyBottom = Math.max(...enemyZones.map((z) => z.y + z.height));
                const playerTop = Math.min(...playerZones.map((z) => z.y));
                if (playerTop > enemyBottom) return (enemyBottom + playerTop) * 0.5;
            }
            const enemyCore = runtime.towers.find((t) => t.team === 'enemy' && t.type === 'core_tower');
            const playerCore = runtime.towers.find((t) => t.team === 'player' && t.type === 'core_tower');
            if (enemyCore && playerCore) return (enemyCore.y + playerCore.y) * 0.5;
            return runtime.dimensions.height * 0.5;
        }

        function laneXsFromTowers(runtime) {
            const enemySides = runtime.towers.filter((t) => t.team === 'enemy' && t.type === 'side_tower').sort((a, b) => a.x - b.x);
            const playerSides = runtime.towers.filter((t) => t.team === 'player' && t.type === 'side_tower').sort((a, b) => a.x - b.x);
            const lanes = [];
            const c = Math.max(enemySides.length, playerSides.length);
            for (let i = 0; i < c; i += 1) {
                const ex = enemySides[i]?.x;
                const px = playerSides[i]?.x;
                if (Number.isFinite(ex) && Number.isFinite(px)) lanes.push((ex + px) * 0.5);
                else if (Number.isFinite(ex)) lanes.push(ex);
                else if (Number.isFinite(px)) lanes.push(px);
            }
            return lanes;
        }

        function uniqueSorted(arr) {
            const out = [];
            for (let i = 0; i < arr.length; i += 1) {
                const n = num(arr[i], NaN);
                if (!Number.isFinite(n)) continue;
                if (!out.some((x) => Math.abs(x - n) < 1.5)) out.push(n);
            }
            out.sort((a, b) => a - b);
            return out;
        }

        function bridgeXsFromPaths(runtime, riverY, count) {
            const near = [];
            const tol = Math.max(24, runtime.dimensions.height * 0.055);
            for (let i = 0; i < runtime.navigationPaths.length; i += 1) {
                const nodes = runtime.navigationPaths[i].nodes;
                for (let j = 0; j < nodes.length; j += 1) {
                    if (Math.abs(nodes[j].y - riverY) <= tol) near.push(nodes[j].x);
                }
            }
            const xs = uniqueSorted(near);
            if (!xs.length) return [];
            if (xs.length <= count) return xs;
            const out = [];
            for (let i = 0; i < count; i += 1) {
                const t = count <= 1 ? 0.5 : i / (count - 1);
                const idx = Math.max(0, Math.min(xs.length - 1, Math.round(t * (xs.length - 1))));
                out.push(xs[idx]);
            }
            return uniqueSorted(out);
        }

        function buildRuntimeData(gw, gh, level) {
            const profile = getProfile(level);
            if (!profile) return null;
            const runtime = scaleProfile(profile, gw, gh);
            if (!runtime) return null;

            const enemyCore = runtime.towers.find((t) => t.team === 'enemy' && t.type === 'core_tower')
                || runtime.towers.filter((t) => t.team === 'enemy').sort((a, b) => a.y - b.y)[0];
            const playerCore = runtime.towers.find((t) => t.team === 'player' && t.type === 'core_tower')
                || runtime.towers.filter((t) => t.team === 'player').sort((a, b) => b.y - a.y)[0];

            const sideEnemy = runtime.towers.filter((t) => t.team === 'enemy' && t.type === 'side_tower').sort((a, b) => a.x - b.x);
            const sidePlayer = runtime.towers.filter((t) => t.team === 'player' && t.type === 'side_tower').sort((a, b) => a.x - b.x);

            let laneXs = laneXsFromTowers(runtime);
            if (!laneXs.length && enemyCore && playerCore) laneXs = [(enemyCore.x + playerCore.x) * 0.5];
            laneXs = uniqueSorted(laneXs);
            if (!laneXs.length) laneXs = [gw * 0.5];
            while (laneXs.length < runtime.gameplay.laneCount) {
                const offset = laneXs.length % 2 ? -gw * 0.14 : gw * 0.14;
                laneXs.push(laneXs[0] + offset);
                laneXs = uniqueSorted(laneXs);
            }

            const riverY = estimateRiverY(runtime);
            let bridgeXs = bridgeXsFromPaths(runtime, riverY, runtime.gameplay.bridgeCount);
            if (!bridgeXs.length) bridgeXs = laneXs.slice();

            const playerZones = runtime.deploymentZones.filter((z) => z.team === 'player');
            const enemyZones = runtime.deploymentZones.filter((z) => z.team === 'enemy');
            const deployMinY = playerZones.length ? Math.min(...playerZones.map((z) => z.y)) : (riverY + 30);

            const enemySideY = sideEnemy.length
                ? sideEnemy.reduce((s, t) => s + t.y, 0) / sideEnemy.length
                : (enemyCore ? enemyCore.y + (riverY - enemyCore.y) * 0.45 : riverY - gh * 0.2);
            const playerSideY = sidePlayer.length
                ? sidePlayer.reduce((s, t) => s + t.y, 0) / sidePlayer.length
                : (playerCore ? playerCore.y - (playerCore.y - riverY) * 0.45 : riverY + gh * 0.2);

            const ePrincessLX = sideEnemy[0]?.x ?? laneXs[0];
            const ePrincessLY = sideEnemy[0]?.y ?? enemySideY;
            const ePrincessRX = sideEnemy[sideEnemy.length - 1]?.x ?? laneXs[laneXs.length - 1];
            const ePrincessRY = sideEnemy[sideEnemy.length - 1]?.y ?? enemySideY;

            const pPrincessLX = sidePlayer[0]?.x ?? laneXs[0];
            const pPrincessLY = sidePlayer[0]?.y ?? playerSideY;
            const pPrincessRX = sidePlayer[sidePlayer.length - 1]?.x ?? laneXs[laneXs.length - 1];
            const pPrincessRY = sidePlayer[sidePlayer.length - 1]?.y ?? playerSideY;

            const cx = enemyCore && playerCore ? (enemyCore.x + playerCore.x) * 0.5 : gw * 0.5;
            const eKingY = enemyCore?.y ?? (riverY - gh * 0.27);
            const pKingY = playerCore?.y ?? (riverY + gh * 0.27);

            return {
                profileId: runtime.id,
                arenaId: runtime.arenaId,
                arenaName: runtime.arenaName,
                arenaType: runtime.arenaType,
                supportsSplitPaths: !!runtime.gameplay.supportsSplitPaths,
                laneCount: runtime.gameplay.laneCount,
                bridgeCount: runtime.gameplay.bridgeCount,
                imageSrc: runtime.imageSrc,
                towers: deepClone(runtime.towers),
                navigationPaths: deepClone(runtime.navigationPaths),
                collisionObstacles: deepClone(runtime.collisionObstacles),
                deploymentZones: deepClone(runtime.deploymentZones),
                laneXs: uniqueSorted(laneXs),
                bridgeXs: uniqueSorted(bridgeXs),
                pathWidth: Math.max(34, Math.min(70, gw * 0.08)),
                arena: {
                    cx: Math.round(cx),
                    laneL: Math.round(uniqueSorted(laneXs)[0]),
                    laneR: Math.round(uniqueSorted(laneXs)[uniqueSorted(laneXs).length - 1]),
                    eKingY: Math.round(eKingY),
                    pKingY: Math.round(pKingY),
                    ePrincessY: Math.round(enemySideY),
                    pPrincessY: Math.round(playerSideY),
                    ePrincessLX: Math.round(ePrincessLX),
                    ePrincessLY: Math.round(ePrincessLY),
                    ePrincessRX: Math.round(ePrincessRX),
                    ePrincessRY: Math.round(ePrincessRY),
                    pPrincessLX: Math.round(pPrincessLX),
                    pPrincessLY: Math.round(pPrincessLY),
                    pPrincessRX: Math.round(pPrincessRX),
                    pPrincessRY: Math.round(pPrincessRY),
                    riverY: Math.round(riverY),
                    riverH: Math.max(22, Math.round(gh * 0.038)),
                    deployMinY: Math.round(deployMinY),
                    kingR: 24,
                    princessR: 30,
                    unitR: 12,
                    kingDrawMul: 3.6,
                    princessDrawMul: 3.3,
                },
            };
        }

        function getProfile(level) {
            const id = level ? profileForLevel(level) : activeProfileId;
            return profileMap.get(id) || null;
        }

        function setLevel(level) {
            activeProfileId = profileForLevel(level);
            return activeProfileId;
        }

        function getProfileIdForLevel(level) {
            return profileForLevel(level);
        }

        function hasProfile(id) {
            return profileMap.has(String(id || '').toLowerCase());
        }

        function syncToGame(gw, gh, level) {
            const runtime = buildRuntimeData(gw, gh, level);
            if (runtime) {
                return { ...runtime.arena, __runtime: runtime };
            }

            // Fallback to legacy markers if profile data is unavailable.
            const eK = { x: (DEFAULT_MARKERS.eKing.x / DEFAULT_TEX.w) * gw, y: (DEFAULT_MARKERS.eKing.y / DEFAULT_TEX.h) * gh };
            const eL = { x: (DEFAULT_MARKERS.ePrincessL.x / DEFAULT_TEX.w) * gw, y: (DEFAULT_MARKERS.ePrincessL.y / DEFAULT_TEX.h) * gh };
            const eR = { x: (DEFAULT_MARKERS.ePrincessR.x / DEFAULT_TEX.w) * gw, y: (DEFAULT_MARKERS.ePrincessR.y / DEFAULT_TEX.h) * gh };
            const pL = { x: (DEFAULT_MARKERS.pPrincessL.x / DEFAULT_TEX.w) * gw, y: (DEFAULT_MARKERS.pPrincessL.y / DEFAULT_TEX.h) * gh };
            const pR = { x: (DEFAULT_MARKERS.pPrincessR.x / DEFAULT_TEX.w) * gw, y: (DEFAULT_MARKERS.pPrincessR.y / DEFAULT_TEX.h) * gh };
            const pK = { x: (DEFAULT_MARKERS.pKing.x / DEFAULT_TEX.w) * gw, y: (DEFAULT_MARKERS.pKing.y / DEFAULT_TEX.h) * gh };
            const river = (DEFAULT_MARKERS.riverY / DEFAULT_TEX.h) * gh;
            return {
                cx: Math.round(eK.x),
                laneL: Math.round((eL.x + pL.x) * 0.5),
                laneR: Math.round((eR.x + pR.x) * 0.5),
                eKingY: Math.round(eK.y),
                pKingY: Math.round(pK.y),
                ePrincessY: Math.round((eL.y + eR.y) * 0.5),
                pPrincessY: Math.round((pL.y + pR.y) * 0.5),
                ePrincessLX: Math.round(eL.x),
                ePrincessLY: Math.round(eL.y),
                ePrincessRX: Math.round(eR.x),
                ePrincessRY: Math.round(eR.y),
                pPrincessLX: Math.round(pL.x),
                pPrincessLY: Math.round(pL.y),
                pPrincessRX: Math.round(pR.x),
                pPrincessRY: Math.round(pR.y),
                riverY: Math.round(river),
                riverH: Math.round((40 / DEFAULT_TEX.h) * gh),
                deployMinY: Math.round(river + (40 / DEFAULT_TEX.h) * gh),
                kingR: 20,
                princessR: 28,
                unitR: 12,
                kingDrawMul: 3.6,
                princessDrawMul: 3.3,
                __runtime: null,
            };
        }

        function getRuntimeData(gw, gh, level) {
            return buildRuntimeData(gw, gh, level);
        }

        function getActiveImage(level) {
            const p = getProfile(level);
            if (!p) return fallbackImage;
            return ensureImage(p.imageSrc);
        }

        function isReady(level) {
            const img = getActiveImage(level);
            return !!(img && img.complete && img.naturalWidth > 0);
        }

        function draw(ctx, pt, sX, sY, gw, gh, level) {
            const img = getActiveImage(level);
            if (!img || !img.complete || img.naturalWidth <= 0) return false;
            const p0 = pt(0, 0);
            ctx.drawImage(img, p0.x, p0.y, sX(gw), sY(gh));
            return true;
        }

        loadProfiles();

        return {
            setLevel,
            getProfileIdForLevel,
            getProfile,
            getRuntimeData,
            hasProfile,
            syncToGame,
            draw,
            isReady,
            loadProfiles,
        };
    })();

    if (typeof window !== 'undefined') {
        window.ArenaLayout = ArenaLayout;
    }
})();
