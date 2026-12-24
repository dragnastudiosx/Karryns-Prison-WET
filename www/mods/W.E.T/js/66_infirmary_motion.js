// by DragnaStudios
(function () {
    var IP = WET.InfPose, INF = WET.Infirmary;
    var TAU = Math.PI * 2;

    var MOTION = WET.INF_MOTION = {
        enabled: true,
        cell: 24,
        jig: {
            cock: { amp: 6, freq: 3.4, damp: 4.2, lift: 0.35 },
            tent: { amp: 4.5, freq: 3.1, damp: 4.4 },
            breast: { amp: 3.4, freq: 2.6, damp: 3.4 },
            butt: { amp: 5.5, freq: 3.0, damp: 3.8 }
        },
        1: {
            arm: /^right_(handjob|tounch_cock_tip|tounch_cock_tip_sheet_erect_chin|ointment)$/,
            armShadow: /^right_(handjob|tounch_cock_tip|ointmen)_shadow$/,
            patient: /^(backa_|bed_body_shadow|wounds\d|sheet_over_body)/,
            cock: /^(chin_(hard|soft)_|zaa_chin_)/,
            body: /^(bodybase_standing|hair[pby]$|hcup$|kcup$|pcup$|pcup_shadow|left_|right_clipoard|right_clipboardview|right_bandage|right_syringe|right_alcohol|right_pills|right_ok|right_vulgar|eye|mouth_|sweat_|blush|zaa_face_close|zaa_boobs|zaa_wet_1|zaa_crotch|stray_face|stray_boobs|hat)/,
            breast: /^(hcup$|kcup$|pcup$|pcup_shadow|zaa_boobs|stray_boobs|right_clipoard)/,
            arms: {
                right_handjob: { shoulder: [890, 300], hand: [565, 555] },
                right_tounch_cock_tip: { shoulder: [890, 300], hand: [560, 490] },
                right_tounch_cock_tip_sheet_erect_chin: { shoulder: [890, 300], hand: [560, 485] },
                right_ointment: { shoulder: [890, 300], hand: [660, 730] }
            },
            breath: { amp: 0.0032, period: 3.6, pivot: 810, lag: 0.7, breast: 1.2 },
            breastMesh: { attach: 300, bottom: 610, couple: 0.22 },
            belly: { c: [570, 800], r: [320, 200], amp: 3.2, period: 3.4 },
            shaft: { root: 642, tip: 445, hand: 0.5, tipCircle: 0.6, pulse: 4, throb: 0.8 },
            tent: { c: [566, 468], r: 85, hand: 0.6 },
            modes: {
                ointment: { circle: 5, period: 1.4, work: true },
                tent: { dy: 2.2, period: 1.1 },
                tip: { circle: 1.8, period: 0.85 },
                hj_slow: { dy: 9, period: 1.15 },
                hj_fast: { dy: 7, period: 0.42 },
                hj_squeeze: { dy: 3.5, period: 0.85, twist: 1.6 }
            }
        },
        3: {
            head: /^(bodybase_suck_head_animation|hair[pby]$|eyes_|eyebrows_far_|mouth_suck|zaa_face_1|stray_face_close|sweat_1|hat)/,
            tongue: /^tongue_animation/,
            patient: /^(backa_|bed_body_shadow|wounds\d|chin_hard_|zaa_chin_)/,
            breast: /^(hcup$|kcup$|pcup$|hcup_shadow|kcup_shadow|pcup_shadow|zaa_boobs|stray_boobs)/,
            body: /^(bodybase_suck_animation|bodybase_suck__2)/,
            axis: [-0.18, 1],
            follow: 0.28,
            breath: 1.0,
            belly: { c: [560, 840], r: [320, 190], amp: 2.4, period: 3.4 },
            breastMesh: { attach: 560, bottom: 800, sway: 2.4, lag: 0.9 },
            modes: {
                idle: { amp: 1.2, period: 2.6 },
                lick: { amp: 1.4, period: 1.5, tongue: 3.2, tonguePeriod: 0.55 },
                suck1: { amp: 4.5, period: 1.05 },
                swirl: { amp: 3.5, period: 0.95, tongue: 2.6, tonguePeriod: 0.42 },
                suck2: { amp: 7, period: 0.55 },
                deep: { amp: 10, period: 1.6, hold: 0.35 }
            }
        },
        2: {
            body: /^(body_cowgirl_shadow(__\d+)?$|bodybase_cowgirl|h_cup$|k_cup$|pcup$|pubic_hair|zaa_wet_|zaa_crotch|zaa_anaru|zaa_butt|zaa_face|stray_|hair[pby]$|eyes_|eyebrows_|mouth_|sweat_|hat$)/,
            cock: /^(chin_hard_|zaa_chin_)/,
            patient: /^(backa_|wounds\d)/,
            top: 360, bottom: 810,
            belly: { c: [570, 840], r: [320, 160], amp: 1.6, period: 3.4 },
            butt: { c: [[425, 565], [715, 565]], r: [170, 150], spread: 0.3, wobble: 0.7 },
            boobs: { c: [[385, 300], [735, 300]], r: 75, k: 0.8 },
            modes: {
                idle: { dy: 1.6, period: 3.2, wave: 'sin' },
                grind: { dx: 6, dy: 1.5, period: 1.25, wave: 'sin' },
                ride_slow: { dy: 9, period: 1.05, wave: 'abs', hit: 0.8 },
                bounce: { dy: 15, period: 0.5, wave: 'abs', hit: 1.2 },
                hips: { dx: 5, dy: 3, period: 1.0, wave: 'circle' }
            }
        },
        4: {
            still: /^(background|vinetta|arm_handjob_shadow)$/,
            fera: /^mouth_fera_(\d)$/,
            cockP: /^(chin_manko_|zaa_chin_manko_)/,
            cockA: /^(chin_anaru_|zaa_chin_anaru_)/,
            cockM: /^(chin_mouth_|zaa_chin_mouth_)/,
            hj: /^(chin_rightarm_hj_|zaa_chin_hj)/,
            arm: /^(arm_handjob|zaa_rightarm_handjob|[hkp]cup_shadow_handjob)/,
            breast: /^(hcup$|kcup$|pcup$|kcup_shadow|pcup_shadow|zaa_boobs_|stray_boobs)/,
            head: [545, 185],
            rock: [-6, -1.6], wHead: 380, wHip: 1000,
            breath: 0.9,
            boobs: { c: [[600, 265], [470, 430]], r: 115, sway: 3.2, lag: 0.8 },
            thighs: { c: [[980, 210], [1000, 640]], r: 210 },
            P: { lip: [1008, 440], dir: [0.999, -0.04], squeeze: 0.13, near: 90 },
            A: { lip: [1118, 470], dir: [0.999, 0.04], squeeze: 0.13, near: 80 },
            M: { lip: [546, 184], dir: [0.93, -0.37], squeeze: 0.07, near: 30, period: 1.25 },
            H: { hand: [318, 370], r: 165, cut: [395, 470], axis: [0.63, -0.78], amp: 7, cock: 0.3, period: 0.7 },
            modes: {
                still: { period: 1.6, depth: 0 },
                slow: { period: 1.25, depth: 0.65 },
                fuck: { period: 0.82, depth: 1 },
                fast: { period: 0.5, depth: 1.15 }
            }
        }
    };
    IP.animatedSuck = function () { return !!MOTION.enabled; };
    var _rule3 = IP.RULES[3];
    IP.RULES[3] = function (s, a) {
        s.animated = IP.animatedSuck();
        s.suck = s.suck || 'suck1';
        return _rule3.apply(this, arguments);
    };

    function now() { return performance.now() / 1000; }
    function exact(sprite) {
        if (window.Yanfly && Yanfly.Core && Yanfly.Core.Sprite_updateTransform) sprite.updateTransform = Yanfly.Core.Sprite_updateTransform;
        return sprite;
    }
    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
    function baseName(f) { return f.replace(/__\d+$/, ''); }
    function gauss(x, y, c, rx, ry) { var a = (x - c[0]) / rx, b = (y - c[1]) / (ry || rx); return Math.exp(-(a * a + b * b)); }
    function rise(t, period) { return (1 - Math.cos(TAU * t / period)) / 2; }

    function Anim(tachie) {
        this.root = exact(new Sprite());
        this.key = '';
        this.pending = null;
        this.start = now();
        this.layers = [];
        this.hits = {};
        tachie.parent.addChildAt(this.root, tachie.parent.children.indexOf(tachie) + 1);
    }
    Anim.prototype.destroy = function () {
        this.clear();
        if (this.root.parent) this.root.parent.removeChild(this.root);
    };
    Anim.prototype.clear = function () {
        (this.layers || []).forEach(function (l) { if (l.mesh) { l.mesh.destroy(); if (l.tex) l.tex.destroy(false); } });
        this.root.removeChildren();
        this.layers = [];
    };
    Anim.prototype.mesh = function (layer, bitmap, n) {
        if (!(window.PIXI && PIXI.SimplePlane)) return;
        var m = IP.loadManifest(n).byFile[layer.file], bb = m && m.bbox ? m.bbox : [0, 0, 1440, 810];
        var bw = Math.max(2, bb[2] - bb[0]), bh = Math.max(2, bb[3] - bb[1]), cell = MOTION.cell;
        var tex = new PIXI.Texture(bitmap.baseTexture, new PIXI.Rectangle(bb[0], bb[1], bw, bh));
        var plane = new PIXI.SimplePlane(tex, Math.max(2, Math.ceil(bw / cell) + 1), Math.max(2, Math.ceil(bh / cell) + 1));
        plane.x = bb[0]; plane.y = bb[1];
        var at = this.root.children.indexOf(layer.sprite);
        this.root.removeChild(layer.sprite);
        this.root.addChildAt(plane, at);
        var buf = plane.geometry.getBuffer('aVertexPosition');
        layer.mesh = plane; layer.tex = tex; layer.buf = buf; layer.base = Float32Array.from(buf.data); layer.box = bb;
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
    Anim.prototype.hit = function (part, power) {
        var t = now() - this.start, h = this.hits[part];
        if (h && t - h.t < 0.12) { h.p = Math.max(h.p, power); return; }
        this.hits[part] = { t: t, p: power || 1 };
    };
    Anim.prototype.jig = function (part, t) {
        var h = this.hits[part], J = MOTION.jig[part];
        if (!h || !J) return 0;
        var tau = t - h.t;
        if (tau < 0 || tau > 2.5) return 0;
        return h.p * J.amp * Math.exp(-tau * J.damp) * Math.sin(TAU * J.freq * tau);
    };
    Anim.prototype.sync = function (a, n) {
        var files = IP.loadout(a).slice().reverse().map(function (t) { return IP.fileOf(t); }).filter(function (f) { return f; });
        var key = n + ':' + files.join('|');
        if (key !== this.key && (!this.pending || this.pending.key !== key)) {
            var folder = a.getTachieFolderName();
            this.pending = { key: key, n: n, files: files, bitmaps: files.map(function (f) { return ImageManager.loadTachie(f, folder); }) };
        }
        var p = this.pending;
        if (!p || !p.bitmaps.every(function (b) { return b.isReady(); })) return;
        this.pending = null;
        this.key = p.key;
        this.clear();
        var cfg = MOTION[p.n] || {}, self = this;
        this.layers = p.files.map(function (f, i) {
            var sp = exact(new Sprite(p.bitmaps[i]));
            self.root.addChild(sp);
            var b = baseName(f), layer = { file: f, sprite: sp, role: null };
            var bmp = p.bitmaps[i];
            if (p.n === 1) {
                if (cfg.arm.test(b)) { layer.role = 'arm'; layer.arm = cfg.arms[b]; self.mesh(layer, bmp, 1); }
                else if (cfg.armShadow.test(b)) layer.role = 'armShadow';
                else if (cfg.cock.test(b)) { layer.role = 'cock'; self.mesh(layer, bmp, 1); }
                else if (cfg.patient.test(b)) { layer.role = 'patient'; layer.tent = /_erect_chin$/.test(b); self.mesh(layer, bmp, 1); }
                else if (cfg.body.test(b)) {
                    if (cfg.breast.test(b)) { layer.role = 'breast'; self.mesh(layer, bmp, 1); }
                    else layer.role = 'body';
                }
            } else if (p.n === 3) {
                if (cfg.tongue.test(b)) layer.role = 'tongue';
                else if (cfg.head.test(b)) layer.role = 'head';
                else if (cfg.patient.test(b)) { layer.role = 'patient'; self.mesh(layer, bmp, 3); }
                else if (cfg.breast.test(b)) { layer.role = 'breast'; self.mesh(layer, bmp, 3); }
                else if (cfg.body.test(f)) layer.role = 'body';
            } else if (p.n === 4) {
                var fm = cfg.fera.exec(b);
                if (cfg.still.test(b)) layer.role = 'still';
                else if (fm) { layer.role = 'fera'; layer.frame = Number(fm[1]); }
                else if (cfg.cockP.test(b)) { layer.role = 'cock'; layer.hole = cfg.P; layer.key = 'pussy'; self.mesh(layer, bmp, 4); }
                else if (cfg.cockA.test(b)) { layer.role = 'cock'; layer.hole = cfg.A; layer.key = 'anal'; self.mesh(layer, bmp, 4); }
                else if (cfg.cockM.test(b)) { layer.role = 'cock'; layer.hole = cfg.M; layer.key = 'mouth'; self.mesh(layer, bmp, 4); }
                else if (cfg.hj.test(b)) { layer.role = 'hj'; self.mesh(layer, bmp, 4); }
                else if (cfg.arm.test(b)) { layer.role = 'arm'; self.mesh(layer, bmp, 4); }
                else { layer.role = 'body'; layer.breast = cfg.breast.test(b); self.mesh(layer, bmp, 4); }
            } else if (p.n === 2) {
                if (cfg.body.test(f)) { layer.role = 'body'; self.mesh(layer, bmp, 2); }
                else if (cfg.cock.test(b)) { layer.role = 'cock'; self.mesh(layer, bmp, 2); }
                else if (cfg.patient.test(b)) { layer.role = 'patient'; self.mesh(layer, bmp, 2); }
            }
            return layer;
        });
    };

    Anim.prototype.animate = function (n, st) {
        var t = now() - this.start, cfg = MOTION[n];
        if (!cfg) return;
        if (n === 1) this.standing(cfg, st, t);
        else if (n === 3) this.suck(cfg, st, t);
        else if (n === 4) this.group(cfg, st, t);
        else this.cowgirl(cfg, st, t);
    };
    function bellyFn(B, t) {
        var s = B.amp * rise(t, B.period);
        return function (x, y) { return [0, -s * gauss(x, y, B.c, B.r[0], B.r[1])]; };
    }
    Anim.prototype.standing = function (cfg, st, t) {
        var B = cfg.breath, act = INF.data && INF.data.act, hold = INF.data && INF.data.hold, mode = cfg.modes[st.anim] || null;
        if (mode && !act && !mode.work) mode = null;
        if (mode && hold) mode = null;
        var k = B.amp * Math.sin(TAU * t / B.period);
        var piv = B.pivot;
        function breathDy(y, kk) { return -(piv - y) * kk; }
        var sx = 0, sy = 0, ph = 0;
        if (mode) {
            ph = TAU * t / mode.period;
            if (mode.circle) { sx = mode.circle * Math.cos(ph); sy = mode.circle * Math.sin(ph); }
            else { sy = mode.dy * Math.sin(ph); if (mode.twist) sx = mode.twist * Math.sin(ph * 2); }
        }
        var p = st.patient || {}, belly = bellyFn(cfg.belly, t), S = cfg.shaft, T = cfg.tent, BM = cfg.breastMesh;
        var root = belly(570, S.root);
        var jc = this.jig('cock', t), jt = this.jig('tent', t), jb = this.jig('breast', t);
        var hand = mode && !mode.work && !mode.circle ? sy * S.hand : 0;
        var circX = mode && mode.circle && !mode.work ? sx * S.tipCircle : 0, circY = mode && mode.circle && !mode.work ? sy * S.tipCircle : 0;
        var pulse = p.cumming ? S.pulse * Math.pow(Math.max(0, Math.sin(TAU * t / 0.45)), 3) : 0;
        var throb = p.erect && !p.cumming && !mode ? S.throb * Math.pow(Math.max(0, Math.sin(TAU * t / 1.7)), 10) : 0;
        var couple = mode && !mode.work ? (mode.dy || mode.circle || 0) * BM.couple * Math.sin(ph - 0.6) : 0;
        var bLag = B.breast * Math.sin(TAU * t / B.period - B.lag);
        var self = this;
        this.layers.forEach(function (l) {
            if (l.role === 'body') { l.sprite.scale.y = 1 + k; l.sprite.y = piv * -k; }
            else if (l.role === 'breast' && l.mesh) {
                self.deform(l, function (x, y) {
                    var v = smooth(BM.attach, BM.bottom, y);
                    return [jb * 0.25 * v, breathDy(y, k) - bLag * (0.4 + 0.6 * v) + (jb + couple) * v];
                });
            }
            else if (l.role === 'armShadow') { l.sprite.x = sx * 0.8; l.sprite.y = sy * 0.8; }
            else if (l.role === 'arm' && l.mesh && l.arm) {
                var Sh = l.arm.shoulder, H = l.arm.hand, vx = H[0] - Sh[0], vy = H[1] - Sh[1], L2 = vx * vx + vy * vy;
                self.deform(l, function (x, y) {
                    var w = smooth(0.15, 0.85, ((x - Sh[0]) * vx + (y - Sh[1]) * vy) / L2);
                    return [sx * w, sy * w + breathDy(y, k) * (1 - w)];
                });
            }
            else if (l.role === 'cock' && l.mesh) {
                self.deform(l, function (x, y) {
                    var w = smooth(S.root, S.tip, y);
                    return [root[0] + (jc + circX) * w, root[1] + (hand + circY - pulse - throb + jc * MOTION.jig.cock.lift) * w];
                });
            }
            else if (l.role === 'patient' && l.mesh) {
                self.deform(l, l.tent ? function (x, y) {
                    var f = belly(x, y), g = gauss(x, y, T.c, T.r);
                    return [f[0] + jt * g, f[1] + (sy * T.hand - pulse - throb) * g];
                } : belly);
            }
        });
    };
    Anim.prototype.suck = function (cfg, st, t) {
        var held = INF.data && INF.data.hold;
        var m = cfg.modes[held ? 'idle' : st.anim] || cfg.modes[st.suck === 'lick' ? 'lick' : 'suck1'] || cfg.modes.idle;
        var ph = (t % m.period) / m.period, s;
        if (m.hold) s = ph < 0.5 - m.hold / 2 ? smooth(0, 0.5 - m.hold / 2, ph) : ph < 0.5 + m.hold / 2 ? 1 : 1 - smooth(0.5 + m.hold / 2, 1, ph);
        else s = (1 - Math.cos(TAU * ph)) / 2;
        if (s > 0.97 && !this.suckHit) { this.suckHit = true; if (m.amp >= 4) this.hit('breast', m.amp / 9); }
        if (s < 0.5) this.suckHit = false;
        var dx = cfg.axis[0] * m.amp * s, dy = cfg.axis[1] * m.amp * s;
        var br = cfg.breath * Math.sin(TAU * t / 3.0);
        var tx = 0, ty = 0;
        if (m.tongue) { var tp = TAU * t / m.tonguePeriod; ty = m.tongue * (1 - Math.cos(tp)) / 2; tx = m.tongue * 0.35 * Math.sin(tp); }
        var belly = bellyFn(cfg.belly, t), BM = cfg.breastMesh, jb = this.jig('breast', t);
        var sway = BM.sway * (m.amp / 7) * Math.sin(TAU * t / m.period - BM.lag);
        var fx = dx * cfg.follow, fy = dy * cfg.follow + br, self = this;
        this.layers.forEach(function (l) {
            if (l.role === 'head') { l.sprite.x = dx; l.sprite.y = dy + br * 0.4; }
            else if (l.role === 'tongue') { l.sprite.x = dx + tx; l.sprite.y = dy + ty + br * 0.4; }
            else if (l.role === 'body') { l.sprite.x = fx; l.sprite.y = fy; }
            else if (l.role === 'breast' && l.mesh) {
                self.deform(l, function (x, y) {
                    var v = smooth(BM.attach, BM.bottom, y);
                    return [fx + jb * 0.3 * v, fy + (sway + jb) * v];
                });
            }
            else if (l.role === 'patient' && l.mesh) self.deform(l, belly);
        });
    };
    Anim.prototype.cowgirl = function (cfg, st, t) {
        var inside = st.body === 'pussy' || st.body === 'anal';
        var held = INF.data && INF.data.hold;
        var name = held ? 'idle' : st.anim && cfg.modes[st.anim] ? st.anim : st.body === 'view' ? 'grind' : inside ? 'ride_slow' : 'idle';
        if (!inside && (name === 'ride_slow' || name === 'bounce' || name === 'hips')) name = 'grind';
        var m = cfg.modes[name], ph = TAU * t / m.period, ox = 0, oy = 0;
        if (m.wave === 'abs') {
            var a = Math.abs(Math.sin(ph / 2));
            oy = -m.dy * a;
            if (a < 0.08 && this.prevA >= 0.08 && m.hit) { this.hit('butt', m.hit); this.hit('breast', m.hit * 0.7); }
            this.prevA = a;
        } else if (m.wave === 'circle') { ox = m.dx * Math.cos(ph); oy = -m.dy * (1 + Math.sin(ph)) / 2; }
        else { ox = (m.dx || 0) * Math.sin(ph); oy = -(m.dy || 0) * (1 + Math.sin(ph)) / 2; }
        var Bt = cfg.butt, Bb = cfg.boobs;
        var jb = this.jig('butt', t) + (m.wave !== 'abs' && name !== 'idle' ? Bt.wobble * Math.sin(ph * 2) : 0);
        var jr = this.jig('breast', t) * Bb.k;
        var top = cfg.top, bottom = cfg.bottom, self = this;
        var field = function (x, y) {
            var w = smooth(bottom, top, y), fx = ox * w, fy = oy * w;
            if (jb) for (var i = 0; i < 2; i++) {
                var g = gauss(x, y, Bt.c[i], Bt.r[0], Bt.r[1]);
                fy += jb * g; fx += (i ? 1 : -1) * Math.abs(jb) * Bt.spread * g;
            }
            if (jr) for (var j = 0; j < 2; j++) fy += jr * gauss(x, y, Bb.c[j], Bb.r);
            return [fx, fy];
        };
        var still = function () { return [0, 0]; };
        var belly = bellyFn(cfg.belly, t);
        this.layers.forEach(function (l) {
            if (!l.mesh) return;
            if (l.role === 'body') self.deform(l, field);
            else if (l.role === 'cock') self.deform(l, inside ? field : still);
            else if (l.role === 'patient') self.deform(l, belly);
        });
    };

    Anim.prototype.group = function (cfg, st, t) {
        var g = st.gt || {}, m = cfg.modes[g.speed] || cfg.modes.still, D = m.depth;
        var dt = this.gLast === undefined ? 0 : Math.min(0.1, Math.max(0, t - this.gLast));
        this.gLast = t;
        this.gPh = (this.gPh || 0) + dt / m.period;
        this.gPhM = (this.gPhM || 0) + dt / (m.period * cfg.M.period);
        this.gPhH = (this.gPhH || 0) + dt / (m.period * cfg.H.period);
        var wave = function (ph) { return (1 - Math.cos(TAU * ph)) / 2; };
        var pulse = Math.pow(Math.max(0, Math.sin(TAU * t / 0.42)), 3);
        var s = {
            pussy: g.pussy ? wave(this.gPh) * D : 0,
            anal: g.anal ? wave(this.gPh + 0.5) * D : 0,
            mouth: g.mouth ? wave(this.gPhM) * D : 0
        };
        var sH = g.hand ? Math.sin(TAU * this.gPhH) * D : 0;
        if (g.cumming && g.cumming !== 'hand' && g[g.cumming]) s[g.cumming] = 0.9 + 0.25 * pulse;
        if (g.cumming === 'hand') sH = 0.35 * pulse;
        var peak = Math.max(s.pussy, s.anal * 0.8);
        if (peak > 0.93 * D && D > 0 && !this.gHit) { this.gHit = true; this.hit('breast', 0.55 * D); this.hit('butt', 0.5 * D); }
        if (peak < 0.5 * D) this.gHit = false;
        var push = peak * peak, br = cfg.breath * Math.sin(TAU * t / 3.2);
        var jb = this.jig('breast', t), ju = this.jig('butt', t), B = cfg.boobs, Tg = cfg.thighs;
        var sway = B.sway * D * Math.sin(TAU * this.gPh - B.lag) * (g.pussy || g.anal ? 1 : 0);
        function body(x, y) {
            var w = 0.3 + 0.7 * smooth(cfg.wHead, cfg.wHip, x);
            var fy = cfg.rock[1] * push * w + br * (1 - w);
            if (ju) for (var i = 0; i < Tg.c.length; i++) fy += ju * 0.6 * gauss(x, y, Tg.c[i], Tg.r);
            return [cfg.rock[0] * push * w, fy];
        }
        function breast(x, y) {
            var f = body(x, y), k = 0;
            for (var i = 0; i < B.c.length; i++) k += gauss(x, y, B.c[i], B.r);
            return [f[0] + jb * 0.3 * k, f[1] + (jb + sway) * k];
        }
        var H = cfg.H;
        function arm(x, y) {
            var w = gauss(x, y, H.hand, H.r) * (1 - smooth(H.cut[0], H.cut[1], x)), f = body(x, y);
            return [f[0] * (1 - w) + H.axis[0] * H.amp * sH * w, f[1] * (1 - w) + H.axis[1] * H.amp * sH * w];
        }
        var head = body(cfg.head[0], cfg.head[1]), self = this;
        var top = Math.max(1, Math.min(6, g.feraMax || 6));
        var frame = g.mouth && D > 0 ? 1 + Math.round((1 - s.mouth / Math.max(0.01, D)) * (top - 1)) : Math.min(top, g.fera || 2);
        if (g.cumming === 'mouth') frame = 1;
        this.layers.forEach(function (l) {
            if (l.role === 'fera') { l.sprite.visible = l.frame === frame; l.sprite.x = head[0]; l.sprite.y = head[1]; return; }
            if (!l.mesh) return;
            if (l.role === 'body') self.deform(l, l.breast ? breast : body);
            else if (l.role === 'arm') self.deform(l, arm);
            else if (l.role === 'hj') self.deform(l, function () { return [H.axis[0] * H.amp * H.cock * sH, H.axis[1] * H.amp * H.cock * sH]; });
            else if (l.role === 'cock') {
                var C = l.hole, sc = s[l.key] || 0, f0 = body(C.lip[0], C.lip[1]);
                self.deform(l, function (x, y) {
                    var u = (x - C.lip[0]) * C.dir[0] + (y - C.lip[1]) * C.dir[1];
                    var near = 1 - smooth(0, C.near, u), k = Math.max(0, u) * C.squeeze * sc;
                    return [f0[0] * near - C.dir[0] * k, f0[1] * near - C.dir[1] * k];
                });
            }
        });
    };

    MOTION.hit = function (part, power) {
        var ss = SceneManager._scene && SceneManager._scene._spriteset;
        if (ss && ss._wetInfAnim) ss._wetInfAnim.hit(part, power);
    };

    var _update = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _update.apply(this, arguments);
        var tachie = this._tachieSprite, a = karryn();
        var n = a && IP.isInfPose(a.poseName) ? IP.poseNumber(a.poseName) : 0;
        var on = !!(tachie && tachie.parent && MOTION.enabled && MOTION[n] && a._wetInf);
        if (!on) {
            if (this._wetInfAnim) { this._wetInfAnim.destroy(); this._wetInfAnim = null; }
            if (tachie && tachie._wetInfHidden) { tachie.opacity = tachie._wetInfHidden; tachie._wetInfHidden = 0; }
            return;
        }
        var anim = this._wetInfAnim || (this._wetInfAnim = new Anim(tachie));
        var parent = tachie.parent, want = parent.children.indexOf(tachie) + 1;
        if (parent.children.indexOf(anim.root) !== want) { parent.removeChild(anim.root); parent.addChildAt(anim.root, parent.children.indexOf(tachie) + 1); }
        anim.sync(a, n);
        if (!anim.key || anim.key.indexOf(n + ':') !== 0) {
            anim.root.visible = false;
            if (tachie._wetInfHidden) { tachie.opacity = tachie._wetInfHidden; tachie._wetInfHidden = 0; }
            return;
        }
        if (!tachie._wetInfHidden) tachie._wetInfHidden = tachie.opacity || 255;
        var offs = a.getBattlePoseOffetArray ? a.getBattlePoseOffetArray() : [0, 0];
        anim.root.x = tachie.x + (Number(a.tachieOffsetX) || 0) + offs[0];
        anim.root.y = tachie.y + (Number(a.tachieOffsetY) || 0) + offs[1];
        anim.root.scale.x = tachie.scale.x;
        anim.root.scale.y = tachie.scale.y;
        anim.root.visible = tachie.visible !== false && !tachie._hidden;
        anim.root.opacity = tachie._wetInfHidden;
        tachie.opacity = 0;
        anim.animate(n, a._wetInf);
    };
})();
