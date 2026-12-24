// by DragnaStudios
(function () {
    var OFFICE_MAP = WET.MAP.NAMI_OFFICE;
    var HIGHLIGHT = '\\C[27]', PLAIN = '\\C[0]', RED = '\\WC[#ff2a2a]';

    var ATLAS = { file: 'Atlas_HD.json', salt: 'wet-atlas-7f3c91d2' };
    var atlasOk = null;
    function modVersion() {
        try {
            var head = require('fs').readFileSync(require('path').join(WET.MOD_DIR, '..', 'W.E.T.js'), 'utf8').slice(0, 600);
            var m = /"version"\s*:\s*"([^"]+)"/.exec(head);
            return m ? m[1] : '';
        } catch (e) { return ''; }
    }
    function checkAtlas() {
        try {
            var fs = require('fs'), crypto = require('crypto');
            var file = require('path').join(WET.MOD_DIR, 'data', ATLAS.file);
            if (!fs.existsSync(file)) return false;
            var a = JSON.parse(fs.readFileSync(file, 'utf8')), ver = modVersion();
            if (!a || !ver || a.rev !== ver || typeof a.blob !== 'string') return false;
            var inner = crypto.createHash('sha256').update(a.blob).digest('hex');
            var sig = crypto.createHash('sha256').update(ATLAS.salt + '|' + ver + '|' + inner).digest('hex');
            return sig === a.crc;
        } catch (e) { return false; }
    }
    WET.bonusUnlocked = function () {
        if (WET.DEBUG) return true;
        if (atlasOk === null) atlasOk = checkAtlas();
        return atlasOk;
    };
    Object.defineProperty(WET, 'BONUS', { get: function () { return WET.bonusUnlocked(); } });

    function box(speaker, lines) {
        var list = [{ code: 101, indent: 0, parameters: ['', 0, 0, 2, speaker] }];
        lines.forEach(function (line) { list.push({ code: 401, indent: 0, parameters: [line] }); });
        return list;
    }
    function catSays(boxes) {
        var list = [];
        boxes.forEach(function (lines) { list = list.concat(box('Meow-Nu', lines)); });
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    }

    var WALL = HIGHLIGHT + 'Stuck in the Wall' + PLAIN, HARD = RED + 'Hardline Decrees' + PLAIN;
    var TALK = {
        info: function () {
            if (WET.bonusUnlocked()) {
                return catSays([['Meow! The ' + HIGHLIGHT + 'Bonus Content' + PLAIN + ' is installed. Thank you!',
                                 'Here is what it adds:'],
                                [WALL + ': the hole in ' + HIGHLIGHT + "No Man's Hollow" + PLAIN + '.',
                                 'Crawl in and see who lines up behind you, meow~'],
                                [HARD + ': a red tab in the edicts, full of',
                                 'nasty ideas from Nami and Karryn. Read them twice.'],
                                ['Thank you for playing, meow!']]);
            }
            return catSays([['Meow! The ' + HIGHLIGHT + 'Bonus Content' + PLAIN + ' adds two things:'],
                            [WALL + ': the hole in ' + HIGHLIGHT + "No Man's Hollow" + PLAIN + '.',
                             'Without the bonus, Karryn cannot crawl in.'],
                            [HARD + ': a red tab in the edicts, full of',
                             'nasty ideas from Nami and Karryn.'],
                            ["You can get it on DragnaStudios' Patreon, meow!"]]);
        }
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command === 'WET_Bonus' && TALK[args[0]]) return this.setupChild(TALK[args[0]](), this._eventId);
        return _pluginCommand.apply(this, arguments);
    };

    function replaceBranch(list, label, talkKey) {
        var start = -1;
        for (var i = 0; i < list.length; i++) {
            if (list[i].code === 402 && String(list[i].parameters[1]).indexOf(label) >= 0) { start = i; break; }
        }
        if (start < 0) return list;
        var indent = list[start].indent, end = start + 1;
        while (end < list.length && !(list[end].indent === indent && [402, 403, 404].indexOf(list[end].code) >= 0)) end++;
        return list.slice(0, start + 1)
            .concat([{ code: 356, indent: indent + 1, parameters: ['WET_Bonus ' + talkKey] }, { code: 0, indent: indent + 1, parameters: [] }])
            .concat(list.slice(end));
    }

    var patched = new WeakMap();
    var _eventList = Game_Event.prototype.list;
    Game_Event.prototype.list = function () {
        var list = _eventList.call(this);
        if (!list || this._mapId !== OFFICE_MAP) return list;
        if (patched.has(list)) return patched.get(list);
        var out = replaceBranch(list, 'BONUS CONTENT', 'info');
        patched.set(list, out);
        return out;
    };
})();
