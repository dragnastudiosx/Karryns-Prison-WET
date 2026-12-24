// by DragnaStudios
(function () {
    var E = WET.EDICT;
    var good = WET.edictText.good, bad = WET.edictText.bad;

    Object.assign(E, {
        NMH_WORD: 5758, NMH_QUEUE: 5759, NMH_FESTIVAL: 5760,
        NMH_COIN: 5761, NMH_NOPULL: 5762, NMH_BOTH: 5763,
        NMH_GOBLIN: 5764, NMH_ORC: 5765, NMH_HOMELESS: 5766, NMH_LIZARD: 5767,
        NMH_THUG: 5768, NMH_NERD: 5769, NMH_WOLF: 5770, NMH_PRISONER: 5771, NMH_ROGUE: 5772
    });
    WET.EDICT_TREE_HOLLOW = 509;
    var ROOTS = [E.NMH_WORD, E.NMH_COIN, E.NMH_GOBLIN, E.NMH_ORC, E.NMH_LIZARD, E.NMH_WOLF,
                 E.NMH_THUG, E.NMH_PRISONER, E.NMH_ROGUE, E.NMH_NERD, E.NMH_HOMELESS];
    var KEYS = Object.keys(E).filter(function (k) { return /^NMH_/.test(k); });

    var GAME_ICON = { NMH_GOBLIN: 151, NMH_ORC: 51, NMH_LIZARD: 49, NMH_WOLF: 35, NMH_THUG: 152,
                      NMH_PRISONER: 196, NMH_ROGUE: 123, NMH_NERD: 121, NMH_HOMELESS: 50 };
    function ic(key) {
        if (GAME_ICON[key]) return GAME_ICON[key];
        return WET.ICON && WET.ICON[key] !== undefined ? WET.ICON[key] : 154;
    }
    var I = {};
    KEYS.forEach(function (k) { I[k] = ic(k); });
    var ELF_ICON = (WET.ICON && WET.ICON.ELF) || I.NMH_PRISONER;

    var DEFS = [
        { id: E.NMH_WORD, name: 'Word in the Hollow', icon: I.NMH_WORD, sp: 1, gold: 300, next: [E.NMH_QUEUE],
          flavor: ['Somebody scratched a map to the hole on every cell wall of the old prison.',
                   'Now everyone down there knows where to find the Warden.'],
          eff: [good(I.NMH_WORD, '+2 men'), bad(I.NMH_WORD, 'Fatigue +25%')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_QUEUE, name: 'Queue Tickets', icon: I.NMH_QUEUE, sp: 1, gold: 600, req: [E.NMH_WORD], col: E.NMH_WORD, next: [E.NMH_FESTIVAL],
          flavor: ['The Hollow hands out numbered tickets. The line goes around the corner.',
                   'Every ticket is paid for. Every number gets its turn.'],
          eff: [good(I.NMH_QUEUE, '+3 men'), good(I.NMH_QUEUE, '+10G per man'), bad(I.NMH_QUEUE, 'Pleasure +15%')],
          tags: '<Edict Corruption: 2>' },
        { id: E.NMH_FESTIVAL, name: 'Hollow Festival', icon: I.NMH_FESTIVAL, sp: 2, gold: 1200, req: [E.NMH_QUEUE], col: E.NMH_WORD,
          flavor: ['Once a day the Hollow gathers at the wall with drums and torches.',
                   'Nobody leaves until everybody has had a turn.'],
          eff: [good(I.NMH_FESTIVAL, '+5 men'), good(I.NMH_FESTIVAL, 'Pairs +20%'),
                bad(I.NMH_FESTIVAL, 'Fatigue +50%'), bad(I.NMH_FESTIVAL, 'Pride cracks x2')],
          tags: '<Edict Corruption: 3>' },

        { id: E.NMH_COIN, name: 'Coin Slot', icon: I.NMH_COIN, sp: 1, gold: 400, next: [E.NMH_NOPULL],
          flavor: ['A rusty coin slot is nailed next to the hole. No coin, no turn.',
                   'The money goes to the prison. The men stop caring how it is spent.'],
          eff: [good(I.NMH_COIN, '+15G per man')],
          tags: '<Edict Order Per Day: -1>\n<Edict Corruption: 1>' },
        { id: E.NMH_NOPULL, name: 'No Pulling Out', icon: I.NMH_NOPULL, sp: 1, gold: 500, req: [E.NMH_COIN], col: E.NMH_COIN, after: E.NMH_QUEUE, next: [E.NMH_BOTH],
          flavor: ['A painted sign over the hole: FINISH WHERE YOU STARTED.',
                   'The Hollow pays extra for every man who obeys it.'],
          eff: [good(I.NMH_NOPULL, '+20G per creampie'), bad(I.NMH_NOPULL, 'Nobody pulls out')],
          tags: '<Edict Corruption: 2>' },
        { id: E.NMH_BOTH, name: 'Both Holes Open', icon: I.NMH_BOTH, sp: 1, gold: 800, req: [E.NMH_NOPULL], col: E.NMH_COIN, after: E.NMH_FESTIVAL,
          flavor: ['The wall gets a second step stool. Two men fit behind it at the same time.',
                   'The line moves twice as fast. So does everything else.'],
          eff: [good(I.NMH_BOTH, 'Pairs +30%'), good(I.NMH_BOTH, 'Fatigue -20%'), bad(I.NMH_BOTH, 'Pleasure +20%')],
          tags: '<Edict Corruption: 2>' },

        { id: E.NMH_GOBLIN, name: 'Goblin Burrows', icon: I.NMH_GOBLIN, sp: 1, gold: 300,
          flavor: ['The goblins dug their own tunnels to the wall. They always arrive first.',
                   'Small, greedy and impossible to keep out of the line.'],
          eff: [good(I.NMH_GOBLIN, 'Goblins') + '⬆⬆', good(I.NMH_GOBLIN, '+10G each'), bad(I.NMH_GOBLIN, 'Never pull out')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_ORC, name: 'Orc Warband', icon: I.NMH_ORC, sp: 1, gold: 400,
          flavor: ['An orc warband claims the front of the line and nobody dares to argue.',
                   'They pay well. They also leave her shaking.'],
          eff: [good(I.NMH_ORC, 'Orcs') + '⬆⬆', good(I.NMH_ORC, '+20G each'), bad(I.NMH_ORC, 'Their pleasure +20%')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_HOMELESS, name: "Beggars' Alley", icon: I.NMH_HOMELESS, sp: 1, gold: 200,
          flavor: ['The homeless of the Hollow sleep in the alley next to the wall.',
                   'They cost the prison nothing. They have nothing to pay with either.'],
          eff: [good(I.NMH_HOMELESS, 'Homeless') + '⬆⬆', bad(I.NMH_HOMELESS, 'Finish on her often')],
          tags: '<Edict Expense: -30>\n<Edict Corruption: 1>' },
        { id: E.NMH_LIZARD, name: 'Lizard Den', icon: I.NMH_LIZARD, sp: 1, gold: 300,
          flavor: ['The lizardmen moved into the warm caves right behind the wall.',
                   'They take their time, and they always aim for the tighter hole.'],
          eff: [good(I.NMH_LIZARD, 'Lizardmen') + '⬆⬆', good(I.NMH_LIZARD, '+15G each'), bad(I.NMH_LIZARD, 'Prefer her ass')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_THUG, name: 'Thug Turf', icon: I.NMH_THUG, sp: 1, gold: 300,
          flavor: ['The thugs of the Hollow claimed the alley in front of the wall as their turf.',
                   'They push to the front of the line and nobody pushes back.'],
          eff: [good(I.NMH_THUG, 'Thugs') + '⬆⬆', good(I.NMH_THUG, '+15G each'), bad(I.NMH_THUG, 'Spank x2')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_PRISONER, name: 'Open Cell Blocks', icon: I.NMH_PRISONER, sp: 1, gold: 400,
          flavor: ['The old cell blocks of the Hollow are left unlocked at night.',
                   'Every prisoner down there finds the wall, whatever blood runs in his veins.'],
          eff: [good(I.NMH_PRISONER, 'Prisoners') + '⬆⬆', good(I.NMH_PRISONER, '+10G each'),
                good(ELF_ICON, 'Elves & Dwarves: 35%')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_ROGUE, name: 'Pickpocket Lane', icon: I.NMH_ROGUE, sp: 1, gold: 300,
          flavor: ['The rogues work the line, picking pockets while the men wait their turn.',
                   'They share the cut with the prison. They never knock before they come in.'],
          eff: [good(I.NMH_ROGUE, 'Rogues') + '⬆⬆', bad(I.NMH_ROGUE, 'Prefer her ass')],
          tags: '<Edict Income: 40>\n<Edict Order Per Day: -1>' },
        { id: E.NMH_NERD, name: 'Bookworm Corner', icon: I.NMH_NERD, sp: 1, gold: 200,
          flavor: ['The nerds of the Hollow keep a notebook about the wall. Times, names, details.',
                   'They are quick. They also never stop taking notes.'],
          eff: [good(I.NMH_NERD, 'Nerds') + '⬆⬆', good(I.NMH_NERD, 'Finish faster'), bad(I.NMH_NERD, 'Always inside')],
          tags: '<Edict Corruption: 1>' },
        { id: E.NMH_WOLF, name: 'Howling Nights', icon: I.NMH_WOLF, sp: 1, gold: 600,
          flavor: ['Some nights the howling starts far down the Hollow and comes closer.',
                   'The werewolves wait their turn. They do not finish like the others.'],
          eff: [good(I.NMH_WOLF, 'Werewolves') + '⬆⬆', good(I.NMH_WOLF, '+25G each'), bad(I.NMH_WOLF, 'Their pleasure +25%')],
          tags: '<Edict Corruption: 2>' }
    ];
    DEFS.forEach(function (d) { if (d.col) d.roots = ROOTS; });
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);

    var H = WET.Hollow = { TREE: WET.EDICT_TREE_HOLLOW, IDS: KEYS.map(function (k) { return E[k]; }) };
    H.enabled = function () { return !!(WET.bonusUnlocked && WET.bonusUnlocked()); };
    H.open = function () {
        if (!H.enabled() || !window.$gameSwitches) return false;
        var SW = WET.StuckWall;
        return $gameSwitches.value((WET.SWITCH && WET.SWITCH.NAMI_PERMISSION) || 3008) || !!(SW && SW.times && SW.times() > 0);
    };
    H.has = function (key) {
        if (!E[key] || !window.$gameActors || !$gameActors._data) return false;
        var a = $gameActors._data[ACTOR_KARRYN_ID];
        if (!a || !a._stsLearnSkills || !a._stsLearnSkills[E[key]]) return false;
        return H.enabled();
    };
    WET.EDICT_EXTRA_TREES.push({ id: H.TREE, name: "No Man's Hollow", roots: ROOTS, show: function () { return H.open(); } });

    H.RACE_EDICT = { goblin: 'NMH_GOBLIN', orc: 'NMH_ORC', homeless: 'NMH_HOMELESS', lizardman: 'NMH_LIZARD',
                     thug: 'NMH_THUG', rogue: 'NMH_ROGUE', prisoner: 'NMH_PRISONER', nerd: 'NMH_NERD', werewolf: 'NMH_WOLF' };
    H.RACE_WEIGHT = 4;
    H.RACE_GOLD = { NMH_GOBLIN: 10, NMH_ORC: 20, NMH_LIZARD: 15, NMH_WOLF: 25, NMH_THUG: 15, NMH_PRISONER: 10 };
    H.PRISONER_RACE = 0.35;
    H.RACE_HEAT = { NMH_ORC: 1.2, NMH_WOLF: 1.25 };
    H.MAX_MEN = 15;

    function typeOf(m) {
        try { return m.e.enemy().dataEnemyType; } catch (e) { return null; }
    }
    function edictOf(m) { return H.RACE_EDICT[typeOf(m)] || null; }
    function live() {
        var SW = WET.StuckWall;
        return !!(SW && SW.run && !SW.run.gallery);
    }
    H.extraMen = function () {
        return (H.has('NMH_WORD') ? 2 : 0) + (H.has('NMH_QUEUE') ? 3 : 0) + (H.has('NMH_FESTIVAL') ? 5 : 0);
    };
    H.fatigueMult = function () {
        return (H.has('NMH_WORD') ? 1.25 : 1) * (H.has('NMH_FESTIVAL') ? 1.5 : 1) * (H.has('NMH_BOTH') ? 0.8 : 1);
    };
    H.heatMult = function (r) {
        var k = (H.has('NMH_QUEUE') ? 1.15 : 1) * (H.has('NMH_BOTH') ? 1.2 : 1);
        ['pussy', 'anal'].forEach(function (h) {
            var m = r.holes[h], ed = m && edictOf(m);
            if (ed && H.RACE_HEAT[ed] && H.has(ed)) k *= H.RACE_HEAT[ed];
        });
        return k;
    };
    H.goldFor = function (r) {
        var done = r.men.filter(function (m) { return m.cum; });
        var per = (H.has('NMH_QUEUE') ? 10 : 0) + (H.has('NMH_COIN') ? 15 : 0);
        var g = per * done.length;
        done.forEach(function (m) {
            var ed = edictOf(m);
            if (ed && H.RACE_GOLD[ed] && H.has(ed)) g += H.RACE_GOLD[ed];
        });
        if (H.has('NMH_NOPULL')) g += 20 * (r.creampies || 0);
        return g;
    };

    function hook() {
        var SW = WET.StuckWall;
        if (!SW || !SW.Scene) return;
        var Scene = SW.Scene.prototype;

        var _pool = SW.enemyPool;
        SW.enemyPool = function (races) {
            var ids = _pool.apply(this, arguments);
            if ((races && races.length) || !H.enabled()) return ids;
            var out = [];
            ids.forEach(function (id) {
                out.push(id);
                var d = $dataEnemies[id], ed = d && H.RACE_EDICT[d.dataEnemyType];
                if (ed && H.has(ed)) for (var k = 1; k < H.RACE_WEIGHT; k++) out.push(id);
            });
            return out;
        };

        var _build = SW.buildRun;
        SW.buildRun = function (opt) {
            opt = opt || {};
            var extra = String(opt.gallery || '') === '1' ? 0 : H.extraMen();
            if (extra > 0) {
                opt = Object.assign({}, opt);
                opt.men = Math.min(H.MAX_MEN, (Number(opt.men) || (3 + Math.randomInt(3))) + extra);
            }
            H._buildLive = String(opt.gallery || '') !== '1';
            try { return _build.call(this, opt); } finally { H._buildLive = false; }
        };

        var _makeEnemy = SW.makeEnemy;
        SW.makeEnemy = function (id) {
            var e = _makeEnemy.apply(this, arguments);
            var R = WET.Races;
            if (!e || !H._buildLive || !R || R.force || !R.unlocked || !R.unlocked() || e._wetRace) return e;
            if (!e.enemy() || e.enemy().dataEnemyType !== 'prisoner' || e.isWanted || e.isUnique) return e;
            var elf = R.chance('elf'), dwarf = R.chance('dwarf');
            var chance = H.has('NMH_PRISONER') ? Math.max(H.PRISONER_RACE, elf + dwarf) : elf + dwarf;
            if (Math.random() >= chance) return e;
            R.force = Math.random() < elf / (elf + dwarf) ? 'elf' : 'dwarf';
            try { e.setupRandomBattlerNameNum(); e.setupEnemyCock(); } catch (err) { } finally { R.force = null; }
            return e;
        };

        var _makeMan = SW.makeMan;
        SW.makeMan = function (e, i) {
            var m = _makeMan.apply(this, arguments);
            if (!m || !H.enabled()) return m;
            var ed = edictOf(m);
            if (H.has('NMH_NOPULL')) m.out = false;
            if (ed === 'NMH_GOBLIN' && H.has(ed)) m.out = false;
            if (ed === 'NMH_NERD' && H.has(ed)) { m.out = false; m.beats = Math.max(2, Math.round(m.beats * 0.7)); }
            if (ed === 'NMH_HOMELESS' && H.has(ed) && !H.has('NMH_NOPULL') && Math.random() < 0.5) m.out = true;
            if (ed === 'NMH_LIZARD' && H.has(ed) && Math.random() < 0.75) m.hole = 'anal';
            if (ed === 'NMH_ROGUE' && H.has(ed) && Math.random() < 0.6) m.hole = 'anal';
            return m;
        };

        var _dp = Scene.dpChance;
        Scene.dpChance = function () {
            var c = _dp.apply(this, arguments);
            if (!live()) return c;
            return Math.min(0.9, c + (H.has('NMH_FESTIVAL') ? 0.2 : 0) + (H.has('NMH_BOTH') ? 0.3 : 0));
        };

        var _addHeat = Scene.addHeat;
        Scene.addHeat = function (v) {
            if (v > 0 && live()) v *= H.heatMult(SW.run);
            return _addHeat.call(this, v);
        };

        var _crack = SW.crack;
        SW.crack = function (n) {
            if (live() && H.has('NMH_FESTIVAL')) n *= 2;
            return _crack.call(this, n);
        };

        var _ending = Scene.ending;
        Scene.ending = function () {
            var r = SW.run;
            if (r && !r.gallery && H.enabled()) {
                var g = H.goldFor(r);
                if (g > 0) $gameParty.gainGold(g);
            }
            return _ending.apply(this, arguments);
        };

        var _gainFatigue = Game_Actor.prototype.gainFatigue;
        Game_Actor.prototype.gainFatigue = function (value) {
            if (SW.running && live() && this.actorId() === ACTOR_KARRYN_ID && value > 0) value = Math.round(value * H.fatigueMult());
            return _gainFatigue.call(this, value);
        };

        if (Scene.spank) {
            var _spank = Scene.spank;
            Scene.spank = function (m) {
                var r = _spank.apply(this, arguments);
                if (live() && m && edictOf(m) === 'NMH_THUG' && H.has('NMH_THUG') && Math.random() < 0.5) {
                    var self = this;
                    setTimeout(function () { if (SW.run && !self._closing) _spank.call(self, m, true); }, 650);
                }
                return r;
            };
        }
    }
    hook();
})();
