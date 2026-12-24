// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var file = path.join(WET.MOD_DIR, 'data', 'Tilesets.json');
    var entries = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];

    WET.injectTilesets = function () {
        entries.forEach(function (t) {
            if ($dataTilesets[t.id] && $dataTilesets[t.id].name !== t.name) {
                console.warn('[W.E.T] tileset id ' + t.id + ' already used by "' + $dataTilesets[t.id].name + '", skipped');
                return;
            }
            $dataTilesets[t.id] = t;
        });
    };

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataTilesets')) WET.injectTilesets();
    };

    if (window.$dataTilesets) WET.injectTilesets();
})();
