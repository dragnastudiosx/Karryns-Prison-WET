// by DragnaStudios
(function () {
    var VIEW = { right: 990, bottom: 655 };

    function cameraEnabled() {
        if (!$dataMap) return false;
        var tag = $dataMap.meta && $dataMap.meta.WET_Camera;
        return tag !== undefined && tag !== 'off';
    }

    var _screenTileX = Game_Map.prototype.screenTileX;
    Game_Map.prototype.screenTileX = function () {
        return cameraEnabled() ? VIEW.right / this.tileWidth() : _screenTileX.call(this);
    };

    var _screenTileY = Game_Map.prototype.screenTileY;
    Game_Map.prototype.screenTileY = function () {
        return cameraEnabled() ? VIEW.bottom / this.tileHeight() : _screenTileY.call(this);
    };

    var _isXDisabled = Game_System.prototype.isXMapScrollDisabled;
    Game_System.prototype.isXMapScrollDisabled = function () {
        return cameraEnabled() ? false : _isXDisabled.call(this);
    };

    var _isYDisabled = Game_System.prototype.isYMapScrollDisabled;
    Game_System.prototype.isYMapScrollDisabled = function () {
        return cameraEnabled() ? false : _isYDisabled.call(this);
    };

    var _setup = Game_Map.prototype.setup;
    Game_Map.prototype.setup = function () {
        var sys = $gameSystem;
        if (cameraEnabled()) {
            if (sys._wetCameraLock === undefined) sys._wetCameraLock = sys._mapscrollEnabled;
        } else if (sys._wetCameraLock !== undefined) {
            if (sys._mapscrollEnabled === sys._wetCameraLock) sys.enableMapScroll();
            sys._wetCameraLock = undefined;
        }
        _setup.apply(this, arguments);
    };

    function eventOffset(scrolled, display, size, extra) {
        return Math.round((scrolled + display) * size + extra) - Math.floor(display * size) - Math.round(scrolled * size + extra);
    }
    Game_Event.prototype.screenX = function () {
        var tw = $gameMap.tileWidth();
        return Game_Character.prototype.screenX.call(this) + eventOffset(this.scrolledX(), $gameMap.displayX(), tw, tw / 2);
    };
    Game_Event.prototype.screenY = function () {
        var th = $gameMap.tileHeight();
        return Game_Character.prototype.screenY.call(this) + eventOffset(this.scrolledY(), $gameMap.displayY(), th, th - this.shiftY() - this.jumpHeight());
    };

    var _updateParallax = Spriteset_Map.prototype.updateParallax;
    Spriteset_Map.prototype.updateParallax = function () {
        _updateParallax.apply(this, arguments);
        if (!this._parallax.bitmap || !$gameMap._parallaxZero) return;
        if (!$gameMap.isLoopHorizontal()) this._parallax.origin.x = Math.floor($gameMap.displayX() * $gameMap.tileWidth());
        if (!$gameMap.isLoopVertical()) this._parallax.origin.y = Math.floor($gameMap.displayY() * $gameMap.tileHeight());
    };
})();
