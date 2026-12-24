// by DragnaStudios
(function () {
    var LEVEL_SWITCHES = [SWITCH_DEFEATED_IN_OFFICE_ID, SWITCH_DEFEATED_IN_LEVEL_ONE_ID, SWITCH_DEFEATED_IN_LEVEL_TWO_ID,
                          SWITCH_DEFEATED_IN_LEVEL_THREE_ID, SWITCH_DEFEATED_IN_LEVEL_FOUR_ID, SWITCH_DEFEATED_IN_LEVEL_FIVE_ID,
                          SWITCH_DEFEATED_IN_GUARD_BATTLE_ID];

    function outsideBarnFight() {
        if (!$gameMap || $gameMap.mapId() !== WET.MAP.BARN) return false;
        var B = WET.BARN_ENEMY;
        return !(B && B.isBarnTroop && B.isBarnTroop($gameTroop._troopId));
    }

    var _setDefeated = Game_Party.prototype.setDefeatedSwitchesOn;
    Game_Party.prototype.setDefeatedSwitchesOn = function () {
        if (!outsideBarnFight()) return _setDefeated.apply(this, arguments);
        if (this.changeCurrentPrisonLevelToLevelFour) this.changeCurrentPrisonLevelToLevelFour();
        LEVEL_SWITCHES.forEach(function (id) { $gameSwitches.setValue(id, false); });
        $gameSwitches.setValue(SWITCH_DEFEATED_ID, true);
        $gameSwitches.setValue(SWITCH_DEFEATED_IN_LEVEL_FOUR_ID, true);
        if (!Karryn.isInJobPose() && Prison.prisonLevelFourIsAnarchy()) this._levelFourBonusGracePeriod++;
    };
})();
