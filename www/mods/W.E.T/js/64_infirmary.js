// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var IP = WET.InfPose;

    var INF = WET.Infirmary = {
        TROOP: 407,
        TEMPLATE_TROOP: 231,
        TEMPLATE_SKILL: 1850,
        STYPE: 41,
        STYPE_NAME: 'Nursing',
        PATIENT_SKILL: 5640,
        MAX_PATIENTS: 8,
        WOUNDED_KEEP: 8,
        BEDS: 2,
        SHIFT_MINUTES: 150,
        START_HOUR: 14,
        ARRIVE_GAP: [5, 10],
        ROW_Y: 205, ROW_SPACING: 62,
        PINK: '\\WC[#ffd6ec,#ff4fa8,#ff9dd0]',
        WORK: '\\WC[#e6f6ff,#3aa0e8,#9fd2f5]',
        TYPES: ['thug', 'rogue', 'homeless', 'prisoner', 'nerd', 'goblin', 'lizardman', 'orc'],
        PATIENCE_RATE: { orc: 1.35, goblin: 1.2, human: 1.0, lizardman: 0.9, nerd: 0.8 },
        ML: { orc: [40, 80], goblin: [15, 35], human: [20, 45], lizardman: [25, 50], nerd: [15, 30] },
        HEALTH_START: { 1: [55, 70], 2: [35, 50], 3: [15, 30] },
        FAKE_HEALTH: [80, 95],
        ERECT_AT: 0.3,
        PACE: 0.5,
        LEWD_HEAL: { tent: 1, tip: 1, handjob: 3, suck: 4, ride: 5, grind: 2 },
        RELIEF_HEAL: 10,
        HOLD_MS: { suck: 3200, cowgirl: 2200, standing: 1600, limp: 2800 },
        CHART_MS: 4000, CHART_FADE_MS: 2200,
        active: false, data: null, picks: null
    };

    var K = INF.SKILL = {
        MOVE: 5620, CHART: 5621, SHEET: 5622, BANDAGE: 5623, INJECT: 5624, REASSURE: 5625, REST: 5626, END: 5627,
        FLIRT: 5628, TENT: 5629, TIP: 5630, HANDJOB: 5631, BLOWJOB: 5632, LICK: 5633, SUCK: 5634, SUCK_HARD: 5635,
        STRADDLE: 5636, GRIND: 5637, TAKE_PUSSY: 5638, TAKE_ANAL: 5639, RIDE: 5641, PULL_OUT: 5642, DISMOUNT: 5643, STOP: 5644,
        COVER: 5645, CLEAN: 5646, OINTMENT: 5647, PILLS: 5648, HJ_FAST: 5649, HJ_SQUEEZE: 5650, DEEPTHROAT: 5651,
        BOUNCE: 5652, HIPS: 5653, LEAN: 5654, SWIRL: 5655, ASIDE: 5656, RUB: 5657, BREATH: 5658,
        LOOK_EYES: 5659, LOOK_COCK: 5670
    };
    INF.SKILLS = [
        { id: K.MOVE, key: 'move', work: true, ik: 'INF_MOVE', icon: 82, min: 2, name: 'Move to Bed',
          desc: 'Choose a bed and go there. The patients you leave behind keep losing patience.' },
        { id: K.CHART, key: 'chart', work: true, ik: 'INF_CHART', icon: 230, min: 3, name: 'Check Chart',
          desc: 'Read his chart: injuries, where you beat him, his history with the Warden. Bandages work better after.' },
        { id: K.SHEET, key: 'sheet', work: true, ik: 'INF_SHEET', icon: 181, min: 2, name: 'Pull Down Sheet',
          desc: 'Uncover the patient to reach his wounds. If he is hard, you will see it.' },
        { id: K.COVER, key: 'cover', work: true, ik: 'INF_COVER', icon: 182, min: 1, name: 'Cover Him Up',
          desc: 'Pull the sheet back over him. He calms down a little.' },
        { id: K.CLEAN, key: 'clean', work: true, ik: 'INF_CLEAN', icon: 176, min: 3, name: 'Disinfect Cuts',
          desc: 'Clean the small cuts and scrapes with alcohol. Heals a little and closes a small wound.' },
        { id: K.BANDAGE, key: 'bandage', work: true, ik: 'INF_BANDAGE', icon: 139, min: 5, name: 'Bandage Wounds',
          desc: 'Wrap a big wound tight. Heals a lot and closes a big wound. Better after checking his chart.' },
        { id: K.OINTMENT, key: 'ointment', work: true, ik: 'INF_OINTMENT', icon: 232, min: 4, name: 'Rub Ointment',
          desc: 'Massage ointment into his bruises. Heals and soothes him, but your hands excite him a little.' },
        { id: K.INJECT, key: 'inject', work: true, ik: 'INF_INJECT', icon: 206, min: 4, name: 'Give Injection',
          desc: 'A strong shot of medicine. Big Health boost, but it stings (Patience down). Once per patient.' },
        { id: K.PILLS, key: 'pills', work: true, ik: 'INF_PILLS', icon: 205, min: 2, name: 'Give Painkillers',
          desc: 'Painkillers and a glass of water. Heals a little and restores a lot of Patience. Twice per patient.' },
        { id: K.LOOK_EYES, key: 'look_eyes', ik: 'INF_LOOK_EYES', icon: 4, min: 1, name: 'Look Him in the Eye',
          desc: 'Keep your eyes on his face while you work. He calms down a little.' },
        { id: K.LOOK_COCK, key: 'look_cock', ik: 'INF_LOOK_COCK', icon: 298, min: 1, name: 'Stare at His Cock',
          desc: 'Let your eyes drop to his cock and stay there. He notices. So does your body.' },
        { id: K.REASSURE, key: 'reassure', work: true, ik: 'INF_REASSURE', icon: 4, min: 2, name: 'Reassure',
          desc: 'Talk to him and tell him he will be fine. Restores a lot of Patience.' },
        { id: K.REST, key: 'rest', work: true, ik: 'INF_REST', icon: 80, min: 6, name: 'Take a Break',
          desc: 'Catch your breath. Restores Stamina and Energy, but every patient waits.' },
        { id: K.END, key: 'end', work: true, ik: 'INF_END', icon: 166, min: 0, name: 'End Shift',
          desc: 'Close the infirmary for today. Patients still in bed leave untreated.' },
        { id: K.FLIRT, key: 'flirt', ik: 'INF_FLIRT', icon: 256, min: 1, name: 'Naughty Gesture',
          desc: 'Make a lewd gesture at the whole ward. Every patient gets excited and forgets to complain.' },
        { id: K.LEAN, key: 'lean', ik: 'INF_LEAN', icon: 256, min: 1, name: 'Lean Over the Bed',
          desc: 'Lean on his bed and let him get a good look down your uniform. Excites him and restores Patience.' },
        { id: K.TENT, key: 'tent', ik: 'INF_TENT', icon: 298, min: 2, name: 'Tease the Tent',
          desc: 'Play with the tent in his sheet without uncovering him.' },
        { id: K.TIP, key: 'tip', ik: 'INF_TIP', icon: 298, min: 2, name: 'Touch the Tip',
          desc: 'Circle the tip of his cock with your fingertip.' },
        { id: K.HANDJOB, key: 'handjob', ik: 'INF_HANDJOB', icon: 289, min: 3, name: 'Stroke Slowly',
          desc: 'A slow, steady "hand massage". Raises his Arousal and heals him a little.' },
        { id: K.HJ_FAST, key: 'hj_fast', ik: 'INF_HJ_FAST', icon: 289, min: 2, name: 'Stroke Fast',
          desc: 'Jerk him off fast. Much more Arousal for him, a little for you.' },
        { id: K.HJ_SQUEEZE, key: 'hj_squeeze', ik: 'INF_HJ_SQUEEZE', icon: 289, min: 3, name: 'Squeeze and Twist',
          desc: 'Grip hard and twist around the head. Strong pleasure, and he will cum more.' },
        { id: K.BLOWJOB, key: 'blowjob', ik: 'INF_BLOWJOB', icon: 294, min: 2, name: 'Oral Treatment',
          desc: 'Lie down next to him and take his cock in your mouth.' },
        { id: K.LICK, key: 'lick', ik: 'INF_LICK', icon: 288, min: 2, name: 'Lick the Tip',
          desc: 'Only your tongue, slowly around the tip. Mild pleasure for him.' },
        { id: K.SUCK, key: 'suck', ik: 'INF_SUCK', icon: 294, min: 3, name: 'Suck Slowly',
          desc: 'Slow and deep with your lips tight around the shaft.' },
        { id: K.SUCK_HARD, key: 'suck_hard', ik: 'INF_SUCK_HARD', icon: 294, min: 2, name: 'Suck Hard',
          desc: 'Bob your head fast and suck hard. Huge pleasure for him.' },
        { id: K.SWIRL, key: 'swirl', ik: 'INF_SWIRL', icon: 288, min: 3, name: 'Suck and Swirl',
          desc: 'Suck him while your tongue swirls around the head inside your mouth.' },
        { id: K.DEEPTHROAT, key: 'deepthroat', ik: 'INF_DEEPTHROAT', icon: 294, min: 3, name: 'Deepthroat',
          desc: 'Take him all the way down your throat and hold it there.' },
        { id: K.STRADDLE, key: 'straddle', ik: 'INF_STRADDLE', icon: 295, min: 2, name: 'Straddle Him',
          desc: 'Climb onto the bed and sit on top of him, facing away.' },
        { id: K.RUB, key: 'rub', ik: 'INF_GRIND', icon: 295, min: 3, name: 'Rub Over Panties',
          desc: 'Rub your ass on him through your panties until he gets hard.' },
        { id: K.ASIDE, key: 'aside', ik: 'INF_ASIDE', icon: 295, min: 1, name: 'Pull Panties Aside',
          desc: 'Hook your panties to the side. Now he can see everything... and get inside.' },
        { id: K.GRIND, key: 'grind', ik: 'INF_GRIND', icon: 295, min: 3, name: 'Grind',
          desc: 'Slide your bare ass and pussy along his cock.' },
        { id: K.TAKE_PUSSY, key: 'take_pussy', ik: 'INF_TAKE_PUSSY', icon: 295, min: 2, name: 'Take It In',
          desc: 'Sink down and take his cock into your pussy.' },
        { id: K.TAKE_ANAL, key: 'take_anal', ik: 'INF_TAKE_ANAL', icon: 296, min: 2, name: 'Take It in the Ass',
          desc: 'Sink down and take his cock into your ass.' },
        { id: K.RIDE, key: 'ride', ik: 'INF_RIDE', icon: 295, min: 3, name: 'Ride Slowly',
          desc: 'Slow, deep strokes up and down his cock.' },
        { id: K.BOUNCE, key: 'bounce', ik: 'INF_BOUNCE', icon: 295, min: 2, name: 'Bounce Hard',
          desc: 'Slam your hips down on him, fast. Huge pleasure for both of you.' },
        { id: K.HIPS, key: 'hips', ik: 'INF_HIPS', icon: 295, min: 3, name: 'Roll Your Hips',
          desc: 'Keep him deep inside and grind in circles. Good for you, steady for him.' },
        { id: K.PULL_OUT, key: 'pull_out', ik: 'INF_STOP', icon: 75, min: 1, name: 'Pull Off',
          desc: 'Lift your hips and let his cock slip out.' },
        { id: K.DISMOUNT, key: 'dismount', ik: 'INF_STOP', icon: 75, min: 2, name: 'Get Off the Bed',
          desc: 'Climb down and go back to work.' },
        { id: K.BREATH, key: 'breath', ik: 'INF_REST', icon: 80, min: 1, name: 'Catch Your Breath',
          desc: 'Stay still for a moment while it sinks in.' },
        { id: K.STOP, key: 'stop', ik: 'INF_STOP', icon: 75, min: 1, name: 'Stop',
          desc: 'Stop what you are doing and go back to work.' }
    ];
    INF.ORDER = ['chart', 'sheet', 'cover', 'reassure', 'clean', 'bandage', 'ointment', 'inject', 'pills', 'move',
                 'look_eyes', 'look_cock', 'lean', 'flirt', 'tent', 'tip', 'handjob', 'hj_fast', 'hj_squeeze', 'blowjob', 'straddle', 'group',
                 'lick', 'suck', 'swirl', 'suck_hard', 'deepthroat',
                 'rub', 'aside', 'grind', 'take_pussy', 'take_anal', 'ride', 'hips', 'bounce',
                 'breath', 'pull_out', 'dismount', 'stop', 'rest', 'end'];
    INF.byId = {}; INF.byKey = {};
    INF.SKILLS.forEach(function (s) { INF.byId[s.id] = s; INF.byKey[s.key] = s; });
    INF.iconOf = function (d) { return (WET.ICON && d.ik && WET.ICON[d.ik] !== undefined) ? WET.ICON[d.ik] : d.icon; };

    var BULLET = '\\C[1]➤\\C[0] ';
    function formatDesc(d) {
        var lines = [], cur = '';
        String(d.desc).split(' ').forEach(function (w) {
            if (cur && (cur + ' ' + w).length > 62) { lines.push(cur); cur = w; }
            else cur = cur ? cur + ' ' + w : w;
        });
        if (cur) lines.push(cur);
        if (d.min) lines.push('\\C[8]Takes ' + d.min + ' min.\\C[0]');
        return '\\}\\}' + BULLET + lines.slice(0, 3).join('\n');
    }
    function makeSkill(t, d) {
        var s = JSON.parse(JSON.stringify(t));
        s.id = d.id; s.name = d.name; s.description = formatDesc(d); s.iconIndex = INF.iconOf(d);
        s.stypeId = INF.STYPE; s.scope = d.scope || 11; s.effects = []; s.animationId = 0;
        s.mpCost = 0; s.tpCost = 0; s.message1 = ''; s.message2 = '';
        s.damage = { type: 0, elementId: 0, formula: '0', variance: 0, critical: false };
        var formula = "WET.Infirmary.karrynAct(user, '" + d.key + "', target);";
        s.note = ['<REM NAME ALL>', (d.work ? INF.WORK : INF.PINK) + d.name, '</REM NAME ALL>', '<REM DESC ALL>', s.description, '</REM DESC ALL>',
                  '<After Eval>', formula, '</After Eval>', '<target action>', 'action effect', '</target action>'].join('\n');
        DataManager.extractMetadata(s);
        return s;
    }
    function injectSkills() {
        var t = $dataSkills[INF.TEMPLATE_SKILL];
        if (!t) return;
        var last = INF.SKILLS.reduce(function (m, d) { return Math.max(m, d.id); }, 5659);
        for (var i = $dataSkills.length; i <= last; i++) {
            var b = JSON.parse(JSON.stringify(t));
            b.id = i; b.name = ''; b.note = ''; b.description = ''; b.stypeId = 0; b.effects = [];
            $dataSkills[i] = b;
        }
        INF.SKILLS.forEach(function (d) { $dataSkills[d.id] = makeSkill(t, d); });
        var p = makeSkill(t, { id: INF.PATIENT_SKILL, key: 'patient', name: 'Patient', desc: '', scope: 1 });
        p.note = ['<After Eval>', 'WET.Infirmary.patientAct(user);', '</After Eval>', '<target action>', 'action effect', '</target action>'].join('\n');
        DataManager.extractMetadata(p);
        $dataSkills[INF.PATIENT_SKILL] = p;
    }
    function injectTroop() {
        var template = $dataTroops[INF.TEMPLATE_TROOP];
        if (!template) return;
        for (var i = $dataTroops.length; i <= INF.TROOP; i++) {
            if (!$dataTroops[i]) $dataTroops[i] = { id: i, name: '', members: [], pages: JSON.parse(JSON.stringify(template.pages)) };
        }
        $dataTroops[INF.TROOP] = { id: INF.TROOP, name: 'Infirmary Shift', members: [], pages: JSON.parse(JSON.stringify(template.pages)) };
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSkills')) injectSkills();
        if (WET.isData(object, '$dataTroops')) injectTroop();
        if (WET.isData(object, '$dataSystem')) {
            var types = $dataSystem.skillTypes;
            for (var i = 0; i < INF.STYPE; i++) if (types[i] == null) types[i] = '';
            types[INF.STYPE] = INF.STYPE_NAME;
        }
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function rnd(a, b) { return a + Math.randomInt(b - a + 1); }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function EX() { return WET.InfExtras || null; }
    function exMult(fn, a, b) { var x = EX(); return x && x[fn] ? x[fn](a, b) : 1; }
    function exHas(key) { var x = EX(); return !!(x && x.has && x.has(key)); }
    INF.pick = pick;

    INF.store = function () {
        if (!$gameSystem) return null;
        var d = $gameSystem._wetInf;
        if (!d) d = $gameSystem._wetInf = { wounded: [], rep: 0, shifts: 0, lastDay: -1, totals: {} };
        if (!d.wounded) d.wounded = [];
        if (!d.totals) d.totals = {};
        return d;
    };
    INF.records = function (a) {
        a = a || karryn();
        var r = a._wetInfRec = a._wetInfRec || {};
        ['shifts', 'healed', 'relieved', 'angry', 'reassure', 'inject', 'bandage', 'clean', 'ointment', 'pills', 'tent', 'tip',
         'handjob', 'blowjob', 'swallow', 'cowgirl', 'pussy', 'anal', 'creampie', 'facial', 'flirt', 'fake', 'wounds', 'charts']
            .forEach(function (k) { if (r[k] === undefined) r[k] = 0; });
        return r;
    };

    INF.raceOf = function (enemy) {
        if (!enemy) return null;
        if (enemy.isNerdType) return 'nerd';
        if (enemy.isGoblinType) return 'goblin';
        if (enemy.isOrcType) return 'orc';
        if (enemy.isLizardmanType) return 'lizardman';
        if (enemy.isThugType || enemy.isRogueType || enemy.isHomelessType || enemy.isPrisonerType) return 'human';
        return null;
    };
    INF.lookOf = function (enemy) {
        var race = INF.raceOf(enemy), cock = String(enemy.enemyCock ? enemy.enemyCock() || '' : '');
        var parts = cock.split('_');
        var p = { race: race, style: null, skin: 'normal', bodySkin: 'normal' };
        if (race === 'human' || race === 'nerd') {
            p.style = ['skin', 'half', 'cut'].indexOf(parts[1]) >= 0 ? parts[1] : 'half';
            p.skin = ['pale', 'normal', 'black'].indexOf(parts[2]) >= 0 ? parts[2] : 'normal';
            p.bodySkin = p.skin;
        } else {
            p.skin = parts[1] === 'dark' ? 'dark' : 'normal';
            p.bodySkin = p.skin;
        }
        return p;
    };
    function eligibleEnemy(e) {
        if (!e || !e.enemy || !e.enemy()) return false;
        if (e.isBossType || e.isUnique || e._wetFuta || (e.enemy().wetBarn)) return false;
        if (e.enemyId && e.enemyId() >= 501 && e.enemyId() <= 550) return false;
        return !!INF.raceOf(e);
    }

    INF.WOUND_NAMES = {
        small: ['Split lip', 'Scraped knuckles', 'Cut on the arm', 'Grazed knee', 'Cut on the brow', 'Scratched chest'],
        big: ['Halberd gash', 'Cracked ribs', 'Deep bruise', 'Dislocated shoulder', 'Broken nose', 'Swollen kidney', 'Fractured arm', 'Concussion']
    };
    INF.FAKE_NAMES = ['"Stiffness"', '"Mysterious swelling"', '"Strange fever"', '"Lower back pain"', '"Can\'t sleep, Nurse"', '"Hard to breathe"'];
    INF.SEVERITY = { 0: 'None', 1: 'Light', 2: 'Serious', 3: 'Critical' };
    function makeWounds(sev, fake) {
        var small = [1, 2, 3], big = [5, 6, 7, 8], out = [];
        function take(list) { return list.splice(Math.randomInt(list.length), 1)[0]; }
        if (fake) { if (Math.random() < 0.5) out.push({ n: take(small), kind: 'small', name: pick(INF.WOUND_NAMES.small) }); return out; }
        var nSmall = sev >= 3 ? 2 : 1 + Math.randomInt(2), nBig = sev >= 3 ? 2 + Math.randomInt(2) : sev >= 2 ? 1 + Math.randomInt(2) : Math.randomInt(2);
        var smallNames = INF.WOUND_NAMES.small.slice(), bigNames = INF.WOUND_NAMES.big.slice();
        for (var i = 0; i < nSmall && small.length; i++) out.push({ n: take(small), kind: 'small', name: take(smallNames) });
        for (var j = 0; j < nBig && big.length; j++) out.push({ n: take(big), kind: 'big', name: take(bigNames) });
        return out;
    }
    INF.woundLayers = function (p) {
        return (p.wounds || []).map(function (w) {
            return w.n <= 3 ? 'wounds' + w.n + '_all' : 'wounds' + w.n + (p.race === 'goblin' ? '_only_goblin' : '_humans_lizard_nerd_orc');
        });
    };

    INF.recordWounded = function () {
        var d = INF.store();
        if (!d || !$gameTroop) return;
        var place = '';
        try { place = $gameMap.displayName ? $gameMap.displayName() || '' : ''; } catch (e) { place = ''; }
        $gameTroop.members().forEach(function (e) {
            if (!e.isDead() || !eligibleEnemy(e)) return;
            d.wounded.push({ enemyId: e.enemyId(), name: e._randomEnemyName || null, num: e._battlerNameNum || null,
                             wantedId: e.isWanted && e.getWantedId ? e.getWantedId() : -1,
                             sev: rnd(1, 3), place: place, day: Prison.date || 0 });
        });
        if (d.wounded.length > INF.WOUNDED_KEEP) d.wounded.splice(0, d.wounded.length - INF.WOUNDED_KEEP);
    };
    function normalBattle() {
        if (INF.active || !$gameParty) return false;
        if ($gameTroop && ($gameTroop._troopId === INF.TROOP || (WET.BARN_ENEMY && WET.BARN_ENEMY.isBarnTroop($gameTroop._troopId)))) return false;
        if (WET.Virtual && WET.Virtual.active) return false;
        var p = $gameParty;
        return !(p._isInWaitressBattle || p._isInReceptionistBattle || p._isInGloryBattle || p._isInStripperBattle || p._isInTrainerBattle);
    }
    var _processVictory = BattleManager.processVictory;
    BattleManager.processVictory = function () {
        try { if (normalBattle()) INF.recordWounded(); } catch (e) { console.error('[W.E.T] infirmary wounded', e); }
        return _processVictory.apply(this, arguments);
    };

    function noUpgrade(id) { return !/Upgrade/i.test(($dataEnemies[id] && $dataEnemies[id].note) || ''); }
    INF.poolIds = function () {
        if (INF._pool) return INF._pool;
        var out = [];
        for (var i = 1; i < $dataEnemies.length; i++) {
            var d = $dataEnemies[i];
            if (!d || !d.name || i >= 401) continue;
            if (!d.dataEnemyType || INF.TYPES.indexOf(d.dataEnemyType) < 0) continue;
            if (!d.dataBatternameNum || !d.dataBatternameNum.length) continue;
            if (d.hasTag && [TAG_UNIQUE_ENEMY, TAG_ONLOOKER, TAG_SUPPORTER, TAG_DONT_DRAW_NAME, TAG_DONT_DRAW_GAUGE, TAG_DONT_DRAW_IMAGE]
                .some(function (t) { return typeof t !== 'undefined' && d.hasTag(t); })) continue;
            if (/boss|wanted|----/i.test(d.name)) continue;
            out.push(i);
        }
        INF._pool = out;
        return out;
    };

    INF.beds = function () {
        var n = INF.BEDS + (EX() && EX().extraBeds ? EX().extraBeds() : 0);
        return clamp(n, 1, 4);
    };
    INF.patientCount = function () {
        var d = INF.store(), rep = d ? d.rep : 0;
        var n = INF.beds() + 2 + Math.floor(rep / 12) + (Math.random() < 0.5 ? 1 : 0);
        return clamp(n, 3, INF.MAX_PATIENTS);
    };
    INF.fakeChance = function () {
        var a = karryn(), d = INF.store();
        var c = 0.05 + Math.max(0, (a.slutLvl || 0) - 30) / 400 + (d ? d.rep : 0) / 200 + (d && d.lewdFame ? d.lewdFame / 100 : 0);
        if (WET.Nature && (WET.Nature.isNympho() || WET.Nature.isBroken())) c += 0.1;
        return clamp(c * exMult('fakeMult'), 0, 0.6);
    };

    INF.buildPicks = function () {
        var d = INF.store(), pool = INF.poolIds(), picks = [];
        var wounded = d.wounded.splice(0, d.wounded.length).reverse();
        wounded.forEach(function (w) {
            if (picks.length >= INF.MAX_PATIENTS) return;
            if (!$dataEnemies[w.enemyId] || INF.TYPES.indexOf($dataEnemies[w.enemyId].dataEnemyType) < 0) return;
            picks.push({ enemyId: w.enemyId, name: w.name, num: w.num, wantedId: w.wantedId, sev: w.sev || 1, fake: false,
                         place: w.place || '', day: w.day || 0, wounded: true });
        });
        var total = Math.max(picks.length, INF.patientCount());
        var fakeChance = INF.fakeChance();
        while (picks.length < total && pool.length) {
            var fake = Math.random() < fakeChance;
            picks.push({ enemyId: pick(pool), sev: fake ? 0 : rnd(1, 3), fake: fake, wantedId: -1 });
        }
        return picks;
    };

    function wantedOf(id) {
        if (id === undefined || id < 0 || !$gameParty.getWantedEnemyById) return null;
        var w = $gameParty.getWantedEnemyById(id);
        return w && !w._disabled ? w : null;
    }
    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function (troopId) {
        var troop = $dataTroops[troopId];
        if (troopId !== INF.TROOP || !troop || !INF.picks) return _troopSetup.apply(this, arguments);
        troop.members = [];
        INF.inSetup = true;
        try { _troopSetup.apply(this, arguments); } finally { INF.inSetup = false; }
        var beds = INF.beds(), self = this;
        INF.picks.forEach(function (p, i) {
            var w = wantedOf(p.wantedId), id = w ? w._enemyId : p.enemyId, e;
            try { e = new Game_Enemy(id, ENEMY_NAME_STARTING_X, ENEMY_NAME_STARTING_Y, w || false, id); }
            catch (err) { console.error('[W.E.T] infirmary patient', err); return; }
            if (!eligibleEnemy(e)) {
                var safe = INF.poolIds().filter(noUpgrade);
                e = new Game_Enemy(pick(safe), ENEMY_NAME_STARTING_X, ENEMY_NAME_STARTING_Y, false, p.enemyId);
                p.name = null; p.num = null; w = null;
            }
            if (!w && p.num) { e._battlerNameNum = p.num; if (e.setupEnemyCock) e.setupEnemyCock(); }
            e._wetPick = p;
            if (i >= beds) e.hide();
            self._enemies.push(e);
        });
        try { this.makeUniqueNames(); } catch (err) { console.error('[W.E.T] infirmary names', err); }
        try { if (this.setupEnemyPrefixEjaculationStockEffect) this.setupEnemyPrefixEjaculationStockEffect(); } catch (err) { }
        this._enemies.forEach(function (e) {
            var p = e._wetPick;
            if (p && p.name && !e.isWanted && e.setRandomName) e.setRandomName(p.name);
            if (!e._randomEnemyName && e.getRandomName && e.setRandomName) { try { e.setRandomName(e.getRandomName()); } catch (err) { } }
            e._tagDontDrawName = false; e._tagDontDrawGauge = false; e._tagDontDrawImage = false; e._tagOnlooker = false;
            INF.makePatient(e, p || {});
        });
    };
    var _findWanted = Prison.findAvailableWanted;
    Prison.findAvailableWanted = function () {
        if (INF.inSetup) return false;
        return _findWanted.apply(this, arguments);
    };

    INF.makePatient = function (e, src) {
        var look = INF.lookOf(e), fake = !!src.fake, sev = src.sev || 1;
        var hr = fake ? INF.FAKE_HEALTH : INF.HEALTH_START[sev] || INF.HEALTH_START[1];
        var wounds = makeWounds(sev, fake);
        var health = rnd(hr[0], hr[1]);
        if (e._ejaculationStock === undefined || e._ejaculationStock < 1) e._ejaculationStock = 1;
        if (fake && Math.random() < 0.5) e._ejaculationStock++;
        var p = {
            race: look.race, style: look.style, skin: look.skin, bodySkin: look.bodySkin,
            fake: fake, sev: fake ? 0 : sev, wounds: wounds, woundCount: wounds.length,
            injury: fake ? pick(INF.FAKE_NAMES) : wounds.map(function (w) { return w.name; }).join(', '),
            health: health, startHealth: health, patience: rnd(80, 100),
            sheet: true, erect: false, examined: false, injected: false, pills: 0, cumOnCock: false,
            came: 0, relieved: false, bed: -1, done: false, outcome: null, contact: {}, lewd: 0,
            place: src.place || '', day: src.day || 0, wounded: !!src.wounded, wanted: !!e.isWanted
        };
        e._wetPatient = p;
        if (fake) e.setPleasure(Math.round(e.orgasmPoint() * (0.2 + Math.random() * 0.25)));
        else e.setPleasure(0);
        INF.updateErect(e);
        return p;
    };
    INF.stock = function (e) { return Math.max(0, e._ejaculationStock || 0); };
    INF.pct = function (e) { return e.pleasure / Math.max(1, e.orgasmPoint()); };
    INF.ready = function (e) {
        var cap = e.orgasmPoint();
        if (e.maxTp) cap = Math.min(cap, e.maxTp());
        return e.pleasure >= cap - 2 || INF.pct(e) >= 0.99;
    };
    INF.updateErect = function (e) {
        var p = e._wetPatient;
        if (!p) return;
        var was = p.erect;
        p.erect = INF.stock(e) > 0 && (INF.pct(e) >= INF.ERECT_AT || (p.fake && INF.pct(e) >= INF.ERECT_AT * 0.6) || !!p.keepHard);
        if (p.erect && !was) p.justErect = true;
    };

    INF.start = function () {
        INF.picks = INF.buildPicks();
        if (!INF.picks.length) return null;
        var list = WET.BARN_ENEMY.battleList(INF.TROOP);
        list.splice(list.length - 1, 0, { code: 355, indent: 0, parameters: ['WET.Infirmary.showResults(this);'] });
        return list;
    };
    INF.queue = function () { INF.queued = true; };
    var _setupStarting = Game_Map.prototype.setupStartingEvent;
    Game_Map.prototype.setupStartingEvent = function () {
        if (INF.queued && !this._interpreter.isRunning()) {
            INF.queued = false;
            var list = INF.start();
            if (list) { this._interpreter.setup(list, 0); return true; }
        }
        return _setupStarting.apply(this, arguments);
    };
    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command !== 'WET_Infirmary') return;
        var list = INF.start();
        if (list) this.setupChild(list, this._eventId);
    };

    var _startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _startBattle.apply(this, arguments);
        if (INF.picks && $gameTroop._troopId === INF.TROOP) INF.activate();
    };

    INF.activate = function () {
        var a = karryn(), beds = INF.beds();
        INF.picks = null;
        try {
            if (a.descensionWardenQuestToysPreSideJobs) a.descensionWardenQuestToysPreSideJobs();
            if (a.removeAllToys) a.removeAllToys();
            if (a.cleanUpLiquidsBeforeSideJob) a.cleanUpLiquidsBeforeSideJob();
            if (a.cleanUpStrayBeforeSideJob) a.cleanUpStrayBeforeSideJob();
            if (a.setupDesires) a.setupDesires();
        } catch (e) { console.error('[W.E.T] infirmary pre-setup', e); }
        var members = $gameTroop.members();
        var data = INF.data = { time: 0, limit: INF.SHIFT_MINUTES + (EX() && EX().extraMinutes ? EX().extraMinutes() : 0),
                                beds: [], at: 0, queue: [], all: [], act: null, nextArrival: 0, lastMin: 0, chart: null,
                                stats: { healed: 0, relieved: 0, angry: 0, unattended: 0, self: 0, lewd: 0, cum: 0 } };
        for (var i = 0; i < beds; i++) data.beds.push(null);
        members.forEach(function (e, i) {
            if (!e._wetPatient) return;
            if (e._passiveStatesRaw !== undefined) e._passiveStatesRaw = undefined;
            e.refresh();
            INF.setHealth(e, e._wetPatient.health);
            data.all.push(e);
            if (i < beds) INF.putInBed(e, i, true);
            else data.queue.push(e);
        });
        data.nextArrival = rnd(INF.ARRIVE_GAP[0], INF.ARRIVE_GAP[1]);
        INF.active = true;
        INF.ending = false;
        INF.preloadAll();
        var st = IP.newState();
        IP.enter(a, 1, st);
        INF.idleArms(st);
        INF.syncPatient();
        IP.ensureBattleback();
        INF.layoutBeds();
        if (EX() && EX().onShiftStart) EX().onShiftStart(a);
        INF.updateLook();
        INF.narrate('start');
        INF.say('start');
        var first = INF.current();
        if (first) INF.patientSay(first, first._wetPatient.fake ? 'p_arrive_fake' : 'p_arrive');
    };

    INF.layoutBeds = function () {
        var d = INF.data;
        if (!d) return;
        var spot = 0;
        d.beds.forEach(function (e) {
            if (!e) { spot++; return; }
            var rh = Math.max(1, (e.enemy() && e.enemy().dataRowHeight) || 1);
            e._screenX = ENEMY_NAME_STARTING_X;
            e._screenY = INF.ROW_Y + INF.ROW_SPACING * (spot + rh - 1);
            e._enemySpotsId = spot;
            if (e._spriteEnemy) { e._spriteEnemy._homeY = e._screenY; e._spriteEnemy._homeX = e._screenX; if (e._spriteEnemy.updatePosition) e._spriteEnemy.updatePosition(); }
            spot += rh;
        });
    };
    INF.putInBed = function (e, bed, silent) {
        var p = e._wetPatient;
        p.bed = bed;
        INF.data.beds[bed] = e;
        if (e.isHidden && e.isHidden()) e.appear();
        INF.layoutBeds();
        if (!silent) {
            INF.narrate('arrive', e);
            INF.patientSay(e, p.fake ? 'p_arrive_fake' : 'p_arrive');
        }
    };
    INF.current = function () { var d = INF.data; return d ? d.beds[d.at] || null : null; };
    INF.patients = function () { return INF.data ? INF.data.beds.filter(function (e) { return !!e; }) : []; };
    INF.syncPatient = function () {
        var a = karryn(), st = a._wetInf;
        if (!st) return;
        var e = INF.current();
        st.patient = e ? e._wetPatient : null;
        if (st.patient) st.patient.woundLayers = INF.woundLayers(st.patient);
    };

    INF.preloadAll = function () {
        var files = {};
        INF.data.all.forEach(function (e) {
            var p = e._wetPatient, key = IP.cockKey(p), body = 'backa_' + p.race + '_' + p.bodySkin;
            var names = {
                1: [body, IP.SHADOW[p.race], 'sheet_over_body_' + p.race, 'sheet_over_body_' + p.race + '_erect_chin', 'chin_soft_' + key, 'chin_hard_' + key],
                2: [body, 'chin_hard_' + key, 'chin_hard_' + key + '_pussy', 'chin_hard_' + key + '_anal'],
                3: [body, IP.SHADOW[p.race], 'chin_hard_' + key]
            };
            [1, 2, 3].forEach(function (n) {
                IP.filesFor(n, names[n]).forEach(function (f) { files[n + '/' + f] = [n, f]; });
            });
        });
        IP.filesFor(1, ['right_alcohol', 'right_pills', 'right_ointment', 'right_ointmen_shadow', 'right_syringe',
                        'right_bandage', 'right_clipboardview', 'zaa_chin_soft_1', 'zaa_chin_hard_1', 'sheet_over_body_erect_chin'])
            .forEach(function (f) { files['1/' + f] = [1, f]; });
        Object.keys(files).forEach(function (k) {
            var x = files[k];
            try { ImageManager.loadTachie(x[1], 'img/karryn/' + IP.FOLDER[IP.POSE[x[0]]] + '/'); } catch (e) { }
        });
    };

    INF.lines = null;
    INF.loadLines = function () {
        if (INF.lines) return INF.lines;
        try { INF.lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'infirmary_lines.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] infirmary lines', e); INF.lines = {}; }
        return INF.lines;
    };
    INF.SLUT_LV = [60, 120, 180];
    INF.level = function () {
        var a = karryn(), s = a.getReactionScore ? a.getReactionScore() || 0 : 0;
        var lv = s >= VAR_DEF_RS_LV3_REQ ? 3 : s >= VAR_DEF_RS_LV2_REQ ? 2 : s >= VAR_DEF_RS_LV1_REQ ? 1 : 0;
        var slut = a.slutLvl || 0;
        lv = Math.max(lv, slut >= INF.SLUT_LV[2] ? 3 : slut >= INF.SLUT_LV[1] ? 2 : slut >= INF.SLUT_LV[0] ? 1 : 0);
        return Math.min(3, lv + (exHas('SLUT') ? 1 : 0));
    };
    INF.nature = function () {
        var N = WET.Nature;
        if (!N) return '';
        if (N.isProud()) return 'proud';
        if (N.isNympho() || N.isBroken()) return 'nympho';
        return '';
    };
    function byLevel(group) {
        if (!group) return [];
        if (Array.isArray(group)) return group;
        for (var l = INF.level(); l >= 0; l--) if (group[l] && group[l].length) return group[l];
        for (var u = INF.level() + 1; u <= 3; u++) if (group[u] && group[u].length) return group[u];
        return [];
    }
    function nameOf(e) { return e ? e.name() : 'the patient'; }
    function fill(text, e) {
        var p = e && e._wetPatient;
        return String(text).replace(/\{name\}/g, nameOf(e))
            .replace(/\{wound\}/g, p ? String(p.injury || 'injury').replace(/"/g, '') : 'injury')
            .replace(/\{bed\}/g, p ? String(p.bed + 1) : '1');
    }
    function log(text) { if (BattleManager._logWindow) BattleManager._logWindow.displayRemLine(text); }
    INF.log = log;
    INF.say = function (key, e) {
        var L = INF.loadLines(), nat = INF.nature(), pool = [], p = e && e._wetPatient;
        var tries = [];
        if (nat === 'proud' && WET.Nature && WET.Nature.crackRatio() >= 0.5) tries.push([key + '@cracked', 0.7]);
        if (nat) tries.push([key + '@' + nat, 0.75]);
        if (p && !p.fake && p.health < 40) tries.push([key + '@hurt', 0.5]);
        if (p && p.fake && p.examined) tries.push([key + '@fake', 0.5]);
        if (p) tries.push([key + '@' + p.race, 0.45]);
        for (var i = 0; i < tries.length && !pool.length; i++) {
            if (L[tries[i][0]] && Math.random() < tries[i][1]) pool = byLevel(L[tries[i][0]]);
        }
        if (!pool.length) pool = byLevel(L[key]);
        if (!pool.length) return;
        var rows = pick(pool);
        rows = Array.isArray(rows) ? rows : [rows];
        rows.forEach(function (r, i) {
            log('\\fb\\C[5]' + (i === 0 ? '"' : '') + fill(r, e) + (i === rows.length - 1 ? '"' : ''));
        });
    };
    INF.patientSay = function (e, key) {
        var L = INF.loadLines(), p = e && e._wetPatient;
        if (!p) return;
        var pool = [].concat(L[key + '@' + p.race] || [], L[key] || []);
        if (!pool.length) return;
        var rows = pick(pool);
        rows = Array.isArray(rows) ? rows : [rows];
        rows.forEach(function (r, i) {
            log((i === 0 ? '\\C[27]' + nameOf(e) + '\\C[0]: "' : '') + fill(r, e) + (i === rows.length - 1 ? '"' : ''));
        });
    };
    INF.narrate = function (key, e) {
        var L = INF.loadLines(), pool = byLevel(L['n_' + key]);
        if (!pool.length) return;
        var rows = pick(pool);
        rows = Array.isArray(rows) ? rows : [rows];
        rows.forEach(function (r) { log('\\C[8]' + fill(r, e) + '\\C[0]'); });
    };

    INF.lewdOK = function (a) {
        a = a || karryn();
        return {
            pet: !!(a.karrynCockPetSkillPassiveRequirement && a.karrynCockPetSkillPassiveRequirement()) || !!(a.karrynHandjobSkillPassiveRequirement && a.karrynHandjobSkillPassiveRequirement()),
            petDesire: !a.cockPettingCockDesireRequirement || a.cockDesire >= a.cockPettingCockDesireRequirement(true),
            hj: !!(a.karrynHandjobSkillPassiveRequirement && a.karrynHandjobSkillPassiveRequirement()),
            hjDesire: !a.handjobCockDesireRequirement || a.cockDesire >= a.handjobCockDesireRequirement(true),
            bj: !!(a.karrynBlowjobSkillPassiveRequirement && a.karrynBlowjobSkillPassiveRequirement()),
            bjDesire: (!a.blowjobMouthDesireRequirement || a.mouthDesire >= a.blowjobMouthDesireRequirement(true)) &&
                      (!a.blowjobCockDesireRequirement || a.cockDesire >= a.blowjobCockDesireRequirement(true)),
            pussy: !!(a.karrynPussySexSkillPassiveRequirement && a.karrynPussySexSkillPassiveRequirement()),
            pussyDesire: (!a.pussySexPussyDesireRequirement || a.pussyDesire >= a.pussySexPussyDesireRequirement(true)) &&
                         (!a.pussySexCockDesireRequirement || a.cockDesire >= a.pussySexCockDesireRequirement(true)),
            anal: !!(a.karrynAnalSexSkillPassiveRequirement && a.karrynAnalSexSkillPassiveRequirement()),
            analDesire: (!a.analSexButtDesireRequirement || a.buttDesire >= a.analSexButtDesireRequirement(true)) &&
                        (!a.analSexCockDesireRequirement || a.cockDesire >= a.analSexCockDesireRequirement(true)),
            wet: !!a.isWet
        };
    };
    INF.flirtOK = function (a) { return (a.slutLvl || 0) >= 40 || INF.nature() === 'nympho' || exHas('SLUT'); };
    INF.leanOK = function (a) { return (a.slutLvl || 0) >= 15 || INF.nature() === 'nympho' || INF.level() >= 1; };
    function hasKind(p, kind) { return (p.wounds || []).some(function (w) { return w.kind === kind; }); }

    var STAND_LEWD = ['tent', 'tip', 'handjob'];
    INF.show = function (d) {
        if (!INF.active || !INF.data) return false;
        var a = karryn(), st = a._wetInf, pose = st ? st.pose : 1, act = INF.data.act, ok = INF.lewdOK(a);
        var e = INF.current(), p = e && e._wetPatient, standFree = pose === 1 && !act, hands = pose === 1 && (!act || act === 'tip' || act === 'handjob');
        switch (d.key) {
            case 'breath': return !!INF.data.hold;
            case 'move': case 'rest': case 'end': case 'reassure': return standFree;
            case 'chart': case 'clean': case 'bandage': case 'ointment': case 'inject': case 'pills': return standFree && !!p;
            case 'sheet': return standFree && !!p && p.sheet;
            case 'cover': return standFree && !!p && !p.sheet;
            case 'flirt': return standFree && INF.flirtOK(a);
            case 'lean': return standFree && !!p && INF.leanOK(a);
            case 'look_eyes': return pose === 1 && !!p && !INF.data.hold && st.gazeMode !== 'eyes';
            case 'look_cock': return pose === 1 && !!p && !INF.data.hold && st.gazeMode !== 'cock' && (!p.sheet || p.erect);
            case 'tent': return pose === 1 && ok.pet && !!p && p.sheet && (!act || act === 'tent');
            case 'tip': return pose === 1 && ok.pet && !!p && !p.sheet && (!act || act === 'tip' || act === 'handjob');
            case 'handjob': return hands && ok.hj && !!p && !p.sheet;
            case 'hj_fast': case 'hj_squeeze': return pose === 1 && act === 'handjob';
            case 'blowjob': return hands && ok.bj && !!p && !p.sheet;
            case 'straddle': return hands && (ok.pussy || ok.anal) && !!p && !p.sheet;
            case 'stop': return (pose === 1 || pose === 3) && !!act && !INF.data.hold;
            case 'lick': case 'suck': case 'suck_hard': case 'swirl': case 'deepthroat': return pose === 3 && !INF.data.hold;
            case 'rub': case 'aside': return pose === 2 && st.body === 'normal' && !INF.data.hold;
            case 'grind': return pose === 2 && st.body === 'view' && !INF.data.hold;
            case 'take_pussy': return pose === 2 && ok.pussy && st.body === 'view' && !INF.data.hold;
            case 'take_anal': return pose === 2 && ok.anal && st.body === 'view' && !INF.data.hold;
            case 'ride': case 'bounce': case 'hips': case 'pull_out': return pose === 2 && (st.body === 'pussy' || st.body === 'anal') && !INF.data.hold;
            case 'dismount': return pose === 2 && (st.body === 'normal' || st.body === 'view') && !INF.data.hold;
        }
        return false;
    };
    INF.can = function (d) {
        if (!INF.show(d)) return false;
        var a = karryn(), e = INF.current(), p = e && e._wetPatient, ok = INF.lewdOK(a);
        var spent = !e || INF.stock(e) <= 0;
        switch (d.key) {
            case 'move': return INF.data.beds.length > 1;
            case 'chart': return true;
            case 'sheet': case 'cover': return true;
            case 'clean': return !p.sheet && hasKind(p, 'small');
            case 'bandage': return !p.sheet && hasKind(p, 'big');
            case 'ointment': return !p.sheet && p.health < 100;
            case 'inject': return p.examined && !p.injected && p.health < 100;
            case 'pills': return p.pills < 2;
            case 'reassure': return !!p;
            case 'rest': return a.hp < a.mhp || a.mp < a.mmp || !e;
            case 'end': return true;
            case 'flirt': return INF.patients().length > 0;
            case 'lean': return true;
            case 'look_eyes': return true;
            case 'look_cock': return INF.nature() !== 'proud' || INF.level() >= 1 || p.erect;
            case 'tent': return p.erect && ok.petDesire;
            case 'tip': return !spent && ok.petDesire;
            case 'handjob': return !spent && ok.hjDesire && (p.erect || ok.petDesire);
            case 'hj_fast': case 'hj_squeeze': return !spent;
            case 'blowjob': return !spent && p.erect && ok.bjDesire;
            case 'straddle': return !spent && ok.hjDesire;
            case 'lick': case 'suck': case 'suck_hard': case 'swirl': case 'deepthroat': return !spent;
            case 'rub': case 'grind': return !spent;
            case 'aside': return true;
            case 'take_pussy': return !spent && p.erect && ok.pussyDesire && (ok.wet || INF.nature() === 'nympho');
            case 'take_anal': return !spent && p.erect && ok.analDesire;
            case 'ride': case 'bounce': case 'hips': return !spent;
            case 'pull_out': case 'dismount': case 'stop': case 'breath': return true;
        }
        return true;
    };

    var _skills = Game_Actor.prototype.skills;
    Game_Actor.prototype.skills = function () {
        var list = _skills.apply(this, arguments);
        if (INF.active && this.actorId() === ACTOR_KARRYN_ID) {
            list = list.concat(INF.SKILLS.filter(INF.show).map(function (d) { return $dataSkills[d.id]; }));
        }
        return list;
    };
    var _addedSkillTypes = Game_Actor.prototype.addedSkillTypes;
    Game_Actor.prototype.addedSkillTypes = function () {
        var t = _addedSkillTypes.apply(this, arguments);
        if (INF.active && this.actorId() === ACTOR_KARRYN_ID && this.actionPhase && t.indexOf(INF.STYPE) < 0) t = t.concat([INF.STYPE]);
        return t;
    };
    var _addSkillCommands = Window_ActorCommand.prototype.addSkillCommands;
    Window_ActorCommand.prototype.addSkillCommands = function () {
        if (INF.active && this._actor && this._actor.actionPhase) {
            this.addCommand(INF.STYPE_NAME, 'skill', true, INF.STYPE);
            return;
        }
        return _addSkillCommands.apply(this, arguments);
    };
    var _canUse = Game_BattlerBase.prototype.canUse;
    Game_BattlerBase.prototype.canUse = function (item) {
        var d = item && INF.byId[item.id];
        if (d) return INF.active && INF.can(d);
        if (item && item.id === INF.PATIENT_SKILL) return INF.active;
        return _canUse.apply(this, arguments);
    };
    var _skillWindowMakeItemList = Window_SkillList.prototype.makeItemList;
    Window_SkillList.prototype.makeItemList = function () {
        _skillWindowMakeItemList.apply(this, arguments);
        if (INF.active && this._stypeId === INF.STYPE && this._data) {
            var rank = function (s) { var i = INF.ORDER.indexOf(INF.byId[s.id].key); return i < 0 ? 999 + INF.SKILLS.indexOf(INF.byId[s.id]) : i; };
            this._data = this._data.filter(function (s) { return s && INF.byId[s.id]; })
                .sort(function (x, y) { return rank(x) - rank(y); });
        }
    };
    var _enemySelect = Window_BattleEnemy.prototype.refresh;
    Window_BattleEnemy.prototype.refresh = function () {
        _enemySelect.apply(this, arguments);
        if (INF.active && this._enemies) {
            var cur = INF.current();
            var others = this._enemies.filter(function (e) { return e !== cur && e._wetPatient && !e._wetPatient.done; });
            if (others.length) { this._enemies = others; Window_Selectable.prototype.refresh.call(this); }
        }
    };

    function gain(battler, ratio) {
        if (ratio <= 0) return;
        battler.gainPleasure(Math.max(1, Math.round(battler.orgasmPoint() * ratio * (0.85 + Math.random() * 0.3))));
    }
    function gainPatient(e, ratio) {
        if (!e || INF.stock(e) <= 0) return;
        gain(e, ratio * INF.PACE * exMult('patientMult') * (e._wetPatient.fake ? 1.1 : 1) * (e._wetPatient.lust || 1));
        INF.updateErect(e);
    }
    function gainKarryn(ratio) { gain(karryn(), ratio * 0.8 * exMult('karrynMult')); }
    INF.gainPatient = gainPatient;
    INF.gainKarryn = gainKarryn;
    INF.setHealth = function (e, v) {
        var p = e._wetPatient;
        p.health = clamp(Math.round(v), 1, 100);
        if (e.mhp > 0) e.setHp(Math.max(1, Math.round(e.mhp * p.health / 100)));
    };
    INF.closeWound = function (e, kind) {
        var p = e._wetPatient, i = -1;
        for (var k = 0; k < p.wounds.length; k++) if (!kind || p.wounds[k].kind === kind) { i = k; break; }
        if (i < 0) return null;
        var w = p.wounds.splice(i, 1)[0];
        INF.records().wounds++;
        return w;
    };
    INF.syncWounds = function (e, prefer) {
        var p = e._wetPatient;
        if (!p.woundCount) return;
        var range = Math.max(1, 100 - p.startHealth);
        var allowed = Math.ceil(p.woundCount * (100 - p.health) / range);
        while (p.wounds.length > allowed) {
            if (!INF.closeWound(e, prefer) && !INF.closeWound(e, 'small')) INF.closeWound(e, null);
        }
    };
    function heal(e, v, prefer) {
        INF.setHealth(e, e._wetPatient.health + Math.round(v * (v > 0 ? e._wetPatient.healMult || 1 : 1)));
        INF.syncWounds(e, prefer);
    }
    INF.heal = heal;
    function contact(e, kind) {
        var p = e._wetPatient, a = karryn();
        if (p.contact[kind]) return;
        p.contact[kind] = true;
        try {
            if (!p.contact.any) { p.contact.any = true; a.addEnemySexualPartner(e); }
            if (kind === 'pet') a.addToActorCockPettedRecord(true, true);
            if (kind === 'hj') a.addToActorHandjobRecord(true, e, true);
            if (kind === 'bj') a.addToActorBlowjobRecord(true, e, true);
            if (kind === 'pussy') a.addToActorPussyFuckedRecord(true, e, true);
            if (kind === 'anal') a.addToActorAnalFuckedRecord(true, e, true);
        } catch (err) { console.error('[W.E.T] infirmary record', err); }
    }
    INF.seExists = {};
    INF.hasSe = function (name) {
        if (INF.seExists[name] === undefined) {
            var dir = path.join(path.dirname(process.mainModule.filename), 'audio', 'se');
            INF.seExists[name] = ['.ogg', '.rpgmvo', '.m4a'].some(function (ext) { return fs.existsSync(path.join(dir, name + ext)); }) ||
                !!(WET.findOverride && WET.findOverride('audio/se/' + name + '.ogg'));
        }
        return INF.seExists[name];
    };
    function se(name, volume) {
        if (Array.isArray(name)) name = pick(name);
        if (name && INF.hasSe(name)) AudioManager.playSe({ name: name, pan: 0, pitch: 90 + Math.randomInt(20), volume: volume || 80 });
    }
    INF.se = se;
    INF.SE = { sheet: 'Wind1', bandage: 'Equip1', clean: 'Water1', inject: 'Heal3', pills: 'Item1', ointment: 'Absorb1',
               thrust: '+Sex01', deep: '+Sex02_Close', insertPussy: 'X_Insert02', insertAnal: 'X_Insert01', cum: '+Bukkake1',
               suck: ['X_Fellatio01', 'X_Fellatio02', 'X_Fellatio03'], suckHard: ['X_Fellatio04', 'X_Fellatio05', 'X_Fellatio06'],
               wet: ['+Mucus01', '+Mucus02', '+Mucus03'], swallow: '++K_Gokkun01' };

    INF.idleArms = function (st, bias) {
        var lv = INF.level(), nat = INF.nature();
        var lefts = nat === 'proud' ? ['abovebreast', 'hip', 'hip'] : lv >= 2 || nat === 'nympho' ? ['abovebreast', 'hip', 'onbed', 'onbed'] : lv >= 1 ? ['abovebreast', 'abovebreast', 'hip', 'onbed'] : ['abovebreast', 'abovebreast', 'hip'];
        if (bias === 'talk') lefts = lefts.concat(['hip', 'hip']);
        else if (bias === 'wait') lefts = lefts.concat(['abovebreast', 'abovebreast']);
        st.left = pick(lefts);
        st.right = 'clipboard';
    };
    function closeChart() { if (INF.data) INF.data.chart = null; }

    INF.karrynAct = function (user, key, target) {
        if (!INF.active || !INF.data) return 0;
        var d = INF.data, a = karryn(), st = a._wetInf, e = INF.current(), p = e && e._wetPatient, def = INF.byKey[key];
        d.lastMin = def ? def.min : 0;
        if (def && def.work && d.lastMin > 1 && EX() && EX().triage && EX().triage()) d.lastMin--;
        st.situation = null;
        INF.rollGaze(st);
        if (key !== 'chart') closeChart();
        if (!d.act && st.pose === 1) {
            st.anim = 'idle';
            if (def && def.work && key !== 'chart' && key !== 'move') INF.idleArms(st, key === 'reassure' || key === 'flirt' ? 'talk' : 'wait');
        }
        var lv = INF.level(), proud = INF.nature() === 'proud', R = INF.records();
        switch (key) {
            case 'move':
                var to = d.moveTo;
                d.moveTo = null;
                if (to === null || to === undefined || to < 0 || to >= d.beds.length) to = target && target._wetPatient ? target._wetPatient.bed : -1;
                if (to < 0) { to = (d.at + 1) % d.beds.length; }
                d.at = to;
                st.gazeMode = null;
                INF.idleArms(st);
                INF.syncPatient();
                e = INF.current();
                INF.narrate('move', e);
                if (e) { INF.say('greet', e); if (Math.random() < 0.5) INF.patientSay(e, e._wetPatient.fake ? 'p_greet_fake' : 'p_greet'); }
                break;
            case 'chart':
                st.right = 'chart'; st.left = 'abovebreast';
                p.examined = true;
                R.charts++;
                d.chart = e; d.chartAt = 0;
                gainPatient(e, 0.02);
                INF.say(p.fake ? 'chart_fake' : 'chart', e);
                break;
            case 'sheet':
                se(INF.SE.sheet, 70);
                p.sheet = false; p.sheetCum = false; st.right = 'clipboard';
                if (p.erect) { INF.hit('cock', 1.4); st.situation = 'surprise'; a.gainCockDesire(proud ? 2 : 5); gainKarryn(0.02); INF.say('sheet_erect', e); }
                else INF.say('sheet', e);
                break;
            case 'cover':
                se(INF.SE.sheet, 60);
                p.sheet = true; st.right = 'clipboard';
                p.patience = clamp(p.patience + 10, 0, 100);
                e.gainPleasure(-Math.round(e.orgasmPoint() * 0.05));
                INF.updateErect(e);
                INF.say('cover', e);
                break;
            case 'clean':
                st.right = 'alcohol';
                se(INF.SE.clean, 60);
                var cw = INF.closeWound(e, 'small');
                heal(e, (p.fake ? 4 : 10) * exMult('healMult'), 'small');
                R.clean++;
                INF.say('clean', e);
                if (cw) INF.log('\\C[11]' + cw.name + ' cleaned.\\C[0]');
                if (Math.random() < 0.4) INF.patientSay(e, 'p_ouch');
                break;
            case 'bandage':
                st.right = 'bandage';
                se(INF.SE.bandage, 60);
                var bw = INF.closeWound(e, 'big');
                heal(e, (p.fake ? 6 : p.examined ? 26 : 18) * exMult('healMult'), 'big');
                gainPatient(e, 0.02 + (lv >= 2 ? 0.03 : 0));
                R.bandage++;
                INF.say('bandage', e);
                if (bw) INF.log('\\C[11]' + bw.name + ' bandaged.\\C[0]');
                break;
            case 'ointment':
                st.right = 'ointment'; st.anim = 'ointment';
                se(INF.SE.ointment, 55);
                heal(e, (p.fake ? 5 : 14) * exMult('healMult'), 'big');
                gainPatient(e, 0.05); gainKarryn(0.01);
                p.patience = clamp(p.patience + 8, 0, 100);
                R.ointment++;
                INF.say('ointment', e);
                break;
            case 'inject':
                st.right = 'syringe';
                se(INF.SE.inject, 70);
                p.injected = true;
                heal(e, (p.fake ? 8 : 35) * exMult('healMult'));
                p.patience = clamp(p.patience - (exHas('GENTLE') ? 0 : 12), 0, 100);
                if (EX() && EX().aphrodisiacShot && EX().aphrodisiacShot()) { gainPatient(e, 0.3); INF.narrate('aphro', e); }
                R.inject++;
                INF.say('inject', e);
                INF.patientSay(e, 'p_ouch');
                break;
            case 'pills':
                st.right = 'pills';
                se(INF.SE.pills, 60);
                p.pills++;
                heal(e, (p.fake ? 2 : 6) * exMult('healMult'));
                p.patience = clamp(p.patience + 25, 0, 100);
                R.pills++;
                INF.say('pills', e);
                break;
            case 'reassure':
                st.right = 'ok';
                p.patience = clamp(p.patience + 35 * exMult('reassureMult'), 0, 100);
                if (lv >= 2) gainPatient(e, 0.03);
                R.reassure++;
                INF.say('reassure', e);
                break;
            case 'rest':
                INF.idleArms(st);
                a.gainHp(Math.round(a.mhp * 0.25)); a.gainMp(Math.round(a.mmp * 0.15));
                a.gainPleasure(-Math.round(a.orgasmPoint() * 0.1));
                INF.say('rest');
                break;
            case 'end':
                INF.say('end_shift');
                INF.finishShift('early');
                return 0;
            case 'flirt':
                st.right = 'vulgar'; st.situation = 'wink';
                INF.patients().forEach(function (x) {
                    gainPatient(x, 0.06); x._wetPatient.patience = clamp(x._wetPatient.patience + 12, 0, 100);
                });
                gainKarryn(0.02);
                a.gainMouthDesire(3);
                R.flirt++;
                INF.say('flirt', e);
                if (WET.Nature && WET.Nature.isProud()) WET.Nature.crack(0.3);
                break;
            case 'lean':
                st.left = 'onbed'; st.right = 'clipboard';
                gainPatient(e, 0.07); gainKarryn(0.01);
                p.patience = clamp(p.patience + 15, 0, 100);
                a.gainBoobsDesire(3);
                INF.say('lean', e);
                break;
            case 'tent':
                d.act = 'tent'; st.anim = 'tent'; st.right = 'tent'; st.left = 'onbed';
                contact(e, 'pet');
                gainPatient(e, 0.08); gainKarryn(0.02);
                heal(e, INF.LEWD_HEAL.tent);
                a.gainCockDesire(3);
                R.tent++;
                INF.say('tent', e);
                break;
            case 'tip':
                d.act = 'tip'; st.anim = 'tip'; st.right = 'tip'; st.left = 'onbed';
                contact(e, 'pet');
                gainPatient(e, 0.09); gainKarryn(0.02);
                heal(e, INF.LEWD_HEAL.tip);
                a.gainCockDesire(4);
                R.tip++;
                INF.say('tip', e);
                break;
            case 'handjob':
            case 'hj_fast':
            case 'hj_squeeze':
                if (d.act !== 'handjob') R.handjob++;
                d.act = 'handjob'; st.right = 'handjob'; st.left = 'onbed';
                st.anim = key === 'handjob' ? 'hj_slow' : key;
                contact(e, 'hj');
                var hjv = { handjob: 0.12, hj_fast: 0.18, hj_squeeze: 0.15 }[key];
                gainPatient(e, hjv * exMult('handjobMult'));
                gainKarryn(key === 'hj_fast' ? 0.04 : 0.03);
                if (key === 'hj_squeeze') p.squeezed = (p.squeezed || 0) + 1;
                heal(e, INF.LEWD_HEAL.handjob);
                a.gainCockDesire(key === 'hj_fast' ? 6 : 4);
                se(INF.SE.wet, key === 'hj_fast' ? 70 : 50);
                INF.say(key, e);
                break;
            case 'blowjob':
                d.act = 'suck'; st.suck = 'lick'; st.anim = 'lick';
                IP.enter(a, 3, st);
                contact(e, 'bj');
                gainPatient(e, 0.08); gainKarryn(0.03);
                a.gainMouthDesire(5);
                R.blowjob++;
                INF.narrate('blowjob', e);
                INF.say('blowjob', e);
                break;
            case 'lick':
            case 'suck':
            case 'suck_hard':
            case 'swirl':
            case 'deepthroat':
                st.suck = key === 'lick' ? 'lick' : key === 'swirl' ? 'swirl' : key === 'suck' ? 'suck1' : 'suck2';
                st.anim = key === 'lick' ? 'lick' : key === 'swirl' ? 'swirl' : key === 'suck' ? 'suck1' : key === 'suck_hard' ? 'suck2' : 'deep';
                var bv = { lick: 0.07, suck: 0.12, suck_hard: 0.17, swirl: 0.15, deepthroat: 0.2 }[key];
                gainPatient(e, bv * exMult('blowjobMult')); gainKarryn(key === 'deepthroat' ? 0.05 : 0.03);
                heal(e, INF.LEWD_HEAL.suck);
                a.gainMouthDesire(key === 'lick' ? 3 : 5);
                if (key === 'deepthroat') { st.situation = 'surprise'; a.gainHp(-Math.round(a.mhp * 0.01)); }
                se(key === 'lick' ? INF.SE.wet : key === 'suck' ? INF.SE.suck : INF.SE.suckHard, key === 'lick' ? 50 : 75);
                INF.say(key, e);
                break;
            case 'straddle':
                d.act = 'cowgirl'; st.body = EX() && EX().noPanties && EX().noPanties() ? 'view' : 'normal'; st.anim = 'idle';
                IP.enter(a, 2, st);
                gainPatient(e, 0.06); gainKarryn(0.03);
                a.gainButtDesire(3);
                R.cowgirl++;
                INF.narrate('straddle', e);
                INF.say('straddle', e);
                break;
            case 'rub':
                st.anim = 'grind';
                gainPatient(e, 0.08 * exMult('rideMult')); gainKarryn(0.03);
                heal(e, INF.LEWD_HEAL.grind);
                a.gainButtDesire(3);
                INF.say('rub', e);
                break;
            case 'aside':
                st.body = 'view'; st.anim = 'idle';
                gainPatient(e, 0.04);
                a.gainPussyDesire(3);
                INF.say('aside', e);
                break;
            case 'grind':
                st.body = 'view'; st.anim = 'grind';
                gainPatient(e, 0.11 * exMult('rideMult')); gainKarryn(0.05);
                heal(e, INF.LEWD_HEAL.grind);
                a.gainPussyDesire(4); a.gainButtDesire(3);
                st.wet = true;
                INF.say('grind', e);
                break;
            case 'take_pussy':
            case 'take_anal':
                var hole = key === 'take_anal' ? 'anal' : 'pussy';
                st.body = hole; st.anim = 'ride_slow';
                se(hole === 'anal' ? INF.SE.insertAnal : INF.SE.insertPussy, 100);
                contact(e, hole);
                if (hole === 'pussy') R.pussy++; else R.anal++;
                gainPatient(e, 0.1 * exMult('rideMult')); gainKarryn(0.08);
                if (hole === 'pussy') a.gainPussyDesire(6); else a.gainButtDesire(6);
                st.situation = 'surprise';
                INF.narrate('insert_' + hole, e);
                INF.say('insert_' + hole, e);
                break;
            case 'ride':
            case 'bounce':
            case 'hips':
                st.anim = key === 'ride' ? 'ride_slow' : key;
                var rv = { ride: 0.13, bounce: 0.2, hips: 0.1 }[key], kv = { ride: 0.08, bounce: 0.12, hips: 0.1 }[key];
                gainPatient(e, rv * exMult('rideMult')); gainKarryn(kv);
                heal(e, INF.LEWD_HEAL.ride);
                if (st.body === 'pussy') a.gainPussyDesire(5); else a.gainButtDesire(5);
                se(key === 'bounce' ? INF.SE.deep : INF.SE.thrust, key === 'hips' ? 55 : 85);
                INF.say(key + '_' + st.body, e);
                break;
            case 'pull_out':
                st.body = 'view'; st.anim = 'grind';
                INF.say('pull_out', e);
                break;
            case 'dismount':
                INF.backToWork('dismount');
                INF.say('dismount', e);
                break;
            case 'stop':
                INF.backToWork('stop');
                INF.say('stop', e);
                break;
            case 'breath':
                a.gainPleasure(-Math.round(a.orgasmPoint() * 0.03));
                break;
            case 'look_eyes':
                st.gazeMode = 'eyes';
                p.patience = clamp(p.patience + 6, 0, 100);
                if (lv >= 2) gainPatient(e, 0.02);
                INF.say('look_eyes', e);
                if (Math.random() < 0.5) INF.patientSay(e, 'p_eyes');
                break;
            case 'look_cock':
                st.gazeMode = 'cock';
                gainPatient(e, p.sheet ? 0.03 : 0.05);
                a.gainCockDesire(proud ? 1 : 3);
                gainKarryn(0.01);
                INF.say(p.sheet ? 'look_tent' : 'look_cock', e);
                if (Math.random() < 0.6) INF.patientSay(e, 'p_stared');
                if (WET.Nature && WET.Nature.isProud()) WET.Nature.crack(0.15);
                break;
        }
        INF.motionFor(key, st, p);
        if (d.act && e) { p.lewd++; d.stats.lewd++; }
        INF.afterAct(e);
        return 0;
    };

    INF.backToWork = function () {
        var a = karryn(), st = a._wetInf, d = INF.data;
        if (!st || !d) return;
        d.act = null; d.hold = false;
        st.body = 'normal'; st.suck = 'suck1'; st.anim = 'idle';
        INF.idleArms(st);
        if (st.pose !== 1) IP.enter(a, 1, st);
    };

    INF.patientAct = function (enemy) {
        if (!INF.active || !INF.data) return 0;
        var p = enemy._wetPatient, d = INF.data;
        if (!p || p.done || p.bed < 0 || p.cumming) return 0;
        var here = enemy === INF.current(), st = karryn()._wetInf;
        if (here && d.act && !d.hold) {
            switch (d.act) {
                case 'tent': case 'tip': gainPatient(enemy, 0.04); gainKarryn(0.01); INF.narrate('p_' + d.act, enemy); break;
                case 'handjob': gainPatient(enemy, 0.05); gainKarryn(0.015); INF.narrate('p_handjob', enemy); break;
                case 'suck': gainPatient(enemy, 0.06); gainKarryn(0.02); se(INF.SE.suck, 55); INF.narrate('p_suck', enemy); break;
                case 'cowgirl':
                    if (st.body === 'pussy' || st.body === 'anal') {
                        gainPatient(enemy, 0.08); gainKarryn(0.08);
                        se(INF.SE.thrust, 70);
                        INF.narrate('p_thrust', enemy);
                    } else { gainPatient(enemy, 0.04); gainKarryn(0.03); INF.narrate('p_grind', enemy); }
                    break;
            }
            if (Math.random() < 0.45) INF.say('snd_' + (d.act === 'cowgirl' ? (st.body === 'pussy' || st.body === 'anal' ? 'thrust' : 'grind') : d.act), enemy);
            else if (karryn().pleasure >= karryn().orgasmPoint() * 0.6 && Math.random() < 0.3) INF.say('snd_moan', enemy);
            INF.hit(d.act === 'cowgirl' ? 'butt' : d.act === 'suck' ? 'breast' : d.act === 'tent' ? 'tent' : 'cock', 0.45);
            if (Math.random() < 0.35) INF.patientSay(enemy, 'p_lewd');
        } else if (here && !d.act) {
            if (p.erect && !p.sheet && INF.level() >= 1 && Math.random() < 0.35) INF.patientSay(enemy, 'p_hard');
            else if (!p.fake && p.health < 40 && Math.random() < 0.35) INF.patientSay(enemy, 'p_hurt');
            else if (Math.random() < 0.2) INF.patientSay(enemy, p.fake ? 'p_greet_fake' : 'p_talk');
            if (st.pose === 1 && INF.level() >= 2) gainPatient(enemy, 0.02);
        } else if (!here) {
            if (p.patience < 30 && Math.random() < 0.45) INF.patientSay(enemy, 'p_impatient');
            else if (p.erect && Math.random() < 0.2) INF.patientSay(enemy, 'p_horny');
            if (karryn().isAroused && karryn().isAroused()) gainPatient(enemy, 0.01);
        }
        INF.afterAct(enemy);
        return 0;
    };

    INF.afterAct = function () {
        if (!INF.active) return;
        INF.patients().forEach(function (x) {
            var p = x._wetPatient;
            if (p.done) return;
            INF.updateErect(x);
            if (p.justErect) {
                p.justErect = false;
                if (x === INF.current()) INF.narrate(p.sheet ? 'tent_rise' : 'erect', x);
            }
            if (INF.ready(x) && INF.stock(x) > 0 && !p.cumming) INF.ejaculate(x);
        });
        INF.updateLook();
        INF.moan();
    };

    INF.CUT_ACT = { mouth: 'mouth', body: 'body', pussy: 'pussyCum', anal: 'analCum' };
    INF.cutType = function (p, kind) { return INF.CUT_ACT[kind] || null; };
    INF.cutIn = function (p, kind) {
        var act = INF.cutType(p, kind);
        if (!act || ConfigManager.remCutinsDisabled) return;
        var id = WET.CutIn.resolve(act, { race: p.race, style: p.style, skin: p.skin });
        if (id === undefined) return;
        var r = WET.CutIn.play(id);
        if (!r.shown) return;
        var frames = Math.max(typeof CUTIN_DEFAULT_DURATION !== 'undefined' ? CUTIN_DEFAULT_DURATION : 35, WET.CutIn.moveFrames()) + INF.CUTIN_TAIL;
        INF.cutInEnd = Date.now() + Math.min(INF.CUTIN_MAX_MS, Math.max(INF.CUTIN_MIN_MS, Math.round(frames * 1000 / 60) + INF.CUTIN_HOLD_MS));
    };
    INF.CUTIN_TAIL = 24;
    INF.CUTIN_MAX_MS = 6000;
    INF.CUTIN_MIN_MS = 2800;
    INF.CUTIN_HOLD_MS = 1600;
    INF.cutInEnd = 0;
    INF.cutInPlaying = function () { return INF.cutInEnd > Date.now(); };
    INF.endCutIn = function () {
        INF.cutInEnd = 0;
        var a = karryn();
        if (a && a.hasTachieCutInOnScreen()) a.resetCutIn();
    };
    var _clearLog = BattleManager.actionClearBattleLog;
    BattleManager.actionClearBattleLog = function () {
        if (INF.active && INF.cutInPlaying()) return false;
        return _clearLog.apply(this, arguments);
    };
    var _logBusy = Window_BattleLog.prototype.isBusy;
    Window_BattleLog.prototype.isBusy = function () {
        if (INF.active && INF.cutInPlaying()) return true;
        return _logBusy.apply(this, arguments);
    };
    INF.cutQueue = [];
    INF.afterCutIn = function (fn) { INF.cutQueue.push(fn); INF.flushCutIn(); };
    INF.flushCutIn = function () {
        var a = karryn();
        if (!INF.cutQueue.length) return;
        if (!INF.active) { INF.cutQueue = []; return; }
        if (a.hasTachieCutInOnScreen && a.hasTachieCutInOnScreen()) return;
        var q = INF.cutQueue;
        INF.cutQueue = [];
        q.forEach(function (fn) { try { fn(); } catch (e) { console.error('[W.E.T] infirmary after cut-in', e); } });
        INF.updateLook();
    };
    INF.pending = 0;
    INF.later = function (ms, fn) {
        INF.pending++;
        setTimeout(function () {
            INF.pending = Math.max(0, INF.pending - 1);
            if (!INF.active) return;
            try { fn(); } catch (e) { console.error('[W.E.T] infirmary timer', e); }
            INF.updateLook();
        }, ms);
    };

    INF.ejaculate = function (e) {
        var a = karryn(), st = a._wetInf, p = e._wetPatient, d = INF.data;
        var here = e === INF.current() && !!d.act;
        var range = INF.ML[p.race] || [20, 40];
        var ml = Math.round((e._ejaculationVolume || rnd(range[0], range[1])) * exMult('mlMult') * (1 + 0.15 * Math.min(3, p.squeezed || 0)));
        p.cumming = true;
        e._ejaculationStock = Math.max(0, INF.stock(e) - 1);
        e._ejaculationCount = (e._ejaculationCount || 0) + 1;
        var where = 'self';
        if (here) {
            if (d.act === 'suck') where = Math.random() < (INF.nature() === 'nympho' ? 0.75 : INF.nature() === 'proud' ? 0.3 : st.anim === 'deep' ? 0.9 : 0.55) ? 'mouth' : 'face';
            else if (d.act === 'cowgirl') where = st.body === 'pussy' ? 'pussy' : st.body === 'anal' ? 'anal' : 'butt';
            else if (d.act === 'tent') where = 'sheet';
            else { var r = Math.random(); where = r < 0.35 ? 'face' : r < 0.8 ? 'boobs' : 'cock'; }
        }
        else if (INF.passiveWhere) where = INF.passiveWhere(e) || 'self';
        se(INF.SE.cum, here ? 90 : 60);
        var kind = where === 'mouth' ? 'mouth' : where === 'pussy' ? 'pussy' : where === 'anal' ? 'anal' : 'body';
        if (here || e === INF.current()) INF.cutIn(p, kind);
        try {
            if (where === 'mouth') { a.increaseLiquidSwallow(ml); a.addToActorSwallowRecord(true, e, true); INF.records().swallow++; }
            else if (where === 'face') { a.increaseLiquidBukkakeFace(ml); a.addToActorBukkakeTotalRecord(true, e, true); INF.records().facial++; }
            else if (where === 'boobs') { a.increaseLiquidBukkakeLeftBoob(Math.ceil(ml / 2)); a.increaseLiquidBukkakeRightBoob(Math.floor(ml / 2)); a.addToActorBukkakeTotalRecord(true, e, true); }
            else if (where === 'butt') { a.increaseLiquidBukkakeButtTopLeft(Math.ceil(ml / 2)); a.increaseLiquidBukkakeButtTopRight(Math.floor(ml / 2)); a.addToActorBukkakeTotalRecord(true, e, true); }
            else if (where === 'pussy') { a.increaseLiquidCreampiePussy(ml); a.addToActorPussyCreampieRecord(true, e, true); INF.records().creampie++; }
            else if (where === 'anal') { a.increaseLiquidCreampieAnal(ml); a.addToActorAnalCreampieRecord(true, e, true); INF.records().creampie++; }
        } catch (err) { console.error('[W.E.T] infirmary cum record', err); }
        WET.recordCumML(a, where, ml);
        INF.narrate((!here && (where === 'face' || where === 'boobs') ? 'cum_passive_' : 'cum_') + where, e);
        if (here || where === 'sheet') INF.say('cum_' + where, e);
        if (!here && INF.passiveCum && where !== 'self') INF.passiveCum(e, where);
        INF.patientSay(e, 'p_cum');
        if (here && where !== 'sheet' && where !== 'cock') {
            var voice = { mouth: 'karryn_ejaculate_swallow', face: 'karryn_ejaculate_face', boobs: 'karryn_ejaculate_bukkake', butt: 'karryn_ejaculate_bukkake',
                          pussy: 'karryn_ejaculate_pussy', anal: 'karryn_ejaculate_anal' }[where];
            INF.voice(voice);
        }
        p.came++; p.relieved = true; p.cumOnCock = true; p.limp = false;
        INF.hit(p.sheet ? 'tent' : st.pose === 2 ? 'butt' : 'cock', 1.6);
        if (EX() && EX().sampleGold) d.sampleGold = (d.sampleGold || 0) + EX().sampleGold();
        if (p.sheet) p.sheetCum = true;
        p.patience = 100;
        heal(e, INF.RELIEF_HEAL * exMult('reliefHealMult'));
        d.stats.cum++;
        e.setPleasure(0);
        var spent = INF.stock(e) <= 0;
        if (!spent) p.keepHard = true;
        if (EX() && EX().onCum) EX().onCum(a, e, where);
        if (here) d.hold = true;
        INF.afterCutIn(function () {
            if (!INF.active) return;
            if (!here) {
                var seen = e === INF.current() && st.pose === 1 && !d.act;
                if (spent && seen) { d.hold = true; INF.later(INF.HOLD_MS.standing, function () { INF.goLimp(e, 'self'); }); return; }
                p.cumming = false;
                if (spent) INF.discharge(e, 'self');
                else if (seen) INF.stillHard(e);
                return;
            }
            if (d.act === 'suck') {
                st.anim = 'idle'; st.suck = 'suck1'; st.situation = where === 'mouth' ? 'swallow' : 'facial';
                INF.later(INF.HOLD_MS.suck * 0.45, function () { INF.say(where === 'mouth' ? 'after_mouth' : 'after_face', e); });
                INF.later(INF.HOLD_MS.suck, function () { finishCum(e, spent); });
            } else if (d.act === 'cowgirl') {
                INF.later(INF.HOLD_MS.cowgirl, function () {
                    if (st.pose === 2) { st.body = 'view'; st.anim = 'grind'; }
                    INF.say('after_inside', e);
                    if (spent) INF.later(INF.HOLD_MS.standing, function () { finishCum(e, true); });
                    else finishCum(e, false);
                });
            } else {
                INF.later(INF.HOLD_MS.standing, function () { finishCum(e, spent); });
            }
        });
    };
    function finishCum(e, spent) {
        var d = INF.data, p = e._wetPatient;
        p.keepHard = !spent;
        if (spent) {
            if (d.act) INF.backToWork('cum');
            INF.goLimp(e, 'relieved');
            return;
        }
        p.cumming = false;
        d.hold = false;
        INF.updateErect(e);
        if (d.act === 'suck' || d.act === 'tip' || d.act === 'tent') INF.backToWork('cum');
        INF.stillHard(e);
        INF.updateLook();
    }
    INF.stillHard = function (e) {
        if (e !== INF.current()) return;
        INF.narrate('still_hard', e);
        if (Math.random() < 0.6) INF.say('still_hard', e);
    };
    INF.goLimp = function (e, outcome) {
        var d = INF.data, p = e._wetPatient, st = karryn()._wetInf;
        if (!d || p.done) return;
        p.cumming = false; p.keepHard = false; p.limp = true;
        d.hold = true;
        INF.updateErect(e);
        if (st && st.pose === 1 && e === INF.current() && !d.act) { st.right = 'clipboard'; st.anim = 'idle'; }
        INF.narrate('limp', e);
        INF.later(INF.HOLD_MS.limp * 0.4, function () { if (!p.done && e === INF.current()) INF.say('limp', e); });
        INF.later(INF.HOLD_MS.limp, function () {
            d.hold = false;
            INF.discharge(e, outcome || 'relieved');
            INF.updateLook();
        });
    };

    INF.voiceFiles = null;
    INF.voice = function (prefix) {
        var lang = ConfigManager.remVoiceLanguage === RemLanguageEN ? '_en.' : '_jp.';
        if (!INF.voiceFiles) {
            try { INF.voiceFiles = fs.readdirSync(path.join(path.dirname(process.mainModule.filename), 'audio', 'voice')); }
            catch (e) { INF.voiceFiles = []; }
        }
        var order = [];
        for (var lv = INF.level(); lv >= 0; lv--) order.push(lv);
        for (var up = INF.level() + 1; up <= 3; up++) order.push(up);
        for (var i = 0; i < order.length; i++) {
            var head = prefix + '_exp' + order[i] + '_';
            var list = INF.voiceFiles.filter(function (f) { return f.indexOf(head) === 0 && f.indexOf(lang) > 0; });
            if (list.length) { var f = pick(list); AudioManager.playVoice({ name: f.slice(0, f.lastIndexOf('.')), pan: 0, pitch: 100, volume: 100 }); return; }
        }
    };
    INF.moanFiles = null;
    INF.moan = function () {
        var d = INF.data, a = karryn(), st = a._wetInf;
        if (!d || !st) return;
        var kind = d.act === 'suck' ? 'fera' : d.act === 'cowgirl' && (st.body === 'pussy' || st.body === 'anal') ? 'sex'
            : d.act && INF.level() >= 1 ? 'whisper' : null;
        if (!kind) { if (AudioManager.isMoanPlaying && AudioManager.isMoanPlaying()) AudioManager.stopMoan(); return; }
        if (AudioManager.isMoanPlaying() && AudioManager._remCurrentMoan && AudioManager._remCurrentMoan.name.indexOf(kind) >= 0) return;
        var lang = ConfigManager.remVoiceLanguage === RemLanguageEN ? '_en.' : '_jp.';
        if (!INF.moanFiles) {
            try { INF.moanFiles = fs.readdirSync(path.join(path.dirname(process.mainModule.filename), 'audio', 'moan')); }
            catch (e) { INF.moanFiles = []; }
        }
        for (var lv = Math.max(1, INF.level()); lv >= 0; lv--) {
            var head = 'moan_' + kind + '_exp' + lv + '_';
            var list = INF.moanFiles.filter(function (f) { return f.indexOf(head) === 0 && f.indexOf(lang) > 0; });
            if (list.length) { var f = pick(list); AudioManager.playMoan({ name: f.slice(0, f.lastIndexOf('.')), pan: 0, pitch: 100, volume: kind === 'whisper' ? 66 : 100 }); return; }
        }
    };

    INF.LOOK_CHANCE = [0.12, 0.3, 0.55, 0.78];
    INF.rollGaze = function (st) {
        var lv = INF.level(), nat = INF.nature(), c = INF.LOOK_CHANCE[lv] || 0.12;
        if (nat === 'nympho') c += 0.2;
        if (nat === 'proud') c *= 0.4;
        st.autoCock = Math.random() < Math.min(0.95, c);
    };
    INF.gaze = function (st) {
        var p = st.patient, act = INF.data && INF.data.act;
        if (st.right === 'chart') return 'chart';
        var visible = p && (!p.sheet || p.erect);
        if (st.gazeMode === 'eyes') return 'patient';
        if (st.gazeMode === 'cock' && visible) return 'down';
        if (act === 'tent' || act === 'tip' || act === 'handjob') return 'down';
        if (p && (p.limp || p.cumming) && p.cumOnCock) return 'down';
        if (visible && p.erect && st.autoCock) return 'down';
        if (visible && !p.sheet && st.autoCock && INF.level() >= 2) return 'down';
        return 'patient';
    };
    INF.hit = function (part, power) { if (WET.INF_MOTION && WET.INF_MOTION.hit) WET.INF_MOTION.hit(part, power); };
    INF.motionFor = function (key, st, p) {
        var H = { tip: ['cock', 0.7], tent: ['tent', 0.9], handjob: ['cock', 0.8], hj_fast: ['cock', 1.1], hj_squeeze: ['cock', 1.2],
                  lick: ['breast', 0.4], suck: ['breast', 0.7], suck_hard: ['breast', 1], swirl: ['breast', 0.7], deepthroat: ['breast', 1.2],
                  blowjob: ['breast', 0.8], straddle: ['butt', 1], rub: ['butt', 0.6], aside: ['butt', 0.5], grind: ['butt', 0.7],
                  take_pussy: ['butt', 1.4], take_anal: ['butt', 1.4], ride: ['butt', 0.8], bounce: ['butt', 1.2], hips: ['butt', 0.6],
                  lean: ['breast', 1], flirt: ['breast', 0.8], sheet: ['breast', 0.4], cover: ['breast', 0.4] }[key];
        if (H) INF.hit(H[0], H[1]);
        else if (st && st.pose === 1) INF.hit('breast', 0.35);
        if (key === 'tip' || key === 'handjob' || key === 'hj_fast' || key === 'hj_squeeze' || key === 'lean') INF.hit('breast', key === 'hj_fast' ? 0.9 : 0.5);
    };
    INF.updateLook = function (situation) {
        var a = karryn(), st = a._wetInf;
        if (!st) return;
        INF.syncPatient();
        var kp = a.pleasure / Math.max(1, a.orgasmPoint());
        st.sweat = Math.max(st.sweat || 0, kp >= 0.7 ? 2 : kp >= 0.35 ? 1 : 0);
        st.horny = !!a.isHorny;
        if (kp >= 0.3) st.wet = true;
        st.look = INF.gaze(st);
        st.focus = st.look !== 'patient';
        var lv = INF.level(), proud = INF.nature() === 'proud' && !!INF.data && !!INF.data.act && lv < 2;
        var sit = situation || st.situation || (a.justOrgasmed && a.justOrgasmed() ? 'orgasm' : null);
        IP.setFace(st, lv, sit, proud);
        IP.refresh(a);
    };
    IP.onEmote = function () { if (INF.active) INF.updateLook(); };

    var _endTurn = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        if (INF.active && INF.data && !INF.ending) {
            try { INF.endOfTurn(); } catch (e) { console.error('[W.E.T] infirmary end of turn', e); }
        }
        return _endTurn.apply(this, arguments);
    };
    INF.endOfTurn = function () {
        var d = INF.data, a = karryn(), min = d.lastMin || 2;
        d.lastMin = 0;
        d.time += min;
        a.setHp(Math.max(1, a.hp - Math.round(a.mhp * (d.act ? 0.003 : 0.004) * min * exMult('staminaMult'))));
        INF.patients().forEach(function (e) {
            var p = e._wetPatient;
            if (p.done) return;
            INF.setHealth(e, p.health);
            var here = e === INF.current();
            if (here) p.patience = clamp(p.patience + 0.5 * min, 0, 100);
            else {
                var rate = (INF.PATIENCE_RATE[p.race] || 1) * (p.erect ? 1.3 : 1) * exMult('patienceMult') * (p.fake ? 0.8 : 1) * (p.temper || 1);
                p.patience = clamp(p.patience - rate * min, 0, 100);
            }
            if (!here && p.erect && INF.stock(e) > 0 && INF.pct(e) < 0.6 && Math.random() < 0.15) gain(e, 0.03);
            if (EX() && EX().incense && EX().incense() && INF.stock(e) > 0) gain(e, 0.012 * min);
            if (p.patience <= 0 && EX() && EX().straps && EX().straps() && INF.stock(e) > 0) {
                gain(e, 0.02 * min);
                if (Math.random() < 0.25) INF.patientSay(e, 'p_strapped');
            }
        });
        if (EX() && EX().incense && EX().incense()) a.gainPleasure(Math.round(a.orgasmPoint() * 0.004 * min));
        INF.patients().forEach(function (e) {
            var p = e._wetPatient;
            if (p.done || p.cumming || p.limp) return;
            var busy = e === INF.current() && d.act;
            if (p.patience <= 0 && !busy && !(EX() && EX().straps && EX().straps())) INF.discharge(e, 'angry');
            else if (p.health >= 100 && !busy) INF.discharge(e, 'healed');
        });
        INF.arrivals();
        INF.patients().forEach(function (e) {
            var p = e._wetPatient;
            if (!p.done && INF.ready(e) && INF.stock(e) > 0 && !p.cumming) INF.ejaculate(e);
        });
        if (d.time >= d.limit) { INF.say('time_up'); INF.finishShift('time'); return; }
        if (!INF.patients().length && !d.queue.length) { INF.say('all_done'); INF.finishShift('done'); return; }
        if (!INF.current() && !d.act) INF.narrate('empty_bed');
        INF.updateLook();
    };
    INF.arrivals = function () {
        var d = INF.data;
        if (!d.queue.length) return;
        var free = d.beds.indexOf(null);
        if (free < 0) return;
        if (d.time < d.nextArrival && INF.patients().length) return;
        var e = d.queue.shift();
        if (EX() && EX().triage && EX().triage()) e._wetPatient.patience = clamp(e._wetPatient.patience + 15, 0, 100);
        INF.putInBed(e, free);
        d.nextArrival = d.time + rnd(INF.ARRIVE_GAP[0], INF.ARRIVE_GAP[1]);
        if (free === d.at) INF.syncPatient();
    };
    INF.discharge = function (e, outcome) {
        var d = INF.data, p = e._wetPatient, r = INF.records();
        if (!d || p.done) return;
        p.done = true;
        p.outcome = outcome;
        if (outcome === 'healed') {
            d.stats.healed++; r.healed++;
            if (p.relieved) { d.stats.relieved++; r.relieved++; }
            if (p.fake) r.fake++;
            INF.patientSay(e, p.relieved ? 'p_thanks_relieved' : 'p_thanks');
            INF.narrate(p.relieved ? 'leave_relieved' : 'leave_healed', e);
        } else if (outcome === 'relieved') {
            d.stats.relieved++; r.relieved++;
            if (p.fake) r.fake++;
            INF.patientSay(e, 'p_spent');
            INF.narrate('leave_spent', e);
            INF.log('\\C[27]' + nameOf(e) + ' is spent: counts as defeated.\\C[0]');
        } else if (outcome === 'self') {
            d.stats.self++;
            INF.narrate('leave_self', e);
        } else if (outcome === 'angry') {
            d.stats.angry++; r.angry++;
            INF.patientSay(e, 'p_angry');
            INF.narrate('leave_angry', e);
        } else d.stats.unattended++;
        if (d.chart === e) d.chart = null;
        var st = karryn()._wetInf;
        if (e === INF.current() && st && st.pose === 1 && !d.act && !INF.ending) { st.anim = 'idle'; st.situation = null; INF.idleArms(st); }
        if (p.bed >= 0 && d.beds[p.bed] === e) d.beds[p.bed] = null;
        p.bed = -1;
        e.hide();
        if (d.time + 3 > d.nextArrival) d.nextArrival = d.time + 3;
        INF.layoutBeds();
        INF.syncPatient();
        if (!INF.ending) INF.updateLook();
    };

    var _checkBattleEnd = BattleManager.checkBattleEnd;
    BattleManager.checkBattleEnd = function () {
        if (INF.active && !INF.ending && !$gameParty.isAllDead()) return false;
        return _checkBattleEnd.apply(this, arguments);
    };
    var _isBattleEnd = BattleManager.isBattleEnd;
    BattleManager.isBattleEnd = function () {
        if (INF.active && !INF.ending && !$gameParty.isAllDead()) return false;
        return _isBattleEnd.apply(this, arguments);
    };
    INF.autoEnd = function () {
        var d = INF.data, GT = WET.GroupTherapy;
        if (!INF.active || !d || INF.ending || d.act || d.hold || INF.pending || INF.cutQueue.length || INF.cutInPlaying()) return;
        if ((GT && (GT.active || GT.playing)) || INF.patients().length || d.queue.length) return;
        INF.say('all_done');
        INF.finishShift('done');
    };
    INF.kickEnd = function (scene) {
        if (!INF.active || !INF.ending || BattleManager._phase !== 'input' || $gameMessage.isBusy()) return;
        try {
            var a = $gameActors.actor(ACTOR_KARRYN_ID);
            if (a) a.clearActions();
            if (scene) INF.closeInputWindows(scene);
            if (scene && scene.endCommandSelection) scene.endCommandSelection();
            BattleManager.startTurn();
        } catch (e) { console.error('[W.E.T] infirmary kick end', e); }
    };

    INF.closeInputWindows = function (scene) {
        ['_skillWindow', '_itemWindow', '_enemyWindow', '_actorWindow', '_wetBedWindow'].forEach(function (k) {
            var w = scene[k];
            if (w) { w.deactivate(); w.hide(); }
        });
    };

    INF.finishShift = function (why) {
        if (INF.ending) return;
        var d = INF.data;
        INF.ending = true;
        d.why = why;
        d.chart = null;
        if (d.act) INF.backToWork('end');
        INF.patients().forEach(function (e) {
            var p = e._wetPatient;
            if (p.done) return;
            if (p.health >= 100 || p.relieved) INF.discharge(e, 'healed');
            else INF.discharge(e, 'unattended');
        });
        d.queue.forEach(function (e) { e._wetPatient.done = true; e._wetPatient.outcome = 'unattended'; d.stats.unattended++; });
        INF.results = INF.computeResults(d);
        var smoke = d.stats.cum > 0;
        INF.afterCutIn(function () { var st = karryn()._wetInf; if (st) st.smoke = smoke; });
        $gameTroop.members().forEach(function (e) {
            if (!e.isDead()) { e.addNewState(e.deathStateId()); e.refresh(); }
        });
    };

    INF.computeResults = function (d) {
        var s = d.stats, paid = EX() && EX().paidTreatment ? EX().paidTreatment() : false;
        var treated = s.healed + s.relieved;
        var gold = Math.round((s.healed * (paid ? 45 : 20) + s.relieved * (paid ? 30 : 12) * exMult('relievedGoldMult')) * exMult('goldMult')) + (d.sampleGold || 0);
        var guards = !!(EX() && EX().guards && EX().guards());
        var order = Math.floor(treated / 2) - (guards ? 0 : s.angry) - Math.floor(s.unattended / 2);
        var rep = s.healed + s.relieved - (guards ? 0 : s.angry * 2) - s.unattended;
        return { healed: s.healed, relieved: s.relieved, angry: s.angry, unattended: s.unattended, self: s.self, gold: gold, order: order, rep: rep, samples: d.sampleGold || 0,
                 lewd: s.lewd, cum: s.cum, why: d.why, minutes: Math.min(d.time, d.limit) };
    };

    INF.finish = function () {
        var a = karryn(), res = INF.results, store = INF.store();
        if (res) {
            try {
                if (res.gold) $gameParty.gainGold(res.gold);
                if (res.order) $gameParty.increaseOrder(res.order);
                store.rep = clamp((store.rep || 0) + res.rep, 0, 60);
                store.shifts = (store.shifts || 0) + 1;
                store.lastDay = Prison.date || 0;
                if (res.cum) store.lewdFame = clamp((store.lewdFame || 0) + res.cum, 0, 30);
                ['healed', 'relieved', 'angry', 'gold'].forEach(function (k) { store.totals[k] = (store.totals[k] || 0) + res[k]; });
                INF.records(a).shifts++;
                a.gainFatigue(Math.round((6 + res.minutes / 12 + res.lewd * 0.5) * exMult('fatigueMult')));
                if (a.hasEdict && typeof EDICT_DIFFERENT_MINDSET_EFFECTS !== 'undefined' && a.hasEdict(EDICT_DIFFERENT_MINDSET_EFFECTS)) {
                    a.takeOffGlovesAndHat(); a.changeToWardenClothing(); a.takeOffPanties(); a.removeClothing();
                } else { a.putOnGlovesAndHat(); a.changeToWardenClothing(); }
                if (a.descensionWardenQuestToysPostSideJobs) a.descensionWardenQuestToysPostSideJobs();
                if (EX() && EX().onShiftEnd) EX().onShiftEnd(a, res);
                if (a.checkForNewPassives) a.checkForNewPassives();
            } catch (e) { console.error('[W.E.T] infirmary finish', e); }
        }
        INF.active = false; INF.ending = false; INF.data = null; INF.cutQueue = [];
        INF.leavePending = true;
    };
    var _terminate = Scene_Battle.prototype.terminate;
    Scene_Battle.prototype.terminate = function () {
        _terminate.apply(this, arguments);
        if (INF.leavePending) { INF.leavePending = false; IP.savedBattleback = null; IP.leave(karryn()); }
    };
    var _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        if (INF.active) INF.finish(result);
        return _endBattle.apply(this, arguments);
    };

    INF.showResults = function (interpreter) {
        var r = INF.results;
        INF.results = null;
        if (!r) return;
        var lines = [
            '\\C[27]Infirmary Shift\\C[0] — ' + (r.why === 'time' ? 'the shift is over.' : r.why === 'done' ? 'every bed is empty.' : r.why === 'group' ? 'group therapy wore out the whole ward.' : 'Karryn closed early.'),
            'Healed: \\C[11]' + r.healed + '\\C[0]   Relieved: \\C[27]' + r.relieved + '\\C[0]   Left angry: \\C[10]' + r.angry + '\\C[0]   Untreated: ' + r.unattended,
            'Gold: \\C[14]+' + r.gold + '\\C[0]' + (r.samples ? ' (samples +' + r.samples + ')' : '') + (r.group ? ' (group +' + r.group + ')' : '') + '   Order: ' + (r.order >= 0 ? '\\C[11]+' : '\\C[10]') + r.order + '\\C[0]   Nurse reputation: ' + (r.rep >= 0 ? '+' : '') + r.rep
        ];
        var list = [{ code: 101, indent: 0, parameters: ['', 0, 0, 2] }];
        lines.forEach(function (t) { list.push({ code: 401, indent: 0, parameters: [t] }); });
        list.push({ code: 0, indent: 0, parameters: [] });
        interpreter.setupChild(list, interpreter._eventId);
    };

    var _makeActions = Game_Enemy.prototype.makeActions;
    Game_Enemy.prototype.makeActions = function () {
        if (!INF.active || !this._wetPatient) return _makeActions.apply(this, arguments);
        this.clearActions();
        if (this._wetPatient.done || this._wetPatient.bed < 0) return;
        var action = new Game_Action(this);
        action.setSkill(INF.PATIENT_SKILL);
        action.setTarget(0);
        this._actions = [action];
    };
    var _startAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        var s = this._subject;
        if (INF.active && s && s.isEnemy() && s._wetPatient) {
            if (s._wetPatient.done || s._wetPatient.bed < 0) { s.clearActions(); return this.endAction(); }
            var action = new Game_Action(s);
            action.setSkill(INF.PATIENT_SKILL);
            action.setTarget(0);
            s._actions = [action];
        }
        return _startAction.apply(this, arguments);
    };
    var _apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _apply.apply(this, arguments);
        var item = this.item();
        if (item && (INF.byId[item.id] || item.id === INF.PATIENT_SKILL)) target.result().success = true;
    };
    var _canEscape = BattleManager.canEscape;
    BattleManager.canEscape = function () { return INF.active ? false : _canEscape.apply(this, arguments); };
    var _exp = Game_Enemy.prototype.exp;
    Game_Enemy.prototype.exp = function () { return INF.active || this._wetPatient ? 0 : _exp.apply(this, arguments); };
    var _gold = Game_Enemy.prototype.gold;
    Game_Enemy.prototype.gold = function () { return INF.active || this._wetPatient ? 0 : _gold.apply(this, arguments); };
    var _makeDrops = Game_Enemy.prototype.makeDropItems;
    Game_Enemy.prototype.makeDropItems = function () { return this._wetPatient ? [] : _makeDrops.apply(this, arguments); };

    var _sceneBattleUpdate = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _sceneBattleUpdate.apply(this, arguments);
        if (INF.cutInEnd && !INF.cutInPlaying()) INF.endCutIn();
        if (INF.cutQueue.length) INF.flushCutIn();
        INF.unstick();
        INF.autoEnd();
        INF.kickEnd(this);
        INF.drawClock(this);
        INF.drawChart(this);
    };
    INF.stuckSince = 0;
    INF.unstick = function () {
        var d = INF.data, GT = WET.GroupTherapy;
        if (INF.active && INF.cutQueue.length && !INF.cutInPlaying()) {
            if (!INF.queueSince) INF.queueSince = Date.now();
            else if (Date.now() - INF.queueSince > 3000) {
                INF.queueSince = 0;
                var a = karryn();
                if (a && a.hasTachieCutInOnScreen && a.hasTachieCutInOnScreen()) a.resetCutIn();
                INF.flushCutIn();
            }
        } else INF.queueSince = 0;
        if (!INF.active || !d || INF.ending || INF.pending || INF.cutQueue.length || INF.cutInPlaying() || (GT && GT.active)) { INF.stuckSince = 0; return; }
        var stuck = d.hold || INF.patients().some(function (e) { var p = e._wetPatient; return p.done || p.cumming || p.limp; });
        if (!stuck) { INF.stuckSince = 0; return; }
        if (!INF.stuckSince) { INF.stuckSince = Date.now(); return; }
        if (Date.now() - INF.stuckSince < 1500) return;
        INF.stuckSince = 0;
        console.warn('[W.E.T] infirmary: freeing a stuck patient/hold');
        if (d.hold) { if (d.act) INF.backToWork('cum'); d.hold = false; }
        INF.patients().forEach(function (e) {
            var p = e._wetPatient;
            if (p.done) { if (p.bed >= 0 && d.beds[p.bed] === e) d.beds[p.bed] = null; p.bed = -1; e.hide(); return; }
            if (p.limp) { INF.discharge(e, p.relieved ? 'relieved' : 'self'); return; }
            if (p.cumming) {
                p.cumming = false;
                if (INF.stock(e) <= 0) INF.discharge(e, 'relieved');
            }
        });
        INF.layoutBeds();
        INF.syncPatient();
        INF.updateLook();
    };
    INF.drawClock = function (scene) {
        var label = scene._wetInfClock;
        if (!INF.active || !INF.data) { if (label) label.visible = false; return; }
        if (!label) {
            label = scene._wetInfClock = new Sprite(new Bitmap(560, 40));
            label.x = Graphics.boxWidth - 572;
            label.y = 4;
            label.bitmap.fontSize = 24;
            scene.addChild(label);
        }
        label.visible = true;
        var d = INF.data, t = Math.min(d.time, d.limit), h = INF.START_HOUR + Math.floor(t / 60), m = t % 60;
        var endH = INF.START_HOUR + Math.floor(d.limit / 60), endM = d.limit % 60;
        var text = 'INFIRMARY  ' + h + ':' + (m < 10 ? '0' : '') + m + ' / ' + endH + ':' + (endM < 10 ? '0' : '') + endM +
            '   Waiting: ' + d.queue.length;
        if (label._wetText !== text) {
            label._wetText = text;
            label.bitmap.clear();
            label.bitmap.textColor = d.limit - d.time <= 15 ? '#ff8080' : '#bfe6ff';
            label.bitmap.drawText(text, 0, 0, 560, 40, 'right');
        }
    };

    INF.CHART = { x: 1046, bottom: 722, w: 380, line: 24, font: 15, label: 92 };
    var REC_LABELS = [['_enemyRecordPussyFuckedCount', 'Pussy'], ['_enemyRecordAnalFuckedCount', 'Anal'], ['_enemyRecordBlowjobCount', 'Blowjobs'],
                      ['_enemyRecordHandjobCount', 'Handjobs'], ['_enemyRecordTittyFuckCount', 'Titty fucks'], ['_enemyRecordKissedCount', 'Kisses'],
                      ['_enemyRecordPussyCreampieCount', 'Creampies'], ['_enemyRecordAnalCreampieCount', 'Anal creampies'],
                      ['_enemyRecordSwallowCount', 'Swallowed'], ['_enemyRecordBukkakeTotalCount', 'Bukkake'], ['_enemyRecordSpankCount', 'Spanks']];
    INF.chartLines = function (e) {
        var p = e._wetPatient, out = [];
        var type = e.getEnemyTypeName ? e.getEnemyTypeName() : '';
        out.push(['\\C[1]Patient\\C[0]', e.name() + (type && e.name().indexOf(type) < 0 ? '  (' + type + ')' : '')]);
        var hp = Math.round(p.health), hpCol = hp >= 70 ? '\\C[11]' : hp < 35 ? '\\C[10]' : '';
        if (p.fake) out.push(['\\C[1]Complaint\\C[0]', String(p.injury).replace(/"/g, '') + '  \\C[10](no injury found)\\C[0]']);
        else {
            var names = p.wounds.map(function (w) { return w.name; });
            if (!names.length) out.push(['\\C[1]Injuries\\C[0]', '\\C[11]All treated\\C[0]']);
            else { out.push(['\\C[1]Injuries\\C[0]', names.slice(0, 2).join(', ')]); if (names.length > 2) out.push(['', names.slice(2).join(', ')]); }
            out.push(['\\C[1]Condition\\C[0]', INF.SEVERITY[p.sev]]);
        }
        out.push(['\\C[1]Health\\C[0]', hpCol + hp + ' / 100' + (hpCol ? '\\C[0]' : '')]);
        out.push(['\\C[1]Patience\\C[0]', Math.round(p.patience) + ' / 100']);
        if (p.wounded) out.push(['\\C[1]Admitted\\C[0]', 'Beaten by the Warden' + (p.day ? ', day ' + p.day : '') + (p.place ? ' — ' + p.place : '')]);
        else out.push(['\\C[1]Admitted\\C[0]', p.fake ? 'Walked in on his own' : 'Brought in by the guards']);
        out.push(['\\C[1]Arousal\\C[0]', p.erect ? '\\C[27]Erect\\C[0]' : INF.pct(e) >= 0.15 ? 'Restless' : 'Calm']);
        out.push(['\\C[1]Virility\\C[0]', INF.stock(e) > 1 ? 'Can go ' + INF.stock(e) + ' more times' : INF.stock(e) === 1 ? 'One load left' : 'Spent']);
        if (e.hasNamePrefix && e.hasNamePrefix() && e._randomEnemyName) {
            var nick = e.name().replace(e._randomEnemyName, '').trim();
            if (nick) out.push(['\\C[1]Known as\\C[0]', '"' + nick + '"']);
        }
        if (e.isWanted) {
            var w = wantedOf(e.getWantedId());
            if (w) {
                out.push(['\\C[1]Record\\C[0]', '\\C[10]Repeat offender\\C[0], seen ' + (w._appearances || 1) + ' times']);
                var hist = REC_LABELS.filter(function (r) { return (w[r[0]] || 0) > 0; }).map(function (r) { return r[1] + ' ' + w[r[0]]; });
                if (hist.length) out.push(['\\C[1]With the Warden\\C[0]', hist.slice(0, 6).join(', ')]);
                if (hist.length > 6) out.push(['', hist.slice(6).join(', ')]);
                if (w._enemyRecordTotalEjaculationCount) out.push(['', 'Came ' + w._enemyRecordTotalEjaculationCount + ' times because of her']);
            }
        }
        return out;
    };
    INF.drawChart = function (scene) {
        var spr = scene._wetInfChart, d = INF.data, e = d && d.chart;
        var show = !!(INF.active && e && e === INF.current() && e._wetPatient && !e._wetPatient.done);
        if (show && !d.chartAt && BattleManager._phase === 'input') d.chartAt = Date.now();
        var age = show && d.chartAt ? Date.now() - d.chartAt : 0, total = INF.CHART_MS + INF.CHART_FADE_MS;
        if (show && age >= total) {
            d.chart = null; show = false;
            var st = karryn()._wetInf;
            if (st && st.right === 'chart' && !d.act) { st.right = 'clipboard'; INF.updateLook(); }
        }
        if (!show) { if (spr) spr.visible = false; return; }
        var lines = INF.chartLines(e), key = JSON.stringify(lines);
        var C = INF.CHART, h = 44 + lines.length * C.line;
        if (!spr) {
            spr = scene._wetInfChart = new Sprite(new Bitmap(C.w, 520));
            scene.addChild(spr);
        }
        spr.x = C.x; spr.y = C.bottom - h;
        spr.visible = true;
        spr.opacity = age <= INF.CHART_MS ? 255 : Math.round(255 * (1 - (age - INF.CHART_MS) / INF.CHART_FADE_MS));
        if (spr._wetKey === key) return;
        spr._wetKey = key;
        var b = spr.bitmap;
        b.clear();
        b.fillRect(0, 0, C.w, h, 'rgba(250,248,240,0.95)');
        b.fillRect(0, 0, C.w, 30, 'rgba(190,40,52,0.95)');
        b.fillRect(0, h - 3, C.w, 3, 'rgba(190,40,52,0.95)');
        b.fontSize = 17; b.textColor = '#ffffff'; b.outlineWidth = 3;
        b.drawText('✚ MEDICAL CHART — Bed ' + (e._wetPatient.bed + 1), 10, 1, C.w - 20, 28, 'left');
        b.fontSize = C.font; b.outlineColor = 'rgba(0,0,0,0.6)';
        lines.forEach(function (l, i) {
            var y = 36 + i * C.line;
            b.textColor = '#20304a';
            b.drawText(l[0].replace(/\\C\[\d+\]/g, ''), 10, y, C.label, C.line - 1, 'left');
            var txt = l[1].replace(/\\C\[(\d+)\]/g, ''), col = /\\C\[10\]/.test(l[1]) ? '#c0303a' : /\\C\[27\]/.test(l[1]) ? '#c8327a' : /\\C\[11\]/.test(l[1]) ? '#2a8a3a' : '#20304a';
            b.textColor = col;
            b.drawText(txt, C.label + 14, y, C.w - C.label - 22, C.line - 1, 'left');
        });
    };

    INF.PANEL = { x: 205, y: -64, w: 170, h: 22 };
    var _spriteEnemyUpdate = Sprite_Enemy.prototype.update;
    Sprite_Enemy.prototype.update = function () {
        _spriteEnemyUpdate.apply(this, arguments);
        var e = this._battler, p = e && e._wetPatient;
        if (!INF.active || !p) { if (this._wetInfPanel) this._wetInfPanel.visible = false; return; }
        var panel = this._wetInfPanel;
        if (!panel) {
            panel = this._wetInfPanel = new Sprite(new Bitmap(INF.PANEL.w, INF.PANEL.h));
            panel.x = INF.PANEL.x; panel.y = INF.PANEL.y;
            this.addChild(panel);
        }
        panel.visible = !p.done && p.bed >= 0 && e.isAppeared();
        if (!panel.visible) return;
        var here = e === INF.current();
        var key = [here, p.relieved, p.fake && p.examined, p.bed, p.wounds.length].join('|');
        if (panel._wetKey === key) return;
        panel._wetKey = key;
        var b = panel.bitmap;
        b.clear();
        b.fillRect(0, 0, INF.PANEL.w, INF.PANEL.h, here ? 'rgba(40,90,140,0.85)' : 'rgba(0,0,0,0.6)');
        if (here) b.fillRect(0, INF.PANEL.h - 2, INF.PANEL.w, 2, '#7fd0ff');
        b.fontSize = 17;
        b.textColor = here ? '#ffffff' : '#d8d8d8';
        b.drawText('Bed ' + (p.bed + 1) + (here ? '  ◆ Karryn' : '') + (p.relieved ? '  ♥' : '') + (p.fake && p.examined ? '  fake' : ''), 6, 0, INF.PANEL.w - 12, INF.PANEL.h, 'left');
    };

    function Window_WetPatienceGauge() { this.initialize.apply(this, arguments); }
    Window_WetPatienceGauge.prototype = Object.create(Window_VisualPleasureGauge.prototype);
    Window_WetPatienceGauge.prototype.constructor = Window_WetPatienceGauge;
    INF.Window_PatienceGauge = Window_WetPatienceGauge;
    Window_WetPatienceGauge.prototype.patienceValue = function () {
        var p = this._battler && this._battler._wetPatient;
        return p ? Math.round(p.patience) : 0;
    };
    Window_WetPatienceGauge.prototype.setBattler = function (battler) {
        if (this._battler === battler) return;
        this._battler = battler;
        this._currentPleasureValue = this._displayedValue = this.patienceValue();
    };
    Window_WetPatienceGauge.prototype.updateWindowPosition = function () {
        Window_VisualPleasureGauge.prototype.updateWindowPosition.call(this);
        if (this._battler) this.y += this._battler.hpGaugeHeight() - 2;
    };
    Window_WetPatienceGauge.prototype.updatePleasurePosition = function () {
        if (!this._battler) return;
        var v = this.patienceValue();
        if (this._currentPleasureValue !== v) {
            this._currentPleasureValue = v;
            this._visibleCounter = Yanfly.Param.VHGGaugeDuration;
            this._dropSpeed = Math.ceil(Math.abs(this._displayedValue - v) / Yanfly.Param.VHGGaugeDuration);
        }
        this.updateDisplayCounter();
    };
    Window_WetPatienceGauge.prototype.isShowWindow = function () {
        var p = this._battler && this._battler._wetPatient;
        return !!(INF.active && p && !p.done && p.bed >= 0 && this._battler.isAppeared());
    };
    Window_WetPatienceGauge.prototype.refresh = function () {
        var p = this._battler && this._battler._wetPatient;
        this.visible = !!(INF.active && p && !p.done);
        if (!this.visible) return;
        this._requestRefresh = false;
        this.clear();
        var v = this._displayedValue, c1 = v < 30 ? '#ff4040' : v < 60 ? '#ffb020' : '#3aa0e8', c2 = v < 30 ? '#ff9090' : v < 60 ? '#ffe080' : '#9fe0ff';
        this.drawGauge(0, this.contents.height - this.lineHeight(), this.contents.width, v / 100, c1, c2);
    };
    var _battlerSpriteUpdate = Sprite_Battler.prototype.update;
    Sprite_Battler.prototype.update = function () {
        _battlerSpriteUpdate.apply(this, arguments);
        var e = this._battler;
        if (!e || !e._wetPatient || !INF.active || this._wetPatienceGauge || !this.parent || !this.parent.parent) return;
        this._wetPatienceGauge = new Window_WetPatienceGauge();
        this._wetPatienceGauge.setBattler(e);
        this.parent.parent.addChild(this._wetPatienceGauge);
    };

    var _hpGaugeVisible = Game_Enemy.prototype.hpGaugeVisible;
    Game_Enemy.prototype.hpGaugeVisible = function () {
        if (INF.active && this._wetPatient && !this.isHidden()) return true;
        return _hpGaugeVisible.apply(this, arguments);
    };
    var _pleasureGaugeVisible = Game_Enemy.prototype.displayVisualPleasureGaugeWindow;
    Game_Enemy.prototype.displayVisualPleasureGaugeWindow = function () {
        if (INF.active && this._wetPatient) return true;
        return _pleasureGaugeVisible.apply(this, arguments);
    };

    INF.WHEEL = { 1: { x: 615, y: -298 }, 2: { x: 615, y: -298 }, 3: { x: 615, y: -298 } };
    var _wheel = Window_ActorCommand.prototype.getWheelPositionOffset;
    Window_ActorCommand.prototype.getWheelPositionOffset = function (poseName) {
        var o = _wheel.apply(this, arguments), n = IP.poseNumber(poseName), d = n && INF.WHEEL[n];
        return d ? { x: (o ? o.x : 0) + d.x, y: (o ? o.y : 0) + d.y } : o;
    };

    function Window_WetBeds() { this.initialize.apply(this, arguments); }
    Window_WetBeds.prototype = Object.create(Window_Command.prototype);
    Window_WetBeds.prototype.constructor = Window_WetBeds;
    INF.Window_Beds = Window_WetBeds;
    Window_WetBeds.prototype.initialize = function () {
        Window_Command.prototype.initialize.call(this, 0, 0);
        this.openness = 0;
        this.deactivate();
    };
    Window_WetBeds.prototype.windowWidth = function () { return 700; };
    Window_WetBeds.prototype.numVisibleRows = function () { return INF.data ? Math.min(8, INF.data.beds.length) : 2; };
    Window_WetBeds.prototype.standardFontSize = function () { return 22; };
    Window_WetBeds.prototype.makeCommandList = function () {
        var d = INF.data;
        if (!d) return;
        for (var i = 0; i < d.beds.length; i++) this.addCommand('Bed ' + (i + 1), 'bed', i !== d.at, i);
    };
    Window_WetBeds.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index), d = INF.data, e = d && d.beds[index], here = d && index === d.at;
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));
        this.contents.fontSize = this.standardFontSize();
        this.drawText('Bed ' + (index + 1), r.x, r.y, 90);
        if (!e) {
            this.changeTextColor(this.textColor(8));
            this.drawText('Empty', r.x + 96, r.y, 200);
        } else {
            var p = e._wetPatient;
            this.changeTextColor(this.textColor(27));
            this.drawText(e.name(), r.x + 96, r.y, 230);
            this.changeTextColor(p.health >= 70 ? this.textColor(11) : p.health < 35 ? this.textColor(10) : this.normalColor());
            this.drawText('HP ' + Math.round(p.health) + '/100', r.x + 330, r.y, 120);
            this.changeTextColor(p.patience < 30 ? this.textColor(10) : p.patience < 60 ? this.textColor(14) : this.normalColor());
            this.drawText('Pat. ' + Math.round(p.patience), r.x + 455, r.y, 100);
        }
        if (here) { this.changeTextColor(this.textColor(1)); this.drawText('◆ Here', r.x + 560, r.y, r.width - 560, 'right'); }
        else if (e && e._wetPatient.erect) { this.changeTextColor(this.textColor(27)); this.drawText('♥', r.x + 560, r.y, r.width - 560, 'right'); }
        this.changePaintOpacity(true);
    };
    INF.BED_WINDOW = { x: 24, y: 300 };
    INF.openBeds = function (scene) {
        var w = scene._wetBedWindow, d = INF.data;
        if (!w) {
            w = scene._wetBedWindow = new Window_WetBeds();
            w.setHandler('ok', function () { INF.onBedOk(scene); });
            w.setHandler('cancel', function () { INF.onBedCancel(scene); });
            scene.addWindow(w);
        }
        w.refresh();
        w.height = w.windowHeight();
        w.createContents();
        w.refresh();
        w.x = INF.BED_WINDOW.x;
        w.y = INF.BED_WINDOW.y;
        var best = -1;
        for (var i = 1; i <= d.beds.length; i++) {
            var k = (d.at + i) % d.beds.length;
            if (k !== d.at && d.beds[k]) { best = k; break; }
        }
        if (best < 0) best = (d.at + 1) % d.beds.length;
        w.select(best);
        w.show(); w.open(); w.activate();
    };
    INF.onBedOk = function (scene) {
        var w = scene._wetBedWindow;
        if (INF.data) INF.data.moveTo = w.currentExt();
        w.deactivate(); w.close();
        scene.selectNextCommand();
    };
    INF.onBedCancel = function (scene) {
        var w = scene._wetBedWindow;
        w.deactivate(); w.close();
        scene._skillWindow.show();
        scene._skillWindow.activate();
    };
    var _onSelectAction = Scene_Battle.prototype.onSelectAction;
    Scene_Battle.prototype.onSelectAction = function () {
        var action = BattleManager.inputtingAction(), item = action && action.item();
        if (INF.active && INF.data && item && item.id === K.MOVE) {
            this._skillWindow.hide();
            this._itemWindow.hide();
            if (this._helpWindow) this._helpWindow.clear();
            INF.openBeds(this);
            return;
        }
        return _onSelectAction.apply(this, arguments);
    };
    var _anyInput = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function () {
        return _anyInput.apply(this, arguments) || !!(this._wetBedWindow && this._wetBedWindow.active);
    };

    ['showSlashStanceState', 'showPierceStanceState', 'showBluntStanceState'].forEach(function (fn) {
        var orig = Game_Enemy.prototype[fn];
        if (!orig) return;
        Game_Enemy.prototype[fn] = function () {
            if (this._wetPatient && (INF.active || $gameTroop._troopId === INF.TROOP)) return false;
            return orig.apply(this, arguments);
        };
    });

    ['onSkillOk', 'onItemOk'].forEach(function (fn) {
        var orig = Scene_Battle.prototype[fn];
        Scene_Battle.prototype[fn] = function () {
            if (!BattleManager.inputtingAction()) {
                var w = fn === 'onSkillOk' ? this._skillWindow : this._itemWindow;
                if (w) { w.deactivate(); w.hide(); }
                return;
            }
            return orig.apply(this, arguments);
        };
    });

    INF.debugStart = function () { INF.queue(); };
})();
