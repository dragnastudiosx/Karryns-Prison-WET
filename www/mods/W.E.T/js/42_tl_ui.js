// by DragnaStudios
(() => {
    'use strict';

    const PLUGIN_NAME   = 'DRGN_TranslationUI';
    const CACHE_FILE    = 'translation_cache.json';
    const SETTINGS_FILE = 'tl_settings.json';

    const isNwjs = typeof require !== 'undefined' && typeof process !== 'undefined';
    let fs, fPath, abs;
    if (isNwjs) {
        fs    = require('fs');
        fPath = require('path');
        abs   = r => fPath.join(WET.MOD_DIR, 'translator', r);
    }

    const C = window.DRGN_Core || null;

    const LANGUAGES = [
        { code:'auto',  name:'Super Translation',  super: true },
        { code:'af',    name:'Afrikaans'              },
        { code:'ar',    name:'Arabic'                 },
        { code:'hy',    name:'Armenian'               },
        { code:'az',    name:'Azerbaijani'            },
        { code:'be',    name:'Belarusian'             },
        { code:'bn',    name:'Bengali'                },
        { code:'bs',    name:'Bosnian'                },
        { code:'bg',    name:'Bulgarian'              },
        { code:'ca',    name:'Catalan'                },
        { code:'zh-CN', name:'Chinese (Simplified)'   },
        { code:'zh-TW', name:'Chinese (Traditional)'  },
        { code:'hr',    name:'Croatian'               },
        { code:'cs',    name:'Czech'                  },
        { code:'da',    name:'Danish'                 },
        { code:'nl',    name:'Dutch'                  },
        { code:'en',    name:'English'                },
        { code:'et',    name:'Estonian'               },
        { code:'tl',    name:'Filipino'               },
        { code:'fi',    name:'Finnish'                },
        { code:'fr',    name:'French'                 },
        { code:'gl',    name:'Galician'               },
        { code:'ka',    name:'Georgian'               },
        { code:'de',    name:'German'                 },
        { code:'el',    name:'Greek'                  },
        { code:'gu',    name:'Gujarati'               },
        { code:'he',    name:'Hebrew'                 },
        { code:'hi',    name:'Hindi'                  },
        { code:'hu',    name:'Hungarian'              },
        { code:'id',    name:'Indonesian'             },
        { code:'ga',    name:'Irish'                  },
        { code:'it',    name:'Italian'                },
        { code:'ja',    name:'Japanese'               },
        { code:'kn',    name:'Kannada'                },
        { code:'ko',    name:'Korean'                 },
        { code:'lv',    name:'Latvian'                },
        { code:'lt',    name:'Lithuanian'             },
        { code:'ms',    name:'Malay'                  },
        { code:'no',    name:'Norwegian'              },
        { code:'fa',    name:'Persian'                },
        { code:'pl',    name:'Polish'                 },
        { code:'pt',    name:'Portuguese'             },
        { code:'ro',    name:'Romanian'               },
        { code:'ru',    name:'Russian'                },
        { code:'sr',    name:'Serbian'                },
        { code:'sk',    name:'Slovak'                 },
        { code:'sl',    name:'Slovenian'              },
        { code:'es',    name:'Spanish'                },
        { code:'sw',    name:'Swahili'                },
        { code:'sv',    name:'Swedish'                },
        { code:'ta',    name:'Tamil'                  },
        { code:'te',    name:'Telugu'                 },
        { code:'th',    name:'Thai'                   },
        { code:'tr',    name:'Turkish'                },
        { code:'uk',    name:'Ukrainian'              },
        { code:'ur',    name:'Urdu'                   },
        { code:'vi',    name:'Vietnamese'             },
        { code:'cy',    name:'Welsh'                  },
    ];

    const DEFAULTS = {
        enabled: true, started: false, sourceLang: 'en', targetLang: 'es', fontFamily: '',
        provider: 'google',
        apiKey: '',
        apiUrl: '',
        aiModel: 'gpt-4o-mini',
        customMethod: 'POST',
        customBodyTemplate: '',
        customResponsePath: 'translatedText',
    };

    const PROVIDERS = [
        { id: 'google',         name: 'Google Translate',   desc: 'Free, no API key required. Used by default.', fields: [] },
        { id: 'libretranslate', name: 'LibreTranslate',      desc: 'Free/open-source. Self-hosted or public instance.', fields: ['apiUrl', 'apiKey'] },
        { id: 'deepl',          name: 'DeepL',                desc: 'High quality, requires a DeepL API key.', fields: ['apiKey', 'apiUrl'] },
        { id: 'openai',         name: 'AI (OpenAI-compatible)', desc: 'Uses an LLM to translate. Works with OpenAI or any compatible endpoint (local LLMs included).', fields: ['apiKey', 'apiUrl', 'aiModel'] },
        { id: 'custom',         name: 'Custom API',          desc: 'Connect your own translation endpoint.', fields: ['apiUrl', 'apiKey', 'customMethod', 'customBodyTemplate', 'customResponsePath'] },
    ];

    const CUSTOM_FONTS = [];

    function makeDisplayName(baseName) {
        if (/^MSGOTHIC$/i.test(baseName)) return 'MS Gothic';
        var n = baseName;
        n = n.replace(/\b(PT|MS)([A-Za-z])/g, '$1 $2');
        n = n.replace(/-?VariableFont[\w,]*/ig, ' Variable');
        n = n.replace(/([a-z])([A-Z])/g, '$1 $2');
        n = n.replace(/[_-]/g, ' ');
        n = n.replace(/\bRegular\b/g, '');
        n = n.replace(/\b[a-z]/g, function(c){ return c.toUpperCase(); });
        n = n.replace(/\bMs\b/g, 'MS').replace(/\bJp\b/g, 'JP').replace(/\bSc\b/g, 'SC');
        return n.replace(/\s+/g, ' ').trim();
    }

    function scanCustomFonts() {
        try {
            var list = null;
            if (window.ModLoader && ModLoader.listFiles) {
                list = ModLoader.listFiles('fonts/custom');
            } else if (isNwjs) {
                var dir = fPath.join(WET.MOD_DIR, 'fonts', 'custom');
                if (!fs.existsSync(dir)) return;
                list = fs.readdirSync(dir);
            }
            if (!list) return;
            var files = list.filter(function(f) {
                return /\.(ttf|otf|woff2?)$/i.test(f);
            });
            if (files.length === 0) return;
            var cssRules = '';
            for (var i = 0; i < files.length; i++) {
                var file = files[i];
                var baseName = file.replace(/\.[^.]+$/, '');
                var familyName = 'DRGNF_' + baseName.replace(/[^a-zA-Z0-9]/g, '_');
                var displayName = makeDisplayName(baseName);
                cssRules += "@font-face { font-family: '" + familyName + "'; src: url('" + fontUrl(file) + "'); font-display: swap; }\n";
                CUSTOM_FONTS.push({ file: file, familyName: familyName, displayName: displayName });
            }
            var st = document.createElement('style');
            st.textContent = cssRules;
            document.head.appendChild(st);
            console.log('[' + PLUGIN_NAME + '] Custom fonts registered: ' + CUSTOM_FONTS.length);
        } catch(e) {
            console.warn('[' + PLUGIN_NAME + '] Could not scan fonts/custom:', e.message || e);
        }
    }

    function fontUrl(file) {
        return WET.MOD_URL + 'fonts/custom/' + encodeURIComponent(file).replace(/'/g, '%27');
    }

    var _selectedFontFamily = '';

    function _applyFontLive() {
        try {
            if (typeof SceneManager === 'undefined' || !SceneManager._scene) return;
            var visited = new Set();
            (function walk(node) {
                if (!node || visited.has(node)) return;
                visited.add(node);
                if (typeof Window_Base !== 'undefined' && node instanceof Window_Base) {
                    if (typeof node.resetFontSettings === 'function') node.resetFontSettings();
                    if (typeof node.refresh === 'function') { try { node.refresh(); } catch(e) {} }
                }
                if (node.children) node.children.forEach(walk);
            })(SceneManager._scene);
        } catch (e) { console.warn('[' + PLUGIN_NAME + '] live font refresh failed:', e); }
    }

    function buildFontList(selectedFamily) {
        _selectedFontFamily = selectedFamily || '';
        var trigger     = document.getElementById('drgn-font-trigger');
        var triggerName = document.getElementById('drgn-font-trigger-name');
        var triggerBadge= document.getElementById('drgn-font-trigger-badge');
        if (!trigger) return;
        var items = [{ familyName: '', displayName: '\u2014 Default (game font)' }].concat(CUSTOM_FONTS);
        var current = items.find(function(f) { return f.familyName === _selectedFontFamily; })
                      || items[0];
        triggerName.textContent = current.displayName;
        if (current.familyName) {
            triggerBadge.style.fontFamily = "'" + current.familyName + "', sans-serif";
        } else {
            triggerBadge.style.fontFamily = '';
        }
        var drop = document.getElementById('drgn-font-dropdown');
        if (!drop) return;
        drop.innerHTML = '';
        items.forEach(function(font) {
            var item = document.createElement('div');
            item.className = 'drgn-font-item' + (font.familyName === _selectedFontFamily ? ' selected' : '');
            item.dataset.family = font.familyName;
            var nameSpan = document.createElement('span');
            nameSpan.textContent = font.displayName;
            var badge = document.createElement('span');
            badge.className = 'drgn-font-badge';
            badge.textContent = 'Aa';
            if (font.familyName) badge.style.fontFamily = "'" + font.familyName + "', sans-serif";
            item.appendChild(nameSpan);
            item.appendChild(badge);
            _addTapListener(item, function(e) {
                if (e && e.stopPropagation) e.stopPropagation();
                _selectedFontFamily = font.familyName;
                closeFontDropdown();
                buildFontList(_selectedFontFamily);
                updatePreview();
                var s = window.DRGN_TL.settings;
                s.fontFamily = _selectedFontFamily;
                saveSettings(s);
                _applyFontLive();
                if (window.DRGN_TL.loadFont) window.DRGN_TL.loadFont(_selectedFontFamily, _applyFontLive);
            });
            drop.appendChild(item);
        });
    }

    function getSelectedFont() { return _selectedFontFamily; }

    function openFontDropdown() {
        var trigger = document.getElementById('drgn-font-trigger');
        var drop    = document.getElementById('drgn-font-dropdown');
        if (!trigger || !drop) return;
        buildFontList(_selectedFontFamily);
        var rect = trigger.getBoundingClientRect();
        drop.style.width  = Math.max(260, rect.width) + 'px';
        drop.style.left   = rect.left + 'px';
        var spaceBelow = window.innerHeight - rect.bottom - 8;
        var dropH      = Math.min(220, drop.scrollHeight || 220);
        if (spaceBelow >= dropH || spaceBelow >= 160) {
            drop.style.top    = (rect.bottom + 4) + 'px';
            drop.style.bottom = '';
        } else {
            drop.style.bottom = (window.innerHeight - rect.top + 4) + 'px';
            drop.style.top    = '';
        }
        drop.style.display = 'block';
        trigger.classList.add('open');
        setTimeout(function() {
            var sel = drop.querySelector('.selected');
            if (sel) sel.scrollIntoView({ block: 'nearest' });
        }, 0);
    }

    function closeFontDropdown() {
        var trigger = document.getElementById('drgn-font-trigger');
        var drop    = document.getElementById('drgn-font-dropdown');
        if (drop)    drop.style.display = 'none';
        if (trigger) trigger.classList.remove('open');
    }

    function loadSettings() {
        try {
            if (isNwjs) return Object.assign({}, DEFAULTS, JSON.parse(fs.readFileSync(abs(SETTINGS_FILE), 'utf8')));
            var _ls = localStorage.getItem('DRGN_TL_settings');
            return Object.assign({}, DEFAULTS, _ls ? JSON.parse(_ls) : {});
        } catch (e) { return Object.assign({}, DEFAULTS); }
    }
    function saveSettings(s) {
        try {
            if (isNwjs) { fs.writeFileSync(abs(SETTINGS_FILE), JSON.stringify(s, null, 2), 'utf8'); return; }
            localStorage.setItem('DRGN_TL_settings', JSON.stringify(s));
        } catch (e) { console.warn(`[${PLUGIN_NAME}] Could not save settings.`); }
    }
    function deleteCache() {
        try {
            if (isNwjs) {
                try { fs.unlinkSync(abs(CACHE_FILE + '.tmp')); } catch (_) {}
                fs.unlinkSync(abs(CACHE_FILE));
                return;
            }
            localStorage.removeItem('DRGN_TL_cache');
            localStorage.removeItem('DRGN_TL_cache_exists');
        } catch (e) {  }
    }
    function cacheExists() {
        try {
            if (isNwjs) return fs.existsSync(abs(CACHE_FILE));
            return !!localStorage.getItem('DRGN_TL_cache') || localStorage.getItem('DRGN_TL_cache_exists') === '1';
        } catch (e) { return false; }
    }

    window.DRGN_TL = {
        settings:      loadSettings(),
        CACHE_FILE,
        saveSettings,
        deleteCache,
        _shouldPreload: null,
        showBootPanel:  null,
        showPanel:      null,
    };

    const css = `
    #drgn-tl-overlay {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.78);
        display: block;
        z-index: 99999;
        font-family: 'Segoe UI', system-ui, Arial, sans-serif;
    }

    #drgn-tl-card {
        background: linear-gradient(160deg, #150820 0%, #200b2f 60%, #320e36 100%);
        border: 1px solid #4a1c5c;
        border-radius: 10px;
        padding: 0;
        width: min(700px, 96vw);
        position: fixed;
        left: calc(50% - min(350px, 48vw));
        top: calc(50vh - 230px);
        cursor: default;
        box-shadow:
            0 0 0 1px rgba(240,47,216,0.12),
            0 0 30px rgba(240,47,216,0.08),
            0 20px 60px rgba(0,0,0,0.85);
        overflow: hidden;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        max-height: calc(100vh - 16px);
    }

    #drgn-tl-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 13px 14px 13px 20px;
        background: linear-gradient(90deg, #12051a 0%, #2d0a3f 55%, #55104f 100%);
        border-bottom: 1px solid #3a1648;
        cursor: grab;
        user-select: none;
        border-radius: 10px 10px 0 0;
    }
    #drgn-tl-header:active { cursor: grabbing; }

    #drgn-tl-header::after {
        content: '';
        position: absolute;
        left: 0; top: 46px;
        width: 100%; height: 2px;
        background: linear-gradient(90deg, #ff5ae6 0%, #ff4d8d 40%, #b44dff 75%, transparent 100%);
        opacity: 0.7;
        pointer-events: none;
    }

    #drgn-tl-title {
        color: transparent;
        background: linear-gradient(90deg, #ff6bea 0%, #ff5fa0 50%, #c07bff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        pointer-events: none;
    }

    #drgn-tl-title::before {
        content: '◉  ';
        font-size: 7px;
        vertical-align: middle;
        color: #b44dff;
        margin-right: 2px;
        opacity: 0.8;
    }

    #drgn-btn-close {
        background: transparent;
        border: 1px solid #4d1f60;
        border-radius: 5px;
        color: #a07fb8;
        font-size: 14px;
        width: 36px; height: 36px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
        flex-shrink: 0;
    }
    #drgn-btn-close:hover {
        background: rgba(240,47,216,0.12);
        border-color: #b44dff;
        color: #ff5ae6;
    }

    #drgn-btn-help, #drgn-btn-api {
        background: transparent;
        border: 1px solid #4d1f60;
        border-radius: 5px;
        color: #a07fb8;
        font-size: 15px;
        font-weight: 700;
        width: 36px; height: 36px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
        flex-shrink: 0;
    }
    #drgn-btn-help:hover, #drgn-btn-api:hover {
        background: rgba(240,47,216,0.12);
        border-color: #b44dff;
        color: #ff5ae6;
    }

    #drgn-tl-body {
        padding: 20px 22px 22px;
        overflow-y: auto;
        flex: 1;
        min-height: 0;
    }

    #drgn-tl-subtitle {
        color: #9c84ad;
        font-size: 12.5px;
        margin-bottom: 18px;
        letter-spacing: 0.05em;
    }

    .drgn-tl-cols {
        display: flex;
        gap: 14px;
        align-items: stretch;
        margin-bottom: 14px;
    }
    .drgn-tl-col {
        flex: 1;
        display: flex;
        flex-direction: column;
    }
    .drgn-tl-col label {
        color: #a88cba;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-bottom: 7px;
        padding-left: 2px;
    }

    #drgn-tl-mod-toggle-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
        padding: 9px 12px;
        background: #10061a;
        border: 1px solid #3c174b;
        border-radius: 6px;
    }
    .drgn-switch {
        position: relative;
        display: inline-block;
        width: 38px;
        height: 21px;
        flex-shrink: 0;
        cursor: pointer;
    }
    .drgn-switch input {
        opacity: 0;
        width: 0;
        height: 0;
    }
    .drgn-switch-slider {
        position: absolute;
        inset: 0;
        background: #2a1036;
        border: 1px solid #5a2470;
        border-radius: 21px;
        transition: background 0.15s, border-color 0.15s;
    }
    .drgn-switch-slider::before {
        content: '';
        position: absolute;
        width: 15px; height: 15px;
        left: 2px; top: 2px;
        background: #9a80ab;
        border-radius: 50%;
        transition: transform 0.18s, background 0.15s;
    }
    .drgn-switch input:checked + .drgn-switch-slider {
        background: #4a1066;
        border-color: #ff5ae6;
    }
    .drgn-switch input:checked + .drgn-switch-slider::before {
        transform: translateX(17px);
        background: #ff5ae6;
    }
    #drgn-mod-toggle-label {
        color: #cdb9da;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.02em;
        user-select: none;
    }
    #drgn-mod-toggle-label .drgn-mod-state { color: #937aa6; font-weight: 500; }
    #drgn-mod-toggle-row.on #drgn-mod-toggle-label .drgn-mod-state { color: #ff5ae6; }

    .drgn-lang-search-wrap {
        display: flex;
        flex-direction: column;
    }
    .drgn-lang-search {
        width: 100%;
        background: #0e0516;
        border: 1px solid #3c174b;
        border-bottom: 1px solid #2a1036;
        border-radius: 6px 6px 0 0;
        color: #c0a8d0;
        font-size: 13px;
        font-family: inherit;
        padding: 8px 10px;
        box-sizing: border-box;
        outline: none;
        min-height: 36px;
        transition: border-color 0.15s, color 0.12s, background 0.12s;
        caret-color: #ff5ae6;
        -webkit-appearance: none;
        appearance: none;
        display: block;
    }
    .drgn-lang-search::placeholder { color: #6d5580; font-style: italic; font-size: 11.5px; }
    .drgn-lang-search:focus { border-color: #8a2a9c; border-bottom-color: #2a1036; color: #f3dcff; background: #14081e; }
    .drgn-lang-search-wrap .drgn-tl-list { border-top: none; border-radius: 0 0 6px 6px; }

    .drgn-tl-list {
        background: #10061a;
        border: 1px solid #3c174b;
        border-radius: 6px;
        height: 148px;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: #8a2a9c #10061a;
    }
    .drgn-tl-list::-webkit-scrollbar { width: 5px; }
    .drgn-tl-list::-webkit-scrollbar-track { background: transparent; }
    .drgn-tl-list::-webkit-scrollbar-thumb {
        background: #8a2a9c;
        border-radius: 3px;
    }
    .drgn-tl-item {
        padding: 6px 12px;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        color: #b09ac0;
        font-size: 13.5px;
        transition: background 0.08s, color 0.08s;
        user-select: none;
        border-bottom: 1px solid transparent;
        min-height: 36px;
    }
    .drgn-tl-item:hover {
        background: #2a1038;
        color: #f3dcff;
        border-bottom-color: #33143f;
    }
    .drgn-tl-item.selected {
        background: linear-gradient(90deg, #4a0f52 0%, #3a0d4c 100%);
        color: #ff5ae6;
        border-bottom-color: #5a1c6e;
    }
    .drgn-tl-item .code {
        color: #6f4f86;
        font-size: 11px;
        font-family: 'Consolas', monospace;
        opacity: 1;
    }
    .drgn-tl-item.selected .code { color: #d07ae0; }
    .drgn-tl-item:hover .code { color: #b58cc8; }

    .drgn-tl-item.super-tl {
        color: #b070e0;
        border-bottom: 1px solid #1e1428;
        background: #100c18;
        font-weight: 700;
        letter-spacing: 0.03em;
    }
    .drgn-tl-item.super-tl:hover {
        background: #18102a;
        color: #d090ff;
        border-bottom-color: #2a1a40;
    }
    .drgn-tl-item.super-tl.selected {
        background: #160e2a;
        color: #cc88ff;
        border-bottom-color: #2a1850;
    }
    .drgn-tl-item.super-tl .code { color: #5a3080; }
    .drgn-tl-item.super-tl.selected .code { color: #8040c0; }
    .drgn-tl-item.super-tl:hover .code { color: #7050a0; }

    .drgn-tl-arrow {
        display: flex;
        align-items: center;
        justify-content: center;
        padding-top: 24px;
        color: #6f4f86;
        font-size: 18px;
        flex-shrink: 0;
    }

    #drgn-tl-preview {
        margin-bottom: 10px;
        padding: 10px 14px 13px;
        border-top: 1px solid #33143f;
        border-bottom: 1px solid #33143f;
    }
    .drgn-prev-dir {
        text-align: center;
        font-size: 10.5px;
        color: #8a7099;
        letter-spacing: 0.04em;
        margin-bottom: 8px;
    }
    .drgn-prev-dir span { color: #ff6bbf; font-weight: 600; }
    #drgn-prev-sample {
        text-align: center;
        font-size: 17px;
        color: #9c84ad;
        min-height: 26px;
        letter-spacing: 0.02em;
        transition: color 0.3s;
        line-height: 1.5;
        padding: 4px 4px;
        word-break: break-word;
    }

    #drgn-tl-font-row {
        margin-bottom: 10px;
    }
    #drgn-tl-font-row > label {
        display: block;
        color: #a88cba;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-bottom: 5px;
        padding-left: 2px;
    }
    #drgn-font-trigger {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #10061a;
        border: 1px solid #3c174b;
        border-radius: 6px;
        color: #b09ac0;
        font-size: 14px;
        padding: 7px 12px 7px 14px;
        cursor: pointer;
        font-family: inherit;
        text-align: left;
        transition: background 0.08s, border-color 0.12s, color 0.08s;
        min-height: 36px;
        box-sizing: border-box;
        user-select: none;
        gap: 6px;
    }
    #drgn-font-trigger:hover { background: #2a1038; color: #f3dcff; border-color: #6f4f86; }
    #drgn-font-trigger.open { border-color: #ff5ae6; color: #ff5ae6; background: #3a0d4c; }
    #drgn-font-trigger-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; }
    #drgn-font-trigger-badge {
        font-size: 13px;
        color: #6f4f86;
        flex-shrink: 0;
        line-height: 1;
        pointer-events: none;
    }
    #drgn-font-trigger.open #drgn-font-trigger-badge { color: #d07ae0; }
    #drgn-font-trigger-arrow {
        color: #6f4f86;
        font-size: 9px;
        flex-shrink: 0;
        transition: transform 0.15s, color 0.12s;
        pointer-events: none;
        line-height: 1;
    }
    #drgn-font-trigger.open #drgn-font-trigger-arrow { transform: rotate(180deg); color: #ff6bbf; }
    #drgn-font-dropdown {
        position: fixed;
        z-index: 100003;
        background: #170a20;
        border: 1px solid #4d1f60;
        border-radius: 8px;
        box-shadow: 0 10px 36px rgba(0,0,0,0.88), 0 0 0 1px rgba(240,47,216,0.10);
        max-height: 220px;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: #8a2a9c #170a20;
        display: none;
        min-width: 220px;
    }
    #drgn-font-dropdown::-webkit-scrollbar { width: 5px; }
    #drgn-font-dropdown::-webkit-scrollbar-track { background: transparent; }
    #drgn-font-dropdown::-webkit-scrollbar-thumb { background: #8a2a9c; border-radius: 3px; }
    .drgn-font-item {
        padding: 4px 10px 4px 12px;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        color: #b09ac0;
        font-size: 12px;
        transition: background 0.08s, color 0.08s;
        user-select: none;
        min-height: 28px;
        border-bottom: 1px solid #2a1036;
        box-sizing: border-box;
    }
    .drgn-font-item:last-child { border-bottom: none; }
    .drgn-font-item:hover { background: #2a1038; color: #f3dcff; }
    .drgn-font-item.selected { background: #3a0d4c; color: #ff5ae6; }
    .drgn-font-badge {
        font-size: 12px;
        color: #6f4f86;
        flex-shrink: 0;
        margin-left: 8px;
        line-height: 1;
        pointer-events: none;
    }
    .drgn-font-item.selected .drgn-font-badge { color: #d07ae0; }

    .drgn-tl-buttons {
        display: grid;
        grid-template-columns: 2fr 1.4fr 1.4fr;
        gap: 8px;
        margin-top: 2px;
    }
    .drgn-tl-btn {
        padding: 10px 8px;
        border: 1px solid #3c174b;
        border-radius: 6px;
        background: #150920;
        color: #937aa6;
        font-size: 13px;
        font-weight: 500;
        font-family: inherit;
        cursor: pointer;
        text-align: center;
        transition: background 0.12s, border-color 0.12s, color 0.12s;
        user-select: none;
        letter-spacing: 0.02em;
        min-height: 44px;
    }
    .drgn-tl-btn:hover {
        background: #2a1038;
        border-color: #6f4f86;
        color: #f3dcff;
    }
    .drgn-tl-btn.primary {
        background: linear-gradient(90deg, #3a0d55 0%, #7a1470 100%);
        border-color: #d02fc4;
        color: #ffd6fa;
        font-weight: 700;
        letter-spacing: 0.04em;
    }
    .drgn-tl-btn.primary:hover {
        background: linear-gradient(90deg, #55137a 0%, #a81c94 100%);
        color: #fff;
        border-color: #ff5ae6;
        box-shadow: 0 0 12px rgba(240,47,216,0.15);
    }
    .drgn-tl-btn.danger { color: #a5809c; border-color: #2a1036; }
    .drgn-tl-btn.danger:hover {
        background: #1c0a0a;
        border-color: #7a2020;
        color: #cc5050;
    }

    #drgn-tl-confirm {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.80);
        z-index: 100001;
        font-family: 'Segoe UI', system-ui, Arial, sans-serif;
    }
    #drgn-tl-confirm-box {
        background: linear-gradient(160deg, #150820 0%, #200b2f 60%, #320e36 100%);
        border: 1px solid #4d1f60;
        border-top: 3px solid #ff5ae6;
        border-radius: 10px;
        padding: 32px 36px 26px;
        text-align: center;
        width: 360px;
        box-shadow: 0 0 0 1px rgba(240,47,216,0.10), 0 24px 60px rgba(0,0,0,0.9);
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 100002;
    }
    #drgn-tl-confirm-icon {
        font-size: 28px;
        margin-bottom: 14px;
        line-height: 1;
    }
    #drgn-tl-confirm-msg {
        color: #e6d6f0;
        font-size: 13.5px;
        line-height: 1.7;
        margin-bottom: 24px;
        white-space: pre-line;
    }
    .drgn-tl-confirm-btns {
        display: flex;
        gap: 10px;
        justify-content: center;
    }
    .drgn-tl-confirm-btns button {
        padding: 10px 32px;
        border-radius: 6px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.12s;
        letter-spacing: 0.03em;
        min-height: 44px;
    }
    #drgn-tl-yes {
        background: linear-gradient(90deg, #3a0d55 0%, #7a1470 100%);
        border: 1px solid #d02fc4;
        color: #ffd6fa;
    }
    #drgn-tl-yes:hover { background: linear-gradient(90deg, #55137a 0%, #a81c94 100%); border-color: #ff5ae6; box-shadow: 0 0 10px rgba(240,47,216,0.2); }
    #drgn-tl-no {
        background: #150920;
        border: 1px solid #4a1c5c;
        color: #9c84ad;
    }
    #drgn-tl-no:hover { background: #2a1038; color: #d8c4e6; border-color: #6f4f86; }

    #drgn-tl-icon {
        position: fixed;
        right: 0; top: 50%;
        transform: translateY(-50%);
        width: 36px; height: 70px;
        background: linear-gradient(180deg, #12051a 0%, #2d0a3f 55%, #55104f 100%);
        border: 1px solid #6d2483;
        border-right: none;
        border-left: 2px solid #f02fd8;
        border-radius: 6px 0 0 6px;
        cursor: pointer;
        z-index: 99998;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        gap: 2px;
        transition: background 0.15s, width 0.15s, box-shadow 0.15s;
        user-select: none;
        box-shadow: -2px 0 12px rgba(240,47,216,0.22);
    }
    #drgn-tl-icon:hover {
        background: linear-gradient(180deg, #1e082b 0%, #4a1066 55%, #8a1672 100%);
        width: 36px;
        box-shadow: -4px 0 18px rgba(240,47,216,0.4);
    }
    #drgn-tl-icon span {
        color: transparent;
        background: linear-gradient(135deg, #ff6bea 0%, #ff5fa0 50%, #c07bff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        font-size: 12px;
        font-weight: 700;
        font-family: 'Segoe UI', Arial, sans-serif;
        line-height: 1;
        letter-spacing: 0;
    }
    #drgn-tl-icon:hover span {
        background: linear-gradient(135deg, #ffc2f8 0%, #ff9cc6 50%, #e0beff 100%);
        -webkit-background-clip: text;
        background-clip: text;
    }

    @keyframes drgnPatreonGlow {
        0%,100% { color: #e03fd0; text-shadow: 0 0 6px rgba(240,47,216,0.3), 0 0 14px rgba(160,60,255,0.15); }
        50%      { color: #ff5ae6; text-shadow: 0 0 12px rgba(240,47,216,0.75), 0 0 28px rgba(160,60,255,0.45), 0 0 48px rgba(240,47,216,0.2); }
    }
    #drgn-tl-patreon {
        display: block;
        text-align: center;
        margin-top: 14px;
        font-size: 12.5px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #e03fd0;
        cursor: pointer;
        text-decoration: none;
        user-select: none;
        animation: drgnPatreonGlow 2s ease-in-out infinite;
    }
    #drgn-tl-patreon:hover {
        text-decoration: none;
    }
    #drgn-tl-patreon::before {
        content: '♥  ';
        font-size: 10px;
        vertical-align: middle;
        opacity: 0.9;
    }

    @keyframes drgnCardIn {
        from { opacity: 0; transform: scale(0.96) translateY(-10px); }
        to   { opacity: 1; transform: scale(1)    translateY(0);     }
    }
    @keyframes drgnCardOut {
        from { opacity: 1; transform: scale(1)    translateY(0);  }
        to   { opacity: 0; transform: scale(0.96) translateY(-6px); }
    }
    @keyframes drgnOverlayIn {
        from { opacity: 0; }
        to   { opacity: 1; }
    }
    #drgn-tl-overlay.entering {
        animation: drgnOverlayIn 0.18s ease forwards;
    }
    #drgn-tl-card.entering {
        animation: drgnCardIn 0.22s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
    }

    .drgn-tl-btn:active  { transform: scale(0.96); }
    #drgn-btn-translate:active { box-shadow: 0 0 18px rgba(240,47,216,0.3); }

    @keyframes drgnPrimaryPulse {
        0%,100% { box-shadow: 0 0 0px rgba(240,47,216,0); }
        50%      { box-shadow: 0 0 14px rgba(240,47,216,0.22); }
    }
    .drgn-tl-btn.primary {
        animation: drgnPrimaryPulse 2.6s ease-in-out infinite;
    }
    .drgn-tl-btn.primary:hover { animation: none; }

    @keyframes drgnBtnFlash {
        0%   { background: #1a3a00; border-color: #44aa00; color: #88ee44; }
        70%  { background: #1a3a00; border-color: #44aa00; color: #88ee44; }
        100% { background: ''; border-color: ''; color: ''; }
    }
    .drgn-btn-flashed {
        animation: drgnBtnFlash 1.5s ease forwards !important;
    }

    #drgn-cursor-glow {
        position: absolute;
        width: 260px; height: 260px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(240,47,216,0.065) 0%, transparent 62%);
        pointer-events: none;
        transform: translate(-50%, -50%);
        opacity: 0;
        z-index: 0;
        transition: opacity 0.35s;
        top: 0; left: 0;
        will-change: top, left;
    }

    .drgn-tl-btn { overflow: hidden; position: relative; }
    .drgn-ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(240,47,216,0.24);
        transform: scale(0);
        animation: drgnRipplePop 0.55s ease-out forwards;
        pointer-events: none;
    }
    @keyframes drgnRipplePop {
        to { transform: scale(5); opacity: 0; }
    }
    .drgn-tl-btn.primary .drgn-ripple { background: rgba(255,140,240,0.28); }
    .drgn-tl-btn.danger  .drgn-ripple { background: rgba(210,60,60,0.28); }

    @keyframes drgnHeartbeat {
        0%,100% { box-shadow: 0 0 0 1px rgba(240,47,216,0.12), 0 0 30px rgba(240,47,216,0.08), 0 20px 60px rgba(0,0,0,0.85); }
        10%     { box-shadow: 0 0 0 2px rgba(240,47,216,0.58), 0 0 48px rgba(240,47,216,0.32), 0 20px 60px rgba(0,0,0,0.85); }
        22%     { box-shadow: 0 0 0 1px rgba(240,47,216,0.13), 0 0 26px rgba(240,47,216,0.06), 0 20px 60px rgba(0,0,0,0.85); }
        36%     { box-shadow: 0 0 0 1px rgba(240,47,216,0.28), 0 0 36px rgba(240,47,216,0.15), 0 20px 60px rgba(0,0,0,0.85); }
        50%     { box-shadow: 0 0 0 1px rgba(240,47,216,0.10), 0 0 26px rgba(240,47,216,0.05), 0 20px 60px rgba(0,0,0,0.85); }
    }
    #drgn-tl-card.beating {
        animation: drgnHeartbeat 2.2s ease-in-out infinite;
    }

    .drgn-eq {
        display: flex; gap: 2.5px; align-items: flex-end;
        height: 14px; margin-right: 10px; opacity: 0.55; flex-shrink: 0;
    }
    .drgn-eq-bar {
        width: 3px; border-radius: 2px 2px 0 0;
        background: linear-gradient(180deg, #ff5ae6, #8a2ad0);
        animation-timing-function: ease-in-out;
        animation-iteration-count: infinite;
    }
    @keyframes drgnEqA { 0%,100%{height:3px}  50%{height:13px} }
    @keyframes drgnEqB { 0%,100%{height:9px}  50%{height:3px}  }
    @keyframes drgnEqC { 0%,100%{height:4px}  50%{height:12px} }
    @keyframes drgnEqD { 0%,100%{height:11px} 50%{height:4px}  }
    @keyframes drgnEqE { 0%,100%{height:3px}  50%{height:10px} }
    @keyframes drgnEqF { 0%,100%{height:7px}  50%{height:2px}  }

    @keyframes drgnOrbFloat {
        0%,100% { transform: translate(0,0) scale(1);               opacity: 0.18; }
        50%     { transform: translate(0,var(--dy,-26px)) scale(1.1); opacity: 0.42; }
    }
    .drgn-amb-orb {
        position: absolute;
        border-radius: 50%;
        pointer-events: none;
        background: radial-gradient(circle, rgba(240,47,216,0.65) 0%, transparent 70%);
        animation: drgnOrbFloat var(--d,5s) ease-in-out infinite;
        animation-delay: var(--dl,0s);
    }

    @keyframes drgnTitleGlitch {
        0%   { text-shadow: none;                            transform: none; }
        20%  { text-shadow: -3px 0 #ff2200, 3px 0 #00ccff; transform: skewX(-3deg) translateX(2px); }
        40%  { text-shadow:  3px 0 #ff2200,-2px 0 #00ccff; transform: skewX(2deg) translateX(-2px); }
        60%  { text-shadow: none;                            transform: skewX(-1deg); }
        80%  { text-shadow: -1px 0 rgba(255,34,0,0.6);      transform: none; }
        100% { text-shadow: none;                            transform: none; }
    }
    #drgn-tl-title.glitching {
        color: #ff5ae6;
        background: none;
        animation: drgnTitleGlitch 0.24s steps(1,end) forwards;
    }

    @keyframes drgnItemPop {
        0%   { background: rgba(240,47,216,0.30); color: #ffd0f8; filter: brightness(1.45); }
        40%  { background: rgba(240,47,216,0.14); color: #ff9cee; filter: brightness(1.15); }
        100% { background: transparent;          color: inherit;  filter: brightness(1);   }
    }
    .drgn-item-pop { animation: drgnItemPop 0.38s ease-out forwards; }

    #drgn-tl-overlay::before {
        content: '';
        position: absolute; top: 0; left: 0; right: 0; bottom: 0;
        background-image: repeating-linear-gradient(
            0deg, transparent, transparent 3px,
            rgba(0,0,0,0.05) 3px, rgba(0,0,0,0.05) 4px
        );
        pointer-events: none;
        z-index: 0;
    }

    @keyframes drgnIconPulse {
        0%,100% { box-shadow: -2px 0 12px rgba(240,47,216,0.25); border-left-color: #f02fd8; }
        50%     { box-shadow: -5px 0 24px rgba(176,77,255,0.7); border-left-color: #ff8cf0; }
    }
    #drgn-tl-icon:hover { animation: drgnIconPulse 0.85s ease-in-out infinite; transition: background 0.15s; }


    #drgn-help-overlay {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.88);
        z-index: 100010;
        font-family: 'Segoe UI', system-ui, Arial, sans-serif;
        display: none;
        overflow-y: auto;
    }
    #drgn-help-card {
        background: linear-gradient(160deg, #150820 0%, #200b2f 60%, #320e36 100%);
        border: 1px solid #4a1c5c;
        border-top: 3px solid #ff5ae6;
        border-radius: 10px;
        width: min(560px, 94vw);
        margin: 30px auto;
        box-shadow: 0 0 0 1px rgba(240,47,216,0.12), 0 20px 60px rgba(0,0,0,0.85);
        overflow: hidden;
        animation: drgnCardIn 0.22s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
    }
    #drgn-help-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px 14px 22px;
        background: linear-gradient(90deg, #12051a 0%, #2d0a3f 55%, #55104f 100%);
        border-bottom: 1px solid #3a1648;
    }
    #drgn-help-title {
        color: transparent;
        background: linear-gradient(90deg, #ff6bea 0%, #ff5fa0 50%, #c07bff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.08em;
    }
    #drgn-help-close {
        background: transparent;
        border: 1px solid #4d1f60;
        border-radius: 5px;
        color: #a07fb8;
        font-size: 14px;
        width: 38px; height: 38px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
    }
    #drgn-help-close:hover {
        background: rgba(240,47,216,0.12);
        border-color: #b44dff;
        color: #ff5ae6;
    }
    #drgn-help-body {
        padding: 24px 26px 30px;
        color: #cdb9da;
        font-size: 13.5px;
        line-height: 1.75;
    }
    #drgn-help-body h3 {
        color: #ff5ae6;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.06em;
        margin: 22px 0 10px;
        padding-bottom: 6px;
        border-bottom: 1px solid #33143f;
    }
    #drgn-help-body h3:first-child { margin-top: 0; }
    .help-step {
        display: flex;
        gap: 10px;
        margin: 8px 0;
        align-items: flex-start;
    }
    .help-num {
        background: #2d0a3f;
        border: 1px solid #4a1066;
        color: #ff5ae6;
        font-size: 12px;
        font-weight: 700;
        width: 24px; height: 24px;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
        margin-top: 2px;
    }
    .help-text { flex: 1; }
    .help-warn {
        background: #2a0d30;
        border: 1px solid #5a1c6e;
        border-left: 3px solid #ff5ae6;
        border-radius: 6px;
        padding: 14px 16px;
        margin: 18px 0 8px;
        color: #ecc6ee;
        font-size: 13px;
        line-height: 1.7;
    }
    .help-tip {
        background: #0e1418;
        border: 1px solid #1e2e38;
        border-left: 3px solid #4a9aff;
        border-radius: 6px;
        padding: 14px 16px;
        margin: 14px 0 8px;
        color: #90b0d0;
        font-size: 13px;
        line-height: 1.7;
    }
    .help-footer {
        text-align: center;
        color: #9c84ad;
        font-size: 12px;
        margin-top: 22px;
        letter-spacing: 0.04em;
    }
    #drgn-help-loading {
        text-align: center;
        color: #9c84ad;
        font-size: 12px;
        padding: 6px 0 0;
        min-height: 18px;
        font-style: italic;
    }

    #drgn-api-overlay {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.88);
        z-index: 100020;
        font-family: 'Segoe UI', system-ui, Arial, sans-serif;
        display: none;
        overflow-y: auto;
    }
    #drgn-api-card {
        background: linear-gradient(160deg, #150820 0%, #200b2f 60%, #320e36 100%);
        border: 1px solid #4a1c5c;
        border-top: 3px solid #ff5ae6;
        border-radius: 10px;
        width: min(620px, 94vw);
        margin: 30px auto;
        box-shadow: 0 0 0 1px rgba(240,47,216,0.12), 0 20px 60px rgba(0,0,0,0.85);
        overflow: hidden;
        animation: drgnCardIn 0.22s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
    }
    #drgn-api-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px 14px 22px;
        background: linear-gradient(90deg, #12051a 0%, #2d0a3f 55%, #55104f 100%);
        border-bottom: 1px solid #3a1648;
    }
    #drgn-api-title {
        color: transparent;
        background: linear-gradient(90deg, #ff6bea 0%, #ff5fa0 50%, #c07bff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.08em;
    }
    #drgn-api-close {
        background: transparent;
        border: 1px solid #4d1f60;
        border-radius: 5px;
        color: #a07fb8;
        font-size: 14px;
        width: 38px; height: 38px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
    }
    #drgn-api-close:hover {
        background: rgba(240,47,216,0.12);
        border-color: #b44dff;
        color: #ff5ae6;
    }
    #drgn-api-body {
        padding: 20px 24px 26px;
        color: #cdb9da;
        font-size: 13px;
        line-height: 1.6;
        max-height: 72vh;
        overflow-y: auto;
    }
    #drgn-api-provider-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 16px;
    }
    .drgn-api-provider-item {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 10px 14px;
        border: 1px solid #3c174b;
        border-radius: 7px;
        cursor: pointer;
        background: #170a22;
        transition: background 0.15s, border-color 0.15s;
    }
    .drgn-api-provider-item:hover { border-color: #8a2a9c; }
    .drgn-api-provider-item.selected {
        border-color: #ff5ae6;
        background: rgba(240,47,216,0.08);
    }
    .drgn-api-provider-name {
        color: #f3e6fa;
        font-size: 13.5px;
        font-weight: 700;
    }
    .drgn-api-provider-item.selected .drgn-api-provider-name { color: #ff5ae6; }
    .drgn-api-provider-desc {
        color: #9c84ad;
        font-size: 11.5px;
    }
    #drgn-api-fields {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin: 14px 0;
        padding-top: 14px;
        border-top: 1px solid #33143f;
    }
    .drgn-api-field label {
        display: block;
        color: #d8c4e6;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.04em;
        margin-bottom: 4px;
        text-transform: uppercase;
    }
    .drgn-api-field input,
    .drgn-api-field select,
    .drgn-api-field textarea {
        width: 100%;
        box-sizing: border-box;
        background: #0e0516;
        border: 1px solid #3c174b;
        border-radius: 6px;
        color: #f3e6fa;
        font-size: 13px;
        font-family: inherit;
        padding: 8px 10px;
        outline: none;
        transition: border-color 0.15s;
    }
    .drgn-api-field textarea { resize: vertical; min-height: 54px; }
    .drgn-api-field input:focus,
    .drgn-api-field select:focus,
    .drgn-api-field textarea:focus { border-color: #ff5ae6; }
    .drgn-api-field .drgn-api-hint {
        color: #8a7099;
        font-size: 11px;
        margin-top: 3px;
    }
    #drgn-api-actions {
        display: flex;
        gap: 10px;
        margin-top: 16px;
        flex-wrap: wrap;
    }
    #drgn-api-test-result {
        font-size: 12px;
        padding: 8px 12px;
        border-radius: 6px;
        margin-top: 10px;
        display: none;
    }
    #drgn-api-test-result.ok  { display: block; background: rgba(60,180,90,0.12); border: 1px solid rgba(60,180,90,0.4); color: #7fe0a0; }
    #drgn-api-test-result.err { display: block; background: rgba(220,60,60,0.12); border: 1px solid rgba(220,60,60,0.4); color: #ff9090; }
    #drgn-api-test-result.pending { display: block; background: rgba(240,47,216,0.10); border: 1px solid rgba(240,47,216,0.35); color: #ffd0f8; }


    `;

    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    scanCustomFonts();

    const overlay = document.createElement('div');
    overlay.id = 'drgn-tl-overlay';
    overlay.style.display = 'none';

    const card = document.createElement('div');
    card.id = 'drgn-tl-card';
    card.innerHTML = `
        <div id="drgn-tl-header">
            <div id="drgn-tl-title">Dragna Translation Mod</div>
            <div style="display:flex;gap:8px;align-items:center">
                <button id="drgn-btn-api" title="Translation API Settings">\u2699</button>
                <button id="drgn-btn-help" title="Help / Tutorial">?</button>
                <button id="drgn-btn-close">\u2715</button>
            </div>
        </div>
        <div id="drgn-tl-body">
            <div id="drgn-tl-subtitle">Select source and target languages, then choose an action below.</div>
            <div id="drgn-tl-mod-toggle-row">
                <label class="drgn-switch">
                    <input type="checkbox" id="drgn-mod-toggle">
                    <span class="drgn-switch-slider"></span>
                </label>
                <span id="drgn-mod-toggle-label">Translation Mod: <span class="drgn-mod-state">Off</span></span>
            </div>
            <div class="drgn-tl-cols">
                <div class="drgn-tl-col">
                    <label>FROM (source)</label>
                    <div id="drgn-tl-src-wrap"></div>
                </div>
                <div class="drgn-tl-arrow">\u2192</div>
                <div class="drgn-tl-col">
                    <label>TO (translate into)</label>
                    <div id="drgn-tl-tgt-wrap"></div>
                </div>
            </div>
            <div id="drgn-tl-font-row">
                <label>Game Font <span style="color:#8a7099;font-weight:400">\u2014 select to apply in-game</span></label>
                <button id="drgn-font-trigger" type="button">
                    <span id="drgn-font-trigger-name">\u2014 Default (game font)</span>
                    <span id="drgn-font-trigger-badge" class="drgn-font-badge">Aa</span>
                    <span id="drgn-font-trigger-arrow">\u25BC</span>
                </button>
            </div>
            <div id="drgn-tl-preview"></div>
            <div class="drgn-tl-buttons">
                <button class="drgn-tl-btn primary" id="drgn-btn-translate">\u25B6 Translate</button>
                <button class="drgn-tl-btn"         id="drgn-btn-none">\u2715 No Translation</button>
                <button class="drgn-tl-btn danger"  id="drgn-btn-clear">\uD83D\uDDD1 Clear Cache</button>
            </div>
            <span id="drgn-tl-patreon">DragnaStudios Patreon</span>
        </div>
    `;
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const confirmOverlay = document.createElement('div');
    confirmOverlay.id = 'drgn-tl-confirm';
    confirmOverlay.style.display = 'none';
    confirmOverlay.innerHTML = `
        <div id="drgn-tl-confirm-box">
            <div id="drgn-tl-confirm-icon"></div>
            <div id="drgn-tl-confirm-msg"></div>
            <div class="drgn-tl-confirm-btns">
                <button id="drgn-tl-yes">\u2714 Accept</button>
                <button id="drgn-tl-no">Cancel</button>
            </div>
        </div>
    `;
    document.body.appendChild(confirmOverlay);

    const fontDropdown = document.createElement('div');
    fontDropdown.id = 'drgn-font-dropdown';
    document.body.appendChild(fontDropdown);

    fontDropdown.addEventListener('wheel', function(e) {
        e.preventDefault();
        e.stopPropagation();
        fontDropdown.scrollTop += e.deltaY > 0 ? 60 : -60;
    }, { passive: false });

    document.addEventListener('click', function(e) {
        var trigger = document.getElementById('drgn-font-trigger');
        var drop    = document.getElementById('drgn-font-dropdown');
        if (!drop || drop.style.display === 'none') return;
        if (trigger && trigger.contains(e.target)) return;
        if (drop.contains(e.target)) return;
        closeFontDropdown();
    }, true);

    const icon = document.createElement('div');
    icon.id = 'drgn-tl-icon';
    icon.style.display = 'none';
    icon.innerHTML = '<span>T</span><span>L</span>';
    document.body.appendChild(icon);

    const helpOverlay = document.createElement('div');
    helpOverlay.id = 'drgn-help-overlay';
    helpOverlay.innerHTML = `
        <div id="drgn-help-card">
            <div id="drgn-help-header">
                <div id="drgn-help-title">\uD83D\uDCD6 Help & Tutorial</div>
                <button id="drgn-help-close">\u2715</button>
            </div>
            <div id="drgn-help-body">
                <div id="drgn-help-content"></div>
                <div id="drgn-help-loading"></div>
            </div>
        </div>
    `;
    document.body.appendChild(helpOverlay);

    _addTapListener(document.getElementById('drgn-help-close'), function() {
        helpOverlay.style.display = 'none';
    });
    helpOverlay.addEventListener('click', function(e) {
        if (e.target === helpOverlay) helpOverlay.style.display = 'none';
    });

    const apiOverlay = document.createElement('div');
    apiOverlay.id = 'drgn-api-overlay';
    apiOverlay.innerHTML = `
        <div id="drgn-api-card">
            <div id="drgn-api-header">
                <div id="drgn-api-title">\u2699 Translation API Settings</div>
                <button id="drgn-api-close">\u2715</button>
            </div>
            <div id="drgn-api-body">
                <div style="color:#9c84ad;font-size:12px;margin-bottom:10px">
                    Choose which service performs the translation. Google Translate works out of the box for free.
                    Pick another provider if translations are failing or you want higher quality / AI-based translation.
                </div>
                <div id="drgn-api-provider-list"></div>
                <div id="drgn-api-fields"></div>
                <div id="drgn-api-actions">
                    <button class="drgn-tl-btn" id="drgn-api-test">\u26A1 Test Connection</button>
                    <button class="drgn-tl-btn primary" id="drgn-api-save">\u2714 Save</button>
                </div>
                <div id="drgn-api-test-result"></div>
            </div>
        </div>
    `;
    document.body.appendChild(apiOverlay);

    var API_FIELD_DEFS = {
        apiUrl: { label: 'API URL', type: 'text', placeholder: '(provider default)' },
        apiKey: { label: 'API Key', type: 'password', placeholder: 'Paste your API key\u2026' },
        aiModel: { label: 'Model', type: 'text', placeholder: 'gpt-4o-mini' },
        customMethod: { label: 'HTTP Method', type: 'select', options: ['POST', 'GET'] },
        customBodyTemplate: { label: 'Request Body Template (JSON)', type: 'textarea', placeholder: '{"q":"{{TEXT}}","source":"{{SOURCE}}","target":"{{TARGET}}"}' },
        customResponsePath: { label: 'Response Path (dot notation)', type: 'text', placeholder: 'translatedText' },
    };

    var _apiSelectedProvider = 'google';
    var _apiFieldValues = {};

    function _apiProviderInfo(id) {
        for (var i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i].id === id) return PROVIDERS[i];
        return PROVIDERS[0];
    }

    function _renderApiProviderList() {
        var listEl = document.getElementById('drgn-api-provider-list');
        listEl.innerHTML = '';
        PROVIDERS.forEach(function(p) {
            var item = document.createElement('div');
            item.className = 'drgn-api-provider-item' + (p.id === _apiSelectedProvider ? ' selected' : '');
            item.innerHTML = '<span class="drgn-api-provider-name">' + p.name + '</span>' +
                              '<span class="drgn-api-provider-desc">' + p.desc + '</span>';
            _addTapListener(item, function() {
                _apiSelectedProvider = p.id;
                _renderApiProviderList();
                _renderApiFields();
                _hideApiTestResult();
            });
            listEl.appendChild(item);
        });
    }

    function _renderApiFields() {
        var wrap = document.getElementById('drgn-api-fields');
        wrap.innerHTML = '';
        var info = _apiProviderInfo(_apiSelectedProvider);
        if (!info.fields.length) {
            wrap.innerHTML = '<div style="color:#8a7099;font-size:12px;font-style:italic">No configuration needed for this provider.</div>';
            return;
        }
        info.fields.forEach(function(fieldKey) {
            var def = API_FIELD_DEFS[fieldKey];
            if (!def) return;
            var row = document.createElement('div');
            row.className = 'drgn-api-field';
            var label = document.createElement('label');
            label.textContent = def.label;
            row.appendChild(label);
            var input;
            if (def.type === 'select') {
                input = document.createElement('select');
                def.options.forEach(function(opt) {
                    var o = document.createElement('option');
                    o.value = opt; o.textContent = opt;
                    input.appendChild(o);
                });
            } else if (def.type === 'textarea') {
                input = document.createElement('textarea');
                input.placeholder = def.placeholder || '';
            } else {
                input = document.createElement('input');
                input.type = def.type || 'text';
                input.placeholder = def.placeholder || '';
                input.autocomplete = 'off';
            }
            input.value = _apiFieldValues[fieldKey] || '';
            input.dataset.field = fieldKey;
            input.addEventListener('input', function() { _apiFieldValues[fieldKey] = input.value; });
            input.addEventListener('keydown', function(e) { e.stopPropagation(); }, true);
            input.addEventListener('keyup',   function(e) { e.stopPropagation(); }, true);
            row.appendChild(input);
            wrap.appendChild(row);
        });
    }

    function _hideApiTestResult() {
        var r = document.getElementById('drgn-api-test-result');
        r.className = ''; r.textContent = '';
    }

    function _showApiTestResult(cls, text) {
        var r = document.getElementById('drgn-api-test-result');
        r.className = cls;
        r.textContent = text;
    }

    function openApiPanel() {
        var s = window.DRGN_TL.settings;
        _apiSelectedProvider = s.provider || 'google';
        _apiFieldValues = {
            apiUrl: s.apiUrl || '', apiKey: s.apiKey || '', aiModel: s.aiModel || 'gpt-4o-mini',
            customMethod: s.customMethod || 'POST', customBodyTemplate: s.customBodyTemplate || '',
            customResponsePath: s.customResponsePath || 'translatedText',
        };
        _renderApiProviderList();
        _renderApiFields();
        _hideApiTestResult();
        apiOverlay.style.display = 'block';
    }

    function closeApiPanel() { apiOverlay.style.display = 'none'; }

    _addTapListener(document.getElementById('drgn-api-close'), closeApiPanel);
    apiOverlay.addEventListener('click', function(e) { if (e.target === apiOverlay) closeApiPanel(); });

    _addTapListener(document.getElementById('drgn-btn-api'), openApiPanel);

    _addTapListener(document.getElementById('drgn-api-test'), function() {
        _showApiTestResult('pending', 'Testing connection\u2026');
        if (!C || !C.testProvider) { _showApiTestResult('err', 'Translation core not loaded.'); return; }
        C.testProvider(_apiSelectedProvider, _apiFieldValues, function(ok, info) {
            if (ok) _showApiTestResult('ok', '\u2714 Success! Sample translation: "' + info + '"');
            else _showApiTestResult('err', '\u2716 Failed: ' + info);
        });
    });

    _addTapListener(document.getElementById('drgn-api-save'), function() {
        var s = window.DRGN_TL.settings;
        s.provider = _apiSelectedProvider;
        s.apiUrl = _apiFieldValues.apiUrl || '';
        s.apiKey = _apiFieldValues.apiKey || '';
        s.aiModel = _apiFieldValues.aiModel || 'gpt-4o-mini';
        s.customMethod = _apiFieldValues.customMethod || 'POST';
        s.customBodyTemplate = _apiFieldValues.customBodyTemplate || '';
        s.customResponsePath = _apiFieldValues.customResponsePath || 'translatedText';
        saveSettings(s);
        _showApiTestResult('ok', '\u2714 Saved. New translations will use ' + _apiProviderInfo(_apiSelectedProvider).name + '.');
        updatePreview();
    });

    var HELP_TEXTS = [
        'How Does the Translator Work?',
        'Select the source language and the language you want to play in. Super Translation translates every language in the game, including mixed Japanese/English lines; a specific source language only translates text written in that language.',
        'Click Translate. Menus, items, skills and common events are translated first; each map is then translated in the background when you enter it.',
        'Translations are cached, so text loads instantly afterwards. To fix a translation by hand, add it to mods/W.E.T/translator/manual_translations.json: it always wins and survives Clear Cache.',
        'Messages wait a moment for their translation. If the translator is limiting requests, text may show untranslated for a while and is translated as soon as it resumes.',
        'How to Disable the Translator',
        'Click Clear Cache to delete all saved translations.',
        'Click No Translation to disable the mod.',
        'Optional: Press F5 or restart the game to fully reset.',
        'Want to use a different translator? Just clear the cache, select No Translation, and optionally restart the game with F5.',
        'BETA SOFTWARE. This is a beta version. Translations may not be perfect or some text may be incomplete. Thank you for your patience and support!',
        'Made with love by DragnaStudios'
    ];

    function _buildHelpHtml(t) {
        return '<h3>\uD83D\uDD27 ' + t[0] + '</h3>' +
            '<div class="help-step"><span class="help-num">1</span><span class="help-text">' + t[1] + '</span></div>' +
            '<div class="help-step"><span class="help-num">2</span><span class="help-text">' + t[2] + '</span></div>' +
            '<div class="help-step"><span class="help-num">3</span><span class="help-text">' + t[3] + '</span></div>' +
            '<div class="help-step"><span class="help-num">4</span><span class="help-text">' + t[4] + '</span></div>' +
            '<h3>\uD83D\uDEAB ' + t[5] + '</h3>' +
            '<div class="help-step"><span class="help-num">1</span><span class="help-text">' + t[6] + '</span></div>' +
            '<div class="help-step"><span class="help-num">2</span><span class="help-text">' + t[7] + '</span></div>' +
            '<div class="help-step"><span class="help-num">3</span><span class="help-text">' + t[8] + '</span></div>' +
            '<div class="help-tip">\uD83D\uDCA1 ' + t[9] + '</div>' +
            '<div class="help-warn">\u26A0\uFE0F ' + t[10] + '</div>' +
            '<div class="help-footer">\u2665 ' + t[11] + '</div>';
    }

    var _helpXhr = null;

    function _showHelpPanel() {
        var contentEl = document.getElementById('drgn-help-content');
        var loadingEl = document.getElementById('drgn-help-loading');
        if (!contentEl) return;
        contentEl.innerHTML = _buildHelpHtml(HELP_TEXTS);
        loadingEl.textContent = '';
        helpOverlay.style.display = 'block';

        var tgtEl = document.getElementById('drgn-list-tgt');
        var tgt = tgtEl ? getSelected(tgtEl) : null;
        var tl = tgt ? tgt.code : (window.DRGN_TL.settings.targetLang || 'en');
        if (tl === 'en' || tl === 'auto') return;

        var joined = HELP_TEXTS.join('\n\n\n');
        loadingEl.textContent = 'Translating...';

        if (_helpXhr) { try { _helpXhr.abort(); } catch(e) {} }
        var url = 'https://translate.googleapis.com/translate_a/single?client=gtx'
                + '&sl=en&tl=' + encodeURIComponent(tl)
                + '&hl=' + encodeURIComponent(tl)
                + '&dt=t&q=' + encodeURIComponent(joined);
        _helpXhr = new XMLHttpRequest();
        _helpXhr.open('GET', url, true);
        _helpXhr.timeout = 15000;
        _helpXhr.onload = function() {
            if (_helpXhr && _helpXhr.status === 200) {
                try {
                    var d = JSON.parse(_helpXhr.responseText);
                    var fullText = '';
                    if (d && Array.isArray(d[0])) d[0].forEach(function(p) { if (p && p[0]) fullText += p[0]; });
                    if (fullText) {
                        var parts = fullText.split(/\s*\n\s*\n\s*\n\s*/);
                        while (parts.length < HELP_TEXTS.length) parts.push(HELP_TEXTS[parts.length] || '');
                        contentEl.innerHTML = _buildHelpHtml(parts);
                    }
                } catch(e) {  }
            }
            loadingEl.textContent = '';
            _helpXhr = null;
        };
        _helpXhr.onerror = _helpXhr.ontimeout = function() {
            loadingEl.textContent = '';
            _helpXhr = null;
        };
        _helpXhr.send();
    }

    const _cursorGlow = document.createElement('div');
    _cursorGlow.id = 'drgn-cursor-glow';
    card.appendChild(_cursorGlow);

    (function() {
        var eq   = document.createElement('div');
        eq.className = 'drgn-eq';
        var bars = [
            { n:'drgnEqA', d:'0.75s' }, { n:'drgnEqB', d:'0.55s' },
            { n:'drgnEqC', d:'0.88s' }, { n:'drgnEqD', d:'0.65s' },
            { n:'drgnEqE', d:'0.80s' }, { n:'drgnEqF', d:'0.58s' },
        ];
        bars.forEach(function(b) {
            var bar = document.createElement('div');
            bar.className = 'drgn-eq-bar';
            bar.style.animationName     = b.n;
            bar.style.animationDuration = b.d;
            eq.appendChild(bar);
        });
        var hdr   = document.getElementById('drgn-tl-header');
        var title = document.getElementById('drgn-tl-title');
        if (hdr && title) hdr.insertBefore(eq, title);
    })();

    (function() {
        var orbData = [
            { w:88,  x:'14%', y:'18%', d:'5.2s', dl:'0s',     dy:'-28px' },
            { w:52,  x:'74%', y:'54%', d:'4.1s', dl:'-1.8s',  dy:'-20px' },
            { w:108, x:'50%', y:'78%', d:'6.4s', dl:'-3.3s',  dy:'-35px' },
            { w:40,  x:'87%', y:'12%', d:'3.8s', dl:'-0.9s',  dy:'-18px' },
            { w:68,  x:'7%',  y:'64%', d:'5.7s', dl:'-2.5s',  dy:'-25px' },
            { w:48,  x:'60%', y:'34%', d:'4.5s', dl:'-1.2s',  dy:'-22px' },
        ];
        orbData.forEach(function(o) {
            var orb = document.createElement('div');
            orb.className  = 'drgn-amb-orb';
            orb.style.width  = o.w + 'px';
            orb.style.height = o.w + 'px';
            orb.style.left   = o.x;
            orb.style.top    = o.y;
            orb.style.setProperty('--d',  o.d);
            orb.style.setProperty('--dl', o.dl);
            orb.style.setProperty('--dy', o.dy);
            overlay.appendChild(orb);
        });
    })();

    let _dragging  = false;
    let _dragOffX  = 0, _dragOffY = 0;
    let _velX      = 0, _velY    = 0;
    let _prevX     = 0, _prevY   = 0, _prevT = 0;
    let _inertiaAF = null;

    const FRICTION  = 0.88;
    const BOUNCE    = 0.42;
    const MIN_SPEED = 0.4;

    const _tlHeader = document.getElementById('drgn-tl-header');

    function _cancelInertia() {
        if (_inertiaAF) { cancelAnimationFrame(_inertiaAF); _inertiaAF = null; }
    }

    function _startDrag(clientX, clientY) {
        _cancelInertia();
        _dragging = true;
        const rect = card.getBoundingClientRect();
        _dragOffX = clientX - rect.left;
        _dragOffY = clientY - rect.top;
        _velX = _velY = 0;
        _prevX = clientX; _prevY = clientY; _prevT = performance.now();
    }

    function _moveDrag(clientX, clientY) {
        if (!_dragging) return;
        const now = performance.now();
        const dt  = Math.max(1, now - _prevT);

        const rawVx = (clientX - _prevX) / dt * 16.67;
        const rawVy = (clientY - _prevY) / dt * 16.67;
        _velX = _velX * 0.6 + rawVx * 0.4;
        _velY = _velY * 0.6 + rawVy * 0.4;

        _prevX = clientX; _prevY = clientY; _prevT = now;

        const x = Math.max(0, Math.min(window.innerWidth  - card.offsetWidth,  clientX - _dragOffX));
        const y = Math.max(0, Math.min(window.innerHeight - card.offsetHeight, clientY - _dragOffY));
        card.style.left = x + 'px';
        card.style.top  = y + 'px';
    }

    function _releaseDrag() {
        if (!_dragging) return;
        _dragging = false;
        if (Math.abs(_velX) < MIN_SPEED && Math.abs(_velY) < MIN_SPEED) return;
        _runInertia();
    }

    function _runInertia() {
        let x = parseFloat(card.style.left) || 0;
        let y = parseFloat(card.style.top)  || 0;

        function step() {
            _velX *= FRICTION;
            _velY *= FRICTION;

            x += _velX;
            y += _velY;

            const maxX = window.innerWidth  - card.offsetWidth;
            const maxY = window.innerHeight - card.offsetHeight;

            if (x <= 0)    { x = 0;    _velX = Math.abs(_velX) * BOUNCE; }
            if (x >= maxX) { x = maxX; _velX = -Math.abs(_velX) * BOUNCE; }

            if (y <= 0)    { y = 0;    _velY = Math.abs(_velY) * BOUNCE; }
            if (y >= maxY) { y = maxY; _velY = -Math.abs(_velY) * BOUNCE; }

            card.style.left = x + 'px';
            card.style.top  = y + 'px';

            if (Math.abs(_velX) > MIN_SPEED || Math.abs(_velY) > MIN_SPEED) {
                _inertiaAF = requestAnimationFrame(step);
            } else {
                _inertiaAF = null;
            }
        }

        _inertiaAF = requestAnimationFrame(step);
    }

    _tlHeader.addEventListener('mousedown', (e) => {
        if (e.target.id === 'drgn-btn-close') return;
        _startDrag(e.clientX, e.clientY);
        e.preventDefault();
    });
    document.addEventListener('mousemove', (e) => { _moveDrag(e.clientX, e.clientY); });
    document.addEventListener('mouseup',   () => { _releaseDrag(); });

    card.addEventListener('mousemove', function(e) {
        var rect = card.getBoundingClientRect();
        _cursorGlow.style.left    = (e.clientX - rect.left) + 'px';
        _cursorGlow.style.top     = (e.clientY - rect.top)  + 'px';
        _cursorGlow.style.opacity = '1';
    });
    card.addEventListener('mouseleave', function() {
        _cursorGlow.style.opacity = '0';
    });

    card.addEventListener('mousemove', function(e) {
        if (_dragging) return;
        var rect = card.getBoundingClientRect();
        var rx   = ((e.clientY - rect.top  - rect.height / 2) / (rect.height / 2)) * -4;
        var ry   = ((e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2)) *  4;
        card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    });
    card.addEventListener('mouseleave', function() {
        card.style.transform = '';
    });

    document.addEventListener('mousedown', function(e) {
        var btn = e.target.closest && e.target.closest('.drgn-tl-btn');
        if (!btn) return;
        var rect = btn.getBoundingClientRect();
        var size = Math.max(btn.offsetWidth, btn.offsetHeight);
        var x    = e.clientX - rect.left - size / 2;
        var y    = e.clientY - rect.top  - size / 2;
        var rpl  = document.createElement('span');
        rpl.className = 'drgn-ripple';
        rpl.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + x + 'px;top:' + y + 'px;';
        btn.appendChild(rpl);
        setTimeout(function() { if (rpl.parentNode) rpl.remove(); }, 620);
    }, true);

    (function glitchSchedule() {
        var ms = 6000 + Math.random() * 8000;
        setTimeout(function() {
            var t = document.getElementById('drgn-tl-title');
            if (t && overlay.style.display !== 'none') {
                t.classList.remove('glitching');
                void t.offsetWidth;
                t.classList.add('glitching');
                setTimeout(function() { t.classList.remove('glitching'); }, 300);
            }
            glitchSchedule();
        }, ms);
    })();

    document.addEventListener('click', function(e) {
        var item = e.target.closest && e.target.closest('.drgn-tl-item');
        if (!item) return;
        item.classList.remove('drgn-item-pop');
        void item.offsetWidth;
        item.classList.add('drgn-item-pop');
        setTimeout(function() { item.classList.remove('drgn-item-pop'); }, 360);
    }, true);

    var _uiAudio      = null;
    var _uiFadeAF     = null;
    var _uiPausedBgm  = false;
    var _savedBgm     = null;

    function _pauseGameBgm() {
        _savedBgm    = null;
        _uiPausedBgm = false;
        if (typeof AudioManager !== 'undefined') {
            try {
                var cur = AudioManager._currentBgm;
                if (cur && cur.name) {
                    _savedBgm    = JSON.parse(JSON.stringify(cur));
                    _uiPausedBgm = true;
                    AudioManager.fadeOutBgm(0.6);
                }
            } catch(e) {}
        }
    }

    function _resumeGameBgm() {
        if (!_uiPausedBgm) return;
        _uiPausedBgm = false;
        var bgm = _savedBgm;
        _savedBgm = null;
        if (!bgm) return;
        if (typeof AudioManager !== 'undefined') {
            try {
                setTimeout(function() {
                    AudioManager.playBgm(bgm);
                }, 300);
            } catch(e) {}
        }
    }

    function _startUiBgm() {
        _pauseGameBgm();
        if (typeof AudioManager === 'undefined') return;
        try {
            AudioManager.playBgm({ name: 'TL_Menu', volume: 90, pitch: 100, pan: 0 });
            AudioManager.fadeInBgm(1.2);
        } catch(e) {}
    }

    function _stopUiBgm() {
        if (typeof AudioManager !== 'undefined') {
            try { AudioManager.fadeOutBgm(0.8); } catch(e) {}
        }
        setTimeout(_resumeGameBgm, 850);
    }

    function _playSe() {
        try {
            if (typeof AudioManager !== 'undefined') {
                AudioManager.playSe({ name: 'TL_Menu2', volume: 72, pitch: 100, pan: 0 });
            }
        } catch(e) {}
    }

    document.addEventListener('click', function(e) {
        if (overlay.style.display === 'none' && confirmOverlay.style.display === 'none') return;
        var el = e.target;
        var interactive =
            el.closest('.drgn-tl-btn')     ||
            el.closest('.drgn-tl-item')    ||
            el.closest('.drgn-font-item')  ||
            el.closest('#drgn-btn-close')  ||
            el.closest('#drgn-font-trigger') ||
            el.closest('#drgn-tl-yes')     ||
            el.closest('#drgn-tl-no')      ||
            el.closest('#drgn-tl-patreon') ||
            el.closest('#drgn-tl-icon');
        if (interactive) _playSe();
    }, true);

    function _addTapListener(el, fn) {
        if (!el) return;
        el.addEventListener('click', fn);
    }

    let _bootCallback = null;
    let _inGame       = false;

    function buildLangList(id, selectedCode, excludeAuto) {
        var _code = selectedCode;

        const wrap = document.createElement('div');
        wrap.className = 'drgn-lang-search-wrap';

        const searchInput = document.createElement('input');
        searchInput.type = 'search';
        searchInput.className = 'drgn-lang-search';
        searchInput.placeholder = 'Search language\u2026';
        searchInput.autocomplete = 'off';
        searchInput.setAttribute('autocorrect', 'off');
        searchInput.setAttribute('autocapitalize', 'none');
        searchInput.setAttribute('spellcheck', 'false');
        searchInput.setAttribute('inputmode', 'search');
        searchInput.setAttribute('enterkeyhint', 'done');
        const _blockKey = (e) => { e.stopPropagation(); e.stopImmediatePropagation(); };
        searchInput.addEventListener('keydown', function(e) {
            _blockKey(e);
            if (e.key === 'Enter' || e.keyCode === 13) { searchInput.blur(); }
        }, true);
        searchInput.addEventListener('keyup',    _blockKey, true);
        searchInput.addEventListener('keypress', _blockKey, true);

        const div = document.createElement('div');
        div.className = 'drgn-tl-list';
        div.id = id;

        function renderItems(filter) {
            div.innerHTML = '';
            const q = filter ? filter.toLowerCase() : '';
            let selectedEl = null;
            for (const lang of LANGUAGES) {
                if (excludeAuto && lang.code === 'auto') continue;
                if (q && !lang.name.toLowerCase().includes(q) && !lang.code.toLowerCase().includes(q)) continue;
                const item = document.createElement('div');
                let cls = 'drgn-tl-item';
                if (lang.super) cls += ' super-tl';
                if (lang.code === _code) cls += ' selected';
                item.className = cls;
                item.dataset.code = lang.code;
                const badge = lang.super ? '\u2746 ALL' : lang.code;
                item.innerHTML = '<span>' + lang.name + '</span><span class="code">' + badge + '</span>';
                _addTapListener(item, function() {
                    div.querySelectorAll('.drgn-tl-item').forEach(el => el.classList.remove('selected'));
                    item.classList.add('selected');
                    _code = lang.code;
                    updatePreview();
                });
                if (lang.code === _code) selectedEl = item;
                div.appendChild(item);
            }
            if (selectedEl) {
                setTimeout(() => { selectedEl.scrollIntoView({ block: q ? 'nearest' : 'center' }); }, 0);
            }
        }

        renderItems('');

        searchInput.addEventListener('input', function() {
            renderItems(searchInput.value.trim());
        });

        div.addEventListener('wheel', function(e) {
            e.preventDefault();
            e.stopPropagation();
            div.scrollTop += e.deltaY > 0 ? 48 : -48;
        }, { passive: false });

        wrap.appendChild(searchInput);
        wrap.appendChild(div);
        return wrap;
    }

    function getSelected(listEl) {
        const sel = listEl ? listEl.querySelector('.drgn-tl-item.selected') : null;
        if (!sel) return { code: 'en', name: 'English' };
        return { code: sel.dataset.code, name: sel.querySelector('span').textContent };
    }

    function rebuildLists() {
        const s = window.DRGN_TL.settings;
        const srcWrap = document.getElementById('drgn-tl-src-wrap');
        const tgtWrap = document.getElementById('drgn-tl-tgt-wrap');
        srcWrap.innerHTML = '';
        tgtWrap.innerHTML = '';
        srcWrap.appendChild(buildLangList('drgn-list-src', s.sourceLang, false));
        tgtWrap.appendChild(buildLangList('drgn-list-tgt', s.targetLang, true));
        buildFontList(s.fontFamily || '');
        updateModToggleUI();
        updatePreview();
    }

    function updateModToggleUI() {
        const s = window.DRGN_TL.settings;
        const on = s.enabled !== false;
        const toggle = document.getElementById('drgn-mod-toggle');
        const row = document.getElementById('drgn-tl-mod-toggle-row');
        const state = document.querySelector('#drgn-mod-toggle-label .drgn-mod-state');
        if (toggle) toggle.checked = on;
        if (row) row.classList.toggle('on', on);
        if (state) state.textContent = on ? 'On' : 'Off';
    }

        const PREVIEW_SAMPLES = {
        af: 'Baie dankie. Dankie vir jou volgehoue ondersteuning.',
        ar: 'شكرًا جزيلًا. شكرًا لدعمكم المستمر.',
        hy: 'Շատ շնորհակալություն։ Շնորհակալություն ձեր մշտական աջակցության համար։',
        az: 'Çox sağ olun. Daimi dəstəyiniz üçün təşəkkür edirik.',
        be: 'Вялікі дзякуй. Дзякуй за вашу пастаянную падтрымку.',
        bn: 'অনেক ধন্যবাদ। আপনার নিরন্তর সমর্থনের জন্য ধন্যবাদ।',
        bs: 'Hvala vam puno. Hvala na stalnoj podršci.',
        bg: 'Много благодаря. Благодарим ви за постоянната подкрепа.',
        ca: 'Moltes gràcies. Gràcies pel vostre suport constant.',
        'zh-CN': '非常感谢。一直以来感谢您的支持。',
        'zh-TW': '非常感謝。一直以來感謝您的支持。',
        hr: 'Hvala vam puno. Hvala na stalnoj podršci.',
        cs: 'Moc děkujeme. Děkujeme za vaši stálou podporu.',
        da: 'Mange tak. Tak for jeres fortsatte støtte.',
        nl: 'Hartelijk dank. Bedankt voor je voortdurende steun.',
        en: 'Thank you very much. Thank you for your continued support.',
        et: 'Suur aitäh. Aitäh teie pideva toetuse eest.',
        tl: 'Maraming salamat. Salamat sa inyong patuloy na suporta.',
        fi: 'Kiitos paljon. Kiitos jatkuvasta tuestanne.',
        fr: 'Merci beaucoup. Merci pour votre soutien constant.',
        gl: 'Moitas grazas. Grazas polo voso apoio constante.',
        ka: 'დიდი მადლობა. მადლობა მუდმივი მხარდაჭერისთვის.',
        de: 'Vielen Dank. Danke für eure fortwährende Unterstützung.',
        el: 'Σας ευχαριστούμε πολύ. Ευχαριστούμε για τη συνεχή υποστήριξή σας.',
        gu: 'ખૂબ ખૂબ આભાર. તમારા સતત સમર્થન બદલ આભાર.',
        he: 'תודה רבה. תודה על התמיכה המתמשכת שלכם.',
        hi: 'बहुत-बहुत धन्यवाद। आपके निरंतर समर्थन के लिए धन्यवाद।',
        hu: 'Nagyon köszönjük. Köszönjük a folyamatos támogatást.',
        id: 'Terima kasih banyak. Terima kasih atas dukungan Anda selama ini.',
        ga: 'Go raibh míle maith agat. Go raibh maith agat as do thacaíocht leanúnach.',
        it: 'Grazie mille. Grazie per il vostro costante supporto.',
        ja: 'ありがとうございます。いつもご支援ありがとうございます。',
        kn: 'ತುಂಬಾ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ನಿರಂತರ ಬೆಂಬಲಕ್ಕೆ ಧನ್ಯವಾದಗಳು.',
        ko: '정말 감사합니다. 항상 응원해 주셔서 감사합니다.',
        lv: 'Liels paldies. Paldies par jūsu pastāvīgo atbalstu.',
        lt: 'Labai ačiū. Ačiū už nuolatinę paramą.',
        ms: 'Terima kasih banyak. Terima kasih atas sokongan anda yang berterusan.',
        no: 'Tusen takk. Takk for den fortsatte støtten.',
        fa: 'بسیار سپاسگزاریم. از حمایت همیشگی شما سپاسگزاریم.',
        pl: 'Bardzo dziękujemy. Dziękujemy za stałe wsparcie.',
        pt: 'Muito obrigado. Obrigado pelo seu apoio contínuo.',
        ro: 'Vă mulțumim foarte mult. Vă mulțumim pentru sprijinul constant.',
        ru: 'Большое спасибо. Спасибо за вашу постоянную поддержку.',
        sr: 'Хвала вам пуно. Хвала на сталној подршци.',
        sk: 'Veľmi pekne ďakujeme. Ďakujeme za vašu neustálu podporu.',
        sl: 'Najlepša hvala. Hvala za vašo stalno podporo.',
        es: 'Muchas gracias. Gracias por tu apoyo constante.',
        sw: 'Asante sana. Asante kwa msaada wako endelevu.',
        sv: 'Tack så mycket. Tack för ert fortsatta stöd.',
        ta: 'மிக்க நன்றி. உங்கள் தொடர்ந்த ஆதரவுக்கு நன்றி.',
        te: 'చాలా ధన్యవాదాలు. మీ నిరంతర మద్దతుకు ధన్యవాదాలు.',
        th: 'ขอบคุณมาก ขอบคุณสำหรับการสนับสนุนอย่างต่อเนื่อง',
        tr: 'Çok teşekkürler. Sürekli desteğiniz için teşekkür ederiz.',
        uk: 'Щиро дякуємо. Дякуємо за вашу постійну підтримку.',
        ur: 'بہت شکریہ۔ آپ کی مسلسل حمایت کا شکریہ۔',
        vi: 'Cảm ơn rất nhiều. Cảm ơn bạn đã luôn ủng hộ.',
        cy: 'Diolch yn fawr. Diolch am eich cefnogaeth barhaus.',
    };
    var _previewTimer = null;
    var _previewXhr   = null;

    function updatePreview() {
        const src = getSelected(document.getElementById('drgn-list-src'));
        const tgt = getSelected(document.getElementById('drgn-list-tgt'));
        const el  = document.getElementById('drgn-tl-preview');
        if (!el) return;
        var dirHtml;
        if (src.code === 'auto') {
            dirHtml = '<div class="drgn-prev-dir"><span style="color:#b070e0">✦︎ Super Translation</span>  →  <span>' + tgt.name + '</span> (' + tgt.code + ')</div>';
        } else {
            dirHtml = '<div class="drgn-prev-dir">From <span>' + src.name + '</span> (' + src.code + ')  →  <span>' + tgt.name + '</span> (' + tgt.code + ')</div>';
        }
        el.innerHTML = dirHtml + '<div id="drgn-prev-sample">—</div>';
        var sampleEl = document.getElementById('drgn-prev-sample');
        var selectedFont = getSelectedFont();
        if (sampleEl && selectedFont) sampleEl.style.fontFamily = "'" + selectedFont + "', sans-serif";
        if (_previewTimer) { clearTimeout(_previewTimer); _previewTimer = null; }
        if (_previewXhr)   { try { _previewXhr.abort(); } catch(e){} _previewXhr = null; }

        var tl = (tgt.code === 'auto') ? 'en' : tgt.code;
        var sample = PREVIEW_SAMPLES[tl];
        if (sampleEl) {
            sampleEl.textContent = sample || PREVIEW_SAMPLES.en;
            sampleEl.style.color = '#e6d6f0';
            sampleEl.setAttribute('dir', /^(ar|he|fa|ur)$/.test(tl) ? 'rtl' : 'ltr');
        }
        if (sample || !(C && C.translateAny)) return;
        _previewTimer = setTimeout(function() {
            C.translateAny([PREVIEW_SAMPLES.en], 'en', tl, function(parts) {
                var e2 = document.getElementById('drgn-prev-sample');
                if (e2 && parts && parts[0]) e2.textContent = parts[0];
            });
        }, 150);
    }

    function showConfirm(msg, icon, onYes) {
        if (typeof icon === 'function') { onYes = icon; icon = ''; }
        document.getElementById('drgn-tl-confirm-icon').textContent = icon || '';
        document.getElementById('drgn-tl-confirm-msg').textContent  = msg;
        confirmOverlay.style.display = 'flex';
        const yes = document.getElementById('drgn-tl-yes');
        const no  = document.getElementById('drgn-tl-no');
        const newYes = yes.cloneNode(true);
        const newNo  = no.cloneNode(true);
        yes.parentNode.replaceChild(newYes, yes);
        no.parentNode.replaceChild(newNo, no);
        _addTapListener(newYes, function() { confirmOverlay.style.display = 'none'; onYes(); });
        _addTapListener(newNo,  function() { confirmOverlay.style.display = 'none'; });
    }

    function showPanel(bootCallback) {
        _bootCallback = bootCallback || null;
        rebuildLists();
        overlay.style.display = 'block';
        icon.style.display = 'none';
        card.style.top  = Math.max(8, (window.innerHeight - card.offsetHeight) / 2) + 'px';
        card.style.left = Math.max(8, (window.innerWidth  - card.offsetWidth)  / 2) + 'px';
        overlay.classList.remove('entering');
        card.classList.remove('entering');
        card.classList.remove('beating');
        void card.offsetWidth;
        overlay.classList.add('entering');
        card.classList.add('entering');
        setTimeout(function() { card.classList.add('beating'); }, 260);
        _startUiBgm();
    }

    function hidePanel(skipBgmRestore) {
        closeFontDropdown();
        overlay.style.display = 'none';
        if (_inGame || (typeof SceneManager !== 'undefined' && SceneManager._scene instanceof Scene_Title)) {
            icon.style.display = 'flex';
        }
        if (skipBgmRestore) {
        } else {
            _stopUiBgm();
        }
    }

    function execTranslate() {
        const src = getSelected(document.getElementById('drgn-list-src'));
        const tgt = getSelected(document.getElementById('drgn-list-tgt'));
        const s   = window.DRGN_TL.settings;
        s.enabled = true; s.started = true; s.sourceLang = src.code; s.targetLang = tgt.code;
        s.fontFamily = getSelectedFont();
        if (window.DRGN_TL.applyGameLanguage) window.DRGN_TL.applyGameLanguage();
        saveSettings(s);
        hidePanel(true);
        if (_bootCallback) {
            _bootCallback({ action: 'translate' });
        } else {
            const PreloadScene = window.Scene_TranslationPreload;
            if (PreloadScene) {
                SceneManager.goto(PreloadScene);
            } else {
                console.error('[DRGN_TranslationUI] Scene_TranslationPreload not found.');
            }
        }
    }

    function execNoTranslate() {
        const s = window.DRGN_TL.settings;
        s.enabled = false;
        s.fontFamily = getSelectedFont();
        if (window.DRGN_TL.restoreGameLanguage) window.DRGN_TL.restoreGameLanguage();
        saveSettings(s);
        if (window.DRGN_TL.stopTranslation) window.DRGN_TL.stopTranslation();
        hidePanel();
        if (_bootCallback) _bootCallback({ action: 'skip' });
    }

    _addTapListener(document.getElementById('drgn-font-trigger'), function(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        var drop = document.getElementById('drgn-font-dropdown');
        if (drop && drop.style.display !== 'none') {
            closeFontDropdown();
        } else {
            openFontDropdown();
        }
    });

    _addTapListener(document.getElementById('drgn-btn-translate'), function() {
        if (cacheExists()) {
            showConfirm('Delete previous translation cache and\nre-translate everything from scratch?',
                () => {
                    window.DRGN_TL._cacheCleared = true;
                    deleteCache();
                    if (window.DRGN_TL.clearCacheRuntime) window.DRGN_TL.clearCacheRuntime();
                    execTranslate();
                });
        } else {
            showConfirm('Start translation?\nGame text will be translated on the fly.',
                () => { execTranslate(); });
        }
    });

    _addTapListener(document.getElementById('drgn-btn-none'), function() {
        showConfirm('Disable translation?\nNo text will be translated.', execNoTranslate);
    });

    document.getElementById('drgn-mod-toggle').addEventListener('change', function(e) {
        const s = window.DRGN_TL.settings;
        s.enabled = !!e.target.checked;
        if (s.enabled) { if (window.DRGN_TL.applyGameLanguage) window.DRGN_TL.applyGameLanguage(); }
        else if (window.DRGN_TL.restoreGameLanguage) window.DRGN_TL.restoreGameLanguage();
        saveSettings(s);
        updateModToggleUI();
        if (s.enabled) {
            if (window.DRGN_TL.startTranslation) window.DRGN_TL.startTranslation();
        } else {
            if (window.DRGN_TL.stopTranslation) window.DRGN_TL.stopTranslation();
        }
    });

    _addTapListener(document.getElementById('drgn-btn-clear'), function() {
        if (!cacheExists()) return;
        showConfirm('Delete the translation cache?\nAll cached text will need to be re-translated.', () => {
            window.DRGN_TL._cacheCleared = true;
            deleteCache();
            if (window.DRGN_TL.clearCacheRuntime) window.DRGN_TL.clearCacheRuntime();
            const btn = document.getElementById('drgn-btn-clear');
            const prev = btn.innerHTML;
            btn.textContent = '\u2713 Cache Cleared';
            btn.classList.add('drgn-btn-flashed');
            setTimeout(() => { btn.innerHTML = prev; btn.classList.remove('drgn-btn-flashed'); }, 1500);
        });
    });

    _addTapListener(document.getElementById('drgn-btn-close'), function() {
        hidePanel();
        if (_bootCallback) _bootCallback({ action: 'skip' });
        _bootCallback = null;
    });

    _addTapListener(icon, function() { showPanel(null); });

    _addTapListener(document.getElementById('drgn-btn-help'), function() { _showHelpPanel(); });

    _addTapListener(document.getElementById('drgn-tl-patreon'), function() {
        try {
            const shell = require('nw.gui').Shell;
            shell.openExternal('https://www.patreon.com/c/DragnaStudios');
        } catch (e) {
            window.open('https://www.patreon.com/c/DragnaStudios', '_blank');
        }
    });

    window.DRGN_TL.showBootPanel = function(callback) {
        if (cacheExists()) {
            if (callback) callback({ action: 'skip' });
            return;
        }
        _inGame = false;
        showPanel(callback);
    };

    window.DRGN_TL.showPanel = function() {
        _inGame = true;
        showPanel(null);
    };

    window.DRGN_TL.stopUiBgm = function() {
        if (typeof AudioManager !== 'undefined') {
            try { AudioManager.fadeOutBgm(0.8); } catch(e) {}
        }
    };

    const _Scene_Title_start_orig = Scene_Title.prototype.start;
    Scene_Title.prototype.start = function() {
        _Scene_Title_start_orig.call(this);
        _inGame = false;
        icon.style.display = 'flex';
    };

    const _Scene_Title_terminate_orig = Scene_Title.prototype.terminate;
    Scene_Title.prototype.terminate = function() {
        _Scene_Title_terminate_orig.call(this);
        icon.style.display = 'none';
    };

    const _Scene_Title_update_orig = Scene_Title.prototype.update;
    Scene_Title.prototype.update = function() {
        if (overlay.style.display !== 'none') return;
        _Scene_Title_update_orig.call(this);
    };

    console.log(`[${PLUGIN_NAME}] v2.1 loaded (HTML overlay). Settings:`, window.DRGN_TL.settings);

})();
