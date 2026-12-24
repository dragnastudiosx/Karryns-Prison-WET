// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var Stable = WET.Stable = {};

    Stable.SAVE_VERSION = 2;

    Stable.newStall = function (index) {
        return { open: index === 1, token: null, today: { fed: false, cleaned: false, done: false } };
    };

    Stable.rollSize = function (species) {
        var w = CFG.SIZE_WEIGHTS[species];
        var total = w.reduce(function (a, b) { return a + b; }, 0);
        var r = Math.random() * total;
        for (var i = 0; i < w.length; i++) { if ((r -= w[i]) < 0) return i; }
        return w.length - 1;
    };

    Stable.rollVolume = function (species, balls) {
        var range = CFG.VOLUME_ML[species];
        var ml = range[0] + Math.random() * (range[1] - range[0]);
        return Math.round(ml * CFG.BALLS_VOLUME_MULT[balls]);
    };

    Stable.newToken = function (species) {
        var balls = Stable.rollSize(species);
        return {
            species: species,
            name: '',
            heat: 0, filth: 0, hunger: 0, sated: 0,
            craft: 0, craftPoints: 0, bond: 0,
            cock: Stable.rollSize(species), balls: balls, volume: Stable.rollVolume(species, balls),
            adopted: false, loose: false, hadOral: false
        };
    };

    function upgradeToken(token) {
        if (token && token.volume <= 2) token.volume = Stable.rollVolume(token.species, token.balls);
        if (token && token.breed === undefined && Stable.rollBreed) token.breed = Stable.rollBreed(token.species);
    }

    Stable.data = function () {
        var d = $gameSystem._wetStable;
        if (!d || d.version !== Stable.SAVE_VERSION) {
            d = $gameSystem._wetStable = { version: Stable.SAVE_VERSION, feed: 2, stalls: [null] };
            for (var i = 1; i <= CFG.STALLS; i++) d.stalls.push(Stable.newStall(i));
        }
        while (d.stalls.length <= CFG.STALLS) d.stalls.push(Stable.newStall(d.stalls.length));
        d.stalls.forEach(function (s) { if (s) upgradeToken(s.token); });
        return d;
    };

    Stable.feedCost = function (species) { return CFG.FEED_COST[species]; };
    Stable.choreFatigue = function (kind) { return CFG.FATIGUE[kind]; };
    Stable.tokenPrice = function (species) { return CFG.TOKEN_PRICE[species]; };

    Stable.stall = function (index) { return Stable.data().stalls[index] || null; };

    Stable.openStallCount = function () {
        return Stable.data().stalls.filter(function (s) { return s && s.open; }).length;
    };

    Stable.siloCapacity = function () {
        return Math.min(CFG.SILO_MAX, CFG.SILO_BASE + Math.floor(Stable.openStallCount() / 2));
    };

    Stable.stateLabel = function (token) {
        if (token.loose) return 'Loose';
        if (token.heat >= 3) return 'Breaking Out';
        if (token.heat === 2) return 'Restless';
        return 'Calm';
    };

    Stable.calmMissing = function (species) { return ''; };
    Stable.meetsCalmThreshold = function (species) { return !Stable.calmMissing(species); };

    Stable.adoptQuota = function () { return 0; };
    Stable.adoptedCount = function () {
        return Stable.data().stalls.filter(function (s) { return s && s.token && s.token.adopted; }).length;
    };
    Stable.calmBond = function () { return CFG.BOND.calm; };
    Stable.calmTraining = function () { return CFG.CALM_TRAINING; };
    Stable.trainPoints = function () { return CFG.TRAIN_POINTS + (WET.hasEdict && WET.EDICT && WET.hasEdict(WET.EDICT.TRAINER) ? 1 : 0); };

    Stable.gainBond = function (stall, amount) {
        var t = stall.token;
        if (!t || amount <= 0) return '';
        t.bond = Math.min(CFG.BOND_MAX, (t.bond || 0) + amount);
        if (t.adopted || t.bond < CFG.BOND_TO_ADOPT) return '';
        if (Stable.adoptedCount() < Stable.adoptQuota()) {
            t.adopted = true;
            t.calmDays = 0;
            return ' Adopted!';
        }
        t.bond = CFG.BOND_TO_ADOPT - 1;
        var quota = Stable.adoptQuota();
        return quota > 0
            ? ' (Adoption quota full: ' + Stable.adoptedCount() + '/' + quota + '. Bond stays at ' + t.bond + '.)'
            : ' (Bond stays at ' + t.bond + ' until the Stable Quota edict allows adoptions.)';
    };

    Stable.gainTraining = function (t, amount) {
        t.craft = Math.min(CFG.TRAINING_MAX, (t.craft || 0) + amount);
        if (t.craft >= CFG.TRAINING_MAX) t.craftPoints = 0;
    };

    function needToken(stall) {
        if (!stall.token) return 'The stall is empty.';
        if (stall.token.loose) return 'The creature is loose.';
        return null;
    }
    function needAdopted(stall) {
        return stall.token.adopted ? null : 'Adopted creatures only (Bond ' + CFG.BOND_TO_ADOPT + ').';
    }
    function first() {
        for (var i = 0; i < arguments.length; i++) if (arguments[i]) return arguments[i];
        return null;
    }

    Stable.ACTIONS = [
        {
            symbol: 'feed', name: 'Feed',
            help: function (s) { var n = s.token ? Stable.feedCost(s.token.species) : 1; return 'Uses ' + n + (n === 1 ? ' sack' : ' sacks') + '. Hunger to 0.'; },
            check: function (s) {
                return first(needToken(s),
                    s.today.fed ? 'Already fed today.' : null,
                    Stable.data().feed < Stable.feedCost(s.token.species) ? 'Not enough feed.' : null);
            },
            run: function (s) {
                var t = s.token;
                Stable.data().feed -= Stable.feedCost(t.species);
                t.hunger = 0;
                s.today.fed = true;
                return 'Fed. Hunger 0.';
            }
        },
        {
            symbol: 'clean', name: 'Clean',
            help: function () { return 'Costs ' + Stable.choreFatigue('clean') + ' Fatigue. Filth to 0, Bond +' + CFG.BOND.clean + '.'; },
            check: function (s) {
                return first(needToken(s),
                    s.today.cleaned ? 'Already cleaned today.' : null,
                    s.token.filth <= 0 ? 'The stall is already clean.' : null);
            },
            run: function (s) {
                s.token.filth = 0;
                s.today.cleaned = true;
                $gameActors.actor(ACTOR_KARRYN_ID).gainFatigue(Stable.choreFatigue('clean'));
                var extra = Stable.gainBond(s, CFG.BOND.clean);
                return 'Stall cleaned. Filth ' + s.token.filth + ', Bond ' + s.token.bond + '.' + extra;
            }
        },
        {
            symbol: 'pet', name: 'Pet',
            help: function () { return 'Once a day. Bond +' + CFG.BOND.pet + ' (not if Hunger or Filth is ' + CFG.MAX_STAT + ').'; },
            check: function (s) {
                return first(needToken(s), s.today.petted ? 'Already petted today.' : null);
            },
            run: function (s) {
                s.today.petted = true;
                var t = s.token;
                if (t.hunger >= CFG.MAX_STAT) return 'Petted, but it is too hungry to care. Bond ' + t.bond + '.';
                if (t.filth >= CFG.MAX_STAT) return 'Petted, but it is too filthy to care. Bond ' + t.bond + '.';
                var extra = Stable.gainBond(s, CFG.BOND.pet);
                return 'Petted. Bond ' + s.token.bond + '.' + extra;
            }
        },
        {
            symbol: 'close', name: 'Close Up',
            help: function () { return "Marks it Done: Heat won't rise at dawn."; },
            check: function (s) {
                var t = s.token;
                return first(needToken(s),
                    s.today.done ? 'Already Done today.' : null,
                    (t.heat > 1 || t.filth > 1 || t.hunger > 0) ? 'Needs Heat ≤ 1, Filth ≤ 1 and Hunger 0.' : null);
            },
            run: function (s) {
                s.today.done = true;
                return 'Stall closed up. Tended for today.';
            }
        },
        {
            symbol: 'calm', name: 'Calm',
            help: function () {
                return 'Heat 0, Sated ' + CFG.SATED_DAYS + ', Bond +' + Stable.calmBond() + ', Training +' + Stable.calmTraining() + '.';
            },
            check: function (s) {
                return first(needToken(s),
                    !Stable.meetsCalmThreshold(s.token.species)
                        ? "Karryn isn't ready for this yet (needs " + Stable.calmMissing(s.token.species) + ', she has ' + Karryn.slutLvl + ').' : null,
                    (s.token.heat < CFG.CALM_HEAT && s.token.bond < CFG.BOND_MAX) ? 'Needs Heat ' + CFG.CALM_HEAT + '+ or Bond ' + CFG.BOND_MAX + '.' : null);
            },
            run: function (s) {
                var t = s.token;
                t.heat = 0;
                t.sated = CFG.SATED_DAYS;
                t.calmDays = 0;
                s.today.calmed = true;
                $gameActors.actor(ACTOR_KARRYN_ID).gainFatigue(Stable.choreFatigue('oral'));
                Stable.gainTraining(t, Stable.calmTraining());
                var extra = Stable.gainBond(s, Stable.calmBond());
                return 'Calmed. Bond ' + t.bond + ', Training ' + t.craft + '.' + extra;
            }
        },
        {
            symbol: 'train', name: 'Train',
            help: function () {
                return 'Training practice: +' + Stable.trainPoints() + ' training points (' + CFG.FATIGUE.train + ' Fatigue). Once a day. A trained creature fights harder if it breaks out.';
            },
            check: function (s) {
                var t = s.token;
                return first(needToken(s),
                    s.today.trained ? 'Already trained today.' : null,
                    t.loose ? 'It is loose.' : null,
                    (t.craft || 0) >= CFG.TRAINING_MAX ? 'Fully trained.' : null,
                    t.hunger >= CFG.MAX_STAT ? 'Too hungry to train.' : null);
            },
            run: function (s) {
                var t = s.token;
                s.today.trained = true;
                $gameActors.actor(ACTOR_KARRYN_ID).gainFatigue(CFG.FATIGUE.train);
                var before = t.craft || 0;
                t.craftPoints = (t.craftPoints || 0) + Stable.trainPoints();
                var need = WET.DAWN.TRAINING_POINTS[before];
                if (need !== undefined && t.craftPoints >= need) { Stable.gainTraining(t, 1); t.craftPoints = 0; }
                var next = WET.DAWN.TRAINING_POINTS[t.craft || 0];
                return (t.craft > before ? 'Training up! ' : 'Trained. ') + 'Training ' + t.craft +
                    (t.craft < CFG.TRAINING_MAX && next ? ' (' + t.craftPoints + '/' + next + ')' : '') + '.';
            }
        },
        {
            symbol: 'provoke', name: 'Provoke',
            help: function () { return 'Flaunt yourself in front of it: Heat +' + CFG.PROVOKE_HEAT + '. Once a day.'; },
            check: function (s) {
                var t = s.token;
                return first(needToken(s),
                    s.today.provoked ? 'Already provoked today.' : null,
                    t.loose ? 'It is loose.' : null,
                    t.heat >= CFG.MAX_STAT ? 'It is already at max Heat.' : null);
            },
            run: function (s) {
                var t = s.token;
                s.today.provoked = true;
                t.heat = Math.min(CFG.MAX_STAT, (t.heat || 0) + CFG.PROVOKE_HEAT);
                t.sated = 0;
                if (SceneManager._scene && SceneManager._scene.showFlaunt) SceneManager._scene.showFlaunt();
                return 'It is worked up now. Heat ' + t.heat + '.';
            }
        },
        {
            symbol: 'name', name: 'Name',
            help: function () { return 'Name the creature. Only once.'; },
            check: function (s) {
                return first(needToken(s), needAdopted(s), s.token.name ? 'Already named.' : null);
            },
            run: function () { return ''; }
        },
        {
            symbol: 'sell', name: 'Sell',
            help: function () { return 'Sell the creature. The stall becomes empty.'; },
            check: function (s) { return first(needToken(s), needAdopted(s)); },
            run: function () { return 'Selling comes later.'; }
        },
        {
            symbol: 'buyFeed', name: 'Buy Feed',
            help: function () { return CFG.FEED_SACK_PRICE + 'G per sack. Silo: ' + Stable.data().feed + '/' + Stable.siloCapacity() + '.'; },
            check: function () {
                return first(
                    Stable.data().feed >= Stable.siloCapacity() ? 'The silo is full.' : null,
                    $gameParty.gold() < CFG.FEED_SACK_PRICE ? 'Not enough gold.' : null);
            },
            run: function () {
                $gameParty.loseGold(CFG.FEED_SACK_PRICE);
                Stable.data().feed += 1;
                return 'Bought 1 sack. Silo ' + Stable.data().feed + '/' + Stable.siloCapacity() + '.';
            }
        }
    ];

    Stable.ACTIONS.forEach(function (action) {
        if (action.symbol === 'buyFeed') return;
        var check = action.check;
        action.check = function (s) { return needToken(s) || check.call(this, s); };
    });

    Stable.action = function (symbol) {
        return Stable.ACTIONS.filter(function (a) { return a.symbol === symbol; })[0] || null;
    };
})();
