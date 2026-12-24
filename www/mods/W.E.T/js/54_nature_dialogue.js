// by DragnaStudios
(function () {
    var N = WET.Nature;
    if (!N) return;
    var fs = require('fs'), path = require('path');

    var LANG_FILES = { 0: 'jp', 2: 'tch', 3: 'sch', 4: 'kr', 5: 'ru', 6: 'es' };
    var EXTRA = 'wetx__';
    var M0 = '⁣', M1 = '⁤';

    var tables = {};
    function table(lang) {
        if (tables[lang] !== undefined) return tables[lang];
        var file = path.join(WET.MOD_DIR, 'loc', 'nature_map_lines' + (lang ? '_' + lang : '') + '.json');
        tables[lang] = null;
        if (!fs.existsSync(file)) return null;
        try { tables[lang] = JSON.parse(fs.readFileSync(file, 'utf8')); }
        catch (e) { console.error('[W.E.T] ' + file, e); }
        return tables[lang];
    }

    function modeKeys() {
        if (!N.isChosen()) return [];
        if (N.isNympho()) return ['nympho'];
        if (N.isBroken()) return ['broken', 'nympho'];
        if (N.isProud()) return N.crackRatio() >= 0.5 ? ['cracked', 'proud'] : ['proud'];
        return [];
    }
    N.modeSignature = function () { return modeKeys().join('/'); };

    function normalize(v) {
        if (!v) return null;
        if (Array.isArray(v)) return { text: v, extra: [] };
        return { text: v.text || null, face: v.face, hoppe: v.hoppe, pose: v.pose, extra: v.extra || [] };
    }

    function pick(entry) {
        if (!entry) return null;
        var keys = modeKeys();
        for (var i = 0; i < keys.length; i++) if (entry[keys[i]]) return normalize(entry[keys[i]]);
        return null;
    }

    N.mapVariant = function (id) {
        var t = table('');
        return t ? pick(t[id]) : null;
    };

    function part(spec, n) {
        if (!spec) return null;
        if (n < 0) return spec;
        var e = spec.extra[n];
        if (!e) return null;
        return Array.isArray(e) ? { text: e } : e;
    }

    function localText(id, n) {
        var code = LANG_FILES[ConfigManager.remLanguage];
        if (!code) return null;
        var t = table(code);
        var spec = t && pick(t[id]);
        var p = part(spec, n);
        return p && p.text ? p.text : null;
    }

    function translatorOn() {
        var s = window.DRGN_TL && window.DRGN_TL.settings;
        return !!(s && s.started && s.enabled !== false);
    }
    function englishUsable() { return ConfigManager.remLanguage === RemLanguageEN || translatorOn(); }

    function splitExtra(key) {
        if (key.indexOf(EXTRA) !== 0) return null;
        var rest = key.slice(EXTRA.length), cut = rest.lastIndexOf('__');
        return cut < 0 ? null : { id: rest.slice(0, cut), n: Number(rest.slice(cut + 2)) };
    }

    var NO_LANG = new Map();
    function resolve(textManager, key) {
        var ex = splitExtra(key), id = ex ? ex.id : key, n = ex ? ex.n : -1;
        var local = localText(id, n);
        if (local) {
            var joined = local.join('\n');
            return translatorOn() ? M0 + joined + M1 : joined;
        }
        if (!englishUsable()) return null;
        var p = part(N.mapVariant(id), n);
        if (!p || !p.text) return null;
        var store = {};
        store[key] = { text: p.text };
        return textManager.getLocalizedText(NO_LANG, key, store, 'REM_MAP');
    }

    var _mapText = TextManager.remMiscMapText;
    TextManager.remMiscMapText = function (id) {
        var text = resolve(this, String(id));
        if (text) return text;
        if (splitExtra(String(id))) return '';
        return _mapText.apply(this, arguments);
    };

    function karrynChat() {
        var a = $gameActors.actor(ACTOR_CHAT_FACE_ID);
        return !!a && a._poseName === CHAT_FOLDER_KARRYN;
    }

    N.cue = function (interpreter, id, n) {
        var p = part(N.mapVariant(id), n);
        if (!p) return;
        if (p.face !== undefined && karrynChat()) interpreter.pluginCommand('Tachie', ['face', String(ACTOR_CHAT_FACE_ID), String(p.face)]);
        if (p.hoppe !== undefined && karrynChat()) {
            if (interpreter._wetHoppe === undefined) interpreter._wetHoppe = $gameActors.actor(ACTOR_CHAT_FACE_ID)._tachieHoppe;
            interpreter.pluginCommand('Tachie', ['hoppe', String(ACTOR_CHAT_FACE_ID), String(p.hoppe)]);
        }
        if (p.pose && !$gameParty.inBattle()) interpreter.pluginCommand('WET_Karryn', String(p.pose).split(/\s+/));
    };

    N.cueEnd = function (interpreter) {
        if (interpreter._wetHoppe === undefined) return;
        var a = $gameActors.actor(ACTOR_CHAT_FACE_ID);
        if (a && a._tachieHoppe !== interpreter._wetHoppe) { a._tachieHoppe = interpreter._wetHoppe; a.setCacheChanged(); }
        interpreter._wetHoppe = undefined;
    };

    function usesHoppe(p) { return !!p && !Array.isArray(p) && p.hoppe !== undefined; }
    function hasVisual(p) { return p && (p.face !== undefined || p.hoppe !== undefined || p.pose); }
    function cueCmd(indent, id, n) {
        return { code: 355, indent: indent, parameters: ['WET.Nature.cue(this, ' + JSON.stringify(id) + ', ' + n + ');'] };
    }

    var REM_RE = /\\REM_MAP\[(\w+)\]/i;
    var cache = new WeakMap();
    N.prepareList = function (list) {
        if (!Array.isArray(list) || !list.length) return list;
        var sig = N.modeSignature();
        if (!sig || !table('')) return list;
        var hit = cache.get(list);
        if (hit && hit.sig === sig) return hit.out;
        var out = null;
        for (var i = 0; i < list.length; i++) {
            var c = list[i];
            if (!c || c.code !== 101) continue;
            var j = i + 1, id = null;
            while (j < list.length && list[j] && list[j].code === 401) {
                var m = !id && String(list[j].parameters[0]).match(REM_RE);
                if (m) id = m[1];
                j++;
            }
            var spec = id && N.mapVariant(id);
            if (!spec || !(englishUsable() || localText(id, -1))) continue;
            var next = list[j], choiceNext = next && (next.code === 102 || next.code === 103 || next.code === 104);
            var adds = [];
            if (!choiceNext) spec.extra.forEach(function (e, n) {
                if (hasVisual(Array.isArray(e) ? null : e)) adds.push(cueCmd(c.indent, id, n));
                adds.push({ code: 101, indent: c.indent, parameters: c.parameters.slice() });
                adds.push({ code: 401, indent: c.indent, parameters: ['\\REM_MAP[' + EXTRA + id + '__' + n + ']'] });
            });
            var before = hasVisual(spec) ? [cueCmd(c.indent, id, -1)] : [];
            if (usesHoppe(spec) || (!choiceNext && spec.extra.some(usesHoppe))) {
                if (choiceNext) before = [];
                else adds.push({ code: 355, indent: c.indent, parameters: ['WET.Nature.cueEnd(this);'] });
            }
            if (!before.length && !adds.length) continue;
            if (!out) out = { list: list, edits: [] };
            out.edits.push({ at: i, end: j, before: before, after: adds });
        }
        var result = list;
        if (out) {
            result = [];
            var k = 0;
            out.edits.forEach(function (e) {
                while (k < e.at) result.push(list[k++]);
                Array.prototype.push.apply(result, e.before);
                while (k < e.end) result.push(list[k++]);
                Array.prototype.push.apply(result, e.after);
            });
            while (k < list.length) result.push(list[k++]);
        }
        cache.set(list, { sig: sig, out: result });
        return result;
    };

    var _setup = Game_Interpreter.prototype.setup;
    Game_Interpreter.prototype.setup = function (list, eventId) {
        try { list = N.prepareList(list); } catch (e) { console.error('[W.E.T] nature dialogue', e); }
        return _setup.call(this, list, eventId);
    };
})();
