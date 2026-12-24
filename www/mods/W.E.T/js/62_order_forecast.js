// by DragnaStudios
(function () {
    var F = WET.OrderForecast = { applied: null };

    function has(key) { return !!(WET.hasEdict && WET.EDICT && WET.EDICT[key] && WET.hasEdict(WET.EDICT[key])); }

    F.barn = function () {
        var Stable = WET.Stable, CFG = WET.CFG;
        if (!Stable || !$gameSystem || !$gameSystem._wetStable) return 0;
        if (Stable.unlockedStalls && Stable.unlockedStalls() <= 0) return 0;
        var d = Stable.data(), list = [];
        for (var i = 1; i < d.stalls.length; i++) {
            var s = d.stalls[i];
            if (s && s.open && s.token) list.push(s);
        }
        if (!list.length) return has('CONTRACT') ? -3 : 0;
        var MAX = CFG.MAX_STAT, n = 0;
        n -= 2 * list.filter(function (s) { return s.token.loose; }).length;
        n -= list.filter(function (s) { return s.token.filth >= MAX; }).length;
        var tended = list.every(function (s) {
            return !s.token.loose && (s.today.done || s.today.byGuard) && s.token.heat < MAX;
        });
        if (tended) n += list.length >= 6 ? 2 : 1;
        if (has('STRICT')) n += list.filter(function (s) { return s.today.done; }).length;
        if (has('CONTRACT') && list.length < 5) n -= 3;
        if (has('RIBBONS') && Stable.stars) n += list.filter(function (s) { return !s.token.loose && Stable.stars(s.token) >= 5; }).length;
        return n;
    };

    F.nature = function () {
        var N = WET.Nature, d = N && N.data && N.data();
        return d && d.mode === 'nympho' && N.CFG && N.CFG.nymphoOrderPerDay ? N.CFG.nymphoOrderPerDay : 0;
    };

    F.total = function () {
        try { return F.barn() + F.nature(); } catch (e) { return 0; }
    };

    var _orderChangeValue = Game_Party.prototype.orderChangeValue;
    Game_Party.prototype.orderChangeValue = function () {
        var v = _orderChangeValue.apply(this, arguments), f = F.total();
        if (f) { v = Math.round(v + f); this._cacheOrderChange = v; }
        return v;
    };

    var _fromDayChange = Game_Party.prototype.increaseOrderFromDayChange;
    Game_Party.prototype.increaseOrderFromDayChange = function () {
        var barn = 0, nature = 0;
        try { barn = F.barn(); nature = F.nature(); } catch (e) {}
        F.applied = { day: Prison.date, barn: barn, nature: nature };
        return _fromDayChange.apply(this, arguments);
    };

    function take(key) {
        var a = F.applied;
        if (!a || a.day !== Prison.date || a[key] === null) return null;
        var v = a[key];
        a[key] = null;
        return v;
    }
    F.takeBarn = function () { return take('barn'); };
    F.takeNature = function () { return take('nature'); };
})();
