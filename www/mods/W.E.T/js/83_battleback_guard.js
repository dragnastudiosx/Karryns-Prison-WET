// by DragnaStudios
(function () {
    var fs = require('fs'), path = require('path');
    var known = {};
    function exists(folder, name) {
        var key = folder + '/' + name;
        if (key in known) return known[key];
        var found = [WET.WWW, WET.MOD_DIR].some(function (root) {
            return ['.png', '.rpgmvp'].some(function (ext) { return fs.existsSync(path.join(root, 'img', folder, name + ext)); });
        });
        known[key] = found;
        return found;
    }
    function safe(folder, name) {
        if (!name || typeof name !== 'string' || exists(folder, name)) return name;
        var base = name;
        while (/_(close|far|night)$/.test(base)) {
            base = base.replace(/_(close|far|night)$/, '');
            if (exists(folder, base)) return base;
        }
        return name;
    }
    WET.safeBattleback = safe;
    var _bmChange = BattleManager.changeBattleback;
    BattleManager.changeBattleback = function (name1, name2) {
        return _bmChange.call(this, safe('battlebacks1', name1), safe('battlebacks2', name2));
    };
    var _back1Name = Spriteset_Battle.prototype.battleback1Name;
    Spriteset_Battle.prototype.battleback1Name = function () {
        return safe('battlebacks1', _back1Name.apply(this, arguments));
    };
    var _back2Name = Spriteset_Battle.prototype.battleback2Name;
    Spriteset_Battle.prototype.battleback2Name = function () {
        return safe('battlebacks2', _back2Name.apply(this, arguments));
    };
    var _mapChange = Game_Map.prototype.changeBattleback;
    Game_Map.prototype.changeBattleback = function (name1, name2) {
        return _mapChange.call(this, safe('battlebacks1', name1), safe('battlebacks2', name2));
    };
})();
