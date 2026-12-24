// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var CFG = WET.CFG, Stable = WET.Stable, BP = WET.BarnPose;

    var SC = WET.BarnScene = {
        STYPE: 40,
        STYPE_NAME: 'Barn',
        TROOP: 405,
        CREATURE_SKILL: 5240,
        AUTO_SKILLS: { 5236: 3, 5241: 5, 5242: 10, 5237: 999 },
        AUTO_DELAY: 12,
        ROUND_ROWS: 6,
        PINK: '\\WC[#ffd6ec,#ff4fa8,#ff9dd0]',
        SKILL_ICONS: { stance3: 67, stance5: 68, stance10: 69, stanceAll: 11, tease: 298, stroke: 289, fondle: 298, wash: 321, touch: 295, lick: 288, suck: 294, deepthroat: 294,
                       ride: 295, grind: 295, squeeze: 296, beg: 256, endure: 329, offer_pussy: 295, offer_anal: 296, invite: 256,
                       lick_tip: 288, rub_chest: 296, arch: 295, look_back: 256, spread: 295, clench: 296 },
        OFFER_CHANCE: 0.5,
        DESC_WIDTH: 62,
        PLURAL: /\b(all of you|you all|boys|everyone|everybody|both of you|you two|two beast|the others|line up|another one|them all|each of you|one at a time|you guys|all calmed|you were all|front and back)\b/i,
        TEMPLATE_SKILL: 1850,
        MAX: { 1: 1, 2: 2, 3: 3 },
        SLOTS: { 1: ['hand'], 2: ['back', 'mouth'], 3: ['pussy', 'anal', 'pussy'] },
        BOND_BONUS: { 1: 0, 2: 1, 3: 2 },
        POSE_NAME: { 1: 'Gentle Hands', 2: 'On All Fours', 3: 'Up on the Hay' },
        NAKED_LEVEL: 2, NAKED_BOND: 8,
        SCENE_SLUT: { 1: 0, 2: 50, 3: 100 },
        SCENE3_BOND: 7, SCENE3_HEAT: 3,
        DEEP_AT: 0.85,
        DEEP_HOLD_MS: 2500,
        PACE: 0.55, KARRYN_PACE: 0.75,
        CUT_TYPE: { dogman: 'WEREWOLF', pigman: 'ORC', horseman: 'YETI' },
        SPECIES: {
            dogman: { speed: 1.15, karryn: 1.0, cock: 'knot' },
            pigman: { speed: 0.85, karryn: 0.9, cock: 'corkscrew cock' },
            horseman: { speed: 0.95, karryn: 1.3, cock: 'huge shaft' }
        },
        EJAC_SE: '+Bukkake1',
        SEX_SE: { insertPussy: 'X_Insert02', insertAnal: 'X_Insert01', thrust: '+Sex01', deep: '+Sex02_Close' },
        active: false, pending: null, data: null
    };

    SC.SKILLS = [
        { id: 5236, key: 'stance3', pose: [1, 2, 3], lv: 0, name: 'Pleasure Stance (3 turns)', desc: 'Keep doing your last skill for 3 turns.', stance: true },
        { id: 5241, key: 'stance5', pose: [1, 2, 3], lv: 0, name: 'Pleasure Stance (5 turns)', desc: 'Keep doing your last skill for 5 turns.', stance: true },
        { id: 5242, key: 'stance10', pose: [1, 2, 3], lv: 0, name: 'Pleasure Stance (10 turns)', desc: 'Keep doing your last skill for 10 turns.', stance: true },
        { id: 5237, key: 'stanceAll', pose: [1, 2, 3], lv: 0, name: 'Pleasure Stance (Scene)', desc: 'Keep doing your last skill until the scene ends.', stance: true },
        { id: 5220, key: 'tease', pose: [1], lv: 0, name: 'Tease', desc: 'Play with its cock. Mild pleasure for the creature.' },
        { id: 5221, key: 'stroke', pose: [1], lv: 1, name: 'Stroke', desc: 'Jerk it off with your hand. Strong pleasure for the creature.' },
        { id: 5230, key: 'fondle', pose: [1], lv: 1, name: 'Fondle Balls', desc: 'Massage its balls. It will cum harder and more.' },
        { id: 5238, key: 'lick_tip', pose: [1], lv: 1, name: 'Lick the Tip', desc: 'Lick the tip while you stroke it. Even stronger when it is about to cum.' },
        { id: 5239, key: 'rub_chest', pose: [1], lv: 1, name: 'Rub on Your Chest', desc: 'Rub it between your breasts. Good pleasure for both of you.' },
        { id: 5222, key: 'wash', pose: [1], lv: 0, name: 'Wash', desc: 'Calm it down with a bath instead. No sex: it settles without cumming.' },
        { id: 5223, key: 'touch', pose: [1], lv: 2, name: 'Touch Yourself', desc: 'Play with your own pussy while you work. Pleasure for both of you.' },
        { id: 5224, key: 'lick', pose: [2], lv: 0, name: 'Lick', desc: 'Lick the cock in front of you.' },
        { id: 5225, key: 'suck', pose: [2], lv: 1, name: 'Suck', desc: 'Take the cock in front of you into your mouth.' },
        { id: 5231, key: 'deepthroat', pose: [2], lv: 2, name: 'Deepthroat', desc: 'Swallow the whole cock you are sucking. Huge pleasure for it.' },
        { id: 5226, key: 'ride', pose: [2], lv: 0, name: 'Move Your Hips', desc: 'Push back against the creature behind you.' },
        { id: 5243, key: 'arch', pose: [2], lv: 1, name: 'Arch Your Back', desc: 'Arch your back so the creature behind you goes deeper. It reaches its limit much sooner.' },
        { id: 5244, key: 'look_back', pose: [2], lv: 0, name: 'Look Back', desc: 'Look back and tease them. Every creature gets more excited, even the one waiting.' },
        { id: 5233, key: 'offer_pussy', pose: [2], lv: 0, name: 'Offer Pussy', desc: 'Present your pussy to the creature behind you. It may take it... or not (50%).' },
        { id: 5234, key: 'offer_anal', pose: [2], lv: 0, name: 'Offer Ass', desc: 'Present your ass to the creature behind you. It may take it... or not (50%).' },
        { id: 5235, key: 'invite', pose: [2], lv: 0, name: 'Invite', desc: 'Call over the creature that is waiting. It picks what it wants: your mouth, pussy or ass.' },
        { id: 5232, key: 'grind', pose: [3], lv: 0, name: 'Grind', desc: 'Roll your hips on the cock inside you.' },
        { id: 5227, key: 'squeeze', pose: [2, 3], lv: 1, name: 'Squeeze', desc: 'Tighten around the cock inside you. Strong pleasure for it.' },
        { id: 5245, key: 'spread', pose: [3], lv: 0, name: 'Spread Your Legs', desc: 'Spread your legs for the next creature. A waiting creature comes in right away if there is room.' },
        { id: 5246, key: 'clench', pose: [3], lv: 1, name: 'Clench', desc: 'Clench hard around every cock inside you. They cum much sooner, but it hits you too.' },
        { id: 5228, key: 'beg', pose: [3], lv: 0, name: 'Beg', desc: 'Moan and beg. Every creature gets more excited, even the ones waiting.' },
        { id: 5229, key: 'endure', pose: [1, 2, 3], lv: 0, name: 'Endure', desc: 'Catch your breath. Lowers your own pleasure.' }
    ];
    SC.skillById = {};
    SC.SKILLS.forEach(function (s) { SC.skillById[s.id] = s; });

    var BULLET = '\\C[1]➤\\C[0] ';
    SC.formatDesc = function (d) {
        var lines = [], cur = '';
        String(d.desc).split(' ').forEach(function (w) {
            if (cur && (cur + ' ' + w).length > SC.DESC_WIDTH) { lines.push(cur); cur = w; }
            else cur = cur ? cur + ' ' + w : w;
        });
        if (cur) lines.push(cur);
        if (d.stance) lines = [d.desc, BULLET + 'Pleasure Stance can be cancelled with the Cancel key.'];
        return '\\}\\}' + BULLET + lines.slice(0, 2).join('\n');
    };
    function skillNote(name, desc, formula) {
        return ['<REM NAME ALL>', name, '</REM NAME ALL>', '<REM DESC ALL>', desc, '</REM DESC ALL>',
                '<After Eval>', formula, '</After Eval>',
                '<target action>', 'action effect', '</target action>'].join('\n');
    }
    function makeSkill(template, id, name, desc, formula, scope, icon) {
        var s = JSON.parse(JSON.stringify(template));
        s.id = id; s.name = name; s.description = desc; s.iconIndex = icon || 0;
        s.stypeId = SC.STYPE; s.scope = scope; s.effects = []; s.animationId = 0;
        s.mpCost = 0; s.tpCost = 0; s.message1 = ''; s.message2 = '';
        s.damage = { type: 0, elementId: 0, formula: '0', variance: 0, critical: false };
        s.note = skillNote(icon ? SC.PINK + name : name, desc, formula);
        DataManager.extractMetadata(s);
        return s;
    }
    function injectSkills() {
        var t = $dataSkills[SC.TEMPLATE_SKILL];
        if (!t) return;
        var last = 5246;
        for (var i = $dataSkills.length; i <= last; i++) {
            var b = JSON.parse(JSON.stringify(t));
            b.id = i; b.name = ''; b.note = ''; b.description = ''; b.stypeId = 0; b.effects = [];
            $dataSkills[i] = b;
        }
        SC.SKILLS.forEach(function (d) {
            $dataSkills[d.id] = makeSkill(t, d.id, d.name, SC.formatDesc(d), "WET.BarnScene.karrynAct(user, '" + d.key + "');", 11, SC.SKILL_ICONS[d.key]);
        });
        $dataSkills[SC.CREATURE_SKILL] = makeSkill(t, SC.CREATURE_SKILL, 'Rut', '', 'WET.BarnScene.creatureAct(user);', 1);
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSkills')) injectSkills();
        if (WET.isData(object, '$dataSystem')) {
            var types = $dataSystem.skillTypes;
            for (var i = 0; i < SC.STYPE; i++) if (types[i] == null) types[i] = '';
            types[SC.STYPE] = SC.STYPE_NAME;
        }
    };

    function PAS() { return WET.BarnPassives || null; }
    function pasMult(fn, a, b) { var p = PAS(); return p && p[fn] ? p[fn](a, b) : 1; }
    function pasHas(key) { var p = PAS(); return !!(p && p.has && p.has(key)); }

    SC.lines = null;
    SC.loadLines = function () {
        if (SC.lines) return SC.lines;
        try { SC.lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'barn_lines.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] barn lines', e); SC.lines = {}; }
        try {
            var extra = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'barn_lines_nature.json'), 'utf8'));
            Object.keys(extra).forEach(function (k) { if (k !== '_info') SC.lines[k] = extra[k]; });
        } catch (e) { console.error('[W.E.T] barn nature lines', e); }
        return SC.lines;
    };
    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    SC.level = function () {
        var s = karryn().getReactionScore() || 0;
        var lv = s >= VAR_DEF_RS_LV3_REQ ? 3 : s >= VAR_DEF_RS_LV2_REQ ? 2 : s >= VAR_DEF_RS_LV1_REQ ? 1 : 0;
        var p = PAS();
        return Math.min(3, lv + (SC.active && p && p.levelBonus ? p.levelBonus() : 0));
    };
    SC.skillLevel = function () {
        var a = karryn(), bonus = a.isHorny ? 2 : a.pleasure >= a.arousalPoint() ? 1 : 0;
        return Math.min(3, SC.level() + bonus);
    };
    SC.vulgar = function () {
        var a = karryn();
        if (a.slutLvl >= SLUT_LVL_THRESHOLD_STAGE_3) return true;
        if (a.hasEdict && (a.hasEdict(EDICT_DIFFERENT_MINDSET_EFFECTS) || a.hasEdict(EDICT_DIFFERENT_MINDSET_SCENARIO))) return true;
        return pasHas('QUEEN');
    };
    function byLevel(group) {
        if (!group) return [];
        for (var l = SC.level(); l >= 0; l--) if (group[l] && group[l].length) return group[l];
        return [];
    }
    function flat(group) {
        if (!group) return [];
        if (Array.isArray(group)) return group;
        var out = [];
        Object.keys(group).forEach(function (k) { out = out.concat(group[k]); });
        return out;
    }
    function fill(r, slot) {
        var name = slot ? (WET.creatureName(slot.token) || slot.enemy.name()) : 'the creature';
        var sp = slot ? slot.species : 'dogman';
        return r.replace(/\{name\}'s/g, /s$/i.test(name) ? name + "'" : name + "'s").replace(/\{name\}/g, name)
            .replace(/\{type\}/g, slot ? WET.SPECIES_NAME[sp].toLowerCase() : 'creature')
            .replace(/\{cock\}/g, SC.SPECIES[sp].cock)
            .replace(/\{ml\}/g, slot && slot.ml ? String(slot.ml) : 'so much');
    }
    SC.single = function () { return !!(SC.data && SC.data.order && SC.data.order.length < 2); };
    function notPlural(rows) { return !SC.PLURAL.test([].concat(rows).join(' ')); }
    SC.VAGINAL = /\b(womb|cunt|pussy|pussies|vagina|knock(ed|s)? (me |her )?up|pregnan\w*|ovar\w*)\b/i;
    function holeOf(slot) { return slot && slot.key !== 'hand' && slot.key !== 'mouth' ? slot.hole : null; }
    function anyLevel(group) { return Array.isArray(group) ? group : byLevel(group); }
    function forHole(pool, L, key, slot) {
        if (holeOf(slot) !== 'anal') return pool;
        var own = anyLevel(L[key + '@anal']).concat(slot.species ? anyLevel(L[key + '@anal@' + slot.species]) : []);
        if (own.length && Math.random() < 0.6) return own;
        var clean = pool.filter(function (rows) { return !SC.VAGINAL.test([].concat(rows).join(' ')); });
        return clean.length ? clean : own;
    }
    SC.log = function (text) { if (BattleManager._logWindow) BattleManager._logWindow.displayRemLine(text); };
    SC.flaunt = function () {
        try { if (typeof CUTIN_KARRYN_FLAUNT_ONE_ID !== 'undefined') karryn().setTachieCutIn(CUTIN_KARRYN_FLAUNT_ONE_ID); }
        catch (e) { console.error('[W.E.T] barn flaunt', e); }
    };

    SC.say = function (key, slot) {
        var L = SC.loadLines();
        if (!BattleManager._logWindow) return;
        var sp = slot ? slot.species : null, pool;
        var defeat = SC.data && SC.data.defeat;
        var slut = SC.vulgar() ? (defeat && L[key + '@defeat@slut'] ? flat(L[key + '@defeat@slut'])
            : flat(L[key + '@slut']).concat(sp ? flat(L[key + '@slut@' + sp]) : [])) : [];
        var N = WET.Nature, nature = N ? (N.isProud() ? '@proud' : (N.isNympho() || N.isBroken()) ? '@nympho' : '') : '';
        var natured = nature ? byLevel(L[key + nature]) : [];
        if (natured.length && Math.random() < 0.75) pool = natured;
        else if (slut.length && Math.random() < 0.7) pool = slut;
        else if (defeat && L[key + '@defeat']) pool = byLevel(L[key + '@defeat']);
        else {
            var own = sp ? byLevel(L[key + '@' + sp]) : [];
            pool = byLevel(L[key]).concat(own, own);
        }
        if (SC.single()) {
            pool = pool.filter(notPlural);
            if (!pool.length) pool = byLevel(L[key]).filter(notPlural);
        }
        pool = forHole(pool, L, key, slot);
        if (!pool.length) return;
        var rows = pool[Math.randomInt(pool.length)];
        rows.forEach(function (r, i) {
            BattleManager._logWindow.displayRemLine('\\fb\\C[5]' + (i === 0 ? '"' : '') + fill(r, slot) + (i === rows.length - 1 ? '"' : ''));
        });
    };
    SC.narrate = function (key, slot) {
        var L = SC.loadLines();
        if (!BattleManager._logWindow) return;
        var pool = (slot ? flat(L['n_' + key + '@' + slot.species]) : []).concat(flat(L['n_' + key]));
        if (SC.single()) pool = pool.filter(notPlural);
        pool = forHole(pool, L, 'n_' + key, slot);
        if (!pool.length) return;
        var rows = pool[Math.randomInt(pool.length)];
        rows.forEach(function (r) { BattleManager._logWindow.displayRemLine(fill(r, slot)); });
    };

    SC.voiceFiles = {};
    SC.voiceName = function (prefix, folder, minLevel) {
        var lang = ConfigManager.remVoiceLanguage === RemLanguageEN ? '_en.' : '_jp.';
        if (!SC.voiceFiles[folder]) {
            try { SC.voiceFiles[folder] = fs.readdirSync(path.join(path.dirname(process.mainModule.filename), 'audio', folder)); }
            catch (e) { SC.voiceFiles[folder] = []; }
        }
        for (var lv = Math.max(SC.level(), minLevel || 0); lv >= 0; lv--) {
            var head = prefix + '_exp' + lv + '_';
            var list = SC.voiceFiles[folder].filter(function (f) { return f.indexOf(head) === 0 && f.indexOf(lang) > 0; });
            if (list.length) { var f = list[Math.randomInt(list.length)]; return f.slice(0, f.lastIndexOf('.')); }
        }
        return null;
    };
    SC.voice = function (prefix) {
        var name = SC.voiceName(prefix, 'voice');
        if (name) AudioManager.playVoice({ name: name, pan: 0, pitch: 100, volume: 100 });
    };
    SC.moan = function () {
        if (!SC.data) return;
        var st = karryn()._wetBarn, mouth = SC.data.slots.mouth;
        var kind = mouth && !mouth.done && mouth.phase !== 'tease' ? 'fera'
            : live().some(function (s) { return s.key !== 'hand' && s.key !== 'mouth' && s.phase !== 'tease'; }) ? 'sex'
            : (SC.level() >= 1 || (st && st.right === 'pussy')) ? 'whisper' : null;
        if (!kind) { AudioManager.stopMoan(); return; }
        if (AudioManager.isMoanPlaying() && AudioManager._remCurrentMoan && AudioManager._remCurrentMoan.name.indexOf(kind) >= 0) return;
        var name = SC.voiceName('moan_' + kind, 'moan', 1);
        if (name) AudioManager.playMoan({ name: name, pan: 0, pitch: 100, volume: kind === 'whisper' ? 66 : 100 });
    };
    function cry(slot, volume) { if (WET.playCreatureCry) WET.playCreatureCry(slot.species, volume); }

    SC.meetsCalm = function (t) { return t && !t.loose && Stable.meetsCalmThreshold(t.species); };
    SC.poseMissing = function (n, token) {
        var need = SC.SCENE_SLUT[n] || 0, bondNeed = Math.max(1, SC.SCENE3_BOND - (pasHas('BRIDE') ? 3 : 0)), miss = [];
        if (need && Karryn.slutLvl < need) miss.push('Slut Level ' + need);
        if (n === 3 && (token.bond || 0) < bondNeed) miss.push('Bond ' + bondNeed);
        if (n === 3 && (token.heat || 0) < SC.SCENE3_HEAT) miss.push('Heat ' + SC.SCENE3_HEAT);
        return miss.join(' + ');
    };
    SC.poseUnlocked = function (n, token) { return !SC.poseMissing(n, token); };
    SC.companions = function () {
        var p = SC.pending, used = [p.stall].concat(p.companions);
        var out = [];
        for (var i = 1; i <= CFG.STALLS; i++) {
            var s = Stable.stall(i);
            if (!s || !s.open || !s.token || used.indexOf(i) >= 0 || !SC.meetsCalm(s.token) || s.today.calmed) continue;
            if (Stable.action('calm').check(s)) continue;
            out.push(i);
        }
        return out;
    };

    function msg(text) {
        return [{ code: 355, indent: 0, parameters: ['WET.noticeSpeaker && WET.noticeSpeaker();'] }, { code: 101, indent: 0, parameters: ['', 0, 0, 2] }, { code: 401, indent: 0, parameters: [text] }];
    }
    function choices(prompt, options, step) {
        var list = msg(prompt);
        var labels = options.map(function (o) { return o[0]; });
        var cancel = -1;
        options.forEach(function (o, i) { if (o[1] === null) cancel = i; });
        list.push({ code: 102, indent: 0, parameters: [labels, cancel, 0, 2, 0] });
        options.forEach(function (o, i) {
            list.push({ code: 402, indent: 0, parameters: [i, o[0]] });
            list.push({ code: 355, indent: 1, parameters: ['WET.BarnScene.choose(' + JSON.stringify(step) + ', ' + JSON.stringify(o[1]) + ', this);'] });
            list.push({ code: 0, indent: 1, parameters: [] });
        });
        if (cancel >= 0) {
            list.push({ code: 403, indent: 0, parameters: [6, null] });
            list.push({ code: 355, indent: 1, parameters: ['WET.BarnScene.choose(' + JSON.stringify(step) + ', null, this);'] });
            list.push({ code: 0, indent: 1, parameters: [] });
        }
        list.push({ code: 404, indent: 0, parameters: [] });
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    }

    SC.nakedAllowed = function (token) {
        return SC.level() >= SC.NAKED_LEVEL || (token.bond || 0) >= SC.NAKED_BOND || pasHas('HAYLOFT');
    };
    SC.nextList = function () {
        var p = SC.pending, token = Stable.stall(p.stall).token;
        if (p.pose == null) {
            var opts = [];
            [1, 2, 3].forEach(function (n) {
                if (SC.poseUnlocked(n, token)) opts.push([SC.POSE_NAME[n], n]);
                else opts.push(['\\C[10]' + SC.POSE_NAME[n] + ' (' + SC.poseMissing(n, token) + ')\\C[0]', 'locked']);
            });
            opts.push(['Never mind', null]);
            return choices('How should Karryn calm ' + (WET.creatureName(token) || 'the creature') + '?', opts, 'pose');
        }
        if (p.outfit == null) {
            var o = BP.OUTFITS[p.pose].filter(function (k) {
                return k !== 'defeat' && (k !== 'naked' || SC.nakedAllowed(token));
            }).map(function (k) { return [BP.OUTFIT_NAME[k], k]; });
            o.push(['Never mind', null]);
            return choices('What should Karryn wear?', o, 'outfit');
        }
        if (!p.companionsDone && p.companions.length < SC.MAX[p.pose] - 1) {
            var list = SC.companions().slice(0, 5).map(function (i) {
                var t = Stable.stall(i).token;
                return [(WET.creatureName(t) || WET.SPECIES_NAME[t.species]) + ' (stall ' + i + ')', i];
            });
            if (list.length) {
                list.push([p.companions.length ? 'That\'s enough' : 'Just this one', 0]);
                return choices('Bring another creature along?', list, 'companion');
            }
        }
        return null;
    };

    SC.choose = function (step, value, interpreter) {
        var p = SC.pending;
        if (!p) return;
        if (value === null) { SC.pending = null; return; }
        if (step === 'pose' && value === 'locked') { SoundManager.playBuzzer(); interpreter.setupChild(SC.nextList(), interpreter._eventId); return; }
        if (step === 'pose') p.pose = value;
        else if (step === 'hole') p.hole = value;
        else if (step === 'outfit') p.outfit = value;
        else if (step === 'companion') { if (value) p.companions.push(value); else p.companionsDone = true; }
        var next = SC.nextList();
        interpreter.setupChild(next || SC.battleList(), interpreter._eventId);
    };

    var _fatigueFromEnemy = Game_Party.prototype.increaseFatigueGainFromEnemy;
    Game_Party.prototype.increaseFatigueGainFromEnemy = function (value, enemyLvl) {
        var id = $gameTroop._troopId;
        if (id === SC.TROOP) return;
        if (id >= 401 && id <= 404) enemyLvl = Math.min(enemyLvl, karryn().level);
        return _fatigueFromEnemy.call(this, value, enemyLvl);
    };

    SC.beginCalm = function (stallIndex) {
        SC.pending = { stall: stallIndex, pose: null, hole: null, outfit: null, companions: [], companionsDone: false };
        SC.queued = true;
    };

    SC.battleList = function () {
        var p = SC.pending, picks = [];
        [p.stall].concat(p.companions).forEach(function (i) {
            var t = Stable.stall(i).token;
            picks.push({ species: t.species, breed: t.breed || 0, name: WET.creatureName(t), token: t, stall: i });
        });
        p.picks = picks;
        WET.BARN_ENEMY.picks = picks;
        return WET.BARN_ENEMY.battleList(SC.TROOP);
    };

    var _setupStarting = Game_Map.prototype.setupStartingEvent;
    Game_Map.prototype.setupStartingEvent = function () {
        if (SC.queued && SC.pending && !this._interpreter.isRunning()) {
            SC.queued = false;
            this._interpreter.setup(SC.nextList(), 0);
            return true;
        }
        return _setupStarting.apply(this, arguments);
    };

    var calm = Stable.action('calm');
    if (calm) {
        calm.help = function () {
            return 'Calm it down in a scene (bolder scenes: Slut ' + SC.SCENE_SLUT[2] + ' / Slut ' + SC.SCENE_SLUT[3] + ' + Bond ' + SC.SCENE3_BOND + ' + Heat ' + SC.SCENE3_HEAT +
                '). Heat 0, Sated ' + CFG.SATED_DAYS + ', Bond +' + Stable.calmBond() + ', Training +' + Stable.calmTraining() + '.';
        };
        calm.run = function (s) {
            SC.beginCalm(Stable.data().stalls.indexOf(s));
            if (SceneManager._scene && SceneManager._scene.popScene) SceneManager._scene.popScene();
            return '';
        };
    }

    SC.looseStalls = function (first) {
        var out = first ? [first] : [];
        for (var i = 1; i <= CFG.STALLS; i++) {
            var s = Stable.stall(i);
            if (i !== first && s && s.token && s.token.loose) out.push(i);
        }
        return out;
    };
    SC.fitRound = function (stalls) {
        var rows = 0;
        return stalls.filter(function (i) {
            var height = WET.BARN_ENEMY.ROW_HEIGHT[Stable.stall(i).token.species] || 1;
            if (rows + height > SC.ROUND_ROWS) return false;
            rows += height;
            return true;
        });
    };
    SC.recaptureBattleList = function (first) {
        var stalls = SC.fitRound(SC.looseStalls(first));
        WET.BARN_ENEMY.picks = stalls.map(function (i) {
            var t = Stable.stall(i).token;
            return { species: t.species, breed: t.breed || 0, name: WET.creatureName(t), token: t, stall: i };
        });
        var arg = JSON.stringify(stalls);
        var list = WET.BARN_ENEMY.battleList(SC.TROOP), branch = null;
        for (var k = 0; k < list.length; k++) {
            var c = list[k];
            if (c.code >= 601 && c.code <= 603) branch = c.code;
            else if (c.code === 604) branch = null;
            if (c.code === 117 && branch === 603 && c.parameters[0] === 44) {
                list[k] = { code: 355, indent: c.indent, parameters: ['WET.BarnScene.defeat(this, ' + arg + ');'] };
            } else if (c.code === 117 && branch === 601 && c.parameters[0] === 42) {
                list.splice(k + 1, 0, { code: 355, indent: c.indent, parameters: ['WET.BarnScene.recaptured(' + arg + ');'] });
                k++;
            } else if (c.code === 117 && branch === 602 && c.parameters[0] === 43) {
                list.splice(k + 1, 0, { code: 355, indent: c.indent, parameters: ['WET.BarnScene.escaped(' + arg + ');'] });
                k++;
            }
        }
        list.splice(list.length - 1, 0, { code: 355, indent: 0, parameters: ['WET.BarnScene.nextRound(this);'] });
        return list;
    };
    function backInStall(stalls) {
        stalls.forEach(function (i) {
            var t = Stable.stall(i) && Stable.stall(i).token;
            if (t) t.loose = false;
        });
        if (WET.syncStallEvents) WET.syncStallEvents();
    }
    SC.recaptured = function (stalls) {
        backInStall(stalls);
        stalls.forEach(function (i) { var t = Stable.stall(i).token; t.heat = Math.max(0, CFG.MAX_STAT - 1); });
        WET.addNotice(WET.dawnTone('Karryn drags the beasts back into their stalls.', 'good'));
        SC.roundWon = true;
    };
    SC.nextRound = function (interpreter) {
        if (!SC.roundWon) return;
        SC.roundWon = false;
        var rest = SC.looseStalls(0);
        if (!rest.length) return;
        interpreter.setupChild(SC.recaptureBattleList(rest[0]), interpreter._eventId);
    };
    SC.defeat = function (interpreter, stalls) {
        var a = karryn();
        var naked = (a.isNaked && a.isNaked()) || a.hasEdict(EDICT_DIFFERENT_MINDSET_EFFECTS) || a.hasEdict(EDICT_DIFFERENT_MINDSET_SCENARIO);
        if (a.isDead()) a.revive();
        a.setHp(Math.max(a.hp, Math.round(a.mhp * 0.2)));
        a.setMp(Math.max(a.mp, Math.round(a.mmp * 0.2)));
        SC.pending = { stall: stalls[0], companions: stalls.slice(1, SC.SLOTS[3].length), companionsDone: true, pose: 3, hole: null,
                       outfit: naked ? 'naked' : 'defeat', defeat: true };
        interpreter.setupChild(SC.battleList(), interpreter._eventId);
    };
    SC.ESCAPE_GRACE_MS = 6000;
    SC.escapeUntil = {};
    SC.escaped = function (stalls) {
        stalls.forEach(function (i) { SC.escapeUntil[i] = Date.now() + SC.ESCAPE_GRACE_MS; });
    };
    var _recapture = WET.recaptureCreature;
    WET.recaptureCreature = function (interpreter, index) {
        var stall = Stable.stall(index);
        if (!stall || !stall.token || !stall.token.loose) return _recapture && _recapture.apply(this, arguments);
        if ((SC.escapeUntil[index] || 0) > Date.now()) return;
        interpreter.setupChild(SC.recaptureBattleList(index), interpreter._eventId);
    };

    var _startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _startBattle.apply(this, arguments);
        if (SC.pending && SC.pending.picks && $gameTroop._troopId === SC.TROOP) SC.activate();
    };

    SC.activate = function () {
        var p = SC.pending, a = karryn();
        var keys = SC.SLOTS[p.pose], enemies = $gameTroop.members();
        var state = BP.newState(p.pose, p.outfit);
        state.defeat = !!p.defeat;
        var data = SC.data = { pose: p.pose, outfit: p.outfit, defeat: !!p.defeat, slots: {}, order: [], picks: p.picks,
                               penetrated: [], turns: 0 };
        p.picks.forEach(function (pick, i) {
            var key = keys[i], enemy = enemies[i];
            if (!key || !enemy) return;
            if (enemy.setPleasure) enemy.setPleasure(0);
            var slot = { key: key, enemy: enemy, token: pick.token, stall: pick.stall, species: pick.species,
                         phase: 'tease', hole: key === 'back' ? (p.hole || null) : key === 'anal' ? 'anal' : 'pussy',
                         done: false, clean: 0, contact: false, waiting: i > 0, fondled: 0, ml: 0 };
            data.order.push(slot);
            if (!slot.waiting) { data.slots[key] = slot; state.slots[key] = slot; }
        });
        SC.pending = null;
        SC.active = true;
        SC.resetAuto();
        BP.enter(a, data.pose, state);
        SC.updateLook();
        var first = data.order[0];
        SC.narrate(data.defeat ? 'defeat' : 'start', first);
        if (PAS() && PAS().onSceneStart) PAS().onSceneStart(a);
        SC.say(data.defeat ? 'start_defeat' : 'start_' + data.pose, first);
        cry(first, 90);
    };

    function pct(battler) { return battler.pleasure / Math.max(1, battler.orgasmPoint()); }
    function gain(battler, ratio) {
        if (ratio <= 0) return;
        battler.gainPleasure(Math.max(1, Math.round(battler.orgasmPoint() * ratio * (0.85 + Math.random() * 0.3))));
    }
    function gainCreature(slot, ratio) {
        gain(slot.enemy, ratio * SC.PACE * SC.SPECIES[slot.species].speed * pasMult('creatureMult', slot.species));
    }
    function gainKarryn(slot, ratio) {
        var size = slot && slot.token ? 0.85 + 0.15 * (slot.token.cock || 0) : 1;
        var sp = slot ? SC.SPECIES[slot.species].karryn : 1;
        gain(karryn(), ratio * SC.KARRYN_PACE * size * sp * pasMult('karrynMult', slot && slot.species));
    }
    SC.WAIT_CAP = 0.4;
    function waitGain(slot, ratio) {
        var cap = (pasHas('PACK') ? 0.55 : SC.WAIT_CAP) * slot.enemy.orgasmPoint();
        if (slot.enemy.pleasure < cap) gainCreature(slot, ratio);
        if (slot.enemy.pleasure > cap) slot.enemy.setPleasure(Math.round(cap));
    }
    function live() { return SC.data.order.filter(function (s) { return !s.done && !s.waiting; }); }
    function nextWaiting() { return SC.data.order.filter(function (s) { return s.waiting; })[0] || null; }
    function inside(slot) { return slot && slot.key !== 'hand' && slot.key !== 'mouth' && slot.phase !== 'tease'; }

    function firstContact(slot, kind) {
        if (slot.contact) return;
        slot.contact = true;
        var a = karryn();
        try {
            a.addEnemySexualPartner(slot.enemy);
            if (kind === 'hj') a.addToActorHandjobRecord(true, slot.enemy, true);
            if (kind === 'bj') a.addToActorBlowjobRecord(true, slot.enemy, true);
            if (kind === 'pussy') a.addToActorPussyFuckedRecord(true, slot.enemy, true);
            if (kind === 'anal') a.addToActorAnalFuckedRecord(true, slot.enemy, true);
        } catch (e) { console.error('[W.E.T] barn record', e); }
    }
    function sexSe(name, volume) {
        if (name) AudioManager.playSe({ name: name, pan: 0, pitch: 90 + Math.randomInt(20), volume: volume || 80 });
    }
    function thrustSe(slot) { sexSe(slot.phase === 'deep' || slot.near ? SC.SEX_SE.deep : SC.SEX_SE.thrust, 80); }
    function penetrate(slot) {
        if (slot.phase !== 'tease') { if (inside(slot)) thrustSe(slot); return; }
        if (!slot.hole) slot.hole = Math.random() < 0.5 ? 'pussy' : 'anal';
        sexSe(slot.hole === 'anal' ? SC.SEX_SE.insertAnal : SC.SEX_SE.insertPussy, 100);
        slot.phase = 'in';
        firstContact(slot, slot.hole);
        if (SC.data.penetrated.indexOf(slot) < 0) SC.data.penetrated.push(slot);
        SC.narrate('mount', slot);
        SC.say(slot.hole === 'anal' ? 'mounted_anal' : 'mounted', slot);
        cry(slot, 90);
    }

    function freeSlot(x) { return !x || x.done || x.withdrawn; }
    SC.invite = function (w) {
        var sl = SC.data.slots, opts = [];
        if (freeSlot(sl.mouth)) opts.push('mouth');
        if (freeSlot(sl.back)) opts.push('pussy', 'anal');
        if (!opts.length) return false;
        var pick = opts[Math.randomInt(opts.length)];
        if (pick === 'mouth') { w.key = 'mouth'; w.hole = null; }
        else { w.key = 'back'; w.hole = pick; }
        w.phase = 'tease';
        SC.enterSlot(w);
        if (pick === 'mouth') { w.phase = 'in'; firstContact(w, 'bj'); gainCreature(w, 0.06); }
        else penetrate(w);
        return true;
    };
    SC.canInvite = function () {
        if (!SC.data || SC.data.pose !== 2 || !nextWaiting()) return false;
        return freeSlot(SC.data.slots.mouth) || freeSlot(SC.data.slots.back);
    };

    SC.enterSlot = function (slot) {
        var st = karryn()._wetBarn;
        slot.waiting = false;
        SC.data.slots[slot.key] = slot;
        st.slots[slot.key] = slot;
        cry(slot, 90);
        SC.narrate('enter', slot);
        SC.say('next', slot);
        SC.updateLook();
    };

    SC.karrynAct = function (user, key) {
        if (!SC.active) return 0;
        var d = SC.data, a = karryn(), st = a._wetBarn, s;
        if (st) st.licking = false;
        var hand = d.slots.hand, back = d.slots.back, mouth = d.slots.mouth;
        var cur = live().filter(inside)[0] || live()[0];
        function ok(x) { return x && !x.done && !x.waiting; }
        switch (key) {
            case 'tease':
                if (ok(hand)) { st.left = 'grab'; st.stroking = false; gainCreature(hand, 0.06); gainKarryn(hand, 0.02); s = hand; }
                break;
            case 'stroke':
                if (ok(hand)) { st.left = 'grab'; st.stroking = true; firstContact(hand, 'hj'); gainCreature(hand, 0.12); gainKarryn(hand, 0.03); s = hand; }
                break;
            case 'fondle':
                if (ok(hand)) {
                    if (st.left !== 'grab') { st.left = 'grab'; st.stroking = false; }
                    firstContact(hand, 'hj'); hand.fondled++; gainCreature(hand, 0.09); gainKarryn(hand, 0.02); s = hand;
                }
                break;
            case 'offer_pussy':
            case 'offer_anal':
                SC.flaunt();
                if (ok(back)) {
                    var want = key === 'offer_anal' ? 'anal' : 'pussy', who = WET.creatureName(back.token) || back.enemy.name();
                    s = back;
                    if (Math.random() < SC.OFFER_CHANCE) {
                        if (back.phase !== 'tease' && back.hole !== want) back.phase = 'tease';
                        back.hole = want;
                        if (back.phase === 'tease') penetrate(back); else { gainCreature(back, 0.1); thrustSe(back); }
                        gainKarryn(back, 0.05);
                        SC.log('\\C[27]' + who + ' takes what she offers!\\C[0]');
                    } else {
                        gainCreature(back, 0.05);
                        SC.log(who + ' wants something else...');
                    }
                }
                break;
            case 'invite':
                var w = nextWaiting();
                if (w && SC.invite(w)) s = w;
                break;
            case 'wash':
                if (ok(hand)) {
                    st.right = 'sponge'; hand.clean += 0.25; s = hand;
                    hand.enemy.gainPleasure(-Math.round(hand.enemy.orgasmPoint() * 0.03));
                    if (hand.clean >= 1) { SC.say('wash_done', hand); return SC.finishSlot(hand, 'washed'); }
                }
                break;
            case 'touch':
                st.right = 'pussy'; gainKarryn(null, 0.10); st.wet = Math.min(2, (st.wet || 0) + 1);
                if (ok(hand)) gainCreature(hand, 0.04);
                s = hand;
                break;
            case 'lick':
                if (ok(mouth)) { if (mouth.phase !== 'tease') mouth.phase = 'tease'; gainCreature(mouth, 0.06); gainKarryn(mouth, 0.01); s = mouth; }
                break;
            case 'suck':
                if (ok(mouth)) { mouth.phase = 'in'; firstContact(mouth, 'bj'); gainCreature(mouth, 0.12); gainKarryn(mouth, 0.03); s = mouth; }
                break;
            case 'deepthroat':
                if (ok(mouth)) { mouth.phase = 'in'; firstContact(mouth, 'bj'); gainCreature(mouth, 0.20); gainKarryn(mouth, 0.05); s = mouth; }
                break;
            case 'ride':
                if (ok(back)) { penetrate(back); gainCreature(back, 0.11); gainKarryn(back, 0.08); s = back; }
                break;
            case 'grind':
                if (cur) { penetrate(cur); gainCreature(cur, 0.11); gainKarryn(cur, 0.08); s = cur; }
                break;
            case 'lick_tip':
                if (ok(hand)) {
                    if (st.left !== 'grab') { st.left = 'grab'; st.stroking = false; }
                    firstContact(hand, 'hj');
                    gainCreature(hand, hand.phase === 'near' ? 0.2 : 0.12); gainKarryn(hand, 0.04); s = hand;
                    st.licking = true;
                }
                break;
            case 'rub_chest':
                if (ok(hand)) { firstContact(hand, 'hj'); gainCreature(hand, 0.11); gainKarryn(hand, 0.05); s = hand; }
                break;
            case 'arch':
                if (ok(back) && inside(back)) { gainCreature(back, 0.17); gainKarryn(back, 0.1); thrustSe(back); s = back; }
                break;
            case 'look_back':
                SC.flaunt();
                live().forEach(function (sl) { gainCreature(sl, 0.07); });
                d.order.forEach(function (sl) { if (sl.waiting) waitGain(sl, 0.05); });
                gainKarryn(cur, 0.02); s = cur;
                break;
            case 'spread':
                var nx = nextWaiting();
                if (nx && !(d.slots[nx.key] && !d.slots[nx.key].done && !d.slots[nx.key].withdrawn)) { SC.enterSlot(nx); s = nx; }
                else {
                    d.order.forEach(function (sl) { if (sl.waiting) waitGain(sl, 0.06); });
                    live().forEach(function (sl) { gainCreature(sl, 0.05); });
                    s = cur;
                }
                gainKarryn(cur, 0.03);
                break;
            case 'clench':
                live().filter(inside).forEach(function (sl) { gainCreature(sl, 0.2); thrustSe(sl); });
                gainKarryn(cur, 0.09); s = cur;
                break;
            case 'squeeze':
                live().filter(inside).forEach(function (sl) { gainCreature(sl, 0.15); });
                if (inside(cur)) thrustSe(cur);
                gainKarryn(cur, 0.04); s = cur;
                break;
            case 'beg':
                live().forEach(function (sl) { gainCreature(sl, 0.07); });
                d.order.forEach(function (sl) { if (sl.waiting) waitGain(sl, 0.03); });
                gainKarryn(cur, 0.03); s = cur;
                break;
            case 'endure':
                a.gainPleasure(-Math.round(a.orgasmPoint() * 0.15)); s = cur;
                break;
        }
        SC.say(key, s);
        SC.afterAct();
        return 0;
    };

    SC.creatureAct = function (enemy) {
        if (!SC.active) return 0;
        var slot = SC.slotOf(enemy);
        if (!slot || slot.done || slot.waiting) return 0;
        if (pct(enemy) >= 1 && slot.deepTurn !== undefined && slot.deepTurn < SC.data.turns) {
            SC.ejaculate(slot); SC.afterAct(); return 0;
        }
        switch (slot.key) {
            case 'hand':
                gainCreature(slot, 0.04); gainKarryn(slot, 0.015);
                SC.narrate(slot.phase === 'near' ? 'throb' : 'hand', slot);
                break;
            case 'mouth':
                gainCreature(slot, slot.phase === 'tease' ? 0.04 : 0.07); gainKarryn(slot, 0.02);
                SC.narrate(slot.phase === 'tease' ? 'face' : 'mouth', slot);
                break;
            default:
                if (slot.phase === 'tease') { penetrate(slot); gainCreature(slot, 0.05); gainKarryn(slot, 0.06); }
                else {
                    gainCreature(slot, 0.08); gainKarryn(slot, 0.08);
                    thrustSe(slot);
                    SC.narrate(slot.near ? 'pound' : 'thrust', slot);
                    if (Math.random() < 0.35) SC.say(slot.near ? 'deep' : 'ride', slot);
                }
        }
        if (PAS() && PAS().onCreatureAct) PAS().onCreatureAct(karryn(), slot);
        if (Math.random() < 0.4) cry(slot, 60);
        SC.afterAct();
        return 0;
    };

    SC.playEjaculationCut = function (actor, species, where) {
        var own = SC.OWN_CUTINS[species];
        if (own && where === 'mouth') return;
        var cut = { mouth: 'CUTIN_EJACULATE_MOUTH_', face: 'CUTIN_EJACULATE_BUKKAKE_REG_', body: 'CUTIN_EJACULATE_BUKKAKE_REG_',
                    pussy: 'CUTIN_EJACULATE_PUSSYCREAMPIE_REG_', anal: 'CUTIN_EJACULATE_ANALCREAMPIE_REG_' }[where] + SC.CUT_TYPE[species] + '_NORMAL_ID';
        var file = own && 'cutin_ej_' + SC.CUT_FILE[where] + '_' + own.file;
        if (own && WET.findOverride('img/pictures/' + file + '.png')) {
            if (own.from[where]) cut = own.from[where];
            SC.cutinFile = file;
        }
        if (cut === 'CUTIN_EJACULATE_ANALCREAMPIE_REG_YETI_NORMAL_ID') cut = 'CUTIN_EJACULATE_PUSSYCREAMPIE_REG_YETI_NORMAL_ID';
        try { actor.setTachieCutIn((0, eval)(cut)); } catch (e) { console.error('[W.E.T] barn cutin ' + cut, e); }
        SC.cutinFile = null;
    };

    SC.ejaculate = function (slot) {
        var a = karryn(), st = a._wetBarn, enemy = slot.enemy;
        var where = slot.key === 'mouth' ? (slot.phase === 'in' ? 'mouth' : 'face') : slot.key === 'hand' ? 'body'
            : slot.hole === 'anal' ? 'anal' : 'pussy';
        var insideHole = where === 'pussy' || where === 'anal';
        if (insideHole) { slot.phase = 'deep'; slot._cumSeq = true; SC.updateLook(); }
        SC.playEjaculationCut(a, slot.species, where);
        AudioManager.playSe({ name: SC.EJAC_SE, pan: 0, pitch: 100, volume: 90 });
        cry(slot, 100);
        var vol = (slot.token && slot.token.volume) || 30;
        slot.ml = Math.round(vol * (1 + 0.15 * Math.min(3, slot.fondled)) * pasMult('volumeMult'));
        try {
            if (where === 'mouth') a.addToActorSwallowRecord(true, enemy, true);
            else if (where === 'pussy') a.addToActorPussyCreampieRecord(true, enemy, true);
            else if (where === 'anal') a.addToActorAnalCreampieRecord(true, enemy, true);
            else a.addToActorBukkakeTotalRecord(true, enemy, true);
        } catch (e) { console.error('[W.E.T] barn cum record', e); }
        WET.recordCumML(a, where, slot.ml);
        slot.cutPending = true;
        slot._wetCumUntil = performance.now() / 1000 + ((WET.BARN_MOTION && WET.BARN_MOTION.depth && WET.BARN_MOTION.depth.cumHold) || 2.5);
        SC.afterCutIn(function () {
            slot.cutPending = false;
            if (slot.key === 'hand') { slot.phase = 'cum'; st.cum.body = true; }
            else if (slot.key === 'mouth') { slot.facial = true; st.cum.face = true; }
            else {
                setTimeout(function () {
                    slot.phase = 'in'; slot.creampie = true; slot._cumSeq = false;
                    if (st.pose === 2) st.cum.butt = true;
                    if (st.pose === 3) { if (slot.hole === 'anal') st.cum.anaru = true; else st.cum.crotch = true; }
                    if (slot.enemy && slot.enemy.hide) slot.enemy.hide();
                    if (SC.active) SC.updateLook();
                }, SC.DEEP_HOLD_MS);
                return;
            }
            if (slot.enemy && slot.enemy.hide) slot.enemy.hide();
        });
        SC.voice({ mouth: 'karryn_ejaculate_swallow', face: 'karryn_ejaculate_face', body: 'karryn_ejaculate_bukkake',
                   pussy: 'karryn_ejaculate_pussy', anal: 'karryn_ejaculate_anal' }[where]);
        SC.narrate(where === 'mouth' ? 'cum_mouth' : where === 'face' || where === 'body' ? 'cum_out' : 'cum_in', slot);
        SC.say(where === 'mouth' ? 'cum_mouth' : where === 'face' ? 'cum_face' : where === 'body' ? 'cum_hand' : 'cum_inside', slot);
        if (PAS() && PAS().onCum) PAS().onCum(a, slot, where);
        SC.recordBarn('cum', slot, where);
        SC.finishSlot(slot, 'cum');
    };

    SC.CUT_FILE = { mouth: 'm', face: 'bk', body: 'bk', pussy: 'ps', anal: 'an' };
    SC.OWN_CUTINS = {
        horseman: { file: 'wethorse', from: { anal: 'CUTIN_EJACULATE_ANALCREAMPIE_REG_WEREWOLF_NORMAL_ID' } },
        pigman: { file: 'wetpig', from: {} }
    };
    var _setupApng = SceneManager.setupApngLoaderIfNeed;
    SceneManager.setupApngLoaderIfNeed = function () {
        _setupApng.apply(this, arguments);
        var loader = this._apngLoaderPicture;
        Object.keys(SC.OWN_CUTINS).forEach(function (sp) {
            ['m', 'bk', 'ps', 'an'].forEach(function (where) {
                ['_anime', '_anime_cen'].forEach(function (suffix) {
                    var name = 'cutin_ej_' + where + '_' + SC.OWN_CUTINS[sp].file + suffix;
                    var file = WET.findOverride('img/pictures/' + name + '.png');
                    if (!file || loader.isApng(name)) return;
                    loader._fileHash[name] = encodeURI(file);
                    loader._options[name] = { alias: name, cachePolicy: 1, loopTimes: 1 };
                });
            });
        });
    };
    var _cutWait = Game_Actor.prototype.setCutInWaitAndDirection;
    Game_Actor.prototype.setCutInWaitAndDirection = function () {
        _cutWait.apply(this, arguments);
        if (!SC.cutinFile) return;
        this._cutInFileNameNoAnime = SC.cutinFile;
        this._cutInFileNameYesAnime = SC.cutinFile + '_anime';
        this._cutInFileNameNoAnimeCensored = SC.cutinFile + '_cen';
        this._cutInFileNameYesAnimeCensored = SC.cutinFile + '_anime_cen';
    };

    SC.cutQueue = [];
    SC.afterCutIn = function (fn) { SC.cutQueue.push(fn); SC.flushCutIn(); };
    SC.flushCutIn = function () {
        var a = karryn();
        if (!SC.cutQueue.length || !a._wetBarn) { if (!a._wetBarn) SC.cutQueue = []; return; }
        if (a.hasTachieCutInOnScreen && a.hasTachieCutInOnScreen()) return;
        var q = SC.cutQueue;
        SC.cutQueue = [];
        q.forEach(function (fn) { try { fn(); } catch (e) { console.error('[W.E.T] barn after cut-in', e); } });
        SC.updateLook();
    };
    var _sceneBattleUpdate = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _sceneBattleUpdate.apply(this, arguments);
        if (SC.cutQueue.length) SC.flushCutIn();
        SC.updateAuto(this);
    };

    SC.finishSlot = function (slot, how) {
        slot.done = true;
        slot.how = how;
        if (how === 'washed') { slot.phase = 'tease'; karryn()._wetBarn.right = 'relax'; }
        if (how === 'cum' && slot.key !== 'hand') slot.withdrawAfter = SC.data.turns + 1;
        if (how !== 'cum' && slot.enemy && slot.enemy.hide) slot.enemy.hide();
        if (SC.data.defeat && slot.token) { slot.token.loose = false; if (WET.syncStallEvents) WET.syncStallEvents(); }
        SC.updateLook();
        if (!live().length && !nextWaiting()) SC.end();
        return 0;
    };

    var _endTurn = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        if (SC.active && SC.data && !SC.ending) SC.endOfTurn();
        return _endTurn.apply(this, arguments);
    };
    SC.endOfTurn = function () {
        var st = karryn()._wetBarn, d = SC.data;
        d.turns++;
        d.order.forEach(function (sl) {
            if (sl.withdrawAfter === undefined || sl.withdrawn || sl.cutPending || d.turns <= sl.withdrawAfter) return;
            sl.withdrawn = true;
            if (st.slots[sl.key] === sl) delete st.slots[sl.key];
            if (d.slots[sl.key] === sl) delete d.slots[sl.key];
            SC.narrate('withdraw', sl);
        });
        var w = nextWaiting();
        var pulling = d.order.some(function (sl) { return sl.withdrawAfter !== undefined && !sl.withdrawn; });
        if (w && !live().length && !pulling) { if (d.pose === 2) SC.invite(w); else SC.enterSlot(w); }
        d.order.forEach(function (sl) {
            if (!sl.waiting) return;
            waitGain(sl, 0.03 * (pasHas('PACK') ? 2 : 1));
            if (Math.random() < 0.3) SC.narrate('wait', sl);
        });
        SC.updateLook();
    };

    SC.afterAct = function () {
        if (!SC.active) return;
        if (WET.BarnMotion) WET.BarnMotion.bounce();
        var st = karryn()._wetBarn;
        SC.data.order.forEach(function (sl) {
            if (sl.done || sl.waiting) return;
            var p = pct(sl.enemy);
            if (sl.key === 'hand') {
                var near = p >= SC.DEEP_AT;
                if (near && sl.phase !== 'near') { sl.deepTurn = SC.data.turns; SC.narrate('deep_hand', sl); SC.say('deep_hand', sl); cry(sl, 90); }
                sl.phase = near ? 'near' : 'tease';
            } else if (sl.key === 'mouth') {
                if (p >= SC.DEEP_AT && !sl.nearDone) { sl.nearDone = true; sl.deepTurn = SC.data.turns; SC.narrate('deep_mouth', sl); cry(sl, 90); }
            } else if (inside(sl)) {
                if (p >= SC.DEEP_AT && !sl.near && !sl.creampie) {
                    sl.near = true; sl.deepTurn = SC.data.turns; SC.narrate('deep', sl); SC.say('deep', sl); cry(sl, 100);
                    if (PAS() && PAS().onDeep) PAS().onDeep(karryn(), sl);
                }
            }
        });
        st.fucked = SC.data.penetrated.length;
        SC.updateLook();
        SC.moan();
    };

    SC.updateLook = function (situation) {
        var a = karryn(), st = a._wetBarn;
        if (!st) return;
        var kp = pct(a);
        st.sweat = Math.max(st.sweat || 0, kp >= 0.75 ? 3 : kp >= 0.45 ? 2 : kp >= 0.2 ? 1 : 0);
        st.horny = !!a.isHorny;
        st.wet = Math.max(st.wet || 0, kp >= 0.6 ? 2 : kp >= 0.25 ? 1 : 0);
        st.lust = SC.level();
        BP.setFace(st, SC.level(), situation || (a.justOrgasmed && a.justOrgasmed() ? 'orgasm' : null));
        BP.refresh(a);
    };
    BP.onEmote = function () { if (SC.active) SC.updateLook(); };

    SC.slotOf = function (enemy) {
        if (!SC.data) return null;
        return SC.data.order.filter(function (s) { return s.enemy === enemy; })[0] || null;
    };

    SC.end = function () {
        if (SC.ending) return;
        SC.ending = true;
        SC.auto = null;
        var st = karryn()._wetBarn;
        var order = SC.data.order;
        SC.afterCutIn(function () {
            st.smoke = order.some(function (s) { return s.how === 'cum'; });
            if (st.pose === 2 && st.smoke) st.cum.final = true;
        });
        SC.say(SC.data.defeat ? 'all_done_defeat' : 'all_done', SC.data.order[0]);
        $gameTroop.members().forEach(function (e) {
            if (!e.isDead()) { e.addNewState(e.deathStateId()); e.refresh(); }
        });
    };

    SC.currentSkills = function () {
        if (!SC.active || !SC.data) return [];
        return SC.SKILLS.filter(function (d) { return d.pose.indexOf(SC.data.pose) >= 0; })
            .map(function (d) { return $dataSkills[d.id]; });
    };
    SC.auto = null;
    SC.lastSkill = null;
    SC.resetAuto = function () {
        SC.auto = null;
        SC.lastSkill = null;
    };
    SC.autoPick = function (auto) {
        var a = karryn();
        if (auto.skill && a.canUse($dataSkills[auto.skill])) return $dataSkills[auto.skill];
        var usable = SC.currentSkills().filter(function (s) {
            var d = SC.skillById[s.id];
            return !SC.AUTO_SKILLS[s.id] && d.key !== 'wash' && d.key !== 'endure' && a.canUse(s);
        }).sort(function (x, y) { return SC.skillById[y.id].lv - SC.skillById[x.id].lv; });
        if (usable.length) return usable[0];
        return SC.currentSkills().filter(function (s) { return SC.skillById[s.id].key === 'endure' && a.canUse(s); })[0] || null;
    };
    function runAutoRound(scene, skill) {
        var action = BattleManager.inputtingAction(), auto = SC.auto;
        scene._actorCommandWindow.deactivate();
        action.setSkill(skill.id);
        action.setTarget(0);
        auto.left--;
        auto.wait = SC.AUTO_DELAY;
        if (auto.left <= 0) SC.auto = null;
        scene.selectNextCommand();
    }
    function drawAutoLabel(scene) {
        var left = SC.auto ? SC.auto.left : 0, label = scene._wetAutoLabel;
        if (!label) {
            if (!left) return;
            label = scene._wetAutoLabel = new Sprite(new Bitmap(860, 40));
            label.x = (Graphics.boxWidth - 860) / 2;
            label.y = 8;
            label.bitmap.fontSize = 26;
            label.bitmap.textColor = '#ff8fcf';
            scene.addChild(label);
        }
        label.visible = left > 0;
        if (left > 0 && label.wetLeft !== left) {
            label.wetLeft = left;
            label.bitmap.clear();
            var what = left >= 900 ? 'until the scene ends' : left + (left === 1 ? ' turn' : ' turns') + ' left';
            label.bitmap.drawText('PLEASURE STANCE: ' + what + ' (Cancel to stop)', 0, 0, 860, 40, 'center');
        }
    }
    SC.updateAuto = function (scene) {
        if (SC.auto && !SC.active) SC.auto = null;
        if (SC.auto && (Input.isTriggered('cancel') || TouchInput.isCancelled())) SC.auto = null;
        drawAutoLabel(scene);
        var auto = SC.auto;
        if (!auto) return;
        var win = scene._actorCommandWindow, action = BattleManager.inputtingAction();
        if (BattleManager._phase !== 'input' || !win || !win.active || !action) { auto.wait = SC.AUTO_DELAY; return; }
        if (--auto.wait > 0) return;
        auto.wait = SC.AUTO_DELAY;
        if (karryn().mentalPhase) {
            win.deactivate();
            action.setGuard();
            scene.selectNextCommand();
            return;
        }
        var skill = SC.autoPick(auto);
        if (!skill) { SC.auto = null; return; }
        runAutoRound(scene, skill);
    };
    var _onSkillOk = Scene_Battle.prototype.onSkillOk;
    Scene_Battle.prototype.onSkillOk = function () {
        var skill = this._skillWindow.item();
        var rounds = SC.active && skill && SC.AUTO_SKILLS[skill.id];
        if (rounds) {
            var auto = { skill: SC.lastSkill, left: rounds, wait: SC.AUTO_DELAY };
            var first = SC.autoPick(auto);
            if (!first) { this._skillWindow.activate(); return; }
            SC.auto = auto;
            this._skillWindow.hide();
            runAutoRound(this, first);
            return;
        }
        if (SC.active && skill && SC.skillById[skill.id]) SC.lastSkill = skill.id;
        return _onSkillOk.apply(this, arguments);
    };

    var _skills = Game_Actor.prototype.skills;
    Game_Actor.prototype.skills = function () {
        var list = _skills.apply(this, arguments);
        if (SC.active && this.actorId() === ACTOR_KARRYN_ID) list = list.concat(SC.currentSkills());
        return list;
    };
    var _addedSkillTypes = Game_Actor.prototype.addedSkillTypes;
    Game_Actor.prototype.addedSkillTypes = function () {
        var t = _addedSkillTypes.apply(this, arguments);
        if (SC.active && this.actorId() === ACTOR_KARRYN_ID && this.actionPhase && t.indexOf(SC.STYPE) < 0) t = t.concat([SC.STYPE]);
        return t;
    };
    var _addSkillCommands = Window_ActorCommand.prototype.addSkillCommands;
    Window_ActorCommand.prototype.addSkillCommands = function () {
        if (SC.active && this._actor && this._actor.actionPhase) {
            this.addCommand(SC.STYPE_NAME, 'skill', true, SC.STYPE);
            return;
        }
        return _addSkillCommands.apply(this, arguments);
    };
    var _canUse = Game_BattlerBase.prototype.canUse;
    Game_BattlerBase.prototype.canUse = function (item) {
        var d = item && SC.skillById[item.id];
        if (d) {
            if (!SC.active || !SC.data || d.pose.indexOf(SC.data.pose) < 0) return false;
            if (SC.skillLevel() < d.lv && !(SC.data.defeat && d.key !== 'deepthroat')) return false;
            var sl = SC.data.slots;
            function ok(x) { return x && !x.done && !x.waiting; }
            if ((d.key === 'tease' || d.key === 'stroke' || d.key === 'wash' || d.key === 'fondle') && !ok(sl.hand)) return false;
            if (d.key === 'wash' && sl.hand && sl.hand.enemy.pleasure > sl.hand.enemy.orgasmPoint() * 0.5) return false;
            if ((d.key === 'lick' || d.key === 'suck') && !ok(sl.mouth)) return false;
            if (d.key === 'deepthroat' && !(ok(sl.mouth) && sl.mouth.phase === 'in')) return false;
            if (d.key === 'ride' && !ok(sl.back)) return false;
            if ((d.key === 'offer_pussy' || d.key === 'offer_anal') && !ok(sl.back)) return false;
            if (d.key === 'invite' && !SC.canInvite()) return false;
            if ((d.key === 'grind' || d.key === 'squeeze' || d.key === 'clench') && !live().some(function (s) { return s.key !== 'hand' && s.key !== 'mouth'; })) return false;
            if ((d.key === 'lick_tip' || d.key === 'rub_chest') && !ok(sl.hand)) return false;
            if (d.key === 'arch' && !(ok(sl.back) && inside(sl.back))) return false;
            if (d.key === 'spread' && SC.data.pose !== 3) return false;
            return true;
        }
        if (item && item.id === SC.CREATURE_SKILL) return SC.active;
        return _canUse.apply(this, arguments);
    };

    var _makeActions = Game_Enemy.prototype.makeActions;
    Game_Enemy.prototype.makeActions = function () {
        var slot = SC.active && SC.slotOf(this);
        if (!slot) return _makeActions.apply(this, arguments);
        this.clearActions();
        if (slot.done) return;
        var action = new Game_Action(this);
        action.setSkill(SC.CREATURE_SKILL);
        action.setTarget(0);
        this._actions = [action];
    };

    var _startAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        var slot = SC.active && this._subject && this._subject.isEnemy() && SC.slotOf(this._subject);
        if (slot) {
            if (slot.done || slot.waiting) { this._subject.clearActions(); return this.endAction(); }
            var action = new Game_Action(this._subject);
            action.setSkill(SC.CREATURE_SKILL);
            action.setTarget(0);
            this._subject._actions = [action];
        }
        return _startAction.apply(this, arguments);
    };

    var _apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _apply.apply(this, arguments);
        var item = this.item();
        if (item && (SC.skillById[item.id] || item.id === SC.CREATURE_SKILL)) target.result().success = true;
    };

    var _canEscape = BattleManager.canEscape;
    BattleManager.canEscape = function () { return SC.active ? false : _canEscape.apply(this, arguments); };
    var _exp = Game_Enemy.prototype.exp;
    Game_Enemy.prototype.exp = function () { return SC.active ? 0 : _exp.apply(this, arguments); };
    var _gold = Game_Enemy.prototype.gold;
    Game_Enemy.prototype.gold = function () { return SC.active ? 0 : _gold.apply(this, arguments); };

    var REC_KEYS = ['calms', 'pose1', 'pose2', 'pose3', 'dogman', 'pigman', 'horseman', 'creampie', 'swallow', 'bukkake',
                    'washed', 'multi', 'triple', 'defeats', 'milked', 'cum', 'ml', 'mlInside', 'mlSwallow'];
    SC.records = function (a) {
        a = a || karryn();
        var r = a._wetBarnRec = a._wetBarnRec || {};
        REC_KEYS.forEach(function (k) { if (r[k] === undefined) r[k] = 0; });
        ['dogman', 'pigman', 'horseman'].forEach(function (sp) {
            if (r['cum_' + sp] === undefined) r['cum_' + sp] = 0;
            if (r['creampie_' + sp] === undefined) r['creampie_' + sp] = 0;
            if (r['ml_' + sp] === undefined) r['ml_' + sp] = 0;
        });
        return r;
    };
    SC.recordBarn = function (what, slot, where) {
        var r = SC.records();
        if (what !== 'cum') return r;
        var ml = slot.ml || 0, sp = slot.species;
        r.cum++; r['cum_' + sp]++; r.ml += ml; r['ml_' + sp] += ml;
        if (where === 'pussy' || where === 'anal') { r.creampie++; r['creampie_' + sp]++; r.mlInside += ml; }
        else if (where === 'mouth') { r.swallow++; r.mlSwallow += ml; }
        else r.bukkake++;
        if (slot.key === 'hand') r.milked++;
        return r;
    };

    SC.finish = function (result) {
        var d = SC.data, a = karryn();
        if (d && result === 0) {
            var r = SC.records(a);
            r.calms++;
            r['pose' + d.pose]++;
            if (d.defeat) r.defeats++;
            if (d.order.length >= 2) r.multi++;
            if (d.order.length >= 3) r.triple++;
            d.order.forEach(function (sl) {
                var t = sl.token, stall = Stable.stall(sl.stall);
                if (!t || !stall) return;
                r[sl.species]++;
                if (sl.how === 'washed') r.washed++;
                t.loose = false;
                t.heat = 0;
                t.sated = CFG.SATED_DAYS;
                t.calmDays = 0;
                stall.today.calmed = true;
                Stable.gainTraining(t, Stable.calmTraining());
                var bond = Stable.calmBond() + (sl.how === 'washed' ? 0 : SC.BOND_BONUS[d.pose]);
                Stable.gainBond(stall, bond + Math.round(pasMult('bondBonus', sl) - 1));
                if (t.adopted && WET.AdoptBonus) WET.AdoptBonus.activate(sl.stall);
            });
            if (d.defeat && WET.syncStallEvents) WET.syncStallEvents();
            a.gainFatigue(Math.round(Stable.choreFatigue(d.pose === 1 ? 'oral' : 'sex') * pasMult('fatigueMult')));
            if (a.checkForNewPassives) a.checkForNewPassives();
        }
        SC.active = false; SC.ending = false; SC.data = null; SC.cutQueue = [];
        BP.leave(a);
    };

    var _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        if (SC.active) SC.finish(result);
        return _endBattle.apply(this, arguments);
    };
})();
