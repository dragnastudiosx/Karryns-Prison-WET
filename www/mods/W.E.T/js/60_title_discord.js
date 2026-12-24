// by DragnaStudios
(function () {
    var D = WET.TitleDiscord = {
        URL: 'https://discord.com/invite/BwSUj44VEu',
        TEXT: 'W.E.T Discord'
    };

    var css = [
        '#wet-discord-tab {',
        '  position: fixed; right: 0; bottom: 0;',
        '  height: 34px; padding: 0 16px;',
        '  background: linear-gradient(90deg, #12051a 0%, #2d0a3f 55%, #55104f 100%);',
        '  border: 1px solid #6d2483; border-right: none; border-bottom: none;',
        '  border-left: 2px solid #f02fd8;',
        '  border-radius: 6px 0 0 0;',
        '  cursor: pointer; z-index: 99997;',
        '  display: none; align-items: center; justify-content: center;',
        '  user-select: none;',
        '  box-shadow: -2px -2px 12px rgba(240,47,216,0.22);',
        '  transition: background 0.15s, box-shadow 0.15s;',
        '}',
        '#wet-discord-tab span {',
        '  color: transparent; background: linear-gradient(90deg, #ff6bea 0%, #ff5fa0 50%, #c07bff 100%);',
        '  -webkit-background-clip: text; background-clip: text;',
        '  font-size: 13px; font-weight: 700;',
        "  font-family: 'Segoe UI', Arial, sans-serif; letter-spacing: 0.3px; line-height: 1;",
        '}',
        '#wet-discord-tab:hover {',
        '  background: linear-gradient(90deg, #1e082b 0%, #4a1066 55%, #8a1672 100%);',
        '  box-shadow: -4px -4px 18px rgba(240,47,216,0.4);',
        '  animation: wetDiscordPulse 0.85s ease-in-out infinite;',
        '}',
        '#wet-discord-tab:hover span { background: linear-gradient(90deg, #ffc2f8 0%, #ff9cc6 50%, #e0beff 100%); -webkit-background-clip: text; background-clip: text; }',
        '@keyframes wetDiscordPulse {',
        '  0%, 100% { box-shadow: -4px -4px 18px rgba(240,47,216,0.3); }',
        '  50% { box-shadow: -4px -4px 26px rgba(176,77,255,0.7); }',
        '}'
    ].join('\n');

    var tab = null;
    function ensureTab() {
        if (tab || typeof document === 'undefined' || !document.body) return tab;
        var style = document.createElement('style');
        style.id = 'wet-discord-style';
        style.textContent = css;
        document.head.appendChild(style);
        tab = document.createElement('div');
        tab.id = 'wet-discord-tab';
        var label = document.createElement('span');
        label.textContent = D.TEXT;
        tab.appendChild(label);
        tab.addEventListener('mousedown', function (e) { e.stopPropagation(); });
        tab.addEventListener('touchstart', function (e) { e.stopPropagation(); });
        tab.addEventListener('click', function (e) {
            e.stopPropagation();
            try { SoundManager.playOk(); } catch (err) {}
            WET.openUrl(D.URL);
        });
        document.body.appendChild(tab);
        return tab;
    }
    D.show = function (on) { var t = ensureTab(); if (t) t.style.display = on ? 'flex' : 'none'; };

    var _start = Scene_Title.prototype.start;
    Scene_Title.prototype.start = function () {
        _start.apply(this, arguments);
        D.show(true);
    };
    var _terminate = Scene_Title.prototype.terminate;
    Scene_Title.prototype.terminate = function () {
        _terminate.apply(this, arguments);
        D.show(false);
    };
    var _update = Scene_Title.prototype.update;
    Scene_Title.prototype.update = function () {
        _update.apply(this, arguments);
        var overlay = document.getElementById('drgn-tl-overlay') || document.querySelector('.drgn-tl-overlay');
        var hidden = !!(overlay && overlay.style.display && overlay.style.display !== 'none');
        if (tab) tab.style.visibility = hidden ? 'hidden' : 'visible';
    };
})();
