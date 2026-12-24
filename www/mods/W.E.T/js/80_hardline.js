// by DragnaStudios
(function () {
    var E = WET.EDICT;
    var good = WET.edictText.good, bad = WET.edictText.bad;
    var RED = '\\WC[#ff2a2a]';

    Object.assign(E, {
        H_OPEN_BODY: 5750, H_BODY_TAX: 5751, H_WALL_DUTY: 5752, H_LUST_DEBT: 5753,
        H_HUNGER: 5754, H_CHAINED: 5755, H_PRIDE: 5756, H_OATH: 5757
    });
    WET.EDICT_TREE_HARDLINE = 508;
    var ROOTS = [E.H_OPEN_BODY, E.H_WALL_DUTY, E.H_HUNGER, E.H_PRIDE, E.H_OATH];
    var IDS = [];
    Object.keys(E).forEach(function (k) { if (/^H_/.test(k)) IDS.push(E[k]); });

    function ic(key) { return WET.ICON && WET.ICON[key] !== undefined ? WET.ICON[key] : 154; }
    var I = {};
    Object.keys(E).forEach(function (k) { if (/^H_/.test(k)) I[k] = ic(k); });

    var DEFS = [
        { id: E.H_OPEN_BODY, name: 'Open Body Policy', icon: I.H_OPEN_BODY, sp: 1, gold: 300, next: [E.H_BODY_TAX],
          flavor: ["Nami's idea: cut the tailor from the budget. Torn uniforms stay torn.",
                   'Whatever the inmates rip off the Chief Warden, she wears the next morning.'],
          eff: [bad(I.H_OPEN_BODY, 'Clothing is not restored overnight')],
          tags: '<Edict Expense: -80>\n<Edict Order Per Day: 1>\n<Edict Corruption: 2>' },
        { id: E.H_BODY_TAX, name: 'Body Tax', icon: I.H_BODY_TAX, sp: 1, gold: 600, req: [E.H_OPEN_BODY], col: E.H_OPEN_BODY,
          flavor: ["Nami's idea: every inmate who finishes on the Warden pays a fee.",
                   'She keeps a tally sheet. The inmates call it the tip jar.'],
          eff: [good(I.H_BODY_TAX, '+12 Gold per ejaculation received')],
          tags: '<Edict Expense: 300>\n<Edict Corruption: 2>' },

        { id: E.H_WALL_DUTY, name: 'Wall Duty', icon: I.H_WALL_DUTY, sp: 1, gold: 500, next: [E.H_LUST_DEBT],
          flavor: ["Nami's idea: if the Warden keeps crawling into that hole, make it official.",
                   "No Man's Hollow pays a fee for every man who lines up behind the wall."],
          eff: [good(I.H_WALL_DUTY, 'Stuck in the Wall: no daily limit'), good(I.H_WALL_DUTY, '+40 Gold per man')],
          tags: '<Edict Order Per Day: 1>\n<Edict Corruption: 3>' },
        { id: E.H_LUST_DEBT, name: 'Lust Debt', icon: I.H_LUST_DEBT, sp: 1, gold: 0, req: [E.H_WALL_DUTY], col: E.H_WALL_DUTY, after: E.H_BODY_TAX,
          flavor: ["Nami's idea: the Crown sends money, but every orgasm of the Warden goes on a ledger.",
                   'Every seventh day the debt is due. What gold cannot pay, the wall collects.'],
          eff: [good(I.H_LUST_DEBT, 'Daily income'), bad(I.H_LUST_DEBT, '25 Gold of debt per orgasm')],
          tags: '<Edict Income: 250>' },

        { id: E.H_HUNGER, name: 'Hunger Rations', icon: I.H_HUNGER, sp: 1, gold: 0, next: [E.H_CHAINED],
          flavor: ["Karryn's idea: half portions for every inmate. Hungry men are weak men.",
                   'Weak, yes. Also angry, and they all know whose order it was.'],
          eff: [bad(I.H_HUNGER, 'Enemy Anger +1')],
          tags: '<Edict Expense: -200>\n<Edict Order Per Day: -1>' },
        { id: E.H_CHAINED, name: 'Chained Warden', icon: I.H_CHAINED, sp: 1, gold: 400, req: [E.H_HUNGER], col: E.H_HUNGER, after: E.H_LUST_DEBT,
          flavor: ["Nami's idea: the Warden patrols with iron cuffs on her wrists. A show of trust.",
                   'The inmates calm down at the sight of it. Her punches lose most of their weight.'],
          eff: [good(I.H_CHAINED, 'Enemy Anger -1'), bad(I.H_CHAINED, 'Attack -40%')],
          tags: '<Edict Order Per Day: 3>\n<Edict Corruption: 2>' },

        { id: E.H_PRIDE, name: 'Pride Wager', icon: I.H_PRIDE, sp: 1, gold: 1000,
          flavor: ["Karryn's idea: she bets her pride that no inmate will ever break her.",
                   'While she wins, she fights like a queen. If she breaks, the wager is lost.'],
          eff: [good(I.H_PRIDE, 'Attack & Defense +25%'), bad(I.H_PRIDE, 'Pride cracks twice as fast'),
                bad(I.H_PRIDE, 'Broken: Attack & Defense -15%'), bad(I.H_PRIDE, 'Requires Proud Karryn')] },
        { id: E.H_OATH, name: 'Broken Oath', icon: I.H_OATH, sp: 2, gold: 0,
          flavor: ["Karryn's idea: tear up the oath she swore to the Crown. No more pretending.",
                   'Proud becomes Normal. Normal becomes Nympho. There is no going back.'],
          eff: [bad(I.H_OATH, 'Karryn falls one Nature step'), bad(I.H_OATH, 'Locked for Nympho Karryn')],
          tags: '<Edict Corruption: 5>' }
    ];
    DEFS.forEach(function (d) { if (d.col) d.roots = ROOTS; });
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);

    var H = WET.Hardline = { IDS: IDS, TREE: WET.EDICT_TREE_HARDLINE };
    H.data = function () {
        if (!$gameSystem) return {};
        if (!$gameSystem._wetHardline) $gameSystem._wetHardline = { debt: 0, collect: 0 };
        return $gameSystem._wetHardline;
    };
    H.enabled = function () { return !!(WET.bonusUnlocked && WET.bonusUnlocked()); };
    H.has = function (key) {
        if (!E[key] || !window.$gameActors || !$gameActors._data) return false;
        var a = $gameActors._data[ACTOR_KARRYN_ID];
        if (!a || !a._stsLearnSkills || !a._stsLearnSkills[E[key]]) return false;
        return H.enabled();
    };
    WET.EDICT_EXTRA_TREES.push({ id: H.TREE, name: 'Hardline Decrees', roots: ROOTS,
                                 show: function () { return H.enabled(); } });

    function karryn() { return $gameActors && $gameActors.actor(ACTOR_KARRYN_ID); }
    function isKarryn(a) { return a && a.actorId && a.actorId() === ACTOR_KARRYN_ID; }
    function gallery() { var SW = WET.StuckWall; return !!(SW && SW.run && SW.run.gallery); }
    var N = WET.Nature;
    var A = Game_Actor.prototype;

    var NAME_KEYS = ['name', 'remNameDefault', 'remNameEN', 'remNameJP', 'remNameSCH', 'remNameTCH', 'remNameKR', 'remNameRU', 'remNameSP'];
    function redSkill(skill) {
        if (!skill || IDS.indexOf(skill.id) < 0) return skill;
        var s = Object.create(skill);
        NAME_KEYS.forEach(function (k) { if (typeof skill[k] === 'string') s[k] = RED + skill[k] + '\\WC[0]'; });
        return s;
    }
    ['drawStsDescTitle', 'drawStsDescTitleCenter'].forEach(function (fn) {
        var orig = Window_Base.prototype[fn];
        if (!orig) return;
        Window_Base.prototype[fn] = function (format, x, y, width, skill) {
            return orig.call(this, format, x, y, width, redSkill(skill));
        };
    });
    var _treeName = Window_TreeType.prototype.drawItemName;
    Window_TreeType.prototype.drawItemName = function (item, x, y, width) {
        if (!item || item.id !== H.TREE) return _treeName.apply(this, arguments);
        var win = this, reset = this.resetTextColor;
        this.resetTextColor = function () { win.changeTextColor('#ff3b30'); };
        try { return _treeName.apply(this, arguments); }
        finally { this.resetTextColor = reset; }
    };

    var _reqParam = A.isReqParamOk;
    A.isReqParamOk = function (skillId) {
        if (isKarryn(this) && N) {
            if (skillId === E.H_PRIDE && !N.isProud()) return false;
            if (skillId === E.H_OATH && N.isNympho()) return false;
        }
        return _reqParam.apply(this, arguments);
    };
    var _learn = A.stsLearnSkill;
    A.stsLearnSkill = function (skillId) {
        var r = _learn.apply(this, arguments);
        if (isKarryn(this) && skillId === E.H_OATH && N) {
            N.choose(N.isNympho() ? 'nympho' : N.mode() === 'normal' ? 'nympho' : 'normal');
        }
        return r;
    };

    var _paramRate = A.edictsParamRate;
    A.edictsParamRate = function (paramId) {
        var v = _paramRate.apply(this, arguments);
        if ((paramId !== 2 && paramId !== 3) || !isKarryn(this)) return v;
        if (paramId === 2 && H.has('H_CHAINED')) v *= 0.6;
        if ((paramId === 2 || paramId === 3) && H.has('H_PRIDE') && N) {
            if (N.isProud()) v *= 1.25;
            else if (N.isBroken()) v *= 0.85;
        }
        return v;
    };
    if (N && N.crack) {
        var _crack = N.crack;
        N.crack = function (amount) {
            return _crack.call(this, H.has('H_PRIDE') ? amount * 2 : amount);
        };
    }
    var _anger = Game_Enemy.prototype.anger;
    if (_anger) Game_Enemy.prototype.anger = function () {
        var v = _anger.apply(this, arguments);
        if (H.has('H_HUNGER')) v += 1;
        if (H.has('H_CHAINED')) v = Math.max(0, v - 1);
        return v;
    };

    ['addToActorPussyCreampieRecord', 'addToActorAnalCreampieRecord', 'addToActorSwallowRecord', 'addToActorBukkakeTotalRecord'].forEach(function (fn) {
        var orig = A[fn];
        if (!orig) return;
        A[fn] = function () {
            var r = orig.apply(this, arguments);
            if (isKarryn(this) && !gallery() && H.has('H_BODY_TAX')) $gameParty.gainGold(12);
            return r;
        };
    });
    var _orgasm = A.addToActorOrgasmRecord;
    A.addToActorOrgasmRecord = function () {
        var r = _orgasm.apply(this, arguments);
        if (isKarryn(this) && !gallery() && H.has('H_LUST_DEBT')) H.data().debt = (H.data().debt || 0) + 25;
        return r;
    };

    var _restore = A.restoreClothingDurability;
    var sleeping = false;
    A.restoreClothingDurability = function () {
        if (sleeping && isKarryn(this) && H.has('H_OPEN_BODY')) { this._hasNoClothesOn = false; return; }
        return _restore.apply(this, arguments);
    };
    var _advance = Game_Party.prototype.advanceNextDay;
    Game_Party.prototype.advanceNextDay = function () {
        sleeping = true;
        var r;
        try { r = _advance.apply(this, arguments); }
        finally { sleeping = false; }
        var d = H.data();
        if (H.has('H_LUST_DEBT') && (Prison.date || 0) % 7 === 0 && d.debt > 0) {
            var pay = Math.min($gameParty.gold(), d.debt);
            $gameParty.loseGold(pay);
            d.collect = d.debt - pay;
            d.paid = pay;
            d.debt = 0;
            d.notice = true;
        }
        return r;
    };

    var NAMI_NOTE = '\\C[27]Nami:\\C[0] ';
    function noticeLines(d) {
        var lines = [];
        if (d.collect > 0) {
            lines.push(NAMI_NOTE + 'Debt day, Warden. The ledger took ' + d.paid + 'G.');
            lines.push(d.collect + 'G are still unpaid. The wall is waiting.');
        } else {
            lines.push(NAMI_NOTE + 'Debt day, Warden. The ledger took ' + d.paid + 'G.');
            lines.push('Paid in full. How boring.');
        }
        var mode = N ? (N.isProud() ? 'proud' : N.isNympho() ? 'nympho' : 'normal') : 'normal';
        var k = {
            proud: d.collect > 0 ? 'I signed it. I will not run from my own debt.' : 'Every coin. Nobody owns me.',
            normal: d.collect > 0 ? 'Again...? Fine. Let me get it over with.' : 'Good. One less thing to worry about.',
            nympho: d.collect > 0 ? 'Mmh~ I was hoping I could not pay.' : 'Paid already? What a shame~'
        }[mode];
        return [lines, ['\\C[5]\\N[1]:\\C[0] ' + k]];
    }
    var _mapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _mapUpdate.apply(this, arguments);
        if (!$gameSystem || !$gameSystem._wetHardline) return;
        var d = $gameSystem._wetHardline;
        if (!d.notice && !d.collecting) return;
        if (SceneManager.isSceneChanging() || !this.isActive() || $gameMap.isEventRunning() || $gameMessage.isBusy()) return;
        if (d.notice) {
            d.notice = false;
            noticeLines(d).forEach(function (box) {
                $gameMessage.newPage();
                box.forEach(function (l) { $gameMessage.add(l); });
            });
            if (d.collect > 0) d.collecting = true;
            return;
        }
        var men = Math.max(3, Math.min(8, 2 + Math.ceil(d.collect / 100)));
        d.collecting = false;
        d.collect = 0;
        if (WET.StuckWall && WET.StuckWall.start) WET.StuckWall.start({ men: men });
    };

    function wrapWallEnding() {
        var SW = WET.StuckWall;
        if (!SW || !SW.Scene) return;
        var _ending = SW.Scene.prototype.ending;
        SW.Scene.prototype.ending = function () {
            var r = SW.run;
            if (r && !r.gallery && H.has('H_WALL_DUTY')) {
                var men = Math.min(r.men.length, r.done);
                if (men > 0) $gameParty.gainGold(40 * men);
                $gameSelfSwitches.setValue([WET.MAP.NO_MANS_HOLLOW, 39, 'D'], false);
            }
            return _ending.apply(this, arguments);
        };
    }
    wrapWallEnding();
})();
