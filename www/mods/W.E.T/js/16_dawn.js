// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var Stable = WET.Stable;
    var E = WET.EDICT;
    var MAX = CFG.MAX_STAT;

    var DAWN = {
        GUARD_STALLS: 2,
        ESCAPE: {
            days: 4, base: 0.15, perDay: 0.1, hotTemper: 1.3, latches: 1.25, rutting: 1.15,
            max: 0.75, gateOpen: 0.08, strengthPerTraining: 0.1
        },
        HEAT3_MULT: { gates: 0.5, calmTemper: 0.7 },
        TRAINING_POINTS: [4, 5, 6, 7, 8],
        OVERTIME_FATIGUE: 10,
        HEAT_SURGE: { slutScale: 1 / 400, slutMax: 0.35, mist: 0.25, scent: 0.25, scentSlut: 2, hotTemper: 1.3, calmTemper: 0.7, max: 0.95 }
    };
    WET.DAWN = DAWN;

    var has = function (id) { return WET.hasEdict(id); };
    var clamp = function (v) { return Math.max(0, Math.min(MAX, v)); };

    function barnOpen() { return Stable.unlockedStalls() > 0; }

    WET.heatSurgeChance = function (t) {
        if (has(E.DOCILE)) return 0;
        var S = DAWN.HEAT_SURGE;
        var slut = Math.min(S.slutMax, Math.max(0, $gameActors.actor(ACTOR_KARRYN_ID).slutLvl) * S.slutScale);
        if (has(E.WARDEN_SCENT)) slut *= S.scentSlut;
        var chance = slut + (has(E.ESTRUS_MIST) ? S.mist : 0) + (has(E.WARDEN_SCENT) ? S.scent : 0);
        var temper = (Stable.breedOf(t) || {}).temper || 0;
        if (temper > 0) chance *= S.hotTemper;
        if (temper < 0) chance *= S.calmTemper;
        return Math.min(S.max, chance);
    };

    function breakoutChance(stall, t) {
        if (has(E.DOCILE)) return 0;
        if (has(E.OBEDIENCE) && t.craft >= 3) return 0;
        var temper = (Stable.breedOf(t) || {}).temper || 0;
        var X = DAWN.ESCAPE, chance = 0, days = t.heat3Days || 0;
        if (t.heat >= MAX && !stall.today.done && days >= X.days) {
            chance = X.base + (days - X.days) * X.perDay;
            if (has(E.LATCHES)) chance *= X.latches;
            if (has(E.RUTTING)) chance *= X.rutting;
            if (temper > 0) chance *= X.hotTemper;
            if (has(E.GATES)) chance *= DAWN.HEAT3_MULT.gates;
            if (temper < 0) chance *= DAWN.HEAT3_MULT.calmTemper;
            chance = Math.min(X.max, chance);
        }
        if (stall.gateOpen && t.heat >= MAX) chance += X.gateOpen;
        return Math.min(X.max, chance);
    }

    function guardCoverage(list) {
        if (!has(E.HANDS)) return;
        var d = Stable.data();
        var needy = list.filter(function (e) { return !e.t.loose && (!e.s.today.fed || !e.s.today.cleaned); });
        needy.sort(function (a, b) {
            return (a.t.adopted - b.t.adopted) || ((b.t.hunger + b.t.filth) - (a.t.hunger + a.t.filth));
        });
        needy.slice(0, DAWN.GUARD_STALLS).forEach(function (e) {
            var cost = Stable.feedCost(e.t.species);
            if (!e.s.today.fed && d.feed >= cost) { d.feed -= cost; e.s.today.fed = true; e.t.hunger = 0; }
            if (!e.s.today.cleaned) { e.s.today.cleaned = true; e.t.filth = 0; }
            e.s.today.byGuard = true;
        });
    }

    function autoCare(list) {
        var feeding = has(E.FEEDING), cleaning = has(E.STABLEMEN);
        if (!feeding && !cleaning) return;
        var d = Stable.data();
        list.forEach(function (e) {
            if (e.t.loose) return;
            if (feeding && !e.s.today.fed) {
                var cost = Stable.feedCost(e.t.species);
                while (d.feed < cost && $gameParty.gold() >= CFG.FEED_SACK_PRICE) {
                    $gameParty.loseGold(CFG.FEED_SACK_PRICE);
                    d.feed += 1;
                }
                if (d.feed >= cost) { d.feed -= cost; e.s.today.fed = true; e.t.hunger = 0; e.s.today.byGuard = true; }
            }
            if (cleaning && !e.s.today.cleaned) {
                e.s.today.cleaned = true;
                e.t.filth = 0;
                e.s.today.byGuard = true;
            }
        });
    }

    function starve(e, report) {
        var t = e.t, S = CFG.STARVE;
        if (t.hunger < MAX) { t.starving = 0; return; }
        t.starving = (t.starving || 0) + 1;
        if (!t.adopted) t.bond = Math.max(0, t.bond - S.bondLoss);
        t.craftPoints = 0;
        if (t.starving >= S.gone) {
            e.gone = true;
            report.starvedAway = (report.starvedAway || []).concat([{ stall: e.i, species: t.species }]);
        } else if (t.starving >= S.breakout && !t.loose) {
            t.loose = true;
            e.s.gateOpen = false;
            report.escaped.push(e.i);
            report.starvingBreakout = true;
        }
    }

    WET.stableDawn = function () {
        if (!barnOpen()) return null;
        var d = Stable.data();
        var day = Prison.date || 0;
        var report = { escaped: [], order: 0, feed: 0 };
        var list = [];
        for (var i = 1; i < d.stalls.length; i++) {
            var s = d.stalls[i];
            if (s && s.open && s.token) list.push({ i: i, s: s, t: s.token });
        }
        var looseBefore = list.filter(function (e) { return e.t.loose; }).length;

        guardCoverage(list);
        autoCare(list);

        list.forEach(function (e) {
            var s = e.s, t = e.t;
            var breed = Stable.breedOf(t) || {};
            if (t.loose) {
                t.hunger = clamp(t.hunger + 1);
                starve(e, report);
                return;
            }

            if (s.today.fed) {
                t.hunger = 0;
            } else if (!(t.species === 'pigman' && has(E.PIG_FARM) && day % 2 === 0)) {
                t.hunger = clamp(t.hunger + (has(E.RATIONING) ? 2 : 1));
            }

            if (!s.today.cleaned && !(has(E.BEDDING) && day % 2 === 0)) {
                var dirt = 1;
                if (has(E.STUD)) dirt += 1;
                if (has(E.PIG_FARM) && t.species !== 'pigman' && Math.random() < 0.5) dirt += 1;
                t.filth = clamp(t.filth + dirt);
            }

            if (s.today.done || t.sated > 0) {
                t.sated = Math.max(0, t.sated - 1);
            } else {
                var rise = (t.hunger >= 1 || t.filth >= 2) ? 1 : 0;
                if (breed.temper > 0 && Math.random() < 0.5) rise += 1;
                if (breed.temper < 0 && rise && Math.random() < 0.5) rise -= 1;
                if (has(E.RUTTING) && Math.random() < 0.5) rise += 1;
                if (has(E.APHRODISIAC)) rise += 1;
                if (has(E.HORMONE)) rise += 1;
                if (has(E.SEDATIVE) && s.today.fed && rise > 0) rise -= 1;
                t.heat = clamp(t.heat + rise);
                e.canSurge = true;
            }
            if (has(E.DOCILE)) t.heat = Math.min(t.heat, MAX - 1);
            t.heat3Days = t.heat >= MAX && !s.today.done ? (t.heat3Days || 0) + 1 : 0;

            if (Math.random() < breakoutChance(s, t)) {
                t.loose = true;
                t.heat3Days = 0;
                s.gateOpen = false;
                report.escaped.push(e.i);
            }

            starve(e, report);
            if (e.gone) return;

            if (!t.loose && s.today.done && t.hunger === 0 && t.filth <= 1 && t.craft < CFG.TRAINING_MAX) {
                t.craftPoints = (t.craftPoints || 0) + (has(E.TRAINER) ? 2 : 1);
                if (t.craftPoints >= DAWN.TRAINING_POINTS[t.craft]) { t.craft += 1; t.craftPoints = 0; }
            }

            if (t.adopted) {
                t.calmDays = (s.today.calmed || s.today.petted) ? 0 : (t.calmDays || 0) + 1;
                if (t.calmDays >= CFG.ADOPT_LOSS_DAYS || t.hunger >= MAX) {
                    t.adopted = false;
                    t.name = '';
                    t.calmDays = 0;
                    t.bond = Math.min(t.bond, CFG.ADOPT_LOSS_BOND);
                    report.lostAdoption = (report.lostAdoption || []).concat([e.i]);
                }
            }
        });

        list.forEach(function (e) {
            if (!e.gone) return;
            e.s.token = null;
            e.s.gateOpen = false;
            report.order -= CFG.STARVE.orderLoss;
        });
        list = list.filter(function (e) { return !e.gone; });

        if (looseBefore > 0) {
            list.forEach(function (e) { if (!e.t.loose && !e.s.today.done) e.t.heat = clamp(e.t.heat + 1); });
        }

        if (has(E.STRICT) && list.some(function (e) { return !e.t.loose && !e.s.today.done; })) {
            list.forEach(function (e) { if (!e.t.loose) e.t.heat = clamp(e.t.heat + 1); });
        }
        var surged = list.filter(function (e) {
            if (!e.canSurge || e.t.loose || e.t.heat >= MAX || Math.random() >= WET.heatSurgeChance(e.t)) return false;
            e.t.heat = MAX;
            return true;
        });
        if (surged.length) d.heatNotice = surged.length;
        if (has(E.DOCILE)) list.forEach(function (e) { e.t.heat = Math.min(e.t.heat, MAX - 1); });

        var occupied = list.length;
        var loose = list.filter(function (e) { return e.t.loose; }).length;
        report.order -= 2 * loose;
        report.order -= list.filter(function (e) { return e.t.filth >= MAX; }).length;
        var allTended = occupied > 0 && list.every(function (e) {
            return !e.t.loose && (e.s.today.done || e.s.today.byGuard) && e.t.heat < MAX;
        });
        if (allTended) report.order += occupied >= 6 ? 2 : 1;
        if (has(E.STRICT)) report.order += list.filter(function (e) { return e.s.today.done; }).length;
        if (has(E.CONTRACT) && occupied < 5) report.order -= 3;
        if (has(E.RIBBONS) && Stable.stars) {
            report.order += list.filter(function (e) { return !e.t.loose && Stable.stars(e.t) >= 5; }).length;
        }
        var preApplied = WET.OrderForecast && WET.OrderForecast.takeBarn ? WET.OrderForecast.takeBarn() : null;
        var orderDelta = report.order - (preApplied || 0);
        if (orderDelta) $gameParty.increaseOrder(orderDelta);

        var order = $gameParty.order;
        var feed = order >= 40 ? 1 : 0;
        if (order >= 80) feed += 1;
        if (has(E.FORAGE)) feed += 2;
        var before = d.feed;
        d.feed = Math.min(Stable.siloCapacity(), d.feed + feed);
        report.feed = d.feed - before;

        if (has(E.PATROLS) && day % 3 === 0 && Stable.rollOffer) {
            for (var k = 1; k < d.stalls.length; k++) {
                var empty = d.stalls[k];
                if (!empty || !empty.open || empty.token) continue;
                var offer = Stable.rollOffer();
                for (var tries = 0; tries < 20 && Stable.stars(offer.token) > 3; tries++) offer = Stable.rollOffer();
                offer.token.isNew = true;
                empty.token = offer.token;
                empty.today = { fed: false, cleaned: false, done: false };
                offer.token.arrivedDay = day;
                report.patrol = k;
                d.patrolNotice = k;
                break;
            }
            if (!report.patrol) {
                var caught = Stable.rollOffer();
                for (var tries2 = 0; tries2 < 20 && Stable.stars(caught.token) > 3; tries2++) caught = Stable.rollOffer();
                var gold = Math.round(Stable.sellPrice(caught.token) * 0.5);
                $gameParty.gainGold(gold);
                d.patrolSoldNotice = { species: caught.token.species, gold: gold };
            }
        }

        list.forEach(function (e) { e.s.today = { fed: false, cleaned: false, done: false }; });

        if (has(E.OVERTIME)) $gameActors.actor(ACTOR_KARRYN_ID).gainFatigue(DAWN.OVERTIME_FATIGUE);

        if (report.escaped.length) d.breakoutNotice = report.escaped.slice();
        if (report.lostAdoption) d.adoptionNotice = report.lostAdoption.slice();
        if (report.starvedAway) d.starvedNotice = report.starvedAway.slice();
        if (report.starvingBreakout) d.starvingBreakoutNotice = true;
        d.lastDawn = report;
        return report;
    };

    var _modAdvanceNextDay = Game_Actor.prototype.modding_advanceNextDay;
    Game_Actor.prototype.modding_advanceNextDay = function () {
        _modAdvanceNextDay.apply(this, arguments);
        if (this.actorId() === ACTOR_KARRYN_ID) {
            try { WET.stableDawn(); } catch (e) { console.error('[W.E.T] stable dawn', e); }
        }
    };

    var RECAPTURE_FATIGUE = 10;
    var TONE = { neutral: 6, good: 11, bad: 10, lewd: 27 };
    WET.dawnTone = function (text, tone) { return '\\C[' + (TONE[tone] || TONE.neutral) + ']' + text + '\\C[0]'; };
    WET.NOTICE_SPEAKER = '\\C[6]System Notification';
    WET.noticeSpeaker = function () {
        if (WET._noticeNamed) return;
        WET._noticeNamed = true;
        WET._noticePrevName = $gameTemp.tachieName;
        $gameTemp.tachieName = WET.NOTICE_SPEAKER;
    };
    function releaseSpeaker() {
        if (WET._noticeNamed && !$gameMessage.hasText()) {
            WET._noticeNamed = false;
            $gameTemp.tachieName = WET._noticePrevName || null;
            WET._noticePrevName = null;
        }
    }
    [Window_Message, window.Saba && Saba.Tachie && Saba.Tachie.Window_TachieMessage].forEach(function (Cls) {
        if (!Cls || !Cls.prototype.hasOwnProperty('terminateMessage')) return;
        var orig = Cls.prototype.terminateMessage;
        Cls.prototype.terminateMessage = function () {
            orig.apply(this, arguments);
            releaseSpeaker();
        };
    });
    WET.addNotice = function (text) {
        WET.noticeSpeaker();
        var m = /^(\\C\[\d+\])([\s\S]*?)(\\C\[0\])?$/.exec(String(text)), color = m ? m[1] : '', body = m ? m[2] : String(text);
        var probe = new Bitmap(1, 1);
        probe.fontSize = Window_Base.prototype.standardFontSize.call({});
        var maxW = Math.min(1080, Graphics.boxWidth - 360), rows = [], row = '';
        body.split(' ').forEach(function (w) {
            var test = row ? row + ' ' + w : w;
            if (row && probe.measureTextWidth(test) > maxW) { rows.push(row); row = w; } else row = test;
        });
        if (row) rows.push(row);
        rows.forEach(function (r) { $gameMessage.add(color ? color + r + '\\C[0]' : r); });
    };
    function note(text, tone) { WET.addNotice(WET.dawnTone(text, tone)); }

    WET.recaptureCreature = function (interpreter, index) {
        var stall = Stable.stall(index);
        var t = stall && stall.token;
        if (!t || !t.loose) return;
        t.loose = false;
        t.heat = MAX - 1;
        $gameActors.actor(ACTOR_KARRYN_ID).gainFatigue(RECAPTURE_FATIGUE);
        note('Karryn wrestles the ' + WET.SPECIES_NAME[t.species].toLowerCase() + ' back into stall ' + index + '.', 'neutral');
        interpreter.setWaitMode('message');
        WET.syncStallEvents();
    };

    var _eventList = Game_Event.prototype.list;
    Game_Event.prototype.list = function () {
        var list = _eventList.call(this);
        var info = this.wetStallRole && this.wetStallRole();
        if (info && info.role === 'creature' && (!list || list.length <= 1)) {
            var stall = Stable.stall(info.stall);
            if (stall && stall.token && stall.token.loose) {
                return [{ code: 356, indent: 0, parameters: ['WET_Recapture ' + info.stall] }, { code: 0, indent: 0, parameters: [] }];
            }
        }
        return list;
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'WET_Recapture') WET.recaptureCreature(this, Number(args[0]) || 1);
    };

    var _sceneMapStart = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _sceneMapStart.call(this);
        var d = $gameSystem && $gameSystem._wetStable;
        if (!d || (!d.breakoutNotice && !d.heatNotice && !d.patrolNotice && !d.adoptionNotice && !d.starvedNotice && !d.patrolSoldNotice)
            || !$dataMap || !$dataMap.events) return;
        var hasStalls = $gameMap.events().some(function (ev) { return ev.wetStallRole && ev.wetStallRole(); });
        if (!hasStalls) return;
        if (d.patrolNotice) {
            var p = Stable.stall(d.patrolNotice);
            if (p && p.token) note('A guard patrol dragged in a wild ' + WET.SPECIES_NAME[p.token.species].toLowerCase() + ' and left it in stall ' + d.patrolNotice + '.', 'good');
            d.patrolNotice = null;
        }
        if (d.patrolSoldNotice) {
            var sold = d.patrolSoldNotice;
            d.patrolSoldNotice = null;
            note('The guard patrol caught a wild ' + WET.SPECIES_NAME[sold.species].toLowerCase()
                + ', but the barn was full. They sold it and handed Karryn ' + sold.gold + 'G.', 'good');
        }
        if (d.starvedNotice) {
            var gone = d.starvedNotice;
            d.starvedNotice = null;
            gone.forEach(function (g) {
                note('The starving ' + WET.SPECIES_NAME[g.species].toLowerCase() + ' from stall ' + g.stall
                    + " ran off into the woods. It won't be coming back.", 'bad');
            });
        }
        if (d.adoptionNotice) {
            var lost = d.adoptionNotice;
            d.adoptionNotice = null;
            note(lost.length === 1 ? 'The creature in stall ' + lost[0] + ' no longer feels like yours. It was neglected too long.'
                                               : 'The creatures in stalls ' + lost.join(', ') + ' no longer feel like yours. They were neglected too long.', 'bad');
        }
        if (d.heatNotice) {
            var inHeat = d.heatNotice;
            d.heatNotice = null;
            note(inHeat === 1 ? 'One of the creatures woke up in full heat. Calm it today or it will break out tonight.'
                                          : inHeat + ' creatures woke up in full heat. Calm them today or they will break out tonight.', 'lewd');
        }
        if (!d.breakoutNotice) return;
        var n = d.breakoutNotice.length;
        d.breakoutNotice = null;
        note(n === 1 ? 'One of the creatures broke out of its stall during the night!'
                                 : n + ' creatures broke out of their stalls during the night!', 'bad');
        if (d.starvingBreakoutNotice) note('Some of them were starving and went looking for food.', 'bad');
        d.starvingBreakoutNotice = null;
    };
})();
