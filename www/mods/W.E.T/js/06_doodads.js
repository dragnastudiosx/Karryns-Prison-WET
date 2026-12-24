// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var file = path.join(WET.MOD_DIR, 'data', 'Doodads.json');
    var modData = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};

    WET.isModMap = function (mapId) {
        return mapId > WET.GAME.LAST_MAP_ID || String(mapId) in modData;
    };

    function inject() {
        Object.keys(modData).forEach(function (mapId) { $dataDoodads[mapId] = modData[mapId]; });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataDoodads')) inject();
    };
    if (window.$dataDoodads) inject();

    var _saveDoodadSettings = StorageManager.saveDoodadSettings;
    StorageManager.saveDoodadSettings = function () {
        _saveDoodadSettings.apply(this, arguments);
        var changed = false;
        Object.keys($dataDoodads).forEach(function (mapId) {
            if (!WET.isModMap(Number(mapId))) return;
            modData[mapId] = $dataDoodads[mapId];
            changed = true;
        });
        if (changed) {
            fs.writeFileSync(file, JSON.stringify(modData, null, 2));
            console.log('[W.E.T] mod doodads saved:', Object.keys(modData).join(', '));
        }
    };
})();
