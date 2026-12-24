// by DragnaStudios
(function () {
    function fades() {
        return $gameSystem._wetDoodadFade = $gameSystem._wetDoodadFade || {};
    }
    function currentOpacity(name, mapId) {
        var doodads = (window.$dataDoodads && $dataDoodads[mapId]) || [];
        var data = doodads.filter(function (d) { return d.bitmap === name; })[0];
        return data ? data.opacity : 255;
    }

    WET.doodadFade = function (name, opacity, frames) {
        var mapId = $gameMap.mapId();
        var map = fades()[mapId] = fades()[mapId] || {};
        var fade = map[name] = map[name] || { opacity: currentOpacity(name, mapId) };
        fade.target = opacity.clamp(0, 255);
        fade.frames = Math.max(0, frames || 0);
        if (!fade.frames) fade.opacity = fade.target;
    };
    WET.doodadHide = function (name, frames) { WET.doodadFade(name, 0, frames); };
    WET.doodadShow = function (name, frames) { WET.doodadFade(name, 255, frames); };

    var _update = Game_Map.prototype.update;
    Game_Map.prototype.update = function () {
        _update.apply(this, arguments);
        var all = fades();
        Object.keys(all).forEach(function (mapId) {
            Object.keys(all[mapId]).forEach(function (name) {
                var f = all[mapId][name];
                if (f.frames > 0) {
                    f.opacity += (f.target - f.opacity) / f.frames;
                    f.frames--;
                }
            });
        });
    };

    var _spriteUpdate = Sprite_Doodad.prototype.update;
    Sprite_Doodad.prototype.update = function () {
        _spriteUpdate.apply(this, arguments);
        if (!this._loadedData || $gameTemp._modeGFD || !$gameSystem._wetDoodadFade) return;
        var map = $gameSystem._wetDoodadFade[$gameMap.mapId()];
        var fade = map && map[this._data.bitmap];
        if (fade) this.opacity = Math.round(fade.opacity);
    };
})();
