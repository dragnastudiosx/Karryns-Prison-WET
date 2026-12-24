// by DragnaStudios
(function () {
    'use strict';
    var C = window.DRGN_Core, TL = window.DRGN_TL;
    if (!C || !TL) return console.error('[W.E.T] Translator: core or UI missing');

    var CACHE_FILE = 'translation_cache.json';
    var M0 = '⁣', M1 = '⁤', MARK_RE = /[⁣⁤]/g;
    var MESSAGE_WAIT_MS = 1500;
    var REFRESH_FRAMES = 30;

    function getTargetLang() { return (TL.settings && TL.settings.targetLang) || 'en'; }
    function getSourceLang() { return (TL.settings && TL.settings.sourceLang) || 'en'; }
    function isAuto() { return getSourceLang() === 'auto'; }

    function isEnabled() { return !!(TL.settings && TL.settings.started && TL.settings.enabled !== false); }

    var OFFICIAL = { en: RemLanguageEN, ja: RemLanguageJP, es: RemLanguageSP, ru: RemLanguageRU, ko: RemLanguageKR, 'zh-CN': RemLanguageSCH, 'zh-TW': RemLanguageTCH };
    TL.official = function () {
        var code = OFFICIAL[getTargetLang()];
        return code !== undefined && ConfigManager.remLanguage === code;
    };
    TL.applyGameLanguage = function () {
        var s = TL.settings;
        if (s.prevGameLang === undefined || s.prevGameLang === null) s.prevGameLang = ConfigManager.remLanguage;
        var code = OFFICIAL[getTargetLang()];
        ConfigManager.remLanguage = code !== undefined ? code : RemLanguageEN;
        ConfigManager.save();
        _officialLoaded = null;
    };
    TL.restoreGameLanguage = function () {
        var s = TL.settings;
        if (s.prevGameLang === undefined || s.prevGameLang === null) return;
        ConfigManager.remLanguage = s.prevGameLang;
        s.prevGameLang = null;
        ConfigManager.save();
    };

    var _officialLoaded = null;
    function loadOfficialTexts() {
        var key = TL.official() ? getTargetLang() : '';
        if (_officialLoaded === key) return;
        _officialLoaded = key;
        if (!key) return;
        var add = function (store, field) {
            if (!store) return;
            Object.keys(store).forEach(function (k) {
                var a = store[k] && store[k][field];
                if (Array.isArray(a)) C.addCacheValue(a.join('\n'));
            });
        };
        var tables = {
            es: [[window.$remDescSP, 'text'], [window.$remMapSP, 'text'], [window.$remLinesSP, 'en']],
            ru: [[window.$remDescRU, 'text'], [window.$remMapRU, 'text'], [window.$remLinesRU, 'text']],
            ko: [[window.$remDescKR, 'text'], [window.$remMapKR, 'text'], [window.$remLinesKR, 'kr']]
        }[key] || [];
        tables.forEach(function (t) { add(t[0], t[1]); });
        if (key === 'es') {
            try {
                var raw = C.fs.readFileSync(C.gameAbs('js/plugins/RemtairyTextManager_SP.js'), 'utf8');
                var re = /^\s*(?:const|var|let)\s+\w+\s*=\s*("(?:[^"\\]|\\.)*")\s*;/gm, m;
                while ((m = re.exec(raw))) {
                    try { C.addCacheValue(JSON.parse(m[1])); } catch (e) {}
                }
            } catch (e) {}
        }
    }
    var ES_MARK_RE = /[áéíóúñ¿¡]/i;
    var ES_WORD_RE = /(?:^|[\s"'(])(?:el|la|los|las|de|del|que|y|en|un|una|por|para|con|su|sus|es|al|se|lo|no)(?=[\s,.!?;:"')]|$)/gi;
    var EN_WORD_RE = /(?:^|[\s"'(])(?:the|of|and|to|you|your|is|are|in|on|with|for|this|that|her|his|my|it)(?=[\s,.!?;:"')]|$)/gi;
    function looksSpanish(t) {
        if (ES_MARK_RE.test(t)) return true;
        return (t.match(ES_WORD_RE) || []).length > (t.match(EN_WORD_RE) || []).length;
    }
    function needs(s) {
        var tl = getTargetLang();
        if (!C.needsTranslation(s, tl, isAuto())) return false;
        if (tl === 'es' && TL.official() && looksSpanish(s)) return false;
        return true;
    }

    function loadCache(silent) {
        C.cacheLoad(CACHE_FILE, getTargetLang(), silent);
    }
    function saveCache() {
        if (TL.settings && TL.settings.started && C.cacheDirty()) C.cacheSave(CACHE_FILE, getSourceLang());
    }
    setInterval(saveCache, 8000);
    window.addEventListener('beforeunload', function () {
        if (!TL.settings || !TL.settings.started) return;
        try { C.cacheSaveSync(CACHE_FILE, getSourceLang()); } catch (e) {}
    });

    var _needsRefresh = false, _refreshCooldown = 0;
    var _retryAfter = new Map();
    var RETRY_AFTER_MS = 60000;
    var _inFlight = 0;

    function queue(key, prio, onDone) {
        var t = _retryAfter.get(key);
        if (t !== undefined) {
            if (Date.now() < t) { if (onDone) onDone(null); return; }
            _retryAfter.delete(key);
        }
        _inFlight++;
        C.request(key, prio || 'urgent').then(function (result) {
            _inFlight--;
            if (result !== null) _needsRefresh = true;
            else _retryAfter.set(key, Date.now() + RETRY_AFTER_MS);
            if (onDone) onDone(result);
        });
    }
    function cachedOrQueue(src, prio) {
        if (C.cacheHas(src)) return C.cacheGet(src);
        if (needs(src)) queue(src, prio);
        return src;
    }

    var _tplMemo = new Map(), _tplVersion = -1;
    function memoGuard() {
        var v = C.cacheVersion();
        if (v !== _tplVersion || _tplMemo.size > 20000) { _tplVersion = v; _tplMemo = new Map(); _fbMemo = new Map(); }
    }
    function translateTemplate(text, limit) {
        memoGuard();
        var key = text + (limit ? '\u0000' + limit : '');
        var hit = _tplMemo.get(key);
        if (hit !== undefined) return hit;
        var parsed = C.tplParse(text), tl = getTargetLang(), pending = false, changed = false;
        var out = C.tplJoin(parsed, function (src) {
            if (C.cacheHas(src)) { changed = true; return C.cacheGet(src); }
            if (needs(src)) { pending = true; queue(src, 'urgent'); }
            return src;
        }, limit, tl);
        if (!changed) out = text;
        if (!pending) _tplMemo.set(key, out);
        C.addCacheValue(out);
        return out;
    }

    function wrapTemplate(fn, isOfficial) {
        return function () {
            var s = fn.apply(this, arguments);
            if (typeof s !== 'string' || !s || !isEnabled() || s.indexOf(M0) >= 0) return s;
            if (TL.official() && (!isOfficial || isOfficial.apply(this, arguments))) return M0 + s + M1;
            return M0 + translateTemplate(s) + M1;
        };
    }
    TextManager.getLocalizedText = wrapTemplate(TextManager.getLocalizedText, function (mappings, id) {
        var st = mappings.get(ConfigManager.remLanguage);
        st = st && st();
        return !!(st && st[id] && st[id].text);
    });
    TextManager.remMiscEffText = wrapTemplate(TextManager.remMiscEffText, function () { return !TextManager.isEnglish; });

    var _linesInstalled = false;
    function battleLogLimit() {
        var w = typeof BattleManager !== 'undefined' && BattleManager._logWindow;
        if (!w || !w.contentsWidth) return 0;
        var a = w.textWidth('abcdefghij') / 10;
        return a > 0 ? Math.floor(w.contentsWidth() / a) : 0;
    }
    function installRemLines() {
        if (_linesInstalled || !window.$remLines) return;
        _linesInstalled = true;
        Object.keys($remLines).forEach(function (id) {
            var entry = $remLines[id], orig = entry && entry.en;
            if (!Array.isArray(orig)) return;
            var memo = null, memoV = -1;
            Object.defineProperty(entry, 'en', {
                configurable: true, enumerable: true,
                get: function () {
                    if (!isEnabled() || getTargetLang() === 'en') return orig;
                    var v = C.cacheVersion();
                    if (memo && memoV === v) return memo;
                    var joined = translateTemplate(orig.join('\n'), battleLogLimit());
                    memo = joined.split('\n').map(function (l) { return M0 + l + M1; });
                    memoV = v;
                    return memo;
                },
                set: function (v) { orig = v; memo = null; }
            });
        });
    }

    var _names = [], _namesFrame = -1;
    function currentNames() {
        var f = Graphics.frameCount;
        if (f === _namesFrame) return _names;
        _namesFrame = f;
        _names = [];
        if (typeof $gameActors !== 'undefined' && $gameActors && $gameActors.actor(ACTOR_KARRYN_ID)) _names.push($gameActors.actor(ACTOR_KARRYN_ID).name());
        if (typeof $gameTroop !== 'undefined' && $gameTroop && $gameTroop._enemies) {
            $gameTroop._enemies.forEach(function (e) {
                if (!e || !e.name) return;
                var n;
                try { n = e.name(); } catch (err) { n = ''; }
                if (n && n.length > 1 && _names.indexOf(n) < 0) _names.push(n);
            });
        }
        _names.sort(function (a, b) { return b.length - a.length; });
        return _names;
    }
    function tokenize(s) {
        var tokens = [], names = currentNames();
        var pushed = function (v) { tokens.push(v); return '⟦' + (tokens.length - 1) + '⟧'; };
        var parts = [], last = 0, m;
        C.ESC_RE.lastIndex = 0;
        while ((m = C.ESC_RE.exec(s))) { parts.push([s.slice(last, m.index), false]); parts.push([m[0], true]); last = m.index + m[0].length; }
        parts.push([s.slice(last), false]);
        var key = parts.map(function (p) {
            if (p[1]) return p[0];
            var txt = p[0];
            names.forEach(function (n) {
                if (txt !== n && txt.indexOf(n) >= 0) txt = txt.split(n).join('' + names.indexOf(n) + '');
            });
            return txt.replace(/(\d+)|\d+(?:[.,]\d+)*/g, function (all, idx) {
                return pushed(idx !== undefined ? names[+idx] : all);
            });
        }).join('');
        return { key: key, tokens: tokens };
    }
    function fillTokens(value, tokens, peekOnly) {
        return value.replace(/⟦(\d+)⟧/g, function (all, i) {
            var t = tokens[+i];
            if (t === undefined) return '';
            if (!/\D/.test(t)) return t;
            if (peekOnly) return C.cacheHas(t) ? C.cacheGet(t) : t;
            return cachedOrQueue(t, 'urgent');
        });
    }
    var _fbMemo = new Map();
    function norm(s) { return s.replace(/\x1b/g, '\\'); }
    function denorm(s) { return s.replace(/\\(?=[A-Za-z_{}!?<>.|\^$#@\/\\])/g, '\x1b'); }

    function translatePara(src) {
        var trimmed = src.trim();
        if (trimmed !== src) {
            var core = translatePara(trimmed);
            return core === trimmed ? src : src.replace(trimmed, function () { return core; });
        }
        var n = norm(src);
        if (C.isKnownOutput(n, getTargetLang(), isAuto()) || !/[A-Za-z\u0080-￿]{2}/.test(n)) return src;
        if (C.cacheHas(n)) return denorm(C.cacheGet(n));
        var t = tokenize(n);
        if (!needs(t.key)) return src;
        if (C.cacheHas(t.key)) return denorm(fillTokens(C.cacheGet(t.key), t.tokens));
        queue(t.key, 'urgent');
        return src;
    }
    function peekPara(src) {
        var trimmed = src.trim();
        if (!trimmed) return src;
        var n = norm(trimmed), out = null;
        if (C.cacheHas(n)) out = C.cacheGet(n);
        else {
            var t = tokenize(n);
            if (C.cacheHas(t.key)) out = fillTokens(C.cacheGet(t.key), t.tokens, true);
        }
        return out === null ? src : src.replace(trimmed, function () { return denorm(out); });
    }
    WET.tr = function (text) {
        if (typeof text !== 'string' || !text || !isEnabled()) return text;
        return translatePara(text);
    };
    WET.trLine = function (line) {
        return isEnabled() ? M0 + line + M1 : line;
    };
    function fallback(expanded, limit) {
        if (!expanded || expanded.length < 2) return expanded;
        memoGuard();
        var memoKey = limit ? expanded + '\u0000' + limit : expanded;
        var hit = _fbMemo.get(memoKey);
        if (hit !== undefined) return hit;
        var pending = false, changed = false;
        var parsed = C.tplParse(expanded), tl = getTargetLang();
        var out = C.tplJoin(parsed, function (src) {
            if (src.indexOf(M0) >= 0) return src;
            var r = translatePara(src);
            if (r !== src) changed = true;
            else if (needs(norm(src))) pending = true;
            return r;
        }, limit || 0, tl);
        out = (changed ? out : expanded).replace(MARK_RE, '');
        if (!pending && !$gameParty.inBattle()) _fbMemo.set(memoKey, out);
        C.addCacheValue(norm(out));
        return out;
    }
    function wrapConvert(proto) {
        var orig = proto.convertEscapeCharacters;
        proto.convertEscapeCharacters = function (text) {
            var out = orig.call(this, text);
            if (typeof out !== 'string') return out;
            if (!isEnabled()) return out.indexOf(M0) >= 0 ? out.replace(MARK_RE, '') : out;
            return fallback(out, this instanceof Window_Message ? messageLimit(this) : 0);
        };
    }
    wrapConvert(Window_Base.prototype);
    if (Object.prototype.hasOwnProperty.call(Window_Message.prototype, 'convertEscapeCharacters')) wrapConvert(Window_Message.prototype);

    var _inChar = 0;
    ['processNormalCharacter', 'processCharacter'].forEach(function (fn) {
        [Window_Base.prototype, Window_Message.prototype].forEach(function (proto) {
            if (!Object.prototype.hasOwnProperty.call(proto, fn)) return;
            var orig = proto[fn];
            proto[fn] = function () {
                _inChar++;
                try { return orig.apply(this, arguments); }
                finally { _inChar--; }
            };
        });
    });

    function shownText(text) {
        if (text.indexOf(M0) >= 0 || text.indexOf(M1) >= 0) return text.replace(MARK_RE, '');
        if (_inChar || !isEnabled() || !/[A-Za-z\u0080-￿]{2}/.test(text)) return text;
        return translatePara(text);
    }
    var _createTextSprite = Window_Base.prototype._createTextSprite;
    Window_Base.prototype._createTextSprite = function (text, x, y, maxWidth) {
        if (typeof text !== 'string') return _createTextSprite.apply(this, arguments);
        var sprite = _createTextSprite.call(this, shownText(text), x, y, maxWidth);
        if (text.indexOf(M0) < 0) { sprite._wetSource = text; sprite._wetMaxWidth = maxWidth; }
        return sprite;
    };
    function updateTextSprite(sprite) {
        var shown = shownText(sprite._wetSource);
        if (sprite.text === shown) return;
        sprite.text = shown;
        sprite.name = shown;
        sprite.scale.x = 1;
        if (Number.isFinite(sprite._wetMaxWidth) && sprite.width > sprite._wetMaxWidth) sprite.scale.x = sprite._wetMaxWidth / sprite.width;
    }
    var _textWidth = Window_Base.prototype.textWidth;
    Window_Base.prototype.textWidth = function (text) {
        if (typeof text === 'string' && !_inChar && isEnabled() && text.indexOf(M0) < 0) text = peekPara(text);
        return _textWidth.call(this, text);
    };

    var _drawText = Bitmap.prototype.drawText;
    Bitmap.prototype.drawText = function (text, x, y, maxWidth, lineHeight, align) {
        var draw = text;
        if (typeof text === 'string' && text) {
            if (text.indexOf(M0) >= 0 || text.indexOf(M1) >= 0) draw = text.replace(MARK_RE, '');
            else if (!_inChar && isEnabled() && /[A-Za-z\u0080-￿]{2}/.test(text)) draw = translatePara(text);
        }
        if (draw !== text && maxWidth && maxWidth < 0x7FFFFFFF && this.measureTextWidth) {
            var size = this.fontSize, w = this.measureTextWidth(draw);
            if (w > maxWidth) {
                this.fontSize = Math.max(Math.floor(size * maxWidth / w), Math.floor(size * 0.55));
                _drawText.call(this, draw, x, y, maxWidth, lineHeight, align);
                this.fontSize = size;
                return;
            }
        }
        _drawText.call(this, draw, x, y, maxWidth, lineHeight, align);
    };
    var _measure = Bitmap.prototype.measureTextWidth;
    Bitmap.prototype.measureTextWidth = function (text) {
        return _measure.call(this, typeof text === 'string' && text.indexOf(M0) >= 0 ? text.replace(MARK_RE, '') : text);
    };

    var _msgWaits = new WeakMap();
    var _blockOverride = null;
    function waitForTexts(interp, texts) {
        var missing = texts.filter(function (k) { return !C.cacheHas(k) && needs(k); });
        if (!missing.length) { _msgWaits.delete(interp); return false; }
        var sig = missing.join('\u0000'), w = _msgWaits.get(interp);
        if (!w || w.sig !== sig) {
            w = { sig: sig, start: Date.now(), left: missing.length };
            _msgWaits.set(interp, w);
            missing.forEach(function (k) { queue(k, 'message', function () { w.left--; }); });
        }
        if (w.left > 0 && Date.now() - w.start < MESSAGE_WAIT_MS) return true;
        _msgWaits.delete(interp);
        return false;
    }
    function messageLimit(win) {
        var mw = win || (SceneManager._scene && SceneManager._scene._messageWindow);
        if (!mw || !mw.contentsWidth || !mw.contents) return 0;
        var a = mw.textWidth('abcdefghij') / 10, face = $gameMessage.faceName() ? 168 : 0;
        return a > 0 ? Math.floor((mw.contentsWidth() - face) / a) : 0;
    }
    var _msgGate = null;
    function holdMessage(win) {
        if (!isEnabled() || win._textState || !$gameMessage.hasText() || $gameMessage.scrollMode()) { _msgGate = null; return false; }
        var text = $gameMessage.allText();
        if (!_msgGate || _msgGate.text !== text) {
            _msgGate = { text: text, start: Date.now() };
            try { Window_Base.prototype.convertEscapeCharacters.call(win, text); } catch (e) { return false; }
        }
        return _inFlight > 0 && Date.now() - _msgGate.start < MESSAGE_WAIT_MS;
    }
    var _updateWait = Window_Message.prototype.updateWait;
    Window_Message.prototype.updateWait = function () {
        return holdMessage(this) || _updateWait.apply(this, arguments);
    };
    var _add = Game_Message.prototype.add;
    Game_Message.prototype.add = function (text) {
        if (_blockOverride) {
            var bo = _blockOverride;
            if (bo.lines) { var ls = bo.lines; bo.lines = null; ls.forEach(function (l) { _add.call(this, M0 + l + M1); }, this); }
            if (--bo.remaining <= 0) _blockOverride = null;
            return;
        }
        return _add.call(this, text);
    };
    var _command101 = Game_Interpreter.prototype.command101;
    Game_Interpreter.prototype.command101 = function () {
        if (!isEnabled() || $gameMessage.isBusy() || !this._list) return _command101.apply(this, arguments);
        var lines = [], i = this._index + 1;
        for (; this._list[i] && this._list[i].code === 401; i++) lines.push(this._list[i].parameters[0]);
        if (!lines.length) return _command101.apply(this, arguments);
        var text = lines.join('\n'), parsed = C.tplParse(text);
        var keys = parsed.filter(function (p) { return p.src && needs(p.src); }).map(function (p) { return p.src; });
        if (keys.length && waitForTexts(this, keys)) return false;
        if (keys.some(function (k) { return C.cacheHas(k); })) {
            var out = C.tplJoin(parsed, function (src) { return C.cacheHas(src) ? C.cacheGet(src) : src; }, messageLimit(), getTargetLang());
            C.addCacheValue(out);
            _blockOverride = { lines: out.split('\n'), remaining: lines.length };
        }
        try { return _command101.apply(this, arguments); }
        finally { _blockOverride = null; }
    };

    function refreshAllWindows() {
        var scene = SceneManager._scene;
        if (!scene) return;
        var visit = function (node) {
            if (!node) return;
            if (node instanceof Window_Base && !(node instanceof Window_Message) && typeof node.refresh === 'function' && node.visible !== false) {
                try { node.refresh(); } catch (e) {}
            }
            if (node.children) node.children.forEach(visit);
        };
        visit(scene);
        var visitSprites = function (node) {
            if (!node) return;
            if (node._wetSource !== undefined) updateTextSprite(node);
            if (node.children) node.children.forEach(visitSprites);
        };
        visitSprites(scene);
    }
    var _updateScene = SceneManager.updateScene;
    SceneManager.updateScene = function () {
        _updateScene.apply(this, arguments);
        if (_needsRefresh && this._sceneStarted && ++_refreshCooldown >= REFRESH_FRAMES) {
            _needsRefresh = false;
            _refreshCooldown = 0;
            refreshAllWindows();
        }
        updateBadge();
    };

    function queueMapTexts(mapData, prio) {
        if (!isEnabled() || !mapData) return 0;
        var set = new Set(), n = 0;
        C.extractObj(mapData, set, getTargetLang(), isAuto(), 'map');
        set.forEach(function (k) {
            if (C.cacheHas(k) || C.isFailed(k)) return;
            n++;
            C.request(k, prio).then(function (r) { if (r !== null) _needsRefresh = true; });
        });
        return n;
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.call(this, object);
        if (WET.isData(object, '$dataMap') && isEnabled()) {
            C.schedulerDemote('map', 'prefetch');
            queueMapTexts(object, 'map');
        }
    };

    var _fullRunning = false;
    function startBackgroundFull() {
        if (_fullRunning || !isEnabled()) return;
        var tl = getTargetLang(), auto = isAuto();
        var fp = C.computeFingerprint(tl, auto);
        if (fp && fp === C.scanFingerprint()) return;
        _fullRunning = true;
        var keys = [], promises = [], t0 = Date.now();
        C.collectAll(tl, auto, fp, { background: true }).forEach(function (k) {
            if (C.cacheHas(k) || C.isFailed(k)) return;
            keys.push(k);
            promises.push(C.request(k, 'prefetch'));
        });
        console.log('[W.E.T] Translator: ' + keys.length + ' texts in the background');
        Promise.all(promises).then(function () {
            _fullRunning = false;
            var left = keys.filter(function (k) { return !C.cacheHas(k) && !C.isFailed(k); }).length;
            if (left === 0 && getTargetLang() === tl) C.setScanFingerprint(fp);
            saveCache();
            console.log('[W.E.T] Translator: background done in ' + Math.round((Date.now() - t0) / 1000) + 's, ' + left + ' left');
        });
    }

    var badge = document.createElement('div');
    badge.id = 'drgn-tl-status';
    badge.style.cssText = 'position:fixed;bottom:8px;right:8px;z-index:99990;background:rgba(0,0,0,0.75);color:#ff8a00;' +
        'font:600 11px/1.2 "Segoe UI",Arial,sans-serif;padding:4px 10px;border-radius:4px;border:1px solid rgba(255,138,0,0.3);' +
        'pointer-events:none;display:none;letter-spacing:0.04em;';
    document.documentElement.appendChild(badge);
    var _badgeFrames = 0;
    function updateBadge() {
        if (++_badgeFrames < 30) return;
        _badgeFrames = 0;
        var st = C.schedulerStats(), near = st.message + st.urgent + st.map;
        if (isEnabled() && st.pausedMs > 0 && near + (st.active ? 1 : 0) > 0) {
            badge.textContent = 'Translation paused (provider limit) ' + Math.ceil(st.pausedMs / 1000) + 's';
            badge.style.display = 'block';
        } else if (isEnabled() && near > 0) {
            badge.textContent = 'Translating... ' + near;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    }

    var STACKS = {
        latin: "'Segoe UI', 'Noto Sans', Arial, 'Arial Unicode MS', sans-serif",
        ar: "'Segoe UI', Tahoma, 'Arial Unicode MS', sans-serif",
        th: "'Leelawadee UI', 'Noto Sans Thai', Tahoma, sans-serif",
        hi: "'Nirmala UI', 'Noto Sans Devanagari', sans-serif",
        'zh-CN': "'Microsoft YaHei', SimHei, sans-serif",
        'zh-TW': "'Microsoft JhengHei', sans-serif",
        ko: "'Malgun Gothic', sans-serif",
        ja: "'Yu Gothic', 'MS Gothic', sans-serif"
    };
    function fontStack(orig) {
        var custom = TL.settings && TL.settings.fontFamily;
        var base = (custom ? '"' + custom + '", ' : '') + orig;
        if (!isEnabled() || TL.official()) return base;
        var tl = getTargetLang();
        var stack = STACKS[tl] || (/^(he|fa|ur)$/.test(tl) ? STACKS.ar : (/^(bn|ta|te|kn|gu)$/.test(tl) ? STACKS.hi : STACKS.latin));
        return base + ', ' + stack;
    }
    TL.loadFont = function (family, done) {
        if (!family) { if (done) done(); return; }
        document.fonts.load('24px "' + family + '"').then(function () {
            _needsRefresh = true;
            if (done) done();
        }, function () { if (done) done(); });
    };
    [Window_Base.prototype, Window_SkillType.prototype].forEach(function (proto) {
        if (!Object.prototype.hasOwnProperty.call(proto, 'standardFontFace')) return;
        var orig = proto.standardFontFace;
        proto.standardFontFace = function () { return fontStack(orig.call(this)); };
    });

    TL.restoreOriginals = function () {};
    TL.startBackgroundFull = startBackgroundFull;
    TL.clearCacheRuntime = function () {
        TL._cacheCleared = false;
        C.schedulerReset();
        _retryAfter.clear();
        C.cacheClear();
        C.setCacheLang(getTargetLang());
        TL.settings.started = false;
        _needsRefresh = true;
    };
    TL.stopTranslation = function () { _needsRefresh = true; };
    TL.startTranslation = function () {
        _officialLoaded = null;
        loadOfficialTexts();
        _needsRefresh = true;
    };

    loadCache(true);
    TL.loadFont(TL.settings && TL.settings.fontFamily);
    var _titleCreate = Scene_Title.prototype.create;
    Scene_Title.prototype.create = function () {
        if (isEnabled() && C.cacheLang() !== getTargetLang()) loadCache(true);
        installRemLines();
        loadOfficialTexts();
        _titleCreate.call(this);
        startBackgroundFull();
    };
    var _mapStart = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        installRemLines();
        loadOfficialTexts();
        _mapStart.apply(this, arguments);
    };
})();
