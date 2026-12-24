// by DragnaStudios
(function () {
    if (!window.PIXI || !PIXI.SimplePlane || !Scene_Title.prototype.createTitleSprite) return;
    var TAU = Math.PI * 2, RAD = Math.PI / 180, W = 1440, H = 810;

    var M = WET.TITLE_MOTION = {
        enabled: true,
        cell: 24,
        period: 4.4,
        rise: 3.2,
        wind: { period: 3.1 },
        normal: {
            rise: [430, 790], side: [640, 1050],
            rigid: { from: [605, 340], dir: [0.808, 0.589], x: [470, 600], d: [-75, -45, 100, 150], free: [715, 780], pivot: [540, 300], deg: 0.17, lag: 0.6 },
            sway: { pivot: [440, 810], deg: 0.22, period: 7.2 },
            head: { c: [385, 130], r: [190, 170], pivot: [370, 250], deg: 0.4, period: 6.1 },
            chest: { c: [330, 330], r: [230, 150], expand: 1.6 },
            breast: {
                kcup: { c: [265, 445], r: [230, 185], y: 3.6, x: 1.3 },
                hcup: { c: [270, 420], r: [185, 150], y: 2.6, x: 1 },
                pcup: { c: [230, 520], r: [300, 240], y: 4.6, x: 1.6 }
            },
            hair: { y: [125, 245], amp: 2.6 },
            wave: [
                { layer: 'body', x: [605, 718, 724, 745], y: [255, 280, 330, 348], dx: 0.6, dy: 5.5, speed: 1.6, len: 150 },
                { layer: 'body', x: [640, 707, 712, 740], y: [560, 590, 655, 680], dx: 0.8, dy: 3.4, speed: 1.9, len: 120 }
            ],
            light: { at: [985, 140], r: [520, 330], tint: 0xfff0ff, alpha: [0.1, 0.3] }
        },
        ce: {
            rise: [440, 800], side: [620, 900],
            sway: { pivot: [480, 810], deg: 0.2, period: 7.2 },
            head: { c: [400, 120], r: [180, 170], pivot: [385, 225], deg: 0.4, period: 6.1 },
            chest: { c: [360, 320], r: [220, 150], expand: 1.5 },
            breast: {
                kcup: { c: [300, 450], r: [210, 160], y: 3.6, x: 1.3 },
                hcup: { c: [320, 420], r: [180, 140], y: 2.6, x: 1 },
                pcup: { c: [280, 490], r: [290, 200], y: 4.6, x: 1.6 }
            },
            hair: { y: [130, 250], amp: 2.6 },
            wave: [
                { layer: 'hat', x: [400, 648, 660, 690], y: [300, 330, 900, 1000], dx: 0.8, dy: 6, speed: 1.6, len: 210 },
                { layer: 'body', x: [715, 855, 862, 890], y: [440, 458, 545, 565], dx: 0.9, dy: 4.2, speed: 1.9, len: 120 }
            ],
            light: { at: [330, 320], r: [760, 620], tint: 0xffb27a, alpha: [0.05, 0.17] }
        },
        fog: { count: 5, tint: 0x9a6ad0, alpha: 0.075, speed: 9 },
        particles: {
            back: { ember: 34, dust: 26, bokeh: 0 },
            front: { ember: 18, dust: 8, bokeh: 6 },
            colors: [0xff4fd8, 0xc44dff, 0x9a5cff, 0xff8ae6]
        },
        logo: {
            intro: { delay: 0.35, time: 0.75, scale: 0.16, flash: 0.6, tasks: 0.55, tasksTime: 0.6 },
            glint: { first: 1.35, every: 7.5, time: 1.1, width: 150, alpha: 0.75 },
            pulse: { period: 3.2, alpha: [0.12, 0.62], blur: 11 },
            borders: { period: 5.2, alpha: [0.06, 0.15] }
        }
    };

    function now() { return performance.now() / 1000; }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
    function gauss(x, y, c, r) { var a = (x - c[0]) / r[0], b = (y - c[1]) / r[1]; return Math.exp(-(a * a + b * b)); }
    function between(a, b) { return a + Math.random() * (b - a); }
    function outCubic(t) { t = 1 - clamp(t, 0, 1); return 1 - t * t * t; }
    function nameOf(sprite) {
        var b = sprite && sprite.bitmap, url = b && (b._url || b.url) || '';
        try { return decodeURIComponent(url); } catch (e) { return url; }
    }

    var glowTex = null;
    function glowTexture() {
        if (glowTex && glowTex.baseTexture && !glowTex.baseTexture.destroyed) return glowTex;
        var c = document.createElement('canvas'), n = 128;
        c.width = c.height = n;
        var g = c.getContext('2d'), grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
        for (var i = 0; i <= 10; i++) {
            var k = 1 - i / 10;
            grad.addColorStop(i / 10, 'rgba(255,255,255,' + (k * k * (3 - 2 * k)).toFixed(4) + ')');
        }
        g.fillStyle = grad;
        g.fillRect(0, 0, n, n);
        glowTex = PIXI.Texture.from(c);
        return glowTex;
    }
    function glow(tint, w, h) {
        var s = new PIXI.Sprite(glowTexture());
        s.anchor.set(0.5);
        s.tint = tint;
        s.blendMode = PIXI.BLEND_MODES.ADD;
        s.width = w;
        s.height = h === undefined ? w : h;
        return s;
    }
    function canvasTexture(bitmap, paint) {
        var c = document.createElement('canvas');
        c.width = bitmap.width;
        c.height = bitmap.height;
        paint(c.getContext('2d'), bitmap._image || bitmap._canvas, c);
        return PIXI.Texture.from(c);
    }
    function glintTexture() {
        var c = document.createElement('canvas');
        c.width = 128; c.height = 8;
        var g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 128, 0);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.5, 'rgba(255,255,255,1)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 8);
        return PIXI.Texture.from(c);
    }

    function Figure(scene) {
        var ce = /Background_CE/.test(nameOf(scene._backgroundSprite));
        var cup = (/_(kcup|hcup|pcup)/.exec(nameOf(scene._gameKarrynBodySprite)) || [])[1] || 'kcup';
        this.cfg = ce ? M.ce : M.normal;
        this.breast = this.cfg.breast[cup];
        this.layers = [];
        this.cols = Math.ceil(W / M.cell) + 1;
        this.rows = Math.ceil(H / M.cell) + 1;
        this.start = now() - Math.random() * 10;
        this.add('body', scene._gameKarrynBodySprite);
        this.add('hair', scene._gameKarrynHairSprite);
        this.add('eyes', scene._gameKarrynEyesSprite);
        this.add('hat', scene._gameKarrynHatSprite);
        this.add('pubic', scene._gameKarrynPubicSprite);
        if (this.layers.length) this.prepare();
    }
    Figure.prototype.add = function (key, sprite) {
        var bitmap = sprite && sprite.bitmap;
        if (!bitmap || sprite.parent === null || bitmap.width !== W || bitmap.height !== H) return;
        var plane = new PIXI.SimplePlane(new PIXI.Texture(bitmap.baseTexture), this.cols, this.rows);
        sprite.addChildAt(plane, 0);
        sprite._render = function () {};
        var buf = plane.geometry.getBuffer('aVertexPosition');
        this.layers.push({ key: key, buf: buf, base: Float32Array.from(buf.data) });
    };
    Figure.prototype.prepare = function () {
        var C = this.cfg, b = this.layers[0].base, n = b.length / 2, B = this.breast;
        this.n = n;
        this.out = new Float32Array(n * 2);
        this.w = { up: new Float32Array(n), head: new Float32Array(n), chest: new Float32Array(n), breast: new Float32Array(n), hair: new Float32Array(n), rigid: new Float32Array(n) };
        for (var i = 0; i < n; i++) {
            var x = b[i * 2], y = b[i * 2 + 1];
            this.w.up[i] = (1 - smooth(C.rise[0], C.rise[1], y)) * (1 - smooth(C.side[0], C.side[1], x));
            this.w.head[i] = gauss(x, y, C.head.c, C.head.r);
            this.w.chest[i] = gauss(x, y, C.chest.c, C.chest.r);
            var ex = (x - B.c[0]) / B.r[0], ey = (y - B.c[1]) / B.r[1], r = Math.sqrt(ex * ex + ey * ey);
            this.w.breast[i] = (1 - smooth(0.6, 1.25, r)) * smooth(B.c[1] - B.r[1], B.c[1] + B.r[1] * 0.35, y);
            this.w.hair[i] = smooth(C.hair.y[0], C.hair.y[1], y);
            var R = C.rigid;
            if (R) {
                var q = (y - R.from[1]) * R.dir[0] - (x - R.from[0]) * R.dir[1];
                var band = smooth(R.d[0], R.d[1], q) * (1 - smooth(R.d[2], R.d[3], q));
                this.w.rigid[i] = smooth(R.x[0], R.x[1], x) * Math.max(band, smooth(R.free[0], R.free[1], x));
            }
        }
        this.waves = C.wave.map(function (v) {
            var w = new Float32Array(n);
            for (var i = 0; i < n; i++) {
                var x = b[i * 2], y = b[i * 2 + 1];
                w[i] = smooth(v.x[0], v.x[1], x) * (1 - smooth(v.x[2], v.x[3], x)) * smooth(v.y[0], v.y[1], y) * (1 - smooth(v.y[2], v.y[3], y));
            }
            return { cfg: v, w: w };
        });
    };
    Figure.prototype.update = function (time) {
        if (!this.layers.length) return;
        var C = this.cfg, B = this.breast, w = this.w, t = time - this.start, P = M.period, i, x, y;
        var inhale = (1 - Math.cos(TAU * t / P)) / 2, late = (1 - Math.cos(TAU * t / P - 0.95)) / 2;
        var tilt = RAD * C.sway.deg * Math.sin(TAU * t / C.sway.period);
        var nod = RAD * C.head.deg * Math.sin(TAU * t / C.head.period + 0.8);
        var by = B.y * (inhale - late) * 1.5 + B.y * 0.28 * Math.sin(TAU * t / (P * 0.5) + 0.6);
        var bx = B.x * Math.sin(TAU * t / C.sway.period - 0.9);
        var b = this.layers[0].base, o = this.out, R = C.rigid, arm, ax, ay;
        if (R) {
            arm = RAD * R.deg * Math.sin(TAU * t / C.sway.period - R.lag);
            ax = -(R.pivot[1] - C.sway.pivot[1]) * tilt;
            ay = (R.pivot[0] - C.sway.pivot[0]) * tilt - M.rise * inhale;
        }
        for (i = 0; i < this.n; i++) {
            x = b[i * 2]; y = b[i * 2 + 1];
            var up = w.up[i], hd = w.head[i] * nod;
            o[i * 2] = -(y - C.sway.pivot[1]) * tilt * up - (y - C.head.pivot[1]) * hd
                + (x - C.chest.c[0]) / C.chest.r[0] * C.chest.expand * inhale * w.chest[i] + bx * w.breast[i];
            o[i * 2 + 1] = (x - C.sway.pivot[0]) * tilt * up + (x - C.head.pivot[0]) * hd
                - M.rise * inhale * up + by * w.breast[i];
            var k = w.rigid[i];
            if (k) {
                var rx = ax - (y - R.pivot[1]) * arm, ry = ay + (x - R.pivot[0]) * arm;
                if (y >= H && ry < 0) { rx -= ry * R.dir[0] / R.dir[1]; ry = 0; }
                if (x >= W && rx < 0) { ry -= rx * R.dir[1] / R.dir[0]; rx = 0; }
                o[i * 2] += (rx - o[i * 2]) * k;
                o[i * 2 + 1] += (ry - o[i * 2 + 1]) * k;
            }
        }
        var self = this;
        this.layers.forEach(function (layer) {
            var d = layer.buf.data, base = layer.base;
            var extra = self.waves.filter(function (v) { return v.cfg.layer === layer.key; });
            for (var i = 0; i < self.n; i++) {
                var x = base[i * 2], y = base[i * 2 + 1], dx = o[i * 2], dy = o[i * 2 + 1];
                if (layer.key === 'hair' && w.hair[i]) {
                    dx += C.hair.amp * w.hair[i] * Math.sin(TAU * t / M.wind.period - y / 70 - x / 190);
                }
                for (var k = 0; k < extra.length; k++) {
                    var e = extra[k], q = e.w[i];
                    if (!q) continue;
                    var ph = TAU * t / e.cfg.speed - x / e.cfg.len * Math.PI;
                    dy += e.cfg.dy * q * (Math.sin(ph) * 0.75 + Math.sin(ph * 0.53 + 1) * 0.35);
                    dx += e.cfg.dx * q * Math.cos(ph);
                }
                if (x <= 0 && dx > 0) dx = 0;
                if (y <= 0 && dy > 0) dy = 0;
                if (x >= W && dx < 0) dx = 0;
                if (y >= H && dy < 0) dy = 0;
                d[i * 2] = x + dx;
                d[i * 2 + 1] = y + dy;
            }
            layer.buf.update();
        });
    };

    function Ambient(scene, light) {
        this.back = new PIXI.Container();
        this.front = new PIXI.Container();
        this.start = now() - 60 - Math.random() * 60;
        this.lightCfg = light;
        this.light = glow(light.tint, light.r[0] * 2, light.r[1] * 2);
        this.light.position.set(light.at[0], light.at[1]);
        this.back.addChild(this.light);
        this.fog = [];
        for (var i = 0; i < M.fog.count; i++) {
            var w = between(700, 1150), f = { sprite: glow(M.fog.tint, w, w * 0.42), x: between(0, W), y: between(H * 0.35, H * 0.95), v: M.fog.speed * between(0.6, 1.4) * (i % 2 ? -1 : 1), w: w, ph: Math.random() * TAU };
            this.fog.push(f);
            this.back.addChild(f.sprite);
        }
        this.parts = [];
        this.fill(this.back, M.particles.back);
        this.fill(this.front, M.particles.front);
    }
    Ambient.prototype.fill = function (box, counts) {
        var kinds = { ember: [2.5, 6.5, 14, 34, 8, 26, 0.4, 0.95], dust: [2, 4.5, 2, 8, 12, 40, 0.15, 0.42], bokeh: [30, 78, 4, 11, 10, 34, 0.04, 0.1] };
        for (var kind in counts) for (var i = 0; i < counts[kind]; i++) {
            var k = kinds[kind], colors = M.particles.colors, size = between(k[0], k[1]);
            var tint = kind === 'dust' ? 0xffe9ff : colors[Math.floor(Math.random() * colors.length)];
            var p = {
                sprite: glow(tint, size * (kind === 'bokeh' ? 1 : 2.2)), x: between(0, W), y: between(0, H), vy: between(k[2], k[3]), vx: between(-5, 5),
                sway: between(k[4], k[5]), swayP: between(4, 9), alpha: between(k[6], k[7]), tw: between(1.6, 4.5), ph: Math.random() * TAU
            };
            this.parts.push(p);
            box.addChild(p.sprite);
        }
    };
    Ambient.prototype.update = function (time) {
        var t = time - this.start, L = this.lightCfg, i;
        var flick = 0.5 + 0.28 * Math.sin(t * 1.3) + 0.14 * Math.sin(t * 3.7 + 1) + 0.08 * Math.sin(t * 11.3);
        this.light.alpha = L.alpha[0] + (L.alpha[1] - L.alpha[0]) * clamp(flick, 0, 1);
        for (i = 0; i < this.fog.length; i++) {
            var f = this.fog[i], span = W + f.w, x = ((f.x + f.v * t) % span + span) % span;
            f.sprite.position.set(x - f.w / 2, f.y + 14 * Math.sin(t / 5 + f.ph));
            f.sprite.alpha = M.fog.alpha * (0.65 + 0.35 * Math.sin(t / 3.7 + f.ph));
        }
        for (i = 0; i < this.parts.length; i++) {
            var p = this.parts[i], sy = H + 80, sx = W + 80;
            var y = ((p.y - p.vy * t) % sy + sy) % sy - 40;
            var xx = ((p.x + p.vx * t + p.sway * Math.sin(TAU * t / p.swayP + p.ph)) % sx + sx) % sx - 40;
            p.sprite.position.set(xx, y);
            var edge = smooth(-40, 60, y) * (1 - smooth(H - 60, H + 40, y));
            p.sprite.alpha = p.alpha * edge * (0.62 + 0.38 * Math.sin(TAU * t / p.tw + p.ph));
        }
    };

    function Logo(scene, names, intro) {
        this.bitmaps = names;
        this.intro = intro;
        this.start = now();
        this.root = new PIXI.Container();
        this.borders = new PIXI.Sprite(new PIXI.Texture(names.borders.baseTexture));
        this.root.addChild(this.borders);
        this.root.addChild(new PIXI.Sprite(new PIXI.Texture(names.remtairy.baseTexture)));
        this.halo = new PIXI.Sprite(canvasTexture(names.tasks, function (g, img) {
            g.filter = 'blur(' + M.logo.pulse.blur + 'px)';
            g.drawImage(img, 0, 0);
        }));
        this.halo.blendMode = PIXI.BLEND_MODES.ADD;
        this.main = this.piece(names.logo, [1035, 180]);
        this.tasks = this.piece(names.tasks, [1015, 343]);
        this.root.addChild(this.main.box, this.halo, this.tasks.box);
    }
    Logo.prototype.piece = function (bitmap, center) {
        var box = new PIXI.Container(), art = new PIXI.Sprite(new PIXI.Texture(bitmap.baseTexture));
        var white = canvasTexture(bitmap, function (g, img, c) {
            g.drawImage(img, 0, 0);
            g.globalCompositeOperation = 'source-in';
            g.fillStyle = '#fff';
            g.fillRect(0, 0, c.width, c.height);
        });
        var flash = new PIXI.Sprite(white), mask = new PIXI.Sprite(white), glint = new PIXI.Sprite(glintTexture());
        flash.blendMode = glint.blendMode = PIXI.BLEND_MODES.ADD;
        flash.visible = glint.visible = mask.visible = false;
        glint.anchor.set(0.5);
        glint.width = M.logo.glint.width;
        glint.height = 620;
        glint.rotation = 0.38;
        glint.position.y = center[1];
        box.pivot.set(center[0], center[1]);
        box.position.set(center[0], center[1]);
        box.addChild(art, flash, mask, glint);
        return { box: box, flash: flash, mask: mask, glint: glint, center: center };
    };
    Logo.prototype.sweep = function (piece, k) {
        var on = k > 0 && k < 1;
        piece.glint.visible = piece.mask.visible = on;
        piece.glint.mask = on ? piece.mask : null;
        if (!on) return;
        piece.glint.position.x = 580 + (1500 - 580) * k;
        piece.glint.alpha = M.logo.glint.alpha * Math.sin(Math.PI * k);
    };
    Logo.prototype.enter = function (piece, t, time, scale) {
        var I = M.logo.intro, k = this.intro ? outCubic(t / time) : 1;
        piece.box.alpha = this.intro ? clamp(t / (time * 0.55), 0, 1) : 1;
        piece.box.scale.set(1 + scale * (1 - k));
        var f = this.intro && t > time * 0.45 ? 1 - (t - time * 0.45) / I.flash : 0;
        piece.flash.visible = f > 0 && f <= 1;
        piece.flash.alpha = f > 0 ? f * f * 0.7 : 0;
    };
    Logo.prototype.update = function (time) {
        var L = M.logo, I = L.intro, G = L.glint, t = time - this.start;
        var q = t - I.delay;
        this.enter(this.main, q, I.time, I.scale);
        this.enter(this.tasks, q - I.tasks, I.tasksTime, I.scale * 0.8);
        var g = t - G.first, cycle = g < 0 ? -1 : g % G.every;
        this.sweep(this.main, cycle / G.time);
        this.sweep(this.tasks, (cycle - 0.25) / G.time);
        var p = (1 - Math.cos(TAU * t / L.pulse.period)) / 2;
        this.halo.alpha = this.tasks.box.alpha * (L.pulse.alpha[0] + (L.pulse.alpha[1] - L.pulse.alpha[0]) * p);
        var e = (1 - Math.cos(TAU * t / L.borders.period)) / 2;
        this.borders.alpha = L.borders.alpha[0] + (L.borders.alpha[1] - L.borders.alpha[0]) * e;
    };

    function insertAfter(scene, child, ref) {
        scene.addChildAt(child, scene.children.indexOf(ref) + 1);
    }

    var _createTitleSprite = Scene_Title.prototype.createTitleSprite;
    Scene_Title.prototype.createTitleSprite = function () {
        _createTitleSprite.apply(this, arguments);
        this._wetTitle = null;
        this._wetTitleArt = null;
        if (!M.enabled || !this._gameLogoSprite || !this._backgroundSprite) return;
        this._wetTitleArt = {
            logo: ImageManager.loadTitle2('wet_title_logo'), tasks: ImageManager.loadTitle2('wet_title_tasks'),
            remtairy: ImageManager.loadTitle2('wet_title_remtairy'), borders: ImageManager.loadTitle2('wet_title_borders')
        };
        this._gameLogoSprite.visible = false;
    };

    var _start = Scene_Title.prototype.start;
    Scene_Title.prototype.start = function () {
        _start.apply(this, arguments);
        if (!this._wetTitleArt) return;
        try {
            var back = SceneManager.isPreviousScene(Scene_Options) || SceneManager.isPreviousScene(Scene_Load);
            var fig = new Figure(this), amb = new Ambient(this, fig.cfg.light), logo = new Logo(this, this._wetTitleArt, !back);
            insertAfter(this, amb.back, this._backgroundSprite);
            var top = this._gameKarrynPubicSprite || this._gameKarrynHatSprite || this._gameKarrynEyesSprite;
            insertAfter(this, amb.front, top);
            insertAfter(this, logo.root, this._gameLogoSprite);
            this._wetTitle = [fig, amb, logo];
            this.updateWetTitle();
        } catch (e) {
            console.error('[W.E.T] title', e);
            this._wetTitle = null;
            if (this._gameLogoSprite) this._gameLogoSprite.visible = true;
        }
    };

    Scene_Title.prototype.updateWetTitle = function () {
        if (!this._wetTitle) return;
        var t = now();
        for (var i = 0; i < this._wetTitle.length; i++) this._wetTitle[i].update(t);
    };

    var _update = Scene_Title.prototype.update;
    Scene_Title.prototype.update = function () {
        _update.apply(this, arguments);
        this.updateWetTitle();
    };
})();
