// by DragnaStudios
(function () {
    var INF = WET.Infirmary, GT = WET.GroupTherapy;
    if (!INF || !GT) return;

    var X = WET.InfRest = {
        LONG: { hp: 0.6, mp: 0.4, calm: 0.25, wait: 0.9 },
        WARN: 0.2, COLLAPSE: 0.06,
        PENALTY: { exhausted: { order: -2, rep: -3, fatigue: 20 }, collapsed: { order: -1, rep: -1, fatigue: 12 } }
    };

    var DEF = { id: 5680, key: 'longrest', work: true, ik: 'INF_REST', icon: 80, min: 20, name: 'Long Break',
                desc: 'Sit down and really rest. Restores far more Stamina and Energy than a short break, but takes 20 minutes and every patient waits, even the one in front of you.' };
    var at = INF.SKILLS.indexOf(INF.byKey.rest);
    INF.SKILLS.splice(at >= 0 ? at + 1 : INF.SKILLS.length, 0, DEF);
    INF.byId[DEF.id] = DEF;
    INF.byKey[DEF.key] = DEF;
    var oi = INF.ORDER.indexOf('rest');
    INF.ORDER.splice(oi >= 0 ? oi + 1 : INF.ORDER.length, 0, DEF.key);

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function ratio(a) { return a.mhp > 0 ? a.hp / a.mhp : 1; }

    var _records = INF.records;
    INF.records = function () {
        var r = _records.apply(this, arguments);
        if (r.longrest === undefined) r.longrest = 0;
        if (r.exhausted === undefined) r.exhausted = 0;
        if (r.collapsed === undefined) r.collapsed = 0;
        return r;
    };

    var _show = INF.show;
    INF.show = function (d) {
        if (d.key !== DEF.key) return _show.apply(this, arguments);
        if (GT.active || !INF.active || !INF.data || INF.data.act || INF.data.hold || INF.ending) return false;
        var st = karryn()._wetInf;
        return !st || st.pose === 1;
    };
    var _can = INF.can;
    INF.can = function (d) {
        if (d.key !== DEF.key) return _can.apply(this, arguments);
        if (!INF.show(d)) return false;
        var a = karryn(), dd = INF.data;
        return (a.hp < a.mhp * 0.85 || a.mp < a.mmp * 0.85) && dd.limit - dd.time > DEF.min;
    };

    var _act = INF.karrynAct;
    INF.karrynAct = function (user, key) {
        if (key !== DEF.key || !INF.active || !INF.data || GT.active) return _act.apply(this, arguments);
        var r = _act.apply(this, arguments);
        var a = karryn(), d = INF.data, e = INF.current(), p = e && e._wetPatient, L = X.LONG;
        a.gainHp(Math.round(a.mhp * L.hp));
        a.gainMp(Math.round(a.mmp * L.mp));
        a.gainPleasure(-Math.round(a.orgasmPoint() * L.calm));
        if (p && !p.done) p.patience = Math.max(0, p.patience - L.wait * (d.lastMin || DEF.min));
        d.restMin = (d.restMin || 0) + (d.lastMin || DEF.min);
        if (ratio(a) > X.WARN) d.exhaustWarned = false;
        INF.records().longrest++;
        INF.say('longrest');
        INF.updateLook();
        return r;
    };

    X.busy = function () {
        var d = INF.data;
        if (!INF.active || !d || INF.ending || GT.active || d.hold) return true;
        return INF.patients().some(function (e) { return e._wetPatient && e._wetPatient.cumming; });
    };
    X.candidates = function () {
        var d = INF.data;
        return INF.patients().concat(d.queue).filter(function (e) {
            var p = e && e._wetPatient;
            return p && !p.done && INF.stock(e) > 0;
        });
    };
    X.check = function () {
        if (X.busy()) return;
        var a = karryn(), d = INF.data, r = ratio(a);
        if (!d.exhaustWarned && r <= X.WARN && r > X.COLLAPSE) { d.exhaustWarned = true; INF.say('exhausted_warn'); }
        if (r <= X.COLLAPSE) X.collapse();
    };
    X.collapse = function () {
        var d = INF.data;
        if (d.act) INF.backToWork('end');
        d.chart = null;
        var list = X.candidates(), first = INF.current();
        if (!first || list.indexOf(first) < 0) first = list[0] || null;
        if (!first) {
            INF.records().collapsed++;
            INF.say('exhausted_collapse');
            INF.voice('karryn_down_falldown');
            INF.finishShift('collapsed');
            return;
        }
        list.forEach(function (e) { e._wetPatient.erect = true; });
        GT.start(first, 'exhausted');
    };

    X.rescue = function () {
        var a = karryn();
        if (!INF.active || !INF.data || INF.ending || !a) return false;
        if (a.hp > 0 && !a.isDeathStateAffected()) return false;
        a.removeState(a.deathStateId());
        a.setHp(1);
        if (!X.busy()) X.collapse();
        return true;
    };
    function safeRescue() { try { X.rescue(); } catch (e) { console.error('[W.E.T] infirmary rescue', e); } }
    var _checkEnd = BattleManager.checkBattleEnd;
    BattleManager.checkBattleEnd = function () {
        safeRescue();
        return _checkEnd.apply(this, arguments);
    };
    var _isEnd = BattleManager.isBattleEnd;
    BattleManager.isBattleEnd = function () {
        safeRescue();
        return _isEnd.apply(this, arguments);
    };
    var _turnEnd = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        var r = _turnEnd.apply(this, arguments);
        safeRescue();
        return r;
    };

    var _endOfTurn = INF.endOfTurn;
    INF.endOfTurn = function () {
        var r = _endOfTurn.apply(this, arguments);
        try { X.check(); } catch (e) { console.error('[W.E.T] infirmary exhaustion', e); }
        return r;
    };

    var _compute = INF.computeResults;
    INF.computeResults = function (d) {
        var r = _compute.apply(this, arguments);
        if (d.restMin) r.minutes = Math.max(0, r.minutes - d.restMin);
        var pen = X.PENALTY[d.why];
        if (pen) {
            r.order += pen.order;
            r.rep += pen.rep;
            r.fatigueExtra = pen.fatigue;
        }
        return r;
    };
    var _finish = INF.finish;
    INF.finish = function () {
        var res = INF.results, a = karryn();
        var out = _finish.apply(this, arguments);
        if (res && res.fatigueExtra && a) {
            try { a.gainFatigue(res.fatigueExtra); } catch (e) { console.error('[W.E.T] infirmary exhaustion fatigue', e); }
        }
        return out;
    };
})();
