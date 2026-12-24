// by DragnaStudios
(function () {
    var STALE = [];
    for (var i = 2; i <= 28; i++) STALE.push(i);
    STALE.push(31);

    var timer = 0, strikes = 0;
    function idle() {
        return !$gameParty.inBattle() && !$gameMap.isEventRunning() && !$gameMessage.isBusy() &&
               !SceneManager.isSceneChanging() && !$gamePlayer.isTransferring() && !$gameParty.isInWaitressBattle;
    }
    function check() {
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        if (!a || STALE.indexOf(a.poseName) < 0 || !idle()) { strikes = 0; return; }
        if (++strikes < 2) return;
        strikes = 0;
        console.warn('[W.E.T] Karryn was left in battle pose ' + a.poseName + ' on the map; restoring the map pose');
        try {
            a.setWardenMapPose();
            if (a.setWardenMapPoseExtensions) a.setWardenMapPoseExtensions();
            a.emoteMapPose(false, false, true);
        } catch (e) { console.error('[W.E.T] map pose guard', e); }
    }

    var _update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _update.apply(this, arguments);
        if (++timer >= 30) { timer = 0; check(); }
    };
})();
