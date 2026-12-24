// by DragnaStudios
(() => {
    'use strict';

    const C = window.DRGN_Core;
    if (!C) { console.error('[DRGN_PreloadTranslator] DRGN_Core not available. Aborting.'); return; }

    const PLUGIN_NAME        = 'DRGN_PreloadTranslator';
    const params             = PluginManager.parameters(PLUGIN_NAME);
    const CACHE_FILE         = 'translation_cache.json';
    const BATCH_SIZE         = Math.max(1, Math.min(50, Number(params.batchSize) || 18));
    const CONCURRENT_BATCHES = Math.max(1, Math.min(30, Number(params.concurrentBatches) || 12));
    const SKIP_THRESH        = 100;

    const getTargetLang = () => (window.DRGN_TL?.settings?.targetLang) || 'en';
    const getSourceLang = () => (window.DRGN_TL?.settings?.sourceLang) || 'en';
    const _isAutoMode   = () => getSourceLang() === 'auto';

    function loadCache() {
        if (window.DRGN_TL && window.DRGN_TL._cacheCleared) {
            window.DRGN_TL._cacheCleared = false;
            C.cacheClear();
            C.setCacheLang(getTargetLang());
            return;
        }
        C.cacheLoad(CACHE_FILE, getTargetLang());
    }

    function saveCache() {
        C.cacheSave(CACHE_FILE, getSourceLang());
    }
    function saveCacheSync() {
        if (C.cacheSaveSync) C.cacheSaveSync(CACHE_FILE, getSourceLang());
        else C.cacheSave(CACHE_FILE, getSourceLang());
    }

    let _xlateStartTime = 0;
    let _xlateStartDone = 0;
    let _elapsedStart   = 0;



    function _isDone(str) { return C.cacheHas(str) || C.isFailed(str); }

    function shouldShow() {
        try {
            var tl = getTargetLang();
            var auto = _isAutoMode();
            var fp = C.computeFingerprint(tl, auto);
            if (fp && fp === C.scanFingerprint()) {
                console.log('[' + PLUGIN_NAME + '] Game data unchanged since last complete scan. Skipping preload.');
                return false;
            }
            var all = C.collectAll(tl, auto, fp, { maps: false });
            var total = 0, done = 0;
            all.forEach(function(str) {
                total++;
                if (_isDone(str)) done++;
            });
            var pct = total === 0 ? 100 : (done / total) * 100;
            console.log('[' + PLUGIN_NAME + '] Full scan: ' + done + '/' + total + ' (' + pct.toFixed(1) + '%) done (' + C.failedCount() + ' known failures). Threshold: ' + SKIP_THRESH + '%');
            if (pct >= SKIP_THRESH) {
                C.setScanFingerprint(fp);
                saveCacheSync();
                return false;
            }
            return true;
        } catch (e) {
            return false;
        }
    }

    const S = { IDLE: 0, SCANNING: 1, TRANSLATING: 2, SAVING: 3, DONE: 4 };

    class Scene_TranslationPreload extends Scene_Base {

        create() {
            super.create();
            this._state         = S.IDLE;
            this._strings       = [];
            this._allStrings    = [];
            this._pendingSet    = new Set();
            this._total         = 0;
            this._done          = 0;
            this._batchIdx      = 0;
            this._activeBatches = 0;
            this._retryRound    = 0;
            this._bgInterval    = null;
            this._statusText    = 'Initializing...';
            this._overlay       = null;
            this._rippleInt     = null;

            this._buildHTML();
            this._refreshUI();

            this._hiddenCanvases = [];
            document.querySelectorAll('canvas').forEach(function(c) {
                this._hiddenCanvases.push({ el: c, prev: c.style.visibility });
                c.style.visibility = 'hidden';
            }.bind(this));
        }

        _buildHTML() {
            if (!document.getElementById('drgn-pl-style')) {
                var st = document.createElement('style');
                st.id = 'drgn-pl-style';
                st.textContent = '\
                #drgn-pl {\
                    position:fixed; left:0; top:0; right:0; bottom:0;\
                    width:100%; height:100%;\
                    z-index:2147483647;\
                    background: radial-gradient(ellipse at 50% 48%, #141010 0%, #080606 100%);\
                    display:flex; flex-direction:column;\
                    align-items:center; justify-content:center;\
                    font-family:"Segoe UI",system-ui,Arial,sans-serif;\
                    overflow:hidden;\
                    transform:none !important;\
                    margin:0; padding:0; border:none; box-sizing:border-box;\
                }\
                #drgn-pl::before {\
                    content:""; position:absolute; inset:0;\
                    background:radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.65) 100%);\
                    pointer-events:none; z-index:1;\
                }\
                #drgn-pl::after {\
                    content:""; position:absolute; inset:0;\
                    background-image:\
                        linear-gradient(rgba(255,138,0,.018) 1px,transparent 1px),\
                        linear-gradient(90deg,rgba(255,138,0,.018) 1px,transparent 1px);\
                    background-size:48px 48px;\
                    pointer-events:none; z-index:1;\
                }\
                #drgn-pl-ripples {\
                    position:absolute; inset:0;\
                    pointer-events:none; overflow:hidden; z-index:2;\
                }\
                @keyframes drgnRippleExpand {\
                    0%   { transform:scale(0); opacity:.65; }\
                    55%  { opacity:.22; }\
                    100% { transform:scale(1); opacity:0; }\
                }\
                .drgn-pl-ripple {\
                    position:absolute; border-radius:50%;\
                    border:1.5px solid rgba(255,138,0,.4);\
                    transform:scale(0); opacity:0;\
                    animation:drgnRippleExpand var(--d,3s) cubic-bezier(.2,.6,.4,1) forwards;\
                    pointer-events:none;\
                }\
                .drgn-pl-ripple.r2 {\
                    animation-delay:.38s;\
                    border-color:rgba(255,80,0,.22);\
                    border-width:1px;\
                }\
                .drgn-pl-ripple.r3 {\
                    animation-delay:.76s;\
                    border-color:rgba(255,138,0,.1);\
                    border-width:1px;\
                }\
                #drgn-pl-content {\
                    position:relative; z-index:3;\
                    display:flex; flex-direction:column;\
                    align-items:center; width:min(520px,90vw);\
                    box-sizing:border-box; padding:0 8px;\
                }\
                #drgn-pl-brand {\
                    font-size:13px; font-weight:700;\
                    letter-spacing:.22em; text-transform:uppercase;\
                    color:#7a4018; margin-bottom:24px;\
                    display:flex; align-items:center; gap:12px;\
                }\
                #drgn-pl-brand::before,\
                #drgn-pl-brand::after {\
                    content:""; display:block;\
                    width:36px; height:1px;\
                    background:linear-gradient(90deg,transparent,#7a3a10);\
                }\
                #drgn-pl-title {\
                    color:#ff8a00;\
                    font-size:20px; font-weight:700;\
                    letter-spacing:.14em; text-transform:uppercase;\
                    margin-bottom:4px;\
                    text-shadow:0 0 28px rgba(255,138,0,.22), 0 0 60px rgba(255,80,0,.08);\
                }\
                #drgn-pl-sep {\
                    width:40px; height:2px; margin:12px 0 26px;\
                    background:linear-gradient(90deg,transparent,#ff5c00 50%,transparent);\
                    opacity:.55;\
                }\
                #drgn-pl-pct {\
                    font-size:38px; font-weight:700; letter-spacing:.02em;\
                    color:#ff8a00; margin-bottom:16px;\
                    text-shadow:0 0 18px rgba(255,138,0,.18);\
                    font-variant-numeric:tabular-nums;\
                    transition:color .3s;\
                }\
                #drgn-pl-track {\
                    width:min(440px,80vw); height:3px;\
                    background:#160c06; border-radius:2px;\
                    overflow:hidden; margin-bottom:22px;\
                    position:relative;\
                }\
                #drgn-pl-track::after {\
                    content:""; position:absolute; inset:0;\
                    background:linear-gradient(90deg,transparent,rgba(255,138,0,.06),transparent);\
                    animation:drgnSheen 2.8s ease-in-out infinite;\
                }\
                @keyframes drgnSheen {\
                    0%{transform:translateX(-100%)} 100%{transform:translateX(100%)}\
                }\
                #drgn-pl-fill {\
                    height:100%; width:0%;\
                    background:linear-gradient(90deg,#c24400,#ff8a00 60%,#ffb040);\
                    border-radius:2px; position:relative;\
                    transition:width .28s ease;\
                    box-shadow:0 0 10px rgba(255,138,0,.45);\
                }\
                #drgn-pl-fill::after {\
                    content:""; position:absolute;\
                    right:0; top:0; bottom:0; width:18px;\
                    background:linear-gradient(90deg,transparent,rgba(255,230,180,.7));\
                    border-radius:0 2px 2px 0;\
                }\
                #drgn-pl-status {\
                    font-size:13px; font-weight:600;\
                    letter-spacing:.1em; text-transform:uppercase;\
                    color:#a05828; margin-bottom:10px;\
                    transition:color .4s;\
                }\
                #drgn-pl-counter {\
                    font-size:13px; color:#6a3a18;\
                    letter-spacing:.06em;\
                    font-variant-numeric:tabular-nums;\
                }\
                #drgn-pl-eta {\
                    font-size:12px; color:#7a4820;\
                    letter-spacing:.07em; margin-top:8px;\
                    font-variant-numeric:tabular-nums;\
                }\
                #drgn-pl-netrow {\
                    display:flex; gap:28px; justify-content:center;\
                    margin-top:4px;\
                }\
                #drgn-pl-speed, #drgn-pl-time {\
                    font-size:11px; color:#4e2a0e;\
                    letter-spacing:.07em;\
                    font-variant-numeric:tabular-nums;\
                }\
                #drgn-pl-hint {\
                    font-size:11px; color:#4a2808;\
                    letter-spacing:.1em; text-transform:uppercase;\
                    margin-top:18px; opacity:.75;\
                }\
                #drgn-pl-warn {\
                    position:absolute; bottom:22px;\
                    left:0; right:0; text-align:center;\
                    font-size:10px; letter-spacing:.12em;\
                    text-transform:uppercase;\
                    color:#1e1008; z-index:3;\
                }';
                document.head.appendChild(st);
            }

            var el = document.createElement('div');
            el.id = 'drgn-pl';
            el.innerHTML =
                '<div id="drgn-pl-ripples"></div>' +
                '<div id="drgn-pl-content">' +
                '    <div id="drgn-pl-brand">Dragna Translation Mod</div>' +
                '    <div id="drgn-pl-title">Loading Translation</div>' +
                '    <div id="drgn-pl-sep"></div>' +
                '    <div id="drgn-pl-pct">0%</div>' +
                '    <div id="drgn-pl-track"><div id="drgn-pl-fill"></div></div>' +
                '    <div id="drgn-pl-status">Initializing...</div>' +
                '    <div id="drgn-pl-counter">&nbsp;</div>' +
                '    <div id="drgn-pl-eta">&nbsp;</div>' +
                '    <div id="drgn-pl-netrow">' +
                '        <span id="drgn-pl-speed">&nbsp;</span>' +
                '        <span id="drgn-pl-time">&nbsp;</span>' +
                '    </div>' +
                '    <div id="drgn-pl-hint">This may take a few minutes</div>' +
                '</div>' +
                '<div id="drgn-pl-warn">Do not close the game during translation</div>';

            document.documentElement.appendChild(el);
            this._overlay = el;

            var self = this;
            var _resize = function() {
                var w = window.outerWidth  || screen.width;
                var h = window.outerHeight || screen.height;
                el.style.width  = w + 'px';
                el.style.height = h + 'px';
            };
            _resize();
            window.addEventListener('resize', _resize);
            this._resizeFn = _resize;

            this._spawnRipple();
            this._rippleInt = setInterval(function() { self._spawnRipple(); }, 1100);
        }

        _spawnRipple() {
            var container = document.getElementById('drgn-pl-ripples');
            if (!container) return;
            var W    = this._overlay ? this._overlay.offsetWidth  || window.outerWidth  : window.outerWidth;
            var H    = this._overlay ? this._overlay.offsetHeight || window.outerHeight : window.outerHeight;
            var size = 80  + Math.random() * 280;
            var x    = Math.random() * W;
            var y    = Math.random() * H;
            var dur  = (2.8 + Math.random() * 2.4).toFixed(2) + 's';
            var rings = Math.random() < 0.5 ? 3 : Math.random() < 0.65 ? 2 : 1;

            for (var r = 0; r < rings; r++) {
                var d = document.createElement('div');
                d.className = 'drgn-pl-ripple' + (r === 1 ? ' r2' : r === 2 ? ' r3' : '');
                d.style.cssText =
                    'width:' + size + 'px;height:' + size + 'px;' +
                    'left:' + (x - size / 2) + 'px;top:' + (y - size / 2) + 'px;' +
                    '--d:' + dur + ';';
                container.appendChild(d);
                setTimeout(function(elem) { if (elem.parentNode) elem.remove(); }.bind(null, d),
                    (parseFloat(dur) + 1.2) * 1000);
            }
        }

        _refreshUI() {
            var pct       = this._total > 0 ? this._done / this._total : 0;
            var pctNum    = this._done >= this._total ? 100 : Math.max(0, Math.min(99.9, pct * 100));
            var pctEl     = document.getElementById('drgn-pl-pct');
            var fillEl    = document.getElementById('drgn-pl-fill');
            var statusEl  = document.getElementById('drgn-pl-status');
            var counterEl = document.getElementById('drgn-pl-counter');
            var etaEl     = document.getElementById('drgn-pl-eta');
            var speedEl   = document.getElementById('drgn-pl-speed');
            var timeEl    = document.getElementById('drgn-pl-time');
            if (!pctEl) return;

            pctEl.textContent     = (pctNum % 1 === 0 ? pctNum.toFixed(0) : pctNum.toFixed(1)) + '%';
            fillEl.style.width    = (pct * 100).toFixed(1) + '%';
            statusEl.textContent  = this._statusText;
            counterEl.textContent = this._total > 0
                ? this._done + ' / ' + this._total + ' strings'
                : '\u00A0';

            if (etaEl) {
                var etaTxt = '\u00A0';
                if (_xlateStartTime > 0 && this._total > 0 && this._done > _xlateStartDone) {
                    var elapsed = Date.now() - _xlateStartTime;
                    var rate    = (this._done - _xlateStartDone) / elapsed;
                    var rem     = this._total - this._done;
                    if (rem > 0 && rate > 0) {
                        var etaSec = Math.round(rem / rate / 1000);
                        var mm = Math.floor(etaSec / 60);
                        var ss = etaSec % 60;
                        etaTxt = 'ETA  ' + (mm > 0 ? mm + 'm ' : '') + ss + 's';
                    } else if (rem <= 0) {
                        etaTxt = 'ETA  \u2014';
                    }
                }
                etaEl.textContent = etaTxt;
            }

            if (speedEl) {
                var secs = _xlateStartTime > 0 ? (Date.now() - _xlateStartTime) / 1000 : 0;
                var sps  = secs > 1 ? (this._done - _xlateStartDone) / secs : 0;
                speedEl.textContent = sps > 0 ? sps.toFixed(1) + ' strings/s' : '\u00A0';
            }

            if (timeEl) {
                if (_elapsedStart > 0) {
                    var totalSec = Math.floor((Date.now() - _elapsedStart) / 1000);
                    var em = Math.floor(totalSec / 60);
                    var es = totalSec % 60;
                    timeEl.textContent = (em > 0 ? em + 'm ' : '') + String(es).padStart(2, '0') + 's';
                } else {
                    timeEl.textContent = '\u00A0';
                }
            }

            if (pct >= 1) pctEl.style.color = '#ffb040';
        }

        terminate() {
            super.terminate();
            if (window.DRGN_TL && window.DRGN_TL.stopUiBgm) window.DRGN_TL.stopUiBgm();
            if (this._bgInterval)  { clearInterval(this._bgInterval);  this._bgInterval  = null; }
            if (this._rippleInt)   { clearInterval(this._rippleInt);   this._rippleInt   = null; }
            if (this._elapsedInt)  { clearInterval(this._elapsedInt);  this._elapsedInt  = null; }
            if (this._resizeFn)    { window.removeEventListener('resize', this._resizeFn); this._resizeFn = null; }
            if (this._overlay && this._overlay.parentNode) this._overlay.remove();
            this._overlay = null;
            if (this._hiddenCanvases) {
                this._hiddenCanvases.forEach(function(item) { item.el.style.visibility = item.prev || ''; });
                this._hiddenCanvases = null;
            }
        }

        start() {
            super.start();
            this._state      = S.SCANNING;
            this._statusText = 'Scanning game text...';
            this._refreshUI();

            _elapsedStart    = Date.now();
            var self         = this;
            this._elapsedInt = setInterval(function() { self._refreshUI(); }, 1000);

            this._bgInterval = setInterval(function() {
                try {
                    switch (self._state) {
                        case S.SCANNING:    self._doScan();      break;
                        case S.TRANSLATING: self._doTranslate(); break;
                        case S.SAVING:      self._doSave();      break;
                    }
                } catch (err) {
                    console.error('[DRGN_PreloadTranslator] Interval error:', err);
                    if (self._bgInterval) { clearInterval(self._bgInterval); self._bgInterval = null; }
                    self._statusText = 'Error — returning to title...';
                    self._refreshUI();
                    setTimeout(function() { SceneManager.goto(Scene_Title); }, 2000);
                }
            }, 16);
        }

        update() {
            super.update();
        }

        _doScan() {
            try {
                loadCache();
                var tl             = getTargetLang();
                this._fp           = C.computeFingerprint(tl, _isAutoMode());
                var all            = C.collectAll(tl, _isAutoMode(), this._fp, { maps: false });
                this._allStrings   = [...all];
                this._strings      = this._allStrings.filter(function(s) { return !_isDone(s); });
                this._total        = this._allStrings.length;
                this._done         = this._allStrings.length - this._strings.length;

                if (this._strings.length === 0) {
                    this._statusText = 'All strings already translated!';
                    this._done = this._total;
                    this._state = S.SAVING;
                } else {
                    this._statusText = 'Found ' + this._strings.length + ' strings. Translating...';
                    _xlateStartTime  = Date.now();
                    _xlateStartDone  = this._done;
                    this._state = S.TRANSLATING;
                    this._startRequests();
                }
                this._refreshUI();
            } catch (err) {
                console.error('[DRGN_PreloadTranslator] Error during scan:', err);
                this._statusText = 'Scan error — returning to title...';
                this._refreshUI();
                if (this._bgInterval) { clearInterval(this._bgInterval); this._bgInterval = null; }
                setTimeout(function() { SceneManager.goto(Scene_Title); }, 2000);
            }
        }

        _startRequests() {
            var self = this;
            this._outstanding = this._strings.length;
            this._strings.forEach(function(s) {
                C.request(s, 'preload').then(function(result) {
                    self._outstanding--;
                    self._done++;
                    if (self._done % 200 === 0) saveCache();
                });
            });
        }

        _doTranslate() {
            var st = C.schedulerStats();
            if (st.pausedMs > 0) {
                this._statusText = 'Translator is limiting requests — resuming in ' + Math.ceil(st.pausedMs / 1000) + 's';
            } else if (this._outstanding > 0) {
                this._statusText = 'Translating...';
            }
            if (this._outstanding <= 0) {
                this._statusText = 'Saving...';
                this._state = S.SAVING;
                this._refreshUI();
            }
        }

        _doSave() {
            if (this._bgInterval) { clearInterval(this._bgInterval); this._bgInterval = null; }
            C.cacheMarkDirty();
            saveCacheSync();
            try {
                var failed = this._allStrings.filter(function(s) { return !C.cacheHas(s); });
                if (failed.length === 0 && C.fs) {
                    try { C.fs.unlinkSync(C.abs('translation_errors.log')); } catch (_) {}
                }
                if (failed.length > 0) {
                    var now  = new Date();
                    var pad  = function(n) { return String(n).padStart(2, '0'); };
                    var stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) +
                                ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
                    var lines = [
                        '=== DRGN Translation Error Log ===',
                        'Date    : ' + stamp,
                        'Language: ' + getTargetLang(),
                        'Failed  : ' + failed.length + ' / ' + this._allStrings.length + ' strings',
                        '',
                        '--- Untranslated strings ---',
                    ];
                    failed.forEach(function(s, i) {
                        lines.push('[' + (i + 1) + '] ' + (C.isBlockKey(s) ? '[message] ' + s.slice(1) : s).replace(/\n/g, ' / '));
                    });
                    if (C.fs) C.fs.writeFileSync(C.abs('translation_errors.log'), lines.join('\n'), 'utf8');
                }
            } catch (e) {  }
            _xlateStartTime  = 0;
            this._statusText = 'Translation complete! Starting game...';
            this._done       = this._total;
            this._refreshUI();
            this._state = S.DONE;
            setTimeout(function() {
                SceneManager.goto(Scene_Title);
            }, 1500);
        }
    }

    if (window.DRGN_TL) window.DRGN_TL._shouldPreload = shouldShow;
    loadCache();

    window.Scene_TranslationPreload = Scene_TranslationPreload;

    console.log('[' + PLUGIN_NAME + '] v4.2 Loaded. Batch: ' + BATCH_SIZE + 'x' + CONCURRENT_BATCHES + '. Target: ' + getTargetLang() + '.');

})();
