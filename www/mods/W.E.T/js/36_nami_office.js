// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var E = WET.EDICT;
    var NAMI = WET.Nami;
    var LINES = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'data', 'nami_lines.json'), 'utf8'));
    var BASE_FACE = { eyes: 'default', eyebrows: 'default', mouth: 'default', glasses: 'normal', blush: false, sweat: false };

    var TASKS = {
        hire: { lock: E.NAMI, has: [E.NAMI], sw: 3004 },
        barn: { lock: E.STALLS_1, has: [E.STALLS_1] },
        futa: { lock: E.FUTA, has: [E.FUTA, E.FUTA_TAKEOVER, E.FUTA_OFF] },
        hollow: { sw: 3008, has: [] },
        infirmary: { lock: 5600, has: [5600] }
    };

    NAMI.TASKS = TASKS;

    function office() {
        if (!$gameSystem._wetNamiOffice) $gameSystem._wetNamiOffice = { tasks: {}, last: -1 };
        return $gameSystem._wetNamiOffice;
    }

    var CFG_TIERS = [50, 100, 150];
    function stage() {
        var lvl = Karryn.slutLvl;
        return CFG_TIERS.filter(function (min) { return lvl >= min; }).length;
    }

    var ARMS = {
        shy:   [{ left: 'relax', right: 'over_breast' }, { left: 'hip', right: 'over_breast' }],
        flirt: [{ left: 'hip', right: 'over_breast' }, { left: 'hip', right: 'relax' }, { left: 'relax', right: 'over_breast' }],
        stern: [{ left: 'hip', right: 'relax' }, { left: 'relax', right: 'relax' }],
        happy: [{ left: 'hip', right: 'relax' }, { left: 'relax', right: 'relax' }],
        calm:  [{ left: 'relax', right: 'relax' }, { left: 'hip', right: 'relax' }, { left: 'relax', right: 'over_breast' }]
    };
    var rawSet = NAMI.set, rawHide = NAMI.hide;
    var autoArms = false, lastMood = null;
    var FACE_KEYS = ['eyes', 'eyebrows', 'mouth', 'blush', 'sweat'];
    var ARM_KEYS = ['left', 'right', 'arms', 'left_arm', 'right_arm'];

    function mood() {
        var eyes = NAMI.get('eyes'), brows = NAMI.get('eyebrows'), mouth = NAMI.get('mouth');
        if (NAMI.get('sweat') || brows === 'surprise' || mouth === 'open') return 'shy';
        if (mouth === 'kawaii' || brows === 'wink' || eyes === 'closed_one_closed_one_open') return 'flirt';
        if (mouth === 'serious' || brows === 'angry') return 'stern';
        if (mouth === 'smile' || eyes === 'closed_happy') return 'happy';
        return 'calm';
    }
    function has(obj, keys) { return keys.some(function (k) { return obj.hasOwnProperty(k); }); }
    function pose() {
        lastMood = mood();
        var list = ARMS[lastMood];
        rawSet(list[Math.floor(Math.random() * list.length)]);
    }

    NAMI.set = function (changes) {
        rawSet(changes);
        if (!autoArms) return;
        if (has(changes, ARM_KEYS)) { autoArms = false; return; }
        if (has(changes, FACE_KEYS) && mood() !== lastMood) pose();
    };
    NAMI.hide = function () { autoArms = false; rawHide(); };

    function say(entry) {
        var face = {};
        Object.keys(BASE_FACE).forEach(function (k) { face[k] = BASE_FACE[k]; });
        (entry.f || '').split(' ').forEach(function (word, i, all) {
            if (i % 2 === 0 && all[i + 1]) face[word] = all[i + 1];
        });
        rawSet(face);
        autoArms = true;
        if (has(face, ARM_KEYS)) lastMood = mood();
        else pose();
        NAMI.line = String(entry.t).split('\n');
    }

    function pick(list, avoid) {
        var i = Math.floor(Math.random() * (list.length - (avoid >= 0 ? 1 : 0)));
        return avoid >= 0 && i >= avoid ? i + 1 : i;
    }

    NAMI.line = [];
    function natureGreetings() {
        var N = WET.Nature;
        if (!N || !N.isChosen()) return null;
        if (N.isBroken()) return LINES.greetings_broken;
        if (N.isNympho()) return LINES.greetings_nympho;
        if (N.isProud()) return N.crackRatio() >= 0.5 ? LINES.greetings_cracked : LINES.greetings_proud;
        return null;
    }

    NAMI.greet = function () {
        var special = natureGreetings();
        if (special && special.length && Math.random() < 0.5) return say(special[pick(special, -1)]);
        var o = office(), i = pick(LINES.greetings, o.last);
        o.last = i;
        say(LINES.greetings[i][stage()]);
    };
    NAMI.again = function () {
        var list = LINES.again[stage()];
        say(list[pick(list, -1)]);
    };

    var _convert = Window_Base.prototype.convertEscapeCharacters;
    Window_Base.prototype.convertEscapeCharacters = function (text) {
        var out = String(text).replace(/\\NM\[(\d+)\]/gi, function (_, n) { return NAMI.line[Number(n) - 1] || ''; });
        return _convert.call(this, out);
    };

    NAMI.taskUnlocked = function (key) {
        var task = TASKS[key];
        if (!task) return !!office().tasks[key];
        if (office().tasks[key] || (task.sw && $gameSwitches.value(task.sw))) return true;
        return task.has.some(function (id) { return WET.hasEdict(id); });
    };
    NAMI.unlockTask = function (key) {
        if (!TASKS[key]) return console.error('[W.E.T] Nami: no existe la propuesta ' + key);
        office().tasks[key] = true;
    };
    function lockedTask(skillId) {
        return Object.keys(TASKS).some(function (key) { return TASKS[key].lock === skillId && !NAMI.taskUnlocked(key); });
    }

    var _reqParamOk = Game_Actor.prototype.isReqParamOk;
    Game_Actor.prototype.isReqParamOk = function (skillId) {
        return !lockedTask(skillId) && _reqParamOk.apply(this, arguments);
    };

    var _itemDesc = Window_Base.prototype.ftItemDesc;
    Window_Base.prototype.ftItemDesc = function (item) {
        var text = _itemDesc.apply(this, arguments);
        if (!item || !$dataSkills[item.id] || $dataSkills[item.id] !== item || !lockedTask(item.id)) return text;
        var lines = String(text).split('\n');
        lines[1] = _convert.call(this, '\\}\\C[10]Locked: talk to Nami about this in her office.\\C[0]');
        return lines.join('\n');
    };

    var mapParts = null;
    function mapPartExists(part, name) {
        if (!mapParts) {
            mapParts = {};
            try {
                var fs = require('fs'), dir = require('path').join(WET.WWW, 'img', 'karryn', 'map');
                fs.readdirSync(dir).forEach(function (f) { mapParts[f.replace(/\.(png|rpgmvp)$/i, '')] = true; });
            } catch (e) { return true; }
        }
        return !!mapParts[part + '_' + name];
    }
    function karrynFace(interpreter, args) {
        var actor = $gameActors.actor(ACTOR_KARRYN_ID);
        if (!actor || actor.poseName !== POSE_MAP) return;
        var head = String(actor.tachieHead || '').indexOf('down') === 0 ? 'down' : 'normal';
        for (var i = 0; i + 1 < args.length; i += 2) {
            var value = args[i] === 'hoppe' && head === 'down' ? '1' : args[i + 1];
            if (!mapPartExists(args[i], head + '_' + value)) continue;
            interpreter.pluginCommand('Tachie', [args[i], '1', head + '_' + value]);
        }
    }

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command === 'WET_Karryn') return karrynFace(this, args);
        var word = command === 'WET_Nami' ? String(args[0] || '').toLowerCase() : '';
        if (word === 'greet') NAMI.greet();
        else if (word === 'again') NAMI.again();
        else if (word === 'unlock') NAMI.unlockTask(String(args[1] || '').toLowerCase());
        else return _pluginCommand.apply(this, arguments);
        this.setWaitMode('wetNami');
    };
})();
