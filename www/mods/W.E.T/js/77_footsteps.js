// by DragnaStudios
(function () {
    var fs = require('fs'), path = require('path');
    var FS = WET.Footsteps = { cfg: null, active: false };

    FS.load = function () {
        try { FS.cfg = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'data', 'footsteps.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] footsteps.json', e); FS.cfg = { regions: {} }; }
        return FS.cfg;
    };
    FS.entry = function () {
        var cfg = FS.cfg || FS.load(), p = $gamePlayer;
        if (!p || !$gameMap) return null;
        var e = (cfg.regions || {})[String($gameMap.regionId(p.x, p.y))];
        return e && typeof e === 'object' ? e : null;
    };

    var _update = Game_Player.prototype.update;
    Game_Player.prototype.update = function (sceneActive) {
        FS.active = true;
        try { _update.call(this, sceneActive); }
        finally { FS.active = false; }
    };

    var _playSe = AudioManager.playSe;
    AudioManager.playSe = function (se) {
        if (FS.active && se && typeof se.name === 'string' && se.name.indexOf('foot_') === 0) {
            var e = FS.entry();
            if (e) {
                var naked = se.name.indexOf('foot_naked_') === 0;
                var name = naked && e.naked ? e.naked : e.file;
                if (!name) return;
                var cfg = FS.cfg || {};
                se = {
                    name: name,
                    volume: e.volume != null ? e.volume : cfg.volume != null ? cfg.volume : se.volume,
                    pitch: (se.pitch || 100) + (e.pitch || 0),
                    pan: se.pan || 0
                };
            }
        }
        return _playSe.call(this, se);
    };
})();
