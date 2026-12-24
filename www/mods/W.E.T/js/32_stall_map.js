// by DragnaStudios
(function () {
    var Stable = WET.Stable;

    var SPRITES = { dogman: 'DogMan', pigman: 'PigMan', horseman: 'HorseMan' };
    var LOOKS = 8;
    WET.STALL_SPRITES = SPRITES;

    function spriteFor(token) {
        var base = SPRITES[token.species];
        var tries = [];
        if (token.heat >= WET.CFG.MAX_STAT - 1) tries.push(base + '_erect');
        if (token.filth >= WET.CFG.MAX_STAT) tries.push(base + '_dirty');
        for (var i = 0; i < tries.length; i++) {
            if (WET.findOverride('img/characters/' + tries[i] + '.png')) return tries[i];
        }
        return base;
    }

    function lookOf(token) {
        if (token.look === undefined) token.look = Math.randomInt(LOOKS);
        return token.look;
    }

    var _newToken = Stable.newToken;
    Stable.newToken = function () {
        var token = _newToken.apply(this, arguments);
        if (token.look === undefined) token.look = Math.randomInt(LOOKS);
        return token;
    };

    function stallTag(event, key) {
        var data = event.event();
        var value = data && data.meta && data.meta[key];
        return value ? Number(value) : 0;
    }

    Game_Event.prototype.wetStallRole = function () {
        if (this._wetStallRole === undefined) {
            this._wetStallRole = null;
            var roles = { WET_Stall: 'menu', WET_StallCreature: 'creature', WET_StallGate: 'gate' };
            for (var key in roles) {
                var n = stallTag(this, key);
                if (n) { this._wetStallRole = { role: roles[key], stall: n }; break; }
            }
        }
        return this._wetStallRole;
    };

    WET.syncStallEvents = function () {
        if (!$gameMap || !$gameMap.mapId()) return;
        $gameMap.events().forEach(function (ev) {
            var info = ev.wetStallRole();
            if (!info) return;
            var stall = Stable.stall(info.stall);
            var token = stall && stall.token;
            var loose = !!(token && token.loose);
            var on = info.role === 'menu' ? !!(stall && stall.open)
                   : info.role === 'gate' ? loose || !!(stall && stall.gateOpen)
                   : loose;
            var key = [$gameMap.mapId(), ev.eventId(), 'A'];
            if ($gameSelfSwitches.value(key) !== on) $gameSelfSwitches.setValue(key, on);
            if (info.role === 'creature') {
                var home = ev.event();
                if (!loose && (ev.x !== home.x || ev.y !== home.y)) { ev.locate(home.x, home.y); ev.setDirection(2); }
                ev._pageIndex = -2; ev.refresh();
            }
        });
    };

    WET.BARN_BATTLEBACKS = {};
    WET.BARN_BATTLEBACKS[WET.MAP.BARN] = ['Floor7', 'Prison1'];
    WET.BARN_BATTLEBACKS[WET.MAP.BARN_INSIDE] = ['WET_BarnInterior', 'WET_BarnBox'];
    function applyBattlebacks(mapId) {
        var bb = WET.BARN_BATTLEBACKS[mapId];
        if (!bb || !$dataMap || $dataMap.battleback1Name) return;
        $dataMap.specifyBattleback = true;
        $dataMap.battleback1Name = bb[0];
        $dataMap.battleback2Name = bb[1];
    }
    var _loadMapData = DataManager.loadMapData;
    DataManager.loadMapData = function (mapId) {
        WET._loadingMapId = mapId;
        return _loadMapData.apply(this, arguments);
    };
    var _dmOnLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _dmOnLoad.apply(this, arguments);
        if (WET.isData(object, '$dataMap')) applyBattlebacks(WET._loadingMapId);
    };
    var _mapSetup = Game_Map.prototype.setup;
    Game_Map.prototype.setup = function (mapId) {
        applyBattlebacks(mapId);
        _mapSetup.apply(this, arguments);
    };

    WET.BARN_OUTSIDE_MAP = WET.MAP.BARN;
    WET.BARN_INSIDE_MAP = WET.MAP.BARN_INSIDE;
    var _bordersOnTransfer = Game_Screen.prototype.changeMapBordersBackgroundOnTransfer;
    Game_Screen.prototype.changeMapBordersBackgroundOnTransfer = function () {
        _bordersOnTransfer.apply(this, arguments);
        var mapId = $gameMap.mapId();
        if (mapId === WET.BARN_OUTSIDE_MAP) {
            if (Prison.isNightMode() && !Prison.prisonLevelFourIsAnarchy() && !Prison.prisonLevelFourIsRioting())
                this.setMapBordersBackgroundBasement4Night();
            else
                this.setMapBordersBackgroundBasement4();
            return;
        }
        if (mapId !== WET.BARN_INSIDE_MAP) return;
        var night = Prison.isNightMode() && WET.findOverride('img/system/MapBorders_Bg_Barn_Night.png');
        if (!night && !WET.findOverride('img/system/MapBorders_Bg_Barn.png')) return;
        this.setMapBordersBackgroundName(night ? 'MapBorders_Bg_Barn_Night' : 'MapBorders_Bg_Barn');
        this._remLowerBordersRefreshNeeded = true;
    };

    var _sceneMapStart = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _sceneMapStart.call(this);
        WET.syncStallEvents();
    };

    var _setupPageSettings = Game_Event.prototype.setupPageSettings;
    Game_Event.prototype.setupPageSettings = function () {
        _setupPageSettings.call(this);
        var info = this.wetStallRole();
        if (info && (info.role === 'gate' || info.role === 'menu')) this.setDirectionFix(true);
        if (info && info.role === 'gate') {
            var gateStall = Stable.stall(info.stall);
            var gateToken = gateStall && gateStall.token;
            if (gateStall && (gateStall.gateOpen || (gateToken && gateToken.loose))) this.setImage('', 0);
            return;
        }
        if (!info || info.role !== 'creature') return;
        var stall = Stable.stall(info.stall);
        var token = stall && stall.token;
        if (token) {
            this.setImage(spriteFor(token), lookOf(token));
            this.setPriorityType(1);
            this.setWalkAnime(true);
            this.setStepAnime(true);
            this.setThrough(false);
            if (token.loose) this._trigger = 2;
        } else {
            this.setImage('', 0);
            this.setThrough(true);
        }
    };

    var LOOSE_SLOWDOWN = 3;
    var _distancePerFrame = Game_CharacterBase.prototype.distancePerFrame;
    Game_Event.prototype.distancePerFrame = function () {
        var d = _distancePerFrame.call(this);
        var info = this.wetStallRole && this.wetStallRole();
        if (!info || info.role !== 'creature') return d;
        var stall = Stable.stall(info.stall);
        return stall && stall.token && stall.token.loose ? d / LOOSE_SLOWDOWN : d;
    };

    var _eventList = Game_Event.prototype.list;
    Game_Event.prototype.list = function () {
        var list = _eventList.call(this);
        var info = this.wetStallRole();
        if (info && (info.role === 'menu' || info.role === 'gate') && (!list || list.length <= 1)) {
            var command = (info.role === 'menu' ? 'WET_StallWall ' : 'WET_Gate ') + info.stall;
            return [
                { code: 356, indent: 0, parameters: [command] },
                { code: 0, indent: 0, parameters: [] }
            ];
        }
        return list;
    };

    var _updateSelfMovement = Game_Event.prototype.updateSelfMovement;
    Game_Event.prototype.updateSelfMovement = function () {
        var info = this.wetStallRole();
        if (info && info.role === 'creature') {
            var stall = Stable.stall(info.stall);
            if (!stall || !stall.token) return;
            if (stall.gateOpen && !stall.token.loose) return;
        }
        _updateSelfMovement.call(this);
    };

    WET.useStallGate = function (interpreter, index) {
        var stall = Stable.stall(index);
        if (!stall) return;
        var token = stall.token;
        if (token && token.loose) {
            WET.addNotice(WET.dawnTone('The gate of stall ' + index + ' is broken open. The creature is loose!', 'bad'));
        } else if (!WET.hasEdict || !WET.hasEdict(WET.EDICT.GATE_KEYS)) {
            WET.addNotice(WET.dawnTone('The gate of stall ' + index + ' is locked.', 'neutral'));
        } else {
            var open = !!stall.gateOpen;
            WET.addNotice(WET.dawnTone('Stall ' + index + ': the gate is ' + (open ? 'open' : 'closed') + '.', 'neutral'));
            $gameMessage.setChoices([open ? 'Close the gate' : 'Open the gate', 'Leave it'], 0, 1);
            if ($gameMessage.setChoiceResults) $gameMessage.setChoiceResults([0, 1]);
            if ($gameMessage.setChoiceEnables) $gameMessage.setChoiceEnables([true, true]);
            $gameMessage.setChoiceCallback(function (choice) {
                if (choice !== 0) return;
                stall.gateOpen = !open;
                WET.syncStallEvents();
            });
        }
        interpreter.setWaitMode('message');
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'WET_Gate') WET.useStallGate(this, Number(args[0]) || 1);
    };
})();
