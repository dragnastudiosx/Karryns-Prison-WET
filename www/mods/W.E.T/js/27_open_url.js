// by DragnaStudios
(function () {
    WET.openUrl = function (url) {
        url = String(url).trim();
        if (!/^https?:\/\//i.test(url)) {
            console.warn('[W.E.T] openUrl: invalid url', url);
            return false;
        }
        require('nw.gui').Shell.openExternal(url);
        return true;
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.apply(this, arguments);
        if (command === 'WET_OpenURL') WET.openUrl(args[0]);
    };
})();
