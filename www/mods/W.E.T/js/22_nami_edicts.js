// by DragnaStudios
(function () {
    var E = WET.EDICT;
    var good = WET.edictText.good, bad = WET.edictText.bad;

    Object.assign(E, {
        NAMI: 5160,
        NAMI_ROUNDS: 5161, NAMI_COUNSEL: 5162, NAMI_INFORMANTS: 5163, NAMI_REGIME: 5164,
        NAMI_LOCKDOWN: 5165, NAMI_BULKHEADS: 5166, NAMI_WARDS: 5167, NAMI_RAPID: 5168,
        NAMI_PAPERWORK: 5169, NAMI_SIGNATURE: 5170, NAMI_BOOKS: 5171, NAMI_TRADE: 5172,
        NAMI_MASSAGE: 5173, NAMI_COVER: 5174, NAMI_TAILOR: 5175,
        NAMI_MARTIAL: 5176, NAMI_OPEN_DOOR: 5177, NAMI_SECRET: 5178, NAMI_AMNESTY: 5179,
        NAMI_RECRUITS: 5159
    });
    WET.EDICT_TREE_NAMI = 504;
    var ROOTS = [E.NAMI_ROUNDS, E.NAMI_LOCKDOWN, E.NAMI_PAPERWORK, E.NAMI_BOOKS, E.NAMI_MASSAGE, E.NAMI_OPEN_DOOR,
                 E.NAMI_RAPID, E.NAMI_MARTIAL, E.NAMI_AMNESTY, E.NAMI_RECRUITS];

    var ICON = WET.ICON;

    var DEFS = [
        { id: E.NAMI, name: 'Hire an Assistant', icon: ICON.NAMI, sp: 1, gold: 1000,
          flavor: ["A woman named Nami appeared in an office no one remembers building. She says she comes from very far away.",
                   "Glasses, a tight skirt, a perfectly serious face. She says she's good with her hands... at paperwork."],
          eff: [good(ICON.NAMI, 'Nami joins the prison staff'), good(ICON.NAMI, 'Unlocks Behind Closed Doors')],
          tags: '<Edict Expense: 50>' },

        { id: E.NAMI_ROUNDS, name: "Nami's Night Rounds", icon: ICON.NAMI_ROUNDS, sp: 1, gold: 600, next: [E.NAMI_COUNSEL],
          flavor: ['Nami walks the cell blocks every night with a clipboard and a flashlight.',
                   "Inmates who were planning trouble are found the next morning, sleeping like babies."],
          eff: [good(ICON.NAMI_ROUNDS, 'Riot Buildup -40%')], tags: '<Edict Expense: 40>' },
        { id: E.NAMI_COUNSEL, name: 'Private Counseling', icon: 178, sp: 1, gold: 900, req: [E.NAMI_ROUNDS], next: [E.NAMI_INFORMANTS],
          flavor: ["Troublemakers are called into Nami's office, one at a time, door closed.",
                   'They come out an hour later, exhausted, red in the face... and remarkably cooperative.'],
          eff: [good(178, 'Riot Chance -3 on every floor')], tags: '<Edict Expense: 60>\n<Edict Corruption: 1>' },
        { id: E.NAMI_INFORMANTS, name: 'Pillow-Talk Informants', icon: 182, sp: 2, gold: 1500, req: [E.NAMI_COUNSEL],
          next: [E.NAMI_REGIME], col: E.NAMI_ROUNDS,
          flavor: ['Men will tell a beautiful woman anything when she lies close and listens.',
                   'Nami always seems to know about a riot before it starts. She never says how.'],
          eff: [good(182, '50% of riots are stopped before they start')], tags: '<Edict Corruption: 2>' },
        { id: E.NAMI_REGIME, name: "Nami's Regime", icon: 177, sp: 3, gold: 6000, req: [E.NAMI_INFORMANTS], col: E.NAMI_ROUNDS,
          flavor: ["Give Nami full authority over discipline. Her methods are... thorough, and she enjoys her work.",
                   'Every inmate in the prison learns to fear, and secretly crave, a summons to her office.'],
          eff: [good(177, 'Riot Buildup -75%'), good(177, 'Riot Chance -2'), good(177, 'Stopped riots 75%')],
          tags: '<Edict Expense: 150>\n<Edict Order Per Day: 2>\n<Edict Corruption: 3>' },

        { id: E.NAMI_LOCKDOWN, name: 'Lockdown Protocol', icon: 191, sp: 1, gold: 800, next: [E.NAMI_BULKHEADS],
          flavor: ['Nami drafted an emergency procedure for when things get out of hand.',
                   'The moment trouble starts, every door slams shut and the trouble stays where it is.'],
          eff: [good(191, 'Riots only spread to half the rooms')], tags: '<Edict Expense: 30>' },
        { id: E.NAMI_BULKHEADS, name: 'Bulkhead Doors', icon: 180, sp: 2, gold: 2000, req: [E.NAMI_LOCKDOWN], next: [E.NAMI_WARDS],
          flavor: ['Install blast doors between every section of the prison.',
                   "A riot can't spread if it can't get through the door. Nami holds the only master key."],
          eff: [good(180, 'Riots stay in a single room')], tags: '<Edict Expense: 60>' },
        { id: E.NAMI_WARDS, name: 'Otherworldly Wards', icon: ICON.NAMI_WARDS, sp: 3, gold: 8000, req: [E.NAMI_BULKHEADS],
          col: E.NAMI_LOCKDOWN, after: E.NAMI_INFORMANTS,
          flavor: ["Nami draws strange symbols on the walls, the kind they use where she comes from.",
                   "Rioters in a warded room grow drowsy, then very, very relaxed. Nobody wants to know the side effects."],
          eff: [good(ICON.NAMI_WARDS, 'A rioting floor calms down by itself after 3 days')], tags: '<Edict Expense: 200>\n<Edict Corruption: 2>' },
        { id: E.NAMI_RAPID, name: 'Rapid Response Team', icon: ICON.NAMI_RAPID, sp: 1, gold: 700,
          flavor: ['A squad of guards on call day and night, trained personally by Nami.',
                   'They arrive fast, finish fast, and leave everyone satisfied.'],
          eff: [good(ICON.NAMI_RAPID, 'Control lost while rioting -50%')], tags: '<Edict Expense: 50>\n<Edict Guard Aggression: 1>' },

        { id: E.NAMI_PAPERWORK, name: 'Delegated Paperwork', icon: 134, sp: 1, gold: 500, next: [E.NAMI_SIGNATURE],
          flavor: ['Nami takes the boring forms off the Chief Warden\'s desk.',
                   "She works under the desk, over the desk, late into the night. The work always gets done."],
          eff: [good(134, '+1 Edict Point every 2 days')] },
        { id: E.NAMI_SIGNATURE, name: 'Second Signature', icon: 193, sp: 2, gold: 4000, req: [E.NAMI_PAPERWORK],
          flavor: ["Grant Nami the legal right to sign in the Chief Warden's name.",
                   'Two pairs of hands on every decree. She knows exactly how Karryn likes things done.'],
          eff: [good(193, '+1 Edict Point every day')], tags: '<Edict Expense: 100>' },
        { id: E.NAMI_BOOKS, name: 'Creative Bookkeeping', icon: 235, sp: 1, gold: 600, next: [E.NAMI_TRADE],
          flavor: ['Nami has a talent for making numbers do what she wants.',
                   'The auditor left her office with a smile and a very generous report.'],
          eff: [good(235, 'Expenses -10%')], tags: '<Edict Corruption: 2>' },
        { id: E.NAMI_TRADE, name: 'Otherworld Trade Route', icon: ICON.NAMI_TRADE, sp: 2, gold: 2500, req: [E.NAMI_BOOKS],
          flavor: ["Nami opens a trade route to her homeworld. Crates arrive at night, sealed with wax.",
                   'Nobody asks what is inside. The buyers pay very well, and they always come back for more.'],
          eff: [good(ICON.NAMI_TRADE, 'Income +15%')], tags: '<Edict Corruption: 2>' },

        { id: E.NAMI_MASSAGE, name: 'After-Hours Massage', icon: 176, sp: 1, gold: 500, next: [E.NAMI_COVER],
          flavor: ['Nami insists that the Chief Warden needs to relax properly at the end of the day.',
                   'Her hands find every knot. Karryn sleeps like a stone... and dreams very vivid dreams.'],
          eff: [good(176, 'Office Rest +15 Fatigue recovered')], tags: '<Edict Expense: 20>' },
        { id: E.NAMI_COVER, name: 'Covering Shifts', icon: 166, sp: 1, gold: 800, req: [E.NAMI_MASSAGE], next: [E.NAMI_TAILOR],
          flavor: ['Nami takes over some of the Chief Warden\'s duties when she looks worn out.',
                   'She handles the long shifts. Nobody has ever seen her tired, only flushed.'],
          eff: [good(166, 'Fatigue Gain -15%')], tags: '<Edict Expense: 40>' },
        { id: E.NAMI_TAILOR, name: "Nami's Tailoring", icon: 195, sp: 1, gold: 1000, req: [E.NAMI_COVER],
          col: E.NAMI_MASSAGE, after: E.NAMI_WARDS,
          flavor: ["Nami measures the Chief Warden personally, very carefully, every inch.",
                   'The new uniforms are reinforced in all the right places. They still look like they might pop.'],
          eff: [good(195, 'Clothing Durability +15')] },

        { id: E.NAMI_MARTIAL, name: 'Martial Law', icon: ICON.NAMI_MARTIAL, sp: 2, gold: 3000,
          flavor: ['Nami suggests the iron fist. Curfews, inspections, searches at any hour.',
                   "Nobody riots while the guards are looking. And they're always looking... at everyone."],
          eff: [good(ICON.NAMI_MARTIAL, 'No riots while Control is 50+'), bad(ICON.NAMI_MARTIAL, 'Inmates hate it')],
          tags: '<Edict Expense: 120>\n<Edict Order Per Day: 3>\n<Edict Guard Aggression: 3>\n<Edict Remove: ' + E.NAMI_OPEN_DOOR + '>' },
        { id: E.NAMI_OPEN_DOOR, name: 'Open Door Policy', icon: ICON.NAMI_OPEN_DOOR, sp: 1, gold: 0, next: [E.NAMI_SECRET],
          flavor: ["Nami's idea: the Chief Warden keeps her door open so any inmate can come and 'air his grievances'.",
                   'Complaints drop sharply. The Chief Warden is kept very busy listening.'],
          eff: [good(ICON.NAMI_OPEN_DOOR, 'Riot Chance -2 on every floor'), bad(ICON.NAMI_OPEN_DOOR, 'Inmates more eager')],
          tags: '<Edict Order Per Day: 2>\n<Edict Corruption: 4>\n<Edict Remove: ' + E.NAMI_MARTIAL + '>' },
        { id: E.NAMI_SECRET, name: "Nami's Little Secret", icon: ICON.NAMI_SECRET, sp: 1, gold: 0, req: [E.NAMI_OPEN_DOOR],
          flavor: ['One night Karryn walks into the office unannounced. Nami is not doing paperwork.',
                   "Nami doesn't apologize. She smiles, takes off her glasses, and offers to work for half the pay."],
          eff: [good(ICON.NAMI_SECRET, "Nami's edicts cost half the upkeep")], tags: '<Edict Corruption: 5>' },
        { id: E.NAMI_AMNESTY, name: 'Conditional Amnesty', icon: 240, sp: 1, gold: 1200,
          flavor: ['Rioters who surrender are pardoned... after a long private talk with Nami.',
                   'A fallen floor is given more time before the inmates take it over completely.'],
          eff: [good(240, 'Anarchy Grace Period +5 days')], tags: '<Edict Corruption: 1>' },
        { id: E.NAMI_RECRUITS, name: 'Recruits from Afar', icon: 192, sp: 2, gold: 2500,
          flavor: ["Nami sends for guards from her homeworld. Tall, silent, unbelievably disciplined.",
                   "They don't take bribes. They don't look at the Chief Warden... much."],
          eff: [good(192, 'Riot Chance -1 on every floor')],
          tags: '<Edict Expense: 80>\n<Edict Order Per Day: 1>\n<Edict Guard Aggression: -2>' }
    ];
    DEFS.forEach(function (d) { if (d.col) d.roots = ROOTS; });
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);
    WET.EDICT_EXTRA_ROOTS.push(E.NAMI);
    WET.EDICT_EXTRA_TREES.push({ id: WET.EDICT_TREE_NAMI, name: 'Behind Closed Doors', roots: ROOTS,
                                 show: function (actor) { return actor.hasEdict(E.NAMI); } });

    function has(id) { return WET.hasEdict(id); }
    var NAMI = WET.Nami = { hired: function () { return has(E.NAMI); }, notices: [] };

    NAMI.riotMult = function () {
        var m = 1;
        if (has(E.NAMI_ROUNDS)) m *= 0.6;
        if (has(E.NAMI_REGIME)) m *= 0.25;
        return m;
    };
    NAMI.riotFlat = function () {
        var f = 0;
        if (has(E.NAMI_COUNSEL)) f += 3;
        if (has(E.NAMI_REGIME)) f += 2;
        if (has(E.NAMI_OPEN_DOOR)) f += 2;
        if (has(E.NAMI_RECRUITS)) f += 1;
        return f;
    };
    var WORDS = ['One', 'Two', 'Three', 'Four'];
    WORDS.forEach(function (w) {
        var name = 'prisonLevel' + w + 'RiotChance';
        var orig = Game_Party.prototype[name];
        if (!orig) return;
        Game_Party.prototype[name] = function () {
            var chance = orig.apply(this, arguments);
            if (!NAMI.hired()) return chance;
            return Math.max(0, chance * NAMI.riotMult() - NAMI.riotFlat());
        };
    });

    var ROOMS = {
        1: [['workshop', 'MAP_ID_WORKSHOP', 'EDICT_REPAIR_WORKSHOP'], ['laundry', 'MAP_ID_LAUNDRY', 'EDICT_REPAIR_LAUNDRY'],
            ['dishwashing', 'MAP_ID_DISH_WASHING', 'EDICT_REPAIR_DISHWASHING'], ['reception', 'MAP_ID_RECEPTION', 'EDICT_REPAIR_RECEPTION']],
        2: [['readingRoom', 'MAP_ID_READING_ROOM', 'EDICT_REPAIR_READING_ROOM'], ['classroom', 'MAP_ID_CLASSROOM', 'EDICT_REPAIR_CLASSROOM'],
            ['staffLounge', 'MAP_ID_STAFF_LOUNGE', 'EDICT_REPAIR_STAFF_LOUNGE'], ['research', 'MAP_ID_RESEARCH', 'EDICT_REPAIR_RESEARCH'],
            ['meetingRoom', 'MAP_ID_MEETING_ROOM', 'EDICT_REPAIR_MEETING_ROOM']],
        3: [['gym', 'MAP_ID_GYM'], ['cellBlockSouth', 'MAP_ID_CELL_BLOCK_SOUTH'],
            ['cellBlockNorthWest', 'MAP_ID_CELL_BLOCK_NORTH_WEST'], ['cellBlockNorthEast', 'MAP_ID_CELL_BLOCK_NORTH_EAST']],
        4: [['mushroomFarm', 'MAP_ID_LVL4_MUSHROOM_FARM'], ['undergroundPool', 'MAP_ID_LVL4_UNDERGROUND_POOL'],
            ['basketballCourt', 'MAP_ID_LVL4_BASKETBALL_COURT'], ['yetiCavern', 'MAP_ID_LVL4_YETI_CAVERN']]
    };
    function constant(name) { try { return (0, eval)(name); } catch (e) { return undefined; } }
    function roomFlag(level, room) { return '_prisonLevel' + WORDS[level - 1] + '_' + room + 'Rioting'; }

    NAMI.stopChance = function () {
        var c = 0;
        if (has(E.NAMI_INFORMANTS)) c = 0.5;
        if (has(E.NAMI_REGIME)) c = 0.75;
        return c;
    };
    NAMI.notice = function (text) { NAMI.notices.push(text); };

    function roomsToSpare(total) {
        if (has(E.NAMI_BULKHEADS)) return total - 1;
        if (has(E.NAMI_LOCKDOWN)) return Math.floor(total / 2);
        return 0;
    }

    [1, 2, 3, 4].forEach(function (level) {
        var name = 'riotOutbreakPrisonLevel' + WORDS[level - 1];
        var orig = Game_Party.prototype[name];
        if (!orig) return;
        Game_Party.prototype[name] = function () {
            if (!NAMI.hired() || (WET.Debug && WET.Debug.forcingRiot)) return orig.apply(this, arguments);
            var party = this, w = WORDS[level - 1];
            var stopped = Math.random() < NAMI.stopChance() ||
                (has(E.NAMI_MARTIAL) && this.order >= 50);
            if (stopped) {
                this['_prisonLevel' + w + 'RiotBuildup'] = 0;
                this['_daysSinceLastLevel' + w + 'Riot'] = 0;
                NAMI.notice(has(E.NAMI_MARTIAL) && this.order >= 50
                    ? 'The guards crushed a riot on Level ' + level + ' before it started.'
                    : 'I took care of a little uprising on Level ' + level + ' last night. They won\'t be any trouble now.');
                return;
            }
            var rooms = ROOMS[level].slice().sort(function () { return Math.random() - 0.5; });
            var spared = rooms.slice(0, roomsToSpare(rooms.length));
            var sparedMaps = spared.map(function (r) { return constant(r[1]); });
            var sparedRepairs = spared.map(function (r) { return r[2] && constant(r[2]); }).filter(Boolean);
            var setValue = $gameSelfSwitches.setValue, forget = Karryn.forgetSkill;
            var touched = [];
            $gameSelfSwitches.setValue = function (key, value) {
                if (value === false && sparedMaps.indexOf(key[0]) >= 0) { touched.push(key); return; }
                return setValue.apply(this, arguments);
            };
            Karryn.forgetSkill = function (id) {
                if (sparedRepairs.indexOf(id) >= 0) return;
                return forget.apply(this, arguments);
            };
            try { orig.apply(this, arguments); }
            finally { $gameSelfSwitches.setValue = setValue; Karryn.forgetSkill = forget; }
            touched.forEach(function (key) { $gameSelfSwitches.setValue(key, true); });
            spared.forEach(function (r) { party[roomFlag(level, r[0])] = false; });
            if (spared.length) NAMI.notice('The lockdown held. Only ' + (rooms.length - spared.length) + ' room' +
                (rooms.length - spared.length > 1 ? 's' : '') + ' on Level ' + level + ' joined the riot.');
        };
    });

    NAMI.WARD_DAYS = 3;
    NAMI.calmFloor = function (level) {
        var party = $gameParty;
        ROOMS[level].forEach(function (r) {
            if (!party[roomFlag(level, r[0])]) return;
            party[roomFlag(level, r[0])] = false;
            var mapId = constant(r[1]);
            Object.keys($gameSelfSwitches._data || {}).forEach(function (k) {
                var p = k.split(',');
                if (Number(p[0]) === mapId && p[2] === 'D' && !$gameSelfSwitches._data[k]) $gameSelfSwitches.setValue([mapId, Number(p[1]), 'D'], true);
            });
        });
        party.riotingRoomsCheck();
    };

    var _riotingOrderChange = Game_Party.prototype.riotingOrderChange;
    Game_Party.prototype.riotingOrderChange = function () {
        var v = _riotingOrderChange.apply(this, arguments);
        return has(E.NAMI_RAPID) ? Math.round(v * 0.5) : v;
    };
    var _grace = Game_Party.prototype.anarchyGracePeriod;
    Game_Party.prototype.anarchyGracePeriod = function () {
        return _grace.apply(this, arguments) + (has(E.NAMI_AMNESTY) ? 5 : 0);
    };

    var _newDayPoints = Game_Actor.prototype.getNewDayEdictPoints;
    Game_Actor.prototype.getNewDayEdictPoints = function () {
        _newDayPoints.apply(this, arguments);
        if ($gameSwitches.value(SWITCH_POST_CAPTAIN_INTERMISSION_ID)) return;
        var bonus = 0;
        if (has(E.NAMI_SIGNATURE)) bonus += 1;
        else if (has(E.NAMI_PAPERWORK) && Prison.date % 2 === 0) bonus += 1;
        this._storedEdictPoints += bonus;
    };
    var _expenseRate = Game_Actor.prototype.edictsExpenseRate;
    Game_Actor.prototype.edictsExpenseRate = function () {
        return _expenseRate.apply(this, arguments) * (has(E.NAMI_BOOKS) ? 0.9 : 1);
    };
    var _incomeRate = Game_Actor.prototype.edictsIncomeRate;
    Game_Actor.prototype.edictsIncomeRate = function () {
        return _incomeRate.apply(this, arguments) * (has(E.NAMI_TRADE) ? 1.15 : 1);
    };
    var _flatExpense = Game_Actor.prototype.edictsPrisonFlatExpense;
    Game_Actor.prototype.edictsPrisonFlatExpense = function () {
        var v = _flatExpense.apply(this, arguments);
        if (!has(E.NAMI_SECRET)) return v;
        var upkeep = 0;
        [E.NAMI].concat(DEFS.map(function (d) { return d.id; })).forEach(function (id) {
            if (!has(id)) return;
            var d = DEFS.filter(function (x) { return x.id === id; })[0];
            var m = d && (d.tags || '').match(/<Edict Expense:\s*(-?\d+)>/i);
            if (m) upkeep += Number(m[1]);
        });
        return v - Math.round(upkeep / 2);
    };

    var _restOffice = Game_Actor.prototype.edictsFatigueRestOffice;
    Game_Actor.prototype.edictsFatigueRestOffice = function () {
        return Math.min(100, _restOffice.apply(this, arguments) + (has(E.NAMI_MASSAGE) ? 15 : 0));
    };
    var _fatigueRate = Game_Actor.prototype.fatigueGainRate;
    Game_Actor.prototype.fatigueGainRate = function () {
        return _fatigueRate.apply(this, arguments) * (has(E.NAMI_COVER) ? 0.85 : 1);
    };
    var _durability = Game_Actor.prototype.edictsBonusClothingMaxDurability;
    Game_Actor.prototype.edictsBonusClothingMaxDurability = function () {
        return _durability.apply(this, arguments) + (has(E.NAMI_TAILOR) ? 15 : 0);
    };

    var _advance = Game_Actor.prototype.modding_advanceNextDay;
    Game_Actor.prototype.modding_advanceNextDay = function () {
        if (_advance) _advance.apply(this, arguments);
        if (!has(E.NAMI_WARDS)) return;
        var party = $gameParty;
        [1, 2, 3, 4].forEach(function (level) {
            var w = WORDS[level - 1];
            if (party['prisonLevel' + w + 'IsRioting']() && (party['_prisonLevel' + w + '_riotingDays'] || 0) >= NAMI.WARD_DAYS) {
                NAMI.calmFloor(level);
                NAMI.notice('The wards on Level ' + level + ' did their work. The rioters are... resting.');
            }
        });
    };

    var _setupStarting = Game_Map.prototype.setupStartingEvent;
    Game_Map.prototype.setupStartingEvent = function () {
        if (NAMI.notices.length && !this._interpreter.isRunning() && !$gameMessage.isBusy()) {
            var list = [{ code: 101, indent: 0, parameters: ['', 0, 0, 2] }];
            list.push({ code: 401, indent: 0, parameters: ['\\C[27]Nami\\C[0]:'] });
            NAMI.notices.splice(0, 3).forEach(function (t) { list.push({ code: 401, indent: 0, parameters: [t] }); });
            list.push({ code: 0, indent: 0, parameters: [] });
            this._interpreter.setup(list, 0);
            return true;
        }
        return _setupStarting.apply(this, arguments);
    };
})();
