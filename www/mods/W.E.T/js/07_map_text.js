// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var file = path.join(WET.MOD_DIR, 'loc', 'RemMap_EN.json');
    var texts = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};

    var _remMiscMapText = TextManager.remMiscMapText;
    TextManager.remMiscMapText = function (id, useEN) {
        var entry = texts[id];
        if (entry && entry.text) return entry.text.join('\n');
        return _remMiscMapText.apply(this, arguments);
    };
})();
