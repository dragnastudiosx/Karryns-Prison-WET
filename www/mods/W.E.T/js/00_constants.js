// by DragnaStudios
(function () {
    WET.DEBUG = false;
    if (window.WET_DEV === true) WET.DEBUG = true;
    WET.RELEASE = '1.8';
    var DATA_NAMES = ['$dataActors', '$dataClasses', '$dataSkills', '$dataItems', '$dataWeapons', '$dataArmors', '$dataEnemies',
                      '$dataTroops', '$dataStates', '$dataAnimations', '$dataTilesets', '$dataCommonEvents', '$dataSystem',
                      '$dataMapInfos', '$dataMap', '$dataDoodads'];
    WET._dataLoading = null;
    var _wetDataOnLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        var name = null;
        for (var i = 0; i < DATA_NAMES.length && !name; i++) if (object && window[DATA_NAMES[i]] === object) name = DATA_NAMES[i];
        WET._dataLoading = { object: object, name: name };
        return _wetDataOnLoad.apply(this, arguments);
    };
    WET.isData = function (object, name) {
        if (!object) return false;
        if (window[name] === object) return true;
        var l = WET._dataLoading;
        return !!(l && l.object === object && l.name === name);
    };
    WET.validBattlerNum = function (data) {
        var list = (data && data.dataBatternameNum) || [];
        if (!list.length) return null;
        var n = list[Math.randomInt(list.length)];
        return n < 10 ? '0' + n : String(n);
    };
    WET.ensureBattlerNum = function (enemy) {
        if (!enemy || !enemy.enemy || !enemy.enemy()) return;
        var n = enemy._battlerNameNum;
        if (n !== undefined && n !== null && n !== '' && String(n) !== 'undefined') return;
        var v = WET.validBattlerNum(enemy.enemy());
        if (v) enemy._battlerNameNum = v;
    };
    if (typeof Wanted_Enemy !== 'undefined') {
        var _wantedInit = Wanted_Enemy.prototype.initialize;
        Wanted_Enemy.prototype.initialize = function (enemy) {
            if (enemy && enemy.enemy && !enemy.isUnique && !enemy.isBossType) WET.ensureBattlerNum(enemy);
            return _wantedInit.apply(this, arguments);
        };
    }
    WET.repairWanted = function () {
        var list = window.$gameParty && $gameParty._wantedEnemies;
        if (!list) return 0;
        var fixed = 0;
        list.forEach(function (w) {
            if (!w || typeof w._battlerName !== 'string' || !/_(undefined|null|NaN)?$/.test(w._battlerName)) return;
            var num = WET.validBattlerNum($dataEnemies[w._enemyId]);
            if (!num || !w._enemyType) return;
            w._battlerName = w._enemyType + '_' + num;
            fixed++;
        });
        return fixed;
    };
    var _extractSave = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function () {
        _extractSave.apply(this, arguments);
        try { WET.repairWanted(); } catch (e) { console.error('[W.E.T] wanted repair', e); }
    };
    WET.TITLE_TAG = ' [W.E.T] [' + WET.RELEASE + ']';
    WET.tagTitle = function () {
        if (document.title.indexOf(WET.TITLE_TAG) < 0) document.title = document.title + WET.TITLE_TAG;
    };
    if (typeof Scene_Boot !== 'undefined') {
        var _updateTitle = Scene_Boot.prototype.updateDocumentTitle;
        Scene_Boot.prototype.updateDocumentTitle = function () {
            _updateTitle.apply(this, arguments);
            WET.tagTitle();
        };
    }
    if (document.title) WET.tagTitle();
    if (typeof Window_Base !== 'undefined' && !Window_Base.prototype.clear) {
        Window_Base.prototype.clear = function () { if (this.contents) this.contents.clear(); };
    }
    WET.MAP = { BARN: 900, BARN_INSIDE: 901, NAMI_OFFICE: 902, HIDDEN_CAVE: 903, NO_MANS_HOLLOW: 904, OLD: { 80: 900, 81: 901, 82: 902 } };
    WET.tr = function (text) { return text; };
    WET.trLine = function (line) { return line; };

    WET.SPECIES = ['dogman', 'pigman', 'horseman'];
    WET.SPECIES_NAME = { dogman: 'Dog', pigman: 'Pig', horseman: 'Horse' };

    WET.CFG = {
        STALLS: 15,
        STALL_PRICES: [0, 0, 200, 300, 450, 600, 800, 1000, 1250, 1500, 1750, 2000, 2300, 2600, 3000, 3400],
        TOKEN_PRICE: { dogman: 200, pigman: 300, horseman: 600 },
        FEED_COST: { dogman: 1, pigman: 1, horseman: 2 },
        FEED_SACK_PRICE: 25,
        SILO_BASE: 4,
        SILO_MAX: 12,
        SLUT_REQ: { dogman: 40, pigman: 100, horseman: 175 },
        FATIGUE: { clean: 1, cheap: 3, oral: 4, sex: 7, train: 3 },
        BOND_MAX: 10,
        BOND_TO_ADOPT: 10,
        BOND: { clean: 1, pet: 1, calm: 2 },
        ADOPT_LOSS_DAYS: 3,
        ADOPT_LOSS_BOND: 5,
        TRAINING_MAX: 5,
        CALM_TRAINING: 1,
        CALM_HEAT: 2,
        PROVOKE_HEAT: 2,
        TRAIN_POINTS: 2,
        SATED_DAYS: 2,
        STARVE: { breakout: 2, gone: 4, bondLoss: 1, orderLoss: 2 },
        MIN_DAYS_BEFORE_SALE: 2,
        MAX_STAT: 3,

        SIZE_WEIGHTS: {
            dogman:   [30, 45, 20, 5],
            pigman:   [25, 45, 25, 5],
            horseman: [0, 15, 50, 35]
        },
        VOLUME_ML: {
            dogman:   [15, 40],
            pigman:   [150, 300],
            horseman: [60, 120]
        },
        BALLS_VOLUME_MULT: [0.6, 1, 1.5, 2.2]
    };

    WET.GAME = {
        EDICT_LEVEL_FOUR_SUBJUGATED: 375,
        PASSIVE_BJ_COUNT_ONE: 142,
        LAST_MAP_ID: 79
    };

    WET.IDS = {
        TILESET_DUNGEON: 101
    };
})();
