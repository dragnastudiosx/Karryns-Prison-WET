// by DragnaStudios
(function () {
    function isKarryn(actor) { return actor && actor.actorId && actor.actorId() === ACTOR_KARRYN_ID; }
    function owns(actor, id) { return !!actor._skills && actor._skills.indexOf(id) >= 0; }
    function treeKnows(actor, id) { return !actor._stsLearnSkills || !!actor._stsLearnSkills[id]; }

    function markTreeLearned(actor, id) {
        if (!actor._stsLearnSkills) return;
        actor._stsLearnSkills[id] = true;
        if (actor.stsCount && !actor.stsCount(id) && actor.setStsSkillCount) actor.setStsSkillCount(id, 1);
    }

    var _learn = Game_Actor.prototype.learnSkill;
    Game_Actor.prototype.learnSkill = function (skillId) {
        if (!isKarryn(this)) return _learn.apply(this, arguments);
        if (owns(this, skillId)) {
            if (this._skillsLearned) this._skillsLearned[skillId] = true;
            if (!treeKnows(this, skillId)) markTreeLearned(this, skillId);
            return;
        }
        var stale = this.isLearnedSkill(skillId);
        var r = _learn.apply(this, arguments);
        if (stale) WET.repairEdictTotals();
        return r;
    };

    var _forget = Game_Actor.prototype.forgetSkill;
    Game_Actor.prototype.forgetSkill = function (skillId) {
        if (isKarryn(this) && !owns(this, skillId)) {
            if (this._skillsLearned && this._skillsLearned[skillId]) {
                this._skillsLearned[skillId] = false;
                WET.repairEdictTotals();
            }
            return;
        }
        return _forget.apply(this, arguments);
    };

    WET.repairEdictTotals = function () {
        var p = $gameParty;
        if (!p || !$gameActors || !$gameActors.actor(ACTOR_KARRYN_ID)) return;
        try {
            if (p.recalculateBaseOrderChange) p.recalculateBaseOrderChange();
            if (p.recalculateBaseIncomeAndExpense) p.recalculateBaseIncomeAndExpense();
        } catch (e) { console.error('[W.E.T] edict totals', e); }
    };

    WET.repairLearnedCache = function () {
        var a = $gameActors && $gameActors.actor(ACTOR_KARRYN_ID);
        if (!a || !a._skills || !a.setupSkillsLearnedArray) return;
        a.setupSkillsLearnedArray();
        (WET.EDICT_DEFS || []).forEach(function (d) {
            if (owns(a, d.id) && !treeKnows(a, d.id)) markTreeLearned(a, d.id);
        });
    };

    var _onAfterLoad = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function () {
        _onAfterLoad.apply(this, arguments);
        WET.repairLearnedCache();
        WET.repairEdictTotals();
    };
})();
