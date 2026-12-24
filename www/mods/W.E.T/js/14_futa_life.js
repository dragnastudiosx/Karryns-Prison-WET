// by DragnaStudios
(function () {
    var FUTA = WET.FUTA;

    var P = FUTA.PASSIVE = {
        INFLUENCE: 5200, FRIEND: 5201, SLAVE: 5202, GIRLCUM: 5203, CREAMPIE: 5204, SISTERHOOD: 5205
    };
    var TEMPLATE_PASSIVE = 805;

    function good(t) { return '\\C[1]' + t; }
    function lewd(t) { return '\\C[27]' + t; }

    var PASSIVES = [
        { id: P.INFLUENCE, name: 'Futa Influence', rec: 'partners', req: 5, color: 25, cat: [25, 29],
          flavor: 'Those girls have more between their legs than most of the men here... and they know how to use it.',
          eff: [lewd('Pleasure from futanari slightly increased.'), lewd('Futanari appear a little more often.')] },
        { id: P.FRIEND, name: 'Futa Sex Friend', rec: 'partners', req: 15, after: P.INFLUENCE, color: 25, cat: [25, 19],
          flavor: "A woman who knows exactly where to touch me, and still has a cock to finish the job...♥",
          eff: [lewd('Pleasure from futanari increased.'), lewd('Cock Desire rises when a futanari is present.')] },
        { id: P.SLAVE, name: 'Futa Sex Slave', rec: 'partners', req: 30, after: P.FRIEND, color: 30, cat: [25, 32],
          flavor: "Girls with cocks... I can't get enough of them. They can have me whenever they want.♥",
          eff: [lewd('Pleasure from futanari greatly increased.'), lewd('Futanari appear more often.'),
                good("Futanari's Anger decreased.")] },
        { id: P.GIRLCUM, name: 'Girlcum Connoisseur', rec: 'swallow', req: 10, color: 25, cat: [25, 23],
          flavor: "It's sweeter than a man's... or maybe I've just gotten used to the taste.♥",
          eff: [lewd('Mouth Desire rises when swallowing futanari cum.')] },
        { id: P.CREAMPIE, name: 'Futa Creampie Addict', rec: 'creampie', req: 15, color: 25, cat: [25, 24],
          flavor: 'Being filled up by a girl feels so wrong... and so, so good.♥',
          eff: [lewd('Pussy and Butt Desire rise when a futanari cums inside.')] },
        { id: P.SISTERHOOD, name: 'Sisterhood of Sin', rec: 'orgasm', req: 10, color: 25, cat: [25, 37],
          flavor: "We're all women here. We just help each other out... over and over again.♥",
          eff: [good("Futanari's Anger decreased."), lewd('Orgasms with futanari raise their pleasure too.')] }
    ];
    FUTA.PASSIVES = PASSIVES;

    function passiveNote(d) {
        return ['<REM NAME ALL>', d.name, '</REM NAME ALL>', '<REM DESC ALL>', d.flavor]
            .concat(d.eff)
            .concat(['</REM DESC ALL>', '<Passive Color: ' + d.color + '>', '<Passive Category: ' + d.cat.join(',') + '>'])
            .join('\n');
    }

    function injectPassives() {
        var template = $dataSkills[TEMPLATE_PASSIVE];
        if (!template) return;
        var last = PASSIVES.reduce(function (m, d) { return Math.max(m, d.id); }, 0);
        for (var i = $dataSkills.length; i <= last; i++) {
            var blank = JSON.parse(JSON.stringify(template));
            blank.id = i; blank.name = ''; blank.note = ''; blank.description = ''; blank.stypeId = 0;
            $dataSkills[i] = blank;
        }
        PASSIVES.forEach(function (d) {
            var s = JSON.parse(JSON.stringify(template));
            s.id = d.id;
            s.name = d.name;
            s.description = d.flavor;
            s.note = passiveNote(d);
            DataManager.extractMetadata(s);
            $dataSkills[d.id] = s;
        });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSkills')) injectPassives();
    };

    function setupReqs(actor) {
        if (!actor._passiveRequirement_base) return;
        PASSIVES.forEach(function (d) {
            if (!actor._passiveRequirement_base[d.id]) actor._passiveRequirement_base[d.id] = d.req;
        });
    }
    var _setupReqBase = Game_Actor.prototype.setupPassiveReqBaseArray;
    Game_Actor.prototype.setupPassiveReqBaseArray = function () {
        _setupReqBase.apply(this, arguments);
        setupReqs(this);
    };

    Game_Actor.prototype.wetFutaRecords = function () {
        if (!this._wetFutaRec) this._wetFutaRec = { partners: 0, swallow: 0, creampie: 0, orgasm: 0 };
        return this._wetFutaRec;
    };
    function isFuta(e) { return !!(e && e.isEnemy && e.isEnemy() && e.isWetFuta && e.isWetFuta()); }
    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function isKarryn(a) { return a && a.actorId && a.actorId() === ACTOR_KARRYN_ID; }

    var _addPartner = Game_Actor.prototype.addEnemySexualPartner;
    Game_Actor.prototype.addEnemySexualPartner = function (enemy) {
        _addPartner.apply(this, arguments);
        if (isKarryn(this) && isFuta(enemy)) this.wetFutaRecords().partners++;
    };

    var _swallow = Game_Actor.prototype.addToActorSwallowRecord;
    Game_Actor.prototype.addToActorSwallowRecord = function (firstCount, enemy) {
        _swallow.apply(this, arguments);
        if (!isKarryn(this) || !isFuta(enemy)) return;
        this.wetFutaRecords().swallow++;
        if (this.hasPassive(P.GIRLCUM)) this.gainMouthDesire(10);
    };

    var _pussyCreampie = Game_Actor.prototype.addToActorPussyCreampieRecord;
    Game_Actor.prototype.addToActorPussyCreampieRecord = function (firstCount, enemy) {
        _pussyCreampie.apply(this, arguments);
        if (!isKarryn(this) || !isFuta(enemy)) return;
        this.wetFutaRecords().creampie++;
        if (this.hasPassive(P.CREAMPIE)) this.gainPussyDesire(10);
    };

    var _analCreampie = Game_Actor.prototype.addToActorAnalCreampieRecord;
    Game_Actor.prototype.addToActorAnalCreampieRecord = function (firstCount, enemy) {
        _analCreampie.apply(this, arguments);
        if (!isKarryn(this) || !isFuta(enemy)) return;
        this.wetFutaRecords().creampie++;
        if (this.hasPassive(P.CREAMPIE)) this.gainButtDesire(10);
    };

    FUTA.presentFutas = function () {
        if (!$gameParty.inBattle()) return [];
        return $gameTroop.members().filter(function (e) { return isFuta(e) && e.isAppeared() && !e.isDead(); });
    };

    var _orgasmRecord = Game_Actor.prototype.addToActorOrgasmRecord;
    Game_Actor.prototype.addToActorOrgasmRecord = function () {
        _orgasmRecord.apply(this, arguments);
        if (!isKarryn(this)) return;
        var futas = FUTA.presentFutas();
        if (!futas.length) return;
        this.wetFutaRecords().orgasm++;
        if (this.hasPassive(P.SISTERHOOD)) {
            futas.forEach(function (e) { e.gainPleasure(Math.round(e.orgasmPoint() * 0.1)); });
        }
    };

    var _checkPassives = Game_Actor.prototype.checkForNewPassives;
    Game_Actor.prototype.checkForNewPassives = function () {
        _checkPassives.apply(this, arguments);
        if (!isKarryn(this)) return;
        setupReqs(this);
        var rec = this.wetFutaRecords();
        PASSIVES.forEach(function (d) {
            if (d.after && !this.hasPassive(d.after)) return;
            if (this.meetsPassiveReq(d.id, rec[d.rec])) this.learnNewPassive(d.id);
        }, this);
    };

    function E() { return WET.EDICT || {}; }
    function edict(key) { return WET.hasEdict && E()[key] && WET.hasEdict(E()[key]); }
    function trait(e) { var f = e.wetFuta && e.wetFuta(); return f && f.trait; }

    FUTA.chanceBonus = function (job) {
        var bonus = 0, k = $gameActors && $gameActors.actor(ACTOR_KARRYN_ID);
        if (edict('FUTA_CELLS')) bonus += 0.2;
        if (job && edict('FUTA_GIRLS_NIGHT')) bonus += 0.2;
        if (k && k.hasPassive(P.INFLUENCE)) bonus += 0.05;
        if (k && k.hasPassive(P.SLAVE)) bonus += 0.1;
        return bonus;
    };

    FUTA.karrynPleasureRate = function (futa, talk) {
        var k = karryn(), rate = 1;
        if (k.hasPassive(P.SLAVE)) rate += 0.2;
        else if (k.hasPassive(P.FRIEND)) rate += 0.1;
        else if (k.hasPassive(P.INFLUENCE)) rate += 0.05;
        var t = trait(futa);
        if (talk) {
            if (t === 'bratty') rate *= 1.3;
            if (edict('FUTA_PHEROMONE')) rate *= 0.8;
        } else {
            if (edict('FUTA_PHEROMONE')) rate += 0.15;
            if (t === 'hung') rate += 0.25;
            if (t === 'dominant') rate += 0.1;
        }
        return rate;
    };
    FUTA.futaPleasureRate = function (futa) {
        return trait(futa) === 'shy' ? 0.8 : 1;
    };

    var _applySexValues = Game_Action.prototype.applySexValues;
    Game_Action.prototype.applySexValues = function (target) {
        var subject = this.subject(), r = target && target.result();
        if (r) {
            if (isFuta(subject) && isKarryn(target)) {
                var talk = !!(r.skillTypeEnemyTalk || r.skillTypeEnemySight);
                if (r.pleasureDamage > 0) r.pleasureDamage *= FUTA.karrynPleasureRate(subject, talk);
                if (r.pleasureFeedback > 0) r.pleasureFeedback *= FUTA.futaPleasureRate(subject);
            } else if (isFuta(target) && isKarryn(subject)) {
                if (r.pleasureDamage > 0) r.pleasureDamage *= FUTA.futaPleasureRate(target);
            }
        }
        return _applySexValues.apply(this, arguments);
    };

    var _setupAnger = Game_Enemy.prototype.setupAnger;
    Game_Enemy.prototype.setupAnger = function () {
        _setupAnger.apply(this, arguments);
        if (!this.isWetFuta()) return;
        var k = karryn(), rate = 1;
        if (trait(this) === 'dominant') rate *= 1.3;
        if (edict('FUTA_CHASTITY')) rate *= 0.8;
        if (k.hasPassive(P.SLAVE)) rate *= 0.85;
        if (k.hasPassive(P.SISTERHOOD)) rate *= 0.85;
        this._baseAnger = Math.round(this._baseAnger * rate);
    };

    var _setupEjaculation = Game_Enemy.prototype.setupEjaculation;
    Game_Enemy.prototype.setupEjaculation = function () {
        _setupEjaculation.apply(this, arguments);
        if (this.isWetFuta() && edict('FUTA_HUNG')) this._ejaculationStock++;
    };

    var _ejacVolume = Game_Enemy.prototype.ejaculationVolume;
    Game_Enemy.prototype.ejaculationVolume = function () {
        var v = _ejacVolume.apply(this, arguments);
        if (!this.isWetFuta()) return v;
        if (trait(this) === 'gushing') v *= 1.5;
        if (edict('FUTA_HUNG')) v *= 1.25;
        return v;
    };

    var _initialPleasure = Game_Enemy.prototype.setupEnemyInitialPleasure;
    Game_Enemy.prototype.setupEnemyInitialPleasure = function () {
        _initialPleasure.apply(this, arguments);
        if (this.isWetFuta() && edict('FUTA_CHASTITY') && this.pleasure > 0) this.setPleasure(Math.round(this.pleasure * 0.5));
    };

    var _startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _startBattle.apply(this, arguments);
        var n = FUTA.presentFutas().length;
        if (!n) return;
        var k = karryn(), desire = 0;
        if (edict('FUTA_SHOWCASE')) desire += 5 * n;
        if (k.hasPassive(P.FRIEND)) desire += 3 * n;
        if (desire) k.gainCockDesire(Math.min(25, desire));
    };
})();
