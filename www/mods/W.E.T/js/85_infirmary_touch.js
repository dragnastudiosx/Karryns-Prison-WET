// by DragnaStudios
(function () {
    var INF = WET.Infirmary, CI = WET.CutIn;
    if (!INF || !CI) return;

    var T = WET.InfTouch = {
        GAP: 4,
        MAX_SHIFT: 6,
        MAX_GROPE: 2,
        MAX_JERK: 2,
        BASE: 0.075,
        FAR: 0.025,
        CAP: 0.22,
        GT_CHANCE: 0.4,
        LV: [0.35, 0.7, 1, 1.25],
        CTX_ACTS: {
            stand: ['boobs', 'kiss'],
            work: ['boobs'],
            ride: ['boobs', 'butt', 'spank'],
            suck: ['boobs', 'nipples']
        },
        WEIGHT: { boobs: 3, nipples: 2, butt: 3, spank: 2, pussy: 1.5, clit: 1.5, kiss: 1.5 },
        RACE_PREF: { orc: { boobs: 2, spank: 1.6 }, goblin: { butt: 1.8, spank: 1.5, pussy: 1.5 }, lizardman: { nipples: 1.6, clit: 1.4 }, nerd: { boobs: 1.6, kiss: 0.5 }, human: { kiss: 1.4 } },
        GROUP: { boobs: 'top', nipples: 'top', butt: 'bottom', spank: 'spank', pussy: 'front', clit: 'front', kiss: 'kiss' },
        HIT: { top: 'breast', bottom: 'butt', spank: 'butt', front: 'butt', kiss: 'breast' },
        CUT: { spank: 'butt' },
        REQ: { boobs: 'boobsPettingBoobsDesireRequirement', nipples: 'nipplesPettingBoobsDesireRequirement', butt: 'buttPettingButtDesireRequirement', spank: 'buttPettingButtDesireRequirement',
               pussy: 'pussyPettingPussyDesireRequirement', clit: 'clitPettingPussyDesireRequirement' },
        DESIRE: { boobs: 'boobsDesire', nipples: 'boobsDesire', butt: 'buttDesire', spank: 'buttDesire', pussy: 'pussyDesire', clit: 'pussyDesire', kiss: 'mouthDesire' }
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function rnd(a, b) { return a + Math.randomInt(b - a + 1); }
    function turn() { return $gameTroop && $gameTroop.turnCount ? $gameTroop.turnCount() : 0; }
    function EX() { return WET.InfExtras || null; }
    function weighted(list, w) {
        var total = 0;
        list.forEach(function (x) { total += w(x); });
        var r = Math.random() * total;
        for (var i = 0; i < list.length; i++) { r -= w(list[i]); if (r <= 0) return list[i]; }
        return list[list.length - 1];
    }

    T.desireOK = function (act, a) {
        a = a || karryn();
        var have = a[T.DESIRE[act]] || 0, need;
        try {
            if (act === 'kiss') need = a.kissingMouthDesireRequirement ? a.kissingMouthDesireRequirement(typeof KISS_LVL_ONE !== 'undefined' ? KISS_LVL_ONE : 1) : 75;
            else need = a[T.REQ[act]] ? a[T.REQ[act]]() : 999;
        } catch (e) { need = 999; }
        return have >= need;
    };
    T.ctx = function () {
        var st = karryn()._wetInf, d = INF.data;
        if (!st || !d) return null;
        if (st.pose === 1) return d.act ? 'work' : 'stand';
        if (st.pose === 2) return 'ride';
        if (st.pose === 3) return 'suck';
        return null;
    };
    T.acts = function (ctx) {
        return (T.CTX_ACTS[ctx] || []).filter(function (x) { return T.desireOK(x); });
    };
    T.strapped = function (p) { return p.patience <= 0 && !!(EX() && EX().straps && EX().straps()); };
    T.chance = function (p) {
        var nat = INF.nature();
        var c = T.BASE * T.LV[INF.level()] * (p.fake ? 1.5 : 1) * (p.lust || 1) * (p.erect ? 1.3 : 1);
        if (nat === 'nympho') c *= 1.3; else if (nat === 'proud') c *= 0.8;
        return Math.min(T.CAP, c);
    };
    T.busy = function () {
        var d = INF.data;
        return !d || d.hold || INF.cutInPlaying() || (INF.cutQueue && INF.cutQueue.length > 0) ||
               !!(WET.GroupTherapy && WET.GroupTherapy.active);
    };

    T.showCut = function (act, look) {
        if (ConfigManager.remCutinsDisabled) return;
        var r = CI.play(act, look);
        if (!r.shown) return;
        var frames = r.frames + INF.CUTIN_TAIL;
        INF.cutInEnd = Date.now() + Math.min(INF.CUTIN_MAX_MS, Math.max(INF.CUTIN_MIN_MS, Math.round(frames * 1000 / 60) + INF.CUTIN_HOLD_MS));
    };
    function mark(d) {
        d.touch = d.touch || { last: -99, n: 0 };
        d.touch.last = turn();
        d.touch.n = (d.touch.n || 0) + 1;
    }
    function feel(act, ratio) {
        var a = karryn();
        CI.voice(act);
        CI.desire(act, rnd(3, 6), a);
        CI.record(act, a);
        INF.gainKarryn(ratio);
    }

    T.grope = function (e, act, ctx) {
        var p = e._wetPatient, d = INF.data, grp = T.GROUP[act];
        var proud = INF.nature() === 'proud' && !(WET.Nature && WET.Nature.crackRatio() >= 0.5);
        p.gropes = (p.gropes || 0) + 1;
        mark(d);
        var L = INF.loadLines(), nk = 'grab_' + act + '_' + ctx;
        INF.narrate(L['n_' + nk] ? nk : 'grab_' + act, e);
        T.showCut(T.CUT[act] || act, { race: p.race, style: p.style, skin: p.skin });
        if (act === 'spank') INF.se(Math.random() < 0.35 ? '+A4_Spank_b' : '+A4_Spank_a', 95);
        feel(act, (0.025 + INF.level() * 0.01) * (proud ? 0.5 : 1));
        INF.gainPatient(e, 0.03);
        INF.hit(T.HIT[grp], 0.75);
        INF.say('grab_' + grp + '_' + (ctx === 'work' ? 'stand' : ctx), e);
        if (Math.random() < 0.7) INF.patientSay(e, 'p_grab_' + grp);
        INF.updateLook();
    };

    T.jerk = function (e, here) {
        var p = e._wetPatient, d = INF.data, a = karryn();
        p.jerks = (p.jerks || 0) + 1;
        mark(d);
        INF.gainPatient(e, 0.07);
        if (!here) { INF.narrate('jerk_far', e); return; }
        INF.narrate(p.sheet ? 'jerk_sheet' : 'jerk', e);
        if (Math.random() < 0.75) INF.patientSay(e, 'p_jerk');
        if (Math.random() < 0.6) INF.say('jerk_watch', e);
        if (INF.level() >= 1 && a.gainCockDesire) { try { a.gainCockDesire(rnd(2, 4)); } catch (err) { } }
        if (INF.level() >= 2) INF.gainKarryn(0.01);
        INF.hit(p.sheet ? 'tent' : 'cock', 0.5);
    };

    T.roll = function (e) {
        if (!INF.active || T.busy()) return;
        var d = INF.data, p = e && e._wetPatient;
        if (!p || p.done || p.bed < 0 || p.cumming || T.strapped(p) || INF.stock(e) <= 0) return;
        d.touch = d.touch || { last: -99, n: 0 };
        if ((d.touch.n || 0) >= T.MAX_SHIFT || turn() - d.touch.last < T.GAP) return;
        var here = e === INF.current();
        if (!here) {
            if (!p.erect || (p.jerks || 0) >= T.MAX_JERK) return;
            if (Math.random() < T.FAR * T.LV[INF.level()] * (p.fake ? 1.4 : 1) * (p.lust || 1)) T.jerk(e, false);
            return;
        }
        if (Math.random() >= T.chance(p)) return;
        var ctx = T.ctx();
        if (!ctx) return;
        var acts = T.acts(ctx);
        if (acts.length) {
            if ((p.gropes || 0) >= T.MAX_GROPE) return;
            var pref = T.RACE_PREF[p.race] || {};
            T.grope(e, weighted(acts, function (x) { return T.WEIGHT[x] * (pref[x] || 1); }), ctx);
        } else if (ctx === 'stand' && (p.erect || INF.pct(e) >= 0.3) && (p.jerks || 0) < T.MAX_JERK) {
            T.jerk(e, true);
        }
    };

    var _act = INF.patientAct;
    INF.patientAct = function (enemy) {
        var r = _act.apply(this, arguments);
        try { T.roll(enemy); } catch (err) { console.error('[W.E.T] infirmary touch', err); }
        return r;
    };

    INF.passiveWhere = function (e) {
        var a = karryn(), st = a._wetInf, d = INF.data, p = e._wetPatient;
        if (!st || !d || !p || e !== INF.current() || st.pose !== 1 || d.act || p.sheet) return null;
        var body = 35, face = 90;
        try {
            if (a.bodyBukkakeCockDesireRequirement) body = a.bodyBukkakeCockDesireRequirement();
            if (a.faceBukkakeCockDesireRequirement) face = a.faceBukkakeCockDesireRequirement();
        } catch (err) { }
        var cd = a.cockDesire || 0;
        if (cd >= face && Math.random() < 0.5) return 'face';
        if (cd >= body) return 'boobs';
        return null;
    };
    INF.passiveCum = function (e, where) {
        if (where !== 'face' && where !== 'boobs') return;
        INF.say('cum_passive_' + where, e);
        CI.voice(where === 'face' ? 'karryn_ejaculate_face' : 'karryn_ejaculate_bukkake', Math.max(1, INF.level()));
        INF.hit('breast', 1);
    };

    var GT = WET.GroupTherapy;
    if (!GT) return;
    T.GT_OPTIONS = {
        hand: ['boobs', 'nipples', 'kiss'],
        mouth: ['boobs', 'nipples'],
        pussy: ['clit', 'boobs'],
        anal: ['butt', 'nipples', 'boobs']
    };
    function gtNarrate(key, slot) {
        var L = GT.loadLines(), list = L['n_' + key + (GT.mode === 'exhausted' ? '@exhausted' : '')] || L['n_' + key] || [];
        if (!list.length) return;
        var row = list[Math.randomInt(list.length)];
        (Array.isArray(row) ? row : [row]).forEach(function (t) {
            INF.log('\\C[8]' + String(t).replace(/\{name\}/g, slot.name) + '\\C[0]');
        });
    }
    GT.touch = function () {
        if (!GT.active || GT.touched === GT.token || Math.random() >= T.GT_CHANCE) return;
        var a = karryn(), x = a._wetInf && a._wetInf.gt, s = GT.slots;
        if (!x || !s || x.cumming || CI.isPlaying(a)) return;
        var all = GT.mode === 'exhausted', opts = [];
        Object.keys(T.GT_OPTIONS).forEach(function (h) {
            if (!s[h]) return;
            T.GT_OPTIONS[h].forEach(function (act) {
                if (act === 'kiss' && x.mouth) return;
                if (all || T.desireOK(act, a)) opts.push({ act: act, slot: s[h] });
            });
        });
        if (!opts.length) return;
        GT.touched = GT.token;
        var o = weighted(opts, function (v) { return T.WEIGHT[v.act]; }), grp = T.GROUP[o.act];
        gtNarrate('gt_touch_' + o.act, o.slot);
        T.showCut(o.act, { race: o.slot.race, style: o.slot.style, skin: o.slot.skin });
        CI.voice(o.act);
        CI.desire(o.act, rnd(3, 6), a);
        CI.record(o.act, a);
        a.gainPleasure(Math.max(1, Math.round(a.orgasmPoint() * 0.05)));
        INF.hit(T.HIT[grp], 0.9);
        GT.say('gt_touch_' + grp);
        if (Math.random() < 0.75) GT.patientSay(o.slot, 'gtp_touch');
    };
})();
