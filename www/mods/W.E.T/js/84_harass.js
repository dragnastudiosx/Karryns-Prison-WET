// by DragnaStudios
(function () {
    var fs = require('fs'), path = require('path');
    var H = WET.Harass = {};
    var CFG = H.CFG = {
        maps: [904],
        range: 1,
        rearm: 3,
        globalCd: 2400,
        npcCd: 5400,
        check: 6,
        slut: [[240, 1.2], [180, 1], [130, 0.7], [80, 0.4]],
        nakedLowSlut: 0.2,
        dress: { neat: 0.025, loose: 0.06, oneBoob: 0.15, bothBoobs: 0.24, noUniform: 0.32, naked: 0.45, noPanties: 0.06, noHat: 0.02 },
        mood: { proud: 0.75, cracked: 0.9, normal: 1, slutty: 1.1, nympho: 1.25 },
        nightMode: 1.25,
        maxChance: 0.6,
        pleasure: { kiss: 0.03, boobs: 0.03, butt: 0.02, nipples: 0.05, pussy: 0.07, clit: 0.08, anal: 0.06 },
        pleasureMood: { proud: 0.7, cracked: 0.85, normal: 1, slutty: 1.15, nympho: 1.3 },
        pleasureCap: 0.95,
        desire: [6, 12],
        crack: { kiss: 0.2, boobs: 0.2, butt: 0.15, nipples: 0.3, pussy: 0.45, clit: 0.45, anal: 0.45 },
        lineMax: 60,
        talkAfter: 0.6,
        adjChance: 0.5
    };
    var CI = WET.CutIn;
    var GROUP = { boobs: 'top', nipples: 'top', butt: 'bottom', anal: 'bottom', pussy: 'front', clit: 'front', kiss: 'kiss' };
    var WEIGHTS = {
        dressed: { butt: 4, boobs: 3, kiss: 2 },
        exposed: { boobs: 4, butt: 3, nipples: 3, kiss: 2, pussy: 2, clit: 1, anal: 1 },
        naked: { boobs: 3, nipples: 3, butt: 2, pussy: 3, clit: 2, anal: 2, kiss: 1 }
    };
    var RACE_PREF = {
        goblin: { butt: 1.6, anal: 1.6, kiss: 0.6 },
        orc: { boobs: 1.6, nipples: 1.3 },
        lizardman: { kiss: 1.6, clit: 1.3 },
        werewolf: { butt: 1.5, boobs: 1.2 },
        yeti: { boobs: 1.7 },
        slime: { nipples: 1.6, anal: 1.6 },
        nerd: { boobs: 1.3, kiss: 0.6 },
        homeless: { butt: 1.3 }
    };
    var ARMS = {
        cover: ['Tachie leftarm 1 defend_1', 'Tachie rightarm 1 cover_1'],
        defend: ['Tachie leftarm 1 defend_1'],
        hip: ['Tachie rightarm 1 hip_1'],
        hair: ['Tachie leftarm 1 hair_1'],
        face: ['Tachie leftarm 1 face_1'],
        hairhip: ['Tachie leftarm 1 hair_1', 'Tachie rightarm 1 hip_1']
    };
    var KARRYN_NAME = '\\C[5]\\N[1]';

    function rand(a, b) { return a + Math.randomInt(b - a + 1); }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }

    H.lines = function () {
        if (H._lines) return H._lines;
        try { H._lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'harass_lines.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] harass lines', e); H._lines = {}; }
        return H._lines;
    };

    H.mood = function () { return WET.NPC ? WET.NPC.moodKey() : 'normal'; };

    H.dress = function () {
        var a = karryn();
        if (!a) return 'dressed';
        if (a.isNaked && a.isNaked()) return 'naked';
        var st = a.clothingStage || 1;
        if (st >= 3 || !a.isWearingPanties()) return 'exposed';
        return 'dressed';
    };

    H.chance = function () {
        var a = karryn();
        if (!a) return 0;
        var naked = H.dress() === 'naked', st = a.clothingStage || 1, D = CFG.dress, base;
        if (naked) base = D.naked;
        else if (st >= 5) base = D.noUniform;
        else if (st === 4) base = D.bothBoobs;
        else if (st === 3) base = D.oneBoob;
        else if (st === 2) base = D.loose;
        else base = D.neat;
        if (!naked && !a.isWearingPanties()) base += D.noPanties;
        if (a.isWearingGlovesAndHat && !a.isWearingGlovesAndHat()) base += D.noHat;
        var slut = a.slutLvl || 0, f = 0;
        for (var i = 0; i < CFG.slut.length; i++) if (slut >= CFG.slut[i][0]) { f = CFG.slut[i][1]; break; }
        if (!f && naked) f = CFG.nakedLowSlut;
        var c = base * f * (CFG.mood[H.mood()] || 1);
        if ($gameSwitches.value(11)) c *= CFG.nightMode;
        return Math.min(CFG.maxChance, c);
    };

    H.lookOf = function (ev, race) {
        var type = CI.RACE[race] || 'HUMAN', tone;
        if (type === 'HUMAN') { var t = ev.eventId() % 5; tone = t === 0 ? 'BLACK' : t === 1 ? 'PALE' : 'NORMAL'; }
        else tone = (ev.eventId() % 3) === 0 && type !== 'WEREWOLF' && type !== 'YETI' && type !== 'SLIME' ? 'DARK' : 'NORMAL';
        return { type: type, style: 'HALF', tone: tone };
    };
    H.cutId = function (act, ev, race) {
        var look = H.lookOf(ev, race);
        return CI.has(act, look) ? CI.resolve(act, look) : undefined;
    };

    H.chooseAct = function (ev, race) {
        var a = karryn(), dress = H.dress(), w = WEIGHTS[dress], pref = RACE_PREF[race] || {}, list = [], total = 0;
        Object.keys(w).forEach(function (act) {
            if (act === 'nipples' && dress === 'exposed' && !(a.isClothingAtStageSeeOneBoob && a.isClothingAtStageSeeOneBoob())) return;
            if ((act === 'pussy' || act === 'clit') && dress === 'exposed' && !(a.isClothingAtStageAccessPussy && a.isClothingAtStageAccessPussy() && !a.isWearingPanties())) return;
            if (act === 'anal' && dress === 'exposed' && !(a.isClothingAtStageAccessAnal && a.isClothingAtStageAccessAnal() && !a.isWearingPanties())) return;
            if (H.cutId(act, ev, race) === undefined) return;
            var n = w[act] * (pref[act] || 1);
            list.push([act, n]);
            total += n;
        });
        if (!list.length) return null;
        var r = Math.random() * total;
        for (var i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; }
        return list[list.length - 1][0];
    };

    function wrap(text) {
        var out = [], row = '';
        String(text).split(' ').forEach(function (word) {
            var test = row ? row + ' ' + word : word;
            if (row && test.length > CFG.lineMax) { out.push(row); row = word; } else row = test;
        });
        if (row) out.push(row);
        return out;
    }

    function say(list, name, text) {
        if (!text) return;
        list.push({ code: 356, indent: 0, parameters: ['Tachie showName ' + name] });
        var rows = wrap(text);
        for (var i = 0; i < rows.length; i += 4) {
            list.push({ code: 101, indent: 0, parameters: ['', 0, 0, 2, ''] });
            rows.slice(i, i + 4).forEach(function (r) { list.push({ code: 401, indent: 0, parameters: [r] }); });
        }
    }

    function poolFor(group, race, dress) {
        var g = group || {}, out = [];
        if (race && g[race]) out = out.concat(g[race]);
        if (!out.length || Math.random() < 0.5) out = out.concat(g.any || []);
        if (dress === 'naked' && g.naked && Math.random() < 0.6) out = g.naked.slice();
        return out;
    }

    H.npcName = function (race) {
        var L = H.lines(), base = (L.names || {})[race] || (race.charAt(0).toUpperCase() + race.slice(1));
        if (race === 'slime' || Math.random() >= CFG.adjChance) return base;
        var adj = pick(((L.adjectives || {})[H.mood()]) || (L.adjectives || {}).any);
        return adj ? adj + ' ' + base : base;
    };

    H.build = function (ev, act, race) {
        var L = H.lines(), mood = H.mood(), dress = H.dress(), list = [], name = H.npcName(race), group = GROUP[act];
        var npcLine = race === 'slime' ? pick((L.slime || {})[act] || (L.slime || {}).any) : pick(poolFor((L.npc || {})[act], race, dress));
        if (race !== 'slime' && Math.random() < 0.4) npcLine = pick(poolFor(L.race, race, dress)) || npcLine;
        var K = ((L.karryn || {})[mood]) || ((L.karryn || {}).normal) || {};
        var kPool = (K[group] || []).slice();
        if (dress === 'naked' && K.naked && Math.random() < 0.5) kPool = K.naked.slice();
        var reply = pick(kPool) || { t: '...!', f: 'eyes sitayoko1 eyebrows koma2 mouth ku2 hoppe 1' };
        var after = Math.random() < CFG.talkAfter && race !== 'slime' ? pick(((L.after || {})[mood]) || []) : null;

        list.push({ code: 355, indent: 0, parameters: ['WET.Harass.begin(' + ev.eventId() + ');'] });
        list.push({ code: 230, indent: 0, parameters: [18] });
        list.push({ code: 117, indent: 0, parameters: [9] });
        say(list, name, npcLine);
        list.push({ code: 355, indent: 0, parameters: ['WET.Harass.touch(this);'] });
        list.push({ code: 230, indent: 0, parameters: [6] });
        list.push({ code: 355, indent: 0, parameters: ['WET.Harass.release();'] });
        if (reply.f) list.push({ code: 356, indent: 0, parameters: ['WET_Karryn ' + reply.f] });
        (ARMS[reply.a] || []).forEach(function (c) { list.push({ code: 356, indent: 0, parameters: [c] }); });
        say(list, KARRYN_NAME, reply.t);
        if (after) say(list, name, after);
        list.push({ code: 355, indent: 0, parameters: ['WET.Harass.end();'] });
        list.push({ code: 117, indent: 0, parameters: [8] });
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    };

    H.voice = function (act) { CI.voice(act); };

    H.effects = function (act) {
        var a = karryn(), mood = H.mood();
        if (!a) return;
        CI.desire(act, rand(CFG.desire[0], CFG.desire[1]), a);
        try {
            var op = a.orgasmPoint ? a.orgasmPoint() : 0;
            if (op > 0) {
                var add = Math.round(op * (CFG.pleasure[act] || 0.03) * (CFG.pleasureMood[mood] || 1));
                a.setPleasure(Math.min(Math.floor(op * CFG.pleasureCap), (a.pleasure || 0) + add));
            }
        } catch (e) { console.error('[W.E.T] harass pleasure', e); }
        CI.record(act, a);
        var N = WET.Nature;
        if (N && N.isProud && N.isProud() && N.crack) { try { N.crack(CFG.crack[act] || 0.2); } catch (e) { } }
        if (a.setCacheChanged) a.setCacheChanged();
    };

    H.begin = function (evId) {
        var ev = $gameMap.event(evId), cur = H.current;
        if (!ev || !cur) return;
        ev.turnTowardPlayer();
        $gamePlayer.turnTowardCharacter(ev);
        ev.requestBalloon(cur.mood === 'nympho' || cur.mood === 'slutty' ? 4 : 1);
    };

    H.touch = function (interp) {
        var cur = H.current, a = karryn();
        if (!cur || !a) return;
        var id = H.cutId(cur.act, cur.ev, cur.race);
        var r = id !== undefined ? CI.play(id, null, { battle: false }) : { shown: false, frames: 0 };
        H.voice(cur.act);
        H.effects(cur.act);
        if (interp && interp.wait) interp.wait(r.shown ? r.frames + 50 : 30);
    };

    H.release = function () { CI.stop(); };

    H.end = function () {
        var cur = H.current;
        H.current = null;
        if (!cur) return;
        var ev = $gameMap.event(cur.evId);
        if (!ev) return;
        if (cur.mood === 'proud' || cur.mood === 'cracked') {
            ev.requestBalloon(6);
            if (!ev._wetNpcState || !ev._wetNpcState.walk) ev.jump(0, 0);
        } else if (cur.mood === 'nympho' || cur.mood === 'slutty') {
            ev.requestBalloon(4);
        } else {
            ev.requestBalloon(3);
        }
        var a = karryn();
        try { if (a && a.emoteMapPose) a.emoteMapPose(false, false, true); } catch (e) { }
    };

    H.eligible = function (ev) {
        if (!WET.NPC || !(ev instanceof Game_Event) || ev._erased || !ev.event() || ev.isTransparent()) return null;
        var info = WET.NPC.parse(ev.event().name);
        if (!info || !info.bubble) return null;
        var w = ev._wetNpcState && ev._wetNpcState.walk;
        if (w && w.hidden) return null;
        return info;
    };

    H.canRun = function () {
        if (!$gameMap || !(SceneManager._scene instanceof Scene_Map)) return false;
        if (CFG.maps && CFG.maps.indexOf($gameMap.mapId()) < 0) return false;
        if ($gameMap.isEventRunning() || $gameMessage.isBusy() || $gamePlayer.isTransferring()) return false;
        var a = karryn();
        return !!a && a.poseName === POSE_MAP;
    };

    H.start = function (ev, info, act) {
        act = act || H.chooseAct(ev, info.race);
        if (!act) return false;
        H.current = { evId: ev.eventId(), ev: ev, race: info.race, act: act, mood: H.mood() };
        $gameMap._interpreter.setup(H.build(ev, act, info.race), 0);
        H.cd = CFG.globalCd;
        return true;
    };

    H.force = function (evId, act) {
        var ev = $gameMap.event(evId), info = ev && H.eligible(ev);
        if (!info) return 'not a $ npc';
        return H.start(ev, info, act) ? 'started ' + (act || H.current.act) : 'no act';
    };

    H.cd = 0;
    var tick = 0;
    H.update = function () {
        if (H.cd > 0) H.cd--;
        if (++tick % CFG.check) return;
        if (!$gameMap || (CFG.maps && CFG.maps.indexOf($gameMap.mapId()) < 0)) return;
        var px = $gamePlayer.x, py = $gamePlayer.y, ready = H.cd <= 0 && H.canRun(), started = false;
        $gameMap.events().forEach(function (ev) {
            var info = H.eligible(ev);
            if (!info) return;
            var st = ev._wetHarass = ev._wetHarass || { armed: true, cd: 0 };
            if (st.cd > 0) st.cd = Math.max(0, st.cd - CFG.check);
            var d = Math.max(Math.abs($gameMap.deltaX(ev.x, px)), Math.abs($gameMap.deltaY(ev.y, py)));
            if (d >= CFG.rearm) { st.armed = true; return; }
            if (d > CFG.range || !st.armed || started || !ready) return;
            st.armed = false;
            if (st.cd > 0) return;
            if (Math.random() >= H.chance()) return;
            if (H.start(ev, info)) { st.cd = CFG.npcCd; started = true; }
        });
    };

    var _mapUpdate = Game_Map.prototype.update;
    Game_Map.prototype.update = function () {
        _mapUpdate.apply(this, arguments);
        try { H.update(); } catch (e) { console.error('[W.E.T] harass', e); }
    };
})();
