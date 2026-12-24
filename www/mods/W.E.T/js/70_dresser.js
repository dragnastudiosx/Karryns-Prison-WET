// by DragnaStudios
(function () {
    var fs = require('fs'), path = require('path');
    var OFFICE_MAP = 21, EVENT_ID = 900, EVENT_POS = { x: 14, y: 11 };
    var LINES = {};
    try { LINES = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'dresser_lines.json'), 'utf8')); } catch (e) { console.error('[W.E.T] dresser lines', e); }

    var DR = WET.Dresser = { active: false, interp: null, windows: null };
    var REQ = { stage2: 0, stage3: 1, stage4: 2, stage5: 2, panties: 1, hat: 0, gloves: 0, naked: 3 };
    var LEVEL_NAME = ['Modest', 'Daring', 'Shameless', 'Exhibitionist'];
    var STAGE_NAME = { 1: 'Neat', 2: 'Loosened', 3: 'One breast out', 4: 'Breasts bared', 5: 'Taken off' };
    var NEXT_NAME = { 2: 'Undo a Few Buttons', 3: 'Pull One Breast Out', 4: 'Bare Both Breasts', 5: 'Take Off the Uniform' };
    var NEXT_HELP = {
        2: 'Loosen the collar and undo a few buttons.',
        3: 'Open the jacket and let one breast slip out.',
        4: 'Pull the uniform open and bare both breasts.',
        5: 'Take the uniform off completely.'
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function N() { return WET.Nature; }
    function crack() { var n = N(), d = n && n.data && n.data(); return d ? d.crack || 0 : 0; }

    DR.mode = function () {
        var n = N();
        if (!n) return 'normal';
        if (n.isNympho() || n.isBroken()) return 'nympho';
        if (n.isProud()) return crack() >= 50 ? 'cracked' : 'proud';
        return 'normal';
    };
    DR.level = function () {
        var a = karryn(), rs = a.getMapReactionScore ? a.getMapReactionScore() : 0;
        var lvl = rs >= VAR_DEF_RS_LV3_REQ ? 3 : rs >= VAR_DEF_RS_LV2_REQ ? 2 : rs >= VAR_DEF_RS_LV1_REQ ? 1 : 0;
        if (a.isAroused && a.isAroused()) lvl += 1;
        var n = N();
        if (n && (n.isNympho() || n.isBroken())) lvl = Math.max(lvl, 2);
        if (n && n.isProud()) lvl = Math.min(lvl, crack() >= 75 ? 3 : crack() >= 50 ? 2 : 1);
        return Math.max(0, Math.min(3, lvl));
    };
    function warden() { return karryn().isWearingWardenClothing(); }
    function gloves() { return karryn().isWearingGlovesAndHat(); }
    function hatOn(a) { a = a || karryn(); return a.isWearingGlovesAndHat() && a._hasTachieHat !== false; }
    DR.hatOn = hatOn;
    function glovesOn(a) { a = a || karryn(); return a.isWearingGlovesAndHat() && !a._wetNoGloves; }
    DR.glovesOn = glovesOn;
    function stage() { return karryn().clothingStage; }

    var MAP_DIR = path.join(WET.WWW, 'img', 'karryn', 'map');
    var bareCache = {};
    function bareExists(file) {
        if (!(file in bareCache)) bareCache[file] = ['.png', '.rpgmvp'].some(function (ext) { return fs.existsSync(path.join(MAP_DIR, file + ext)); });
        return bareCache[file];
    }
    function isKarryn(a) { return a && a._actorId === ACTOR_KARRYN_ID; }
    function bareArm(a, side, n) {
        n = '' + n;
        if (!isKarryn(a) || !a._wetNoGloves || !a._wearingGlovesAndHat || a.poseName !== POSE_MAP) return n;
        if (!n || /_naked$/.test(n)) return n;
        return bareExists(side + n + '_naked') ? n + '_naked' : n;
    }
    ['LeftArm', 'RightArm'].forEach(function (s) {
        var key = 'setTachie' + s, orig = Game_Actor.prototype[key], side = s.toLowerCase() + '_';
        Game_Actor.prototype[key] = function (n) { return orig.call(this, bareArm(this, side, n)); };
    });
    function clearAccessories() { this._wetNoGloves = false; }
    ['putOnGlovesAndHat', 'takeOffGlovesAndHat'].forEach(function (key) {
        var orig = Game_Actor.prototype[key];
        Game_Actor.prototype[key] = function () { clearAccessories.call(this); return orig.apply(this, arguments); };
    });

    DR.commands = function () {
        var a = karryn(), lvl = DR.level(), list = [];
        var add = function (key, name, req, help) {
            var locked = req != null && lvl < req;
            list.push({ key: key, name: name, locked: locked, help: help + (locked ? '\n\\C[10]Karryn is not ' + LEVEL_NAME[req].toLowerCase() + ' enough for this.\\C[0]' : '') });
        };
        if (warden()) {
            var s = stage();
            if (s < 5) add('stage', NEXT_NAME[s + 1], REQ['stage' + (s + 1)], NEXT_HELP[s + 1]);
            if (s >= 2 && s <= 4) add('cover', 'Cover Up a Little', null, 'Tuck things back in a little.');
        }
        if (a.isWearingPanties()) add('panties', 'Take Off Panties', REQ.panties, 'Slip the panties off and leave them in the drawer.');
        else add('panties', 'Put On Panties', null, 'Take a fresh pair from the drawer.');
        if (gloves()) {
            if (hatOn(a)) add('hat', 'Take Off Hat', REQ.hat, 'Put the cap on the dresser.');
            else add('hat', 'Put On Hat', null, 'Put the cap back on.');
            if (glovesOn(a)) add('gloves', 'Take Off Gloves', REQ.gloves, 'Pull the gloves off and go bare-handed.');
            else add('gloves', 'Put On Gloves', null, 'Slip the gloves back on.');
        }
        if (!a.isClothingMaxDamaged() || a.isWearingPanties() || a.isWearingGlovesAndHat()) add('naked', 'Strip Naked', REQ.naked, 'Take off absolutely everything.');
        var messy = !warden() || stage() > 1 || !a.isWearingPanties() || !hatOn(a) || !glovesOn(a);
        if (messy) add('fix', !warden() || stage() >= 5 ? 'Put On a Fresh Uniform' : 'Fix Clothes', null, 'Get dressed properly: uniform, panties, hat and gloves.');
        add('mirror', 'Look in the Mirror', null, 'See how she looks right now.');
        add('close', 'Close', null, 'Leave the dresser.');
        return list;
    };

    function statusText() {
        var a = karryn(), lvl = DR.level();
        var uni = warden() ? STAGE_NAME[stage()] : 'Not the warden uniform';
        var on = function (b) { return b ? '\\C[24]On\\C[0]' : '\\C[10]Off\\C[0]'; };
        var aroused = a.isAroused && a.isAroused() ? '  \\C[27](aroused)\\C[0]' : '';
        return ['\\C[16]Uniform:\\C[0] ' + uni,
                '\\C[16]Panties:\\C[0] ' + on(a.isWearingPanties()) + '      \\C[16]Hat:\\C[0] ' + on(hatOn(a)) + '      \\C[16]Gloves:\\C[0] ' + on(glovesOn(a)),
                '\\C[16]Boldness:\\C[0] \\C[27]' + LEVEL_NAME[lvl] + '\\C[0]' + aroused];
    }

    function Window_WetDresserStatus() { this.initialize.apply(this, arguments); }
    Window_WetDresserStatus.prototype = Object.create(Window_Base.prototype);
    Window_WetDresserStatus.prototype.constructor = Window_WetDresserStatus;
    Window_WetDresserStatus.prototype.initialize = function (x, y, w) {
        Window_Base.prototype.initialize.call(this, x, y, w, this.fittingHeight(4) + 8);
        this.refresh();
    };
    Window_WetDresserStatus.prototype.standardFontSize = function () { return 22; };
    Window_WetDresserStatus.prototype.lineHeight = function () { return 30; };
    Window_WetDresserStatus.prototype.refresh = function () {
        this.createContents();
        this.changeTextColor(this.systemColor());
        this.drawText('Dresser', 0, 0, this.contentsWidth(), 'center');
        this.resetTextColor();
        var self = this;
        statusText().forEach(function (t, i) { self.drawTextEx(t, 0, self.lineHeight() * (i + 1)); });
    };

    function Window_WetDresser() { this.initialize.apply(this, arguments); }
    Window_WetDresser.prototype = Object.create(Window_Command.prototype);
    Window_WetDresser.prototype.constructor = Window_WetDresser;
    Window_WetDresser.prototype.initialize = function (x, y, w) {
        this._wetWidth = w;
        this._wetItems = DR.commands();
        Window_Command.prototype.initialize.call(this, x, y);
    };
    Window_WetDresser.prototype.windowWidth = function () { return this._wetWidth; };
    Window_WetDresser.prototype.numVisibleRows = function () { return this._wetItems.length; };
    Window_WetDresser.prototype.standardFontSize = function () { return 24; };
    Window_WetDresser.prototype.lineHeight = function () { return 32; };
    Window_WetDresser.prototype.makeCommandList = function () {
        var self = this;
        this._wetItems.forEach(function (it) { self.addCommand(it.name, it.key, true, it); });
    };
    Window_WetDresser.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index), it = this._list[index].ext;
        this.resetTextColor();
        this.changePaintOpacity(!it.locked);
        this.drawText(it.name, r.x, r.y, r.width);
        if (it.locked) {
            this.changeTextColor(this.textColor(10));
            this.drawText('Locked', r.x, r.y, r.width, 'right');
        }
        this.changePaintOpacity(true);
        this.resetTextColor();
    };
    Window_WetDresser.prototype.updateHelp = function () {
        var it = this.currentExt();
        if (this._helpWindow) this._helpWindow.setText(it ? it.help : '');
    };

    function Window_WetDresserHelp() { this.initialize.apply(this, arguments); }
    Window_WetDresserHelp.prototype = Object.create(Window_Base.prototype);
    Window_WetDresserHelp.prototype.constructor = Window_WetDresserHelp;
    Window_WetDresserHelp.prototype.initialize = function (x, y, w) {
        Window_Base.prototype.initialize.call(this, x, y, w, this.fittingHeight(3));
        this._text = '';
    };
    Window_WetDresserHelp.prototype.standardFontSize = function () { return 21; };
    Window_WetDresserHelp.prototype.lineHeight = function () { return 28; };
    Window_WetDresserHelp.prototype.setText = function (text) {
        if (this._text === text) return;
        this._text = text;
        this.createContents();
        var self = this, y = 0, max = this.contentsWidth();
        String(text).split('\n').forEach(function (para) {
            if (/\\C\[/.test(para)) { self.drawTextEx(para, 0, y); y += self.lineHeight(); return; }
            var line = '';
            para.split(' ').forEach(function (word) {
                var next = line ? line + ' ' + word : word;
                if (line && self.textWidth(next) > max) { self.drawText(line, 0, y, max); y += self.lineHeight(); line = word; }
                else line = next;
            });
            if (line) { self.drawText(line, 0, y, max); y += self.lineHeight(); }
        });
    };

    var PANEL = { x: 40, y: 64, w: 560 };
    DR.isOpen = function () { return !!DR.windows; };
    DR.open = function (interp) {
        var scene = SceneManager._scene;
        if (!(scene instanceof Scene_Map)) return false;
        var status = new Window_WetDresserStatus(PANEL.x, PANEL.y, PANEL.w);
        var cmd = new Window_WetDresser(PANEL.x, status.y + status.height, PANEL.w);
        var help = new Window_WetDresserHelp(PANEL.x, cmd.y + cmd.height, PANEL.w);
        cmd.setHelpWindow(help);
        cmd._wetItems.forEach(function (it) { cmd.setHandler(it.key, function () { DR.pick(it); }); });
        cmd.setHandler('cancel', function () { DR.pick({ key: 'close' }); });
        var total = status.height + cmd.height + help.height;
        var top = Math.max(8, Math.min(PANEL.y, Graphics.boxHeight - total - 8));
        status.y = top; cmd.y = status.y + status.height; help.y = cmd.y + cmd.height;
        [status, cmd, help].forEach(function (w) { scene.addWindow(w); });
        cmd.select(0); cmd.activate();
        DR.windows = [status, cmd, help];
        DR.interp = interp;
        return true;
    };
    DR.close = function () {
        (DR.windows || []).forEach(function (w) { if (w.parent) w.parent.removeChild(w); });
        DR.windows = null;
    };

    function lineFor(key) {
        var set = LINES[DR.mode()] || LINES.normal || {};
        var pool = set[key] || (LINES.normal || {})[key] || [];
        return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    }
    function say(list, key) {
        var l = lineFor(key);
        if (!l) return;
        var face = (LINES.faces || {})[l.f] || l.f;
        if (face) list.push({ code: 356, indent: 0, parameters: ['WET_Karryn ' + face] });
        list.push({ code: 356, indent: 0, parameters: ['Tachie showName \\C[5]\\N[1]'] });
        list.push({ code: 101, indent: 0, parameters: ['', 0, 0, 2] });
        l.t.forEach(function (t) { list.push({ code: 401, indent: 0, parameters: [WET.trLine ? WET.trLine(t) : t] }); });
    }
    function refreshKarryn() {
        var a = karryn();
        if (a.setKarrynWardenSprite && $gameParty && !$gameParty.inBattle()) a.setKarrynWardenSprite();
        if (a.refreshNightModeSettings) a.refreshNightModeSettings();
        a.setCacheChanged();
        if (a.emoteMapPose) a.emoteMapPose(false, false, true);
        if (a.poseName === POSE_MAP && a.setWardenMapPoseExtensions) a.setWardenMapPoseExtensions();
        a.refresh();
    }
    var _boobsFile = Game_Actor.prototype.tachieBoobsFile;
    Game_Actor.prototype.tachieBoobsFile = function () {
        var f = _boobsFile.apply(this, arguments);
        if (!f || this.actorId() !== ACTOR_KARRYN_ID || this.poseName !== POSE_MAP || !/^naked/.test(String(this.tachieBoobs || ''))) return f;
        if (!this.tachieTieFile()) return f;
        return f.replace(/naked_hold_1/, 'hold_5').replace(/naked_1/, 'reg_5');
    };
    DR.SHEET = 'C_KarrynWET01';
    var _setWarden = Game_Actor.prototype.setKarrynWardenSprite;
    Game_Actor.prototype.setKarrynWardenSprite = function () {
        _setWarden.apply(this, arguments);
        if (this.actorId() !== ACTOR_KARRYN_ID || !this.isWearingGlovesAndHat() || hatOn(this) || !this.isWearingWardenClothing()) return;
        if (typeof EDICT_DIFFERENT_MINDSET_EFFECTS !== 'undefined' && this.hasEdict(EDICT_DIFFERENT_MINDSET_EFFECTS)) return;
        var st = this._clothingStage || 1;
        this.setCharacterImage(DR.SHEET, st >= 5 || this._hasNoClothesOn ? 4 : st === 4 ? 3 : st === 3 ? 2 : st === 2 ? 1 : 0);
        $gamePlayer.refresh();
    };
    function hairName(name) {
        if (typeof name !== 'string' || name.indexOf(DR.SHEET) !== 0) return name;
        name = DR.SHEET;
        if (typeof DLC_HAIR === 'undefined' || !DLC_HAIR) return name;
        if (ConfigManager.KarrynHairColor === HAIR_COLOR_BLOND_ID) return name + '_' + HAIR_COLOR_BLOND_NAME;
        if (ConfigManager.KarrynHairColor === HAIR_COLOR_BLACK_ID) return name + '_' + HAIR_COLOR_BLACK_NAME;
        return name;
    }
    var _charNameBase = Game_CharacterBase.prototype.characterName;
    Game_CharacterBase.prototype.characterName = function () { return hairName(_charNameBase.apply(this, arguments)); };
    var _charNameActor = Game_Actor.prototype.characterName;
    Game_Actor.prototype.characterName = function () { return hairName(_charNameActor.apply(this, arguments)); };

    function prideHit(amount) { var n = N(); if (n && n.isProud() && n.crack) n.crack(amount); }
    function desire(fn, v) { var a = karryn(); if (a[fn]) a[fn](v); }

    DR.act = function (it) {
        var a = karryn(), key = null;
        if (it.locked) return 'refuse';
        switch (it.key) {
            case 'stage':
                var next = stage() + 1;
                if (next >= 5) a.removeClothing(); else a.changeClothingToStage(next);
                key = { 2: 'loosen', 3: 'oneboob', 4: 'bothboobs', 5: 'uniform_off' }[next];
                if (next >= 3) { prideHit(next === 3 ? 0.5 : 1); desire('gainBoobsDesire', 5); }
                break;
            case 'cover':
                a._todayTriggeredNightMode = false; a._hasNoClothesOn = false;
                a.changeClothingToStage(stage() - 1); key = 'cover'; break;
            case 'panties':
                if (a.isWearingPanties()) { a.takeOffPanties(); a._lostPanties = true; key = 'panties_off'; prideHit(0.5); desire('gainPussyDesire', 5); }
                else { a.putOnPanties(); key = 'panties_on'; }
                break;
            case 'hat':
                if (hatOn(a)) { a.setHasTachieHat(false); key = 'hat_off'; }
                else { a.setHasTachieHat(true); key = 'hat_on'; }
                break;
            case 'gloves':
                if (glovesOn(a)) { a._wetNoGloves = true; key = 'gloves_off'; }
                else { a._wetNoGloves = false; key = 'gloves_on'; }
                break;
            case 'naked':
                a.removeClothing(); a.takeOffPanties(); a._lostPanties = true;
                if (a.isWearingGlovesAndHat()) { a.takeOffGlovesAndHat(); a.resetTachieTie(); }
                key = 'naked'; prideHit(2);
                ['gainBoobsDesire', 'gainPussyDesire', 'gainButtDesire'].forEach(function (fn) { desire(fn, 5); });
                break;
            case 'fix':
                a._todayTriggeredNightMode = false;
                a.putOnPanties(); a.putOnGlovesAndHat();
                if (a.restoreWardenClothingLostTemporaryDurability) a.restoreWardenClothingLostTemporaryDurability();
                if (!warden()) a.changeToWardenClothing(); else a.restoreClothingDurability();
                a._todayTriggeredNightMode = false; a._hasNoClothesOn = false;
                if (warden() && stage() > 1) a.changeClothingToStage(1);
                key = 'fix';
                break;
            case 'mirror':
                var s = warden() ? stage() : 5, naked = a.isClothingMaxDamaged() && !a.isWearingPanties();
                key = naked ? 'mirror_naked' : s >= 3 ? 'mirror_exposed' : s === 2 || !a.isWearingPanties() || !hatOn(a) || !glovesOn(a) ? 'mirror_messy' : 'mirror_dressed';
                break;
        }
        refreshKarryn();
        return key;
    };

    DR.pick = function (it) {
        var interp = DR.interp;
        if (it.key !== 'close') SoundManager.playOk(); else SoundManager.playCancel();
        DR.close();
        if (!interp) return;
        var list = [];
        if (it.key === 'close') {
            DR.active = false;
            refreshKarryn();
            list.push({ code: 117, indent: 0, parameters: [8] });
        } else {
            if (['stage', 'panties', 'hat', 'gloves', 'naked', 'fix', 'cover'].indexOf(it.key) >= 0 && !it.locked) AudioManager.playSe({ name: 'Equip1', volume: 80, pitch: 100, pan: 0 });
            say(list, DR.act(it));
            list.push({ code: 356, indent: 0, parameters: ['WET_Dresser'] });
        }
        list.push({ code: 0, indent: 0, parameters: [] });
        interp.setupChild(list, interp._eventId);
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command !== 'WET_Dresser') return _pluginCommand.apply(this, arguments);
        if (!DR.active) {
            DR.active = true;
            var list = [{ code: 117, indent: 0, parameters: [9] }];
            say(list, 'open');
            list.push({ code: 356, indent: 0, parameters: ['WET_Dresser'] });
            list.push({ code: 0, indent: 0, parameters: [] });
            this.setupChild(list, this._eventId);
            return;
        }
        if (DR.open(this)) this.setWaitMode('wetDresser');
        else DR.active = false;
    };
    var _updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function () {
        if (this._waitMode === 'wetDresser') {
            if (DR.isOpen()) return true;
            this._waitMode = '';
            return false;
        }
        return _updateWaitMode.apply(this, arguments);
    };
    var _terminate = Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate = function () {
        if (DR.isOpen()) { DR.close(); DR.active = false; }
        return _terminate.apply(this, arguments);
    };

    function dresserEvent(old, id) {
        var page = {
            conditions: { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false,
                          switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 },
            directionFix: true, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 },
            list: [{ code: 356, indent: 0, parameters: ['WET_Dresser'] }, { code: 0, indent: 0, parameters: [] }],
            moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false },
            moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: false
        };
        if (old && old.pages && old.pages[0]) {
            var p = old.pages[0];
            var empty = !p.list || p.list.every(function (c) { return c.code === 0; });
            if (empty) p.list = page.list.slice();
            p.priorityType = 0;
            p.trigger = 0;
            addLabel(p);
            return old;
        }
        page.priorityType = 0;
        addLabel(page);
        return { id: id || EVENT_ID, name: 'Dresser', note: '', pages: [page], x: EVENT_POS.x, y: EVENT_POS.y };
    }
    DR.LABEL = '\\C[27]Dresser';
    function addLabel(page) {
        var has = (page.list || []).some(function (c) { return (c.code === 108 || c.code === 408) && /<Mini Label:/i.test(c.parameters[0] || ''); });
        if (has) return;
        page.list = [{ code: 108, indent: 0, parameters: ['<Mini Label: ' + DR.LABEL + '>'] },
                     { code: 408, indent: 0, parameters: ['<Mini Label Range: 2>'] },
                     { code: 408, indent: 0, parameters: ['<Mini Label Y Buffer: +20>'] }].concat(page.list || []);
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataMap') && WET._loadingMapId === OFFICE_MAP && object.events) {
            var cur = object.events[EVENT_ID];
            var named = object.events.filter(function (e) { return e && e.name === 'Dresser'; })[0];
            if (named) object.events[named.id] = dresserEvent(named);
            else if (!cur) object.events[EVENT_ID] = dresserEvent(null, EVENT_ID);
            else { var id = object.events.length; object.events[id] = dresserEvent(null, id); }
        }
    };
    var _mapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function () {
        if (!this._transfer && $dataMap && $dataMap.events && $gameMap._events) {
            var stale = $gameMap._events.some(function (e, i) { return e && !$dataMap.events[i]; });
            if (stale) {
                $gamePlayer.reserveTransfer($gameMap.mapId(), $gamePlayer.x, $gamePlayer.y, $gamePlayer.direction(), 2);
                $gamePlayer.requestMapReload();
                this._transfer = true;
            }
        }
        return _mapLoaded.apply(this, arguments);
    };

    function dresserOnMap() {
        return $gameMap.events().filter(function (e) { return e.event().name === 'Dresser'; })[0];
    }
    var _there = Game_Player.prototype.checkEventTriggerThere;
    Game_Player.prototype.checkEventTriggerThere = function (triggers) {
        _there.apply(this, arguments);
        if ($gameMap.mapId() !== OFFICE_MAP || $gameMap.isEventRunning() || !this.canStartLocalEvents() || triggers.indexOf(0) < 0) return;
        var ev = dresserOnMap();
        if (!ev) return;
        var d = this.direction(), x2 = $gameMap.roundXWithDirection(this.x, d), y2 = $gameMap.roundYWithDirection(this.y, d);
        var spots = [[ev.x, ev.y], [ev.x + 1, ev.y], [ev.x + 1, ev.y - 1]];
        if (spots.some(function (s) { return s[0] === x2 && s[1] === y2; })) ev.start();
    };
})();
