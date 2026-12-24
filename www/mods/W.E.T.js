// #MODS TXT LINES:
// {"name":"CC_Mod","status":true,"parameters":{"optional":true}},
// {"name":"SluttyBabe","status":true,"parameters":{"optional":true}},
// {"name":"W.E.T","status":true,"description":"W.E.T by DragnaStudios","parameters":{"version":"2.0.0"}}
// #MODS TXT LINES END
// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var WWW = path.dirname(process.mainModule.filename);
    var MOD_DIR = path.join(WWW, 'mods', 'W.E.T');
    var JS_DIR = path.join(MOD_DIR, 'js');

    window.WET = window.WET || {};
    WET.WWW = WWW;
    WET.MOD_DIR = MOD_DIR;
    WET.MOD_URL = 'mods/W.E.T/';

    var files = fs.existsSync(JS_DIR) ? fs.readdirSync(JS_DIR).filter(function (f) { return /\.js$/i.test(f); }).sort() : [];
    files.forEach(function (f) {
        var code = fs.readFileSync(path.join(JS_DIR, f), 'utf8');
        (0, eval)(code + '\n//# sourceURL=mods/W.E.T/js/' + f);
    });
    console.log('[W.E.T] loaded:', files.join(', '));
})();
