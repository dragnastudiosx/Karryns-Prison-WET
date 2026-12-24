// by DragnaStudios
(function () {
    var INF = WET.Infirmary, E = WET.EDICT;
    var good = WET.edictText.good, bad = WET.edictText.bad;

    var W = WET.InfWard = {
        SLOTS: 8,
        KINDS: ['prisoner', 'thug', 'nerd', 'rogue', 'homeless', 'goblin', 'lizardman', 'orc', 'elf', 'dwarf'],
        HUMAN: ['prisoner', 'thug', 'nerd', 'rogue', 'homeless'],
        PLURAL: { prisoner: 'Prisoners', thug: 'Thugs', nerd: 'Nerds', rogue: 'Rogues', homeless: 'Homeless', goblin: 'Goblins',
                  lizardman: 'Lizardmen', orc: 'Orcs', elf: 'Elves', dwarf: 'Dwarves' },
        SPRITES: {
            prisoner: ['C_Inmates01', [0, 1, 2, 3, 4, 5, 6, 7]],
            thug: ['C_Thug1', [0, 1, 2, 3, 4, 5, 6, 7]],
            nerd: ['C_Inmates03', [0, 1, 2, 3, 4, 5, 6, 7]],
            rogue: ['C_Inmates05', [0, 1, 2, 3, 4, 5, 6, 7]],
            homeless: ['C_Homeless1', [0, 1, 2, 3, 4, 5, 6, 7]],
            goblin: ['C_Goblin1', [0, 1, 4, 5, 6, 7]],
            lizardman: ['C_Lizardman01', [0, 2, 4, 6]],
            orc: ['C_Inmates_Orc1', [0, 1, 2, 3, 4, 5, 6, 7]],
            elf: ['C_Inmates01', [0, 1, 3]],
            dwarf: ['C_Thug1', [3, 4, 5, 6]]
        },
        PREFERRED_WEIGHT: 4,
        SCALE: 0.75,
        FILL: { normal: 0.5, crowded: 0.85, quiet: 0.25 },
        version: 0
    };

    Object.assign(E, { INF_RANDOM: 5720, INF_RANDOM_OFF: 5721, INF_CROWDED: 5722, INF_QUIET: 5723 });
    W.PREF = {}; W.PREF_OFF = {};
    W.KINDS.forEach(function (k, i) { W.PREF[k] = 5724 + i; W.PREF_OFF[k] = 5734 + i; });
    WET.EDICT_TREE_WARD = 507;

    function ic(key, fallback) { return WET.ICON && WET.ICON[key] !== undefined ? WET.ICON[key] : fallback; }
    var I = { RANDOM: ic('INF_RUMORS', 83), CROWDED: ic('INF_BEDS', 181), QUIET: ic('INF_SEDATIVES', 232), PREF: ic('INF_TRIAGE', 230),
              ELF: ic('ELF', 230), DWARF: ic('DWARF', 230) };
    function prefIcon(k) { return k === 'elf' ? I.ELF : k === 'dwarf' ? I.DWARF : I.PREF; }

    var ROOTS = [E.INF_RANDOM, E.INF_CROWDED, E.INF_QUIET].concat(W.KINDS.map(function (k) { return W.PREF[k]; }));
    var DEFS = [
        { id: E.INF_RANDOM, name: 'Open Admissions', icon: I.RANDOM, sp: 0, gold: 300, next: [E.INF_RANDOM_OFF],
          flavor: ['Stop waiting for the Warden to knock inmates out. The ward takes whoever shows up at the door.',
                   'Every morning the beds fill with a different crowd. Some days a few, some days all of them.'],
          eff: [good(I.RANDOM, 'Beds fill with random inmates every day'), bad(I.RANDOM, 'Beaten inmates no longer take a bed')],
          tags: '<Edict Remove: ' + E.INF_RANDOM_OFF + '>' },
        { id: E.INF_RANDOM_OFF, name: 'Close Admissions', icon: I.RANDOM, sp: 0, gold: 0, req: [E.INF_RANDOM], col: E.INF_RANDOM,
          flavor: ['Back to the old rule: a bed is for whoever the Warden puts in it.',
                   'Enact Open Admissions again to go back to random patients.'],
          eff: [good(I.RANDOM, 'Beds go to the last 8 inmates you beat'), good(I.RANDOM, 'Removes Full Ward and Quiet Ward'), good(I.RANDOM, 'Free')],
          tags: '<Edict Remove: ' + [E.INF_RANDOM, E.INF_CROWDED, E.INF_QUIET].join(',') + '>' },
        { id: E.INF_CROWDED, name: 'Full Ward', icon: I.CROWDED, sp: 0, gold: 200, req: [E.INF_RANDOM],
          flavor: ['Leave the doors open all night. By morning the beds are almost always taken.'],
          eff: [bad(I.CROWDED, 'Open Admissions: most beds are taken every day')], tags: '<Edict Remove: ' + E.INF_QUIET + '>' },
        { id: E.INF_QUIET, name: 'Quiet Ward', icon: I.QUIET, sp: 0, gold: 200, req: [E.INF_RANDOM],
          flavor: ['Turn most of them away at the door. Only a few patients spend the night.'],
          eff: [good(I.QUIET, 'Open Admissions: only a few beds are taken')], tags: '<Edict Remove: ' + E.INF_CROWDED + '>' }
    ];
    var prevChild = E.INF_RANDOM_OFF;
    W.KINDS.forEach(function (k) {
        var name = W.PLURAL[k];
        DEFS.push({ id: W.PREF[k], name: 'Priority: ' + name, icon: prefIcon(k), sp: 0, gold: 100, next: [W.PREF_OFF[k]],
                    flavor: ['The nurse asks for ' + name.toLowerCase() + ' first. The others can wait in their cells.',
                             (k === 'elf' || k === 'dwarf') ? 'Only works while Inter-Realm Transfers is in effect.' : 'Combine priorities to choose several kinds.'],
                    eff: [good(prefIcon(k), name + ' are admitted first'), good(prefIcon(k), 'Open Admissions: more ' + name.toLowerCase())],
                    tags: '<Edict Remove: ' + W.PREF_OFF[k] + '>' });
        DEFS.push({ id: W.PREF_OFF[k], name: 'Lift: ' + name, icon: prefIcon(k), sp: 0, gold: 0, req: [W.PREF[k]], col: W.PREF[k], after: prevChild,
                    flavor: ['Stop giving ' + name.toLowerCase() + ' priority in the ward.', 'Enact the priority again whenever you want it back.'],
                    eff: [good(prefIcon(k), name + ' lose their priority'), good(prefIcon(k), 'Free')],
                    tags: '<Edict Remove: ' + W.PREF[k] + '>' });
        prevChild = W.PREF_OFF[k];
    });
    DEFS.forEach(function (d) { if (d.col) d.roots = ROOTS; });
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);
    var wardTree = { id: WET.EDICT_TREE_WARD, name: 'Ward Admissions', roots: ROOTS,
                     show: function (actor) { return actor.hasEdict(E.INF_DUTY); } };
    var infAt = WET.EDICT_EXTRA_TREES.map(function (t) { return t.id; }).indexOf(WET.EDICT_TREE_INFIRMARY);
    if (infAt >= 0) WET.EDICT_EXTRA_TREES.splice(infAt + 1, 0, wardTree);
    else WET.EDICT_EXTRA_TREES.push(wardTree);

    function has(id) { return WET.hasEdict ? WET.hasEdict(id) : false; }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    function padNum(n) {
        if (n === null || n === undefined || n === '') return null;
        var v = Number(n);
        return !isNaN(v) && v < 10 && String(n).length < 2 ? '0' + v : String(n);
    }
    W.padNum = padNum;
    function decorate(entry) { if (entry && !entry.empty && W.decorate) W.decorate(entry); return entry; }
    W.randomMode = function () { return has(E.INF_RANDOM); };
    W.racesOn = function () { return !!(WET.Races && WET.Races.unlocked()); };
    W.preferred = function () {
        return W.KINDS.filter(function (k) {
            if ((k === 'elf' || k === 'dwarf') && !W.racesOn()) return false;
            return has(W.PREF[k]);
        });
    };
    W.allowed = function () {
        return W.KINDS.filter(function (k) { return (k !== 'elf' && k !== 'dwarf') || W.racesOn(); });
    };

    function today() { return (typeof Prison !== 'undefined' && Prison.date) || 0; }
    W.state = function () {
        var d = INF.store();
        if (!d) return null;
        var w = d.ward;
        if (!w || !Array.isArray(w.slots)) {
            w = d.ward = { slots: [], seq: 0, genDay: -1, mode: 'defeat' };
            for (var i = 0; i < W.SLOTS; i++) w.slots.push(null);
            (d.wounded || []).slice(-W.SLOTS).forEach(function (x) { place(w, fromLegacy(x)); });
            sync();
        }
        return w;
    };
    function fromLegacy(x) {
        var data = $dataEnemies[x.enemyId], type = data ? data.dataEnemyType : null;
        if (W.KINDS.indexOf(x.race || type) < 0) return { empty: true };
        var e = { enemyId: x.enemyId, type: type, race: x.race || null, raceNum: x.raceNum || null, name: x.name || null, num: x.num || null,
                  wantedId: x.wantedId === undefined ? -1 : x.wantedId, sev: x.sev || 1, place: x.place || '', day: x.day || 0 };
        e.sprite = spriteFor(e);
        return decorate(e);
    }
    function place(w, entry) {
        var idx = w.slots.indexOf(null);
        if (idx < 0) {
            idx = 0;
            for (var i = 1; i < w.slots.length; i++) if ((w.slots[i].t || 0) < (w.slots[idx].t || 0)) idx = i;
        }
        entry.t = ++w.seq;
        w.slots[idx] = entry;
        return idx;
    }
    W.occupied = function () {
        var w = W.state();
        if (!w) return [];
        return w.slots.filter(function (s) { return s && !s.empty; }).sort(function (a, b) { return a.t - b.t; });
    };
    function sync() {
        var d = INF.store();
        if (d) d.wounded = W.occupied().map(function (s) { var c = Object.assign({}, s); c._ward = true; return c; });
        W.version++;
    }
    W.clear = function () {
        var w = W.state();
        if (!w) return;
        for (var i = 0; i < w.slots.length; i++) w.slots[i] = null;
        sync();
    };

    function numIndex(num) {
        var m = String(num || '').match(/(\d+)/);
        return m ? Number(m[1]) : Math.randomInt(97);
    }
    function spriteFor(entry) {
        var kind = entry.race || entry.type, row = W.SPRITES[kind];
        if (!row) return null;
        var list = row[1];
        return [row[0], list[numIndex(entry.raceNum || entry.num) % list.length]];
    }
    W.spriteFor = spriteFor;

    function kindOf(e) {
        if (!e || !e.enemy || !e.enemy()) return null;
        if (e._wetRace === 'elf' || e._wetRace === 'dwarf') return e._wetRace;
        return e.enemyType ? e.enemyType() : null;
    }
    function eligible(e) {
        var d = e.enemy();
        if (e.isBossType || e.isUnique || e._wetFuta || d.wetBarn || d.wetFuta) return false;
        if (e.enemyId() >= 501 && e.enemyId() <= 550) return false;
        return W.KINDS.indexOf(kindOf(e)) >= 0;
    }
    function entryOf(e, place) {
        var entry = { enemyId: e.enemyId(), type: e.enemyType(), race: e._wetRace || null, raceNum: e._wetRaceNum || null,
                      name: e._randomEnemyName || null, num: e._battlerNameNum || null,
                      wantedId: e.isWanted && e.getWantedId ? e.getWantedId() : -1,
                      sev: 1 + Math.randomInt(3), place: place, day: today() };
        entry.sprite = spriteFor(entry);
        return decorate(entry);
    }

    INF.recordWounded = function () {
        var w = W.state();
        if (!w || !$gameTroop || W.randomMode()) return;
        var where = '';
        try { where = $gameMap.displayName ? $gameMap.displayName() || '' : ''; } catch (err) { where = ''; }
        var prefs = W.preferred();
        $gameTroop.members().forEach(function (e) {
            if (!e.isDead()) return;
            if (!eligible(e)) { place(w, { empty: true }); return; }
            if (prefs.length && prefs.indexOf(kindOf(e)) < 0) return;
            place(w, entryOf(e, where));
        });
        sync();
    };

    function weightedKind() {
        var kinds = W.allowed(), prefs = W.preferred(), total = 0, weights = kinds.map(function (k) {
            var wgt = prefs.indexOf(k) >= 0 ? W.PREFERRED_WEIGHT : 1;
            total += wgt;
            return wgt;
        });
        var r = Math.random() * total;
        for (var i = 0; i < kinds.length; i++) { r -= weights[i]; if (r < 0) return kinds[i]; }
        return kinds[kinds.length - 1];
    }
    function poolOf(types) {
        return INF.poolIds().filter(function (id) { return types.indexOf($dataEnemies[id].dataEnemyType) >= 0; });
    }
    function randomEntry() {
        for (var tries = 0; tries < 6; tries++) {
            var kind = weightedKind(), race = kind === 'elf' || kind === 'dwarf' ? kind : null;
            var ids = poolOf(race ? W.HUMAN : [kind]);
            var id = pick(ids);
            if (!id) continue;
            var data = $dataEnemies[id], entry = { enemyId: id, type: data.dataEnemyType, race: race, raceNum: null, name: null,
                num: padNum(pick(data.dataBatternameNum || [])), wantedId: -1, sev: 1 + Math.randomInt(3), place: '', day: today() };
            if (race) {
                var looks = Object.keys((WET.Races.variants || {})[race] || {});
                if (!looks.length) continue;
                entry.raceNum = pick(looks);
                entry.name = pick(race === 'elf' ? WET.Races.ELF_NAMES : WET.Races.DWARF_NAMES);
            }
            if (Math.random() < Math.min(0.5, INF.fakeChance())) { entry.fake = true; entry.sev = 0; }
            entry.sprite = spriteFor(entry);
            return decorate(entry);
        }
        return null;
    }
    W.fillChance = function () {
        return has(E.INF_CROWDED) ? W.FILL.crowded : has(E.INF_QUIET) ? W.FILL.quiet : W.FILL.normal;
    };
    W.rollDay = function () {
        var w = W.state();
        if (!w) return;
        var chance = W.fillChance();
        w.seq = 0;
        for (var i = 0; i < w.slots.length; i++) {
            w.slots[i] = null;
            if (Math.random() < chance) {
                var entry = randomEntry();
                if (entry) { entry.t = ++w.seq; w.slots[i] = entry; }
            }
        }
        w.genDay = today();
        sync();
    };
    W.update = function () {
        var w = W.state();
        if (!w) return;
        if (!W.randomMode()) absorbLegacy();
        var mode = W.randomMode() ? 'random' : 'defeat';
        if (mode !== w.mode) {
            w.mode = mode;
            w.genDay = -1;
            W.clear();
        }
        if (mode === 'random' && w.genDay !== today()) W.rollDay();
    };

    function absorbLegacy() {
        var d = INF.store(), w = W.state();
        if (!d || !w) return;
        var loose = (d.wounded || []).filter(function (x) { return !x._ward; });
        if (!loose.length) return;
        loose.forEach(function (x) { place(w, fromLegacy(x)); });
        sync();
    }

    INF.buildPicks = function () {
        W.update();
        absorbLegacy();
        var picks = [];
        W.occupied().reverse().forEach(function (s) {
            if (picks.length >= INF.MAX_PATIENTS) return;
            if (!$dataEnemies[s.enemyId] || INF.TYPES.indexOf($dataEnemies[s.enemyId].dataEnemyType) < 0) return;
            picks.push({ enemyId: s.enemyId, name: s.name, num: padNum(s.num), wantedId: s.wantedId, sev: s.fake ? 0 : s.sev || 1, fake: !!s.fake,
                         place: s.place || '', day: s.day || 0, wounded: !W.randomMode() && !s.fake, race: s.race || null, raceNum: s.raceNum || null,
                         trait: s.trait || null, complaint: s.complaint || null, type: s.type || null, ward: true });
        });
        if (!picks.length) return picks;
        W.clear();
        var plan = INF.walkIns ? INF.walkIns(picks.length) : { count: 0, fakeChance: INF.fakeChance(), rush: 0 };
        var pool = INF.poolIds(), total = Math.min(INF.MAX_PATIENTS, picks.length + plan.count);
        while (picks.length < total && pool.length) {
            var fake = plan.rush > 0 || Math.random() < plan.fakeChance;
            if (plan.rush > 0) plan.rush--;
            var wid = pick(pool);
            picks.push(decorate({ enemyId: wid, type: $dataEnemies[wid].dataEnemyType, sev: fake ? 0 : 1 + Math.randomInt(3), fake: fake, wantedId: -1, walkIn: true }));
        }
        INF.lastPlan = plan;
        return picks;
    };

    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function (troopId) {
        _troopSetup.apply(this, arguments);
        if (troopId !== INF.TROOP) return;
        this._enemies.forEach(function (e) {
            var p = e._wetPick;
            if (!p || !p.ward || e.isWanted) return;
            e._wetRace = p.race || null;
            e._wetRaceNum = p.raceNum || null;
            if (p.num) e._battlerNameNum = padNum(p.num);
            if (e.setupEnemyCock) e.setupEnemyCock();
            if (p.name && e.setRandomName) e.setRandomName(p.name);
            var pat = e._wetPatient;
            if (pat) {
                var look = INF.lookOf(e);
                pat.race = look.race; pat.style = look.style; pat.skin = look.skin; pat.bodySkin = look.bodySkin;
            }
        });
    };

    var _learn = Game_Actor.prototype.learnSkill;
    Game_Actor.prototype.learnSkill = function (id) {
        var r = _learn.apply(this, arguments);
        if (this.actorId() === ACTOR_KARRYN_ID && (id === E.INF_RANDOM || id === E.INF_RANDOM_OFF || id === E.INF_CROWDED || id === E.INF_QUIET)) {
            var w = W.state();
            if (w && id !== E.INF_RANDOM_OFF) { w.mode = 'random'; w.genDay = -1; }
        }
        return r;
    };

    INF.hasPatients = function () {
        if (INF.pickedAhead && INF.pickedAhead.length) return true;
        W.update();
        absorbLegacy();
        return W.occupied().length > 0;
    };
    var _start = INF.start;
    INF.start = function () {
        if (!INF.pickedAhead && !INF.hasPatients()) return null;
        return _start.apply(this, arguments);
    };

    function inRoom() { return $gameMap && $gameMap.mapId() === INF.MAP.room; }
    function bedEvents() {
        return $gameMap.events().filter(function (ev) {
            var data = ev.event();
            return data && /^npc/i.test(data.name || '');
        }).sort(function (a, b) { return a.event().y - b.event().y || a.event().x - b.event().x; });
    }
    W.applyBeds = function () {
        if (!inRoom()) return;
        W.update();
        var w = W.state();
        if (!w) return;
        bedEvents().forEach(function (ev, i) {
            var s = w.slots[i], sp = s && !s.empty ? s.sprite || spriteFor(s) : null;
            ev._wetBed = i;
            ev._wetNear = false;
            if (sp) {
                ev.setImage(sp[0], sp[1]);
                ev._direction = 2;
                ev._pattern = 1;
                ev._originalPattern = 1;
                ev._priorityType = 1;
                ev._stepAnime = false;
                ev._walkAnime = false;
                ev._wetScale = W.SCALE;
            } else {
                ev.setImage('', 0);
                ev._wetScale = null;
            }
        });
        W.shown = W.version;
    };

    W.BALLOON = { fake: 4, lewd: 4, pain: 7, angry: 5, hurt: 6, calm: 10, shy: 8, fine: 3 };
    W.moodOf = function (s) {
        if (s.fake) return 'fake';
        if (s.sev >= 3) return 'pain';
        var t = W.traitOf ? W.traitOf(s) : null;
        if (t && t.balloon) return t.balloon;
        return s.sev === 2 ? 'hurt' : 'fine';
    };
    W.balloonOf = function (s) { return W.BALLOON[W.moodOf(s)] || 3; };
    W.slotOf = function (ev) {
        var w = W.state();
        if (!w || !inRoom() || ev._wetBed === undefined) return null;
        var s = w.slots[ev._wetBed];
        return s && !s.empty ? s : null;
    };
    W.bedList = function (ev, s) {
        var list = [{ code: 213, indent: 0, parameters: [0, W.balloonOf(s), true] }];
        var talk = function (rows) {
            if (!rows || !rows.length) return;
            list.push({ code: 101, indent: 0, parameters: ['', 0, 0, 2] });
            rows.forEach(function (r) { list.push({ code: 401, indent: 0, parameters: [r] }); });
        };
        talk(W.describe ? W.describe(s, ev._wetBed) : []);
        talk(W.bedLine ? W.bedLine(s) : []);
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    };
    var _evList = Game_Event.prototype.list;
    Game_Event.prototype.list = function () {
        var s = this._wetBed !== undefined ? W.slotOf(this) : null;
        if (!s) return _evList.apply(this, arguments);
        if (this._wetBedList && this._wetBedFrame === Graphics.frameCount) return this._wetBedList;
        this._wetBedFrame = Graphics.frameCount;
        this._wetBedList = W.bedList(this, s);
        return this._wetBedList;
    };
    function updateNear(w) {
        if ($gameMap.isEventRunning()) return;
        var px = $gamePlayer.x, py = $gamePlayer.y;
        bedEvents().forEach(function (ev) {
            if (ev._wetBed === undefined) return;
            var s = w.slots[ev._wetBed], near = !!(s && !s.empty) && Math.abs(ev.x - px) + Math.abs(ev.y - py) <= 2;
            if (near && !ev._wetNear && !ev.isBalloonPlaying()) ev.requestBalloon(W.balloonOf(s));
            ev._wetNear = near;
        });
    }

    var _spriteUpdate = Sprite_Character.prototype.update;
    Sprite_Character.prototype.update = function () {
        _spriteUpdate.apply(this, arguments);
        var c = this._character;
        if (c && (c._wetScale || this._wetScaled)) {
            var k = c._wetScale || 1;
            this.scale.x = k;
            this.scale.y = k;
            this._wetScaled = !!c._wetScale;
        }
    };

    var _setupPage = Game_Event.prototype.setupPageSettings;
    Game_Event.prototype.setupPageSettings = function () {
        _setupPage.apply(this, arguments);
        if (inRoom() && /^npc/i.test((this.event() && this.event().name) || '')) W.shown = -1;
    };
    var _mapUpdate = Game_Map.prototype.update;
    Game_Map.prototype.update = function () {
        _mapUpdate.apply(this, arguments);
        if (!inRoom() || $gameParty.inBattle()) return;
        var w = W.state();
        if (w && w.mode === 'random' && w.genDay !== today()) W.shown = -1;
        if (w && (w.mode === 'random') !== W.randomMode()) W.shown = -1;
        if (W.shown !== W.version) W.applyBeds();
        if (w) updateNear(w);
    };
})();
