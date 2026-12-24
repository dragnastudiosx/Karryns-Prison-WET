// by DragnaStudios
(function () {
    var SHOP = WET.NamiShop;
    if (!SHOP) return;
    function karryn() { return $gameActors && $gameActors.actor(ACTOR_KARRYN_ID); }
    function prod(getter) { var a = karryn(); return a ? SHOP.product(a, getter) : 1; }
    function total(getter) { var a = karryn(); return a ? SHOP.sum(a, getter) : 0; }
    function today() { return (typeof Prison !== 'undefined' && Prison.date) || 0; }

    var JOB_FLAG = { waitress: 'isInWaitressBattle', receptionist: 'isInReceptionistBattle', glory: 'isInGloryBattle', stripper: 'isInStripperBattle' };
    var _extraGold = Game_Party.prototype.increaseExtraGoldReward;
    Game_Party.prototype.increaseExtraGoldReward = function (value) {
        if (value > 0) {
            var self = this, job = Object.keys(JOB_FLAG).filter(function (k) { return self[JOB_FLAG[k]]; })[0];
            if (job) {
                var m = prod(function (fx) { return fx.jobs && fx.jobs[job]; }) * prod(function (fx) { return fx.jobs && fx.jobs.all; });
                return _extraGold.call(this, value * m);
            }
        }
        return _extraGold.apply(this, arguments);
    };

    var EX = WET.InfExtras, INF = WET.Infirmary;
    if (EX) {
        var _patience = EX.patienceMult, _fatigue = EX.fatigueMult;
        EX.patienceMult = function () { return _patience.apply(this, arguments) * prod(function (fx) { return fx.infPatience; }); };
        EX.fatigueMult = function () { return _fatigue.apply(this, arguments) * prod(function (fx) { return fx.infFatigue; }); };
    }
    if (INF && INF.computeResults) {
        var _results = INF.computeResults;
        INF.computeResults = function () {
            var res = _results.apply(this, arguments);
            if (res && res.gold) res.gold = Math.round(res.gold * prod(function (fx) { return fx.infGold; }));
            return res;
        };
    }

    var Stable = WET.Stable;
    if (Stable && Stable.sellPrice) {
        var _sell = Stable.sellPrice;
        Stable.sellPrice = function () { return Math.round(_sell.apply(this, arguments) * prod(function (fx) { return fx.barnSale; })); };
    }
    if (Stable && Stable.careExpense) {
        var _care = Stable.careExpense;
        Stable.careExpense = function () { return Math.round(_care.apply(this, arguments) * prod(function (fx) { return fx.barnCare; })); };
    }

    var A = Game_Actor.prototype;
    var _newDayPoints = A.getNewDayEdictPoints;
    A.getNewDayEdictPoints = function () {
        _newDayPoints.apply(this, arguments);
        if (this.actorId() !== ACTOR_KARRYN_ID || $gameSwitches.value(SWITCH_POST_CAPTAIN_INTERMISSION_ID)) return;
        var self = this;
        SHOP.worn(this).forEach(function (fx) { if (fx.edictEvery && today() % fx.edictEvery === 0) self._storedEdictPoints += 1; });
    };

    var _advance = A.modding_advanceNextDay;
    A.modding_advanceNextDay = function () {
        if (_advance) _advance.apply(this, arguments);
        if (this.actorId() !== ACTOR_KARRYN_ID) return;
        var cut = total(function (fx) { return fx.debt; });
        if (cut > 0 && today() % 7 === 0) $gameParty.loseGold(Math.floor($gameParty.gold() * Math.min(0.9, cut)));
    };

    var _turnEnd = A.onTurnEnd;
    A.onTurnEnd = function () {
        if (this.actorId() === ACTOR_KARRYN_ID && $gameParty.inBattle() && !$gameScreen.isMapMode()) {
            var chance = total(function (fx) { return fx.remote; });
            if (chance > 0 && Math.random() < chance && this.orgasmPoint) {
                this.gainPleasure(Math.round(this.orgasmPoint() * 0.08));
                if (BattleManager._logWindow) BattleManager._logWindow.push('addText', "\\C[27]Nami's remote buzzes! " + this.displayName() + ' jolts and squirms.\\C[0]');
            }
        }
        return _turnEnd.apply(this, arguments);
    };

    var DESIRES = ['gainMouthDesire', 'gainBoobsDesire', 'gainPussyDesire', 'gainButtDesire', 'gainCockDesire'];
    var _preBattle = A.preBattleSetup;
    A.preBattleSetup = function () {
        _preBattle.apply(this, arguments);
        var candy = $gameSystem && $gameSystem._wetNamiCandy;
        if (this.actorId() === ACTOR_KARRYN_ID && candy) {
            var self = this;
            DESIRES.forEach(function (fn) { if (self[fn]) self[fn](candy); });
            $gameSystem._wetNamiCandy = 0;
        }
    };

    SHOP.useSupply = function (it) {
        var a = karryn(), u = (it.fx && it.fx.use) || {};
        if (!a) return;
        if (u.fatigue) a.gainFatigue(u.fatigue);
        if (u.candy) $gameSystem._wetNamiCandy = Math.max($gameSystem._wetNamiCandy || 0, u.candy);
        if (u.calm && a.resetDesires) a.resetDesires();
        if (u.order) $gameParty.increaseOrder(u.order);
        a.refresh();
    };
})();
