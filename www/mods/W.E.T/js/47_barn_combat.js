// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var BARN = WET.BARN_ENEMY;
    var LANGS = ['Default', 'EN', 'JP', 'SCH', 'TCH', 'KR', 'SP', 'RU'];

    function animalOf(battler) {
        var e = battler && battler.isEnemy && battler.isEnemy() && battler.enemy();
        return (e && e.wetBarn) || null;
    }
    function inScene() { return !!(WET.BarnScene && WET.BarnScene.active); }

    function animalFight() {
        if (!$gameParty.inBattle() || inScene()) return false;
        if (BARN.isBarnTroop($gameTroop._troopId)) return true;
        var targets = BattleManager._targets;
        return !!(animalOf(BattleManager._subject) || (targets && targets.some(animalOf)));
    }

    function actingAnimal() {
        var own = animalOf(BattleManager._subject);
        if (own) return own;
        var targets = BattleManager._targets || [];
        for (var i = 0; i < targets.length; i++) {
            var other = animalOf(targets[i]);
            if (other) return other;
        }
        return null;
    }

    var KARRYN_ONLY = [144, 146];
    var COCK_PETTING = [360, 400];
    var EJACULATION = [
        { from: 401, to: 420, where: 'mouth' },
        { from: 601, to: 800, where: 'body' },
        { from: 801, to: 1000, where: 'pussy' },
        { from: 1001, to: 1200, where: 'anal' }
    ];
    function ejaculationWhere(id) {
        var hit = EJACULATION.filter(function (e) { return id >= e.from && id <= e.to; })[0];
        return hit ? hit.where : null;
    }
    function within(id, range) { return id >= range[0] && id <= range[1]; }

    var replaying = false;
    var _setCutIn = Game_Actor.prototype.setTachieCutIn;
    Game_Actor.prototype.setTachieCutIn = function (id) {
        if (replaying || !animalFight() || within(id, KARRYN_ONLY)) return _setCutIn.apply(this, arguments);
        var animal = actingAnimal(), where = ejaculationWhere(id);
        if (!animal) return;
        if (animal.species === 'dogman') {
            if (where || within(id, COCK_PETTING)) return _setCutIn.apply(this, arguments);
            return;
        }
        if (!where) return;
        replaying = true;
        try {
            WET.BarnScene.playEjaculationCut(this, animal.species, where);
        } finally {
            replaying = false;
        }
    };

    var bySkill = null;
    function slots() {
        if (bySkill) return bySkill;
        bySkill = {};
        try {
            var data = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'barn_combat_lines.json'), 'utf8'));
            data.slots.forEach(function (slot) {
                slot.skills.forEach(function (id) { bySkill[id] = slot; });
            });
        } catch (e) { console.error('[W.E.T] barn combat lines', e); }
        return bySkill;
    }

    var lastPicked = {};
    function lineFor(skillId, species) {
        var slot = slots()[skillId];
        if (!slot) return null;
        var list = (slot[species] && slot[species].length) ? slot[species] : slot.any;
        if (!list || !list.length) return null;
        var key = skillId + species, index = Math.randomInt(list.length);
        if (list.length > 1 && index === lastPicked[key]) index = (index + 1) % list.length;
        lastPicked[key] = index;
        return list[index];
    }

    function swapMessage(item, line) {
        var saved = { message1: item.message1, message2: item.message2, lang: {} };
        item.message1 = line;
        item.message2 = '';
        LANGS.forEach(function (lang) {
            var has = item['hasRemMessage' + lang], msg = item['remMessage' + lang];
            if (!has || !msg) return;
            saved.lang[lang] = { has0: has[0], has1: has[1], msg0: msg[0] };
            has[0] = true;
            has[1] = false;
            msg[0] = line;
        });
        return saved;
    }
    function restoreMessage(item, saved) {
        item.message1 = saved.message1;
        item.message2 = saved.message2;
        Object.keys(saved.lang).forEach(function (lang) {
            var s = saved.lang[lang];
            item['hasRemMessage' + lang][0] = s.has0;
            item['hasRemMessage' + lang][1] = s.has1;
            item['remMessage' + lang][0] = s.msg0;
        });
    }

    var _displayAction = Window_BattleLog.prototype.displayAction;
    Window_BattleLog.prototype.displayAction = function (subject, item, target) {
        var other = target || (BattleManager._targets && BattleManager._targets[0]);
        var animal = animalOf(subject) || animalOf(other);
        var line = animal && !inScene() && DataManager.isSkill(item) && lineFor(item.id, animal.species);
        if (!line) return _displayAction.apply(this, arguments);
        var saved = swapMessage(item, line);
        try {
            return _displayAction.apply(this, arguments);
        } finally {
            restoreMessage(item, saved);
        }
    };

    WET.BarnCombat = { animalFight: animalFight, lineFor: lineFor, slots: slots };
    function isAnimal(x) { return !!animalOf(x); }
    function animalsInTroop() {
        return $gameParty.inBattle() && $gameTroop.members().some(function (e) { return isAnimal(e) && e.isAlive(); });
    }

    var karrynPoseStarts = null;
    function karrynPoseStart(id) {
        if (!karrynPoseStarts) {
            karrynPoseStarts = {};
            for (var i = 1000; i < BARN.POSE_SKILLS[0] && i < $dataSkills.length; i++) {
                var sk = $dataSkills[i];
                if (sk && /^Start /i.test(sk.name || '')) karrynPoseStarts[i] = true;
            }
        }
        return !!karrynPoseStarts[id];
    }

    var _canUse = Game_BattlerBase.prototype.canUse;
    Game_BattlerBase.prototype.canUse = function (item) {
        if (item && DataManager.isSkill(item) && !inScene()) {
            if (isAnimal(this) && item.id >= BARN.POSE_SKILLS[0] && item.id <= BARN.POSE_SKILLS[1]) return false;
            if (this.isActor && this.isActor() && karrynPoseStart(item.id) && animalsInTroop()) return false;
        }
        return _canUse.apply(this, arguments);
    };

    ['Handjob', 'Blowjob', 'TittyFuck', 'PussySex', 'AnalSex', 'Rimjob', 'Footjob'].forEach(function (kind) {
        var fn = 'isValidTargetFor' + kind, orig = Game_Enemy.prototype[fn];
        if (typeof orig !== 'function') return;
        Game_Enemy.prototype[fn] = function () {
            if (isAnimal(this) && !inScene()) return false;
            return orig.apply(this, arguments);
        };
    });

    var _enemyType = Game_Enemy.prototype.enemyType;
    Game_Enemy.prototype.enemyType = function () {
        if (this._wetMaskType) return 'WetAnimal';
        return _enemyType.apply(this, arguments);
    };
    function maskRecords(proto, selfToo) {
        Object.keys(proto).filter(function (fn) {
            return /^(addToActor\w*Record|addEnemySexualPartner|addToEnemy\w*Record)$/.test(fn) && typeof proto[fn] === 'function';
        }).forEach(function (fn) {
            var orig = proto[fn];
            proto[fn] = function () {
                var masked = [];
                if (selfToo && isAnimal(this) && !this._wetMaskType) masked.push(this);
                for (var i = 0; i < arguments.length; i++) {
                    var a = arguments[i];
                    if (isAnimal(a) && !a._wetMaskType && masked.indexOf(a) < 0) masked.push(a);
                }
                masked.forEach(function (e) { e._wetMaskType = true; });
                try { return orig.apply(this, arguments); }
                finally { masked.forEach(function (e) { e._wetMaskType = false; }); }
            };
        });
    }
    maskRecords(Game_Actor.prototype, false);
    maskRecords(Game_Enemy.prototype, true);

    var _cleanup = Game_Party.prototype.postBattleCleanup;
    Game_Party.prototype.postBattleCleanup = function () {
        var barn = BARN.isBarnTroop($gameTroop._troopId), p = $gamePlayer, was = p.isTransferring();
        var r = _cleanup.apply(this, arguments);
        if (barn && !was && p.isTransferring() && p._newMapId === p.getReturnMapID() &&
            p._newX === p.getReturnMapX() && p._newY === p.getReturnMapY()) p.clearTransferInfo();
        return r;
    };

    var _addPartner = Game_Actor.prototype.addEnemySexualPartner;
    Game_Actor.prototype.addEnemySexualPartner = function (enemy) {
        var r = _addPartner.apply(this, arguments);
        if (isAnimal(enemy)) this._recordSexualPartnersTotal = (this._recordSexualPartnersTotal || 0) + 1;
        return r;
    };
})();
