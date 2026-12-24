// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var LINES = WET.FUTA_LINES = { data: {}, map: null };

    var MAP = {
        ENEMY_LINE_TALK_MOUTH: ['talk_mouth', 'reaction', true],
        ENEMY_LINE_TALK_BOOBS: ['talk_boobs', 'reaction', true],
        ENEMY_LINE_TALK_PUSSY: ['talk_pussy', 'reaction', true],
        ENEMY_LINE_TALK_BUTT: ['talk_butt', 'reaction', true],
        ENEMY_LINE_TALK_COCK: ['talk_cock', 'reaction', true],
        ENEMY_LINE_ENEMY_PETTING_BOOBS: ['petting_chest'], ENEMY_LINE_ENEMY_PETTING_NIPPLES: ['petting_chest'],
        ENEMY_LINE_ENEMY_PETTING_CLIT: ['petting_front'], ENEMY_LINE_ENEMY_PETTING_PUSSY: ['petting_front'],
        ENEMY_LINE_ENEMY_PETTING_BUTT: ['petting_back'], ENEMY_LINE_ENEMY_PETTING_ANAL: ['petting_back'],
        ENEMY_LINE_ENEMY_SUCK_FINGERS: ['fingers'], ENEMY_LINE_ENEMY_HANDSHAKE: ['fingers'],
        ENEMY_LINE_ENEMY_KISSING_LVLONE: ['kiss'], ENEMY_LINE_ENEMY_KISSING_LVLTWO: ['kiss'],
        ENEMY_LINE_ENEMY_SPANKING_LVLONE: ['spank', 'spank'],
        ENEMY_LINE_KARRYN_COCK_STARE_LVLONE: ['cock_stare', 'cockStare'],
        ENEMY_LINE_ENEMY_POSESKILL_PUSSYSEX: ['start_pussy', 'reaction', true],
        ENEMY_LINE_ENEMY_START_REVERSE_COWGIRL: ['start_pussy', 'reaction', true],
        ENEMY_LINE_START_KICKCOUNTER: ['start_pussy', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_ANAL: ['start_anal', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_BJ: ['start_bj', 'reaction', true],
        ENEMY_LINE_ENEMY_START_BJ_KNEELING: ['start_bj', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_HANDJOB: ['start_hj', 'reaction', true],
        ENEMY_LINE_ENEMY_START_HJ_STANDING: ['start_hj', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_PAIZURI: ['start_tf', 'reaction', true],
        ENEMY_LINE_ENEMY_START_TF_LAYING: ['start_tf', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_CUNNILINGUS: ['start_cunni', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_RIMJOB: ['start_rim', 'reaction', true],
        ENEMY_LINE_START_RIMJOB: ['start_rim', 'reaction', true],
        ENEMY_LINE_ENEMY_POSESKILL_FOOTJOB: ['start_foot', 'reaction', true],
        ENEMY_LINE_START_FOOTJOB: ['start_foot', 'reaction', true],
        ENEMY_LINE_ENEMY_JOIN_HJ: ['join', 'reaction', true], ENEMY_LINE_ENEMY_JOIN_BJ: ['join', 'reaction', true],
        ENEMY_LINE_ENEMY_JOIN_ANAL: ['join', 'reaction', true], ENEMY_LINE_ENEMY_JOIN_PAIZURI: ['join', 'reaction', true],
        ENEMY_LINE_ENEMY_JOIN_PUSSY: ['join', 'reaction', true], ENEMY_LINE_ENEMY_JOIN_CUNNI: ['join', 'reaction', true],
        ENEMY_LINE_START_THUG_GANGBANG: ['join', 'reaction', true],
        ENEMY_LINE_ENEMY_SWALLOW: ['cum_mouth', 'swallow'],
        ENEMY_LINE_ENEMY_PUSSYCREAMPIE: ['cum_pussy', 'pussyCreampie'],
        ENEMY_LINE_ENEMY_ANALCREAMPIE: ['cum_anal', 'analCreampie'],
        ENEMY_LINE_ENEMY_BUKKAKE_FACE: ['cum_body', 'bukkake'], ENEMY_LINE_ENEMY_BUKKAKE_BOOBS: ['cum_body', 'bukkake'],
        ENEMY_LINE_ENEMY_BUKKAKE_ARMS: ['cum_body', 'bukkake'], ENEMY_LINE_ENEMY_BUKKAKE_BUTT: ['cum_body', 'bukkake'],
        ENEMY_LINE_ENEMY_BUKKAKE_LEGS: ['cum_body', 'bukkake'],
        ENEMY_LINE_ENEMY_CUM_INTO_MUG: ['cum_other'], ENEMY_LINE_ENEMY_CUM_ONTO_DESK: ['cum_other'],
        ENEMY_LINE_ENEMY_CUM_ONTO_FLOOR: ['cum_other'], ENEMY_LINE_ENEMY_CUM_INTO_CONDOM: ['cum_other'],

        KARRYN_LINE_SIGHT_RANDOM: ['k_sight'], KARRYN_LINE_SIGHT_BUKKAKE: ['k_sight'], KARRYN_LINE_SIGHT_MOUTH: ['k_sight'],
        KARRYN_LINE_SIGHT_BOOBS: ['k_sight'], KARRYN_LINE_SIGHT_NIPPLES: ['k_sight'], KARRYN_LINE_SIGHT_TITTYFUCK: ['k_sight'],
        KARRYN_LINE_SIGHT_PUSSY: ['k_sight'], KARRYN_LINE_SIGHT_BUTT: ['k_sight'],
        KARRYN_LINE_ENEMY_PETTING_BOOBS: ['k_petting'], KARRYN_LINE_ENEMY_PETTING_NIPPLES: ['k_petting'],
        KARRYN_LINE_ENEMY_PETTING_CLIT: ['k_petting'], KARRYN_LINE_ENEMY_PETTING_PUSSY: ['k_petting'],
        KARRYN_LINE_ENEMY_PETTING_BUTT: ['k_petting'], KARRYN_LINE_ENEMY_PETTING_ANAL: ['k_petting'],
        KARRYN_LINE_ENEMY_SUCK_FINGERS: ['k_petting'], KARRYN_LINE_ENEMY_HANDSHAKE: ['k_petting'],
        KARRYN_LINE_ENEMY_KISSING_LVLONE: ['k_kiss'], KARRYN_LINE_ENEMY_KISSING_LVLTWO: ['k_kiss'],
        KARRYN_LINE_KARRYN_KISSING_LVLONE: ['k_kiss'], KARRYN_LINE_KARRYN_KISSING_LVLTWO: ['k_kiss'],
        KARRYN_LINE_ENEMY_SPANKING_LVLONE: ['k_spank', 'spank'],
        KARRYN_LINE_KARRYN_COCK_STARE_LVLONE: ['k_cock', 'cockStare'],
        KARRYN_LINE_KARRYN_COCK_PETTING_LVLONE: ['k_cock', 'cockStare'],
        KARRYN_LINE_ENEMY_POSESKILL_PUSSYSEX: ['k_pussy'], KARRYN_LINE_ENEMY_START_REVERSE_COWGIRL: ['k_pussy'],
        KARRYN_LINE_ENEMY_START_KICKCOUNTER: ['k_pussy'], KARRYN_LINE_ENEMY_JOIN_PUSSY: ['k_pussy'],
        KARRYN_LINE_ENEMY_POSESKILL_ANAL: ['k_anal'], KARRYN_LINE_ENEMY_JOIN_ANAL: ['k_anal'],
        KARRYN_LINE_ENEMY_POSESKILL_BJ: ['k_bj'], KARRYN_LINE_ENEMY_START_BJ_KNEELING: ['k_bj'], KARRYN_LINE_ENEMY_JOIN_BJ: ['k_bj'],
        KARRYN_LINE_ENEMY_POSESKILL_HANDJOB: ['k_hj'], KARRYN_LINE_ENEMY_START_HJ_STANDING: ['k_hj'], KARRYN_LINE_ENEMY_JOIN_HJ: ['k_hj'],
        KARRYN_LINE_ENEMY_POSESKILL_PAIZURI: ['k_tf'], KARRYN_LINE_ENEMY_START_TF_LAYING: ['k_tf'], KARRYN_LINE_ENEMY_JOIN_PAIZURI: ['k_tf'],
        KARRYN_LINE_ENEMY_POSESKILL_CUNNILINGUS: ['k_cunni'], KARRYN_LINE_ENEMY_JOIN_CUNNI: ['k_cunni'],
        KARRYN_LINE_ENEMY_POSESKILL_RIMJOB: ['k_kinky'], KARRYN_LINE_ENEMY_START_RIMJOB: ['k_kinky'],
        KARRYN_LINE_ENEMY_POSESKILL_FOOTJOB: ['k_kinky'], KARRYN_LINE_ENEMY_START_FOOTJOB: ['k_kinky'],
        KARRYN_LINE_KARRYN_POSESKILL_ANAL: ['k_initiate'], KARRYN_LINE_KARRYN_POSESKILL_BJ: ['k_initiate'],
        KARRYN_LINE_KARRYN_POSESKILL_PUSSYSEX: ['k_initiate'], KARRYN_LINE_KARRYN_POSESKILL_HANDJOB: ['k_initiate'],
        KARRYN_LINE_KARRYN_POSESKILL_PAIZURI: ['k_initiate'], KARRYN_LINE_KARRYN_POSESKILL_RIMJOB: ['k_initiate'],
        KARRYN_LINE_KARRYN_POSESKILL_FOOTJOB: ['k_initiate'],
        KARRYN_LINE_KARRYN_START_HJ_STANDING: ['k_initiate'], KARRYN_LINE_KARRYN_START_BJ_KNEELING: ['k_initiate'],
        KARRYN_LINE_KARRYN_START_RIMJOB: ['k_initiate'], KARRYN_LINE_KARRYN_START_TF_LAYING: ['k_initiate'],
        KARRYN_LINE_KARRYN_START_FOOTJOB: ['k_initiate'], KARRYN_LINE_KARRYN_START_REVERSE_COWGIRL: ['k_initiate'],
        KARRYN_LINE_KARRYN_START_KARRYN_COWGIRL: ['k_initiate'],
        KARRYN_LINE_POSEINVITE_HJ: ['k_initiate'], KARRYN_LINE_POSEINVITE_BJ: ['k_initiate'],
        KARRYN_LINE_POSEINVITE_ANAL: ['k_initiate'], KARRYN_LINE_POSEINVITE_PAIZURI: ['k_initiate'],
        KARRYN_LINE_POSEINVITE_PUSSY: ['k_initiate'],
        KARRYN_LINE_ENEMY_SWALLOW: ['k_swallow', 'swallow'],
        KARRYN_LINE_ENEMY_PUSSYCREAMPIE: ['k_cum_pussy', 'pussyCreampie'],
        KARRYN_LINE_ENEMY_ANALCREAMPIE: ['k_cum_anal', 'analCreampie'],
        KARRYN_LINE_ENEMY_BUKKAKE_FACE: ['k_cum_body', 'bukkake'], KARRYN_LINE_ENEMY_BUKKAKE_BOOBS: ['k_cum_body', 'bukkake'],
        KARRYN_LINE_ENEMY_BUKKAKE_ARMS: ['k_cum_body', 'bukkake'], KARRYN_LINE_ENEMY_BUKKAKE_BUTT: ['k_cum_body', 'bukkake'],
        KARRYN_LINE_ENEMY_BUKKAKE_LEGS: ['k_cum_body', 'bukkake'],
        KARRYN_LINE_KARRYN_TAUNT: ['k_taunt'], KARRYN_LINE_KARRYN_FLAUNT: ['k_taunt']
    };

    var SCORE = {
        reaction: 'getReactionScore', swallow: 'getSwallowReactionScore', pussyCreampie: 'getPussyCreampieReactionScore',
        analCreampie: 'getAnalCreampieReactionScore', bukkake: 'getBukkakeReactionScore',
        spank: 'getButtSpankingReactionScore', cockStare: 'getCockStareReactionScore'
    };

    function level(scoreKey) {
        var actor = $gameActors.actor(ACTOR_KARRYN_ID);
        var fn = actor[SCORE[scoreKey || 'reaction']] || actor.getReactionScore;
        var s = fn.call(actor) || 0;
        if (s >= VAR_DEF_RS_LV3_REQ) return 3;
        if (s >= VAR_DEF_RS_LV2_REQ) return 2;
        if (s >= VAR_DEF_RS_LV1_REQ) return 1;
        return 0;
    }

    function buildMap() {
        LINES.map = {};
        Object.keys(MAP).forEach(function (name) {
            var id;
            try { id = (0, eval)(name); } catch (e) { return; }
            if (typeof id === 'number') LINES.map[id] = MAP[name];
        });
    }

    function loadFiles() {
        var dir = path.join(WET.MOD_DIR, 'loc');
        if (!fs.existsSync(dir)) return;
        fs.readdirSync(dir).filter(function (f) { return /^futa_lines_.*\.json$/i.test(f); }).forEach(function (f) {
            try {
                var json = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
                Object.keys(json).forEach(function (g) { if (g.charAt(0) !== '_') LINES.data[g] = json[g]; });
            } catch (e) { console.error('[W.E.T] futa lines ' + f, e); }
        });
    }

    function wrap(rows, karryn) {
        var prefix = karryn ? '\\fb\\C[5]' : '\\C[25]';
        return rows.map(function (r, i) {
            return prefix + (i === 0 ? '"' : '') + r + (i === rows.length - 1 ? '"' : '');
        });
    }

    LINES.ids = {};
    function register() {
        loadFiles();
        Object.keys(LINES.data).forEach(function (g) {
            var karryn = g.indexOf('k_') === 0;
            LINES.ids[g] = {};
            Object.keys(LINES.data[g]).forEach(function (lv) {
                LINES.ids[g][lv] = LINES.data[g][lv].map(function (rows, i) {
                    var id = 'wetfuta_' + g + '_exp' + lv + '_' + (i + 1);
                    var text = wrap(rows, karryn);
                    if (window.$remLines) $remLines[id] = { en: text, jp: text };
                    if (window.$remLinesSP) $remLinesSP[id] = { en: text };
                    if (window.$remLinesRU) $remLinesRU[id] = { text: text };
                    if (window.$remLinesKR) $remLinesKR[id] = { kr: text };
                    if (window.$remLinesCH) $remLinesCH[id] = { tch: text, sch: text };
                    return id;
                });
            });
        });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (object && (object === window.$remLines || object === window.$remLinesSP || object === window.$remLinesRU ||
                       object === window.$remLinesKR || object === window.$remLinesCH)) register();
    };

    LINES.pick = function (lineType) {
        if (!LINES.map) buildMap();
        var m = LINES.map[lineType];
        if (!m || !LINES.ids[m[0]]) return null;
        var karryn = m[0].indexOf('k_') === 0;
        var lv = level(m[1]);
        var list = null;
        for (var l = lv; l >= 0 && !list; l--) list = LINES.ids[m[0]][l] && LINES.ids[m[0]][l].length ? LINES.ids[m[0]][l] : null;
        if (!list) return null;
        if (!karryn && !m[2] && Math.randomInt(100) > $gameTemp.getMaleBattleDialogueChance()) return false;
        var choices = list.length > 1 ? list.filter(function (id) { return id !== BattleManager._lastRemLineId; }) : list;
        var id = choices[Math.randomInt(choices.length)];
        return [id, !karryn, false];
    };

    var _remInit = Rem_Lines.prototype.initialize;
    Rem_Lines.prototype.initialize = function (lineType, enemy) {
        _remInit.apply(this, arguments);
        this._wetFutaEnemy = enemy && enemy.isWetFuta && enemy.isWetFuta() ? enemy : null;
    };

    var _getLineArray = Rem_Lines.prototype.getLineArray;
    Rem_Lines.prototype.getLineArray = function () {
        if (this._wetFutaEnemy && !this._enemyJustTookPussyVirginity && !this._enemyJustTookAnalVirginity) {
            var r = LINES.pick(this._lineType);
            if (r !== null) return r;
        }
        return _getLineArray.apply(this, arguments);
    };

    var _actionRemLines = BattleManager.actionRemLines;
    BattleManager.actionRemLines = function () {
        var before = this._lastRemLineId;
        var result = _actionRemLines.apply(this, arguments);
        var id = this._lastRemLineId;
        if (id !== before && typeof id === 'string' && id.indexOf('wetfuta_k_') === 0 && Karryn.moanMasterManager) {
            try { Karryn.moanMasterManager(); } catch (e) { console.error('[W.E.T] futa moan', e); }
        }
        return result;
    };

    var FEMININE = { he: 'she', him: 'her', his: 'her', himself: 'herself' };

    function isFuta(battler) {
        return !!(battler && battler.isEnemy && battler.isEnemy() && WET.FUTA.isFutaId(battler.enemyId()));
    }

    function keepCase(source, word) {
        if (source.length > 1 && source === source.toUpperCase()) return word.toUpperCase();
        if (source[0] === source[0].toUpperCase()) return word[0].toUpperCase() + word.slice(1);
        return word;
    }

    LINES.feminize = function (text) {
        if (typeof text !== 'string') return text;
        return text.replace(/\b(himself|his|him|he)\b/gi, function (match, word, offset, whole) {
            var lower = word.toLowerCase();
            var ending = /^\s*([.!?;:,)\]]|$)/.test(whole.slice(offset + match.length));
            var out = lower === 'his' && ending ? 'hers' : FEMININE[lower];
            return keepCase(word, out);
        });
    };

    var _displayAction = Window_BattleLog.prototype.displayAction;
    Window_BattleLog.prototype.displayAction = function (subject, item, target) {
        if (!isFuta(subject) && !isFuta(target)) return _displayAction.apply(this, arguments);
        var own = this.hasOwnProperty('push'), push = this.push;
        this.push = function () {
            var args = Array.prototype.slice.call(arguments);
            for (var i = 1; i < args.length; i++) args[i] = LINES.feminize(args[i]);
            return push.apply(this, args);
        };
        try { return _displayAction.apply(this, arguments); }
        finally { if (own) this.push = push; else delete this.push; }
    };
})();
