// by DragnaStudios
(function () {
    'use strict';
    if (window.DRGN_Core) return;

    var CORE_VERSION = '4.2';

    var isNwjs     = typeof require !== 'undefined' && typeof process !== 'undefined';
    var fs         = isNwjs ? require('fs')   : null;
    var path       = isNwjs ? require('path') : null;
    var abs        = function (rel) { return path.join(WET.MOD_DIR, 'translator', rel); };
    var gameAbs    = function (rel) { return path.join(WET.WWW, rel); };
    var LS_CACHE_KEY = 'DRGN_TL_cache';

    var CJK_RE      = /[\u3040-\u30FA\u30FD-\u30FF\u4E00-\u9FFF\uFF66-\uFF9F]/;
    var CJK_G_RE    = /[\u3040-\u30FA\u30FD-\u30FF\u4E00-\u9FFF\uFF66-\uFF9F]/g;
    var CJK_FULL_RE = /[\u3040-\u30FF\u4E00-\u9FFF\uFF00-\uFFEF\u2E80-\u2EFF\u3000-\u303F]/;
    var HANGUL_RE   = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;
    var CYRILLIC_RE = /[\u0400-\u04FF\u0500-\u052F]/;
    var ARABIC_RE   = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    var HEBREW_RE   = /[\u0590-\u05FF]/;
    var THAI_RE     = /[\u0E00-\u0E7F]/;
    var DEVNAG_RE   = /[\u0900-\u097F]/;
    var GREEK_RE    = /[\u0370-\u03FF]/;
    var BENGALI_RE  = /[\u0980-\u09FF]/;
    var TAMIL_RE    = /[\u0B80-\u0BFF]/;
    var TELUGU_RE   = /[\u0C00-\u0C7F]/;
    var KANNADA_RE  = /[\u0C80-\u0CFF]/;
    var GUJARATI_RE = /[\u0A80-\u0AFF]/;
    var GEORGIAN_RE = /[\u10A0-\u10FF]/;
    var ARMENIAN_RE = /[\u0530-\u058F]/;
    var LATIN_EXT   = /[\u00C0-\u024F\u1E00-\u1EFF]/;

    var SCRIPT_LANG_MAP = {
        cyrillic:   { re: new RegExp(CYRILLIC_RE.source, 'g'), langs: ['ru','uk','bg','sr','be','mk','bs','hr','sl'] },
        arabic:     { re: new RegExp(ARABIC_RE.source, 'g'),   langs: ['ar','fa','ur'] },
        hebrew:     { re: new RegExp(HEBREW_RE.source, 'g'),   langs: ['he'] },
        thai:       { re: new RegExp(THAI_RE.source, 'g'),     langs: ['th'] },
        devanagari: { re: new RegExp(DEVNAG_RE.source, 'g'),   langs: ['hi'] },
        greek:      { re: new RegExp(GREEK_RE.source, 'g'),    langs: ['el'] },
        bengali:    { re: new RegExp(BENGALI_RE.source, 'g'),  langs: ['bn'] },
        tamil:      { re: new RegExp(TAMIL_RE.source, 'g'),    langs: ['ta'] },
        telugu:     { re: new RegExp(TELUGU_RE.source, 'g'),   langs: ['te'] },
        kannada:    { re: new RegExp(KANNADA_RE.source, 'g'),  langs: ['kn'] },
        gujarati:   { re: new RegExp(GUJARATI_RE.source, 'g'), langs: ['gu'] },
        georgian:   { re: new RegExp(GEORGIAN_RE.source, 'g'), langs: ['ka'] },
        armenian:   { re: new RegExp(ARMENIAN_RE.source, 'g'), langs: ['hy'] },
    };

    var ESC_RE = /[\\\x1b](?:[A-Za-z_]+\d*(?:\[[^\]]*\])?(?:<[^>\n]*>)?|[!?<>{}\\.|\^$#@\/])|%\d+|⟦\d+⟧|<(?:BR|WordWrap|line break)>/gi;

    var GT_DOMAINS = [
        'translate.googleapis.com',
        'translate.google.com',
        'translate.google.co.jp',
        'translate.google.de',
        'translate.google.fr',
        'translate.google.co.uk',
        'translate.google.es',
        'translate.google.it',
        'translate.google.com.br',
        'translate.google.com.au',
        'translate.google.ca',
        'translate.google.co.in',
        'translate.google.com.mx',
        'translate.google.nl',
        'translate.google.co.kr',
        'translate.google.ru',
        'translate.google.pl',
        'translate.google.com.tw',
    ];
    var GT_PRIMARY_DOMAIN = GT_DOMAINS[0];
    var _domIdx = 0;
    var _domCooldowns = new Map();

    function domainNext()      { return GT_DOMAINS[_domIdx++ % GT_DOMAINS.length]; }
    function domainAvailable()  {
        var now = Date.now();
        var primaryCd = _domCooldowns.get(GT_PRIMARY_DOMAIN);
        if (!primaryCd || now > primaryCd) return GT_PRIMARY_DOMAIN;
        for (var i = 0; i < GT_DOMAINS.length; i++) {
            var d  = domainNext();
            var cd = _domCooldowns.get(d);
            if (!cd || now > cd) return d;
        }
        return GT_PRIMARY_DOMAIN;
    }
    function domainCooldown(d, ms) { _domCooldowns.set(d, Date.now() + (ms || 30000)); }

    function detectScript(text) {
        if (!text) return 'unknown';
        var letters = (text.match(/[\p{L}]/gu) || []);
        if (letters.length === 0) return 'unknown';
        var n = letters.length;
        var counts = { latin: 0 };

        for (var i = 0; i < n; i++) {
            var c = letters[i];
            if      (CJK_RE.test(c))      counts.cjk      = (counts.cjk      || 0) + 1;
            else if (HANGUL_RE.test(c))    counts.hangul    = (counts.hangul    || 0) + 1;
            else if (CYRILLIC_RE.test(c))  counts.cyrillic  = (counts.cyrillic  || 0) + 1;
            else if (ARABIC_RE.test(c))    counts.arabic    = (counts.arabic    || 0) + 1;
            else if (HEBREW_RE.test(c))    counts.hebrew    = (counts.hebrew    || 0) + 1;
            else if (THAI_RE.test(c))      counts.thai      = (counts.thai      || 0) + 1;
            else if (DEVNAG_RE.test(c))    counts.devanagari= (counts.devanagari|| 0) + 1;
            else if (GREEK_RE.test(c))     counts.greek     = (counts.greek     || 0) + 1;
            else if (BENGALI_RE.test(c))   counts.bengali   = (counts.bengali   || 0) + 1;
            else if (TAMIL_RE.test(c))     counts.tamil     = (counts.tamil     || 0) + 1;
            else if (TELUGU_RE.test(c))    counts.telugu    = (counts.telugu    || 0) + 1;
            else if (KANNADA_RE.test(c))   counts.kannada   = (counts.kannada   || 0) + 1;
            else if (GUJARATI_RE.test(c))  counts.gujarati  = (counts.gujarati  || 0) + 1;
            else if (GEORGIAN_RE.test(c))  counts.georgian  = (counts.georgian  || 0) + 1;
            else if (ARMENIAN_RE.test(c))  counts.armenian  = (counts.armenian  || 0) + 1;
            else                           counts.latin++;
        }

        var best = 'latin', bestN = 0;
        for (var k in counts) { if (counts[k] > bestN) { bestN = counts[k]; best = k; } }
        return best;
    }

    function detectSourceLang(text, fallback) {
        var s = detectScript(text);
        switch (s) {
            case 'cjk':       return 'ja';
            case 'hangul':    return 'ko';
            case 'cyrillic':  return 'ru';
            case 'arabic':    return 'ar';
            case 'hebrew':    return 'he';
            case 'thai':      return 'th';
            case 'devanagari':return 'hi';
            case 'greek':     return 'el';
            case 'bengali':   return 'bn';
            case 'tamil':     return 'ta';
            case 'telugu':    return 'te';
            case 'kannada':   return 'kn';
            case 'gujarati':  return 'gu';
            case 'georgian':  return 'ka';
            case 'armenian':  return 'hy';
            default:          return fallback || 'auto';
        }
    }

    function isAlreadyTargetLang(text, tl) {
        var totalLetters = (text.match(/[\p{L}]/gu) || []).length;
        if (totalLetters === 0) return false;

        if (tl === 'ja' || tl === 'zh-CN' || tl === 'zh-TW') {
            return (text.match(/[\u3040-\u30FF\u4E00-\u9FFF\uFF65-\uFF9F]/g) || []).length / totalLetters > 0.4;
        }
        if (tl === 'ko') return (text.match(HANGUL_RE) || []).length / totalLetters > 0.4;

        if (CJK_RE.test(text) || HANGUL_RE.test(text)) return false;

        if (tl === 'en') {
            return (text.match(/[a-zA-Z]/g) || []).length / totalLetters > 0.80;
        }

        for (var sk in SCRIPT_LANG_MAP) {
            var entry = SCRIPT_LANG_MAP[sk];
            if (entry.langs.indexOf(tl) !== -1) {
                var m = (text.match(entry.re) || []).length;
                return m / totalLetters > 0.4;
            }
        }
        if (CYRILLIC_RE.test(text) || ARABIC_RE.test(text) || HEBREW_RE.test(text) ||
            THAI_RE.test(text) || DEVNAG_RE.test(text) || GREEK_RE.test(text) ||
            BENGALI_RE.test(text) || TAMIL_RE.test(text) || TELUGU_RE.test(text) ||
            GEORGIAN_RE.test(text) || ARMENIAN_RE.test(text)) {
            return false;
        }

        return false;
    }

    var RB_TEST_RE  = /\\RB\[/i;
    var RB_RE       = /\\RB\[([^,\]]*),([^\]]*)\]/gi;
    function rubyToText(text) {
        return text.replace(RB_RE, function (_, base) { return base; });
    }

    function pickSourceLang(texts, auto) {
        var arr = Array.isArray(texts) ? texts : [texts];
        if (window.DRGN_TL && window.DRGN_TL.official && window.DRGN_TL.official() && window.DRGN_TL.settings.targetLang !== 'en') return 'en';
        var fixedSrc = window.DRGN_TL && window.DRGN_TL.settings && window.DRGN_TL.settings.sourceLang;
        if (fixedSrc && fixedSrc !== 'auto') return fixedSrc;
        var withCjk = 0, withHangul = 0;
        for (var i = 0; i < arr.length; i++) {
            if (CJK_RE.test(arr[i])) withCjk++;
            else if (HANGUL_RE.test(arr[i])) withHangul++;
        }
        if (withCjk === arr.length) return 'ja';
        if (withHangul === arr.length) return 'ko';
        if (withCjk === 0 && withHangul === 0 && !auto) return detectSourceLang(arr.join(' '), 'auto');
        return 'auto';
    }

    var MOAN_MARK_RE  = /[ー〜～♥♡❤]/;
    var MOAN_STRIP_RE = /[\sー〜～~♥♡❤…‥・!?！？。、,.'"“”「」『』（）()\-―♪☆★]+/g;
    var MOAN_KANA_RE  = /^[あいうえおぁぃぅぇぉんっはひふへほくぐぎむゃゅょアイウエオァィゥェォンッハヒフヘホクグギムャュョ]+$/;
    var LATIN_ONLY_RE = /^[A-Za-z]+$/;
    function moanKind(text) {
        if (!text || /[一-鿿]/.test(text)) return 0;
        var s = stripAllEsc(text);
        if (!MOAN_MARK_RE.test(s)) return 0;
        var core = s.replace(MOAN_STRIP_RE, '');
        if (!core || core.length > 24) return 0;
        if (LATIN_ONLY_RE.test(core)) return 2;
        var kanaOnly = core.replace(/[A-Za-z]/g, '');
        if (kanaOnly && MOAN_KANA_RE.test(kanaOnly)) return 1;
        return 0;
    }

    var KANA_ROMA = {
        'あ':'a','い':'i','う':'u','え':'e','お':'o','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o',
        'ん':'n','は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho','く':'ku','ぐ':'gu','ぎ':'gi','む':'mu'
    };
    var SMALL_Y = { 'ゃ':'a', 'ゅ':'u', 'ょ':'o' };
    function romanizeMoan(text) {
        var out = '', pendingTsu = false;
        var s = text.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
        for (var i = 0; i < s.length; i++) {
            var ch = s[i];
            if (SMALL_Y[ch] && /i$/.test(out)) { out = out.slice(0, -1) + 'y' + SMALL_Y[ch]; continue; }
            if (ch === 'っ') { pendingTsu = true; continue; }
            var r = KANA_ROMA[ch];
            if (r) {
                if (pendingTsu && /^[^aiueon]/.test(r)) r = r[0] + r;
                pendingTsu = false;
                out += r;
                continue;
            }
            pendingTsu = false;
            out += ch;
        }
        return out.replace(/(^|[\s♥♡❤…!?！？、。「『(（])([a-z])/g, function (_, p, c) { return p + c.toUpperCase(); });
    }

    function localTranslate(text, tl) {
        if (tl === 'ja' || tl === 'zh-CN' || tl === 'zh-TW' || tl === 'ko') return null;
        var k = moanKind(text);
        if (k === 2) return text;
        if (k === 1) return romanizeMoan(text);
        return null;
    }

    var _needsMemo = new Map();
    function _clearNeedsMemo() { if (_needsMemo.size) _needsMemo = new Map(); }

    function needsTranslation(text, tl, isAuto) {
        if (!text || typeof text !== 'string') return false;
        var srcKey = isAuto ? '*' : ((window.DRGN_TL && window.DRGN_TL.settings && window.DRGN_TL.settings.sourceLang) || '');
        var mk = tl + '|' + srcKey + '|' + text;
        var hit = _needsMemo.get(mk);
        if (hit !== undefined) return hit;
        var res = _needsTranslationRaw(text, tl, isAuto);
        if (_needsMemo.size > 50000) _needsMemo = new Map();
        _needsMemo.set(mk, res);
        return res;
    }

    var LANG_SCRIPT = {
        ja: CJK_RE, 'zh-CN': CJK_RE, 'zh-TW': CJK_RE, ko: HANGUL_RE,
        ru: CYRILLIC_RE, uk: CYRILLIC_RE, bg: CYRILLIC_RE, sr: CYRILLIC_RE, be: CYRILLIC_RE, mk: CYRILLIC_RE,
        ar: ARABIC_RE, fa: ARABIC_RE, ur: ARABIC_RE, he: HEBREW_RE, th: THAI_RE, hi: DEVNAG_RE,
        el: GREEK_RE, bn: BENGALI_RE, ta: TAMIL_RE, te: TELUGU_RE, kn: KANNADA_RE, gu: GUJARATI_RE,
        ka: GEORGIAN_RE, hy: ARMENIAN_RE
    };
    function textMatchesLang(text, lang) {
        var re = LANG_SCRIPT[lang];
        if (re) return re.test(text);
        return /[A-Za-zÀ-ɏ]{2,}/.test(stripAllEsc(text));
    }

    function _needsTranslationRaw(text, tl, isAuto) {
        var t = text.trim();
        if (t.length < 2) return false;

        if (/\.(?:png|jpg|jpeg|gif|ogg|mp3|wav|json|js|css|ttf|woff|webp|svg|mp4|webm|bmp|ico)$/i.test(t)) return false;
        if (t.startsWith('http') || t.startsWith('//') || t.startsWith('data:')) return false;
        if (!/[\p{L}]/u.test(t)) return false;
        if (/^[\s\p{P}\p{S}\p{N}]+$/u.test(t)) return false;

        if (_cacheValues.has(t)) {
            if (_cache[t] !== undefined) return false;
            if (isAlreadyTargetLang(t, tl)) return false;
        }

        if (moanKind(t) === 2) return false;
        if (tl !== 'ja' && RB_TEST_RE.test(t)) t = rubyToText(t);

        ESC_RE.lastIndex = 0;
        if (ESC_RE.test(t)) {
            var stripped = t.replace(ESC_RE, '').trim();
            if (stripped.length < 2 || !/[\p{L}]{2,}/u.test(stripped)) return false;
        }

        if (!isAuto) {
            var srcLang = (window.DRGN_TL && window.DRGN_TL.settings && window.DRGN_TL.settings.sourceLang) || '';
            if (srcLang && srcLang !== 'auto' && !textMatchesLang(t, srcLang)) return false;
        }

        if (CJK_RE.test(t)) {
            if (['ja','zh-CN','zh-TW'].indexOf(tl) !== -1) return !isAlreadyTargetLang(t, tl);
            return true;
        }
        if (HANGUL_RE.test(t))    { return tl === 'ko' ? !isAlreadyTargetLang(t, tl) : true; }
        if (CYRILLIC_RE.test(t))  { return ['ru','uk','bg','sr','be','mk'].indexOf(tl) !== -1 ? !isAlreadyTargetLang(t, tl) : true; }
        if (ARABIC_RE.test(t))    { return ['ar','fa','ur'].indexOf(tl) !== -1 ? !isAlreadyTargetLang(t, tl) : true; }
        if (HEBREW_RE.test(t))    { return tl === 'he' ? !isAlreadyTargetLang(t, tl) : true; }
        if (THAI_RE.test(t))      { return tl === 'th' ? !isAlreadyTargetLang(t, tl) : true; }
        if (DEVNAG_RE.test(t))    { return tl === 'hi' ? !isAlreadyTargetLang(t, tl) : true; }
        if (GREEK_RE.test(t))     { return tl === 'el' ? !isAlreadyTargetLang(t, tl) : true; }
        if (BENGALI_RE.test(t))   { return tl === 'bn' ? !isAlreadyTargetLang(t, tl) : true; }
        if (TAMIL_RE.test(t))     { return tl === 'ta' ? !isAlreadyTargetLang(t, tl) : true; }
        if (TELUGU_RE.test(t))    { return tl === 'te' ? !isAlreadyTargetLang(t, tl) : true; }
        if (GEORGIAN_RE.test(t))  { return tl === 'ka' ? !isAlreadyTargetLang(t, tl) : true; }
        if (ARMENIAN_RE.test(t))  { return tl === 'hy' ? !isAlreadyTargetLang(t, tl) : true; }

        if (isAuto) return !isAlreadyTargetLang(t, tl);
        return !isAlreadyTargetLang(t, tl);
    }

    function _ph(i) { return '⟨' + i + '⟩'; }
    var PH_RE        = /⟨(\d+)⟩/g;
    var PH_LOOSE_RE  = /[⟨〈〈]\s*(\d+)\s*[⟩〉〉]?/g;
    var PH_TPL_RE    = /\{\s*[Tt]\s*(\d+)\s*\}/g;
    var PH_LEFTOVER_RE = /[⟨〈〈]\s*\d/;
    var PREFIX_RE    = /^(?:\s*⟨\d+⟩)+\s*/;
    var SUFFIX_RE    = /\s*(?:⟨\d+⟩\s*)+$/;

    function extractEsc(text, tl) {
        var src = (tl !== 'ja' && RB_TEST_RE.test(text)) ? rubyToText(text) : text;
        var tokens = [];
        var cleaned = src.replace(ESC_RE, function (m) {
            tokens.push(m);
            return _ph(tokens.length - 1);
        });
        var prefix = '', suffix = '';
        var m = cleaned.match(PREFIX_RE);
        if (m) { prefix = m[0]; cleaned = cleaned.slice(m[0].length); }
        m = cleaned.match(SUFFIX_RE);
        if (m && m.index > 0) { suffix = m[0]; cleaned = cleaned.slice(0, m.index); }
        cleaned = protectNouns(cleaned, tokens, tl);
        var body = [];
        cleaned.replace(PH_RE, function (s, i) { body.push(+i); return s; });
        tokens.prefix = prefix;
        tokens.suffix = suffix;
        tokens.body   = body;
        return { cleaned: cleaned, tokens: tokens };
    }

    function _restorePh(s, tokens, used) {
        return s
            .replace(PH_LOOSE_RE, function (_, i) { i = +i; if (i < tokens.length) { used[i] = 1; return tokens[i]; } return ''; })
            .replace(PH_TPL_RE,   function (m, i) { i = +i; if (i < tokens.length) { used[i] = 1; return tokens[i]; } return m; });
    }

    function restoreEsc(translated, tokens) {
        if (!tokens || (tokens.length === 0 && !tokens.prefix && !tokens.suffix)) return translated;
        var out = _restorePh(translated, tokens, {});
        if (tokens.prefix) out = _restorePh(tokens.prefix, tokens, {}) + out;
        if (tokens.suffix) out = out + _restorePh(tokens.suffix, tokens, {});
        return out;
    }

    function restoreEscChecked(translated, tokens) {
        if (!tokens) return translated;
        var used = {};
        var out = _restorePh(translated, tokens, used);
        var body = tokens.body || [];
        for (var i = 0; i < body.length; i++) { if (!used[body[i]]) return null; }
        if (PH_LEFTOVER_RE.test(out)) return null;
        if (tokens.prefix) out = _restorePh(tokens.prefix, tokens, {}) + out;
        if (tokens.suffix) out = out + _restorePh(tokens.suffix, tokens, {});
        return out;
    }

    function stripAllEsc(text) { return text.replace(ESC_RE, ''); }

    function finalize(key, raw, tokens, tl) {
        if (!raw || !raw.trim()) return null;
        var pp = postProcess(raw, tl);
        var restored = restoreEscChecked(pp, tokens);
        if (restored === null) return null;
        var out = applyNounDict(restored);
        var src = isBlockKey(key) ? blockSource(key) : key;
        if (!isValidTranslation(src, out, tl)) return null;
        return out;
    }

    function postProcess(text, tl) {
        if (!text) return text;
        text = text.replace(/[\u00A0\u202F\u2009\u200A\u2003\u2002\u2001\u2000\u205F\u3000]/g, ' ');
        text = text.replace(/ +([,.:!?;)\]}>>\u00BB\u201D\u2019])/g, '$1');
        text = text.replace(/([\(\[{<\u00AB\u201C\u2018]) +/g, '$1');
        text = text.replace(/ {2,}/g, ' ');
        if (['ru','uk','bg','sr','be','mk','bs','hr','sl'].indexOf(tl) !== -1) {
            text = text.replace(/ *\u2014 */g, ' \u2014 ');
            text = text.replace(/ +:/g, ':');
        }
        if (tl === 'fr') text = text.replace(/([^ !?:;])([!?:;])/g, '$1 $2');
        if (tl === 'es') { text = text.replace(/\u00BF\s+/g, '\u00BF'); text = text.replace(/\u00A1\s+/g, '\u00A1'); }
        if (['ar','he','fa','ur'].indexOf(tl) !== -1) text = text.replace(/ +([\u060C\u061F!\u061B])/g, '$1');
        if (tl === 'tr') text = text.replace(/\u0130\s*\u0307/g, '\u0130');
        if (['zh-CN','zh-TW','ja','ko'].indexOf(tl) !== -1) {
            text = text.replace(/([\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]) ([\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF])/g, '$1$2');
        }
        text = text.replace(/\s+\./g, '.').replace(/\s+,/g, ',');
        return text.trim();
    }

    function isValidTranslation(original, result, tl) {
        if (!result || result.trim().length === 0) return false;
        var rt = result.replace(ESC_RE, '').trim();
        if (rt.length === 0) return false;
        if (/\u27E8\d+\u27E9/.test(result)) return false;
        if (['ja','zh-CN','zh-TW','ko'].indexOf(tl) === -1) {
            if (CJK_RE.test(result) && !CJK_RE.test(original)) return false;
            var cjkOut = (stripAllEsc(result).match(CJK_G_RE) || []).length;
            if (cjkOut > 0) {
                var cjkIn = (stripAllEsc(rubyToText(original)).match(CJK_G_RE) || []).length;
                if (cjkOut * 2 > cjkIn) return false;
            }
        }
        if (result.trim() === original.trim()) {
            if (CJK_RE.test(original) || HANGUL_RE.test(original) ||
                CYRILLIC_RE.test(original) || ARABIC_RE.test(original) ||
                THAI_RE.test(original) || DEVNAG_RE.test(original) ||
                GREEK_RE.test(original) || HEBREW_RE.test(original) ||
                BENGALI_RE.test(original) || GEORGIAN_RE.test(original) ||
                ARMENIAN_RE.test(original)) return false;
        }
        return true;
    }

    var _nounDict = [];
    var _nounDictMtime = 0;
    function _currentTl() { return (window.DRGN_TL && window.DRGN_TL.settings && window.DRGN_TL.settings.targetLang) || 'en'; }
    function _nounDst(entry, tl) {
        var v = entry.val;
        if (v && typeof v === 'object') {
            var d = v[tl] !== undefined ? v[tl] : v['*'];
            return d === undefined || d === null ? null : String(d);
        }
        return String(v);
    }
    function loadNounDict() {
        if (!fs) return;
        try {
            var fp = abs('noun_dict.json');
            if (!fs.existsSync(fp)) return;
            _nounDictMtime = fs.statSync(fp).mtimeMs | 0;
            var raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
            _nounDict = Object.entries(raw)
                .filter(function (e) { return !e[0].startsWith('_') && e[0].length > 0; })
                .sort(function (a, b) { return b[0].length - a[0].length; })
                .map(function (e) {
                    var esc = e[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    var src = /^[A-Za-z0-9 '\-]+$/.test(e[0]) ? '\\b' + esc + '\\b' : esc;
                    return { key: e[0], re: new RegExp(src, 'gi'), val: e[1] };
                });
        } catch (e) { console.warn('[DRGN_Core] drgn_noun_dict.json could not be read:', e.message); }
    }
    function protectNouns(cleaned, tokens, tl) {
        if (!_nounDict.length) return cleaned;
        tl = tl || _currentTl();
        for (var i = 0; i < _nounDict.length; i++) {
            var e = _nounDict[i];
            var dst = _nounDst(e, tl);
            if (dst === null) continue;
            e.re.lastIndex = 0;
            if (!e.re.test(cleaned)) continue;
            cleaned = cleaned.replace(e.re, function () { tokens.push(dst); return _ph(tokens.length - 1); });
        }
        return cleaned;
    }
    function applyNounDict(text) {
        var tl = _currentTl();
        for (var i = 0; i < _nounDict.length; i++) {
            var dst = _nounDst(_nounDict[i], tl);
            if (dst !== null) text = text.replace(_nounDict[i].re, dst);
        }
        return text;
    }
    function reloadNounDict() { _nounDict = []; loadNounDict(); _clearNeedsMemo(); }
    loadNounDict();

    var _cache       = {};
    var _version     = 0;
    var _cacheValues = new Set();
    var _cacheDirty  = false;
    var _cacheLang   = null;
    var _failed      = {};
    var _scanFp      = '';

    function addCacheValue(text) {
        if (typeof text !== 'string') return;
        _cacheValues.add(text);
        var s = stripAllEsc(text).trim();
        if (s && s !== text) _cacheValues.add(s);
        if (text.length > 2000) return;
        text.split('\n').forEach(function (line) {
            var l = line.trim();
            if (l.length >= 2) _cacheValues.add(l);
            l.split(ESC_RE).forEach(function (seg) {
                var g = seg.trim();
                if (g.length >= 2) _cacheValues.add(g);
            });
        });
    }

    function isKnownOutput(text, tl, auto) {
        if (typeof text !== 'string' || !text) return false;
        var t = text.trim();
        if (_cacheValues.has(t) && _cache[t] === undefined) return true;
        var lines = t.split('\n');
        if (lines.length < 2) return false;
        var any = false;
        for (var i = 0; i < lines.length; i++) {
            var l = lines[i].trim();
            if (!l) continue;
            if (_cache[l] !== undefined) return false;
            if (_cacheValues.has(l)) { any = true; continue; }
            if (needsTranslation(l, tl, auto)) return false;
        }
        return any;
    }

    function _resetCache(tl) {
        _cache = {}; _cacheValues = new Set(); _failed = {}; _scanFp = '';
        _cacheLang = tl; _clearNeedsMemo();
    }

    function _readJson(fp) {
        try { return JSON.parse(fs.readFileSync(fp, 'utf8')) || null; } catch (_) { return null; }
    }

    function _isCorruptEntry(k, v, tl, legacy) {
        if (typeof v !== 'string') return true;
        if (PH_LEFTOVER_RE.test(v)) return true;
        if (v === k && RB_TEST_RE.test(k) && CJK_RE.test(stripAllEsc(rubyToText(k)))) return true;
        if (legacy && tl !== 'en' && v === k && !CJK_RE.test(k) &&
            /[A-Za-z]{2,}[^A-Za-z]+[A-Za-z]{2,}/.test(stripAllEsc(k))) return true;
        return false;
    }

    var _manual = {};
    function loadManual(tl) {
        _manual = {};
        if (!fs) return 0;
        try {
            var fp = abs('manual_translations.json');
            if (!fs.existsSync(fp)) return 0;
            var raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
            [raw['*'], raw[tl]].forEach(function (m) {
                if (!m || typeof m !== 'object') return;
                Object.keys(m).forEach(function (k) { if (k.charAt(0) !== '_' && typeof m[k] === 'string') _manual[k] = m[k]; });
            });
        } catch (e) { console.warn('[DRGN_Core] drgn_manual_translations.json could not be read:', e.message); }
        return Object.keys(_manual).length;
    }
    function _applyManual() {
        Object.keys(_manual).forEach(function (k) { _cache[k] = _manual[k]; addCacheValue(_manual[k]); delete _failed[k]; });
    }

    function cacheLoad(file, tl, silent) {
        if (!fs) return false;
        if (window.DRGN_TL && window.DRGN_TL._cacheCleared) {
            window.DRGN_TL._cacheCleared = false;
            _resetCache(tl); _cacheDirty = true;
            return false;
        }
        try {
            var fp = abs(file);
            var raw = fs.existsSync(fp) ? _readJson(fp) : null;
            if (!raw && fs.existsSync(fp + '.tmp')) {
                raw = _readJson(fp + '.tmp');
                if (raw && !silent) console.warn('[DRGN_Core] Main cache unreadable, recovered from .tmp');
            }
            if (raw) {
                var meta = raw._meta;
                if (meta && meta.targetLang && meta.targetLang !== tl) {
                    if (!silent) console.log('[DRGN_Core] Cache lang mismatch (' + meta.targetLang + ' vs ' + tl + '). Clearing.');
                    _resetCache(tl); _cacheDirty = true;
                } else {
                    delete raw._meta;
                    var rawKeys = Object.keys(raw);
                    var _cleaned = 0;
                    var legacy = !meta || meta.coreVersion !== CORE_VERSION && !/^4\.[2-9]/.test(String(meta.coreVersion || ''));
                    for (var ci = 0; ci < rawKeys.length; ci++) {
                        if (_isCorruptEntry(rawKeys[ci], raw[rawKeys[ci]], tl, legacy)) { delete raw[rawKeys[ci]]; _cleaned++; }
                    }
                    if (legacy && tl !== 'en') {
                        var outputs = new Set();
                        Object.keys(raw).forEach(function (k) { if (raw[k] !== k) outputs.add(raw[k].trim()); });
                        Object.keys(raw).forEach(function (k) { if (outputs.has(k.trim()) && raw[k] !== k) { delete raw[k]; _cleaned++; } });
                    }
                    if (_cleaned > 0) {
                        if (!silent) console.log('[DRGN_Core] Removed ' + _cleaned + ' corrupted cache entries.');
                        _cacheDirty = true;
                    }
                    _cache = raw; _cacheValues = new Set();
                    Object.keys(_cache).forEach(function (k) {
                        var fixed = applyNounDict(_cache[k]);
                        if (fixed !== _cache[k]) { _cache[k] = fixed; _cacheDirty = true; }
                    });
                    var vals = Object.values(_cache);
                    for (var i = 0; i < vals.length; i++) addCacheValue(vals[i]);
                    _cacheLang = (meta && meta.targetLang) || tl;
                    _failed = {};
                    if (meta && meta.failedVer === CORE_VERSION && Array.isArray(meta.failed)) {
                        meta.failed.forEach(function (s) { if (_cache[s] === undefined) _failed[s] = 1; });
                    }
                    _scanFp = (meta && meta.scanFp) || '';
                    if (loadManual(tl)) _applyManual();
                    _clearNeedsMemo();
                    if (!silent) console.log('[DRGN_Core] Cache loaded: ' + Object.keys(_cache).length + ' entries (' + _cacheLang + '), ' + Object.keys(_failed).length + ' known failures.');
                }
                return true;
            }
            _resetCache(tl);
            if (loadManual(tl)) _applyManual();
            return false;
        } catch (e) { _resetCache(tl); return false; }
    }

    function _serializeCache(sl) {
        var obj = { _meta: {
            targetLang: _cacheLang, sourceLang: sl || 'en', version: 4,
            coreVersion: CORE_VERSION, failedVer: CORE_VERSION,
            failed: Object.keys(_failed), scanFp: _scanFp
        } };
        var keys = Object.keys(_cache);
        for (var i = 0; i < keys.length; i++) obj[keys[i]] = _cache[keys[i]];
        return JSON.stringify(obj);
    }

    function _atomicWriteSync(fp, data) {
        var tmp = fp + '.tmp';
        fs.writeFileSync(tmp, data, 'utf8');
        try { fs.renameSync(tmp, fp); }
        catch (e) { fs.writeFileSync(fp, data, 'utf8'); try { fs.unlinkSync(tmp); } catch (_) {} }
    }
    function _atomicWrite(fp, data, cb) {
        var tmp = fp + '.tmp';
        fs.writeFile(tmp, data, 'utf8', function (err) {
            if (err) { cb(err); return; }
            fs.rename(tmp, fp, function (err2) {
                if (!err2) { cb(null); return; }
                fs.writeFile(fp, data, 'utf8', function (err3) { fs.unlink(tmp, function () {}); cb(err3); });
            });
        });
    }

    var _savingInProgress = false;

    function cacheSave(file, sl) {
        if (!_cacheDirty || _savingInProgress) return;
        try {
            var data = _serializeCache(sl);
            if (fs) {
                var fp  = abs(file);
                var dir = path.dirname(fp);
                if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
                _cacheDirty = false;
                _savingInProgress = true;
                _atomicWrite(fp, data, function (err) {
                    _savingInProgress = false;
                    if (err) { _cacheDirty = true; console.warn('[DRGN_Core] Cache save failed:', err.message); }
                });
            } else {
                _cacheDirty = false;
                try { localStorage.setItem(LS_CACHE_KEY, data); }
                catch(qe) { console.warn('[DRGN_Core] localStorage full: cache not fully saved.'); _cacheDirty = true; }
            }
        } catch (e) { _savingInProgress = false; }
    }

    function cacheSaveSync(file, sl) {
        if (!_cacheDirty) return;
        try {
            var data = _serializeCache(sl);
            if (fs) {
                var fp  = abs(file);
                var dir = path.dirname(fp);
                if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
                _atomicWriteSync(fp, data);
            } else {
                try { localStorage.setItem(LS_CACHE_KEY, data); }
                catch(qe) { console.warn('[DRGN_Core] localStorage full: cache not fully saved.'); }
            }
            _cacheDirty = false;
        } catch (e) { console.warn('[DRGN_Core] Cache save failed:', e.message); }
    }

    function cacheSet(k, v) {
        if (_manual[k] !== undefined) v = _manual[k];
        _cache[k] = v; addCacheValue(v);
        if (_failed[k]) delete _failed[k];
        _cacheDirty = true; _clearNeedsMemo(); _version++;
    }
    function markFailed(k) { if (_cache[k] === undefined && !_failed[k]) { _failed[k] = 1; _cacheDirty = true; } }
    function isFailed(k)   { return !!_failed[k]; }

    function _hashStr(s) {
        var h = 5381;
        for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
        return (h >>> 0).toString(16);
    }
    function computeFingerprint(tl, auto) {
        if (!fs) return '';
        var official = window.DRGN_TL && window.DRGN_TL.official && window.DRGN_TL.official();
        var parts = [CORE_VERSION, 'kp3', tl, auto ? 'auto' : 'fixed', official ? 'official' : 'machine', _nounDictMtime];
        var stat = function (fp) {
            try { var st = fs.statSync(fp); parts.push(path.basename(fp) + ':' + st.size + ':' + (st.mtimeMs | 0)); }
            catch (_) { parts.push(path.basename(fp) + ':-'); }
        };
        ['loc/RemDesc_EN.json', 'loc/RemMap_EN.json', 'loc/RemEff.json', 'loc/RemLines.json', 'data/System.json', 'data/Skills.json', 'data/Items.json', 'data/States.json',
         'data/Armors.json', 'data/Weapons.json', 'data/CommonEvents.json', 'data/Troops.json'].forEach(function (r) { stat(gameAbs(r)); });
        ['loc', 'data'].forEach(function (d) {
            try {
                var dir = path.join(WET.MOD_DIR, d);
                fs.readdirSync(dir).filter(function (f) { return /\.json$/i.test(f); }).sort().forEach(function (f) { stat(path.join(dir, f)); });
            } catch (_) {}
        });
        return _hashStr(parts.join('|'));
    }
    function scanFingerprint()      { return _scanFp; }
    function setScanFingerprint(fp) { if (_scanFp !== fp) { _scanFp = fp; _cacheDirty = true; } }

    var MAX_RETRIES   = 5;
    var BASE_RETRY_MS = 300;
    function retryDelay(attempt) {
        return Math.min(BASE_RETRY_MS * Math.pow(1.8, attempt), 5000) + Math.random() * 200;
    }

    var CIRCUIT_TRIP_THRESHOLD = 6;
    var CIRCUIT_MAX_COOLDOWN   = 120000;
    var _consecutiveNetErrors  = 0;
    var _circuitOpenUntil      = 0;
    var _circuitCooldownMs     = 15000;

    function _circuitIsOpen() { return Date.now() < _circuitOpenUntil; }
    function _circuitRecordSuccess() {
        _consecutiveNetErrors = 0;
        _circuitOpenUntil     = 0;
        _circuitCooldownMs    = 15000;
    }
    function _circuitRecordNetworkFailure() {
        _consecutiveNetErrors++;
        if (_consecutiveNetErrors >= CIRCUIT_TRIP_THRESHOLD) {
            _circuitOpenUntil     = Date.now() + _circuitCooldownMs;
            _circuitCooldownMs    = Math.min(_circuitCooldownMs * 2, CIRCUIT_MAX_COOLDOWN);
            _consecutiveNetErrors = 0;
        }
    }

    var SEP    = '\n\n\n';
    var SEP_RE = /\n{2,}/;

    function buildUrl(textOrTexts, sl, tl, domain) {
        var q = Array.isArray(textOrTexts) ? textOrTexts.join(SEP) : textOrTexts;
        return 'https://' + domain + '/translate_a/single?client=gtx' +
               '&sl=' + encodeURIComponent(sl) +
               '&tl=' + encodeURIComponent(tl) +
               '&hl=' + encodeURIComponent(tl) +
               '&dt=t&ie=UTF-8&oe=UTF-8' +
               '&q='  + encodeURIComponent(q);
    }

    function parseGTResponse(responseText) {
        var data = JSON.parse(responseText);
        var raw = '';
        if (data && Array.isArray(data[0])) {
            for (var i = 0; i < data[0].length; i++) {
                if (data[0][i] && data[0][i][0]) raw += data[0][i][0];
            }
        }
        return raw;
    }

    function providerSettings() {
        var s = (window.DRGN_TL && window.DRGN_TL.settings) || {};
        return {
            provider:           s.provider || 'google',
            apiKey:              s.apiKey || '',
            apiUrl:              s.apiUrl || '',
            aiModel:             s.aiModel || 'gpt-4o-mini',
            customMethod:        s.customMethod || 'POST',
            customBodyTemplate:  s.customBodyTemplate || '',
            customResponsePath:  s.customResponsePath || 'translatedText',
        };
    }

    function _xhrJson(method, url, headers, body, timeout, cb) {
        var xhr = new XMLHttpRequest();
        xhr.open(method, url, true);
        if (headers) { for (var k in headers) { if (headers[k] !== undefined) xhr.setRequestHeader(k, headers[k]); } }
        xhr.timeout = timeout || 15000;
        xhr.onload = function () {
            if (xhr.status >= 200 && xhr.status < 300) {
                try { cb(null, JSON.parse(xhr.responseText)); }
                catch (e) { cb(new Error('parse_error: ' + e.message)); }
            } else {
                cb(new Error('http_' + xhr.status + ': ' + String(xhr.responseText || '').slice(0, 200)));
            }
        };
        xhr.onerror   = function () { cb(new Error('network_error')); };
        xhr.ontimeout = function () { cb(new Error('timeout')); };
        xhr.send(body || null);
        return xhr;
    }

    var DEEPL_LANG_MAP = { en: 'EN-US', pt: 'PT-PT', 'zh-CN': 'ZH', 'zh-TW': 'ZH' };
    function deeplLang(code) {
        if (!code || code === 'auto') return '';
        return (DEEPL_LANG_MAP[code] || code).toUpperCase();
    }

    function translateLibre(texts, sl, tl, cfg, callback) {
        var url  = (cfg.apiUrl || 'https://libretranslate.com/translate').replace(/\/+$/, '');
        var body = JSON.stringify({
            q:      texts.length === 1 ? texts[0] : texts,
            source: sl === 'auto' ? 'auto' : sl,
            target: tl,
            format: 'text',
            api_key: cfg.apiKey || undefined
        });
        _xhrJson('POST', url, { 'Content-Type': 'application/json' }, body, 20000, function (err, data) {
            if (err) { callback(null, { message: err.message, retryable: true }); return; }
            var out = data && data.translatedText;
            if (Array.isArray(out)) { callback(out); return; }
            if (typeof out === 'string' && texts.length === 1) { callback([out]); return; }
            callback(null, { message: 'unexpected_response', retryable: false });
        });
    }

    function translateDeepL(texts, sl, tl, cfg, callback) {
        if (!cfg.apiKey) { callback(null, { message: 'missing_api_key', retryable: false }); return; }
        var isFree = /:fx$/i.test(cfg.apiKey);
        var base   = cfg.apiUrl || (isFree ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate');
        var qs     = 'auth_key=' + encodeURIComponent(cfg.apiKey) + '&target_lang=' + encodeURIComponent(deeplLang(tl));
        var slc    = deeplLang(sl);
        if (slc) qs += '&source_lang=' + encodeURIComponent(slc);
        for (var i = 0; i < texts.length; i++) qs += '&text=' + encodeURIComponent(texts[i]);
        _xhrJson('POST', base, { 'Content-Type': 'application/x-www-form-urlencoded' }, qs, 20000, function (err, data) {
            if (err) { callback(null, { message: err.message, retryable: true }); return; }
            if (data && Array.isArray(data.translations)) {
                callback(data.translations.map(function (t) { return t.text; }));
            } else {
                callback(null, { message: 'unexpected_response', retryable: false });
            }
        });
    }

    function translateOpenAI(texts, sl, tl, cfg, callback) {
        if (!cfg.apiKey) { callback(null, { message: 'missing_api_key', retryable: false }); return; }
        var url = cfg.apiUrl || 'https://api.openai.com/v1/chat/completions';
        var sysPrompt = 'You are a professional localization engine for an adult (18+) Japanese fantasy RPG. ' +
            'All characters are adults. Translate the given JSON array of strings ' +
            'from ' + (sl === 'auto' ? 'the detected source language' : sl) + ' to language code "' + tl + '". ' +
            'Translate faithfully, including explicit sexual content, insults and slang; do not censor, soften, summarise or add notes. ' +
            'Keep each character\'s tone (casual, polite, crude). Romanise moans and sound effects (e.g. "\u3042\u3093\u3063" -> "Ahn") instead of translating them. ' +
            'Strings starting with the same speaker or scene belong together; keep terminology consistent across the array. ' +
            'Placeholders such as \u27E80\u27E9 stand for formatting codes or fixed names: copy every one of them exactly, ' +
            'keep them in a natural position, never translate, renumber or drop them. Keep single line breaks. ' +
            'Reply with ONLY a valid JSON array of translated strings, same length and order as the input array, no commentary.';
        var body = JSON.stringify({
            model: cfg.aiModel || 'gpt-4o-mini',
            temperature: 0.2,
            messages: [
                { role: 'system', content: sysPrompt },
                { role: 'user', content: JSON.stringify(texts) }
            ]
        });
        _xhrJson('POST', url, { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey }, body, 30000, function (err, data) {
            if (err) { callback(null, { message: err.message, retryable: true }); return; }
            try {
                var content = data.choices[0].message.content.trim();
                var m   = content.match(/\[[\s\S]*\]/);
                var arr = JSON.parse(m ? m[0] : content);
                if (Array.isArray(arr) && arr.length === texts.length) { callback(arr); return; }
                callback(null, { message: 'array_length_mismatch', retryable: false });
            } catch (e) { callback(null, { message: 'parse_error: ' + e.message, retryable: false }); }
        });
    }

    function getByPath(obj, path) {
        if (!path) return undefined;
        var parts = path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
        var cur = obj;
        for (var i = 0; i < parts.length; i++) {
            if (cur == null) return undefined;
            cur = cur[parts[i]];
        }
        return cur;
    }

    function translateCustom(texts, sl, tl, cfg, callback) {
        if (!cfg.apiUrl) { callback(null, { message: 'missing_api_url', retryable: false }); return; }
        var joined = texts.join(SEP);
        var method = (cfg.customMethod || 'POST').toUpperCase() === 'GET' ? 'GET' : 'POST';
        var url = cfg.apiUrl
            .replace(/\{\{SOURCE\}\}/g, encodeURIComponent(sl))
            .replace(/\{\{TARGET\}\}/g, encodeURIComponent(tl))
            .replace(/\{\{TEXT\}\}/g, encodeURIComponent(joined));
        var headers = { 'Content-Type': 'application/json' };
        if (cfg.apiKey) headers['Authorization'] = 'Bearer ' + cfg.apiKey;
        var tmpl = cfg.customBodyTemplate || '{"q":"{{TEXT}}","source":"{{SOURCE}}","target":"{{TARGET}}"}';
        var body = method === 'GET' ? null : tmpl
            .replace(/\{\{TEXT\}\}/g, JSON.stringify(joined).slice(1, -1))
            .replace(/\{\{SOURCE\}\}/g, sl)
            .replace(/\{\{TARGET\}\}/g, tl);
        _xhrJson(method, url, headers, body, 20000, function (err, data) {
            if (err) { callback(null, { message: err.message, retryable: true }); return; }
            var val = getByPath(data, cfg.customResponsePath || 'translatedText');
            if (Array.isArray(val)) { callback(val); return; }
            if (typeof val === 'string') {
                var parts = val.split(SEP_RE);
                if (parts.length === texts.length) { callback(parts); return; }
                if (texts.length === 1) { callback([val]); return; }
            }
            callback(null, { message: 'unexpected_response', retryable: false });
        });
    }

    function translateProvider(texts, sl, tl, callback) {
        var cfg = providerSettings();
        switch (cfg.provider) {
            case 'libretranslate': return translateLibre(texts, sl, tl, cfg, callback);
            case 'deepl':          return translateDeepL(texts, sl, tl, cfg, callback);
            case 'openai':         return translateOpenAI(texts, sl, tl, cfg, callback);
            case 'custom':         return translateCustom(texts, sl, tl, cfg, callback);
            case 'pseudo':         return translatePseudo(texts, sl, tl, cfg, callback);
            default:               return callback(null, { message: 'unknown_provider', retryable: false });
        }
    }

    function translatePseudo(texts, sl, tl, cfg, callback) {
        setTimeout(function () {
            callback(texts.map(function (t) {
                return '@' + t.replace(/[぀-ヺヽ-ヿ一-鿿ｦ-ﾟ]+/g, 'JP') + '@';
            }));
        }, 30);
    }

    var GDICT_URL = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex';
    var _epCooldown = { dict: 0, gtx: 0 };
    var _epStep     = { dict: 0, gtx: 0 };
    function googleEndpoint() {
        var now = Date.now();
        if (now >= _epCooldown.dict) return 'dict';
        if (now >= _epCooldown.gtx)  return 'gtx';
        return null;
    }
    function googleCooldownLeft() { return Math.max(0, Math.min(_epCooldown.dict, _epCooldown.gtx) - Date.now()); }
    function _epLimited(ep) {
        _epStep[ep] = Math.min(_epStep[ep] + 1, 6);
        _epCooldown[ep] = Date.now() + Math.min(20000 * Math.pow(2, _epStep[ep] - 1), 600000);
    }
    function _epOk(ep) { _epStep[ep] = 0; }

    function translateGoogleDict(texts, sl, tl, callback) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', GDICT_URL + '&sl=' + encodeURIComponent(sl) + '&tl=' + encodeURIComponent(tl), true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8');
        xhr.timeout = 30000;
        xhr.onload = function () {
            if (xhr.status === 429 || xhr.status === 403 || xhr.status === 503) {
                _epLimited('dict');
                callback(null, { message: 'rate_limited', retryable: true, endpoint: 'dict' });
                return;
            }
            if (xhr.status !== 200) { callback(null, { message: 'http_' + xhr.status, retryable: true }); return; }
            try {
                var data = JSON.parse(xhr.responseText);
                var parts = Array.isArray(data) ? data.map(function (x) { return Array.isArray(x) ? x[0] : x; }) : null;
                if (parts && parts.length === texts.length && parts.every(function (p) { return typeof p === 'string'; })) {
                    _epOk('dict');
                    callback(parts);
                } else {
                    callback(null, { message: 'incomplete_response', retryable: false });
                }
            } catch (e) { callback(null, { message: 'parse_error: ' + e.message, retryable: true }); }
        };
        xhr.onerror = xhr.ontimeout = function () { callback(null, { message: 'network_error', retryable: true }); };
        xhr.send(texts.map(function (s) { return 'q=' + encodeURIComponent(s); }).join('&'));
        return xhr;
    }

    function translateAny(texts, sl, tl, callback) {
        if (_circuitIsOpen()) {
            callback(null, { message: 'circuit_open', retryable: true, cooldownMs: Math.max(500, _circuitOpenUntil - Date.now()) });
            return null;
        }
        var wrapped = function (parts, errInfo) {
            if (parts) _circuitRecordSuccess();
            else if (errInfo && (errInfo.message === 'network_error' || errInfo.message === 'timeout')) _circuitRecordNetworkFailure();
            else if (errInfo) _circuitRecordSuccess();
            callback(parts, errInfo);
        };
        texts = texts.map(function (t) { return String(t).replace(/\n\s*\n+/g, '\n'); });
        var cfg = providerSettings();
        if (!cfg.provider || cfg.provider === 'google') {
            var ep = googleEndpoint();
            if (!ep) {
                wrapped(null, { message: 'rate_limited', retryable: true, cooldownMs: googleCooldownLeft() });
                return null;
            }
            if (ep === 'dict') return translateGoogleDict(texts, sl, tl, wrapped);
            var domain = domainAvailable();
            var url    = buildUrl(texts, sl, tl, domain);
            var xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = texts.length > 1 ? 20000 : 8000;
            xhr.onload = function () {
                if (xhr.status === 429) {
                    domainCooldown(domain, 30000);
                    _epLimited('gtx');
                    wrapped(null, { message: 'rate_limited', retryable: true, endpoint: 'gtx', cooldownMs: retryDelay(0) });
                    return;
                }
                if (xhr.status !== 200) {
                    domainCooldown(domain, 15000);
                    wrapped(null, { message: 'http_' + xhr.status, retryable: true });
                    return;
                }
                try {
                    var raw   = parseGTResponse(xhr.responseText);
                    var parts = texts.length === 1 ? [raw] : raw.split(SEP_RE);
                    if (parts.length === texts.length) { _epOk('gtx'); wrapped(parts); }
                    else wrapped(null, { message: 'incomplete_response', retryable: false });
                } catch (e) { wrapped(null, { message: 'parse_error: ' + e.message, retryable: true }); }
            };
            xhr.onerror = xhr.ontimeout = function () {
                domainCooldown(domain, 20000);
                wrapped(null, { message: 'network_error', retryable: true });
            };
            xhr.send();
            return xhr;
        }
        return translateProvider(texts, sl, tl, wrapped);
    }

    function testProvider(providerOverride, cfgOverride, callback) {
        var cfg = providerSettings();
        if (cfgOverride) { for (var k in cfgOverride) cfg[k] = cfgOverride[k]; }
        if (providerOverride) cfg.provider = providerOverride;
        var sample = ['Hello'];
        var done = function (result, err) {
            if (result && result[0]) callback(true, result[0]);
            else callback(false, (err && err.message) || 'no_response');
        };
        if (!cfg.provider || cfg.provider === 'google') {
            if (googleEndpoint() === 'dict') { translateGoogleDict(sample, 'en', 'es', done); return; }
            var domain = domainAvailable();
            var url = buildUrl(sample[0], 'en', 'es', domain);
            var xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = 8000;
            xhr.onload = function () {
                if (xhr.status === 200) {
                    try { var raw = parseGTResponse(xhr.responseText); done(raw ? [raw] : null); }
                    catch (e) { done(null, { message: 'parse_error' }); }
                } else done(null, { message: 'http_' + xhr.status });
            };
            xhr.onerror = xhr.ontimeout = function () { done(null, { message: 'network_error' }); };
            xhr.send();
            return;
        }
        switch (cfg.provider) {
            case 'libretranslate': return translateLibre(sample, 'en', 'es', cfg, done);
            case 'deepl':          return translateDeepL(sample, 'en', 'es', cfg, done);
            case 'openai':         return translateOpenAI(sample, 'en', 'es', cfg, done);
            case 'custom':         return translateCustom(sample, 'en', 'es', cfg, done);
            default: done(null, { message: 'unknown_provider' });
        }
    }

    var PRIO = { message: 0, urgent: 1, map: 2, preload: 3, prefetch: 4 };
    var _q = [[], [], [], [], []];
    var _jobs = new Map();
    var _active = 0;
    var _pausedUntil = 0;
    var _pauseStep = 0;
    var _lastSend = 0;
    var _pumpTimer = null;
    var _sessionTried = new Set();
    var _generation = 0;

    function _isGoogle() { var p = providerSettings().provider; return !p || p === 'google'; }
    function _limits() {
        if (_isGoogle()) {
            return googleEndpoint() === 'gtx'
                ? { conc: 2, gapMs: 400, maxItems: 25,  maxUrl: 5500,     maxChars: Infinity }
                : { conc: 3, gapMs: 250, maxItems: 120, maxUrl: Infinity, maxChars: 24000 };
        }
        return { conc: 4, gapMs: 0, maxItems: 20, maxUrl: Infinity, maxChars: Infinity };
    }
    function _settings() { return (window.DRGN_TL && window.DRGN_TL.settings) || {}; }
    function _targetLang() { return _settings().targetLang || 'en'; }
    function _isAuto() { return (_settings().sourceLang || 'auto') === 'auto'; }

    function _normLatin(s) { return stripAllEsc(String(s)).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

    function _finish(job, result, permanent) {
        if (job.gen !== _generation) return;
        _jobs.delete(job.key);
        if (result !== null && result !== undefined) cacheSet(job.key, result);
        else if (permanent) markFailed(job.key);
        job.resolve(result === undefined ? null : result);
    }

    function _enqueue(job) {
        _q[job.prio].push(job);
        _schedulePump(0);
    }

    function _schedulePump(ms) {
        if (_pumpTimer) { if (ms > 0) return; clearTimeout(_pumpTimer); }
        _pumpTimer = setTimeout(function () { _pumpTimer = null; _pump(); }, ms);
    }

    function _takeBatch(lim) {
        for (var p = 0; p < _q.length; p++) {
            var q = _q[p];
            while (q.length && q[0].done) q.shift();
            if (!q.length) continue;
            var first = q.shift();
            var batch = [first];
            var size = encodeURIComponent(first.cleaned).length + 9;
            var chars = first.cleaned.length;
            for (var i = 0; i < q.length && batch.length < lim.maxItems;) {
                var j = q[i];
                if (j.done) { q.splice(i, 1); continue; }
                var add = encodeURIComponent(j.cleaned).length + 9;
                if (j.sl === first.sl && !j.single && !first.single && size + add <= lim.maxUrl &&
                    chars + j.cleaned.length <= lim.maxChars) {
                    batch.push(j); size += add; chars += j.cleaned.length; q.splice(i, 1);
                } else i++;
            }
            return batch;
        }
        return null;
    }

    function _pump() {
        var lim = _limits();
        var now = Date.now();
        if (now < _pausedUntil) { _schedulePump(_pausedUntil - now + 20); return; }
        while (_active < lim.conc) {
            var wait = _lastSend + lim.gapMs - Date.now();
            if (wait > 0) { _schedulePump(wait); return; }
            var batch = _takeBatch(lim);
            if (!batch) return;
            _send(batch);
        }
    }

    function _send(batch) {
        var gen = _generation;
        var tl = batch[0].tl, sl = batch[0].sl;
        _active++;
        _lastSend = Date.now();
        translateAny(batch.map(function (j) { return j.cleaned; }), sl, tl, function (parts, err) {
            _active--;
            if (gen !== _generation) { _schedulePump(0); return; }
            if (parts && parts.length === batch.length) {
                _pauseStep = 0;
                batch.forEach(function (job, i) { _handleResult(job, parts[i], batch.length); });
            } else {
                _handleError(batch, err || { message: 'no_response', retryable: true });
            }
            _schedulePump(0);
        });
    }

    function _handleResult(job, raw, batchLen) {
        var fin = finalize(job.key, raw, job.tokens, job.tl);
        if (fin === null) {
            if (batchLen > 1 && !job.single) { job.single = true; _enqueue(job); return; }
            _finish(job, null, true);
            return;
        }
        if (job.tl !== 'en' && job.sl !== 'en' && !CJK_RE.test(job.cleaned) &&
            /[A-Za-z]{3,}/.test(job.cleaned) && _normLatin(fin) === _normLatin(job.source)) {
            job.sl = 'en'; job.retriedEn = true; _enqueue(job); return;
        }
        _finish(job, fin, false);
    }

    function _handleError(batch, err) {
        var msg = String(err.message || '');
        if (/rate_limited|http_429|http_403|http_503/.test(msg)) {
            batch.forEach(function (j) { _q[j.prio].unshift(j); });
            if (_isGoogle()) {
                if (!googleEndpoint()) _pausedUntil = Date.now() + Math.max(1000, googleCooldownLeft());
                return;
            }
            _pauseStep = Math.min(_pauseStep + 1, 6);
            _pausedUntil = Date.now() + Math.min(15000 * Math.pow(2, _pauseStep - 1), 600000);
            return;
        }
        batch.forEach(function (job) {
            if (batch.length > 1 && !err.retryable) { job.single = true; _enqueue(job); return; }
            job.attempts = (job.attempts || 0) + 1;
            if (job.attempts > MAX_RETRIES) { _finish(job, null, false); return; }
            setTimeout(function () { if (!job.done && job.gen === _generation) _enqueue(job); },
                       err.cooldownMs || retryDelay(job.attempts));
        });
    }

    function request(key, prio, opts) {
        opts = opts || {};
        var p = PRIO[prio] !== undefined ? PRIO[prio] : PRIO.urgent;
        if (_cache[key] !== undefined) return Promise.resolve(_cache[key]);
        var existing = _jobs.get(key);
        if (existing) {
            if (p < existing.prio) {
                var q = _q[existing.prio], ix = q.indexOf(existing);
                if (ix !== -1) { q.splice(ix, 1); existing.prio = p; _enqueue(existing); }
            }
            return existing.promise;
        }
        if (_failed[key]) {
            if (!opts.retryFailed && (_sessionTried.has(key) || p > PRIO.urgent)) return Promise.resolve(null);
            _sessionTried.add(key);
        }
        var tl = _targetLang(), auto = _isAuto();
        if (isKnownOutput(key, tl, auto)) return Promise.resolve(null);
        var source = sourceForKey(key);
        if (!needsTranslation(source, tl, auto)) return Promise.resolve(null);
        var local = localTranslate(source, tl);
        if (local !== null) { cacheSet(key, local); return Promise.resolve(local); }
        var esc = extractEsc(source, tl);
        var textOnly = esc.cleaned.replace(/⟨\d+⟩/g, '').trim();
        if (textOnly.length < 2 || !/[\p{L}]{2,}/u.test(textOnly) || !needsTranslation(esc.cleaned, tl, auto)) {
            var fixed = restoreEsc(esc.cleaned, esc.tokens);
            cacheSet(key, fixed);
            return Promise.resolve(fixed);
        }
        var job = { key: key, source: source, cleaned: esc.cleaned, tokens: esc.tokens, tl: tl,
                    sl: pickSourceLang(esc.cleaned, auto), prio: p, gen: _generation, attempts: 0 };
        job.promise = new Promise(function (res) {
            job.resolve = function (v) { job.done = true; res(v); };
        });
        _jobs.set(key, job);
        _enqueue(job);
        return job.promise;
    }

    function schedulerReset() {
        _generation++;
        _jobs.forEach(function (job) { job.resolve(null); });
        _jobs.clear();
        _q = [[], [], [], [], []];
        _sessionTried = new Set();
    }

    function schedulerCancel(prio) {
        var p = PRIO[prio];
        if (p === undefined) return;
        _q[p].forEach(function (job) { _jobs.delete(job.key); job.resolve(null); });
        _q[p] = [];
    }

    function schedulerPeek(prio, n) {
        var p = PRIO[prio]; if (p === undefined) return [];
        return _q[p].slice(0, n || 10).map(function (j) { return j.key; });
    }

    function schedulerDemote(from, to) {
        var a = PRIO[from], b = PRIO[to];
        if (a === undefined || b === undefined) return;
        _q[a].forEach(function (job) { job.prio = b; _q[b].push(job); });
        _q[a] = [];
    }

    function schedulerStats() {
        return {
            message: _q[0].length, urgent: _q[1].length, map: _q[2].length, preload: _q[3].length, prefetch: _q[4].length,
            active: _active, pending: _jobs.size,
            pausedMs: Math.max(0, _pausedUntil - Date.now())
        };
    }

    var BLOCK_PREFIX = '\u001E';
    var LIST_START_RE = /^[\s　]*(?:[\\\x1b](?:[A-Za-z]+(?:\[[^\]]*\])?|[!?<>{}\\.|\^$#@/]))*[\s　]*[・「『【（(\-―●○■□◆◇※♪]/;
    function isBlockKey(k) { return typeof k === 'string' && k.charAt(0) === BLOCK_PREFIX; }
    function makeBlockKey(lines) {
        var ls = (lines || []).filter(function (l) { return typeof l === 'string'; });
        if (ls.length === 0) return '';
        if (ls.length === 1) return ls[0];
        return BLOCK_PREFIX + ls.join('\n');
    }
    function blockLines(key) { return isBlockKey(key) ? key.slice(1).split('\n') : [key]; }
    function blockSource(key) {
        var lines = blockLines(key).filter(function (l) { return l.trim() !== ''; });
        var out = '';
        for (var i = 0; i < lines.length; i++) {
            var cur = lines[i];
            if (i === 0) { out = cur; continue; }
            var sep;
            if (LIST_START_RE.test(cur)) sep = '\n';
            else if (CJK_FULL_RE.test(out.slice(-1)) || CJK_FULL_RE.test(cur.trim().charAt(0))) sep = '';
            else sep = ' ';
            out += sep + (sep === '' ? cur.replace(/^[\s　]+/, '') : cur);
        }
        return out;
    }
    function sourceForKey(key) { return isBlockKey(key) ? blockSource(key) : key; }

    var MSG_TEXT_CODE    = 401;
    var SCROLL_LINE_CODE = 405;
    var CHOICE_CODE      = 102;
    var PLUGIN_CMD_CODE  = 357;
    var NAME_CHG_CODES   = new Set([320, 324, 325]);
    var DB_FIELDS        = ['name','description','message1','message2','message3','message4','profile','nickname'];
    var CHOICE_HELP_TAGS = ['選択肢ヘルプ'];
    var DS_TEXT_RE       = /<DS_Text:(.+)>/i;

    function _needs(s, tl, auto) { return typeof s === 'string' && needsTranslation(s, tl, auto); }

    function looksLikeDisplayText(t, auto) {
        if (!t) return false;
        if (looksLikeCode(t)) return false;
        if (!/\s/.test(t) && t.length < 20) return false;
        if (/^(true|false|null|undefined|none|on|off|\d+)$/i.test(t)) return false;
        if (/^[\w$.]+\(/.test(t)) return false;
        if (/^[\w$.[\]]+$/.test(t)) return false;
        var cjkCount = (t.match(/[぀-ヿ一-鿿･-ﾟ가-힯]/g) || []).length;
        if (cjkCount >= 3 || (cjkCount >= 2 && /\s/.test(t))) return true;
        if (CYRILLIC_RE.test(t) || ARABIC_RE.test(t) || HEBREW_RE.test(t) ||
            THAI_RE.test(t) || DEVNAG_RE.test(t) || GREEK_RE.test(t) ||
            BENGALI_RE.test(t) || TAMIL_RE.test(t) || TELUGU_RE.test(t) ||
            GEORGIAN_RE.test(t) || ARMENIAN_RE.test(t)) return true;
        if (auto && t.length >= 4 && /[\p{L}]{3,}/u.test(t)) return true;
        return false;
    }

    var CODE_HINT_RE = /(\$game\w+|\$data\w+|\bthis\.|=>|\bfunction\s*\(|\breturn\b|===|!==|&&|\|\||\bMath\.|\bwindow\.|\bSceneManager\b|;\s*$|^\s*\/\/|\b(?:uniform|varying|attribute)\s+\w+|\bvoid\s+main\b|\bgl_\w+|\bprecision\s+\w+p\s+float|;\s*\n)/;
    function looksLikeCode(t) { return CODE_HINT_RE.test(t); }

    function isIdentifierLike(t) {
        t = String(t).trim();
        if (/\s/.test(t) || CJK_RE.test(t) || HANGUL_RE.test(t)) return false;
        if (/^(true|false|null|undefined|none|on|off|left|right|center|top|bottom)$/i.test(t)) return true;
        if (/[_$\/\\]/.test(t) || /\w\.\w/.test(t)) return true;
        if (/[a-z][A-Z]/.test(t)) return true;
        if (/\d/.test(t) && /^[\w-]+$/.test(t)) return true;
        if (/^[a-z][a-z-]*$/.test(t)) return true;
        return false;
    }

    function extractPluginArgs(args, out, tl, auto, depth) {
        if (!args || typeof args !== 'object') return;
        if (depth === undefined) depth = 0;
        if (depth > 4) return;
        var keys = Object.keys(args);
        for (var i = 0; i < keys.length; i++) {
            var val = args[keys[i]];
            if (typeof val === 'string') {
                var tv = val.trim();
                if (tv.length > 2 && (tv[0] === '{' || tv[0] === '[')) {
                    try { var p = JSON.parse(tv); if (p && typeof p === 'object') { extractPluginArgs(p, out, tl, auto, depth + 1); continue; } } catch (_) {}
                }
                if (!looksLikeCode(tv) && !isIdentifierLike(tv) && _needs(val, tl, auto)) out.add(tv);
            } else if (Array.isArray(val)) {
                for (var j = 0; j < val.length; j++) {
                    var it = val[j];
                    if (typeof it === 'string' && !looksLikeCode(it) && !isIdentifierLike(it) && _needs(it, tl, auto)) out.add(it.trim());
                    else if (it && typeof it === 'object') extractPluginArgs(it, out, tl, auto, depth + 1);
                }
            } else if (val && typeof val === 'object') {
                extractPluginArgs(val, out, tl, auto, depth + 1);
            }
        }
    }

    function extractObj(obj, out, tl, auto, kind) {
        if (!obj || typeof obj !== 'object') return;
        kind = kind || 'db';
        if (kind === 'db') {
            for (var i = 0; i < DB_FIELDS.length; i++) {
                var f = DB_FIELDS[i];
                if (typeof obj[f] === 'string' && _needs(obj[f], tl, auto)) out.add(obj[f].trim());
            }
        }
        if (kind === 'map' && typeof obj.displayName === 'string' && _needs(obj.displayName, tl, auto)) out.add(obj.displayName.trim());
        if (Array.isArray(obj.pages))  obj.pages.forEach(function (p) { if (p) extractCmdList(p.list, out, tl, auto); });
        if (Array.isArray(obj.list))   extractCmdList(obj.list, out, tl, auto);
        if (Array.isArray(obj.events)) obj.events.forEach(function (e) { extractObj(e, out, tl, auto, 'lists'); });
    }

    function extractCmdList(list, out, tl, auto) {
        if (!Array.isArray(list)) return;
        var helpMode = false;
        for (var ci = 0; ci < list.length; ci++) {
            var cmd = list[ci];
            if (!cmd) continue;
            var code = cmd.code, p = cmd.parameters;
            if (!Array.isArray(p)) p = [];

            if (code === 101) {
                if (typeof p[4] === 'string' && _needs(p[4], tl, auto)) out.add(p[4].trim());
                var lines = [];
                while (list[ci + 1] && list[ci + 1].code === MSG_TEXT_CODE) {
                    ci++;
                    var l = list[ci].parameters && list[ci].parameters[0];
                    if (typeof l === 'string') lines.push(l);
                }
                if (lines.length) tplKeys(lines.join('\n'), out, tl, auto);
                helpMode = false;
                continue;
            }
            if (code === MSG_TEXT_CODE || code === SCROLL_LINE_CODE) {
                if (_needs(p[0], tl, auto)) out.add(p[0].trim());
            } else if (code === CHOICE_CODE && Array.isArray(p[0])) {
                p[0].forEach(function (x) { if (typeof x === 'string') tplKeys(x, out, tl, auto); });
            } else if (code === 108 || code === 408) {
                var c = typeof p[0] === 'string' ? p[0] : '';
                if (code === 108) helpMode = CHOICE_HELP_TAGS.indexOf(c.trim()) !== -1;
                else if (helpMode && _needs(c, tl, auto)) out.add(c.trim());
                var ds = c.match(DS_TEXT_RE);
                if (ds && _needs(ds[1], tl, auto)) out.add(ds[1].trim());
                continue;
            } else if (code === PLUGIN_CMD_CODE && p[3] && typeof p[3] === 'object') {
                if (!/DTextPicture/i.test(String(p[0] || ''))) extractPluginArgs(p[3], out, tl, auto);
            } else if (NAME_CHG_CODES.has(code) && _needs(p[1], tl, auto)) {
                out.add(p[1].trim());
            }
            helpMode = false;
        }
    }

    function extractSystem(sys, out, tl, auto) {
        if (!sys) return;
        var scan = function (v) {
            if (typeof v === 'string')         { if (_needs(v, tl, auto)) out.add(v.trim()); }
            else if (Array.isArray(v))          v.forEach(scan);
            else if (v && typeof v === 'object') Object.values(v).forEach(scan);
        };
        ['equipTypes','skillTypes','weaponTypes','armorTypes','elements'].forEach(function (k) { scan(sys[k]); });
        if (sys.terms) scan(sys.terms);
        if (sys.gameTitle    && _needs(sys.gameTitle, tl, auto))    out.add(sys.gameTitle.trim());
        if (sys.currencyUnit && _needs(sys.currencyUnit, tl, auto)) out.add(sys.currencyUnit.trim());
    }

    var LEAD_ESC_RE = /^(?:[\\\x1b](?:[A-Za-z_]+\d*(?:\[[^\]]*\])?|[!?<>{}\\.|\^$#@\/]))+/;
    var SENTENCE_END_RE = /[.!?…。！？]["'”»)]?\s*$/;
    function _visibleLen(s) { return stripAllEsc(s).length; }
    function tplParse(text) {
        var out = [], cur = null;
        String(text).split('\n').forEach(function (line) {
            var m = line.match(LEAD_ESC_RE), lead = m ? m[0] : '', body = line.slice(lead.length);
            if (!stripAllEsc(body).trim()) { out.push({ raw: line }); cur = null; return; }
            var clean = body.trim();
            if (cur && cur.lead === lead && !SENTENCE_END_RE.test(cur.src) && !/[\\\x1b]I\[/i.test(clean)) {
                cur.src += ' ' + clean; cur.lines++; cur.max = Math.max(cur.max, _visibleLen(clean));
            } else {
                cur = { lead: lead, src: clean, lines: 1, max: _visibleLen(clean) };
                out.push(cur);
            }
        });
        return out;
    }
    function _wrap(text, lines, max, limit, tl) {
        if (['ja', 'zh-CN', 'zh-TW', 'th'].indexOf(tl) !== -1) return [text];
        var total = _visibleLen(text);
        var width = limit || Math.max(max, Math.ceil(total / lines) + 2);
        var out = [], line = '';
        text.split(' ').forEach(function (w) {
            var cand = line ? line + ' ' + w : w;
            if (line && _visibleLen(cand) > width) { out.push(line); line = w; } else line = cand;
        });
        out.push(line);
        return out;
    }
    function tplJoin(parsed, pick, limit, tl) {
        var out = [];
        parsed.forEach(function (p) {
            if (p.raw !== undefined) { out.push(p.raw); return; }
            var t = pick(p.src, p);
            if (t === p.src) { out.push(p.lead + (p.lines === 1 ? t : _wrap(t, p.lines, p.max, limit, tl).join('\n' + p.lead))); return; }
            _wrap(t, p.lines, p.max, limit, tl).forEach(function (l) { out.push(p.lead + l); });
        });
        return out.join('\n');
    }
    function tplKeys(text, out, tl, auto) {
        tplParse(text).forEach(function (p) { if (p.src && _needs(p.src, tl, auto)) out.add(p.src); });
    }
    function _readJsonFile(fp) { try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (_) { return null; } }
    function _collectLoc(fp, field, out, tl, auto) {
        var o = _readJsonFile(fp);
        if (!o) return;
        Object.keys(o).forEach(function (k) {
            var a = o[k] && o[k][field];
            if (Array.isArray(a)) tplKeys(a.join('\n'), out, tl, auto);
        });
    }
    function _official() { return !!(window.DRGN_TL && window.DRGN_TL.official && window.DRGN_TL.official()); }

    function _collectDatabase(out, tl, auto) {
        [typeof $dataSkills !== 'undefined' ? $dataSkills : null, typeof $dataItems !== 'undefined' ? $dataItems : null,
         typeof $dataArmors !== 'undefined' ? $dataArmors : null, typeof $dataWeapons !== 'undefined' ? $dataWeapons : null,
         typeof $dataStates !== 'undefined' ? $dataStates : null].forEach(function (arr) {
            if (!Array.isArray(arr)) return;
            arr.forEach(function (e) {
                if (!e) return;
                ['remNameEN', 'remNameDefault', 'name', 'remDescEN', 'remDescDefault', 'description'].forEach(function (f) {
                    if (typeof e[f] === 'string' && e[f]) tplKeys(e[f], out, tl, auto);
                });
            });
        });
        if (typeof $dataSystem !== 'undefined' && $dataSystem) extractSystem($dataSystem, out, tl, auto);
    }

    function _collectConstants(out, tl, auto) {
        var raw;
        try { raw = fs.readFileSync(gameAbs('js/plugins/RemtairyTextManager.js'), 'utf8'); } catch (_) { return; }
        var re = /^\s*const \w+EN\s*=\s*("(?:[^"\\]|\\.)*")\s*;/gm, m;
        while ((m = re.exec(raw))) {
            var s;
            try { s = JSON.parse(m[1]); } catch (_) { continue; }
            var n = 0;
            s = s.replace(/%\d+/g, function () { return '⟦' + (n++) + '⟧'; });
            tplKeys(s, out, tl, auto);
        }
    }

    var _collectMemo = null;

    function collectAll(tl, auto, fp, opts) {
        var bg = !!(opts && opts.background);
        var memoKey = tl + '|' + (auto ? 1 : 0) + '|' + (bg ? 'b' : 'c') + '|' + (fp || computeFingerprint(tl, auto));
        if (_collectMemo && _collectMemo.key === memoKey) return _collectMemo.out;
        var out = new Set(), official = _official();
        if (!bg) {
            _collectDatabase(out, tl, auto);
            if (!official) {
                _collectLoc(gameAbs('loc/RemDesc_EN.json'), 'text', out, tl, auto);
                _collectLoc(gameAbs('loc/RemEff.json'), 'text', out, tl, auto);
            }
        } else {
            _collectLoc(path.join(WET.MOD_DIR, 'loc', 'RemMap_EN.json'), 'text', out, tl, auto);
            if (!official) {
                _collectLoc(gameAbs('loc/RemMap_EN.json'), 'text', out, tl, auto);
                _collectLoc(gameAbs('loc/RemLines.json'), 'en', out, tl, auto);
                _collectConstants(out, tl, auto);
            }
            var nami = _readJsonFile(path.join(WET.MOD_DIR, 'data', 'nami_lines.json'));
            if (nami) {
                (function walk(v, key) {
                    if (typeof v === 'string') { if (key === 't') tplKeys(v, out, tl, auto); }
                    else if (Array.isArray(v)) v.forEach(function (x) { walk(x, key); });
                    else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k], k); });
                })(nami, '');
            }
            var shop = _readJsonFile(path.join(WET.MOD_DIR, 'data', 'nami_shop.json'));
            if (shop) {
                (function walk(v, key) {
                    if (typeof v === 'string') {
                        if (!/^(id|icon|rarity|key|file|pose|toys)$/i.test(key || '') && !isIdentifierLike(v) && _needs(v, tl, auto)) tplKeys(v, out, tl, auto);
                    } else if (Array.isArray(v)) v.forEach(function (x) { walk(x, key); });
                    else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { if (k.charAt(0) !== '_') walk(v[k], k); });
                })(shop, '');
            }
            ['Map018', 'Map067', 'Map900', 'Map901', 'Map902'].forEach(function (m) {
                var o = _readJsonFile(path.join(WET.MOD_DIR, 'data', m + '.json'));
                if (o) extractObj(o, out, tl, auto, 'map');
            });
        }
        _collectMemo = { key: memoKey, out: out };
        return out;
    }

    window.DRGN_Core = {
        isNwjs: isNwjs, fs: fs, path: path, abs: abs, LS_CACHE_KEY: LS_CACHE_KEY,

        CJK_RE: CJK_RE, CJK_FULL_RE: CJK_FULL_RE, HANGUL_RE: HANGUL_RE,
        CYRILLIC_RE: CYRILLIC_RE, ARABIC_RE: ARABIC_RE, HEBREW_RE: HEBREW_RE,
        THAI_RE: THAI_RE, DEVNAG_RE: DEVNAG_RE, GREEK_RE: GREEK_RE,
        BENGALI_RE: BENGALI_RE, TAMIL_RE: TAMIL_RE, TELUGU_RE: TELUGU_RE,
        KANNADA_RE: KANNADA_RE, GUJARATI_RE: GUJARATI_RE,
        GEORGIAN_RE: GEORGIAN_RE, ARMENIAN_RE: ARMENIAN_RE,
        LATIN_EXT: LATIN_EXT, ESC_RE: ESC_RE,

        detectScript: detectScript,
        detectSourceLang: detectSourceLang,
        pickSourceLang: pickSourceLang,
        isAlreadyTargetLang: isAlreadyTargetLang,
        needsTranslation: needsTranslation,
        localTranslate: localTranslate,
        moanKind: moanKind,
        rubyToText: rubyToText,

        extractEsc: extractEsc,
        restoreEsc: restoreEsc,
        restoreEscChecked: restoreEscChecked,
        finalize: finalize,
        stripAllEsc: stripAllEsc,

        postProcess: postProcess,
        isValidTranslation: isValidTranslation,

        GT_DOMAINS: GT_DOMAINS,
        domainNext: domainNext,
        domainAvailable: domainAvailable,
        domainCooldown: domainCooldown,

        applyNounDict: applyNounDict,
        reloadNounDict: reloadNounDict,

        cache:       function () { return _cache; },
        cacheValues: function () { return _cacheValues; },
        cacheGet:    function (k) { return _cache[k]; },
        cacheHas:    function (k) { return _cache[k] !== undefined; },
        cacheSet:    cacheSet,
        cacheClear:  function () { _cache = {}; _cacheValues = new Set(); _failed = {}; _scanFp = ''; _clearNeedsMemo(); _cacheDirty = true; },
        markFailed:  markFailed,
        isFailed:    isFailed,
        failedCount: function () { return Object.keys(_failed).length; },
        computeFingerprint: computeFingerprint,
        scanFingerprint: scanFingerprint,
        setScanFingerprint: setScanFingerprint,
        cacheSize:   function () { return Object.keys(_cache).length; },
        cacheLoad:   cacheLoad,
        cacheSave:   cacheSave,
        cacheSaveSync: cacheSaveSync,
        cacheDirty:  function () { return _cacheDirty; },
        cacheMarkDirty: function () { _cacheDirty = true; },
        cacheLang:   function () { return _cacheLang; },
        setCacheLang:function (l) { _cacheLang = l; },
        addCacheValue: addCacheValue,
        reloadManual: function (tl) { var n = loadManual(tl || _targetLang()); _applyManual(); _clearNeedsMemo(); return n; },
        isKnownOutput: isKnownOutput,

        MAX_RETRIES: MAX_RETRIES,
        BASE_RETRY_MS: BASE_RETRY_MS,
        retryDelay: retryDelay,

        SEP: SEP, SEP_RE: SEP_RE,
        buildUrl: buildUrl,
        parseGTResponse: parseGTResponse,

        providerSettings: providerSettings,
        translateAny: translateAny,
        translateProvider: translateProvider,
        testProvider: testProvider,
        getByPath: getByPath,

        request: request,
        schedulerReset: schedulerReset,
        schedulerCancel: schedulerCancel,
        schedulerStats: schedulerStats,
        schedulerDemote: schedulerDemote,
        schedulerPeek: schedulerPeek,
        googleEndpoint: googleEndpoint,
        textMatchesLang: textMatchesLang,
        isIdentifierLike: isIdentifierLike,

        BLOCK_PREFIX: BLOCK_PREFIX,
        isBlockKey: isBlockKey,
        makeBlockKey: makeBlockKey,
        blockLines: blockLines,
        blockSource: blockSource,
        sourceForKey: sourceForKey,

        collectAll: collectAll,
        extractObj: extractObj,
        extractSystem: extractSystem,
        tplParse: tplParse,
        tplJoin: tplJoin,
        cacheVersion: function () { return _version; },
        gameAbs: gameAbs,
        looksLikeDisplayText: looksLikeDisplayText,
        looksLikeCode: looksLikeCode,
        VERSION: CORE_VERSION,
    };

    console.log('[DRGN_Core] v' + CORE_VERSION + ' loaded. ' + GT_DOMAINS.length + ' translation domains available.');
})();
