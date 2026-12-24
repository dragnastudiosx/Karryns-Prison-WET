// by DragnaStudios
(function () {
    var Stable = WET.Stable;
    var AB = WET.AdoptBonus = {
        NAMES: { dogman: 'Watchdog', pigman: 'Thick Hide', horseman: 'Stampede' },
        STAMINA_RATE: 1.15,
        BLOCK_CHANCE: 0.5,
        CHARGE_RATE: 0.3,
        TRAINING_FOR_2: 3
    };

    AB.get = function () {
        var d = $gameSystem && $gameSystem._wetStable;
        return d && d.bonus || null;
    };
    AB.active = function (species) {
        var b = AB.get();
        return !!(b && b.maps > 0 && (!species || b.species === species));
    };
    function refreshKarryn() {
        var k = $gameActors && $gameActors.actor(ACTOR_KARRYN_ID);
        if (!k) return;
        k._baseParamCache = [];
        k.refresh();
    }
    AB.clear = function () { var d = Stable.data(); delete d.bonus; refreshKarryn(); };

    AB.label = function (stall) {
        var t = stall && stall.token;
        if (!t || !t.adopted) return '—';
        var b = AB.get(), on = b && b.maps > 0 && b.stall === Stable.data().stalls.indexOf(stall);
        return AB.NAMES[t.species] + (on ? ' (active)' : '');
    };

    AB.activate = function (stallIndex) {
        var s = Stable.stall(stallIndex), t = s && s.token;
        if (!t || !t.adopted) return;
        Stable.data().bonus = {
            species: t.species, stall: stallIndex, name: WET.creatureName(t) || WET.SPECIES_NAME[t.species],
            maps: (t.craft || 0) >= AB.TRAINING_FOR_2 ? 2 : 1, foughtOn: null
        };
        refreshKarryn();
    };

    function isPrisonBattle() {
        var id = $gameTroop._troopId;
        return !(WET.BarnScene && (WET.BarnScene.active || WET.BarnScene.pending)) && !(id >= 401 && id <= 406);
    }
    var _startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _startBattle.apply(this, arguments);
        var b = AB.get();
        if (!b || b.maps <= 0 || !isPrisonBattle()) return;
        b.foughtOn = $gameMap.mapId();
        if (b.species === 'horseman') AB.charge(b);
    };
    AB.charge = function (b) {
        var foes = $gameTroop.aliveMembers();
        if (!foes.length) return;
        var e = foes[Math.randomInt(foes.length)];
        var dmg = Math.max(1, Math.round(e.mhp * AB.CHARGE_RATE));
        e.gainHp(-dmg);
        if (e.isDead()) e.performCollapse();
        if (WET.playCreatureCry) WET.playCreatureCry('horseman', 100);
        if (BattleManager._logWindow) {
            BattleManager._logWindow.displayRemLine('\\C[27]' + b.name + '\\C[0] charges in and slams into ' + e.name() + '!');
        }
    };

    var _performTransfer = Game_Player.prototype.performTransfer;
    Game_Player.prototype.performTransfer = function () {
        var b = AB.get(), from = $gameMap.mapId();
        _performTransfer.apply(this, arguments);
        if (b && b.foughtOn && b.foughtOn === from && $gameMap.mapId() !== from) {
            b.maps--; b.foughtOn = null;
            if (b.maps <= 0) AB.clear();
        }
    };

    var _paramRate = Game_Actor.prototype.paramRate;
    Game_Actor.prototype.paramRate = function (paramId) {
        var r = _paramRate.apply(this, arguments);
        if (paramId === 0 && this.actorId() === ACTOR_KARRYN_ID && AB.active('pigman')) r *= AB.STAMINA_RATE;
        return r;
    };

    var _ambush = Game_Party.prototype.determineLevelFourAmbushMap;
    Game_Party.prototype.determineLevelFourAmbushMap = function () {
        _ambush.apply(this, arguments);
        if (AB.active('dogman') && $gameSwitches.value(SWITCH_LV4_TRIGGER_AMBUSH_ID) && Math.random() < AB.BLOCK_CHANCE) {
            $gameSwitches.setValue(SWITCH_LV4_TRIGGER_AMBUSH_ID, false);
        }
    };
    var _sneak = BattleManager.setEnemySneakAttackBattle;
    BattleManager.setEnemySneakAttackBattle = function () {
        if (AB.active('dogman') && Math.random() < AB.BLOCK_CHANCE) return;
        return _sneak.apply(this, arguments);
    };
})();
