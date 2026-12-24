// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var CACHE = { bgm: '_audioCacheBgm', bgs: '_audioCacheBgs', me: '_audioCacheMe', se: '_audioCacheSe' };
    var modFiles = {};
    Object.keys(CACHE).forEach(function (folder) {
        var dir = path.join(WET.MOD_DIR, 'audio', folder);
        modFiles[folder] = {};
        if (!fs.existsSync(dir)) return;
        fs.readdirSync(dir).forEach(function (f) {
            if (/\.ogg$/i.test(f)) modFiles[folder][f.slice(0, -4)] = true;
        });
    });

    var _createBuffer = AudioManager.createBuffer;
    AudioManager.createBuffer = function (folder, name) {
        if (!modFiles[folder] || !modFiles[folder][name]) return _createBuffer.apply(this, arguments);
        var key = CACHE[folder];
        this[key] = this[key] || {};
        if (!this[key][name]) {
            this[key][name] = new WebAudio(WET.MOD_URL + 'audio/' + folder + '/' + encodeURIComponent(name) + '.ogg');
        }
        return this[key][name];
    };
})();
