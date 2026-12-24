// by DragnaStudios
(function () {
    var N = WET.Nature;
    var BAR = { width: 360, height: 70, barY: 32, barH: 22, maxCracks: 11, bottom: 24 };

    function status() { return N.lines().status || {}; }

    function heartPath(ctx, cx, cy, s) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * 0.35);
        ctx.bezierCurveTo(cx - s * 1.1, cy - s * 0.35, cx - s * 0.45, cy - s * 1.05, cx, cy - s * 0.45);
        ctx.bezierCurveTo(cx + s * 0.45, cy - s * 1.05, cx + s * 1.1, cy - s * 0.35, cx, cy + s * 0.35);
        ctx.closePath();
    }

    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function seeded(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

    function Sprite_WetPrideBar() { this.initialize.apply(this, arguments); }
    Sprite_WetPrideBar.prototype = Object.create(Sprite.prototype);
    Sprite_WetPrideBar.prototype.constructor = Sprite_WetPrideBar;

    Sprite_WetPrideBar.prototype.initialize = function (fontFace) {
        Sprite.prototype.initialize.call(this, new Bitmap(BAR.width, BAR.height));
        this._fontFace = fontFace;
        this._glow = new Sprite(new Bitmap(BAR.width, BAR.height));
        this._glow.blendMode = PIXI.BLEND_MODES.ADD;
        this.addChild(this._glow);
        this._heart = new Sprite(new Bitmap(64, 64));
        this._heart.anchor.set(0.5);
        this.addChild(this._heart);
        this._sparks = [];
        this._key = '';
        this.refresh();
    };

    Sprite_WetPrideBar.prototype.stateKey = function () {
        var d = N.data();
        return d ? [d.mode, Math.floor(d.crack), d.broken, N.heldPassives()].join('|') : 'none';
    };

    Sprite_WetPrideBar.prototype.refresh = function () {
        this._key = this.stateKey();
        var b = this.bitmap, ctx = b.context, d = N.data() || { mode: 'normal', crack: 0 };
        var mode = d.mode, broken = N.isBroken(), r = N.crackRatio(), st = status();
        b.clear();
        this._glow.bitmap.clear();
        this._heart.bitmap.clear();
        this._heart.visible = false;
        b.fontFace = this._fontFace || b.fontFace;
        b.fontSize = 20;
        b.outlineWidth = 4;
        if (mode === 'normal') {
            b.textColor = '#b8b8c8';
            b.drawText(st.normal || 'Nature: Normal', 0, 0, BAR.width, 30, 'center');
            return;
        }
        if (mode === 'nympho') {
            b.textColor = '#ff8fd8';
            b.drawText(st.nympho || 'Insatiable', 0, 0, BAR.width, 30, 'center');
            this.drawBar(1, true, true);
            this.drawHeart();
            return;
        }
        var stages = st.stages || [];
        var stage = broken ? 4 : Math.min(3, Math.floor(r * 4));
        b.textColor = broken ? '#ff7fd0' : '#ffd6ee';
        b.drawText(broken ? (st.broken || 'Pride Shattered') : (st.proud || 'Pride'), 4, 0, BAR.width / 2, 30, 'left');
        b.textColor = broken ? '#ff7fd0' : r >= 0.75 ? '#ff6fb8' : r >= 0.5 ? '#ff9ccc' : '#e6d3ff';
        var right = stages[stage] || '';
        if (!broken && N.heldPassives() > 0) right += '  (' + N.heldPassives() + ' held)';
        b.drawText(right, BAR.width / 2, 0, BAR.width / 2 - 4, 30, 'right');
        this.drawBar(broken ? 1 : r, broken);
        if (broken) this.drawHeart();
    };

    Sprite_WetPrideBar.prototype.drawBar = function (r, full, smooth) {
        var b = this.bitmap, ctx = b.context, x = 2, y = BAR.barY, w = BAR.width - 4, h = BAR.barH;
        ctx.save();
        roundRect(ctx, x, y, w, h, 8);
        ctx.fillStyle = 'rgba(20,10,30,0.85)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,200,235,0.55)';
        ctx.stroke();
        if (r > 0) {
            ctx.save();
            roundRect(ctx, x, y, w, h, 8);
            ctx.clip();
            var g = ctx.createLinearGradient(x, 0, x + w, 0);
            g.addColorStop(0, '#ffe3f4');
            g.addColorStop(0.5, '#ff8fd0');
            g.addColorStop(1, '#e0006f');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, Math.max(2, w * r), h);
            var shine = ctx.createLinearGradient(0, y, 0, y + h);
            shine.addColorStop(0, 'rgba(255,255,255,0.45)');
            shine.addColorStop(0.5, 'rgba(255,255,255,0)');
            ctx.fillStyle = shine;
            ctx.fillRect(x, y, w * r, h);
            var cracks = smooth ? 0 : full ? BAR.maxCracks : Math.floor(r * BAR.maxCracks);
            var span = Math.max(4, w * r - 16);
            for (var i = 0; i < cracks; i++) {
                var cx = x + 8 + seeded(i) * span, cy = y;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                for (var s = 1; s <= 4; s++) {
                    cx += (seeded(i * 7 + s) - 0.5) * 14;
                    cy = y + (h * s) / 4;
                    ctx.lineTo(cx, cy);
                }
                ctx.lineWidth = 2;
                ctx.strokeStyle = 'rgba(60,0,30,0.85)';
                ctx.stroke();
                ctx.lineWidth = 1;
                ctx.strokeStyle = 'rgba(255,255,255,0.6)';
                ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();
        if (b._setDirty) b._setDirty();
        var gb = this._glow.bitmap, gctx = gb.context;
        gctx.save();
        roundRect(gctx, x, y, w, h, 8);
        gctx.clip();
        gctx.fillStyle = '#ff4fb4';
        gctx.fillRect(x, y, w * Math.max(r, 0.02), h);
        gctx.restore();
        if (gb._setDirty) gb._setDirty();
    };

    Sprite_WetPrideBar.prototype.drawHeart = function () {
        var hb = this._heart.bitmap, ctx = hb.context;
        ctx.save();
        heartPath(ctx, 32, 36, 26);
        var g = ctx.createRadialGradient(26, 26, 2, 32, 32, 30);
        g.addColorStop(0, '#ffe6f6');
        g.addColorStop(0.4, '#ff5cbc');
        g.addColorStop(1, '#b0004f');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
        if (hb._setDirty) hb._setDirty();
        this._heart.x = BAR.width / 2;
        this._heart.y = BAR.barY + BAR.barH / 2;
        this._heart.visible = true;
    };

    Sprite_WetPrideBar.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (this.stateKey() !== this._key) this.refresh();
        var t = performance.now() / 1000, d = N.data();
        if (!d || d.mode === 'normal') { this._glow.opacity = 0; return; }
        var r = d.mode === 'nympho' || N.isBroken() ? 1 : N.crackRatio();
        var speed = 2 + 12 * r, amp = 0.12 + 0.6 * r;
        this._glow.opacity = Math.round(255 * amp * (0.5 + 0.5 * Math.sin(t * speed)));
        if (this._heart.visible) {
            var beat = Math.pow(Math.max(0, Math.sin(t * 5.5)), 6);
            this._heart.scale.set(1 + 0.18 * beat);
            this._heart.rotation = Math.sin(t * 2) * 0.06;
        }
    };

    WET.Sprite_PrideBar = Sprite_WetPrideBar;

    function portraitLeft() {
        var left = typeof WINDOW_MENU_COMMAND_WIDTH === 'number' ? WINDOW_MENU_COMMAND_WIDTH : Graphics.boxWidth - BAR.width - 16;
        return Math.min(left, Graphics.boxWidth - BAR.width);
    }

    var _create = Scene_Menu.prototype.create;
    Scene_Menu.prototype.create = function () {
        _create.apply(this, arguments);
        if (!N.isChosen()) return;
        var win = this._statusWindow, face = win && win.contents ? win.contents.fontFace : null;
        this._wetPrideBar = new Sprite_WetPrideBar(face);
        this.addChild(this._wetPrideBar);
        this.placePrideBar();
    };

    Scene_Menu.prototype.placePrideBar = function () {
        var bar = this._wetPrideBar;
        if (!bar) return;
        var left = portraitLeft();
        bar.x = left + Math.floor((Graphics.boxWidth - left - BAR.width) / 2);
        bar.y = Graphics.boxHeight - BAR.height - BAR.bottom;
    };
})();
