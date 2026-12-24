// by DragnaStudios
(function () {
    var N = WET.Nature, Stable = WET.Stable, Scene = WET.Scene_Stall;
    var BUBBLE = { x: 742, y: 140, width: 330, fontSize: 21, lineHeight: 28, padding: 14, hold: 3.6, fade: 0.45, maxLines: 4 };
    var CARE = ['feed', 'clean', 'pet', 'close', 'train'];

    function natureKey() {
        if (N.isProud()) return 'proud';
        if (N.isNympho() || N.isBroken()) return 'nympho';
        return 'normal';
    }

    function fill(text, token) {
        var sp = token ? token.species : 'dogman';
        var type = (WET.SPECIES_NAME && WET.SPECIES_NAME[sp] || 'creature').toLowerCase();
        var name = token && WET.creatureName ? (WET.creatureName(token) || type) : type;
        return String(text).replace(/\{name\}/g, name).replace(/\{type\}/g, type);
    }

    var SLUT_TIERS = [[125, 'normal_3'], [45, 'normal_2']];
    function tierKeys() {
        var k = natureKey();
        if (k === 'proud') return N.crackRatio() >= 0.5 ? ['proud_cracked', 'proud'] : ['proud'];
        if (k === 'nympho') return ['nympho'];
        var slut = $gameActors.actor(ACTOR_KARRYN_ID).slutLvl || 0, keys = [];
        SLUT_TIERS.forEach(function (t) { if (slut >= t[0]) keys.push(t[1]); });
        return keys.concat(['normal']);
    }

    N.stallLine = function (key, token) {
        var group = ((N.lines().stall || {})[key] || {}), pool = null;
        tierKeys().some(function (k) { pool = group[k] && group[k].length ? group[k] : null; return !!pool; });
        pool = pool || group.normal;
        if (!pool || !pool.length) return null;
        return pool[Math.randomInt(pool.length)].map(function (r) { return fill(r, token); });
    };

    function now() { return performance.now() / 1000; }

    function Sprite_WetBubble() { this.initialize.apply(this, arguments); }
    Sprite_WetBubble.prototype = Object.create(Sprite.prototype);
    Sprite_WetBubble.prototype.constructor = Sprite_WetBubble;

    Sprite_WetBubble.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this, new Bitmap(BUBBLE.width + 24, BUBBLE.lineHeight * BUBBLE.maxLines + BUBBLE.padding * 2 + 8));
        this.x = BUBBLE.x;
        this.y = BUBBLE.y;
        this.opacity = 0;
        this._shownAt = -99;
    };

    Sprite_WetBubble.prototype.wrap = function (text) {
        var b = this.bitmap, words = String(text).split(' '), rows = [], row = '';
        var max = BUBBLE.width - BUBBLE.padding * 2;
        words.forEach(function (w) {
            var test = row ? row + ' ' + w : w;
            if (row && b.measureTextWidth(test) > max) { rows.push(row); row = w; }
            else row = test;
        });
        if (row) rows.push(row);
        return rows.slice(0, BUBBLE.maxLines);
    };

    Sprite_WetBubble.prototype.say = function (rows) {
        var b = this.bitmap, ctx = b.context;
        b.clear();
        b.fontSize = BUBBLE.fontSize;
        b.outlineWidth = 0;
        var lines = this.wrap(rows.join(' '));
        var h = lines.length * BUBBLE.lineHeight + BUBBLE.padding * 2, w = BUBBLE.width;
        var pink = natureKey() === 'nympho', proud = natureKey() === 'proud';
        ctx.save();
        ctx.beginPath();
        var r = 14;
        ctx.moveTo(r, 0);
        ctx.arcTo(w, 0, w, h, r);
        ctx.lineTo(w, 24);
        ctx.lineTo(w + 18, 30);
        ctx.lineTo(w, 40);
        ctx.arcTo(w, h, 0, h, r);
        ctx.arcTo(0, h, 0, 0, r);
        ctx.arcTo(0, 0, w, 0, r);
        ctx.closePath();
        ctx.fillStyle = pink ? 'rgba(60,10,40,0.88)' : proud ? 'rgba(14,20,44,0.9)' : 'rgba(20,20,26,0.88)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = pink ? '#ff8fd0' : proud ? '#9fb8ff' : '#e8e8e8';
        ctx.stroke();
        ctx.restore();
        b.textColor = pink ? '#ffd6ef' : proud ? '#e2ebff' : '#ffffff';
        lines.forEach(function (line, i) {
            b.drawText(line, BUBBLE.padding, BUBBLE.padding + i * BUBBLE.lineHeight, w - BUBBLE.padding * 2, BUBBLE.lineHeight, 'left');
        });
        if (b._setDirty) b._setDirty();
        this._shownAt = now();
    };

    Sprite_WetBubble.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var t = now() - this._shownAt;
        if (t < BUBBLE.fade) this.opacity = Math.round(255 * t / BUBBLE.fade);
        else if (t < BUBBLE.fade + BUBBLE.hold) this.opacity = 255;
        else this.opacity = Math.max(0, Math.round(255 * (1 - (t - BUBBLE.fade - BUBBLE.hold) / BUBBLE.fade)));
    };

    WET.Sprite_Bubble = Sprite_WetBubble;

    var _createBackground = Scene.prototype.createBackground;
    Scene.prototype.createBackground = function () {
        _createBackground.apply(this, arguments);
        this._wetBubble = new Sprite_WetBubble();
        this.addChild(this._wetBubble);
    };

    Scene.prototype.karrynSay = function (rows) {
        if (this._wetBubble && rows && rows.length) this._wetBubble.say(rows);
    };

    Scene.prototype.sayStall = function (key) {
        var stall = Stable.stall(this._stallIndex);
        this.karrynSay(N.stallLine(key, stall && stall.token));
    };

    var _onAction = Scene.prototype.onAction;
    Scene.prototype.onAction = function () {
        var symbol = this._commandWindow.currentSymbol();
        var stall = Stable.stall(this._stallIndex);
        if (symbol === 'name' && stall && stall.token) WET._wetNaming = { stall: this._stallIndex, name: stall.token.name || '' };
        _onAction.apply(this, arguments);
        if (CARE.indexOf(symbol) >= 0 && stall && stall.token && !stall.token.loose) this.sayStall(symbol);
    };

    var _sellConfirm = Scene.prototype.onSellConfirm;
    if (_sellConfirm) {
        Scene.prototype.onSellConfirm = function () {
            this.sayStall('sell');
            return _sellConfirm.apply(this, arguments);
        };
    }

    var _start = Scene.prototype.start;
    Scene.prototype.start = function () {
        _start.apply(this, arguments);
        var stall = Stable.stall(this._stallIndex), naming = WET._wetNaming;
        if (naming && naming.stall === this._stallIndex) {
            WET._wetNaming = null;
            if (stall && stall.token && (stall.token.name || '') !== naming.name) this.sayStall('name');
        } else if (this._arrivalText) {
            this.sayStall('arrive');
        }
    };
})();
