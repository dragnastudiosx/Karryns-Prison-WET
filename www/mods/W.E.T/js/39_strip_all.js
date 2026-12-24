// by DragnaStudios
(function () {
    var ID = { combat: 5290, waitress: 5291, receptionist: 5292 };
    var DESIRE_NEEDED = 0.7;
    var TEMPLATE = 70;
    var NAME = 'Strip All';
    var DESC = 'Take everything off, right now.\nOnly when her desire is running high.';
    var MESSAGE = 'Karryn takes everything off!';

    function note(order) {
        return ['<REM NAME ALL>', NAME, '</REM NAME ALL>', '<REM DESC ALL>', DESC, '</REM DESC ALL>',
                '<REM MESSAGE1 ALL>', MESSAGE, '</REM MESSAGE1 ALL>',
                '<Custom Show Eval>', 'visible = user.wetStripAll_show();', '</Custom Show Eval>',
                '<After Eval>', 'user.wetStripAll_do();', '</After Eval>',
                '<order:' + order + '>'].join('\n');
    }
    function inject() {
        var template = $dataSkills[TEMPLATE], last = ID.receptionist;
        for (var i = $dataSkills.length; i <= last; i++) {
            var blank = JSON.parse(JSON.stringify(template));
            blank.id = i; blank.name = ''; blank.note = ''; blank.description = ''; blank.stypeId = 0; blank.effects = [];
            $dataSkills[i] = blank;
        }
        [[ID.combat, 3, 90], [ID.waitress, 15, 54], [ID.receptionist, 17, 101]].forEach(function (d) {
            var s = JSON.parse(JSON.stringify(template));
            s.id = d[0]; s.name = NAME; s.description = DESC; s.iconIndex = 0; s.stypeId = d[1];
            s.scope = 11; s.occasion = 1; s.effects = []; s.mpCost = 0; s.tpCost = 0; s.message1 = ''; s.message2 = '';
            s.damage = { type: 0, elementId: 0, formula: '0', variance: 0, critical: false };
            s.note = note(d[2]);
            DataManager.extractMetadata(s);
            $dataSkills[d[0]] = s;
        });
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        if (WET.isData(object, '$dataSkills')) inject();
        return _onLoad.apply(this, arguments);
    };

    function isKarryn(actor) { return actor.actorId() === ACTOR_KARRYN_ID; }
    function desireHigh(a) {
        return a.boobsDesire >= a.maxBoobsDesire * DESIRE_NEEDED &&
               a.pussyDesire >= a.maxPussyDesire * DESIRE_NEEDED &&
               a.buttDesire >= a.maxButtDesire * DESIRE_NEEDED;
    }
    function nothingLeft(a) {
        var clothes = a.isClothingMaxDamaged() && !a.isWearingPanties();
        return a.isInJobPose() ? clothes : clothes && !a.isWearingGlovesAndHat();
    }
    Game_Actor.prototype.wetStripAll_show = function () {
        if (!isKarryn(this) || !desireHigh(this) || nothingLeft(this)) return false;
        if ($gameParty.isInWaitressBattle) return this.isInWaitressServingPose();
        if ($gameParty.isInReceptionistBattle) return true;
        if (this.isInJobPose()) return false;
        return this.isInCombatPose();
    };
    Game_Actor.prototype.wetStripAll_do = function () {
        this.removeClothing();
        this.takeOffPanties();
        if (!this.isInJobPose() && this.isWearingGlovesAndHat()) {
            this.takeOffGlovesAndHat();
            this.resetTachieTie();
            this._wetStripHat = true;
        }
        this.setCacheChanged();
        this.refresh();
        this.result().success = true;
    };
    var _postBattleCleanup = Game_Actor.prototype.postBattleCleanup;
    Game_Actor.prototype.postBattleCleanup = function () {
        var result = _postBattleCleanup.apply(this, arguments);
        if (this._wetStripHat) {
            this._wetStripHat = false;
            if (!this.hasEdict(EDICT_DIFFERENT_MINDSET_EFFECTS)) this.putOnGlovesAndHat();
            this.setCacheChanged();
        }
        return result;
    };
    var _skills = Game_Actor.prototype.skills;
    Game_Actor.prototype.skills = function () {
        var list = _skills.apply(this, arguments);
        if (isKarryn(this)) list = list.concat([$dataSkills[ID.combat], $dataSkills[ID.waitress], $dataSkills[ID.receptionist]]);
        return list;
    };
    var _hasAnySex = Game_Actor.prototype.karrynHasAnySexSkill;
    Game_Actor.prototype.karrynHasAnySexSkill = function () {
        return _hasAnySex.apply(this, arguments) || this.wetStripAll_show();
    };
})();
