// by DragnaStudios
(function () {
    var SW = WET.SWITCH = { BARN: 3001, FUTA: 3002, NAMI_SECRET: 3005, BREEDING_SHOWS: 3006, WALL_STUCK: 3007, NAMI_PERMISSION: 3008 };
    var LAST_SWITCH = 3010;

    function reserveSwitches() {
        var names = $dataSystem.switches;
        while (names.length <= LAST_SWITCH) names.push('');
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSystem')) reserveSwitches();
    };
    if (window.$dataSystem) reserveSwitches();

    WET.syncSwitches = function () {
        if (!$gameSwitches || !$gameActors || !$gameActors.actor(ACTOR_KARRYN_ID)) return;
        var E = WET.EDICT || {};
        if (WET.hasEdict(E.STALLS_1) && !$gameSwitches.value(SW.BARN)) $gameSwitches.setValue(SW.BARN, true);
        var futa = WET.hasEdict(E.FUTA) || WET.hasEdict(E.FUTA_TAKEOVER);
        if ($gameSwitches.value(SW.FUTA) !== futa) $gameSwitches.setValue(SW.FUTA, futa);
        var secret = !!WET.hasEdict(E.NAMI_SECRET);
        if ($gameSwitches.value(SW.NAMI_SECRET) !== secret) $gameSwitches.setValue(SW.NAMI_SECRET, secret);
        var shows = !!WET.hasEdict(E.SHOWS);
        if ($gameSwitches.value(SW.BREEDING_SHOWS) !== shows) $gameSwitches.setValue(SW.BREEDING_SHOWS, shows);
    };

    ['learnSkill', 'forgetSkill'].forEach(function (fn) {
        var orig = Game_Actor.prototype[fn];
        Game_Actor.prototype[fn] = function () {
            var r = orig.apply(this, arguments);
            if (this.actorId() === ACTOR_KARRYN_ID) WET.syncSwitches();
            return r;
        };
    });
    var _onAfterLoad = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function () {
        _onAfterLoad.apply(this, arguments);
        WET.syncSwitches();
    };
    var _mapStart = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        WET.syncSwitches();
        _mapStart.apply(this, arguments);
    };
})();
