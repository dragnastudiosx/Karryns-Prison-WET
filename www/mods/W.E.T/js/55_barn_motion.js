// by DragnaStudios
(function () {
    var BP = WET.BarnPose;
    if (!BP) return;
    var TAU = Math.PI * 2, RAD = Math.PI / 180;

    var MOTION = WET.BARN_MOTION = {
        enabled: true,
        species: {
            dogman: { travel: 1.45, speed: 2.1, impact: 1, depth: 1 },
            pigman: { travel: 1.4, speed: 1.45, impact: 1.35, depth: 1.2 },
            horseman: { travel: 1.6, speed: 1.25, impact: 1.6, depth: 1.4 }
        },
        lust: { travel: [0.85, 1.2], speed: [0.85, 1.55], impact: [0.8, 1.3], depth: [0.8, 1.6] },
        depth: { base: 10, deep: 1.7, cumAmp: 1.5, cumHold: 2.5 },
        deepPulse: { period: { dogman: 0.46, pigman: 0.62, horseman: 0.72 }, sharp: 3, swell: 0.035, swellMax: 3, push: 3, push2: 2.5, body: 0.3,
                     balls: { shrink: 0.07, lift: 6, inner: 0.35, outer: 1.15 } },
        balls: { cell: 14, lag: 0.075, lagMax: 11, follow: 9, jiggle: 6.5, freq: 5, damp: 5.5, squash: 0.07,
                 pulse: { period: 0.42, lift: 7.5, shrink: 0.085, sharp: 4 } },
        1: {
            mesh: true, kind: 'squat', cell: 34, period: 4.2,
            still: /^(background\w*|smoke_postsex)$/,
            body: {
                cx: 740, halfW: 170, torsoX: [520, 625, 860, 965], hips: [470, 665], chestY: 320, chestR: 150,
                breath: 2.2, expand: 1.1, neck: [165, 235], head: 1.3, headLag: 0.6, headSway: 0.7, dip: 1.4
            },
            breast: {
                match: /^(hcup|kcup|pcup|stray_boobs_\d_[hkp]cup)$/, outfit: /^outfit_top_[hkp]cup$/,
                attach: 230, bottom: 500, lag: 0.55, breath: 1.6, spread: 0.5, bounce: 3.2, sway: 1.1, wave: 1.2, stroke: 0.9, clothed: 0.45
            },
            bounce: { time: 1.2, period: 0.48 },
            hand: {
                pivot: [862, 212], match: /^left_arm_(grab|tease)_(dog|pig|horse)cock(__\d+)?(_effect)?$/, attach: [40, 170],
                stroke: { period: 0.62, deg: 0.9 }, idle: { period: 1.8, deg: 0.35 }
            },
            cock: {
                match: /^(dogman|pigman|horseman)_cock(_veins|_eyaculation)?$/,
                root: { dogman: [1006, 582], pigman: [1011, 537], horseman: [1061, 442] },
                idle: { period: 1.8, grow: 0.003 }, near: { period: 1, grow: 0.007 }, cum: { period: 0.6, grow: 0.014 }
            }
        },
        2: {
            mesh: true, cell: 34, period: 4.2,
            thrust: {
                inside: { out: 10, period: 1 }, deep: { out: 15, period: 0.7 }, suck: { out: 4, period: 1.3 },
                ease: 2.5, sharp: 1.2, mouthOut: 4, analOut: 0.35
            },
            body: {
                push: 1.6, head: 1.6, headLag: 0.7, back: 1.2, breath: 0.9,
                butt: { normal: [440, 300], horse: [440, 190], radius: 230, x: 3.2, y: 2.4, freq: 3, damp: 5.5 },
                anchors: { ground: [560, 760], feet: [380, 460, 250, 330], hands: [330, 420, 1180, 1280] }
            },
            breast: {
                match: /^(hcup|kcup|pcup|stray_boobs_\d_[hkp]cup)$/, outfit: /^outfit_[hkp]cup$/,
                attach: 330, bottom: 760, sway: 3.6, bounce: 1.6, lag: 1.1, wave: 1.3, breath: 0.8, clothed: 0.4
            },
            vaginal: /^(pussy_\w+_cock_(full_)?inside|zaa_(pig|dog|horse)man_pussy_inside)$/,
            axis: {
                pussy_pigman_cock_inside: [0.995, -0.095], pussy_pigman_cock_full_inside: [1, -0.014],
                pussy_dogman_cock_inside: [0.987, -0.163], pussy_dogman_cock_full_inside: [0.907, 0.422],
                pussy_horseman_cock_inside: [0.886, 0.463], pussy_horseman_cock_full_inside: [0.684, 0.73],
                zaa_pigman_pussy_inside: [0.995, -0.095], zaa_dogman_pussy_inside: [0.987, -0.163], zaa_horseman_pussy_inside: [0.886, 0.463]
            },
            behind: /^(pig|dog|horse)man_cock$/,
            still: /^((pig|dog|horse)man_cock_blowjob|background\w*)$/,
            bulge: {
                vaginal_horseman_cock_full_inside: { axis: [0.684, 0.73], follow: 0.5, at: [637, 460] },
                anal_horseman_cock_full_inside: { axis: [0.684, 0.73], follow: 0.2, at: [637, 460] }
            },
            anal: {
                anal_pigman_cock_inside: [0, 306, 292, 209], anal_pigman_cock_inside_full_inside: [0, 367, 353, 232],
                anal_dogman_cock_inside: [69, 352, 339, 179], anal_dogman_cock_full_inside: [152, 368, 355, 175],
                anal_horseman_cock_inside: [0, 390, 376, 45], anal_horseman_cock_full_inside__2: [86, 395, 382, 39],
                zaa_pigman_anal_inside: [0, 306, 292, 209], zaa_dogman_anal_inside: [69, 352, 339, 179], zaa_anal_horseman_inside: [0, 390, 376, 45]
            },
            mouth: { pigman_cock_blowjob_suck: [1242, 227], dogman_cock_blowjob_suck: [1239, 232], horseman_cock_blowjob_suck: [1229, 253] }
        },
        3: {
            mesh: true, kind: 'press', cell: 34, period: 4.2,
            still: /^(background\w*|cum_background|smoke_post_sex)$/,
            cockIn: /^(dogman|horse|pig)_cock_inside_(deep_)?(pussy|anal)$/,
            tease: /^(dogman|horse|pig)_cock$/,
            thrust: { inside: { out: 20, period: 1.05 }, deep: { out: 8, period: 0.8 }, ease: 2, sharp: 1, analLag: 2.1, wobble: 1.4, wobbleLag: 0.8 },
            entry: {
                pussy: { dogman: [885, 372, 0.95, -0.31, 150], horse: [880, 365, 0.89, -0.45, 165], pig: [895, 372, 0.94, -0.33, 185] },
                anal: { dogman: [930, 470, 0.98, -0.2, 140], horse: [925, 470, 0.98, -0.18, 150], pig: [925, 480, 0.97, -0.25, 175] }
            },
            body: {
                push: 2.4, dir: [0.95, -0.3], crotch: [900, 430], radius: 560, ground: [620, 760],
                cheeks: [{ at: [1080, 470], r: 210, x: 1.2, y: 3 }, { at: [700, 540], r: 320, x: 1, y: 2.4 }], freq: 3, damp: 5,
                legs: [130, 300], legsX: [400, 960], leg: 1.4, legLag: 0.9, head: 0.3, headLag: 0.6, breath: 1.3, chest: [430, 930, 160, 340]
            },
            breast: {
                match: /^(hcup|kcup|pcup|stray_boobs_\d_[hkp]cup|zaa_boobs)$/, outfit: /^$/,
                top: 200, base: 330, bounce: 1.1, sway: 0.4, lag: 1.1, clothed: 0.5
            },
            tease3: { out: 3, period: 1.4 }
        }
    };

    var sinkCache = {};
    function sinkInfo(n) {
        if (sinkCache[n] !== undefined) return sinkCache[n];
        var data = null;
        try {
            var file = require('path').join(WET.MOD_DIR, 'img', 'karryn', 'wet_barn' + n, '_sink.json');
            if (require('fs').existsSync(file)) data = JSON.parse(require('fs').readFileSync(file, 'utf8'));
        } catch (e) { console.error('[W.E.T] sink', e); }
        return (sinkCache[n] = data);
    }

    function now() { return performance.now() / 1000; }
    function exact(sprite) {
        if (window.Yanfly && Yanfly.Core && Yanfly.Core.Sprite_updateTransform) sprite.updateTransform = Yanfly.Core.Sprite_updateTransform;
        return sprite;
    }
    function place(sprite, px, py, sx, sy, rot, dy) {
        var c = Math.cos(rot), s = Math.sin(rot);
        sprite.scale.x = sx;
        sprite.scale.y = sy;
        sprite.rotation = rot;
        sprite.x = px - (c * sx * px - s * sy * py);
        sprite.y = py - (s * sx * px + c * sy * py) + (dy || 0);
    }
    function rise(t, period, lag) { return (1 - Math.cos(TAU * t / period - (lag || 0))) / 2; }

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }

    function Anim(spriteset, tachie) {
        this.root = exact(new Sprite());
        this.body = exact(new Sprite());
        this.root.addChild(this.body);
        this.key = '';
        this.pending = null;
        this.start = now();
        this.bounceAt = -99;
        this.layers = [];
        var parent = tachie.parent;
        parent.addChildAt(this.root, parent.children.indexOf(tachie) + 1);
    }
    Anim.prototype.destroy = function () {
        if (this.root.parent) this.root.parent.removeChild(this.root);
    };
    Anim.prototype.files = function (a) {
        return BP.loadout(a).slice().reverse().map(function (t) { return BP.fileOf(t); }).filter(function (f) { return f; });
    };
    Anim.prototype.sync = function (a, n) {
        var files = this.files(a), key = n + ':' + files.join('|');
        if (key !== this.key && (!this.pending || this.pending.key !== key)) {
            var folder = a.getTachieFolderName(), sinks = MOTION.sink !== false ? sinkInfo(n) : null;
            this.pending = { key: key, files: files, bitmaps: files.map(function (f) { return ImageManager.loadTachie(f, folder); }),
                extra: files.map(function (f) {
                    var src = sinks && sinks[f] ? f : null;
                    if (!src) return null;
                    var si = sinks[src];
                    return { info: si, cock: ImageManager.loadTachie(src + '_sink', folder), mask: ImageManager.loadTachie(src + '_sinkmask', folder),
                             rim: si.rim ? ImageManager.loadTachie(src + '_rim', folder) : null,
                             balls: si.balls ? ImageManager.loadTachie(src + '_sink_balls', folder) : null };
                }) };
        }
        var p = this.pending;
        if (!p || !p.bitmaps.every(function (b) { return b.isReady(); })) return;
        if (!p.extra.every(function (x) { return !x || (x.cock.isReady() && x.mask.isReady() && (!x.rim || x.rim.isReady()) && (!x.balls || x.balls.isReady())); })) return;
        this.pending = null;
        this.key = p.key;
        this.body.removeChildren();
        (this.layers || []).forEach(function (l) { if (l.maskSprite && l.maskSprite.parent) l.maskSprite.parent.removeChild(l.maskSprite); });
        (this.layers || []).forEach(function (l) {
            if (l.mesh) { l.mesh.destroy(); if (l.tex) l.tex.destroy(false); }
            if (l.balls) { l.balls.mesh.destroy(); l.balls.tex.destroy(false); }
        });
        var cfg = MOTION[n];
        this.layers = p.files.map(function (f, i) {
            var sp = exact(new Sprite(p.bitmaps[i]));
            this.body.addChild(sp);
            var cm = cfg && cfg.cock && f.match(cfg.cock.match);
            if (cfg && cfg.mesh) {
                var role = roleOf(cfg, n, f);
                var layer = { file: f, sprite: sp, role: role, cock: cm ? cm[1] : null };
                var ci = role === 'cockIn' && f.match(cfg.cockIn);
                if (ci) { layer.slot = ci[3]; layer.entry = cfg.entry[ci[3]][ci[1]]; }
                var sx = p.extra[i];
                if (ci && sx) {
                    var slotAt = this.body.children.indexOf(sp);
                    this.body.removeChild(sp);
                    var cock = exact(new Sprite(sx.cock)), mask = exact(new Sprite(sx.mask));
                    this.body.addChildAt(cock, slotAt);
                    this.root.addChild(mask);
                    cock.mask = mask;
                    layer.role = 'sink'; layer.sprite = cock; layer.maskSprite = mask;
                    var above = this.body.children.indexOf(cock) + 1, under = this.body.children.indexOf(cock);
                    if (sx.balls && window.PIXI && PIXI.SimplePlane) {
                        var BI = sx.info.balls, bb2 = BI.box, bw2 = Math.max(2, bb2[2] - bb2[0]), bh2 = Math.max(2, bb2[3] - bb2[1]), cell = MOTION.balls.cell;
                        var btex = new PIXI.Texture(sx.balls.baseTexture, new PIXI.Rectangle(bb2[0], bb2[1], bw2, bh2));
                        var bplane = new PIXI.SimplePlane(btex, Math.max(2, Math.ceil(bw2 / cell) + 1), Math.max(2, Math.ceil(bh2 / cell) + 1));
                        this.body.addChildAt(bplane, under); above++;
                        var bbuf = bplane.geometry.getBuffer('aVertexPosition');
                        layer.balls = { mesh: bplane, tex: btex, buf: bbuf, base: Float32Array.from(bbuf.data), box: bb2, info: BI, lag: 0, prev: null };
                        layer.mesh = null;
                    }
                    if (sx.rim) { layer.rim = exact(new Sprite(sx.rim)); this.body.addChildAt(layer.rim, above); }
                    return layer;
                }
                var d2 = n === 2 && /full_inside/.test(f) && sinkInfo(2) && sinkInfo(2)._deep && sinkInfo(2)._deep[f];
                if (d2) layer.deep2 = d2;
                if ((role === 'body' || role === 'breast' || role === 'top' || role === 'hand' || role === 'cockIn' || d2) && window.PIXI && PIXI.SimplePlane) {
                    var bb = layerBox(n, f), bw = Math.max(2, bb[2] - bb[0]), bh = Math.max(2, bb[3] - bb[1]);
                    var tex = new PIXI.Texture(p.bitmaps[i].baseTexture, new PIXI.Rectangle(bb[0], bb[1], bw, bh));
                    var plane = new PIXI.SimplePlane(tex, Math.max(2, Math.ceil(bw / cfg.cell) + 1), Math.max(2, Math.ceil(bh / cfg.cell) + 1));
                    plane.x = bb[0];
                    plane.y = bb[1];
                    var planeAt = this.body.children.indexOf(sp);
                    this.body.removeChild(sp);
                    this.body.addChildAt(plane, planeAt);
                    var buf = plane.geometry.getBuffer('aVertexPosition');
                    layer.mesh = plane;
                    layer.tex = tex;
                    layer.buf = buf;
                    layer.base = Float32Array.from(buf.data);
                    layer.box = bb;
                }
                return layer;
            }
            return {
                file: f, sprite: sp,
                breast: !!(cfg && cfg.breast && cfg.breast.match.test(f)),
                hand: !!(cfg && cfg.hand && cfg.hand.match.test(f)),
                cock: cm ? cm[1] : null
            };
        }, this);
    };
    function manifestLayer(n, file) {
        var m = BP.loadManifest(n);
        for (var i = 0; i < (m.layers || []).length; i++) if (m.layers[i].file === file) return m.layers[i];
        return null;
    }
    function roleOf(cfg, n, f) {
        if (staticPiece(n, f) || cfg.still.test(f)) return 'still';
        if (cfg.kind === 'press') {
            if (cfg.cockIn.test(f)) return 'cockIn';
            if (cfg.tease.test(f)) return 'tease';
        } else if (cfg.kind === 'squat') {
            if (cfg.hand.match.test(f)) return 'hand';
            if (cfg.cock.match.test(f)) return 'cock';
        } else {
            if (cfg.vaginal.test(f)) return 'vaginal';
            if (cfg.behind.test(f)) return 'behind';
            if (cfg.bulge[f]) return 'bulge';
            if (cfg.anal[f]) return 'anal';
            if (cfg.mouth[f]) return 'mouth';
        }
        return cfg.breast.match.test(f) ? 'breast' : cfg.breast.outfit.test(f) ? 'top' : 'body';
    }
    function staticPiece(n, file) { var l = manifestLayer(n, file); return !!(l && l.static); }
    function layerBox(n, file) { var l = manifestLayer(n, file); return l && l.bbox ? l.bbox : [0, 0, 1440, 810]; }
    function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

    function lerp(r, x) { return r[0] + (r[1] - r[0]) * x; }
    function slotLust(sl) {
        var e = sl && sl.enemy;
        if (!e || !e.orgasmPoint) return 0.5;
        return Math.max(0, Math.min(1, e.pleasure / Math.max(1, e.orgasmPoint())));
    }
    WET.barnStrokeFeel = function (sl) {
        var sp = MOTION.species[sl && sl.species] || { travel: 1, speed: 1, impact: 1 }, L = MOTION.lust, x = slotLust(sl);
        return { travel: sp.travel * lerp(L.travel, x), speed: sp.speed * lerp(L.speed, x), impact: sp.impact * lerp(L.impact, x),
                 depth: (sp.depth || 1) * lerp(L.depth, x) };
    };

    Anim.prototype.thrustTarget = function (cfg) {
        var st = karryn()._wetBarn || {}, sl = st.slots || {}, T = cfg.thrust;
        var back = sl.back, mouth = sl.mouth, want = null;
        var backIn = back && !back.done && !back.withdrawn && (back.phase === 'in' || back.phase === 'deep');
        if (backIn && (back.phase === 'deep' || back.near)) want = T.deep;
        else if (backIn) want = T.inside;
        else if (mouth && !mouth.done && mouth.phase === 'in') want = T.suck;
        if (!want) return { out: 0, period: T.inside.period, back: false, power: 1 };
        var feel = WET.barnStrokeFeel(backIn ? back : mouth);
        if (!backIn) return { out: want.out, period: want.period / Math.sqrt(feel.speed), back: false, power: 1 };
        return { out: want.out * feel.travel, period: want.period / feel.speed, back: true, power: feel.impact };
    };

    Anim.prototype.field = function (x, y, S) {
        var B = S.cfg.body, A = B.anchors, F;
        if (S.horse) F = 1 - Math.max(smooth(640, 800, y), smooth(A.hands[0], A.hands[1], y) * smooth(A.hands[2], A.hands[3], x));
        else F = 1 - Math.max(smooth(A.ground[0], A.ground[1], y),
            smooth(A.feet[0], A.feet[1], y) * (1 - smooth(A.feet[2], A.feet[3], x)),
            smooth(A.hands[0], A.hands[1], y) * smooth(A.hands[2], A.hands[3], x));
        var dx = B.push * S.push * F, dy = 0;
        var C = S.horse ? B.butt.horse : B.butt.normal, ddx = x - C[0], ddy = y - C[1];
        var wb = Math.max(0, 1 - Math.sqrt(ddx * ddx + ddy * ddy) / B.butt.radius);
        wb = wb * wb * F;
        dx += B.butt.x * S.jig * wb;
        dy += B.butt.y * S.jig * wb;
        var wback = smooth(480, 620, x) * (1 - smooth(1000, 1120, x)) * (1 - smooth(330, 420, y)) * F;
        dy += (B.back * S.rock - B.breath * S.inhale) * wback;
        var wh = smooth(1060, 1160, x) * (1 - smooth(320, 420, y)) * F;
        dx += B.head * S.headSwing * wh;
        return [dx, dy];
    };

    Anim.prototype.deform = function (l, fn) {
        var b = l.base, d = l.buf.data, ox = l.box[0], oy = l.box[1];
        for (var i = 0; i < b.length; i += 2) {
            var f = fn(b[i] + ox, b[i + 1] + oy);
            d[i] = b[i] + f[0];
            d[i + 1] = b[i + 1] + f[1];
        }
        l.buf.update();
    };

    Anim.prototype.squatField = function (x, y, S) {
        var B = S.cfg.body;
        var W = smooth(B.torsoX[0], B.torsoX[1], x) * (1 - smooth(B.torsoX[2], B.torsoX[3], x)) * (1 - smooth(B.hips[0], B.hips[1], y));
        if (W <= 0) return [0, 0];
        var up = 0.4 + 0.6 * (1 - smooth(B.chestY, B.hips[1], y)), cy = (y - B.chestY) / B.chestR;
        var dy = (-B.breath * S.inhale * up + B.dip * S.jolt) * W;
        var dx = (x - B.cx) / B.halfW * B.expand * S.inhale * Math.exp(-cy * cy) * W;
        var wh = (1 - smooth(B.neck[0], B.neck[1], y)) * W;
        dy -= B.head * (S.headIn - S.inhale) * wh;
        dx += B.headSway * S.sway * wh;
        return [dx, dy];
    };

    Anim.prototype.pressField = function (x, y, S) {
        var B = S.cfg.body, F = 1 - 0.8 * smooth(B.ground[0], B.ground[1], y);
        var cx = (x - B.crotch[0]) / B.radius, cy = (y - B.crotch[1]) / B.radius, W = Math.exp(-(cx * cx + cy * cy)) * F;
        var dx = -B.dir[0] * B.push * S.push * W, dy = -B.dir[1] * B.push * S.push * W;
        for (var i = 0; i < B.cheeks.length; i++) {
            var c = B.cheeks[i], ddx = x - c.at[0], ddy = y - c.at[1], wb = Math.max(0, 1 - Math.sqrt(ddx * ddx + ddy * ddy) / c.r);
            wb = wb * wb * F;
            dx += c.x * S.jig * wb;
            dy += c.y * S.jig * wb;
        }
        var wl = (1 - smooth(B.legs[0], B.legs[1], y)) * Math.max(1 - smooth(B.legsX[0] - 80, B.legsX[0], x), smooth(B.legsX[1], B.legsX[1] + 80, x));
        dx += (x < 720 ? -1 : 1) * B.leg * S.legSwing * wl;
        var C = B.chest, wc = smooth(C[0] - 40, C[0], x) * (1 - smooth(C[1], C[1] + 40, x)) * smooth(C[2] - 40, C[2], y) * (1 - smooth(C[3], C[3] + 40, y));
        dy -= B.breath * S.inhale * wc;
        var wh = (1 - smooth(230, 300, y)) * smooth(440, 500, x) * (1 - smooth(760, 820, x));
        dx -= B.head * S.headSwing * wh;
        return [dx, dy];
    };

    Anim.prototype.pressThrust = function (cfg, slotKey, dt, t) {
        var st = karryn()._wetBarn || {}, sl = (st.slots || {})[slotKey], T = cfg.thrust;
        var th = (this.thr = this.thr || {})[slotKey] || (this.thr[slotKey] = { amp: 0, period: T.inside.period, ph: slotKey === 'anal' ? T.analLag : 0, impact: -99 });
        var cum = !!(sl && (sl.cutPending || (sl._wetCumUntil && performance.now() / 1000 < sl._wetCumUntil)));
        var on = cum || (sl && !sl.done && !sl.withdrawn && (sl.phase === 'in' || sl.phase === 'deep'));
        var want = on ? (sl.phase === 'deep' || sl.near || cum ? T.deep : T.inside) : null;
        var feel = want ? WET.barnStrokeFeel(sl) : { travel: 1, speed: 1, impact: 1, depth: 1 };
        if (cum && !th.cum) th.cumStart = t;
        th.cum = cum;
        var D = MOTION.depth, overTarget = want ? D.base * feel.depth * (sl.phase === 'deep' || sl.near || cum ? D.deep : 1) : 0;
        var target = cum ? D.cumAmp : want ? want.out * feel.travel : 0, ease = Math.min(1, dt * T.ease * (cum ? 3 : 1));
        th.amp += (target - th.amp) * ease;
        th.power = (th.power || 1) + ((want ? feel.impact : 1) - (th.power || 1)) * ease;
        th.over = (th.over || 0) + (overTarget - (th.over || 0)) * ease;
        th.deep = !!(sl && sl.phase === 'deep' && on);
        th.period += ((want ? want.period / feel.speed : T.inside.period) - th.period) * ease;
        th.ph += dt * TAU / th.period;
        var c = (1 - Math.cos(th.ph)) / 2, inness = 1 - Math.pow(1 - c, T.sharp);
        if (c > 0.97 && !th.hit) { th.hit = true; th.impact = t; }
        if (c < 0.5) th.hit = false;
        th.k = Math.min(1, th.amp / T.inside.out);
        th.inness = inness;
        th.out = th.amp * (1 - inness);
        th.hold = (th.hold || 0) + ((th.cum ? 1 : 0) - (th.hold || 0)) * Math.min(1, dt * 6);
        var free = (th.amp + th.over) * (1 - inness) - th.over, held = -th.over + th.amp * (1 - inness);
        th.pos = free + (held - free) * th.hold;
        th.wob = T.wobble * th.k * Math.sin(th.ph - T.wobbleLag);
        var DP = MOTION.deepPulse, deepNow = !!(sl && sl.phase === 'deep' && (cum || (!sl.done && !sl.withdrawn)));
        if (deepNow && !th.deepNow) th.deepStart = t;
        th.deepNow = deepNow;
        th.pulse = deepNow ? Math.pow(Math.max(0, Math.sin(TAU * (t - (th.deepStart || 0)) / (DP.period[sl.species] || 0.45))), DP.sharp) : 0;
        if (deepNow) { th.out = 0; th.wob = 0; th.pos = 0; th.k = 1; th.inness = DP.body * th.pulse; }
        return th;
    };

    Anim.prototype.animateBalls = function (b, E, th, pos, tx, ty, dt, t) {
        var M = MOTION.balls, I = b.info, ux = E[2], uy = E[3], dx = I.down[0], dy = I.down[1];
        var v = b.prev === null || dt <= 0 ? 0 : (pos - b.prev) / dt;
        b.prev = pos;
        var lagTarget = Math.max(-M.lagMax, Math.min(M.lagMax, -v * M.lag));
        b.lag += (lagTarget - b.lag) * Math.min(1, dt * M.follow);
        var tau = t - (th.impact === undefined ? -99 : th.impact);
        var jig = M.jiggle * (th.power || 1) * th.k * Math.exp(-tau * M.damp) * Math.sin(TAU * M.freq * tau);
        var squash = M.squash * (th.power || 1) * th.k * Math.max(0, th.inness - 0.85) / 0.15;
        var P = M.pulse, pulse = th.cum ? Math.pow(Math.max(0, Math.sin(TAU * (t - (th.cumStart || 0)) / P.period)), P.sharp) : 0;
        var s0 = I.seamMax, s1 = s0 + 0.42 * Math.max(10, I.len - s0);
        var base = b.base, d = b.buf.data, ox = b.box[0], oy = b.box[1];
        for (var i = 0; i < base.length; i += 2) {
            var gx = base[i] + ox, gy = base[i + 1] + oy;
            var rx = gx - I.seam[0], ry = gy - I.seam[1], proj = rx * dx + ry * dy;
            var w = smooth(s0, s1, proj);
            var mx = ux * b.lag + dx * jig - ux * squash * proj, my = uy * b.lag + dy * jig - uy * squash * proj;
            if (pulse) {
                var cx = gx - I.center[0], cy = gy - I.center[1];
                mx += -dx * P.lift * pulse - cx * P.shrink * pulse;
                my += -dy * P.lift * pulse - cy * P.shrink * pulse;
            }
            d[i] = base[i] + w * mx;
            d[i + 1] = base[i + 1] + w * my;
        }
        b.buf.update();
        b.mesh.x = ox + tx;
        b.mesh.y = oy + ty;
    };

    Anim.prototype.animatePress = function (cfg, t) {
        var dt = Math.min(0.1, Math.max(0, t - (this.lastT || t)));
        this.lastT = t;
        var B = cfg.body, Br = cfg.breast, P = this.pressThrust(cfg, 'pussy', dt, t), A = this.pressThrust(cfg, 'anal', dt, t);
        var k = Math.max(P.k, A.k), lead = P.k >= A.k ? P : A, impact = Math.max(P.impact, A.impact), tau = t - impact;
        var power = Math.max(P.k ? P.power : 0, A.k ? A.power : 0) || 1;
        var S = {
            cfg: cfg, push: (P.inness * P.k * (P.power || 1) + A.inness * A.k * 0.8 * (A.power || 1)),
            jig: power * k * Math.exp(-tau * B.damp) * Math.sin(TAU * B.freq * tau),
            legSwing: k * Math.sin(lead.ph - B.legLag), headSwing: k * Math.sin(lead.ph - B.headLag), inhale: rise(t, cfg.period)
        };
        var self = this, clothed = this.layers.some(function (l) { return l.role === 'top'; }) ? Br.clothed : 1;
        var breastFn = function (gx, gy) {
            var f = self.pressField(gx, gy, S), v = 1 - smooth(Br.top, Br.base, gy), ph = lead.ph - Br.lag;
            f[0] += clothed * Br.sway * k * v * Math.sin(ph);
            f[1] += clothed * Br.bounce * k * v * (0.5 - 0.5 * Math.cos(ph));
            return f;
        };
        var bodyFn = function (gx, gy) { return self.pressField(gx, gy, S); };
        var tz = cfg.tease3, slide = tz.out * Math.sin(TAU * t / tz.period);
        this.body.x = 0; this.body.y = 0; this.body.scale.x = 1; this.body.scale.y = 1; this.body.rotation = 0;
        this.layers.forEach(function (l) {
            if (l.role === 'sink') {
                var ts = l.slot === 'anal' ? A : P, Es = l.entry, as = self.pressField(Es[0], Es[1], S);
                var pos = ts.pos !== undefined ? ts.pos : ts.out;
                var tx = Math.round(as[0] + Es[2] * pos - Es[3] * ts.wob), ty = Math.round(as[1] + Es[3] * pos + Es[2] * ts.wob);
                l.sprite.x = tx; l.sprite.y = ty;
                l.maskSprite.x = as[0]; l.maskSprite.y = as[1];
                if (l.rim) { l.rim.x = as[0]; l.rim.y = as[1]; }
                if (l.balls) self.animateBalls(l.balls, Es, ts, pos, tx, ty, dt, t);
                return;
            }
            if (l.role === 'cockIn' && l.mesh) {
                var th = l.slot === 'anal' ? A : P, E = l.entry, at = self.pressField(E[0], E[1], S);
                if (th.deepNow && l.file.indexOf('_inside_deep_') >= 0) {
                    var DP = MOTION.deepPulse, pu = th.pulse, DB = DP.balls, sk = sinkInfo(3), dI = sk && sk._deep && sk._deep[l.file];
                    self.deform(l, function (gx, gy) {
                        var rx = gx - E[0], ry = gy - E[1], sa = rx * E[2] + ry * E[3], tp = -rx * E[3] + ry * E[2];
                        var w = smooth(0, E[4], sa), sw = Math.max(-DP.swellMax, Math.min(DP.swellMax, tp * DP.swell)) * pu * w;
                        var dx = -E[2] * DP.push * pu * w - E[3] * sw, dy = -E[3] * DP.push * pu * w + E[2] * sw;
                        if (dI) {
                            var bx = gx - dI.center[0], by = gy - dI.center[1], dist = Math.sqrt(bx * bx + by * by);
                            var wb = 1 - smooth(dI.r * DB.inner, dI.r * DB.outer, dist);
                            dx += (-bx * DB.shrink - E[2] * DB.lift) * pu * wb;
                            dy += (-by * DB.shrink - E[3] * DB.lift) * pu * wb;
                        }
                        return [at[0] + dx, at[1] + dy];
                    });
                    return;
                }
                self.deform(l, function (gx, gy) {
                    var w = smooth(0, E[4], (gx - E[0]) * E[2] + (gy - E[1]) * E[3]);
                    return [at[0] * (1 - w) + (E[2] * th.out - E[3] * th.wob) * w, at[1] * (1 - w) + (E[3] * th.out + E[2] * th.wob) * w];
                });
                return;
            }
            if (l.role === 'tease') { place(l.sprite, 0, 0, 1, 1, 0, 0); l.sprite.x = B.dir[0] * slide; l.sprite.y = B.dir[1] * slide; return; }
            if (!l.mesh) { place(l.sprite, 0, 0, 1, 1, 0, 0); return; }
            self.deform(l, l.role === 'breast' || l.role === 'top' ? breastFn : bodyFn);
        });
    };

    Anim.prototype.animateSquat = function (cfg, t) {
        var dt = Math.min(0.1, Math.max(0, t - (this.lastT || t)));
        this.lastT = t;
        var st = karryn()._wetBarn || {}, P = cfg.period, B = cfg.body, Br = cfg.breast, K = cfg.bounce, H = cfg.hand, C = cfg.cock;
        this.strokeK = (this.strokeK || 0) + ((st.stroking ? 1 : 0) - (this.strokeK || 0)) * Math.min(1, dt * 3);
        var bt = t - this.bounceAt, env = 0, osc = 0;
        if (bt >= 0 && bt < K.time) { var left = 1 - bt / K.time; env = left * left; osc = Math.sin(TAU * bt / K.period); }
        var hm = st.stroking ? H.stroke : H.idle;
        var S = {
            cfg: cfg, inhale: rise(t, P), headIn: rise(t, P, B.headLag), sway: Math.sin(TAU * t / (P * 1.6)),
            jolt: env * Math.max(0, osc), env: env, bt: bt, stroke: this.strokeK * Math.sin(TAU * t / H.stroke.period)
        };
        var self = this, handRot = RAD * hm.deg * Math.sin(TAU * t / hm.period), hc = Math.cos(handRot), hs = Math.sin(handRot);
        var clothed = this.layers.some(function (l) { return l.role === 'top'; }) ? Br.clothed : 1, inLag = rise(t, P, Br.lag);
        var breastFn = function (gx, gy) {
            var f = self.squatField(gx, gy, S), v = Math.max(0, Math.min(1, (gy - Br.attach) / (Br.bottom - Br.attach)));
            var side = gx < B.cx ? -1 : 1, jig = S.env * Math.sin(TAU * S.bt / K.period - Br.wave * v);
            f[0] += clothed * (side * Br.spread * S.inhale * v + side * Br.sway * jig * Math.pow(v, 1.6));
            f[1] += clothed * (Br.breath * (S.inhale - inLag) * v + Br.bounce * jig * Math.pow(v, 1.4) + Br.stroke * S.stroke * Math.pow(v, 1.6));
            return f;
        };
        var bodyFn = function (gx, gy) { return self.squatField(gx, gy, S); };
        var handFn = function (gx, gy) {
            var px = gx - H.pivot[0], py = gy - H.pivot[1];
            var dx = H.pivot[0] + hc * px - hs * py - gx, dy = H.pivot[1] + hs * px + hc * py - gy;
            var w = 1 - smooth(H.attach[0], H.attach[1], Math.sqrt(px * px + py * py));
            if (w > 0) { var f = self.squatField(gx, gy, S); dx += f[0] * w; dy += f[1] * w; }
            return [dx, dy];
        };
        var files = this.key;
        var cc = files.indexOf('_cock_eyaculation') >= 0 ? C.cum : files.indexOf('_cock_veins') >= 0 ? C.near : C.idle;
        var grow = 1 + cc.grow * rise(t, cc.period);
        this.body.x = 0; this.body.y = 0; this.body.scale.x = 1; this.body.scale.y = 1; this.body.rotation = 0;
        this.layers.forEach(function (l) {
            if (l.role === 'cock' && l.cock) { var r = C.root[l.cock]; place(l.sprite, r[0], r[1], grow, grow, 0, 0); return; }
            if (!l.mesh) { place(l.sprite, 0, 0, 1, 1, 0, 0); return; }
            self.deform(l, l.role === 'hand' ? handFn : l.role === 'breast' || l.role === 'top' ? breastFn : bodyFn);
        });
    };

    Anim.prototype.animateThrust = function (cfg, t) {
        var dt = Math.min(0.1, Math.max(0, t - (this.lastT || t)));
        this.lastT = t;
        var target = this.thrustTarget(cfg), T = cfg.thrust, ease = Math.min(1, dt * T.ease);
        this.amp = (this.amp || 0) + (target.out - (this.amp || 0)) * ease;
        this.power = (this.power || 1) + ((target.power || 1) - (this.power || 1)) * ease;
        this.period = (this.period || target.period) + (target.period - (this.period || target.period)) * ease;
        this.ph = (this.ph || 0) + dt * TAU / this.period;
        var c = (1 - Math.cos(this.ph)) / 2;
        var inness = 1 - Math.pow(1 - c, T.sharp);
        if (c > 0.97 && !this.hit) { this.hit = true; this.impact = t; }
        if (c < 0.5) this.hit = false;
        var out = this.amp * (1 - inness);
        var bk = ((karryn()._wetBarn || {}).slots || {}).back, DPp = MOTION.deepPulse, bDeep = !!(bk && bk.phase === 'deep');
        if (bDeep && !this.deepNow) this.deepStart = t;
        this.deepNow = bDeep;
        var pulse2 = bDeep ? Math.pow(Math.max(0, Math.sin(TAU * (t - (this.deepStart || 0)) / (DPp.period[bk.species] || 0.6))), DPp.sharp) : 0;
        out -= DPp.push2 * pulse2;
        var k = Math.min(1, this.amp / T.deep.out);
        var Bt = cfg.body.butt, tau = t - (this.impact === undefined ? -99 : this.impact);
        var S = {
            cfg: cfg, horse: this.key.indexOf('bodybase_horseman') >= 0 || this.key.indexOf('bodybase_blowjob_horseman') >= 0,
            push: inness * k * this.power,
            jig: this.power * k * Math.exp(-tau * Bt.damp) * Math.sin(TAU * Bt.freq * tau),
            rock: Math.sin(this.ph) * k,
            inhale: rise(t, cfg.period),
            headSwing: Math.sin(this.ph - cfg.body.headLag) * k
        };
        var self = this, Br = cfg.breast;
        var clothed = this.layers.some(function (l) { return l.role === 'top'; }) ? Br.clothed : 1;
        var breastExtra = function (gx, gy) {
            var v = Math.max(0, Math.min(1, (gy - Br.attach) / (Br.bottom - Br.attach)));
            var ph = self.ph - Br.lag - Br.wave * v;
            return [
                clothed * (Br.sway * k * Math.pow(v, 1.6) * Math.sin(ph)),
                clothed * (Br.bounce * k * Math.pow(v, 1.4) * Math.sin(ph * 2) * 0.5 - Br.breath * S.inhale * v)
            ];
        };
        var mouthOut = target.back ? T.mouthOut * k * (1 - inness) : out;
        this.body.x = 0; this.body.y = 0; this.body.scale.x = 1; this.body.scale.y = 1; this.body.rotation = 0;
        this.layers.forEach(function (l) {
            var sp = l.sprite, at;
            if (l.deep2 && l.mesh) {
                var D2 = l.deep2, DB2 = MOTION.deepPulse.balls, tx2 = 0, ty2 = 0, inX = 0, inY = 0;
                if (l.role === 'vaginal') { var ax2 = cfg.axis[l.file] || [0.9, 0.45]; tx2 = -out * ax2[0]; ty2 = -out * ax2[1]; inX = ax2[0]; inY = ax2[1]; }
                else if (cfg.anal[l.file]) { var A2 = cfg.anal[l.file], f2 = self.field(A2[2], A2[3], S); tx2 = f2[0]; ty2 = f2[1]; }
                self.deform(l, function (gx, gy) {
                    var bx = gx - D2.center[0], by = gy - D2.center[1], dist = Math.sqrt(bx * bx + by * by);
                    var wb = (1 - smooth(D2.r * DB2.inner, D2.r * DB2.outer, dist)) * pulse2;
                    return [tx2 + (-bx * DB2.shrink + inX * DB2.lift) * wb, ty2 + (-by * DB2.shrink + inY * DB2.lift) * wb];
                });
                return;
            }
            switch (l.role) {
                case 'still': place(sp, 0, 0, 1, 1, 0, 0); return;
                case 'behind': place(sp, 0, 0, 1, 1, 0, 1.5 * Math.sin(TAU * t / 1.7)); return;
                case 'vaginal':
                    var ax = cfg.axis[l.file] || [0.9, 0.45];
                    place(sp, 0, 0, 1, 1, 0, 0);
                    sp.x = -out * ax[0]; sp.y = -out * ax[1];
                    return;
                case 'anal':
                    var A = cfg.anal[l.file], len = Math.max(1, A[1] - A[0]);
                    at = self.field(A[2], A[3], S);
                    place(sp, A[1], 0, 1 + out * T.analOut / len, 1, 0, 0);
                    sp.x += at[0]; sp.y += at[1];
                    return;
                case 'mouth':
                    var M = cfg.mouth[l.file];
                    at = self.field(M[0], M[1], S);
                    place(sp, 0, 0, 1, 1, 0, 0);
                    sp.x = mouthOut + at[0]; sp.y = at[1];
                    return;
                case 'bulge':
                    var G = cfg.bulge[l.file], kk = out * G.follow;
                    at = self.field(G.at[0], G.at[1], S);
                    place(sp, 0, 0, 1, 1, 0, 0);
                    sp.x = -kk * G.axis[0] + at[0]; sp.y = -kk * G.axis[1] + at[1];
                    return;
                default:
                    if (l.mesh) self.deform(l, l.role === 'breast' || l.role === 'top' ? function (gx, gy) { var f = self.field(gx, gy, S), e = breastExtra(gx, gy); return [f[0] + e[0], f[1] + e[1]]; } : function (gx, gy) { return self.field(gx, gy, S); });
                    else { place(sp, 0, 0, 1, 1, 0, 0); var fb = self.field(720, 400, S); sp.x = fb[0]; sp.y = fb[1]; }
            }
        });
    };
    Anim.prototype.animate = function (n) {
        var cfg = MOTION[n];
        if (!cfg || !MOTION.enabled) return;
        if (cfg.mesh) { if (cfg.kind === 'squat') this.animateSquat(cfg, now() - this.start); else if (cfg.kind === 'press') this.animatePress(cfg, now() - this.start); else this.animateThrust(cfg, now() - this.start); return; }
        var t = now() - this.start, P = cfg.period;
        place(this.body, cfg.breath.pivot[0], cfg.breath.pivot[1], 1, 1 + cfg.breath.stretch * rise(t, P), 0);
        var B = cfg.breast, K = cfg.bounce, env = 0, osc = 0;
        var bt = t - this.bounceAt;
        if (K && bt >= 0 && bt < K.time) {
            var left = 1 - bt / K.time;
            env = left * left;
            osc = Math.sin(TAU * bt / K.period);
        }
        var inhale = rise(t, P, B.lag);
        var rot = RAD * (K ? K.deg * env * osc : 0) - RAD * B.deg * inhale;
        var dy = -B.lift * inhale - (K ? K.lift * env * Math.abs(osc) : 0);
        var H = cfg.hand, C = cfg.cock, st = karryn()._wetBarn || {};
        var handRot = 0;
        if (H) {
            var hm = st.stroking ? H.stroke : H.idle;
            handRot = RAD * hm.deg * Math.sin(TAU * t / hm.period);
        }
        var cockMode = null;
        if (C) {
            var files = this.key;
            var cc = files.indexOf('_cock_eyaculation') >= 0 ? C.cum : files.indexOf('_cock_veins') >= 0 ? C.near : C.idle;
            cockMode = 1 + cc.grow * rise(t, cc.period);
        }
        this.layers.forEach(function (l) {
            if (l.breast) place(l.sprite, B.pivot[0], B.pivot[1], 1, 1, rot, dy);
            else if (l.hand) place(l.sprite, H.pivot[0], H.pivot[1], 1, 1, handRot, 0);
            else if (l.cock && cockMode) { var r = C.root[l.cock]; place(l.sprite, r[0], r[1], cockMode, cockMode, 0, 0); }
        });
    };
    Anim.prototype.bounce = function () { this.bounceAt = now() - this.start; };

    WET.BarnMotion = {
        bounce: function () {
            var ss = SceneManager._scene && SceneManager._scene._spriteset;
            if (ss && ss._wetBarnAnim) ss._wetBarnAnim.bounce();
        }
    };

    var _update = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _update.apply(this, arguments);
        var tachie = this._tachieSprite, a = karryn();
        var n = a && BP.isBarnPose(a.poseName) ? BP.poseNumber(a.poseName) : 0;
        var on = !!(tachie && tachie.parent && n && MOTION[n] && MOTION.enabled);
        if (!on) {
            if (this._wetBarnAnim) { this._wetBarnAnim.destroy(); this._wetBarnAnim = null; }
            if (tachie && tachie._wetHiddenByAnim) { tachie.opacity = tachie._wetHiddenByAnim; tachie._wetHiddenByAnim = 0; }
            return;
        }
        var anim = this._wetBarnAnim || (this._wetBarnAnim = new Anim(this, tachie));
        var parent = tachie.parent, want = parent.children.indexOf(tachie) + 1;
        if (parent.children.indexOf(anim.root) !== want) { parent.removeChild(anim.root); parent.addChildAt(anim.root, parent.children.indexOf(tachie) + 1); }
        anim.sync(a, n);
        if (!anim.key) return;
        if (!tachie._wetHiddenByAnim) tachie._wetHiddenByAnim = tachie.opacity || 255;
        var offs = a.getBattlePoseOffetArray ? a.getBattlePoseOffetArray() : [0, 0];
        var ox = Number(a.tachieOffsetX) || 0, oy = Number(a.tachieOffsetY) || 0;
        anim.root.x = tachie.x + ox + offs[0];
        anim.root.y = tachie.y + oy + offs[1];
        anim.root.scale.x = tachie.scale.x;
        anim.root.scale.y = tachie.scale.y;
        anim.root.visible = tachie.visible !== false && !tachie._hidden;
        anim.root.opacity = tachie._wetHiddenByAnim;
        tachie.opacity = 0;
        anim.animate(n);
    };
})();
