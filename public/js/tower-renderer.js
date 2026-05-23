/**
 * Animated king-tower sprites (idle / wake / attack) + pistol aim + closed door.
 * Expects global TOWER_ANIM_ASSETS from tower-assets.js.
 */
const TowerRenderer = (function () {
    const FPS = { idle: 9, wake: 11, attack: 13, pistolOpen: 12 };
    /** Full stone tower vs overlay sprites (king/door/pistol have large transparent padding). */
    const SCALE = {
        kingBase: 7.2,
        kingOverlay: 7.0,
        attach: 6.8,
        footPad: 0.38,
        platformFromTop: 0.14,
        doorFromTop: 0.52,
        overlayPinTop: 0.22,
        doorPinTop: 0.18,
    };
    const imgCache = new Map();
    const states = new Map();

    function sideKey(isEnemy) {
        return isEnemy ? 'enemy' : 'player';
    }

    function loadImg(src) {
        if (!src) return null;
        if (!imgCache.has(src)) {
            const im = new Image();
            im.src = src;
            imgCache.set(src, im);
        }
        return imgCache.get(src);
    }

    function preloadAll() {
        if (typeof TOWER_ANIM_ASSETS === 'undefined') return;
        ['player', 'enemy'].forEach((side) => {
            const a = TOWER_ANIM_ASSETS[side];
            if (!a) return;
            ['idle', 'wake', 'attack', 'pistolRot', 'pistolOpen'].forEach((k) => {
                if (Array.isArray(a[k])) a[k].forEach((p) => loadImg(p));
            });
            if (a.door) loadImg(a.door);
        });
    }

    function getFrames(isEnemy, anim) {
        const a = TOWER_ANIM_ASSETS[sideKey(isEnemy)];
        return (a && a[anim]) ? a[anim] : [];
    }

    function initKing(entity) {
        if (!entity || entity.data.id !== 'king') return;
        states.set(entity.id, {
            kingAnim: 'idle',
            frame: 0,
            acc: 0,
            phase: 'sleep',
            pistolOpenFrame: 0,
            pistolOpenAcc: 0,
            pistolIdx: 0,
            flipPistol: false,
            lastHp: entity.hp,
            ready: false,
        });
        entity.kingAsleep = true;
        entity._kingDmg = entity.dmg;
        entity.dmg = 0;
    }

    function clear() {
        states.clear();
    }

    function awakenKing(entity) {
        entity.kingAsleep = false;
        if (entity._kingDmg != null) entity.dmg = entity._kingDmg;
    }

    function onWakeComplete(entity, st) {
        const openFrames = TOWER_ANIM_ASSETS.enemy.pistolOpen;
        if (entity.isEnemy && openFrames && openFrames.length > 0) {
            st.phase = 'pistol_open';
            st.pistolOpenFrame = 0;
            st.pistolOpenAcc = 0;
            st.kingAnim = 'idle';
            st.frame = 0;
            st.acc = 0;
        } else {
            st.phase = 'ready';
            st.ready = true;
            st.kingAnim = 'idle';
            st.frame = 0;
            st.acc = 0;
            awakenKing(entity);
        }
    }

    function onPistolOpenComplete(entity, st) {
        st.phase = 'ready';
        st.ready = true;
        st.kingAnim = 'idle';
        st.frame = 0;
        st.acc = 0;
        awakenKing(entity);
    }

    function updatePistolAim(entity, st) {
        const paths = TOWER_ANIM_ASSETS[sideKey(entity.isEnemy)].pistolRot || [];
        const n = paths.length;
        if (n < 1) return;

        if (!entity.target) {
            st.pistolIdx = 0;
            st.flipPistol = false;
            return;
        }

        const angle = Math.atan2(entity.target.y - entity.y, entity.target.x - entity.x);
        const base = entity.isEnemy ? Math.PI / 2 : -Math.PI / 2;
        let delta = angle - base;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;

        const maxSwing = Math.PI / 2.4;
        if (delta < 0) {
            st.flipPistol = true;
            delta = -delta;
        } else {
            st.flipPistol = false;
        }

        const t01 = Math.min(1, delta / maxSwing);
        st.pistolIdx = Math.min(n - 1, Math.round(t01 * (n - 1)));
    }

    function advanceAnim(st, entity, dt) {
        const frames = getFrames(entity.isEnemy, st.kingAnim);
        if (!frames.length) return;

        const fps = FPS[st.kingAnim] || FPS.idle;
        st.acc += dt;
        const step = 1 / fps;
        while (st.acc >= step) {
            st.acc -= step;
            if (st.kingAnim === 'wake') {
                st.frame++;
                if (st.frame >= frames.length) {
                    st.frame = frames.length - 1;
                    onWakeComplete(entity, st);
                    return;
                }
            } else {
                st.frame = (st.frame + 1) % frames.length;
            }
        }
    }

    function updateKing(entity, dt) {
        if (!entity || entity.data.id !== 'king' || entity.hp <= 0) return;

        let st = states.get(entity.id);
        if (!st) {
            initKing(entity);
            st = states.get(entity.id);
        }

        if (entity.hp < st.lastHp && st.phase === 'sleep') {
            st.phase = 'wake';
            st.kingAnim = 'wake';
            st.frame = 0;
            st.acc = 0;
        }
        st.lastHp = entity.hp;

        if (st.phase === 'pistol_open') {
            const openPaths = TOWER_ANIM_ASSETS.enemy.pistolOpen || [];
            st.pistolOpenAcc += dt;
            const step = 1 / FPS.pistolOpen;
            while (st.pistolOpenAcc >= step) {
                st.pistolOpenAcc -= step;
                st.pistolOpenFrame++;
                if (st.pistolOpenFrame >= openPaths.length) {
                    onPistolOpenComplete(entity, st);
                    break;
                }
            }
        }

        if (st.phase === 'wake') {
            st.kingAnim = 'wake';
        } else if (st.ready) {
            if (entity.state === 'attack' && entity.target) {
                st.kingAnim = 'attack';
            } else {
                st.kingAnim = 'idle';
            }
            updatePistolAim(entity, st);
        } else {
            st.kingAnim = 'idle';
        }

        advanceAnim(st, entity, dt);
    }

    function imgReady(img) {
        return img && img.complete && img.naturalWidth > 0;
    }

    function drawSpriteBottom(ctx, img, drawX, footY, targetW, bottomPad, flipX) {
        if (!imgReady(img)) return 0;
        const targetH = targetW * (img.height / img.width);
        const x = drawX - targetW / 2;
        const y = footY - targetH + bottomPad;
        ctx.save();
        if (flipX) {
            ctx.translate(drawX, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(img, -targetW / 2, y, targetW, targetH);
        } else {
            ctx.drawImage(img, x, y, targetW, targetH);
        }
        ctx.restore();
        return targetH;
    }

    /** Overlay sprites pin a point (e.g. king feet) to pinY; content lives near top of PNG. */
    function drawSpritePinned(ctx, img, drawX, pinY, targetW, pinFromTop, flipX) {
        if (!imgReady(img)) return false;
        const targetH = targetW * (img.height / img.width);
        const y = pinY - targetH * pinFromTop;
        const x = drawX - targetW / 2;
        ctx.save();
        if (flipX) {
            ctx.translate(drawX, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(img, -targetW / 2, y, targetW, targetH);
        } else {
            ctx.drawImage(img, x, y, targetW, targetH);
        }
        ctx.restore();
        return true;
    }

    /**
     * @param {function} scaleX - arena scale helper
     * @param {function} scaleY
     * @param {HTMLImageElement} baseImg - full tower (player_king.png / enemy_king.png)
     */
    function arenaMul(key, fallback) {
        return (typeof window !== 'undefined' && window.ARENA && window.ARENA[key]) ? window.ARENA[key] : fallback;
    }

    function drawKing(ctx, entity, drawX, drawY, rX, scaleX, scaleY, baseImg) {
        const st = states.get(entity.id);
        const side = sideKey(entity.isEnemy);
        const assets = TOWER_ANIM_ASSETS[side];
        const kingBase = arenaMul('kingDrawMul', SCALE.kingBase);
        const kingOverlay = kingBase * (SCALE.kingOverlay / SCALE.kingBase);
        const attach = kingBase * (SCALE.attach / SCALE.kingBase);
        const unscaledR = (rX && scaleX) ? rX / scaleX(1) : rX; // Get original radius
        const footY = drawY + scaleY(unscaledR * SCALE.footPad);
        const bottomPad = scaleY(unscaledR * 0.55);
        const baseW = rX * kingBase;
        const overlayW = rX * kingOverlay;
        const attachW = rX * attach;

        let baseH = 0;
        if (baseImg && imgReady(baseImg)) {
            baseH = drawSpriteBottom(ctx, baseImg, drawX, footY, baseW, bottomPad, false);
        }
        if (baseH <= 0) baseH = baseW * 1.15;

        const platformY = footY - baseH * (1 - SCALE.platformFromTop);
        const doorY = footY - baseH * (1 - SCALE.doorFromTop);

        if (!st) {
            return;
        }

        const showDoor = !st.ready && st.phase !== 'pistol_open';
        if (showDoor && assets.door) {
            drawSpritePinned(ctx, loadImg(assets.door), drawX, doorY, attachW, SCALE.doorPinTop, false);
        }

        if (st.phase === 'pistol_open') {
            const openPaths = assets.pistolOpen || [];
            const openSrc = openPaths[st.pistolOpenFrame] || openPaths[openPaths.length - 1];
            if (openSrc) {
                drawSpritePinned(ctx, loadImg(openSrc), drawX, doorY, attachW, SCALE.doorPinTop, false);
            }
        } else if (st.ready) {
            const pistolPaths = assets.pistolRot || [];
            const pistolSrc = pistolPaths[st.pistolIdx] || pistolPaths[0];
            if (pistolSrc) {
                drawSpritePinned(ctx, loadImg(pistolSrc), drawX, doorY, attachW, SCALE.doorPinTop, st.flipPistol);
            }
        }

        const kingPaths = getFrames(entity.isEnemy, st.kingAnim);
        const kingSrc = kingPaths[st.frame] || kingPaths[0];
        if (kingSrc) {
            drawSpritePinned(ctx, loadImg(kingSrc), drawX, platformY, overlayW, SCALE.overlayPinTop, false);
        }
    }

    function isReady(entityId) {
        const st = states.get(entityId);
        return st ? st.ready : false;
    }

    function getKingHealthBarOffset(screenRX, scaleY) {
        const kingBase = arenaMul('kingDrawMul', SCALE.kingBase);
        const baseW = screenRX * kingBase;
        const baseH = baseW * 1.15;
        const footPad = scaleY(screenRX * SCALE.footPad);
        const bottomPad = scaleY(screenRX * 0.55);
        return baseH - footPad - bottomPad + scaleY(screenRX * 0.4);
    }

    return {
        preloadAll,
        initKing,
        updateKing,
        drawKing,
        clear,
        isReady,
        getKingHealthBarOffset,
        SCALE,
    };
})();

if (typeof window !== 'undefined') {
    window.TowerRenderer = TowerRenderer;
    TowerRenderer.preloadAll();
}
