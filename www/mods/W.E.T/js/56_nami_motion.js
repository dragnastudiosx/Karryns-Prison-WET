// by DragnaStudios
(function () {
    var NAMI = WET.Nami;
    if (!NAMI || !NAMI.canvas || !window.PIXI || !PIXI.SimplePlane) return;
    var TAU = Math.PI * 2, RAD = Math.PI / 180;

    var M = WET.NAMI_MOTION = {
        enabled: true, cell: 24, period: 4.6,
        rise: { amount: 1.6, from: 470, to: 700 },
        chest: { y: 420, spread: 120, expand: 0.9, cx: 375, half: 180 },
        breast: { top: 330, full: 470, bottom: 555, end: 600, x: [170, 215, 540, 585], lag: 0.9, follow: 1.4, sway: 0.45, swayPeriod: 2.3 },
        sway: { pivot: [375, 720], deg: 0.25, period: 6.4 }
    };

    function now() { return performance.now() / 1000; }
    function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
    function rise(t, period, lag) { return (1 - Math.cos(TAU * t / period - (lag || 0))) / 2; }

    function field(x, y, S) {
        var R = M.rise, C = M.chest, B = M.breast, W = M.sway, up = 1 - smooth(R.from, R.to, y);
        var th = RAD * W.deg * S.tilt * up;
        var dx = -(y - W.pivot[1]) * th, dy = (x - W.pivot[0]) * th - R.amount * S.inhale * up;
        var cy = (y - C.y) / C.spread, g = Math.exp(-cy * cy) * Math.max(0, 1 - Math.abs(x - C.cx) / (C.half * 1.6));
        dx += (x - C.cx) / C.half * C.expand * S.inhale * g;
        var wb = smooth(B.top, B.full, y) * (1 - smooth(B.bottom, B.end, y)) * smooth(B.x[0], B.x[1], x) * (1 - smooth(B.x[2], B.x[3], x));
        dy += wb * (B.follow * (S.inhale - S.inhaleLag) + B.sway * S.sway);
        return [dx, dy];
    }

    function detach(sprite) {
        var m = sprite._wetNamiMotion;
        if (!m) return;
        if (m.plane.parent) m.plane.parent.removeChild(m.plane);
        m.plane.destroy();
        m.tex.destroy(false);
        delete sprite._render;
        sprite._wetNamiMotion = null;
    }

    function attach(sprite, canvas) {
        var w = canvas.width, h = canvas.height;
        var tex = new PIXI.Texture(canvas.baseTexture, new PIXI.Rectangle(0, 0, w, h));
        var plane = new PIXI.SimplePlane(tex, Math.ceil(w / M.cell) + 1, Math.ceil(h / M.cell) + 1);
        sprite.addChildAt(plane, 0);
        sprite._render = function () {
            if (this.bitmap) { this.bitmap.touch(); this.bitmap.checkDirty(); }
        };
        var buf = plane.geometry.getBuffer('aVertexPosition');
        sprite._wetNamiMotion = { plane: plane, tex: tex, buf: buf, base: Float32Array.from(buf.data), canvas: canvas, start: now() - Math.random() * 10 };
    }

    function step(sprite, canvas) {
        var m = sprite._wetNamiMotion;
        if (m && (m.canvas !== canvas || m.tex.baseTexture !== canvas.baseTexture)) { detach(sprite); m = null; }
        if (!m) { attach(sprite, canvas); m = sprite._wetNamiMotion; }
        var t = now() - m.start, P = M.period;
        var S = {
            inhale: rise(t, P), inhaleLag: rise(t, P, M.breast.lag), sway: Math.sin(TAU * t / M.breast.swayPeriod),
            tilt: Math.sin(TAU * t / M.sway.period)
        };
        var b = m.base, d = m.buf.data;
        for (var i = 0; i < b.length; i += 2) {
            var f = field(b[i], b[i + 1], S);
            d[i] = b[i] + f[0];
            d[i + 1] = b[i + 1] + f[1];
        }
        m.buf.update();
        m.plane.x = -sprite.anchor.x * canvas.width;
        m.plane.y = -sprite.anchor.y * canvas.height;
    }

    var _update = Sprite.prototype.update;
    Sprite.prototype.update = function () {
        _update.apply(this, arguments);
        var canvas = NAMI.canvas();
        var on = M.enabled && canvas && this.bitmap === canvas && canvas.width > 1;
        if (on) step(this, canvas);
        else if (this._wetNamiMotion) detach(this);
    };
})();
