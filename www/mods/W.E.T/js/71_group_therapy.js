// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var INF = WET.Infirmary, IP = WET.InfPose;

    var GT = WET.GroupTherapy = {
        ID: 5671, POSE: 4, active: false, token: 0, last: null,
        HOLES: ['pussy', 'anal', 'mouth', 'hand'],
        ANON: ['human', 'human', 'orc', 'goblin', 'lizardman', 'nerd'],
        GOLD_PER_MAN: 25, LOG_SLACK: 2, LOG_WAIT_MAX: 9000,
        BEAT: { offer: 1800, gather: 1200, fadeIn: 950, reveal: 1650, lie: 3400, hole: 3600, fuck: 3800, peak: 3400, orgasm: 2600, cum: 4300, after: 3200, end: 4600, close: 2600 }
    };

    var DEF = { id: GT.ID, key: 'group', ik: 'INF_GROUP', icon: 295, min: 0, name: 'Group Therapy',
                desc: 'Call every patient in the ward to your bed and let them use all of you at once. No going back: the shift ends when it is over.' };
    var at = INF.SKILLS.indexOf(INF.byKey.straddle);
    INF.SKILLS.splice(at >= 0 ? at + 1 : INF.SKILLS.length, 0, DEF);
    INF.byId[DEF.id] = DEF;
    INF.byKey[DEF.key] = DEF;

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function EX() { return WET.InfExtras || { has: function () { return false; } }; }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    function shuffle(list) {
        for (var i = list.length - 1; i > 0; i--) { var j = Math.randomInt(i + 1), t = list[i]; list[i] = list[j]; list[j] = t; }
        return list;
    }

    var _records = INF.records;
    INF.records = function () {
        var r = _records.apply(this, arguments);
        if (r.group === undefined) r.group = 0;
        if (r.exhausted === undefined) r.exhausted = 0;
        if (r.collapsed === undefined) r.collapsed = 0;
        if (r.milked === undefined) r.milked = 0;
        return r;
    };
    var _ejaculate = INF.ejaculate;
    INF.ejaculate = function () {
        INF.records().milked++;
        return _ejaculate.apply(this, arguments);
    };

    GT.lines = null;
    GT.loadLines = function () {
        if (GT.lines) return GT.lines;
        try { GT.lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'group_therapy_lines.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] group therapy lines', e); GT.lines = {}; }
        return GT.lines;
    };
    function level() { return Math.max(1, INF.level()); }
    function byLevel(group) {
        if (!group) return [];
        if (Array.isArray(group)) return group;
        for (var l = level(); l >= 0; l--) if (group[l] && group[l].length) return group[l];
        for (var u = level() + 1; u <= 3; u++) if (group[u] && group[u].length) return group[u];
        return [];
    }
    function fill(text, slot) {
        var s = GT.slots || {};
        return String(text).replace(/\{(hand|mouth|pussy|anal|name)\}/g, function (_, k) {
            var x = k === 'name' ? slot : s[k];
            return x ? x.name : 'a patient';
        });
    }
    function rows(entry) { return Array.isArray(entry) ? entry : [entry]; }
    GT.say = function (key) {
        var L = GT.loadLines(), nat = INF.nature(), pool = [], base = GT.mode === 'exhausted' ? key + '@exhausted' : key;
        if (nat && L[base + '@' + nat] && Math.random() < 0.75) pool = byLevel(L[base + '@' + nat]);
        if (!pool.length) pool = byLevel(L[base]);
        if (!pool.length) return;
        var r = rows(pick(pool) || []);
        r.forEach(function (t, i) { INF.log('\\fb\\C[5]' + (i === 0 ? '"' : '') + fill(t) + (i === r.length - 1 ? '"' : '')); });
    };
    GT.patientSay = function (slot, key) {
        if (!slot) return;
        if (GT.TALK_KEYS.indexOf(key) >= 0) GT.grunt(slot, 'talk', 85);
        var L = GT.loadLines(), race = slot.race === 'nerd' ? 'nerd' : slot.race;
        var pool = (GT.mode === 'exhausted' && L[key + '@exhausted'] && Math.random() < 0.75 ? L[key + '@exhausted'] : null) ||
                   (L[key + '@' + race] && Math.random() < 0.6 ? L[key + '@' + race] : null) || L[key] || [];
        var r = rows(pick(pool) || []);
        r.forEach(function (t, i) {
            INF.log((i === 0 ? '\\C[27]' + slot.name + '\\C[0]: "' : '') + fill(t, slot) + (i === r.length - 1 ? '"' : ''));
        });
    };
    GT.VOICES = {
        thug: { talk: ['voice_thug_hehe1', 'voice_thug_hehe2', 'voice_thug_hey1', 'voice_thug_hey2', 'voice_thug_hey3'], grunt: ['voice_thug_hey3', 'voice_thug_hey4', 'voice_thug_hey5'] },
        goblin: { talk: ['voice_goblin_hehe1', 'voice_goblin_hehe2', 'voice_goblin_hehe3', 'voice_goblin_hehe4', 'voice_goblin_hey1', 'voice_goblin_hey2'], grunt: ['voice_goblin_skill1', 'voice_goblin_skill2', 'voice_goblin_skill3', 'voice_goblin_skill4'] },
        lizardman: { talk: ['voice_lizardman_hey1', 'voice_lizardman_hey2', 'voice_lizardman_hey3'], grunt: ['voice_lizardman_skill1', 'voice_lizardman_skill2', 'voice_lizardman_skill3', 'voice_lizardman_skill4'] },
        orc: { talk: ['voice_orc_hehe1', 'voice_orc_hehe2', 'voice_orc_hey1'], grunt: ['voice_orc_skill1', 'voice_orc_skill2', 'voice_orc_skill3', 'voice_orc_skill4'] },
        prisoner: { talk: ['voice_prisoner_hehe1', 'voice_prisoner_hehe2', 'voice_prisoner_hehe3', 'voice_prisoner_hehe4', 'voice_prisoner_hehe5', 'voice_prisoner_hey3', 'voice_prisoner_hey4', 'voice_prisoner_hey5'], grunt: ['voice_prisoner_oh1', 'voice_prisoner_oh2', 'voice_prisoner_hey1', 'voice_prisoner_hey2'] }
    };
    GT.TALK_KEYS = ['gtp_join', 'gtp_fuck', 'gtp_after', 'p_talk', 'p_greet', 'p_greet_fake', 'p_hard', 'p_horny', 'p_lewd', 'p_stared', 'p_impatient'];
    GT.voiceSet = function (e, race) {
        if (e && e.isThugType) return 'thug';
        var r = e ? INF.raceOf(e) : race;
        return GT.VOICES[r] ? r : 'prisoner';
    };
    GT.grunt = function (slot, kind, volume) {
        if (!slot || !AudioManager.playEnemyVoiceSe) return;
        var name = pick(GT.VOICES[GT.voiceSet(slot.e, slot.race)][kind || 'talk']);
        if (name) AudioManager.playEnemyVoiceSe({ name: name, pan: 0, pitch: 95 + Math.randomInt(11), volume: volume || 85 });
    };
    var _patientSay = INF.patientSay;
    INF.patientSay = function (e, key) {
        var p = e && e._wetPatient;
        if (p) {
            if (GT.TALK_KEYS.indexOf(key) >= 0 && Math.random() < 0.5) GT.grunt({ e: e, race: p.race }, 'talk', 80);
        }
        return _patientSay.apply(this, arguments);
    };
    GT.narrate = function (key) {
        var L = GT.loadLines(), ex = GT.mode === 'exhausted' ? byLevel(L['n_' + key + '@exhausted']) : [];
        var r = rows(pick(ex.length ? ex : byLevel(L['n_' + key])) || []);
        r.forEach(function (t) { INF.log('\\C[8]' + fill(t) + '\\C[0]'); });
    };

    GT.lustOK = function () {
        var nat = INF.nature(), lv = INF.level(), soft = EX().has('GROUP'), N = WET.Nature;
        if (nat === 'nympho') return true;
        var need = soft ? 1 : 2;
        if (nat === 'proud') return lv >= need && !!N && N.crackRatio() >= (soft ? 0.35 : 0.5);
        return lv >= need;
    };
    GT.holesOK = function () {
        var ok = INF.lewdOK(karryn());
        return ok.hj && ok.bj && (ok.pussy || ok.anal);
    };
    var _show = INF.show;
    INF.show = function (d) {
        if (GT.active) return false;
        if (d.key !== 'group') return _show.apply(this, arguments);
        if (!INF.active || !INF.data || INF.data.act || INF.data.hold) return false;
        var st = karryn()._wetInf, e = INF.current(), p = e && e._wetPatient;
        return !!st && st.pose === 1 && !!p && !p.sheet && GT.holesOK();
    };
    var _can = INF.can;
    INF.can = function (d) {
        if (d.key !== 'group') return _can.apply(this, arguments);
        if (!INF.show(d)) return false;
        var e = INF.current(), p = e._wetPatient;
        return p.erect && INF.stock(e) > 0 && GT.lustOK();
    };
    var _act = INF.karrynAct;
    INF.karrynAct = function (user, key) {
        if (key === 'group') { if (INF.active && INF.data && !GT.active) GT.start(INF.current()); return 0; }
        if (GT.active) return 0;
        return _act.apply(this, arguments);
    };

    function anonLook() {
        var race = pick(GT.ANON), look = { race: race, style: null, skin: 'normal' };
        if (race === 'human' || race === 'nerd') { look.style = pick(['skin', 'half', 'cut']); look.skin = pick(['pale', 'normal', 'normal', 'black']); }
        else look.skin = Math.random() < 0.3 ? 'dark' : 'normal';
        return look;
    }
    GT.cockKey = function (look) {
        if (look.race === 'human' || look.race === 'nerd') return 'human_' + (look.style || 'half') + '_' + (look.skin || 'normal');
        return look.race + '_' + (look.skin === 'dark' ? 'dark' : 'normal');
    };
    function makeSlot(e, hole) {
        var look = e ? e._wetPatient : anonLook();
        return { e: e || null, p: e ? e._wetPatient : null, race: look.race, style: look.style, skin: look.skin,
                 name: e ? e.name() : (look.race === 'human' ? 'Another inmate' : 'Another ' + look.race), hole: hole, key: GT.cockKey(look) };
    }
    GT.buildSlots = function (first) {
        var d = INF.data, ok = INF.lewdOK(karryn()), holes = [];
        var all = GT.mode === 'exhausted';
        if (ok.pussy || all) holes.push('pussy');
        if (ok.anal || all) holes.push('anal');
        holes.push('mouth', 'hand');
        var others = shuffle(d.beds.concat(d.queue).filter(function (x) {
            return x && x !== first && x._wetPatient && !x._wetPatient.done && INF.stock(x) > 0;
        }));
        var slots = {};
        holes.forEach(function (h, i) { slots[h] = makeSlot(i === 0 ? first : others.shift() || null, h); });
        return slots;
    };
    GT.men = function () { return GT.HOLES.map(function (h) { return GT.slots && GT.slots[h]; }).filter(function (s) { return !!s; }); };

    GT.FACES = {
        proud: { eyes: ['eyes_concentrated', 'eyes_default'], brows: ['eyebrows_oko1', 'eyebrows_kiri2'], mouth: ['mouth_disgust', 'mouth_open'] },
        1: { eyes: ['eyes_concentrated', 'eyes_default'], brows: ['eyebrows_koma1', 'eyebrows_koma2'], mouth: ['mouth_open', 'mouth_default'] },
        2: { eyes: ['eyes_concentrated_h', 'eyes_default_h'], brows: ['eyebrows_koma2', 'eyebrows_nico1'], mouth: ['mouth_smile_open', 'mouth_open', 'mouth_tongue_out'] },
        3: { eyes: ['eyes_default_h', 'eyes_concentrated_h'], brows: ['eyebrows_nico2', 'eyebrows_nico1'], mouth: ['mouth_tongue_out', 'mouth_licking_lips', 'mouth_smile_open'] },
        nympho: { eyes: ['eyes_default_h'], brows: ['eyebrows_nico2', 'eyebrows_nico1'], mouth: ['mouth_tongue_out', 'mouth_licking_lips', 'mouth_kawaii'] },
        start_proud: { eyes: ['eyes_default'], brows: ['eyebrows_oko1'], mouth: ['mouth_disgust'] },
        start_1: { eyes: ['eyes_default'], brows: ['eyebrows_koma1'], mouth: ['mouth_default'] },
        start_2: { eyes: ['eyes_default_h'], brows: ['eyebrows_nico1'], mouth: ['mouth_smile'] },
        start_3: { eyes: ['eyes_default_h'], brows: ['eyebrows_nico2'], mouth: ['mouth_licking_lips', 'mouth_kawaii'] },
        orgasm: { eyes: ['eyes_closed'], brows: ['eyebrows_koma2'], mouth: ['mouth_tongue_out', 'mouth_open'] },
        after_proud: { eyes: ['eyes_default'], brows: ['eyebrows_kiri1'], mouth: ['mouth_disgust'] },
        after_1: { eyes: ['eyes_concentrated'], brows: ['eyebrows_koma1'], mouth: ['mouth_open'] },
        after_2: { eyes: ['eyes_default_h'], brows: ['eyebrows_koma2'], mouth: ['mouth_smile_open'] },
        after_3: { eyes: ['eyes_default_h'], brows: ['eyebrows_nico2'], mouth: ['mouth_kawaii', 'mouth_licking_lips'] },
        exhausted: { eyes: ['eyes_concentrated', 'eyes_closed', 'eyes_concentrated_h'], brows: ['eyebrows_koma1', 'eyebrows_koma2'], mouth: ['mouth_open', 'mouth_tongue_out'] },
        start_exhausted: { eyes: ['eyes_closed', 'eyes_concentrated'], brows: ['eyebrows_koma1'], mouth: ['mouth_open'] },
        after_exhausted: { eyes: ['eyes_closed', 'eyes_concentrated'], brows: ['eyebrows_koma2'], mouth: ['mouth_open', 'mouth_tongue_out'] }
    };
    function moodKey(prefix) {
        var nat = INF.nature(), lv = level();
        if (GT.mode === 'exhausted' && (prefix || nat !== 'nympho')) return prefix ? prefix + '_exhausted' : 'exhausted';
        var k = nat === 'proud' ? 'proud' : nat === 'nympho' ? (prefix ? '3' : 'nympho') : String(Math.min(3, lv));
        return prefix ? prefix + '_' + k : k;
    }
    GT.face = function (key) {
        var st = karryn()._wetInf, row = GT.FACES[key] || GT.FACES[moodKey()];
        if (!st) return;
        st.face = { eyes: pick(row.eyes), brows: pick(row.brows), mouth: pick(row.mouth) };
        st.blush = true;
    };

    GT.pubic = function (a, open) {
        if (typeof ConfigManager !== 'undefined' && ConfigManager.displayPubic === false) return null;
        var c = a.getPubicColorName ? a.getPubicColorName() : 'purple';
        c = c === 'black' || c === 'blond' ? c : 'purple';
        var id = typeof ConfigManager !== 'undefined' ? ConfigManager.KarrynPubicStyle : 1;
        var style = typeof PUBIC_STYLE_TRIMMED_ID !== 'undefined' && id === PUBIC_STYLE_TRIMMED_ID ? 'trimmed'
                  : typeof PUBIC_STYLE_BUSHY_ID !== 'undefined' && id === PUBIC_STYLE_BUSHY_ID ? 'bushy' : 'normal';
        return 'pubic_' + c + (open ? '_open_' : '_') + style;
    };
    IP.RULES[4] = function (s, a) {
        var g = s.gt || { cum: {} }, c = g.cum || {}, cup = IP.cup(a), fl = IP.fluids(a);
        var L = ['background', 'bodybase_shadow', 'bodybase', 'hair' + IP.hair(a), 'hat', 'vinetta', cup];
        if (cup !== 'hcup') L.push(cup + '_shadow');
        if (g.hand) {
            L.push('arm_handjob', 'arm_handjob_shadow', 'chin_rightarm_hj_' + g.hand);
            if (cup !== 'hcup') L.push(cup + '_shadow_handjob');
            if (c.hand) L.push(g.hand.indexOf('orc_') === 0 ? 'zaa_chin_hj_only_orc' : 'zaa_chin_hj', 'zaa_rightarm_handjob');
        } else {
            L.push('arm_relax');
            if (c.hand) L.push('zaa_rightarm_relax');
        }
        if (c.hand || fl.boobs > 0) L.push('zaa_boobs_' + cup);
        if (c.hand) L.push('zaa_belly_1');
        if (g.pussy) {
            L.push('pussy_open_sex', 'chin_manko_' + g.pussy);
            if (c.pussy) L.push('zaa_chin_manko_1', 'zaa_crotch_sex');
        } else if (c.pussy || fl.pussy > 0) L.push('zaa_crotch');
        var pub = GT.pubic(a, !!g.pussy);
        if (pub) L.push(pub);
        if (g.anal) {
            L.push('anal_open_sex', 'chin_anaru_' + g.anal);
            if (c.anal) L.push('zaa_chin_anaru_1', 'zaa_anaru_open_sex');
        } else if (c.anal || fl.anal > 0) L.push('zaa_anaru_1');
        if (c.anal || fl.anal > 0 || fl.butt > 0) L.push('zaa_butt_spread_1');
        if (g.drip) L.push('zaa_rightleg', 'zaa_leftleg_1');
        if (s.wet || fl.juice > 0) L.push('zaa_wet_1');
        var f = s.face || {};
        if (g.mouth) {
            L.push('chin_mouth_' + g.mouth);
            if (c.mouth) L.push('zaa_chin_mouth_1');
            var M = WET.INF_MOTION;
            var top = Math.max(1, Math.min(6, g.feraMax || 6));
            if (M && M.enabled && M[4]) for (var k = 1; k <= top; k++) L.push('mouth_fera_' + k);
            else L.push('mouth_fera_' + Math.min(top, g.fera || 2));
        } else L.push(f.mouth || 'mouth_default');
        if (c.mouth || fl.face > 0) L.push('zaa_face_1');
        var st = IP.strays(a);
        if (st.face) L.push('stray_face_1');
        if (st.crotch) L.push('stray_groin_' + st.crotch);
        if (st.butt) L.push('stray_butt_' + st.butt);
        if (st.boobs) L.push('stray_boobs_empty_' + st.boobs);
        L.push(f.eyes || 'eyes_default', f.brows || 'eyebrows_kiri1');
        if (s.blush) L.push('blush');
        if (s.sweat) L.push('sweat_1');
        if (s.smoke) L.push('smoke_postsex');
        return L;
    };
    var _setFace = IP.setFace;
    IP.setFace = function (s) {
        if (s && s.pose === GT.POSE) return s.face;
        return _setFace.apply(this, arguments);
    };

    GT.feraFrames = function () {
        var lv = INF.level(), nat = INF.nature();
        var n = nat === 'nympho' || lv >= 3 ? 6 : lv >= 2 ? 4 : 2;
        return nat === 'proud' ? Math.min(n, 4) : n;
    };

    GT.HEART_COLORS = ['#ff4fa8', '#ff8fcf', '#ff2d6f', '#c86bff', '#ffd6ec', '#ff6b9d', '#e040fb', '#ffffff'];
    GT.FADE = { fadeIn: 0.45, hold: 2.45, out: 1.2, spawnUntil: 2.6, hearts: 70 };
    var heartCache = {};
    GT.heartBitmap = function (size, color) {
        var key = size + color;
        if (heartCache[key]) return heartCache[key];
        var pad = Math.ceil(size * 0.35), b = new Bitmap(size + pad * 2, size + pad * 2), c = b._context, x = pad + size / 2, y = pad;
        c.save();
        c.shadowColor = color; c.shadowBlur = pad;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x, y + size * 0.3);
        c.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size * 0.3);
        c.bezierCurveTo(x - size / 2, y + size * 0.6, x, y + size * 0.78, x, y + size);
        c.bezierCurveTo(x, y + size * 0.78, x + size / 2, y + size * 0.6, x + size / 2, y + size * 0.3);
        c.bezierCurveTo(x + size / 2, y, x, y, x, y + size * 0.3);
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.beginPath();
        c.ellipse(x - size * 0.24, y + size * 0.24, size * 0.09, size * 0.06, -0.6, 0, Math.PI * 2);
        c.fill();
        c.restore();
        b._setDirty();
        return (heartCache[key] = b);
    };
    function Sprite_GtHearts() { this.initialize.apply(this, arguments); }
    Sprite_GtHearts.prototype = Object.create(Sprite.prototype);
    Sprite_GtHearts.prototype.constructor = Sprite_GtHearts;
    Sprite_GtHearts.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        var w = Graphics.width, h = Graphics.height, F = GT.FADE;
        this.black = new Sprite(new Bitmap(w, h));
        this.black.bitmap.fillAll('#000000');
        this.black.opacity = 0;
        this.addChild(this.black);
        this.t0 = performance.now();
        this.hearts = [];
        for (var i = 0, n = GT.mode === 'exhausted' ? 0 : F.hearts; i < n; i++) {
            var size = 8 + Math.randomInt(18), sp = new Sprite(GT.heartBitmap(size, pick(GT.HEART_COLORS)));
            sp.anchor.x = 0.5; sp.anchor.y = 0.5;
            sp.x = 40 + Math.random() * (w - 80); sp.y = 40 + Math.random() * (h - 80);
            sp.visible = false;
            this.addChild(sp);
            this.hearts.push({ sp: sp, at: 0.2 + Math.random() * (F.spawnUntil - 0.2), life: 1.0 + Math.random() * 0.9,
                               rise: 10 + Math.random() * 30, spin: (Math.random() - 0.5) * 0.6, y0: sp.y, s: 0.7 + Math.random() * 0.6 });
        }
    };
    Sprite_GtHearts.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var F = GT.FADE, t = (performance.now() - this.t0) / 1000;
        var a = t < F.fadeIn ? t / F.fadeIn : t < F.hold ? 1 : Math.max(0, 1 - (t - F.hold) / F.out);
        this.black.opacity = Math.round(255 * a);
        this.hearts.forEach(function (h) {
            var k = (t - h.at) / h.life;
            if (k < 0 || k > 1) { h.sp.visible = false; return; }
            h.sp.visible = true;
            var pop = k < 0.22 ? k / 0.22 : 1;
            var back = 1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2);
            h.sp.scale.x = h.sp.scale.y = h.s * Math.max(0, back) * (1 + 0.06 * Math.sin(t * 9 + h.at * 7));
            h.sp.rotation = h.spin * Math.sin(t * 3 + h.at);
            h.sp.y = h.y0 - h.rise * k;
            h.sp.opacity = Math.round(255 * (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3) * Math.min(1, a * 1.4));
        });
        if (t > F.hold + F.out + 0.1) this.finish();
    };
    Sprite_GtHearts.prototype.finish = function () {
        if (this.parent) this.parent.removeChild(this);
        if (GT.overlay === this) GT.overlay = null;
    };
    GT.Sprite_Hearts = Sprite_GtHearts;
    GT.transition = function () {
        var scene = SceneManager._scene;
        if (!scene) return;
        if (GT.overlay) GT.overlay.finish();
        GT.overlay = new Sprite_GtHearts();
        scene.addChild(GT.overlay);
        if (GT.mode === 'exhausted') return;
        INF.se('+Se8_Heart', 90);
        later(700, function () { INF.se('+Se8_Heart', 70); });
    };

    GT.preload = function () {
        var names = ['background', 'bodybase', 'bodybase_shadow', 'arm_relax', 'arm_handjob', 'arm_handjob_shadow', 'pussy_open_sex', 'anal_open_sex',
                     'zaa_chin_manko_1', 'zaa_crotch_sex', 'zaa_chin_anaru_1', 'zaa_anaru_1', 'zaa_anaru_open_sex', 'zaa_chin_mouth_1', 'zaa_chin_hj', 'zaa_chin_hj_only_orc', 'zaa_face_1',
                     'zaa_belly_1', 'zaa_crotch', 'zaa_butt_spread_1', 'zaa_rightleg', 'zaa_leftleg_1', 'zaa_rightarm_handjob', 'zaa_rightarm_relax',
                     'smoke_postsex', 'blush', 'sweat_1', 'vinetta', 'hat', 'mouth_fera_1', 'mouth_fera_2', 'mouth_fera_3', 'mouth_fera_4', 'mouth_fera_5', 'mouth_fera_6'];
        var cup = IP.cup(karryn());
        names.push(cup, cup + '_shadow', cup + '_shadow_handjob', 'zaa_boobs_' + cup, 'hair' + IP.hair(karryn()), GT.pubic(karryn(), false), GT.pubic(karryn(), true));
        Object.keys(GT.FACES).forEach(function (k) { var r = GT.FACES[k]; names = names.concat(r.eyes, r.brows, r.mouth); });
        GT.men().forEach(function (s) {
            names.push({ pussy: 'chin_manko_', anal: 'chin_anaru_', mouth: 'chin_mouth_', hand: 'chin_rightarm_hj_' }[s.hole] + s.key);
        });
        IP.filesFor(GT.POSE, names.filter(Boolean)).forEach(function (f) {
            try { ImageManager.loadTachie(f, 'img/karryn/' + IP.FOLDER[IP.POSE[GT.POSE]] + '/'); } catch (e) { }
        });
    };

    function refresh() {
        var a = karryn();
        if (a && a._wetInf) IP.refresh(a);
    }
    function later(ms, fn) {
        var tok = GT.token;
        setTimeout(function () {
            if (tok !== GT.token || !INF.active || !GT.active) return;
            try { fn(); } catch (e) { console.error('[W.E.T] group therapy', e); }
            refresh();
        }, ms);
    }
    function logBacklog() {
        var w = BattleManager._logWindow;
        return w && w._methods ? w._methods.length : 0;
    }
    function seq(steps) {
        var tok = GT.token, list = steps.filter(Boolean), i = 0;
        function next() {
            if (i >= list.length) return;
            var step = list[i++], start = Date.now();
            setTimeout(function wait() {
                if (tok !== GT.token || !INF.active || !GT.active) return;
                if (logBacklog() > GT.LOG_SLACK && Date.now() - start < step[0] + GT.LOG_WAIT_MAX) { setTimeout(wait, 100); return; }
                try { step[1](); } catch (e) { console.error('[W.E.T] group therapy', e); }
                refresh();
                next();
            }, step[0]);
        }
        next();
    }
    function g() { return karryn()._wetInf.gt; }
    function pleasure(ratio) {
        var a = karryn();
        a.gainPleasure(Math.max(1, Math.round(a.orgasmPoint() * ratio)));
    }
    function rec(fn) { try { fn(karryn()); } catch (e) { console.error('[W.E.T] group therapy record', e); } }

    GT.moanFiles = null;
    GT.moan = function (kind) {
        if (!kind) { if (AudioManager.isMoanPlaying && AudioManager.isMoanPlaying()) AudioManager.stopMoan(); return; }
        var lang = ConfigManager.remVoiceLanguage === RemLanguageEN ? '_en.' : '_jp.';
        if (!GT.moanFiles) {
            try { GT.moanFiles = fs.readdirSync(path.join(path.dirname(process.mainModule.filename), 'audio', 'moan')); }
            catch (e) { GT.moanFiles = []; }
        }
        for (var lv = Math.max(1, Math.min(3, INF.level() + 1)); lv >= 0; lv--) {
            var head = 'moan_' + kind + '_exp' + lv + '_';
            var list = GT.moanFiles.filter(function (f) { return f.indexOf(head) === 0 && f.indexOf(lang) > 0; });
            if (list.length) {
                var f = pick(list);
                if (AudioManager.isMoanPlaying && AudioManager.isMoanPlaying()) AudioManager.stopMoan();
                AudioManager.playMoan({ name: f.slice(0, f.lastIndexOf('.')), pan: 0, pitch: 100, volume: 100 });
                return;
            }
        }
    };
    function tick() {
        var x = g();
        if (!x) return;
        var M = WET.INF_MOTION && WET.INF_MOTION[4], m = M && M.modes[x.speed];
        if (m && m.depth > 0 && !x.cumming) {
            if (x.pussy || x.anal) INF.se(INF.SE.thrust, 55 + Math.randomInt(15));
            if (Math.random() < 0.45) INF.se(x.mouth ? INF.SE.suck : INF.SE.wet, 45);
        }
        later(Math.round((m ? m.period : 1) * 1000), tick);
    }

    function contact(slot, kind) {
        var e = slot && slot.e, p = slot && slot.p;
        var R = INF.records();
        R[{ hand: 'handjob', mouth: 'blowjob', pussy: 'pussy', anal: 'anal' }[kind]]++;
        if (!e || !p) return;
        p.contact = p.contact || {};
        rec(function (a) {
            if (!p.contact.any) { p.contact.any = true; a.addEnemySexualPartner(e); }
            if (kind === 'hand' && !p.contact.hj) { p.contact.hj = true; a.addToActorHandjobRecord(true, e, true); }
            if (kind === 'mouth' && !p.contact.bj) { p.contact.bj = true; a.addToActorBlowjobRecord(true, e, true); }
            if (kind === 'pussy' && !p.contact.pussy) { p.contact.pussy = true; a.addToActorPussyFuckedRecord(true, e, true); }
            if (kind === 'anal' && !p.contact.anal) { p.contact.anal = true; a.addToActorAnalFuckedRecord(true, e, true); }
        });
    }
    function enter(slot) {
        var x = g(), hole = slot.hole;
        x[hole] = slot.key;
        if (hole === 'mouth') x.feraMax = GT.feraFrames();
        contact(slot, hole);
        GT.narrate('gt_' + hole);
        GT.say('gt_' + hole);
        GT.patientSay(slot, 'gtp_' + hole);
        if (hole === 'pussy') { INF.se(INF.SE.insertPussy, 90); INF.hit('butt', 1.4); pleasure(0.1); }
        if (hole === 'anal') {
            INF.se(INF.SE.insertAnal, 90); INF.hit('butt', 1.4); pleasure(0.1);
            if (x.pussy) rec(function (a) { a.addToActorDoublePenetrationRecord(); });
        }
        if (hole === 'mouth') {
            INF.se(INF.SE.suck, 70); pleasure(0.06);
            if (x.pussy && x.anal) rec(function (a) { a.addToActorTriplePenetrationRecord(); });
            else if (x.pussy || x.anal) rec(function (a) { a.addToActorDoublePenetrationRecord(); });
        }
        if (hole === 'hand') { INF.se(INF.SE.wet, 60); pleasure(0.03); }
        x.speed = x.pussy || x.anal ? (x.mouth ? 'fuck' : 'slow') : 'slow';
        if (!x.mouth) GT.face();
        GT.moan(x.mouth ? 'fera' : x.pussy || x.anal ? 'sex' : 'whisper');
    }

    var LIQUID = {
        hand: function (a, ml, e) { a.increaseLiquidBukkakeLeftBoob(Math.ceil(ml / 2)); a.increaseLiquidBukkakeRightBoob(Math.floor(ml / 2)); if (e) a.addToActorBukkakeTotalRecord(true, e, true); },
        mouth: function (a, ml, e) { a.increaseLiquidSwallow(ml); if (e) a.addToActorSwallowRecord(true, e, true); },
        pussy: function (a, ml, e) { a.increaseLiquidCreampiePussy(ml); if (e) a.addToActorPussyCreampieRecord(true, e, true); },
        anal: function (a, ml, e) { a.increaseLiquidCreampieAnal(ml); if (e) a.addToActorAnalCreampieRecord(true, e, true); }
    };
    var CUT = { hand: 'body', mouth: 'mouth', pussy: 'pussy', anal: 'anal' };
    var VOICE = { hand: 'karryn_ejaculate_bukkake', mouth: 'karryn_ejaculate_swallow', pussy: 'karryn_ejaculate_pussy', anal: 'karryn_ejaculate_anal' };
    function cum(slot) {
        var a = karryn(), x = g(), e = slot.e, p = slot.p, hole = slot.hole, R = INF.records(), d = INF.data;
        var range = INF.ML[slot.race] || [20, 40];
        var ml = Math.round(((e && e._ejaculationVolume) || (range[0] + Math.randomInt(range[1] - range[0] + 1))) *
                            (WET.InfExtras && WET.InfExtras.mlMult ? WET.InfExtras.mlMult() : 1) * 1.2);
        x.cumming = hole;
        x.cum[hole] = true;
        x.speed = 'still';
        INF.se(INF.SE.cum, 90);
        INF.cutIn(slot, CUT[hole]);
        rec(function (k) { LIQUID[hole](k, ml, e); WET.recordCumML(k, hole, ml); });
        if (hole === 'mouth') R.swallow++;
        else if (hole === 'pussy' || hole === 'anal') { R.creampie++; x.drip = true; }
        R.milked++;
        d.stats.cum++;
        if (WET.InfExtras && WET.InfExtras.sampleGold) d.sampleGold = (d.sampleGold || 0) + WET.InfExtras.sampleGold();
        if (e && p) {
            e._ejaculationStock = Math.max(0, INF.stock(e) - 1);
            e._ejaculationCount = (e._ejaculationCount || 0) + 1;
            p.came = (p.came || 0) + 1; p.relieved = true; p.cumOnCock = true; p.patience = 100;
            e.setPleasure(0);
            INF.heal(e, 30);
            if (WET.InfExtras && WET.InfExtras.onCum) WET.InfExtras.onCum(a, e, hole === 'hand' ? 'boobs' : hole);
        }
        GT.narrate('gt_cum_' + hole);
        GT.patientSay(slot, 'gtp_cum');
        if (hole !== 'mouth') GT.say('gt_cum_' + hole);
        INF.voice(VOICE[hole]);
        INF.hit(hole === 'hand' ? 'breast' : 'butt', 1.6);
        pleasure(0.04);
        later(1500, function () {
            var y = g();
            y.cumming = null;
            if (hole === 'mouth') {
                y.mouth = null;
                GT.face(moodKey('after'));
                INF.se(INF.SE.swallow, 90);
                GT.say('gt_cum_mouth');
                GT.moan(y.pussy || y.anal ? 'sex' : null);
            }
            y.speed = y.pussy || y.anal || y.mouth ? 'slow' : 'still';
        });
    }

    function orgasm() {
        var a = karryn(), x = g(), st = a._wetInf;
        x.speed = 'still';
        GT.face('orgasm');
        st.sweat = 2;
        st.wet = true;
        GT.say('gt_orgasm');
        GT.narrate('gt_orgasm');
        INF.voice('karryn_orgasm');
        INF.hit('butt', 2); INF.hit('breast', 2);
        if ($gameScreen) { $gameScreen.startFlash([255, 220, 240, 170], 40); $gameScreen.startShake(4, 8, 30); }
        rec(function (k) {
            k.setPleasure(Math.max(k.pleasure, k.orgasmPoint()));
            k.addToActorOrgasmRecord(Math.round(10 + Math.random() * 20), 1);
        });
        later(1400, function () { rec(function (k) { k.setPleasure(Math.round(k.orgasmPoint() * 0.35)); }); x.speed = 'slow'; GT.face(); });
    }

    GT.start = function (first, mode) {
        var a = karryn(), st = a._wetInf, d = INF.data, tired = mode === 'exhausted';
        GT.mode = mode || null;
        GT.active = true;
        GT.token++;
        GT.slots = GT.buildSlots(first);
        GT.last = { men: GT.men().filter(function (s) { return !!s.e; }).length, total: GT.men().length, mode: GT.mode };
        INF.records()[tired ? 'exhausted' : 'group']++;
        d.stats.lewd += 12;
        d.chart = null;
        INF.log('\\C[8](Group Therapy plays out on its own. The shift ends when it is over.)\\C[0]');
        GT.preload();
        if (tired) {
            st.situation = null; st.sweat = 2;
            INF.idleArms(st);
            INF.updateLook();
            GT.say('gt_offer');
            INF.voice('karryn_down_stamina');
        } else {
            st.situation = 'wink';
            st.right = 'vulgar';
            INF.updateLook('wink');
            GT.say('gt_offer');
            INF.voice('karryn_poseinvite_sex');
        }
        var s = GT.slots, B = GT.BEAT;
        var others = GT.men().filter(function (x) { return x.e !== first; });
        var steps = [
            [B.offer, function () {
                GT.narrate('gt_gather');
                others.slice(0, 2).forEach(function (x) { GT.patientSay(x, 'gtp_join'); });
            }],
            [B.gather, function () { GT.transition(); }],
            [B.fadeIn, function () {
                st.gt = { speed: 'still', cum: {}, hand: null, mouth: null, pussy: null, anal: null, fera: 2, feraMax: GT.feraFrames() };
                st.situation = null; st.smoke = false; st.sweat = Math.max(st.sweat || 0, 1);
                IP.enter(a, GT.POSE, st);
                GT.face(moodKey('start'));
            }],
            [B.reveal, function () {
                GT.narrate('gt_lie');
                GT.say('gt_start');
                tick();
            }]
        ];
        ['hand', 'pussy', 'anal', 'mouth'].forEach(function (h, i) {
            if (s[h]) steps.push([i === 0 ? B.lie : B.hole, function () { enter(s[h]); }]);
        });
        steps.push([B.hole, function () {
            g().speed = 'fuck';
            GT.say('gt_fuck');
            GT.patientSay(pick(GT.men()), 'gtp_fuck');
            pleasure(0.12);
        }]);
        steps.push([B.fuck, function () {
            GT.narrate('gt_fuck');
            GT.say('gt_fuck');
            INF.say(g().mouth ? 'snd_suck' : 'snd_thrust');
            GT.patientSay(pick(GT.men()), 'gtp_fuck');
            if (!g().mouth) GT.face();
            pleasure(0.15);
            if (GT.touch) later(900, GT.touch);
        }]);
        steps.push([B.fuck, function () {
            g().speed = 'fast';
            st.sweat = 2;
            INF.say('snd_thrust');
            GT.narrate('gt_peak');
            GT.say('gt_peak');
            pleasure(0.2);
        }]);
        steps.push([B.peak, orgasm]);
        var first2 = true;
        ['hand', 'anal', 'pussy', 'mouth'].forEach(function (h) {
            if (!s[h]) return;
            steps.push([first2 ? B.orgasm : B.cum, function () { g().speed = 'fast'; cum(s[h]); }]);
            first2 = false;
        });
        steps.push([B.cum, function () {
            var x = g();
            x.pussy = null; x.anal = null; x.hand = null; x.mouth = null; x.speed = 'still'; x.cumming = null;
            st.smoke = true;
            GT.moan(null);
            GT.face(moodKey('after'));
            INF.se(INF.SE.wet, 80);
            GT.narrate('gt_after');
        }]);
        steps.push([B.after, function () {
            GT.say('gt_after');
            GT.patientSay(pick(GT.men()), 'gtp_after');
        }]);
        steps.push([B.end, function () {
            GT.narrate('gt_end');
            GT.say('gt_end');
            if (WET.Nature && WET.Nature.isProud()) WET.Nature.crack(2);
        }]);
        steps.push([B.close, function () { GT.finish(); }]);
        seq(steps);
    };
    GT.finish = function () {
        var d = INF.data;
        if (!d) { GT.stop(); return; }
        GT.men().forEach(function (s) {
            if (s.p && !s.p.done) { s.p.relieved = true; s.p.limp = true; s.p.keepHard = false; }
        });
        GT.playing = false;
        INF.finishShift(GT.mode === 'exhausted' ? 'exhausted' : 'group');
        GT.mode = null;
        var st = karryn()._wetInf;
        if (st) st.smoke = true;
        GT.active = false;
    };
    GT.stop = function () {
        GT.token++;
        GT.active = false;
        GT.playing = false;
        GT.slots = null;
        GT.mode = null;
    };

    var _compute = INF.computeResults;
    INF.computeResults = function (d) {
        var r = _compute.apply(this, arguments);
        if (d.why === 'group' && GT.last) {
            var x = WET.InfExtras || {};
            var bonus = Math.round(GT.last.total * GT.GOLD_PER_MAN * (x.has && x.has('COMMUNAL') ? 2 : 1) * (x.goldMult ? x.goldMult() : 1));
            r.gold += bonus;
            r.group = bonus;
            r.rep += 2;
        }
        return r;
    };

    var _logBusy = Window_BattleLog.prototype.isBusy;
    Window_BattleLog.prototype.isBusy = function () {
        if (GT.active && INF.active) return true;
        return _logBusy.apply(this, arguments);
    };
    var _clearLog = BattleManager.actionClearBattleLog;
    BattleManager.actionClearBattleLog = function () {
        if (GT.active && INF.active) return false;
        return _clearLog.apply(this, arguments);
    };
    var _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function () {
        if (GT.active || GT.slots) GT.stop();
        return _endBattle.apply(this, arguments);
    };

    var _hpVisible = Game_Enemy.prototype.hpGaugeVisible;
    Game_Enemy.prototype.hpGaugeVisible = function () {
        if (GT.active && this._wetPatient) return false;
        return _hpVisible.apply(this, arguments);
    };
    var _plVisible = Game_Enemy.prototype.displayVisualPleasureGaugeWindow;
    Game_Enemy.prototype.displayVisualPleasureGaugeWindow = function () {
        if (GT.active && this._wetPatient) return false;
        return _plVisible.apply(this, arguments);
    };
    var _patienceShow = INF.Window_PatienceGauge.prototype.isShowWindow;
    INF.Window_PatienceGauge.prototype.isShowWindow = function () {
        if (GT.active) return false;
        return _patienceShow.apply(this, arguments);
    };
    var _drawClock = INF.drawClock;
    INF.drawClock = function (scene) {
        _drawClock.apply(this, arguments);
        if (GT.active && scene._wetInfClock) scene._wetInfClock.visible = false;
    };
    ['Window_BattleNormalStateIcon', 'Window_VisualHPGauge', 'Window_VisualPleasureGauge', 'Sprite_StateIcon', 'Sprite_StateOverlay'].forEach(function (name) {
        var W = window[name];
        if (!W || !W.prototype.update) return;
        var _update = W.prototype.update;
        W.prototype.update = function () {
            _update.apply(this, arguments);
            var b = this._battler;
            if (GT.active && INF.active && b && b.isEnemy && b.isEnemy()) this.visible = false;
        };
    });
    var _ssUpdate = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _ssUpdate.apply(this, arguments);
        var hide = GT.active && INF.active;
        if (!hide && !this._wetGtHidden) return;
        this._wetGtHidden = hide;
        (this._enemySprites || []).forEach(function (sp) {
            if (hide) { sp.visible = false; if (sp._remEnemyNameWindow) sp._remEnemyNameWindow.visible = false; }
            else if (!sp.visible) sp.visible = true;
        });
        if (hide) hideEnemyUi(this, 0);
    };
    function hideEnemyUi(node, depth) {
        (node.children || []).forEach(function (c) {
            var b = c._battler;
            if (b && b.isEnemy && b.isEnemy()) c.visible = false;
            else if (depth < 3) hideEnemyUi(c, depth + 1);
        });
    }
})();
