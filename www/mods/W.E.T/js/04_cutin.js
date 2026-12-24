// by DragnaStudios
(function () {
    var fs = require('fs'), path = require('path');
    var CI = WET.CutIn = {};

    CI.RACE = {
        human: 'HUMAN', prisoner: 'HUMAN', thug: 'HUMAN', rogue: 'HUMAN', homeless: 'HUMAN', nerd: 'HUMAN', guard: 'HUMAN',
        visitor: 'HUMAN', elf: 'HUMAN', dwarf: 'HUMAN', futa: 'HUMAN',
        goblin: 'GOBLIN', orc: 'ORC', lizardman: 'LIZARDMAN', werewolf: 'WEREWOLF', yeti: 'YETI', slime: 'SLIME',
        dogman: 'WEREWOLF', pigman: 'ORC', horseman: 'YETI'
    };
    CI.STYLES = ['HALF', 'CUT', 'SKIN'];
    CI.TONES = ['NORMAL', 'PALE', 'BLACK', 'DARK'];

    CI.ACTS = {
        boobs: { prefix: 'CUTIN_PETTING_BOOBS_', voice: 'enemy_petting_boobs', desire: 'gainBoobsDesire', record: 'addToActorBoobsPettedRecord' },
        nipples: { prefix: 'CUTIN_PETTING_NIPPLES_', voice: 'enemy_petting_nipples', desire: 'gainBoobsDesire', record: 'addToActorNipplesPettedRecord' },
        butt: { prefix: 'CUTIN_PETTING_BUTT_', voice: 'enemy_petting_butt', desire: 'gainButtDesire', record: 'addToActorButtPettedRecord' },
        anal: { prefix: 'CUTIN_PETTING_ANAL_', voice: 'enemy_petting_anal', desire: 'gainButtDesire', record: 'addToActorAnalPettedRecord' },
        pussy: { prefix: 'CUTIN_PETTING_PUSSY_', voice: 'enemy_petting_pussy', desire: 'gainPussyDesire', record: 'addToActorPussyPettedRecord' },
        clit: { prefix: 'CUTIN_PETTING_CLIT_', voice: 'enemy_petting_clit', desire: 'gainPussyDesire', record: 'addToActorClitPettedRecord' },
        kiss: { prefix: 'CUTIN_ENEMY_KISS_ONE_', voice: 'enemy_petting_kiss', desire: 'gainMouthDesire', record: null },
        kiss2: { prefix: 'CUTIN_ENEMY_KISS_TWO_', voice: 'enemy_petting_kiss', desire: 'gainMouthDesire', record: null },
        fingers: { prefix: 'CUTIN_SUCKING_FINGERS_ENEMY_', voice: null, desire: 'gainMouthDesire', record: null },
        spank: { prefix: null, voice: 'enemy_petting_spank', desire: 'gainButtDesire', record: 'addToActorButtSpankedRecord' },
        mouth: { prefix: 'CUTIN_EJACULATE_MOUTH_' },
        bukkake: { prefix: 'CUTIN_EJACULATE_BUKKAKE_REG_', styled: true },
        face: { prefix: 'CUTIN_EJACULATE_BUKKAKE_REG_', styled: true },
        body: { prefix: 'CUTIN_EJACULATE_BUKKAKE_REG_', styled: true },
        creampie: { prefix: 'CUTIN_EJACULATE_PUSSYCREAMPIE_REG_', styled: true },
        pussyCum: { prefix: 'CUTIN_EJACULATE_PUSSYCREAMPIE_REG_', styled: true },
        analCum: { prefix: 'CUTIN_EJACULATE_ANALCREAMPIE_REG_', styled: true, fallback: 'pussyCum' },
        pussyCumMirror: { prefix: 'CUTIN_EJACULATE_PUSSYCREAMPIE_MIRROR_', styled: true, fallback: 'pussyCum' },
        analCumMirror: { prefix: 'CUTIN_EJACULATE_ANALCREAMPIE_MIRROR_', styled: true, fallback: 'analCum' },
        orgasm: { fixed: 'CUTIN_KARRYN_ORGASM_ONE_ID' },
        orgasm2: { fixed: 'CUTIN_KARRYN_ORGASM_TWO_ID' },
        flaunt: { fixed: 'CUTIN_KARRYN_FLAUNT_ONE_ID' }
    };

    CI.id = function (name) {
        if (typeof name !== 'string' || !/^[A-Z0-9_]+$/.test(name)) return undefined;
        try { var v = (0, eval)(name); return typeof v === 'number' ? v : undefined; } catch (e) { return undefined; }
    };

    function toneOf(s) {
        s = String(s || '').toLowerCase();
        return s.indexOf('pale') >= 0 ? 'PALE' : s.indexOf('black') >= 0 ? 'BLACK' : s.indexOf('dark') >= 0 ? 'DARK' : 'NORMAL';
    }
    function styleOf(s) {
        s = String(s || '').toLowerCase();
        return /(^|_)cut(_|$)/.test(s) ? 'CUT' : /(^|_)skin(_|$)/.test(s) ? 'SKIN' : 'HALF';
    }

    CI.look = function (src) {
        if (!src) return { type: 'HUMAN', style: 'HALF', tone: 'NORMAL' };
        if (src.type && /^[A-Z]+$/.test(src.type)) {
            return { type: src.type, style: String(src.style || 'HALF').toUpperCase(), tone: String(src.tone || 'NORMAL').toUpperCase() };
        }
        if (typeof src === 'string') {
            var s = src.toLowerCase(), type = null;
            Object.keys(CI.RACE).some(function (k) { if (s.indexOf(k) >= 0) { type = CI.RACE[k]; return true; } return false; });
            return { type: type || 'HUMAN', style: styleOf(s), tone: toneOf(s) };
        }
        if (src instanceof Game_Enemy) {
            var cock = '';
            try { cock = String(src.enemyCock ? src.enemyCock() || '' : ''); } catch (e) { }
            if (cock) return CI.look(cock);
            var t = '';
            try { t = String(src.enemyType ? src.enemyType() : ''); } catch (e) { }
            return CI.look(t || 'human');
        }
        var race = String(src.race || src.species || 'human').toLowerCase();
        return {
            type: CI.RACE[race] || race.toUpperCase(),
            style: (src.style ? String(src.style) : 'half').toUpperCase(),
            tone: src.tone ? String(src.tone).toUpperCase() : toneOf(src.skin)
        };
    };

    CI.candidates = function (act, look) {
        var A = CI.ACTS[act];
        if (!A) return [];
        if (A.fixed) return [A.fixed];
        if (!A.prefix) return [];
        var L = CI.look(look), p = A.prefix, out = [];
        if (L.type === 'HUMAN') {
            var tone = L.tone === 'DARK' ? 'NORMAL' : L.tone;
            if (A.styled) out.push(p + 'HUMAN_' + L.style + '_' + tone + '_ID', p + 'HUMAN_HALF_' + tone + '_ID', p + 'HUMAN_' + L.style + '_NORMAL_ID');
            out.push(p + 'HUMAN_' + tone + '_ID', p + 'HUMAN_NORMAL_ID');
        } else {
            out.push(p + L.type + '_' + (L.tone === 'DARK' ? 'DARK' : 'NORMAL') + '_ID', p + L.type + '_NORMAL_ID');
        }
        out.push(p + 'HUMAN_HALF_NORMAL_ID', p + 'HUMAN_NORMAL_ID');
        return out;
    };

    CI.AVOID = { CUTIN_EJACULATE_ANALCREAMPIE_REG_YETI_NORMAL_ID: true, CUTIN_EJACULATE_ANALCREAMPIE_MIRROR_YETI_NORMAL_ID: true };
    function firstId(list) {
        for (var i = 0; i < list.length; i++) {
            if (CI.AVOID[list[i]]) continue;
            var id = CI.id(list[i]);
            if (id !== undefined) return id;
        }
        return undefined;
    }
    CI.resolve = function (act, look, specificOnly) {
        var A = CI.ACTS[act];
        if (!A) return undefined;
        var list = CI.candidates(act, look);
        if (A.fixed) return firstId(list);
        var id = firstId(list.slice(0, list.length - 2));
        if (id !== undefined) return id;
        if (A.fallback) { id = CI.resolve(A.fallback, look, true); if (id !== undefined) return id; }
        return specificOnly ? undefined : firstId(list.slice(list.length - 2));
    };
    CI.has = function (act, look) { return CI.resolve(act, look, true) !== undefined; };

    function karryn() { return $gameActors && $gameActors.actor(ACTOR_KARRYN_ID); }

    CI.moveFrames = function (a) {
        a = a || karryn();
        if (!a) return 0;
        var mx = a._cutInDirectionX ? Math.abs((a._cutInGoalX - a._cutInPosX) / a._cutInDirectionX) : 0;
        var my = a._cutInDirectionY ? Math.abs((a._cutInGoalY - a._cutInPosY) / a._cutInDirectionY) : 0;
        return Math.max(mx, my);
    };

    CI.file = null;
    var _cutWait = Game_Actor.prototype.setCutInWaitAndDirection;
    Game_Actor.prototype.setCutInWaitAndDirection = function () {
        _cutWait.apply(this, arguments);
        if (!CI.file) return;
        this._cutInFileNameNoAnime = CI.file;
        this._cutInFileNameYesAnime = CI.file + '_anime';
        this._cutInFileNameNoAnimeCensored = CI.file + '_cen';
        this._cutInFileNameYesAnimeCensored = CI.file + '_anime_cen';
    };

    CI.play = function (idOrAct, look, opts) {
        opts = opts || {};
        var id = typeof idOrAct === 'number' ? idOrAct : CI.resolve(idOrAct, look);
        var a = opts.actor || karryn(), res = { id: id, shown: false, wait: 0, frames: 0 };
        if (id === undefined || id === null || !a) return res;
        if (ConfigManager.remCutinsDisabled) return res;
        var inBattle = SceneManager._scene instanceof Scene_Battle && !!BattleManager._logWindow;
        var live = opts.battle !== undefined ? opts.battle : inBattle;
        var origWait = BattleManager.cutinWait, origLog = BattleManager._logWindow;
        BattleManager.cutinWait = function (n) {
            res.wait = n || 0;
            if (live && origLog) return origWait.apply(this, arguments);
        };
        if (!live) BattleManager._logWindow = { cutinWait: function () { }, displayRemLine: function () { }, push: function () { }, clear: function () { } };
        CI.file = opts.file || null;
        try {
            if (opts.reset !== false) a.resetCutIn();
            a.setTachieCutIn(id);
        } catch (e) {
            console.error('[W.E.T] cut-in ' + id, e);
        } finally {
            CI.file = null;
            BattleManager.cutinWait = origWait;
            if (!live) BattleManager._logWindow = origLog;
        }
        res.shown = !!(a.hasTachieCutInOnScreen && a.hasTachieCutInOnScreen());
        res.frames = Math.max(typeof CUTIN_DEFAULT_DURATION !== 'undefined' ? CUTIN_DEFAULT_DURATION : 35, res.wait, CI.moveFrames(a));
        return res;
    };

    CI.stop = function (a) {
        a = a || karryn();
        try { if (a && a.resetCutIn) a.resetCutIn(); } catch (e) { }
    };
    CI.isPlaying = function (a) {
        a = a || karryn();
        return !!(a && a.hasTachieCutInOnScreen && a.hasTachieCutInOnScreen());
    };

    CI.level = function (a) {
        a = a || karryn();
        var rs = a && a.getReactionScore ? a.getReactionScore() : 0;
        return rs >= VAR_DEF_RS_LV3_REQ ? 3 : rs >= VAR_DEF_RS_LV2_REQ ? 2 : 1;
    };
    var voiceFiles = null;
    CI.voice = function (act, level) {
        var A = CI.ACTS[act], name = A ? A.voice : act;
        if (!name) return false;
        if (!voiceFiles) {
            try { voiceFiles = fs.readdirSync(path.join(WET.WWW, 'audio', 'voice')); } catch (e) { voiceFiles = []; }
        }
        var lang = ConfigManager.remVoiceLanguage === RemLanguageEN ? '_en.' : '_jp.';
        for (var l = level || CI.level(); l >= 0; l--) {
            var head = name + '_exp' + l + '_';
            var list = voiceFiles.filter(function (f) { return f.indexOf(head) === 0 && f.indexOf(lang) > 0; });
            if (list.length) {
                var f = list[Math.randomInt(list.length)];
                try { AudioManager.playVoice({ name: f.slice(0, f.lastIndexOf('.')), pan: 0, pitch: 100, volume: 100 }); } catch (e) { }
                return true;
            }
        }
        return false;
    };

    CI.desire = function (act, amount, a) {
        a = a || karryn();
        var A = CI.ACTS[act];
        if (!a || !A || !A.desire || !a[A.desire]) return;
        try { a[A.desire](amount); } catch (e) { console.error('[W.E.T] cut-in desire', e); }
    };
    CI.record = function (act, a) {
        a = a || karryn();
        var A = CI.ACTS[act];
        if (!a || !A || !A.record || !a[A.record]) return;
        try { a[A.record](false, false, false); } catch (e) { console.error('[W.E.T] cut-in record', e); }
    };

    var ML_RECORD = {
        mouth: 'addToActorSwallowMLRecord', pussy: 'addToActorPussyCreampieMLRecord', anal: 'addToActorAnalCreampieMLRecord',
        face: 'addToActorBukkakeFaceMLRecord', boobs: 'addToActorBukkakeBoobsMLRecord', body: 'addToActorBukkakeBoobsMLRecord',
        hand: 'addToActorBukkakeBoobsMLRecord', butt: 'addToActorBukkakeButtMLRecord', arms: 'addToActorBukkakeArmsMLRecord',
        legs: 'addToActorBukkakeLegsMLRecord', floor: 'addToActorFloorEjaculationMLRecord'
    };
    WET.recordCumML = function (a, where, ml) {
        var fn = ML_RECORD[where];
        ml = Math.round(Number(ml) || 0);
        if (!a || !fn || !a[fn] || ml <= 0) return;
        try { a[fn](ml); } catch (e) { console.error('[W.E.T] cum ml record', e); }
    };
})();
