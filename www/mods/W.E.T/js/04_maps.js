// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var DIR = path.join(WET.MOD_DIR, 'data');
    var MAPS = /^Map\d{3}\.json$/;

    var DEV_COPY = fs.existsSync(path.join(WET.WWW, 'Game.rpgproject')) || fs.existsSync(path.join(WET.WWW, 'game.rmmzproject'));
    function modFile(src) {
        if (!MAPS.test(src) || !fs.existsSync(path.join(DIR, src))) return false;
        return !(DEV_COPY && fs.existsSync(path.join(WET.WWW, 'data', src)));
    }

    var _loadDataFile = DataManager.loadDataFile;
    DataManager.loadDataFile = function (name, src) {
        if (modFile(src)) return _loadDataFile.call(this, name, '../' + WET.MOD_URL + 'data/' + src);
        return _loadDataFile.apply(this, arguments);
    };

    var infosFile = path.join(DIR, 'MapInfos.json');
    var infos = fs.existsSync(infosFile) ? JSON.parse(fs.readFileSync(infosFile, 'utf8')) : [];
    function injectInfos() {
        infos.forEach(function (m) { if (m && !$dataMapInfos[m.id]) $dataMapInfos[m.id] = m; });
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataMapInfos')) injectInfos();
    };
    if (window.$dataMapInfos) injectInfos();

    var MAP_IDS_VERSION = 2;
    var TELEPORT_MAP_VAR = 164;

    WET.migrateMapIds = function () {
        var sys = $gameSystem;
        if (!sys || sys._wetMapIds === MAP_IDS_VERSION) return;
        var usedWet = Object.keys(sys).some(function (k) { return k.indexOf('_wet') === 0; });
        sys._wetMapIds = MAP_IDS_VERSION;
        if (!usedWet) return;
        var OLD = WET.MAP.OLD, moved = [];
        function to(id) { return OLD[id] || id; }
        if ($gameMap && OLD[$gameMap._mapId]) { moved.push('map ' + $gameMap._mapId); $gameMap._mapId = to($gameMap._mapId); }
        if ($gamePlayer && OLD[$gamePlayer._newMapId]) $gamePlayer._newMapId = to($gamePlayer._newMapId);
        var data = $gameSelfSwitches && $gameSelfSwitches._data;
        if (data) Object.keys(data).forEach(function (key) {
            var parts = key.split(',');
            if (!OLD[parts[0]]) return;
            parts[0] = OLD[parts[0]];
            var next = parts.join(',');
            if (!(next in data)) { data[next] = data[key]; moved.push('self ' + key); }
        });
        if ($gameVariables && OLD[$gameVariables.value(TELEPORT_MAP_VAR)]) {
            $gameVariables._data[TELEPORT_MAP_VAR] = to($gameVariables.value(TELEPORT_MAP_VAR));
        }
        var names = $gameParty && $gameParty._mapNames;
        if (names) Object.keys(OLD).forEach(function (old) {
            if (names[old] && !names[OLD[old]]) names[OLD[old]] = names[old];
        });
        var bonus = sys._wetStable && sys._wetStable.bonus;
        if (bonus && OLD[bonus.foughtOn]) bonus.foughtOn = to(bonus.foughtOn);
        if (moved.length) console.log('[W.E.T] Map ids moved to ' + WET.MAP.BARN + '+: ' + moved.join(', '));
    };

    var _extract = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function () {
        _extract.apply(this, arguments);
        try { WET.migrateMapIds(); } catch (e) { console.error('[W.E.T] map ids', e); }
    };

    var _setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function () {
        _setupNewGame.apply(this, arguments);
        if ($gameSystem) $gameSystem._wetMapIds = MAP_IDS_VERSION;
    };

    var _levelName = Game_Party.prototype.getCurrentPrisonLevelName;
    Game_Party.prototype.getCurrentPrisonLevelName = function () {
        var floor = window.$dataMap && $dataMap.meta && parseInt($dataMap.meta['WET Floor'], 10);
        if (floor > 0) return TextManager.prisonMapLevelName.format(floor);
        return _levelName.apply(this, arguments);
    };

    var LEVEL_FOUR_MUSIC_MAPS = [WET.MAP.HIDDEN_CAVE, WET.MAP.NO_MANS_HOLLOW];
    function levelFourBgm() {
        if (Prison.prisonLevelFourIsRioting && Prison.prisonLevelFourIsRioting()) return [MAP_LEVEL_FOUR_RIOTING_BGM_NAME, MAP_LEVEL_FOUR_RIOTING_BGM_VOLUME];
        if ($gameParty.isNightMode && $gameParty.isNightMode()) {
            var a = $gameActors.actor(ACTOR_KARRYN_ID);
            return a && a.getMapReactionScore() >= VAR_DEF_RS_LV2_REQ
                ? [MAP_NIGHT_MODE_SLUTTY_BGM_NAME, MAP_NIGHT_MODE_SLUTTY_BGM_VOLUME]
                : [MAP_NIGHT_MODE_NORMAL_BGM_NAME, MAP_NIGHT_MODE_NORMAL_BGM_VOLUME];
        }
        return [MAP_LEVEL_FOUR_SUBJUGATED_BGM_NAME, MAP_LEVEL_FOUR_SUBJUGATED_BGM_VOLUME];
    }
    var _changeBgm = Scene_Map.prototype.changeBGMOnTransfer;
    Scene_Map.prototype.changeBGMOnTransfer = function () {
        if (LEVEL_FOUR_MUSIC_MAPS.indexOf($gameMap.mapId()) < 0) return _changeBgm.apply(this, arguments);
        var bgm = levelFourBgm();
        AudioManager.playBgm({ name: bgm[0], pan: 0, pitch: 100, pos: 0, volume: bgm[1] });
    };
})();
