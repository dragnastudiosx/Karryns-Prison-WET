// by DragnaStudios
(function () {
    var N = WET.Nature;
    var DIFFICULTY_MAP = 35;
    var ORDER = ['proud', 'normal', 'nympho'];
    var LOOK = {
        proud: { shift: -9999, naked: false, gloves: true, wet: false,
                 face: { head: 'normal_1', eyebrows: 'normal_kiri1', eyes: 'normal_jito1', mouth: 'normal_mu1', left: 'rest_boobs_1', right: 'rest_boobs_1', boobs: 'reg', hoppe: null } },
        normal: { shift: 60, naked: false, gloves: true, wet: false,
                  face: { head: 'normal_1', eyebrows: 'normal_nico1', eyes: 'normal_mae1', mouth: 'normal_nico1', left: '1', right: 'hip_1', boobs: 'reg', hoppe: null } },
        nympho: { shift: 9999, naked: true, gloves: false, wet: true,
                  face: { head: 'normal_1', eyebrows: 'normal_nico2', eyes: 'normal_heartyoko1', mouth: 'normal_pero1', left: '1', right: 'hip_1', boobs: 'reg', hoppe: 'normal_3' } }
    };
    var SEED = { proud: 11, normal: 23, nympho: 37 };

    function seeded(seed) {
        var s = seed >>> 0;
        return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    }

    function applyFace(a, face) {
        if (!face) return;
        if (face.boobs && a.setBoobsType) a.setBoobsType(face.boobs);
        if (face.head && a.setTachieHead) a.setTachieHead(face.head);
        if (face.eyebrows && a.setTachieEyebrows) a.setTachieEyebrows(face.eyebrows);
        if (face.eyes && a.setTachieEyes) a.setTachieEyes(face.eyes);
        if (face.mouth && a.setTachieMouth) a.setTachieMouth(face.mouth);
        if (face.left && a.setTachieLeftArm) a.setTachieLeftArm(face.left);
        if (face.right && a.setTachieRightArm) a.setTachieRightArm(face.right);
        if (face.hoppe && a.setTachieHoppe) a.setTachieHoppe(face.hoppe);
        if (face.hoppe === null && a.resetTachieHoppe) a.resetTachieHoppe();
        if (a.resetTachieSweat) a.resetTachieSweat();
        if (a.setWardenMapPoseExtensions && a.poseName === POSE_MAP) a.setWardenMapPoseExtensions();
    }
    var TINT = { proud: [40, 70, 160], normal: [30, 110, 70], nympho: [170, 20, 110] };
    var UI = { panelX: 760, panelW: 656, fontSize: 24, lineHeight: 34, padding: 18, karrynX: -560, karrynY: 0 };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function texts() { return N.lines().select || {}; }
    function modeText(mode) { return (texts().modes || {})[mode] || { name: mode, colors: '#ffffff,#cccccc', desc: [] }; }
    function gradientName(mode) { var m = modeText(mode); return '\\WC[' + m.colors + ']' + m.name; }

    N.renderLook = function (bitmap, mode) {
        var a = karryn(), look = LOOK[mode];
        if (!a || !look) return;
        var keep = {
            stage: a._clothingStage, gloves: a._wearingGlovesAndHat, panties: a._wearingPanties, noClothes: a._hasNoClothesOn,
            juice: a._liquidPussyJuice
        };
        var random = Math.random;
        Math.random = seeded(SEED[mode] || 1);
        try {
            if (look.naked) {
                a._clothingStage = a._clothingMaxStage;
                a._wearingPanties = false;
                a._hasNoClothesOn = true;
            } else {
                a._clothingStage = typeof CLOTHES_STARTING_STAGE !== 'undefined' ? CLOTHES_STARTING_STAGE : 1;
                a._wearingPanties = true;
                a._hasNoClothesOn = false;
            }
            a._wearingGlovesAndHat = look.gloves;
            a._liquidPussyJuice = look.wet ? Math.max(keep.juice || 0, 300) : 0;
            N.forceShift = look.shift;
            if (a.setCacheChanged) a.setCacheChanged();
            if (a.emoteMapPose) a.emoteMapPose(false, false, true);
            applyFace(a, look.face);
            bitmap.clear();
            new Sprite().drawTachieActor(a, bitmap, 0, 0, null, 0, 1, true);
        } catch (e) {
            console.error('[W.E.T] nature look', e);
        } finally {
            Math.random = random;
            N.forceShift = undefined;
            a._clothingStage = keep.stage;
            a._wearingGlovesAndHat = keep.gloves;
            a._wearingPanties = keep.panties;
            a._hasNoClothesOn = keep.noClothes;
            a._liquidPussyJuice = keep.juice;
            if (a.setCacheChanged) a.setCacheChanged();
            try { if (a.emoteMapPose) a.emoteMapPose(false, false, true); } catch (e) {}
        }
    };

    function cloudBitmap(size) {
        var b = new Bitmap(size, size), ctx = b.context;
        var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.8)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        if (b._setDirty) b._setDirty();
        return b;
    }

    function Sprite_WetClouds() { this.initialize.apply(this, arguments); }
    Sprite_WetClouds.prototype = Object.create(Sprite.prototype);
    Sprite_WetClouds.prototype.constructor = Sprite_WetClouds;
    Sprite_WetClouds.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        var puff = cloudBitmap(420);
        this._puffs = [];
        for (var i = 0; i < 30; i++) {
            var s = new Sprite(puff);
            s.anchor.set(0.5);
            s.x = Math.random() * Graphics.boxWidth;
            s.y = Math.random() * Graphics.boxHeight;
            s._vx = (s.x - Graphics.boxWidth / 2) * (0.4 + Math.random() * 0.6);
            s._vy = (s.y - Graphics.boxHeight / 2) * (0.4 + Math.random() * 0.6);
            s._x0 = s.x; s._y0 = s.y;
            s._delay = Math.random() * 0.25;
            this._puffs.push(s);
            this.addChild(s);
        }
        var white = new Bitmap(Graphics.boxWidth, Graphics.boxHeight);
        white.fillAll('#ffffff');
        this._white = new Sprite(white);
        this.addChild(this._white);
        this._t = 0;
        this._mode = 'in';
        this._done = false;
        this.apply();
    };
    Sprite_WetClouds.prototype.play = function (mode) { this._mode = mode; this._t = 0; this._done = false; this.visible = true; };
    Sprite_WetClouds.prototype.isCovering = function () { return this._mode === 'in' && this._t >= 0.8; };
    Sprite_WetClouds.prototype.isDone = function () { return this._done; };
    Sprite_WetClouds.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this._t += Math.min(SceneManager._deltaTime || 1 / 60, 0.05);
        this.apply();
    };
    function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    Sprite_WetClouds.prototype.apply = function () {
        var t = this._t, puffs = this._puffs;
        if (this._mode === 'in') {
            var grow = ease(t / 0.8);
            puffs.forEach(function (s) {
                var k = ease((t - s._delay) / 0.6);
                s.scale.set(0.3 + k * 2.4);
                s.alpha = k;
                s.x = s._x0; s.y = s._y0;
            });
            this._white.opacity = Math.round(255 * ease((t - 0.35) / 0.45));
            if (t >= 1.0) this._done = true;
        } else {
            var k = ease(t / 1.3);
            puffs.forEach(function (s) {
                s.scale.set(2.7 + k * 1.6);
                s.x = s._x0 + s._vx * k;
                s.y = s._y0 + s._vy * k;
                s.alpha = 1 - ease(t / 1.1);
            });
            this._white.opacity = Math.round(255 * (1 - ease(t / 0.7)));
            if (t >= 1.3) { this._done = true; this.visible = false; }
        }
    };

    function compact(proto, fontSize) {
        proto.standardFontSize = function () { return fontSize || UI.fontSize; };
        proto.lineHeight = function () { return UI.lineHeight; };
        proto.standardPadding = function () { return UI.padding; };
    }

    function Window_WetNatureList() { this.initialize.apply(this, arguments); }
    Window_WetNatureList.prototype = Object.create(Window_Command.prototype);
    Window_WetNatureList.prototype.constructor = Window_WetNatureList;
    compact(Window_WetNatureList.prototype, 30);
    Window_WetNatureList.prototype.lineHeight = function () { return 46; };
    Window_WetNatureList.prototype.windowWidth = function () { return UI.panelW; };
    Window_WetNatureList.prototype.makeCommandList = function () {
        ORDER.forEach(function (mode) { this.addCommand(gradientName(mode), mode); }, this);
    };
    Window_WetNatureList.prototype.itemTextAlign = function () { return 'center'; };

    function Window_WetNatureDesc() { this.initialize.apply(this, arguments); }
    Window_WetNatureDesc.prototype = Object.create(Window_Base.prototype);
    Window_WetNatureDesc.prototype.constructor = Window_WetNatureDesc;
    compact(Window_WetNatureDesc.prototype, 20);
    Window_WetNatureDesc.prototype.setMode = function (mode) {
        if (this._mode === mode) return;
        this._mode = mode;
        this.createContents();
        var m = modeText(mode), y = 0, lh = this.lineHeight();
        this.contents.fontSize = 32;
        this.drawText(gradientName(mode), 0, y, this.contentsWidth(), 'left');
        this.resetFontSettings();
        y += lh + 10;
        (m.desc || []).forEach(function (row) { this.drawTextEx(row, 0, y); y += lh - 2; }, this);
    };

    function Window_WetNatureConfirm() { this.initialize.apply(this, arguments); }
    Window_WetNatureConfirm.prototype = Object.create(Window_Command.prototype);
    Window_WetNatureConfirm.prototype.constructor = Window_WetNatureConfirm;
    compact(Window_WetNatureConfirm.prototype);
    Window_WetNatureConfirm.prototype.windowWidth = function () { return UI.panelW; };
    Window_WetNatureConfirm.prototype.maxCols = function () { return 2; };
    Window_WetNatureConfirm.prototype.makeCommandList = function () {
        this.addCommand('\\WC[#ffe0f4,#ff6fc8,#e0157f]' + (texts().yes || 'Yes'), 'ok');
        this.addCommand('\\WC[#ffc4c4,#ff4040,#b00000]' + (texts().no || 'No'), 'cancel');
    };

    function Scene_WetNature() { this.initialize.apply(this, arguments); }
    Scene_WetNature.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetNature.prototype.constructor = Scene_WetNature;

    Scene_WetNature.prototype.createBackground = function () {
        Scene_MenuBase.prototype.createBackground.call(this);
        var dark = new Bitmap(Graphics.boxWidth, Graphics.boxHeight);
        dark.fillAll('rgba(0,0,0,0.78)');
        this._dark = new Sprite(dark);
        this.addChild(this._dark);
        this._tint = new Sprite(new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        this._tint.opacity = 0;
        this._tint.blendMode = PIXI.BLEND_MODES.ADD;
        this.addChild(this._tint);
        this._looks = {};
        this._lookDone = {};
        ORDER.forEach(function (m) { this._looks[m] = new Bitmap(1440, 900); }, this);
        this._karryn = new Sprite(this._looks.normal);
        this._karryn.x = UI.karrynX;
        this._karryn.y = UI.karrynY;
        this._karryn.opacity = 0;
        this.addChild(this._karryn);
    };

    Scene_WetNature.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        var x = UI.panelX, w = UI.panelW;
        this._title = new Window_Base(x, 40, w, 110);
        compact(this._title);
        this._title.createContents();
        this._title.contents.fontSize = 34;
        this._title.drawText('\\WC[#ffffff,#ffd6f2,#c9a6ff]' + (texts().title || 'Who is Karryn?'), 0, 0, this._title.contentsWidth(), 'center');
        this._title.resetFontSettings();
        this._title.contents.fontSize = 20;
        this._title.changeTextColor(this._title.systemColor());
        this._title.drawText(texts().subtitle || '', 0, 40, this._title.contentsWidth(), 'center');
        this._list = new Window_WetNatureList(x, 160);
        this._desc = new Window_WetNatureDesc(x, 160 + this._list.height + 12, w, 300);
        this._confirm = new Window_WetNatureConfirm(x, 160 + this._list.height + 12 + 300 + 12);
        this._confirm.hide();
        this._confirm.deactivate();
        this._list.setHandler('proud', this.onPick.bind(this));
        this._list.setHandler('normal', this.onPick.bind(this));
        this._list.setHandler('nympho', this.onPick.bind(this));
        this._list.setHandler('cancel', this.onCancelSelect.bind(this));
        this._confirm.setHandler('ok', this.onConfirm.bind(this));
        this._confirm.setHandler('cancel', this.onBack.bind(this));
        [this._title, this._list, this._desc, this._confirm].forEach(this.addWindow, this);
        this._list.select(1);
        this._list.deactivate();
        this._windowLayer.alpha = 0;
        this._clouds = new Sprite_WetClouds();
        this.addChild(this._clouds);
        this._phase = 'intro';
        this._shown = null;
        this._renderTimer = 0;
        AudioManager.playSe({ name: 'Wind4', volume: 70, pitch: 110, pan: 0 });
    };

    Scene_WetNature.prototype.currentMode = function () { return ORDER[Math.max(0, this._list.index())]; };

    Scene_WetNature.prototype.update = function () {
        Scene_MenuBase.prototype.update.call(this);
        var clouds = this._clouds;
        if (this._phase === 'intro' && clouds.isDone()) {
            this._phase = 'reveal';
            clouds.play('out');
            this._windowLayer.alpha = 1;
            this._list.activate();
        }
        if (this._phase === 'reveal' && clouds.isDone()) this._phase = 'menu';
        if (this._phase === 'leaving' && clouds.isDone()) { this._phase = 'gone'; this.popScene(); }
        this.updateLook();
    };

    Scene_WetNature.prototype.updateLook = function () {
        var mode = this.currentMode();
        this._desc.setMode(mode);
        if (mode !== this._shown) {
            this._shown = mode;
            this._renderTimer = 0;
            this._karryn.opacity = 0;
            this._karryn.bitmap = this._looks[mode];
            var c = TINT[mode];
            this._tint.bitmap.fillAll('rgb(' + c.join(',') + ')');
        }
        if (!this._lookDone[mode] && this._renderTimer % 12 === 0) {
            var ready = ImageManager.isReady();
            N.renderLook(this._looks[mode], mode);
            if ((this._renderTimer > 0 && ready && ImageManager.isReady()) || this._renderTimer >= 360) this._lookDone[mode] = true;
        }
        this._renderTimer++;
        if (this._lookDone[mode]) this._karryn.opacity = Math.min(255, this._karryn.opacity + 24);
        this._tint.opacity = 38 + Math.round(10 * Math.sin(Graphics.frameCount / 30));
    };

    Scene_WetNature.prototype.onPick = function () {
        this._list.deactivate();
        this._confirm.show();
        this._confirm.select(1);
        this._confirm.activate();
    };
    Scene_WetNature.prototype.onBack = function () {
        this._confirm.hide();
        this._confirm.deactivate();
        this._list.activate();
    };
    Scene_WetNature.prototype.onConfirm = function () {
        var mode = this.currentMode();
        N.choose(mode);
        this._confirm.deactivate();
        AudioManager.playSe({ name: mode === 'nympho' ? 'Heal3' : mode === 'proud' ? 'Sword4' : 'Decision2', volume: 85, pitch: 100, pan: 0 });
        this._phase = 'leaving';
        this._clouds.play('in');
    };
    Scene_WetNature.prototype.onCancelSelect = function () {
        this._list.deactivate();
        this._cancelled = true;
        SoundManager.playCancel();
        var it = $gameMap && $gameMap._interpreter;
        if (it && it.isRunning()) {
            try { it.pluginCommand('ShowMiniLabel', []); } catch (e) {}
            it._childInterpreter = null;
            it._index = it._list.length;
            it._waitCount = 0;
        }
        this._phase = 'leaving';
        this._clouds.play('in');
    };
    Scene_WetNature.prototype.popScene = function () {
        if (!N.isChosen() && !this._cancelled) return;
        Scene_MenuBase.prototype.popScene.call(this);
    };

    WET.Scene_Nature = Scene_WetNature;

    WET.openNatureSelect = function () {
        if (N.isChosen()) return false;
        SceneManager.push(Scene_WetNature);
        return true;
    };

    ['setDifficultyToEasy', 'setDifficultyToNormal', 'setDifficultyToHard'].forEach(function (fn) {
        var orig = Game_Party.prototype[fn];
        if (!orig) return;
        Game_Party.prototype[fn] = function () {
            var r = orig.apply(this, arguments);
            if (!N.isChosen() && $gameMap && $gameMap.mapId() === DIFFICULTY_MAP && SceneManager._scene instanceof Scene_Map) {
                WET.openNatureSelect();
                if ($gameMap._interpreter && $gameMap._interpreter.isRunning()) $gameMap._interpreter.wait(1);
            }
            return r;
        };
    });
})();
