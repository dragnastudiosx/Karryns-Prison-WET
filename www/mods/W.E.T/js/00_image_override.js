// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var found = {};

    WET.findOverride = function (gamePath) {
        var clean = decodeURIComponent(gamePath.split('?')[0]);
        if (!(clean in found)) {
            found[clean] = fs.existsSync(path.join(WET.MOD_DIR, clean)) ? WET.MOD_URL + clean : null;
            if (found[clean]) console.log('[W.E.T] override:', clean);
        }
        return found[clean];
    };

    var _loadNormalBitmap = ImageManager.loadNormalBitmap;
    ImageManager.loadNormalBitmap = function (gamePath, hue, smooth) {
        var modPath = WET.findOverride(gamePath);
        if (modPath) {
            var url = encodeURI(modPath);
            if (Decrypter._ignoreList.indexOf(url) < 0) Decrypter._ignoreList.push(url);
            return _loadNormalBitmap.call(this, url, hue, smooth);
        }
        return _loadNormalBitmap.call(this, gamePath, hue, smooth);
    };

    var pictures = {};
    WET.pictureExists = function (name) {
        if (!(name in pictures)) {
            var rel = 'img/pictures/' + name;
            var www = path.join(WET.MOD_DIR, '..', '..');
            pictures[name] = !!WET.findOverride(rel + '.png') || fs.existsSync(path.join(www, rel + '.png')) ||
                             fs.existsSync(path.join(www, rel + '.rpgmvp'));
        }
        return pictures[name];
    };
    var _loadPicture = ImageManager.loadPicture;
    ImageManager.loadPicture = function (filename) {
        var half = /^AoE_[A-Za-z]+_half_(\d+)$/.exec(filename || '');
        if (half && !WET.pictureExists(filename)) {
            var args = Array.prototype.slice.call(arguments);
            args[0] = ['AoE_sexual_half_' + half[1], 'AoE_sexual_half_1', filename.replace('half_', '')]
                .filter(WET.pictureExists)[0] || filename;
            return _loadPicture.apply(this, args);
        }
        return _loadPicture.apply(this, arguments);
    };
})();
