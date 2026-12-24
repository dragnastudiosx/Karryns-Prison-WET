// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var N = WET.Nature = {};
    var CFG = N.CFG = {
        crack: {
            orgasm: 1.5, defeat: 4, pussy: 0.75, anal: 0.75, blowjob: 0.5, handjob: 0.25, tittyfuck: 0.4, kiss: 0.2,
            spanked: 0.2, creampie: 1, bukkake: 0.5, swallow: 0.75, seen: 0.15, stallSpank: 0.15, passive: 0.5, nightTurn: 0.01
        },
        recoverPerDay: 3,
        proudShift: 120,
        nymphoShift: 40,
        desire: { proud: 0.75, nympho: 1.25, broken: 1.15 },
        nightReq: { proud: 1.4, nympho: 0.8 },
        nymphoFatigue: 1,
        recordMult: 3,
        nymphoOrderPerDay: -1,
        nymphoSlutLvl: 200,
        release: [1, 1, 2, 3],
        milestones: [25, 50, 75],
        nightLineTurns: 45,
        BROKEN_PASSIVE: 5310,
        TEMPLATE_PASSIVE: 805
    };

    var lines = null;
    N.lines = function () {
        if (!lines) {
            try { lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'nature_lines.json'), 'utf8')); }
            catch (e) { console.error('[W.E.T] nature_lines.json', e); lines = {}; }
        }
        return lines;
    };

    function karryn() { return $gameActors && $gameActors.actor(ACTOR_KARRYN_ID); }
    function isKarryn(a) { return !!a && a.isActor && a.isActor() && a.actorId() === ACTOR_KARRYN_ID; }
    function blocked() { return (WET.Virtual && WET.Virtual.active) || !karryn(); }

    N.data = function () {
        if (!$gameSystem) return null;
        var d = $gameSystem._wetNature;
        if (!d) d = $gameSystem._wetNature = { mode: 'normal', crack: 0, broken: false, chosen: false, shown: [], queue: [] };
        return d;
    };
    N.mode = function () { var d = N.data(); return d ? d.mode : 'normal'; };
    N.isChosen = function () { var d = N.data(); return !!d && d.chosen; };
    N.isProud = function () { var d = N.data(); return !!d && d.mode === 'proud' && !d.broken; };
    N.isNympho = function () { return N.mode() === 'nympho'; };
    N.isBroken = function () { var d = N.data(); return !!d && d.mode === 'proud' && d.broken; };
    N.crackRatio = function () { var d = N.data(); return d ? Math.min(1, d.crack / 100) : 0; };

    N.choose = function (mode) {
        var d = N.data();
        d.mode = mode;
        d.chosen = true;
        d.crack = 0;
        d.broken = false;
        d.shown = [];
        d.queue = [];
        var a = karryn();
        if (a) { a._baseParamCache = []; if (a.setCacheChanged) a.setCacheChanged(); }
        N.applySlutBonus();
    };

    N.applySlutBonus = function () {
        var d = N.data(), a = karryn();
        if (!d || !a || !d.chosen) return;
        var want = d.mode === 'nympho' ? CFG.nymphoSlutLvl : 0, have = d.slutBonus || 0;
        if (want === have) return;
        d.slutBonus = want;
        a.setSlutLvl(a.slutLvl + want - have);
    };

    var _recalcSlut = Game_Actor.prototype.recalculateSlutLvl;
    Game_Actor.prototype.recalculateSlutLvl = function () {
        _recalcSlut.apply(this, arguments);
        var d = N.data();
        if (isKarryn(this) && d && d.slutBonus) this.setSlutLvl(this.slutLvl + d.slutBonus);
    };

    var _afterLoadSlut = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function () {
        _afterLoadSlut.apply(this, arguments);
        var d = this._wetNature;
        if (d && d.chosen) N.applySlutBonus();
    };

    N.resetRun = function () {
        if (!$gameSystem) return;
        var d = $gameSystem._wetNature, a = karryn();
        if (a && d) {
            if (d.slutBonus) { a.setSlutLvl(Math.max(0, a.slutLvl - d.slutBonus)); d.slutBonus = 0; }
            if (a.hasPassive(CFG.BROKEN_PASSIVE)) a.forgetPassive(CFG.BROKEN_PASSIVE);
            a._wetHeldNow = [];
            a._baseParamCache = [];
            if (a.setCacheChanged) a.setCacheChanged();
        }
        $gameSystem._wetNature = null;
        N.data();
    };
    var _playthrough = Game_Party.prototype.increaseTotalPlaythroughCount;
    Game_Party.prototype.increaseTotalPlaythroughCount = function () {
        var r = _playthrough.apply(this, arguments);
        try { N.resetRun(); } catch (e) { console.error('[W.E.T] nature new run', e); }
        return r;
    };

    N.crack = function (amount) {
        if (!N.isProud() || blocked() || !(amount > 0)) return;
        var d = N.data(), before = d.crack;
        d.crack = Math.min(100, d.crack + amount);
        CFG.milestones.forEach(function (m) {
            if (before < m && d.crack >= m && d.shown.indexOf(m) < 0) {
                d.shown.push(m);
                N.queueLine('milestone_' + m);
            }
        });
        if (d.crack >= 100) N.shatter();
    };

    var _learnNewPassive = Game_Actor.prototype.learnNewPassive;

    N.shatter = function () {
        var d = N.data();
        if (!d || d.broken) return;
        d.broken = true;
        d.crack = 100;
        var a = karryn();
        var held = d.queue.slice();
        d.queue = [];
        held.forEach(function (id) { if (!a.hasPassive(id)) _learnNewPassive.call(a, id); });
        if ($dataSkills[CFG.BROKEN_PASSIVE] && !a.hasPassive(CFG.BROKEN_PASSIVE)) _learnNewPassive.call(a, CFG.BROKEN_PASSIVE);
        a._baseParamCache = [];
        if (a.setCacheChanged) a.setCacheChanged();
        N.say(N.lines().broken || [], { flash: [255, 120, 210, 220], se: 'Flash1' });
    };

    Game_Actor.prototype.learnNewPassive = function (skillId) {
        if (isKarryn(this) && N.isProud() && !blocked() && skillId !== CFG.BROKEN_PASSIVE && !this.hasPassive(skillId)) {
            var d = N.data();
            if (d.queue.indexOf(skillId) < 0) d.queue.push(skillId);
            if (!this._wetHeldNow) this._wetHeldNow = [];
            if (this._wetHeldNow.indexOf(skillId) < 0) this._wetHeldNow.push(skillId);
            return;
        }
        return _learnNewPassive.apply(this, arguments);
    };

    var _clearParamExp = Game_Actor.prototype.clearParamExp;
    Game_Actor.prototype.clearParamExp = function () {
        if (isKarryn(this)) this._wetHeldNow = [];
        return _clearParamExp.apply(this, arguments);
    };
    function heldNow() { var a = karryn(); return a && a._wetHeldNow ? a._wetHeldNow : []; }
    var _unlockedNewPassives = Game_Party.prototype.unlockedNewPassives;
    Game_Party.prototype.unlockedNewPassives = function () {
        return _unlockedNewPassives.apply(this, arguments) || heldNow().length > 0;
    };
    if (window.Window_VictoryPassives) {
        var _drawNewPassives = Window_VictoryPassives.prototype.drawActorNewPassives;
        Window_VictoryPassives.prototype.drawActorNewPassives = function (actor, index) {
            _drawNewPassives.apply(this, arguments);
            var held = isKarryn(actor) ? heldNow() : [];
            if (!held.length) return;
            var x = this._scrollX + this.standardPadding() * 2 + Window_Base._faceWidth;
            var w = this.width - x * 2, max = typeof RESULTS_PASSIVES_MAX_LINES === 'number' ? RESULTS_PASSIVES_MAX_LINES : 19;
            var row = actor._newPassivesUnlocked ? actor._newPassivesUnlocked.length : 0;
            if (row) row++;
            var self = this, line = function (r) { return -self._scrollY + self.lineHeight() * r; };
            if (row >= max) return;
            this.changeTextColor(this.textColor(27));
            this.drawText('Held back by her pride (' + held.length + '):', x, line(row++), w, 'left');
            for (var i = 0; i < held.length && row < max; i++, row++) {
                var name = TextManager.convertExtraEscapeCharacters(TextManager.convertEscapeCharacters(TextManager.skillName(held[i])));
                this.changeTextColor(this.textColor(8));
                this.drawText(name, x + 24, line(row), w - 24, 'left');
            }
            this.changeTextColor(this.normalColor());
        };
    }

    N.heldPassives = function () { var d = N.data(); return d ? d.queue.length : 0; };

    N.dawn = function (a) {
        var d = N.data();
        if (!d) return;
        var natureApplied = WET.OrderForecast && WET.OrderForecast.takeNature ? WET.OrderForecast.takeNature() : null;
        if (d.mode === 'nympho' && CFG.nymphoOrderPerDay && $gameParty.increaseOrder && natureApplied === null) $gameParty.increaseOrder(CFG.nymphoOrderPerDay);
        if (d.mode !== 'proud' || d.broken) return;
        var count = CFG.release[Math.min(3, Math.floor(d.crack / 25))];
        for (var released = 0; d.queue.length && released < count && !d.broken;) {
            var id = d.queue.shift();
            if (a.hasPassive(id)) continue;
            _learnNewPassive.call(a, id);
            released++;
            N.crack(CFG.crack.passive);
        }
        if (d.broken) return;
        var floor = d.shown.reduce(function (m, v) { return Math.max(m, v); }, 0);
        var before = d.crack;
        d.crack = Math.max(floor, d.crack - CFG.recoverPerDay);
        if (before - d.crack >= CFG.recoverPerDay && Math.random() < 0.25) N.queueLine('recover');
    };

    var _advance = Game_Actor.prototype.modding_advanceNextDay;
    Game_Actor.prototype.modding_advanceNextDay = function () {
        var r = _advance ? _advance.apply(this, arguments) : undefined;
        if (isKarryn(this)) { try { N.dawn(this); } catch (e) { console.error('[W.E.T] nature dawn', e); } }
        return r;
    };

    function desireFactor(a) {
        if (!isKarryn(a)) return 1;
        var d = N.data();
        if (!d) return 1;
        if (d.mode === 'nympho') return CFG.desire.nympho;
        if (d.mode === 'proud') return d.broken ? CFG.desire.broken : CFG.desire.proud + (1 - CFG.desire.proud) * N.crackRatio();
        return 1;
    }
    ['Mouth', 'Boobs', 'Pussy', 'Butt', 'Cock'].forEach(function (part) {
        var name = 'gain' + part + 'DesirePassiveMultipler', orig = Game_Actor.prototype[name];
        if (!orig) return;
        Game_Actor.prototype[name] = function () { return orig.apply(this, arguments) * desireFactor(this); };
    });

    N.reactionShift = function (a) {
        if (!isKarryn(a)) return 0;
        if (N.forceShift !== undefined) return N.forceShift;
        var d = N.data();
        if (!d) return 0;
        if (d.mode === 'nympho') return CFG.nymphoShift;
        if (d.mode === 'proud' && !d.broken) return -CFG.proudShift * (1 - N.crackRatio());
        return 0;
    };
    var _slutScore = Game_Actor.prototype.reactionScore_slutLevel;
    Game_Actor.prototype.reactionScore_slutLevel = function (multipler) {
        var shift = N.reactionShift(this);
        if (!shift) return _slutScore.apply(this, arguments);
        if (multipler === 0) return 0;
        if (!multipler) multipler = 0.3;
        return Math.max(0, this.slutLvl + shift) * multipler;
    };

    var _nightReq = Game_Actor.prototype.getNightModeScoreRequirement;
    Game_Actor.prototype.getNightModeScoreRequirement = function () {
        var v = _nightReq.apply(this, arguments);
        if (typeof v !== 'number') return v;
        if (N.isProud()) return v * (CFG.nightReq.proud - (CFG.nightReq.proud - 1) * N.crackRatio());
        if (N.isNympho()) return v * CFG.nightReq.nympho;
        return v;
    };

    var _nightTurn = Game_Actor.prototype.nightModeTurnEndOnMap;
    Game_Actor.prototype.nightModeTurnEndOnMap = function () {
        var r = _nightTurn.apply(this, arguments);
        if (isKarryn(this) && N.isProud() && $gameParty.isNightMode()) {
            N.crack(CFG.crack.nightTurn);
            this._wetNightTurns = (this._wetNightTurns || 0) + 1;
            if (this._wetNightTurns >= CFG.nightLineTurns) {
                this._wetNightTurns = 0;
                N.queueLine('night_proud', 0.6);
            }
        }
        return r;
    };

    var _gainFatigue = Game_Actor.prototype.gainFatigue;
    Game_Actor.prototype.gainFatigue = function (value) {
        if (isKarryn(this) && N.isNympho() && value > 0) {
            arguments[0] = Math.round(value * CFG.nymphoFatigue);
        }
        return _gainFatigue.apply(this, arguments);
    };

    var RECORDS = {
        addToActorOrgasmRecord: 'orgasm', addToActorPussyFuckedRecord: 'pussy', addToActorAnalFuckedRecord: 'anal',
        addToActorBlowjobRecord: 'blowjob', addToActorHandjobRecord: 'handjob', addToActorTittyFuckRecord: 'tittyfuck',
        addToActorKissedRecord: 'kiss', addToActorButtSpankedRecord: 'spanked', addToActorPussyCreampieRecord: 'creampie',
        addToActorAnalCreampieRecord: 'creampie', addToActorBukkakeTotalRecord: 'bukkake', addToActorSwallowRecord: 'swallow',
        addToActorSeenRecord: 'seen'
    };
    Object.keys(RECORDS).forEach(function (fn) {
        var orig = Game_Actor.prototype[fn];
        if (!orig) return;
        Game_Actor.prototype[fn] = function () {
            var r = orig.apply(this, arguments);
            if (isKarryn(this)) {
                N.crack(CFG.crack[RECORDS[fn]]);
                if (fn === 'addToActorSeenRecord' && N.isProud() && $gameParty.isNightMode()) N.queueLine('night_seen', 0.35);
            }
            return r;
        };
    });
    N.recordMultiplier = function (a) {
        if (!isKarryn(a) || blocked()) return 1;
        return N.isNympho() || N.isBroken() ? CFG.recordMult : 1;
    };
    var recordDepth = 0;
    Object.keys(Game_Actor.prototype).filter(function (fn) { return /^addToActor\w*Record$/.test(fn); }).forEach(function (fn) {
        var orig = Game_Actor.prototype[fn];
        if (typeof orig !== 'function') return;
        Game_Actor.prototype[fn] = function () {
            var mult = recordDepth === 0 ? N.recordMultiplier(this) : 1;
            if (mult <= 1) {
                recordDepth++;
                try { return orig.apply(this, arguments); } finally { recordDepth--; }
            }
            var self = this, before = {};
            Object.keys(this).forEach(function (k) { if (k.indexOf('_record') === 0 && typeof self[k] === 'number') before[k] = self[k]; });
            recordDepth++;
            var r;
            try { r = orig.apply(this, arguments); } finally { recordDepth--; }
            Object.keys(before).forEach(function (k) {
                var delta = self[k] - before[k];
                if (delta > 0) self[k] += delta * (mult - 1);
            });
            return r;
        };
    });

    var _defeated = Game_Party.prototype.addRecordDefeated;
    Game_Party.prototype.addRecordDefeated = function () {
        var r = _defeated.apply(this, arguments);
        N.crack(CFG.crack.defeat);
        return r;
    };

    N.pending = [];
    N.queueLine = function (key, chance) {
        if (chance !== undefined && Math.random() > chance) return;
        var pool = N.lines()[key];
        if (!pool || !pool.length) return;
        if (N.pending.some(function (p) { return p.key === key; })) return;
        N.say(pool[Math.randomInt(pool.length)], { key: key });
    };
    N.say = function (rows, opt) {
        if (!rows || !rows.length) return;
        opt = opt || {};
        N.pending.push({ rows: rows, opt: opt, key: opt.key });
    };

    function chatList(rows) {
        var list = [
            { code: 117, indent: 0, parameters: [9] },
            { code: 356, indent: 0, parameters: ['Tachie showName \\C[5]\\N[1]'] }
        ];
        for (var i = 0; i < rows.length; i += 2) {
            list.push({ code: 101, indent: 0, parameters: ['', 0, 0, 2] });
            rows.slice(i, i + 2).forEach(function (row) { list.push({ code: 401, indent: 0, parameters: [row] }); });
        }
        list.push({ code: 117, indent: 0, parameters: [8] });
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    }

    var _mapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _mapUpdate.apply(this, arguments);
        if (!N.pending.length || !this.isActive() || SceneManager.isSceneChanging()) return;
        if ($gameMap.isEventRunning() || $gameMessage.isBusy() || $gamePlayer.isTransferring()) return;
        var item = N.pending.shift();
        if (item.opt.flash) $gameScreen.startFlash(item.opt.flash, 90);
        if (item.opt.se) AudioManager.playSe({ name: item.opt.se, volume: 80, pitch: 100, pan: 0 });
        $gameMap._interpreter.setup(chatList(item.rows), 0);
    };

    N.spankLine = function (tier) {
        var all = N.lines().spank || {}, mode = N.isBroken() ? 'nympho' : N.mode();
        var byMode = all[mode] || all.normal || {};
        for (var l = tier; l >= 0; l--) {
            var pool = byMode[l];
            if (pool && pool.length) return pool[Math.randomInt(pool.length)];
        }
        return null;
    };
    N.markLine = function () {
        var pool = (N.lines().spank_mark || {})[N.isBroken() ? 'nympho' : N.mode()];
        return pool && pool.length ? pool[Math.randomInt(pool.length)] : null;
    };

    function injectPassive() {
        var t = $dataSkills[CFG.TEMPLATE_PASSIVE];
        if (!t) return;
        var s = JSON.parse(JSON.stringify(t));
        s.id = CFG.BROKEN_PASSIVE;
        s.name = 'Broken Pride';
        s.description = 'I fought it every single day. I lost.';
        s.note = ['<REM NAME ALL>', 'Broken Pride', '</REM NAME ALL>', '<REM DESC ALL>',
            "I fought it every single day. I lost. And somehow... I don't mind anymore.♥",
            '\\C[27]Karryn\'s Pride has shattered: she no longer resists.',
            '\\C[27]Desire grows faster than before.',
            '</REM DESC ALL>', '<Passive Color: 30>', '<Passive Category: 27,37>'].join('\n');
        DataManager.extractMetadata(s);
        $dataSkills[s.id] = s;
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSkills')) injectPassive();
    };
})();
