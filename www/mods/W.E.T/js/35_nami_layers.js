// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var CFG = {
        PICTURE_ID: 60, X: -128, Y: 35,
        PICTURE_NAME: '__WET_Nami',
        FOLDER: 'img/nami/',
        DEFAULTS: { outfit: 'outfit', left_arm: 'hip', right_arm: 'peace', eyes: 'default', eyebrows: 'default',
                    mouth: 'default', glasses: 'normal', hat: true, blush: false, sweat: false, blink: true },
        FORCED_ARMS: { old_outfit: { left_arm: 'relax', right_arm: 'relax' } },
        BLINK_EYES: { 'default': 'concentrated', concentrated: 'concentrated',
                      default_look_right: 'concentrated_default_look_right',
                      concentrated_default_look_right: 'concentrated_default_look_right' },
        BLINK_STEPS: [['half', 3], ['closed', 5], ['half', 3]],
        BLINK_WAIT_MIN: 120, BLINK_WAIT_MAX: 360,
        BLINK_DOUBLE_CHANCE: 0.15, BLINK_DOUBLE_WAIT: 10
    };
    var SLOT_ALIAS = { left: 'left_arm', right: 'right_arm', eyebrow: 'eyebrows' };
    var OUTFIT_ALIAS = { uniform: 'outfit', old: 'old_outfit', nude: null };
    var OPTIONAL = { outfit: true, glasses: true };

    var data = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'data', 'nami_layers.json'), 'utf8'));
    var valid = {};
    data.layers.forEach(function (l) {
        var slot = l.slot === 'toggle' ? null : l.slot;
        if (slot) (valid[slot] = valid[slot] || {})[l.value] = true;
    });

    var NAMI = WET.Nami = WET.Nami || {};
    var canvas = null, drawnKey = null, pendingKey = null;
    var blinkEyes = null, blinkStep = -1, blinkLeft = 0, blinkWait = CFG.BLINK_WAIT_MIN, blinkLayers = null;

    function state() {
        if (!$gameSystem._wetNami) $gameSystem._wetNami = {};
        return $gameSystem._wetNami;
    }

    function current(slot) {
        var s = state();
        return s.hasOwnProperty(slot) ? s[slot] : CFG.DEFAULTS[slot];
    }

    function hasNudeVersion(l) {
        return data.layers.some(function (o) { return o.slot === l.slot && o.value === l.value && o.nude; });
    }

    function isOn(l, outfit, forced) {
        switch (l.slot) {
            case 'fixed': return true;
            case 'toggle': return !!current(l.value);
            case 'outfit': return l.value === outfit;
        }
        var want = forced && forced[l.slot] || current(l.slot);
        if (l.slot === 'eyes' && blinkEyes) want = blinkEyes;
        if (l.value !== want) return false;
        return hasNudeVersion(l) ? l.nude === !outfit : true;
    }

    function activeFiles() {
        var outfit = current('outfit'), forced = CFG.FORCED_ARMS[outfit];
        return data.layers.filter(function (l) { return isOn(l, outfit, forced); }).map(function (l) { return l.file; });
    }

    function draw(files, bitmaps, key) {
        canvas.resize(data.width, data.height);
        bitmaps.forEach(function (b) { canvas.blt(b, 0, 0, data.width, data.height, 0, 0); });
        drawnKey = key;
        pendingKey = null;
    }

    NAMI.refresh = function () {
        if (!canvas) { canvas = new Bitmap(data.width, data.height); canvas.smooth = true; }
        var files = activeFiles(), key = files.join('|');
        if (key === drawnKey) { pendingKey = null; return; }
        if (key === pendingKey) return;
        pendingKey = key;
        var left = files.length;
        var bitmaps = files.map(function (f) { return ImageManager.loadBitmap(CFG.FOLDER, f, 0, true); });
        bitmaps.forEach(function (b) {
            b.addLoadListener(function () {
                if (--left === 0 && pendingKey === key) draw(files, bitmaps, key);
            });
        });
    };

    NAMI.get = current;
    NAMI.isReady = function () { return !pendingKey; };
    NAMI.bitmap = function () { NAMI.refresh(); return canvas; };
    NAMI.canvas = function () { return canvas; };

    function nextBlinkWait() {
        var span = CFG.BLINK_WAIT_MAX - CFG.BLINK_WAIT_MIN;
        return Math.random() < CFG.BLINK_DOUBLE_CHANCE ? CFG.BLINK_DOUBLE_WAIT : CFG.BLINK_WAIT_MIN + Math.floor(Math.random() * span);
    }

    function setBlinkStep(step) {
        var data = CFG.BLINK_STEPS[step];
        blinkStep = data ? step : -1;
        blinkLeft = data ? data[1] : 0;
        var half = CFG.BLINK_EYES[current('eyes')];
        if (!valid.eyes || !valid.eyes[half]) half = 'concentrated';
        blinkEyes = !data ? null : data[0] === 'half' ? half : data[0];
        NAMI.refresh();
    }

    NAMI.updateBlink = function () {
        if (!blinkLayers) {
            blinkLayers = ['closed', 'concentrated', 'concentrated_default_look_right'].filter(function (s) {
                return valid.eyes && valid.eyes[s];
            }).map(function (s) {
                return ImageManager.loadBitmap(CFG.FOLDER, 'eyes_' + s, 0, true);
            });
        }
        if (!current('blink') || !CFG.BLINK_EYES[current('eyes')]) {
            if (blinkStep >= 0) setBlinkStep(-1);
            return;
        }
        if (blinkStep >= 0) {
            if (--blinkLeft > 0) return;
            setBlinkStep(blinkStep + 1);
            if (blinkStep < 0) blinkWait = nextBlinkWait();
        } else if (--blinkWait <= 0) {
            setBlinkStep(0);
        }
    };

    function setSlot(slotName, rawValue) {
        var slot = SLOT_ALIAS[slotName] || slotName, value = String(rawValue).toLowerCase();
        if (slot === 'arms') { setSlot('left_arm', value); setSlot('right_arm', value); return; }
        if (slot === 'hat' || slot === 'blush' || slot === 'sweat' || slot === 'blink') {
            if (value !== 'on' && value !== 'off') return console.error('[W.E.T] Nami: ' + slot + ' usa on/off, no ' + value);
            state()[slot] = value === 'on';
            return;
        }
        if (slot === 'outfit' && OUTFIT_ALIAS.hasOwnProperty(value)) value = OUTFIT_ALIAS[value];
        else if (OPTIONAL[slot] && value === 'off') value = null;
        if (!valid[slot] || (value !== null && !valid[slot][value])) {
            return console.error('[W.E.T] Nami: no existe ' + slotName + ' ' + rawValue +
                (valid[slot] ? '. Opciones: ' + Object.keys(valid[slot]).join(', ') : ''));
        }
        state()[slot] = value;
    }

    NAMI.set = function (changes) {
        Object.keys(changes).forEach(function (k) { setSlot(k, changes[k] === false ? 'off' : changes[k] === true ? 'on' : changes[k]); });
        NAMI.refresh();
    };
    NAMI.reset = function () { $gameSystem._wetNami = {}; NAMI.refresh(); };
    NAMI.show = function () {
        NAMI.refresh();
        $gameScreen.showPicture(CFG.PICTURE_ID, CFG.PICTURE_NAME, 0, CFG.X, CFG.Y, 100, 100, 255, 0);
    };
    NAMI.hide = function () { $gameScreen.erasePicture(CFG.PICTURE_ID); };

    var _loadBitmap = Sprite_Picture.prototype.loadBitmap;
    Sprite_Picture.prototype.loadBitmap = function () {
        if (this._pictureName === CFG.PICTURE_NAME) this.bitmap = NAMI.bitmap();
        else _loadBitmap.apply(this, arguments);
    };

    var _update = Sprite_Picture.prototype.update;
    Sprite_Picture.prototype.update = function () {
        _update.apply(this, arguments);
        if (this._pictureName === CFG.PICTURE_NAME) NAMI.updateBlink();
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.apply(this, arguments);
        if (command !== 'WET_Nami') return;
        var word = String(args[0] || '').toLowerCase();
        if (word === 'show') NAMI.show();
        else if (word === 'hide') NAMI.hide();
        else if (word === 'reset') NAMI.reset();
        else {
            var changes = {};
            for (var i = 0; i + 1 < args.length; i += 2) changes[args[i].toLowerCase()] = args[i + 1];
            NAMI.set(changes);
        }
        this.setWaitMode('wetNami');
    };

    var _updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function () {
        if (this._waitMode !== 'wetNami') return _updateWaitMode.apply(this, arguments);
        if (!NAMI.isReady()) return true;
        this._waitMode = '';
        return false;
    };
})();
