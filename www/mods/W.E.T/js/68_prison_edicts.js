// by DragnaStudios
(function () {
    var E = WET.EDICT;
    var good = WET.edictText.good, bad = WET.edictText.bad;

    Object.assign(E, {
        PR_INSPECT: 5700, PR_SOLITARY: 5701, PR_PUNISH: 5702,
        PR_CURFEW: 5703, PR_SNITCH: 5704, PR_INSPECTOR: 5705,
        PR_LAUNDRY: 5706, PR_WORKSHOP: 5707, PR_CHAINGANG: 5708,
        PR_KITCHEN: 5709, PR_CONTRABAND: 5710,
        PR_LIBRARY: 5711, PR_MOVIES: 5712, PR_GYM: 5713,
        PR_SHOWERS: 5714, PR_CONJUGAL: 5715,
        PR_SUPPLY: 5716, PR_HOTLINE: 5717,
        PR_GUARD_INF: 5718, PR_STABLE_HANDS: 5719
    });
    WET.EDICT_TREE_PRISON = 506;
    var ROOTS = [E.PR_INSPECT, E.PR_CURFEW, E.PR_LAUNDRY, E.PR_KITCHEN, E.PR_LIBRARY, E.PR_SHOWERS, E.PR_SUPPLY, E.PR_GUARD_INF, E.PR_STABLE_HANDS];

    function ic(key, fallback) { return WET.ICON && WET.ICON[key] !== undefined ? WET.ICON[key] : fallback; }
    var I = {};
    Object.keys(E).forEach(function (k) { if (/^PR_/.test(k)) I[k] = ic(k, 154); });

    var DEFS = [
        { id: E.PR_INSPECT, name: 'Cell Inspections', icon: I.PR_INSPECT, sp: 1, gold: 400, next: [E.PR_SOLITARY],
          flavor: ['Guards turn every cell upside down without warning.',
                   'Shivs, booze and dirty magazines end up in the trash before they cause trouble.'],
          eff: [good(I.PR_INSPECT, 'Contraband found before it spreads')],
          tags: '<Edict Order Per Day: 1>\n<Edict Guard Aggression: 1>' },
        { id: E.PR_SOLITARY, name: 'Solitary Confinement', icon: I.PR_SOLITARY, sp: 1, gold: 800, req: [E.PR_INSPECT], col: E.PR_INSPECT, next: [E.PR_PUNISH],
          flavor: ['The worst troublemakers spend a few days alone in a dark box.',
                   'They come out pale, quiet and much less eager to pick a fight.'],
          eff: [good(I.PR_SOLITARY, 'Enemy Anger -1')],
          tags: '<Edict Expense: 40>' },
        { id: E.PR_PUNISH, name: 'Public Punishment', icon: I.PR_PUNISH, sp: 2, gold: 1500, req: [E.PR_SOLITARY], col: E.PR_INSPECT,
          flavor: ['Punishments happen in the yard, in front of everyone. The Chief Warden swings the paddle herself.',
                   'Discipline has never been better. The inmates never forget the sight of her bending over to do it.'],
          eff: [good(I.PR_PUNISH, 'Strong daily Order')],
          tags: '<Edict Order Per Day: 2>\n<Edict Corruption: 2>\n<Edict Guard Aggression: 1>' },

        { id: E.PR_CURFEW, name: 'Lights-Out Curfew', icon: I.PR_CURFEW, sp: 1, gold: 500, next: [E.PR_SNITCH],
          flavor: ['After the bell, every cell goes dark and every inmate goes quiet.',
                   'For the first time in months, the Chief Warden can actually rest in her office.'],
          eff: [good(I.PR_CURFEW, 'Office Rest +10 Fatigue')],
          tags: '<Edict Order Per Day: 1>' },
        { id: E.PR_SNITCH, name: 'Snitch Network', icon: I.PR_SNITCH, sp: 1, gold: 700, req: [E.PR_CURFEW], col: E.PR_CURFEW, after: E.PR_SOLITARY, next: [E.PR_INSPECTOR],
          flavor: ['A few extra rations buy a lot of whispers.',
                   'Plots die in the planning stage. The snitches just need to stay alive.'],
          eff: [good(I.PR_SNITCH, 'Plots are reported early')],
          tags: '<Edict Order Per Day: 1>\n<Edict Expense: 30>' },
        { id: E.PR_INSPECTOR, name: 'Grease the Inspector', icon: I.PR_INSPECTOR, sp: 1, gold: 1000, req: [E.PR_SNITCH], col: E.PR_CURFEW, after: E.PR_PUNISH,
          flavor: ['The royal inspector gets a fat envelope every month.',
                   'Paperwork moves faster, permits come cheaper, and nobody asks what the Warden does at night.'],
          eff: [good(I.PR_INSPECTOR, 'Edict Gold Cost -15%')],
          tags: '<Edict Expense: 80>\n<Edict Corruption: 1>' },

        { id: E.PR_LAUNDRY, name: 'Prison Laundry', icon: I.PR_LAUNDRY, sp: 1, gold: 600, next: [E.PR_WORKSHOP],
          flavor: ['Inmates wash the uniforms of half the town for a small fee.',
                   "The Warden's own uniform comes back pressed, mended and smelling of soap."],
          eff: [good(I.PR_LAUNDRY, 'Clothing Durability +15')],
          tags: '<Edict Income: 60>' },
        { id: E.PR_WORKSHOP, name: 'Prison Workshop', icon: I.PR_WORKSHOP, sp: 2, gold: 1500, req: [E.PR_LAUNDRY], col: E.PR_LAUNDRY, after: E.PR_SNITCH, next: [E.PR_CHAINGANG],
          flavor: ['Benches, saws and hammers: the inmates build furniture for the merchants.',
                   'Good money. Some of the tools never come back to the shelf, though.'],
          eff: [bad(I.PR_WORKSHOP, 'Missing tools')],
          tags: '<Edict Income: 120>\n<Edict Order Per Day: -1>' },
        { id: E.PR_CHAINGANG, name: 'Chain Gang Contracts', icon: I.PR_CHAINGANG, sp: 2, gold: 2500, req: [E.PR_WORKSHOP], col: E.PR_LAUNDRY, after: E.PR_INSPECTOR,
          flavor: ['Rent chained inmates to the quarries and farms outside the walls.',
                   'The landowners pay very well. The guards hate the long walks. A few inmates never walk back.'],
          eff: [bad(I.PR_CHAINGANG, 'Escape attempts')],
          tags: '<Edict Income: 250>\n<Edict Order Per Day: -2>\n<Edict Guard Aggression: 1>' },

        { id: E.PR_KITCHEN, name: 'Inmate Kitchen', icon: I.PR_KITCHEN, sp: 1, gold: 600, next: [E.PR_CONTRABAND],
          flavor: ['Fire the overpriced cooks. Inmates cook for the whole prison now.',
                   'Cheaper, warmer and somehow tastier. The Warden even gets the best portions.'],
          eff: [good(I.PR_KITCHEN, 'Meal Effects +25%')],
          tags: '<Edict Expense: -40>' },
        { id: E.PR_CONTRABAND, name: 'Contraband Tax', icon: I.PR_CONTRABAND, sp: 1, gold: 900, req: [E.PR_KITCHEN], col: E.PR_KITCHEN, after: E.PR_WORKSHOP,
          flavor: ['Booze, smokes and dirty books still come in with the kitchen deliveries.',
                   'Instead of stopping it, the Warden takes a cut of every crate.'],
          eff: [bad(I.PR_CONTRABAND, 'The prison gets a little wilder')],
          tags: '<Edict Income: 150>\n<Edict Order Per Day: -1>\n<Edict Corruption: 2>' },

        { id: E.PR_LIBRARY, name: 'Prison Library', icon: I.PR_LIBRARY, sp: 1, gold: 700, next: [E.PR_MOVIES],
          flavor: ['A room full of donated books, a few chairs and a strict silence rule.',
                   'Some inmates read. The Warden reads more, and learns faster.'],
          eff: [good(I.PR_LIBRARY, 'EXP +10%')],
          tags: '<Edict Order Per Day: 1>' },
        { id: E.PR_MOVIES, name: 'Movie Nights', icon: I.PR_MOVIES, sp: 1, gold: 800, req: [E.PR_LIBRARY], col: E.PR_LIBRARY, after: E.PR_CONTRABAND, next: [E.PR_GYM],
          flavor: ['Once a week, a projector, a white sheet and every inmate in the mess hall.',
                   'Nothing calms a prison like a good story. Nobody riots during the movie.'],
          eff: [good(I.PR_MOVIES, 'Big daily Order')],
          tags: '<Edict Order Per Day: 2>\n<Edict Expense: 60>' },
        { id: E.PR_GYM, name: 'Inmate Gym Hours', icon: I.PR_GYM, sp: 1, gold: 1000, req: [E.PR_MOVIES], col: E.PR_LIBRARY, after: E.PR_CHAINGANG,
          flavor: ['Inmates burn their energy on the weights instead of on each other.',
                   'The Warden trains with them in the mornings. She keeps up. Barely.'],
          eff: [good(I.PR_GYM, 'Stat Growth +10%')],
          tags: '<Edict Order Per Day: 1>' },

        { id: E.PR_SHOWERS, name: 'Supervised Showers', icon: I.PR_SHOWERS, sp: 1, gold: 500, next: [E.PR_CONJUGAL],
          flavor: ['Showers happen on a strict schedule, with the Chief Warden watching from the door.',
                   'Fewer fights in the steam. And she gets used to the sight of naked inmates. Mostly.'],
          eff: [good(I.PR_SHOWERS, 'Sight Resist +10%')],
          tags: '<Edict Order Per Day: 1>\n<Edict Corruption: 2>' },
        { id: E.PR_CONJUGAL, name: 'Conjugal Visits', icon: I.PR_CONJUGAL, sp: 1, gold: 900, req: [E.PR_SHOWERS], col: E.PR_SHOWERS, after: E.PR_MOVIES,
          flavor: ['Wives, girlfriends and "girlfriends" can visit for an hour. For a fee.',
                   'Calmer inmates, fuller coffers, and very thin walls in the visiting rooms.'],
          eff: [good(I.PR_CONJUGAL, 'Calmer inmates')],
          tags: '<Edict Income: 100>\n<Edict Order Per Day: 1>\n<Edict Corruption: 1>' },

        { id: E.PR_SUPPLY, name: "Nami's Supply Deal", icon: I.PR_SUPPLY, sp: 1, gold: 500, req: [E.NAMI], next: [E.PR_HOTLINE],
          flavor: ['Let Nami order the office supplies through her own contacts.',
                   'Somehow her little shop gets cheaper too. She says it is a coincidence.'],
          eff: [good(I.PR_SUPPLY, "Nami's Shop prices -15%")] },
        { id: E.PR_HOTLINE, name: "Warden's Hotline", icon: I.PR_HOTLINE, sp: 1, gold: 800, req: [E.PR_SUPPLY], col: E.PR_SUPPLY, after: E.PR_CONJUGAL,
          flavor: ['A bell in the office rings for every report, complaint and emergency.',
                   'The Warden is always on call. Less sleep, more decisions.'],
          eff: [good(I.PR_HOTLINE, '+1 Edict Point every 3 days'), bad(I.PR_HOTLINE, 'Office Rest -10 Fatigue')] },

        { id: E.PR_GUARD_INF, name: 'Guard Infirmary', icon: I.PR_GUARD_INF, sp: 1, gold: 600, req: [E.INF_DUTY],
          flavor: ['Guards hurt in riots are treated in the infirmary too. The Crown pays for it.',
                   'One more patient every shift, and the guards finally like their Warden.'],
          eff: [good(I.PR_GUARD_INF, '+1 patient per Infirmary Shift')],
          tags: '<Edict Income: 40>\n<Edict Guard Aggression: -1>' },
        { id: E.PR_STABLE_HANDS, name: 'Inmate Stable Hands', icon: I.PR_STABLE_HANDS, sp: 1, gold: 700, req: [E.STALLS_1],
          flavor: ['Well-behaved inmates earn time outside by mucking out the barn.',
                   'Cheap labor for the stalls and a reward the whole prison wants.'],
          eff: [good(I.PR_STABLE_HANDS, 'Barn care costs -30%')],
          tags: '<Edict Order Per Day: 1>' }
    ];
    DEFS.forEach(function (d) { if (d.col) d.roots = ROOTS; });
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);
    WET.EDICT_EXTRA_TREES.push({ id: WET.EDICT_TREE_PRISON, name: 'Prison Affairs', roots: ROOTS,
                                 show: function () { return true; } });

    function karryn() { return $gameActors && $gameActors.actor(ACTOR_KARRYN_ID); }
    function has(id) { return WET.hasEdict ? WET.hasEdict(id) : false; }
    function isKarryn(a) { return a && a.actorId && a.actorId() === ACTOR_KARRYN_ID; }
    var A = Game_Actor.prototype;
    var PR = WET.Prison = { has: has };

    var _rest = A.edictsFatigueRestOffice;
    A.edictsFatigueRestOffice = function () {
        var v = _rest.apply(this, arguments);
        if (!isKarryn(this)) return v;
        if (has(E.PR_CURFEW)) v += 10;
        if (has(E.PR_HOTLINE)) v -= 10;
        return Math.max(0, v);
    };
    var _goldRate = A.getEdictGoldRate;
    A.getEdictGoldRate = function () {
        var v = _goldRate.apply(this, arguments);
        return isKarryn(this) && has(E.PR_INSPECTOR) ? v * 0.85 : v;
    };
    var _durability = A.edictsBonusClothingMaxDurability;
    A.edictsBonusClothingMaxDurability = function () {
        var v = _durability.apply(this, arguments);
        return isKarryn(this) && has(E.PR_LAUNDRY) ? v + 15 : v;
    };
    var _food = A.getArtisanFoodEffectRate;
    A.getArtisanFoodEffectRate = function () {
        var v = _food.apply(this, arguments);
        return isKarryn(this) && has(E.PR_KITCHEN) ? v + 0.25 : v;
    };
    var _sparam = A.accessoriesSParamRate;
    A.accessoriesSParamRate = function (paramId) {
        var v = _sparam.apply(this, arguments);
        return isKarryn(this) && paramId === 9 && has(E.PR_LIBRARY) ? v * 1.1 : v;
    };
    ['Stamina', 'Energy', 'Strength', 'Dexterity', 'Agility', 'Endurance', 'Mind', 'Charm'].forEach(function (stat) {
        var name = 'get' + stat + 'GrowthRate', orig = A[name];
        if (!orig) return;
        A[name] = function () {
            var v = orig.apply(this, arguments);
            return isKarryn(this) && has(E.PR_GYM) ? v * 1.1 : v;
        };
    });
    var _element = A.karrynAccessoryElementRate;
    A.karrynAccessoryElementRate = function (elementId) {
        var v = _element.apply(this, arguments);
        return isKarryn(this) && elementId === ELEMENT_SIGHT_ID && has(E.PR_SHOWERS) ? v - 0.1 : v;
    };
    var _anger = Game_Enemy.prototype.anger;
    if (_anger) Game_Enemy.prototype.anger = function () {
        var v = _anger.apply(this, arguments);
        return has(E.PR_SOLITARY) ? Math.max(0, v - 1) : v;
    };
    var _newDayPoints = A.getNewDayEdictPoints;
    A.getNewDayEdictPoints = function () {
        _newDayPoints.apply(this, arguments);
        if (!isKarryn(this) || !has(E.PR_HOTLINE)) return;
        if ($gameSwitches.value(SWITCH_POST_CAPTAIN_INTERMISSION_ID)) return;
        if ((Prison.date || 0) % 3 === 0) this._storedEdictPoints += 1;
    };

    if (WET.Infirmary && WET.Infirmary.patientCount) {
        var INF = WET.Infirmary, _patients = INF.patientCount;
        INF.patientCount = function () {
            var n = _patients.apply(this, arguments);
            if (has(E.PR_GUARD_INF)) n += 1;
            return Math.min(INF.MAX_PATIENTS, n);
        };
    }
    if (WET.Stable && WET.Stable.careExpense) {
        var _care = WET.Stable.careExpense;
        WET.Stable.careExpense = function () {
            var v = _care.apply(this, arguments);
            return has(E.PR_STABLE_HANDS) ? Math.round(v * 0.7) : v;
        };
    }
    PR.shopDiscount = function () { return has(E.PR_SUPPLY) ? 0.85 : 1; };
})();
