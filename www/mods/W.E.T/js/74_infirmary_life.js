// by DragnaStudios
(function () {
    var INF = WET.Infirmary, W = WET.InfWard, E = WET.EDICT, EX = WET.InfExtras;
    var good = WET.edictText.good, bad = WET.edictText.bad;

    function has(id) { return WET.hasEdict ? WET.hasEdict(id) : false; }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function today() { return (typeof Prison !== 'undefined' && Prison.date) || 0; }
    function sign(v) { return (v >= 0 ? '+' : '') + v; }
    function tint(v) { return (v > 0 ? '\\C[11]+' : v < 0 ? '\\C[10]' : '') + v + '\\C[0]'; }

    var L = WET.InfLife = {
        TRAITS: {
            calm: { name: 'Calm', desc: 'waits quietly and rarely complains', temper: 0.7, lust: 0.9, heal: 1, patience: 10, balloon: 'calm' },
            grumpy: { name: 'Short-tempered', desc: 'loses patience fast and yells about it', temper: 1.45, lust: 1, heal: 1, patience: -10, balloon: 'angry' },
            clingy: { name: 'Clingy', desc: 'wants the nurse all to himself', temper: 1.2, lust: 1.25, heal: 1, patience: 0, balloon: 'lewd' },
            shy: { name: 'Shy', desc: 'avoids her eyes and gets hard slowly', temper: 0.85, lust: 0.8, heal: 1, patience: 5, balloon: 'shy' },
            pervert: { name: 'Pervert', desc: 'stares at the nurse and gets hard in no time', temper: 1, lust: 1.45, heal: 1, patience: 0, balloon: 'lewd' },
            tough: { name: 'Tough', desc: 'shrugs off the pain but heals slowly', temper: 0.9, lust: 1, heal: 0.8, patience: 5, balloon: null },
            whiny: { name: 'Whiny', desc: 'complains about everything, but heals quickly', temper: 1.25, lust: 1, heal: 1.2, patience: -5, balloon: 'hurt' }
        },
        WEIGHTS: {
            human: { calm: 3, grumpy: 3, clingy: 2, shy: 2, pervert: 2, tough: 2, whiny: 2 },
            nerd: { calm: 2, shy: 5, clingy: 3, pervert: 3, whiny: 3, grumpy: 1 },
            goblin: { pervert: 5, clingy: 3, whiny: 3, grumpy: 2, calm: 1, tough: 1 },
            orc: { grumpy: 5, tough: 4, pervert: 2, calm: 1, clingy: 1 },
            lizardman: { calm: 4, tough: 4, shy: 2, grumpy: 2, pervert: 1, clingy: 1 },
            elf: { calm: 3, shy: 3, whiny: 3, grumpy: 2, pervert: 1, clingy: 1 },
            dwarf: { tough: 5, grumpy: 4, calm: 2, pervert: 1, clingy: 1, whiny: 1 },
            fake: { pervert: 5, clingy: 4, calm: 2, shy: 1, grumpy: 1, whiny: 2 }
        },
        KIND: { prisoner: 'Prisoner', thug: 'Thug', nerd: 'Nerd', rogue: 'Rogue', homeless: 'Homeless', goblin: 'Goblin',
                lizardman: 'Lizardman', orc: 'Orc', elf: 'Elf', dwarf: 'Dwarf' },
        CONDITION: { 1: 'Light injuries', 2: 'Serious injuries', 3: '\\C[10]Critical\\C[0]' },
        TIER_NAME: { bad: 'Dreaded', '': 'New Nurse', known: 'Trusted', good: 'Respected', beloved: 'Beloved' },
        LEWD_FAME: 12,
        WAGE: { base: 30, per: 12 }
    };

    Object.assign(E, { INF_SCREENING: 5744, INF_FINES: 5745, INF_CLINIC: 5746, INF_BOARD: 5747, INF_THANKS: 5748 });
    function ic(key, fallback) { return WET.ICON && WET.ICON[key] !== undefined ? WET.ICON[key] : fallback; }
    var I = { SCREEN: ic('INF_TRIAGE', 230), FINES: ic('INF_GUARDS', 154), CLINIC: ic('INF_RUMORS', 83), BOARD: ic('INF_TRIAGE', 230) };
    var tree = WET.EDICT_EXTRA_TREES.filter(function (t) { return t.id === WET.EDICT_TREE_INFIRMARY; })[0];
    var ROOTS = tree ? tree.roots : [];
    var DEFS = [
        { id: E.INF_SCREENING, name: 'Malingerer Screening', icon: I.SCREEN, sp: 1, gold: 700, req: [E.INF_TRIAGE], col: E.INF_TRAINING, after: E.INF_STRAPS,
          flavor: ['A checklist at the door: pulse, temperature, and a long look at the front of his pants.',
                   'Most fakers turn around before they reach a bed. The rest are marked on their chart.'],
          eff: [good(I.SCREEN, 'Half as many fake patients'), good(I.SCREEN, 'Fakers are flagged when they arrive'), good(I.SCREEN, 'Crowds of fakers are rare')] },
        { id: E.INF_FINES, name: 'Faker Fines', icon: I.FINES, sp: 1, gold: 400, req: [E.INF_GUARDS], col: E.INF_GUARDS, after: E.INF_TRIAGE,
          flavor: ["Wasting the nurse's time is now a punishable offense.",
                   'The guards collect a fine from every faker who leaves without his... special treatment.'],
          eff: [good(I.FINES, '+25 Gold for every faker sent away unrelieved'), good(I.FINES, 'Order +1 for every 3 fakers fined')] },
        { id: E.INF_CLINIC, name: 'Open Clinic', icon: I.CLINIC, sp: 1, gold: 600, req: [E.INF_SAMPLES], col: E.INF_PAID,
          flavor: ['Open the doors to anyone who "feels unwell". No questions, no checklist.',
                   'By noon the line of healthy, sweaty inmates reaches the stairs.'],
          eff: [bad(I.CLINIC, '+2 walk-in patients per shift, mostly fakers'), bad(I.CLINIC, 'Crowds of fakers come much more often'),
                good(I.CLINIC, '+20 Gold for every faker relieved')],
          tags: '<Edict Corruption: 2>' },
        { id: E.INF_BOARD, name: 'Admission Board', icon: I.BOARD, sp: 1, gold: 500, req: [E.INF_WARD], col: E.INF_BEDS,
          flavor: ["A big board by the door with every patient's name, injury and temper.",
                   'Before each shift, Karryn decides who gets a bed first and who waits in line.'],
          eff: [good(I.BOARD, 'Choose the order of the patients before every shift')] },
        { id: E.INF_THANKS, name: 'Thank-You Wall', icon: ic('INF_WARD', 182), sp: 1, gold: 600,
          flavor: ['Grateful patients pin thank-you notes on the ward wall. Some of them are even spelled right.',
                   'New arrivals read them while they wait, and suddenly waiting does not seem so bad.'],
          eff: [good(ic('INF_WARD', 182), 'Reputation slows lost Patience 50% more'), good(ic('INF_WARD', 182), 'A bad reputation no longer makes patients impatient'),
                good(ic('INF_WARD', 182), '+1 reputation for every shift with no angry patients')] }
    ];
    if (ROOTS.indexOf(E.INF_THANKS) < 0) ROOTS.push(E.INF_THANKS);
    DEFS.forEach(function (d) { d.roots = ROOTS; });
    var samples = WET.EDICT_DEFS.filter(function (d) { return d.id === E.INF_SAMPLES; })[0];
    if (samples) samples.after = E.INF_BOARD;
    function addNext(parent, child) {
        var p = WET.EDICT_DEFS.filter(function (d) { return d.id === parent; })[0];
        if (p) p.next = (p.next || []).concat([child]);
    }
    addNext(E.INF_TRIAGE, E.INF_SCREENING);
    addNext(E.INF_GUARDS, E.INF_FINES);
    addNext(E.INF_SAMPLES, E.INF_CLINIC);
    addNext(E.INF_WARD, E.INF_BOARD);
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);

    function niceTxt(t) { return '\\C[1]' + t; }
    function lewdTxt(t) { return '\\C[27]' + t; }
    [
        { key: 'SPOTTER', id: 5676, name: 'Sharp Eye', rec: 'fakesent', req: 12, color: 25, cat: [25],
          flavor: 'A fake limp, a fake cough, a very real bulge. She sees through all of it now.',
          eff: [niceTxt('Fakers are flagged when they arrive.'), niceTxt('Faker Fines pay 10 Gold more.')] },
        { key: 'DARLING', id: 5677, name: 'Ward Darling', rec: 'goodshifts', req: 8, color: 25, cat: [25],
          flavor: 'The cell blocks argue over who gets beaten next. Everyone wants a bed in her ward.',
          eff: [niceTxt('Shift wage +25%.'), niceTxt('Patients arrive with +10 Patience.')] },
        { key: 'MAGNET', id: 5678, name: 'Faker Magnet', rec: 'fakerelieved', req: 15, color: 30, cat: [25, 19],
          flavor: 'Healthy men keep "falling ill" the moment her shift starts. She stopped asking why.',
          eff: [lewdTxt('More fakers come to the infirmary.'), lewdTxt('Every faker she relieves pays 15 Gold.')] }
    ].forEach(function (d) { EX.LIST.push(d); EX.ID[d.key] = d.id; });

    L.screening = function () { return has(E.INF_SCREENING); };
    L.flagged = function () { return L.screening() || EX.has('SPOTTER'); };
    L.clinic = function () { return has(E.INF_CLINIC); };
    L.board = function () { return has(E.INF_BOARD); };
    L.slut = function () { var a = $gameActors && $gameActors.actor(ACTOR_KARRYN_ID); return a ? a.slutLvl || 0 : 0; };

    function raceKey(kind) { return ['prisoner', 'thug', 'rogue', 'homeless'].indexOf(kind) >= 0 ? 'human' : kind; }
    L.rollTrait = function (kind, fake) {
        var base = L.WEIGHTS[fake ? 'fake' : raceKey(kind)] || L.WEIGHTS.human, w = {}, total = 0;
        Object.keys(base).forEach(function (k) { w[k] = base[k]; });
        var d = INF.store(), lewd = L.slut() / 40 + ((d && d.lewdFame) || 0) / 6;
        w.pervert = (w.pervert || 0) + lewd;
        w.clingy = (w.clingy || 0) + lewd / 2;
        var keys = Object.keys(w);
        keys.forEach(function (k) { total += w[k]; });
        var r = Math.random() * total;
        for (var i = 0; i < keys.length; i++) { r -= w[keys[i]]; if (r < 0) return keys[i]; }
        return 'calm';
    };
    W.traitOf = function (s) { return s && L.TRAITS[s.trait] || null; };
    W.decorate = function (entry) {
        if (!entry.trait) entry.trait = L.rollTrait(entry.race || entry.type, entry.fake);
        if (entry.fake && !entry.complaint) entry.complaint = pick(INF.FAKE_NAMES);
    };

    L.tier = function () {
        var d = INF.store();
        if (!d) return '';
        var rep = d.rep || 0;
        if ((d.shifts || 0) >= 3 && rep < 5) return 'bad';
        if (rep >= 45) return 'beloved';
        if (rep >= 25) return 'good';
        if (rep >= 10) return 'known';
        return '';
    };
    L.REP_PATIENCE = { bad: 1.15, '': 1, known: 0.9, good: 0.8, beloved: 0.7 };
    L.repPatience = function () {
        var m = L.REP_PATIENCE[L.tier()] || 1;
        if (has(E.INF_THANKS)) m = m < 1 ? 1 - (1 - m) * 1.5 : 1;
        return m;
    };
    var _patienceMult = EX.patienceMult;
    EX.patienceMult = function () { return _patienceMult.apply(this, arguments) * L.repPatience(); };

    L.lewdKnown = function () { var d = INF.store(); return !!(d && (d.lewdFame || 0) >= L.LEWD_FAME); };
    INF.deskTier = function () {
        if (L.lewdKnown() && Math.random() < 0.5) return 'lewd';
        var t = L.tier();
        return t === 'good' || t === 'beloved' ? 'good' : t === 'bad' ? 'bad' : '';
    };
    function repKeys(base, fake) {
        var keys = [], t = L.tier();
        if (fake && L.lewdKnown()) keys.push(base + '@lewdrep');
        if (t === 'good' || t === 'beloved') keys.push(base + '@goodrep');
        if (t === 'bad') keys.push(base + '@badrep');
        return keys;
    }

    var _say = INF.patientSay;
    INF.patientSay = function (e, key) {
        var p = e && e._wetPatient, lines = INF.loadLines();
        if (p) {
            var keys = repKeys(key, p.fake);
            for (var i = 0; i < keys.length; i++) {
                if (lines[keys[i]] && lines[keys[i]].length && Math.random() < 0.55) return _say.call(this, e, keys[i]);
            }
        }
        return _say.apply(this, arguments);
    };

    var _fakeChance = INF.fakeChance;
    INF.fakeChance = function () {
        var c = _fakeChance.apply(this, arguments), d = INF.store();
        c += ((d && d.fakeHeat) || 0) / 150;
        if (L.clinic()) c += 0.1;
        if (EX.has('MAGNET')) c += 0.1;
        if (L.screening()) c *= 0.5;
        return clamp(c, 0, 0.75);
    };
    INF.walkIns = function () {
        var d = INF.store(), rep = d.rep || 0, heat = d.fakeHeat || 0;
        var n = (Math.random() < 0.5 ? 1 : 0) + Math.floor(rep / 20);
        if (has(E.INF_RUMORS)) n += 1;
        if (L.clinic()) n += 2;
        var rushChance = 0.08 + heat / 100 + (L.clinic() ? 0.25 : 0) + (has(E.INF_RUMORS) ? 0.07 : 0);
        if (L.screening()) rushChance *= 0.3;
        var rush = Math.random() < rushChance ? 2 + Math.randomInt(3) : 0;
        return { count: n + rush, rush: rush, rushed: rush, fakeChance: clamp(INF.fakeChance() + 0.25, 0, 0.9) };
    };
    var _fill = W.fillChance;
    W.fillChance = function () {
        var c = _fill.apply(this, arguments), t = L.tier();
        return clamp(c + (t === 'beloved' ? 0.15 : t === 'good' ? 0.1 : t === 'bad' ? -0.1 : 0), 0.1, 0.95);
    };

    var _make = INF.makePatient;
    INF.makePatient = function (e, src) {
        src = src || {};
        var p = _make.apply(this, arguments);
        var kind = e._wetRace || (e.enemyType ? e.enemyType() : null);
        var key = src.trait && L.TRAITS[src.trait] ? src.trait : L.rollTrait(kind, p.fake), t = L.TRAITS[key];
        p.trait = key;
        p.temper = t.temper * (0.9 + Math.random() * 0.2);
        p.lust = t.lust * (0.9 + Math.random() * 0.2);
        p.healMult = t.heal;
        p.patience = clamp(p.patience + t.patience + (EX.has('DARLING') ? 10 : 0), 40, 100);
        p.walkIn = !!src.walkIn;
        if (p.fake && src.complaint) p.injury = src.complaint;
        if (p.fake && L.flagged()) p.examined = true;
        if (t.lust >= 1.25 && INF.stock(e) > 0) { e.gainPleasure(Math.round(e.orgasmPoint() * 0.1)); INF.updateErect(e); }
        return p;
    };

    var _chart = INF.chartLines;
    INF.chartLines = function (e) {
        var out = _chart.apply(this, arguments), p = e._wetPatient, t = p && L.TRAITS[p.trait];
        if (!t) return out;
        var at = out.length;
        for (var i = 0; i < out.length; i++) if (/Patience/.test(out[i][0])) { at = i + 1; break; }
        out.splice(at, 0, ['\\C[1]Temper\\C[0]', t.name]);
        return out;
    };

    var _shiftStart = EX.onShiftStart;
    EX.onShiftStart = function () {
        _shiftStart.apply(this, arguments);
        var plan = INF.lastPlan;
        INF.lastPlan = null;
        if (plan && plan.rushed) INF.log('\\C[27]Word got around: a crowd of "patients" with suspicious swellings is lining up at the door.\\C[0]');
    };

    var _compute = INF.computeResults;
    INF.computeResults = function (d) {
        var r = _compute.apply(this, arguments), store = INF.store(), rep = store.rep || 0;
        var all = (d.all || []).map(function (e) { return e._wetPatient; }).filter(Boolean);
        var attended = all.filter(function (p) { return p.outcome === 'healed' || p.outcome === 'relieved'; }).length;
        var fakes = all.filter(function (p) { return p.fake; });
        var fakeRelieved = fakes.filter(function (p) { return p.relieved || p.outcome === 'relieved'; }).length;
        var fakeSent = fakes.filter(function (p) { return !p.relieved && (p.outcome === 'healed' || p.outcome === 'angry'); }).length;
        var guards = has(E.INF_GUARDS);
        r.fees = Math.max(0, r.gold - (r.samples || 0) - (r.group || 0));
        r.attended = attended;
        var relievedAll = all.filter(function (p) { return p.relieved || p.outcome === 'relieved'; }).length;
        r.wage = attended ? Math.round((L.WAGE.base + attended * L.WAGE.per) * (0.8 + rep / 50) * (EX.has('DARLING') ? 1.25 : 1)) : 0;
        r.tips = relievedAll * clamp(Math.floor(L.slut() / 8), 0, 30);
        r.fines = has(E.INF_FINES) ? fakeSent * (25 + (EX.has('SPOTTER') ? 10 : 0)) : 0;
        r.clinic = (L.clinic() ? fakeRelieved * 20 : 0) + (EX.has('MAGNET') ? fakeRelieved * 15 : 0);
        r.gold += r.wage + r.tips + r.fines + r.clinic;
        if (has(E.INF_FINES)) r.order += Math.floor(fakeSent / 3);
        if (has(E.INF_THANKS) && attended > 0 && !r.angry) r.rep += 1;
        r.mood = clamp(Math.round((r.healed + r.relieved * 0.5 - (guards ? 0 : r.angry * 1.5) - r.unattended * 0.5) / 2), -3, 3);
        r.corruption = clamp(Math.floor(fakeRelieved / 2) + ((r.cum || 0) >= 6 ? 1 : 0), 0, 3);
        r.fakes = fakes.length;
        r.fakeRelieved = fakeRelieved;
        r.fakeSent = fakeSent;
        r.heat = fakeRelieved * 4 - fakeSent * 2 - (L.screening() ? 6 : 0);
        return r;
    };

    var _shiftEnd = EX.onShiftEnd;
    EX.onShiftEnd = function (a, res) {
        _shiftEnd.apply(this, arguments);
        var store = INF.store();
        if (!store || !res) return;
        store.mood = { value: res.mood || 0, day: today(), used: false };
        store.fakeHeat = clamp(Math.round((store.fakeHeat || 0) * 0.7 + (res.heat || 0)), 0, 40);
        store.totals.fakes = (store.totals.fakes || 0) + (res.fakes || 0);
        store.totals.wage = (store.totals.wage || 0) + (res.wage || 0);
        var R = INF.records(a);
        R.fakesent = (R.fakesent || 0) + (res.fakeSent || 0);
        R.fakerelieved = (R.fakerelieved || 0) + (res.fakeRelieved || 0);
        var tier = L.tier();
        if (tier === 'good' || tier === 'beloved') R.goodshifts = (R.goodshifts || 0) + 1;
        if (res.corruption) $gameParty.increaseCorruption(res.corruption);
        if (typeof VARIABLE_CONTROL_ID !== 'undefined') $gameVariables.setValue(VARIABLE_CONTROL_ID, $gameParty.orderChangeValue());
        $gameScreen.setMapInfoRefreshNeeded();
    };

    L.wardMood = function () {
        var d = $gameSystem && INF.store(), m = d && d.mood;
        return m && !m.used ? m.value || 0 : 0;
    };
    var F = WET.OrderForecast;
    if (F && F.total) {
        var _total = F.total;
        F.total = function () {
            var v = _total.apply(this, arguments);
            try { v += L.wardMood(); } catch (err) { }
            return v;
        };
    }
    var _advance = Game_Party.prototype.advanceNextDay;
    Game_Party.prototype.advanceNextDay = function () {
        var r = _advance.apply(this, arguments);
        var d = INF.store();
        if (d && d.mood) d.mood.used = true;
        return r;
    };

    INF.showResults = function (interpreter) {
        var r = INF.results;
        INF.results = null;
        if (!r) return;
        var why = { time: 'the shift is over.', done: 'every bed is empty.', group: 'group therapy wore out the whole ward.',
                    exhausted: 'Karryn collapsed from exhaustion... and the patients took advantage.', collapsed: 'Karryn collapsed from exhaustion.' }[r.why] || 'Karryn closed early.';
        var fakes = r.fakes ? 'Fakers: ' + r.fakes + ' (relieved ' + r.fakeRelieved + (r.fines ? ', fined ' + r.fakeSent : '') + ')   ' : '';
        var page1 = [
            '\\C[27]Infirmary Shift\\C[0] — ' + why,
            'Healed: \\C[11]' + r.healed + '\\C[0]   Relieved: \\C[27]' + r.relieved + '\\C[0]   Left angry: \\C[10]' + r.angry + '\\C[0]   Untreated: ' + r.unattended,
            fakes + 'Nurse reputation: \\C[16]' + L.TIER_NAME[L.tier()] + '\\C[0] (' + sign(r.rep) + ')'
        ];
        var parts = ['wage +' + (r.wage || 0)];
        if (r.fees) parts.push('fees +' + r.fees);
        if (r.tips) parts.push('tips +' + r.tips);
        if (r.samples) parts.push('samples +' + r.samples);
        if (r.group) parts.push('group +' + r.group);
        if (r.fines) parts.push('fines +' + r.fines);
        if (r.clinic) parts.push('clinic +' + r.clinic);
        var page2 = [
            'Gold: \\C[14]+' + r.gold + '\\C[0]  (' + parts.join(', ') + ')',
            'Order: ' + tint(r.order) + '   Ward mood: ' + tint(r.mood || 0) + ' Control tonight'
        ];
        if (r.why === 'exhausted') page2.push('\\C[10]The whole prison hears the Warden passed out in the ward. Heavy fatigue.\\C[0]');
        else if (r.why === 'collapsed') page2.push('\\C[10]She wakes up alone in an empty ward, aching all over. Heavy fatigue.\\C[0]');
        if (r.corruption) page2.push('Prison corruption: \\C[27]+' + r.corruption + '\\C[0]');
        if (r.heat > 0) page2.push('\\C[8]Word of the "special treatment" spreads. More fakers will show up.\\C[0]');
        else if (r.mood >= 2) page2.push('\\C[8]The cell blocks are calmer tonight. The patients talk about their nurse.\\C[0]');
        else if (r.mood <= -2) page2.push('\\C[8]Angry patients spread complaints through the cell blocks.\\C[0]');
        var list = [];
        [page1, page2].forEach(function (rows) {
            list.push({ code: 101, indent: 0, parameters: ['', 0, 0, 2] });
            rows.forEach(function (t) { list.push({ code: 401, indent: 0, parameters: [t] }); });
        });
        list.push({ code: 0, indent: 0, parameters: [] });
        interpreter.setupChild(list, interpreter._eventId);
    };

    W.describe = function (s, bed) {
        W.decorate(s);
        var t = L.TRAITS[s.trait], kind = L.KIND[s.race || s.type] || 'Inmate';
        var rows = ['\\C[27]Bed ' + ((bed || 0) + 1) + '\\C[0] — ' + (s.name ? s.name + ' (' + kind + ')' : kind)];
        if (s.fake) {
            rows.push('Complaint: ' + s.complaint + (L.flagged() ?'  \\C[10](faker, flagged at the door)\\C[0]' : '. He looks suspiciously cheerful.'));
        } else {
            var when = !W.randomMode() && s.day ? '  \\C[8](beaten by the Warden, day ' + s.day + ')\\C[0]' : '';
            rows.push('Condition: ' + (L.CONDITION[s.sev] || L.CONDITION[1]) + when);
        }
        if (t) rows.push('Temper: \\C[16]' + t.name + '\\C[0], ' + t.desc + '.');
        return rows;
    };
    W.bedLine = function (s) {
        var lines = INF.loadLines(), base = s.fake ? 'p_bed_fake' : 'p_bed';
        var keys = repKeys(base, s.fake).concat([base + '@' + raceKey(s.race || s.type)]), pool = null;
        for (var i = 0; i < keys.length && !pool; i++) {
            if (lines[keys[i]] && lines[keys[i]].length && Math.random() < 0.6) pool = lines[keys[i]];
        }
        pool = pool || lines[base];
        if (!pool || !pool.length) return [];
        var rows = pick(pool);
        rows = (Array.isArray(rows) ? rows : [rows]).slice();
        var who = s.name || L.KIND[s.race || s.type] || 'Patient';
        rows[0] = '\\C[27]' + who + '\\C[0]: "' + rows[0];
        rows[rows.length - 1] += '"';
        return rows;
    };

    var COND_SHORT = { 1: 'Light', 2: 'Serious', 3: '\\C[10]Critical\\C[0]' };
    L.pickLabel = function (p) {
        var data = $dataEnemies[p.enemyId], t = L.TRAITS[p.trait];
        var kind = L.KIND[p.race || p.type || (data && data.dataEnemyType)] || 'Inmate';
        var who = p.walkIn ? 'Walk-in ' + kind : p.name ? p.name + ' (' + kind + ')' : kind;
        var cond = p.fake ? (L.flagged() ? '\\C[27]Faker\\C[0]' : 'Says: ' + (p.complaint || '"Not feeling well"')) : COND_SHORT[p.sev] || COND_SHORT[1];
        return who + '   ' + cond + (t ? '   \\C[16]' + t.name + '\\C[0]' : '');
    };

    function Window_WetBoard() { this.initialize.apply(this, arguments); }
    Window_WetBoard.prototype = Object.create(Window_Command.prototype);
    Window_WetBoard.prototype.constructor = Window_WetBoard;
    Window_WetBoard.prototype.initialize = function (x, y, w, picks) {
        this._wetW = w;
        this._picks = picks;
        this._order = [];
        Window_Command.prototype.initialize.call(this, x, y);
    };
    Window_WetBoard.prototype.windowWidth = function () { return this._wetW; };
    Window_WetBoard.prototype.numVisibleRows = function () { return Math.min(this._picks.length + 1, 9); };
    Window_WetBoard.prototype.standardFontSize = function () { return 21; };
    Window_WetBoard.prototype.lineHeight = function () { return 32; };
    Window_WetBoard.prototype.makeCommandList = function () {
        var self = this;
        this._picks.forEach(function (p, i) { self.addCommand(L.pickLabel(p), 'pick', true, i); });
        this.addCommand('Start the Shift', 'start', true, -1);
    };
    Window_WetBoard.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index), ext = this._list[index].ext;
        this.resetTextColor();
        if (ext < 0) {
            this.changeTextColor(this.textColor(27));
            this.drawText(this._list[index].name, r.x, r.y, r.width, 'center');
            this.resetTextColor();
            return;
        }
        var rank = this._order.indexOf(ext), beds = INF.beds();
        var tag = rank < 0 ? '\\C[8][ - ]\\C[0] ' : (rank < beds ? '\\C[11][' : '\\C[16][') + (rank + 1) + ']\\C[0] ';
        this.drawTextEx(tag + this._list[index].name, r.x, r.y);
    };
    Window_WetBoard.prototype.toggle = function (i) {
        var at = this._order.indexOf(i);
        if (at >= 0) this._order.splice(at, 1);
        else this._order.push(i);
        this.refresh();
    };
    Window_WetBoard.prototype.ordered = function () {
        var self = this, out = this._order.map(function (i) { return self._picks[i]; });
        this._picks.forEach(function (p, i) { if (self._order.indexOf(i) < 0) out.push(p); });
        return out;
    };

    L.boardWindows = null;
    L.openBoard = function (interp, picks) {
        var scene = SceneManager._scene;
        if (!(scene instanceof Scene_Map)) return false;
        var w = 940, x = Math.round((Graphics.boxWidth - w) / 2);
        var info = new Window_Base(x, 40, w, Window_Base.prototype.fittingHeight.call(Window_Base.prototype, 3));
        var beds = INF.beds();
        info.drawTextEx('\\C[27]Admission Board\\C[0]   Beds: ' + beds + '   Patients: ' + picks.length, 0, 0);
        info.drawTextEx('Pick patients in the order you want to see them. The first ' + beds + ' go to the beds,', 0, info.lineHeight());
        info.drawTextEx('the rest wait in line. Cancel takes back the last pick.', 0, info.lineHeight() * 2);
        var list = new Window_WetBoard(x, info.y + info.height, w, picks);
        list.setHandler('pick', function () { list.toggle(list.currentExt()); list.activate(); });
        list.setHandler('start', function () { L.closeBoard(list.ordered()); });
        list.setHandler('cancel', function () {
            if (list._order.length) { list._order.pop(); list.refresh(); }
            else SoundManager.playBuzzer();
            list.activate();
        });
        scene.addWindow(info);
        scene.addWindow(list);
        list.select(0);
        list.activate();
        L.boardWindows = [info, list];
        L.boardInterp = interp;
        return true;
    };
    L.closeBoard = function (ordered, keepOnly) {
        (L.boardWindows || []).forEach(function (w) { if (w.parent) w.parent.removeChild(w); });
        L.boardWindows = null;
        var interp = L.boardInterp;
        L.boardInterp = null;
        if (!ordered) return;
        INF.pickedAhead = ordered;
        if (interp && !keepOnly) interp.setupChild([{ code: 356, indent: 0, parameters: ['WET_Infirmary'] }, { code: 0, indent: 0, parameters: [] }], interp._eventId);
    };

    var _buildPicks = INF.buildPicks;
    INF.buildPicks = function () {
        if (INF.pickedAhead) { var ready = INF.pickedAhead; INF.pickedAhead = null; return ready; }
        return _buildPicks.apply(this, arguments);
    };
    var _plugin = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command === 'WET_Infirmary' && L.board() && !INF.pickedAhead && !L.boardWindows && INF.hasPatients && INF.hasPatients()) {
            var picks = INF.buildPicks();
            if (picks.length > 1 && L.openBoard(this, picks)) { this.setWaitMode('wetBoard'); return; }
            INF.pickedAhead = picks;
        }
        return _plugin.apply(this, arguments);
    };
    var _waitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function () {
        if (this._waitMode === 'wetBoard') {
            if (L.boardWindows) return true;
            this._waitMode = '';
            return false;
        }
        return _waitMode.apply(this, arguments);
    };
    var _mapTerminate = Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate = function () {
        if (L.boardWindows) L.closeBoard(L.boardWindows[1].ordered(), true);
        return _mapTerminate.apply(this, arguments);
    };
})();
