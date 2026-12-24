// by DragnaStudios
(function () {
    var TL = window.DRGN_TL;
    if (!TL) return;

    var OFFICIAL = { en: RemLanguageEN, ja: RemLanguageJP, es: RemLanguageSP, ru: RemLanguageRU, ko: RemLanguageKR, 'zh-CN': RemLanguageSCH, 'zh-TW': RemLanguageTCH };

    function active() { var s = TL.settings; return !!(s && s.started && s.enabled !== false); }

    function turnOff() {
        var s = TL.settings;
        s.enabled = false;
        s.prevGameLang = null;
        if (TL.saveSettings) TL.saveSettings(s);
        if (TL.stopTranslation) TL.stopTranslation();
    }

    function mismatch() {
        if (!active()) return false;
        var code = OFFICIAL[TL.settings.targetLang];
        var expected = code !== undefined ? code : RemLanguageEN;
        return ConfigManager.remLanguage !== expected;
    }

    var _setConfig = Window_Options.prototype.setConfigValue;
    Window_Options.prototype.setConfigValue = function (symbol, value) {
        var changed = symbol === 'remLanguage' && ConfigManager.remLanguage !== value;
        _setConfig.apply(this, arguments);
        if (changed && active()) turnOff();
    };

    var _titleCreate = Scene_Title.prototype.create;
    Scene_Title.prototype.create = function () {
        if (mismatch()) turnOff();
        _titleCreate.apply(this, arguments);
    };

    var _loadSuccess = Scene_Load.prototype.onLoadSuccess;
    Scene_Load.prototype.onLoadSuccess = function () {
        if (mismatch()) turnOff();
        _loadSuccess.apply(this, arguments);
    };
})();
