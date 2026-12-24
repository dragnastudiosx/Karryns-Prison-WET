// by DragnaStudios
(function () {
    var CODE = /[\\\x1b]WC\[|[\\\x1b]WFX\[/i;
    var EFFECTS = ['rainbow', 'wave', 'bounce', 'shake', 'pulse', 'fade'];

    function hsv(h) {
        var f = function (n) {
            var k = (n + h / 60) % 6;
            return Math.round(255 * (1 - Math.max(0, Math.min(k, 4 - k, 1))));
        };
        return (f(5) << 16) | (f(3) << 8) | f(1);
    }
    function hexToRgb(s) {
        var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
        if (!m) return null;
        var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
        var n = parseInt(h, 16);
        return [n >> 16, (n >> 8) & 255, n & 255];
    }
    function blend(colors, p) {
        var pos = (p % 1) * colors.length, i = Math.floor(pos), a = colors[i], b = colors[(i + 1) % colors.length], k = pos - i;
        var c = function (n) { return Math.round(a[n] + (b[n] - a[n]) * k); };
        return (c(0) << 16) | (c(1) << 8) | c(2);
    }
    function isActive(fx) { return fx && (fx.effects.length > 0 || fx.colors); }

    function readArgs(textState) {
        var m = /^\[([^\]]*)\]/.exec(textState.text.slice(textState.index));
        if (!m) return [];
        textState.index += m[0].length;
        return m[1].split(',').map(function (s) { return s.trim(); });
    }

    function setColor(win, fx, args) {
        fx.colors = null;
        if (!args.length || args[0] === '0') return win.resetTextColor();
        if (args.length === 1) return win.changeTextColor(args[0]);
        var rgb = args.map(hexToRgb).filter(Boolean);
        if (rgb.length > 1) { fx.colors = rgb; fx.index = 0; }
    }

    function setEffects(fx, args) {
        fx.effects = [];
        fx.index = 0;
        args.forEach(function (arg) {
            var p = arg.split(':'), name = p[0].toLowerCase(), speed = Number(p[1]) || 1;
            if (name === 'ddx') fx.effects.push({ name: 'rainbow', speed: speed }, { name: 'wave', speed: speed });
            else if (EFFECTS.indexOf(name) >= 0) fx.effects.push({ name: name, speed: speed });
        });
    }

    var _escape = Window_Base.prototype.processEscapeCharacter;
    Window_Base.prototype.processEscapeCharacter = function (code, textState) {
        if (code !== 'WC' && code !== 'WFX') return _escape.apply(this, arguments);
        var fx = textState.wetFx = textState.wetFx || { effects: [], colors: null, index: 0 };
        if (code === 'WC') setColor(this, fx, readArgs(textState));
        else setEffects(fx, readArgs(textState));
    };

    function animate(sprite) {
        var d = sprite.wetData, t = Graphics.frameCount, i = d.index;
        var x = d.x, y = d.y, alpha = d.alpha, scale = 1;
        d.effects.forEach(function (e) {
            var f = t * e.speed;
            switch (e.name) {
                case 'rainbow': sprite.tint = hsv((f * 4 + i * 30) % 360); break;
                case 'wave': y += Math.sin(f * 0.1 + i * 0.6) * 3; break;
                case 'bounce': y -= Math.abs(Math.sin(f * 0.08 + i * 0.5)) * 6; break;
                case 'shake': x += (Math.random() - 0.5) * 3; y += (Math.random() - 0.5) * 3; break;
                case 'pulse': scale += Math.sin(f * 0.1 + i * 0.4) * 0.12; break;
                case 'fade': alpha *= 0.65 + 0.35 * Math.sin(f * 0.08 + i * 0.4); break;
            }
        });
        if (d.colors) sprite.tint = blend(d.colors, t / 120 + i * 0.03);
        sprite.x = x; sprite.y = y; sprite.alpha = alpha; sprite.scale.set(scale);
    }

    function updateTransform() {
        animate(this);
        DisposableText.prototype.updateTransform.call(this);
    }

    [Window_Base, Window_Message].forEach(function (cls) {
        var normal = cls.prototype.processNormalCharacter;
        cls.prototype.processNormalCharacter = function (textState) {
            if (!isActive(textState.wetFx) || !canAnimate(this, textState)) return normal.apply(this, arguments);
            drawFxCharacter.call(this, textState);
        };
    });

    function canAnimate(win, textState) {
        return typeof DisposableText === 'function' && !!win.contents && !!(textState.container || win._windowContentsSprite);
    }

    function textStyle(bitmap) {
        if (typeof bitmap.getTextStyle === 'function') return bitmap.getTextStyle();
        return {
            fontFamily: bitmap.fontFace,
            fontSize: bitmap.fontSize,
            fontStyle: bitmap.fontItalic ? 'italic' : 'normal',
            fill: bitmap.textColor,
            stroke: bitmap.outlineColor,
            strokeThickness: bitmap.outlineWidth,
            lineJoin: 'round',
            resolution: 2
        };
    }

    function drawFxCharacter(textState) {
        var fx = textState.wetFx;
        if (this.checkWordWrap(textState)) return this.processNewLine(textState);
        var c = textState.text[textState.index++];
        var w = this.textWidth(c);
        var measuring = this._checkWordWrapMode || (!textState.container && textState.y >= this.contents.height);
        if (c.trim() && !measuring) {
            var style = textStyle(this.contents);
            var tinted = fx.colors || fx.effects.some(function (e) { return e.name === 'rainbow'; });
            if (tinted) style.fill = '#ffffff';
            var sprite = new DisposableText(c, style);
            sprite.name = c;
            sprite.anchor.set(0.5);
            sprite.wetData = {
                index: fx.index++, effects: fx.effects, colors: fx.colors, alpha: this.contents.context ? this.contents.context.globalAlpha : 1,
                x: textState.x + (this.villaA_paddingleft || 0) + w / 2,
                y: Math.floor(textState.y + textState.height / 2)
            };
            sprite.updateTransform = updateTransform;
            (textState.container || this._windowContentsSprite).addChild(sprite);
        }
        textState.x += w;
    }

    var _newPage = Window_Message.prototype.newPage;
    Window_Message.prototype.newPage = function (textState) {
        textState.wetFx = null;
        _newPage.apply(this, arguments);
    };

    var _drawText = Window_Base.prototype.drawText;
    Window_Base.prototype.drawText = function (text, x, y, maxWidth, align, target) {
        if (typeof text !== 'string' || !CODE.test(text)) return _drawText.apply(this, arguments);
        if (typeof this.parseText !== 'function' || !this._windowContentsSprite) {
            var plain = text.replace(/[\\\x1b](WC|WFX)\[[^\]]*\]/gi, '');
            return _drawText.call(this, plain, x, y, maxWidth, align, target);
        }
        var alpha = this.contents.context.globalAlpha;
        var color = this.contents.textColor;
        var rich = this.parseText(text);
        this.contents.textColor = color;
        var w = rich.logicalWidth || 0;
        if (align === 'center') x += (maxWidth - w) / 2;
        else if (align === 'right') x += maxWidth - w;
        rich.position.set(Math.floor(x), Math.floor(y));
        rich.alpha = alpha;
        return (target || this.currentItemContainer || this._windowContentsSprite).addChild(rich);
    };
})();
