// by DragnaStudios
(function () {
    var KEY_HOME = 36;

    WET.debugFillStall = function (stallIndex, species) {
        var stall = WET.Stable.stall(stallIndex);
        stall.open = true;
        if (!stall.token) {
            var t = stall.token = WET.Stable.newToken(species || 'dogman');
            t.heat = 2; t.filth = 2; t.hunger = 1; t.bond = 3; t.craft = 1;
        }
        return stall;
    };

    function canOpenFromMap() {
        return SceneManager._scene instanceof Scene_Map
            && !SceneManager.isSceneChanging()
            && !$gameMap.isEventRunning()
            && !$gameMessage.isBusy()
            && !$gameParty.inBattle();
    }

    var _onKeyDown = SceneManager.onKeyDown;
    SceneManager.onKeyDown = function (event) {
        _onKeyDown.call(this, event);
        if (WET.DEBUG && event.keyCode === KEY_HOME && !event.ctrlKey && !event.altKey && canOpenFromMap()) {
            event.preventDefault();
            WET.debugFillStall(1);
            WET.openStall(1);
        }
    };
})();
