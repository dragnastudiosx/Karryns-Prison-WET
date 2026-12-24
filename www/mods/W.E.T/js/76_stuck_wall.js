// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var TAU = Math.PI * 2;

    var SW = WET.StuckWall = {
        FOLDER: 'img/karryn/escenas individuales/stuck in the wall/',
        RACES: [['human', 40], ['orc', 15], ['goblin', 15], ['lizardman', 12], ['nerd', 10], ['werewolf', 8]],
        NAMES: { human: ['Thug', 'Inmate', 'Prisoner', 'Rogue'], nerd: ['Nerd'], orc: ['Orc'], goblin: ['Goblin'], lizardman: ['Lizardman'], werewolf: ['Werewolf'] },
        TRAITS: {
            human: { styles: ['steady', 'fast', 'slow', 'brutal', 'steady'], finish: ['fast', 'brutal'], spank: 0.3, talk: 0.6, beats: [5, 8], power: 1, anal: 0.4, out: 0.25, soft: 0.35, tease: 0.5 },
            nerd: { styles: ['slow', 'fast', 'slow'], finish: ['fast'], spank: 0.1, talk: 0.75, beats: [3, 5], power: 0.75, anal: 0.3, out: 0.3, soft: 0.6, tease: 0.6 },
            orc: { styles: ['brutal', 'steady', 'brutal'], finish: ['brutal'], spank: 0.55, talk: 0.5, beats: [6, 9], power: 1.35, anal: 0.45, out: 0.08, soft: 0.15, tease: 0.25 },
            goblin: { styles: ['fast', 'fast', 'brutal'], finish: ['brutal', 'fast'], spank: 0.35, talk: 0.7, beats: [3, 6], power: 0.8, anal: 0.6, out: 0.1, soft: 0.2, tease: 0.5 },
            lizardman: { styles: ['steady', 'grind', 'slow'], finish: ['fast', 'grind'], spank: 0.2, talk: 0.5, beats: [7, 10], power: 1.05, anal: 0.45, out: 0.15, soft: 0.25, tease: 0.55 },
            werewolf: { styles: ['brutal', 'fast'], finish: ['brutal'], spank: 0.4, talk: 0.55, beats: [7, 10], power: 1.4, anal: 0.5, out: 0.05, soft: 0.1, tease: 0.2 }
        },
        SPEEDS: {
            tease: { period: 0.95, lo: -0.03, hi: 0.05, ins: 0.5, push: 0, power: 0, rub: 7 },
            slow: { period: 1.5, lo: 0.04, hi: 0.95, ins: 0.55, push: 3, power: 0.45, rub: 0 },
            steady: { period: 0.95, lo: 0.3, hi: 1, ins: 0.42, push: 5, power: 0.7, rub: 0 },
            grind: { period: 1.15, lo: 0.7, hi: 1.04, ins: 0.48, push: 4, power: 0.55, rub: 0 },
            fast: { period: 0.56, lo: 0.4, hi: 1, ins: 0.36, push: 6.5, power: 0.85, rub: 0 },
            brutal: { period: 0.44, lo: 0.12, hi: 1.08, ins: 0.3, push: 10, power: 1.25, rub: 0 },
            cum: { period: 0.48, lo: 0.98, hi: 1.06, ins: 0.25, push: 2.5, power: 0.3, rub: 0 }
        },
        ROUGHER: { slow: 'steady', steady: 'fast', grind: 'fast', fast: 'brutal', brutal: 'brutal' },
        DEPTH: { pussy: 0.85, anal: 0.85 },
        HAIR: { root: 120, sway: 1.6 },
        FIELD: { wall: [705, 770], butt: [1030, 470], buttR: [200, 170], hips: [1150, 450], hipsR: [80, 110], head: [330, 150], attach: { hcup: 300, kcup: 290, pcup: 270 } },
        SPRING: { butt: [3.0, 0.2, 24], breast: [1.9, 0.12, 14], torso: [2.6, 0.32, 9], head: [2.2, 0.35, 10], hair: [1.5, 0.16, 12] },
        HEAT: 2.3,
        HEAT_MOOD: { proud: 0.55, cracking: 0.8, '0': 0.6, '1': 0.8, '2': 1, '3': 1.25, nympho: 1.4 },
        HEAT_ATT: { resist: 0.6, endure: 1, givein: 1.5 },
        CHOICE_TIME: 10,
        running: false, last: null, queued: null, lines: null
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    function rand(a, b) { return a + Math.randomInt(b - a + 1); }
    function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
    function gauss(x, y, c, rx, ry) { var a = (x - c[0]) / rx, b = (y - c[1]) / (ry || rx); return Math.exp(-(a * a + b * b)); }
    function clamp(v, m) { return Math.max(-m, Math.min(m, v)); }
    function now() { return performance.now() / 1000; }
    function exact(sprite) {
        if (window.Yanfly && Yanfly.Core && Yanfly.Core.Sprite_updateTransform) sprite.updateTransform = Yanfly.Core.Sprite_updateTransform;
        return sprite;
    }
    function rec(fn) {
        if (SW.run && SW.run.gallery) return;
        var lw = BattleManager._logWindow, stub = !lw;
        if (stub) BattleManager._logWindow = { displayRemLine: function () { }, push: function () { }, clear: function () { } };
        try { fn(karryn()); } catch (e) { console.error('[W.E.T] stuck wall record', e); }
        finally { if (stub) BattleManager._logWindow = lw; }
    }
    function inf() { return WET.Infirmary || {}; }
    function constant(name) { try { return (0, eval)(name); } catch (e) { return null; } }
    SW.crack = function (n) { if (!(SW.run && SW.run.gallery) && WET.Nature) WET.Nature.crack(n); };
    SW.creampieCut = function (m, hole) {
        var src = null;
        try { src = m.e && m.e.enemyCock ? m.e.enemyCock() : null; } catch (e) { }
        return WET.CutIn.resolve(hole === 'anal' ? 'analCum' : 'pussyCum', src || m.key || 'human_half_normal');
    };
    function se(name, volume, pitch) {
        if (Array.isArray(name)) name = pick(name);
        if (name) AudioManager.playSe({ name: name, volume: volume || 90, pitch: pitch || 100, pan: 0 });
    }
    SW.VLEVEL = { proud: 1, cracking: 1, '0': 0, '1': 1, '2': 2, '3': 3, nympho: 3 };
    SW.KVOICE = {
        k_intro: 'defeat_lv1_start', k_hear: 'enemy_petting_butt',
        k_tease: ['enemy_petting_pussy', 'enemy_petting_anal'], k_thrust: ['enemy_poseskill_sex', 'enemy_poseskill_analsex'],
        k_fast: ['enemy_poseskill_sex', 'enemy_poseskill_analsex'], k_end: 'karryn_down_stamina',
        k_att_resist: 'defend_normal', k_att_endure: 'gymdlc_skill_breathe', k_att_givein: ['karryn_poseinvite_sex', 'karryn_poseinvite_analsex']
    };
    var voiceFiles = null, recentVoice = [], voiceAt = 0, recentText = [];
    function voice(prefix, soft) {
        if (!prefix) return false;
        var t = now();
        if (soft && t - voiceAt < 1.8) return false;
        if (!voiceFiles) {
            try { voiceFiles = fs.readdirSync(path.join(path.dirname(process.mainModule.filename), 'audio', 'voice')); }
            catch (e) { voiceFiles = []; }
        }
        var lang = ConfigManager.remVoiceLanguage === RemLanguageEN ? '_en.' : '_jp.';
        var lv = SW.VLEVEL[SW.mood()], order = [lv];
        for (var i = lv - 1; i >= 0; i--) order.push(i);
        for (i = lv + 1; i <= 3; i++) order.push(i);
        for (var k = 0; k < order.length; k++) {
            var head = prefix + '_exp' + order[k] + '_';
            var list = voiceFiles.filter(function (f) { return f.indexOf(head) === 0 && f.indexOf(lang) > 0; });
            if (!list.length) continue;
            var fresh = list.filter(function (f) { return recentVoice.indexOf(f) < 0; });
            var f = pick(fresh.length ? fresh : list);
            recentVoice.push(f);
            if (recentVoice.length > 10) recentVoice.shift();
            voiceAt = t;
            try { AudioManager.playVoice({ name: f.slice(0, f.lastIndexOf('.')), pan: 0, pitch: 100, volume: 100 }); } catch (e) { }
            return true;
        }
        return false;
    }
    function pickFresh(pool) {
        if (!pool || !pool.length) return null;
        var fresh = pool.filter(function (e) { return recentText.indexOf(JSON.stringify(e)) < 0; });
        var e = pick(fresh.length ? fresh : pool);
        recentText.push(JSON.stringify(e));
        if (recentText.length > 16) recentText.shift();
        return e;
    }
    function moan(kind) { var G = WET.GroupTherapy; if (G && G.moan) { try { G.moan(kind); } catch (e) { } } }

    SW.manifest = function () {
        if (SW._manifest) return SW._manifest;
        var m = { layers: [], byLayer: {}, byFile: {} };
        try { m = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, SW.FOLDER, '_layers.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] stuck wall manifest', e); }
        m.byLayer = {}; m.byFile = {};
        (m.layers || []).forEach(function (l) {
            (m.byLayer[l.layer] = m.byLayer[l.layer] || []).push(l);
            m.byFile[l.file] = l;
        });
        return (SW._manifest = m);
    };
    SW.loadLines = function () {
        if (SW.lines) return SW.lines;
        try { SW.lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'stuck_wall_lines.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] stuck wall lines', e); SW.lines = {}; }
        return SW.lines;
    };

    SW.baseLevel = function () { var I = inf(); return I.level ? I.level() : 0; };
    SW.mood = function () {
        var N = WET.Nature;
        if (N && N.isProud()) return N.crackRatio() >= 0.5 ? 'cracking' : 'proud';
        if (N && (N.isNympho() || N.isBroken())) return 'nympho';
        return String(Math.min(3, SW.baseLevel() + (SW.run ? SW.run.stage : 0)));
    };
    SW.low = function () { var m = SW.mood(); return m === 'proud' || m === 'cracking' || m === '0' || m === '1'; };
    var CHAIN = { proud: ['proud', 'cracking', '0'], cracking: ['cracking', 'proud', '1', '0'], '0': ['0', '1'], '1': ['1', '0', '2'],
                  '2': ['2', '1', '3'], '3': ['3', '2', 'nympho'], nympho: ['nympho', '3', '2'] };
    function byMood(group, mood) {
        if (!group) return null;
        if (Array.isArray(group)) return group;
        var c = CHAIN[mood] || [mood];
        for (var i = 0; i < c.length; i++) if (group[c[i]] && group[c[i]].length) return group[c[i]];
        return null;
    }
    function rows(entry) { return entry == null ? [] : Array.isArray(entry) ? entry : [entry]; }
    function fill(text, m) {
        var r = SW.run || {};
        return String(text).replace(/\{(hole|count|name)\}/g, function (_, k) {
            if (k === 'hole') return m && m.hole === 'anal' ? 'ass' : 'pussy';
            if (k === 'count') return String(r.done || 0);
            return m ? m.name : 'someone';
        });
    }

    SW.TYPE_RACE = { thug: 'human', rogue: 'human', homeless: 'human', prisoner: 'human', nerd: 'nerd', goblin: 'goblin', lizardman: 'lizardman', orc: 'orc', werewolf: 'werewolf' };
    SW.cockKey = function (m) {
        if (m.race === 'werewolf') return 'werewolf';
        if (m.race === 'human' || m.race === 'nerd') return 'human_' + (m.style || 'half') + '_' + (m.skin || 'normal');
        return m.race + '_' + (m.skin === 'dark' ? 'dark' : 'normal');
    };
    SW.enemyPool = function (races) {
        var I = inf(), ids = (I.poolIds ? I.poolIds() : []).slice();
        for (var i = 1; i < $dataEnemies.length && i < 401; i++) {
            var d = $dataEnemies[i];
            if (!d || d.dataEnemyType !== 'werewolf' || ids.indexOf(i) >= 0) continue;
            if (!d.dataBatternameNum || !d.dataBatternameNum.length || /boss|wanted|----/i.test(d.name)) continue;
            if (d.hasTag && typeof TAG_UNIQUE_ENEMY !== 'undefined' && d.hasTag(TAG_UNIQUE_ENEMY)) continue;
            ids.push(i);
        }
        if (!races || !races.length) return ids;
        var want = ids.filter(function (id) {
            var t = $dataEnemies[id].dataEnemyType;
            return races.indexOf(t) >= 0 || races.indexOf(SW.TYPE_RACE[t]) >= 0;
        });
        return want.length ? want : ids;
    };
    SW.makeEnemy = function (id) {
        var e = null;
        try {
            e = new Game_Enemy(id, typeof ENEMY_NAME_STARTING_X !== 'undefined' ? ENEMY_NAME_STARTING_X : 0,
                               typeof ENEMY_NAME_STARTING_Y !== 'undefined' ? ENEMY_NAME_STARTING_Y : 0, false, id);
        } catch (err) { console.error('[W.E.T] stuck wall enemy', id, err); return null; }
        try { if (!e._randomEnemyName && e.getRandomName && e.setRandomName) e.setRandomName(e.getRandomName()); } catch (err) { }
        WET.ensureBattlerNum(e);
        return e;
    };
    SW.makeMan = function (e, i) {
        var I = inf(), race = e.isWerewolfType ? 'werewolf' : (I.raceOf && I.raceOf(e)) || SW.TYPE_RACE[e.enemy().dataEnemyType] || 'human';
        var look = race === 'werewolf' ? {} : I.lookOf ? I.lookOf(e) : {};
        var t = SW.TRAITS[race] || SW.TRAITS.human;
        var m = { id: i, e: e, race: race, t: t, style: look.style, skin: look.skin };
        m.key = SW.cockKey(m);
        if (!SW.manifest().byLayer['hole_right_pussy_' + m.key]) m.key = 'human_half_normal';
        var name = '';
        try { name = e.name(); } catch (err) { }
        m.name = name || (SW.NAMES[race] || ['Inmate'])[0];
        m.speed = pick(t.styles);
        m.finish = pick(t.finish);
        m.beats = rand(t.beats[0], t.beats[1]);
        m.power = t.power * (0.9 + Math.random() * 0.2);
        m.hole = Math.random() < t.anal ? 'anal' : 'pussy';
        m.out = Math.random() < t.out;
        m.soft = Math.random() < t.soft;
        m.tease = Math.random() < t.tease;
        m.cum = false;
        return m;
    };
    function strayLevel(v, max) { var l = v >= 6 ? 3 : v >= 3 ? 2 : v >= 1 ? 1 : 0; return Math.min(max, l); }

    SW.parse = function (args) {
        var o = {};
        (args || []).forEach(function (a) {
            var s = String(a).trim(), kv = s.split('=');
            if (/^\d+$/.test(s)) o.men = Number(s);
            else if (kv.length === 2) o[kv[0].toLowerCase()] = kv[1];
            else if (/^(nude|suit|auto)$/i.test(s)) o.outfit = s.toLowerCase();
            else if (/^(nochoice|auto-play|autoplay)$/i.test(s)) o.choices = 'off';
        });
        if (o.men) o.men = Math.max(1, Math.min(12, Number(o.men) || 4));
        return o;
    };
    SW.buildRun = function (opt) {
        var a = karryn(), IP = WET.InfPose;
        var count = opt.men || rand(3, 5);
        var races = opt.races ? String(opt.races).split(',').map(function (r) { return r.trim().toLowerCase(); }).filter(Boolean) : [];
        var pool = SW.enemyPool(races), men = [];
        for (var i = 0; i < count && pool.length; i++) {
            var e = SW.makeEnemy(pick(pool));
            if (e) men.push(SW.makeMan(e, i));
        }
        var outfit = (opt.outfit || 'auto').toLowerCase();
        var nude = outfit === 'nude' ? true : outfit === 'suit' ? false : !!(a.isClothingMaxDamaged && a.isClothingMaxDamaged());
        var fl = IP && IP.fluids ? IP.fluids(a) : {};
        var pre = ((fl.butt || 0) > 0 ? 1 : 0) + ((fl.butt || 0) >= 40 ? 1 : 0) + ((fl.pussy || 0) + (fl.anal || 0) >= 60 ? 1 : 0);
        return {
            men: men, idx: 0, done: 0, creampies: 0, outside: 0, cums: 0, cumPre: pre, spanks: 0, orgasms: 0, heat: 0, stage: 0, att: 'endure',
            interactive: String(opt.choices || 'on').toLowerCase() !== 'off',
            gallery: String(opt.gallery || '') === '1',
            nude: nude, cup: IP && IP.cup ? IP.cup(a) : 'kcup', hair: IP && IP.hair ? IP.hair(a) : 'p',
            hat: !!(a.isWearingGlovesAndHat && a.isWearingGlovesAndHat()),
            holes: { pussy: null, anal: null }, edge: null, face: { eyes: 'eye_default', brows: 'eyebrows_normal_ku1', mouth: 'mouth_disgust' },
            sweat: false, faceCum: (fl.face || 0) > 0, boobsCum: (fl.boobs || 0) > 0,
            strays: !!(typeof DLC_HAIR !== 'undefined' && DLC_HAIR && ConfigManager.displayStrayPubes)
        };
    };

    SW.layersFor = function (r) {
        var L = ['background', 'all_bodybase_shadow'], e = r.edge;
        if (e) {
            var es = e.state === 'soft' ? 'soft' : 'hard_high';
            L.push('hole_right_' + es + '_' + e.man.key);
            if (e.man.cum) L.push('zaa_hole_right_' + es + '_1');
        }
        ['pussy', 'anal'].forEach(function (h) {
            var m = r.holes[h];
            if (!m) return;
            L.push('hole_right_' + h + '_' + m.key);
            if (m.cum) L.push('zaa_hole_right_' + h + '_1');
        });
        var cup = r.cup;
        if (r.nude) L.push('bodybase_nude', cup + '_nude'); else L.push('bodybase', cup);
        if (r.boobsCum) L.push(r.nude && cup === 'pcup' ? 'zaa_boobs_pcup_nude' : 'zaa_boobs_' + cup);
        L.push('hair_' + r.hair, r.face.eyes, r.face.brows, r.face.mouth);
        if (r.sweat) L.push('sweat_1');
        var cl = Math.min(3, r.cumPre + r.cums);
        if (cl >= 3) L.push('zaa_3_men');
        if (!r.nude) L.push('tie_' + cup);
        if (r.faceCum) L.push('zaa_face_1');
        L.push('spank_rightbutt_2', 'spank_rightbutt_1');
        if (r.strays) {
            var a = karryn(), sb = strayLevel(a._strayButt || 0, 3), so = strayLevel(a._strayBoobs || 0, 2);
            if (sb) L.push('stray_butt_' + sb);
            if (so) L.push('stray_boobs_' + so);
        }
        if (cl >= 1) L.push('zaa_rightbutt_1');
        if (cl >= 2) L.push('zaa_leftbutt_1');
        if (r.hat) L.push('hat');
        if (r.done >= 2) L.push('smoke_after_2_men');
        L.push('shadow_static');
        return L;
    };
    SW.filesFor = function (names) {
        var M = SW.manifest(), out = [];
        names.forEach(function (n) { (M.byLayer[n] || []).forEach(function (l) { out.push(l); }); });
        return out.sort(function (a, b) { return a.z - b.z; });
    };
    function roleOf(layer) {
        if (/^(background|shadow_static|smoke_after_2_men)$/.test(layer)) return 'still';
        if (/^(zaa_)?hole_right_pussy_/.test(layer)) return 'pussy';
        if (/^(zaa_)?hole_right_anal_/.test(layer)) return 'anal';
        if (/^(zaa_)?hole_right_(soft|hard_high)_/.test(layer)) return 'edge';
        if (/^spank_rightbutt_/.test(layer)) return 'spank';
        if (/^hair_/.test(layer)) return 'hair';
        if (/^(eye_|eyebrows_|mouth_|sweat_|zaa_face|hat$)/.test(layer)) return 'head';
        if (/^([hkp]cup|zaa_boobs_|stray_boobs_|tie_)/.test(layer)) return 'breast';
        return 'body';
    }

    function Spring(cfg) { this.w = TAU * cfg[0]; this.z = cfg[1]; this.max = cfg[2]; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; }
    Spring.prototype.step = function (dt) {
        var w2 = this.w * this.w, c = 2 * this.z * this.w;
        this.vx += (-w2 * this.x - c * this.vx) * dt; this.vy += (-w2 * this.y - c * this.vy) * dt;
        this.x = clamp(this.x + this.vx * dt, this.max * 1.6); this.y = clamp(this.y + this.vy * dt, this.max * 1.6);
    };
    Spring.prototype.kick = function (vx, vy) { this.vx += vx; this.vy += vy; };

    function Hole(name) { this.name = name; this.man = null; this.axis = null; this.ph = 0; this.g = 0; this.gT = 0; this.s = 0; this.frac = 0; this.rub = 0; this.set('slow'); }
    Hole.prototype.set = function (speed) {
        var P = SW.SPEEDS[speed] || SW.SPEEDS.slow;
        this.speed = speed;
        this.target = P;
        if (!this.cur) this.cur = { period: P.period, lo: P.lo, hi: P.hi, ins: P.ins, push: P.push, power: P.power, rub: P.rub };
    };

    function Sprite_WetWall() { this.initialize.apply(this, arguments); }
    Sprite_WetWall.prototype = Object.create(Sprite.prototype);
    Sprite_WetWall.prototype.constructor = Sprite_WetWall;
    Sprite_WetWall.prototype.initialize = function (scene) {
        Sprite.prototype.initialize.call(this);
        exact(this);
        this._scene = scene;
        this._bmps = {};
        this._key = '';
        this._layers = [];
        this.t0 = now();
        this.t = 0;
        this.push = 0; this.dent = 0; this.flash = 0; this.shake = 0;
        this.sp = {};
        for (var k in SW.SPRING) this.sp[k] = new Spring(SW.SPRING[k]);
        this.h = { pussy: new Hole('pussy'), anal: new Hole('anal') };
        this.edgeT = 0;
    };
    Sprite_WetWall.prototype.bitmap_ = function (file) {
        return this._bmps[file] || (this._bmps[file] = ImageManager.loadBitmap(SW.FOLDER, file, 0, true));
    };
    Sprite_WetWall.prototype.preload = function (names) {
        var self = this;
        SW.filesFor(names).forEach(function (l) { self.bitmap_(l.file); });
    };
    Sprite_WetWall.prototype.isLoaded = function () {
        for (var f in this._bmps) if (!this._bmps[f].isReady() && !(this._bmps[f].isError && this._bmps[f].isError())) return false;
        return true;
    };
    Sprite_WetWall.prototype.clearLayers = function () {
        this.removeChildren();
        this._layers.forEach(function (l) {
            if (!l.mesh || l.mesh._destroyed || !l.mesh.geometry) return;
            try { l.mesh.destroy(); if (l.tex) l.tex.destroy(false); } catch (e) { }
        });
        this._layers = [];
    };
    Sprite_WetWall.prototype.sync = function (run) {
        var recs = SW.filesFor(SW.layersFor(run)), key = recs.map(function (l) { return l.file; }).join('|');
        if (key === this._key) return;
        var self = this, bmps = recs.map(function (l) { return self.bitmap_(l.file); });
        if (!bmps.every(function (b) { return b.isReady() || (b.isError && b.isError()); })) return;
        this._key = key;
        this.clearLayers();
        recs.forEach(function (l, i) {
            var b = bmps[i];
            if (!b.isReady()) return;
            var role = roleOf(l.layer), layer = { rec: l, role: role };
            if (role === 'still' || role === 'head' || role === 'pussy' || role === 'anal' || !(window.PIXI && PIXI.SimplePlane)) {
                layer.sprite = exact(new Sprite(b));
                self.addChild(layer.sprite);
            } else self.mesh(layer, b, role === 'edge' || role === 'hair' ? 12 : 28);
            self._layers.push(layer);
        });
    };
    Sprite_WetWall.prototype.mesh = function (layer, bitmap, cell) {
        var bb = layer.rec.bbox || [0, 0, 1440, 810];
        var bw = Math.max(2, bb[2] - bb[0]), bh = Math.max(2, bb[3] - bb[1]);
        var tex = new PIXI.Texture(bitmap.baseTexture, new PIXI.Rectangle(bb[0], bb[1], bw, bh));
        var plane = new PIXI.SimplePlane(tex, Math.max(2, Math.ceil(bw / cell) + 1), Math.max(2, Math.ceil(bh / cell) + 1));
        plane.x = bb[0]; plane.y = bb[1];
        this.addChild(plane);
        var buf = plane.geometry.getBuffer('aVertexPosition');
        layer.mesh = plane; layer.tex = tex; layer.buf = buf; layer.base = Float32Array.from(buf.data); layer.box = bb;
    };
    Sprite_WetWall.prototype.deform = function (l, fn) {
        var b = l.base, d = l.buf.data, ox = l.box[0], oy = l.box[1];
        for (var i = 0; i < b.length; i += 2) {
            var f = fn(b[i] + ox, b[i + 1] + oy);
            d[i] = b[i] + f[0];
            d[i + 1] = b[i + 1] + f[1];
        }
        l.buf.update();
    };

    Sprite_WetWall.prototype.enter = function (hole, man, tease) {
        var h = this.h[hole];
        h.man = man;
        h.axis = this.axisOf('hole_right_' + hole + '_' + man.key);
        h.ph = tease ? 0 : 0.0;
        h.frac = 0;
        h.g = tease ? 1 : 0;
        h.gT = 1;
        h.gRate = tease ? 4 : 0.75;
        h.cur = null;
        h.set(tease ? 'tease' : 'slow');
    };
    Sprite_WetWall.prototype.pull = function (hole) { var h = this.h[hole]; h.gT = 0; h.gRate = 1.4; };
    Sprite_WetWall.prototype.release = function (hole) { var h = this.h[hole]; h.man = null; h.g = 0; h.s = 0; };
    Sprite_WetWall.prototype.setSpeed = function (hole, speed) { var h = this.h[hole]; if (h.man) h.set(speed); };
    Sprite_WetWall.prototype.axisOf = function (layer) {
        var l = (SW.manifest().byLayer[layer] || [])[0];
        return l && l.axis ? l.axis : [1432, 515, 1180, 500];
    };
    Sprite_WetWall.prototype.setEdge = function (edge) {
        if (edge && (!this.edge || this.edge.man !== edge.man || this.edge.state !== edge.state)) this.edgeT = this.t;
        this.edge = edge ? { man: edge.man, state: edge.state, axis: this.axisOf('hole_right_' + (edge.state === 'soft' ? 'soft' : 'hard_high') + '_' + edge.man.key) } : null;
    };

    Sprite_WetWall.prototype.impact = function (h, P) {
        var s = this.sp;
        s.butt.kick(-P * 170, P * 90 * (Math.random() < 0.5 ? 1 : -0.6));
        s.breast.kick(-P * 150, P * 95);
        s.torso.kick(-P * 45, P * 14);
        s.head.kick(-P * 40, P * 20);
        s.hair.kick(P * 70, -P * 30);
        this.dent = Math.max(this.dent, P);
        if (P > 0.15) se(h.cur.hi > 1.02 || P > 0.9 ? '+Sex02_Close' : '+Sex01', Math.round(35 + Math.min(1.4, P) * 40), 92 + Math.randomInt(16));
        if (P > 1.1) this.shake = Math.max(this.shake, P * 2.2);
        if (this._scene && this._scene.onImpact) this._scene.onImpact(h, P);
    };
    Sprite_WetWall.prototype.spank = function (power) {
        this.sp.butt.kick(-40 * power, 120 * power);
        this.sp.breast.kick(-20 * power, 30 * power);
        this.sp.hair.kick(25 * power, -10 * power);
        this.flash = 1;
        this.shake = Math.max(this.shake, 3 * power);
    };
    Sprite_WetWall.prototype.jolt = function (power) {
        var s = this.sp;
        s.butt.kick(-60 * power, 90 * power); s.breast.kick(-90 * power, 110 * power);
        s.torso.kick(-30 * power, 25 * power); s.head.kick(-25 * power, 30 * power); s.hair.kick(45 * power, -20 * power);
        this.shake = Math.max(this.shake, 4 * power);
    };

    Sprite_WetWall.prototype.tick = function (dt) {
        this.t = now() - this.t0;
        var self = this, push = 0;
        ['pussy', 'anal'].forEach(function (k) {
            var h = self.h[k];
            if (!h.man) { h.s = 0; return; }
            var T = h.target, c = h.cur || (h.cur = { period: T.period, lo: T.lo, hi: T.hi, ins: T.ins, push: T.push, power: T.power, rub: T.rub });
            var a = Math.min(1, dt * 2.5);
            ['period', 'lo', 'hi', 'ins', 'push', 'power', 'rub'].forEach(function (p) { c[p] += (T[p] - c[p]) * a; });
            var before = h.frac;
            h.ph += dt / Math.max(0.2, c.period);
            h.frac = h.ph - Math.floor(h.ph);
            var crossed = (before < c.ins && h.frac >= c.ins) || (h.frac < before && c.ins > before);
            var x = h.frac < c.ins ? Math.pow(h.frac / c.ins, 2) : 1 - smooth(0, 1, (h.frac - c.ins) / (1 - c.ins));
            var s = c.lo + (c.hi - c.lo) * x;
            var rate = h.gRate || 1;
            h.g += Math.max(-dt * rate, Math.min(dt * rate, h.gT - h.g));
            h.s = s * h.g;
            h.rub = c.rub ? c.rub * Math.sin(TAU * h.ph) : 0;
            if (crossed && h.g > 0.5 && c.power > 0) self.impact(h, c.power * (h.man.power || 1) * (0.85 + Math.random() * 0.3) * h.g);
            push += c.push * Math.pow(Math.max(0, (h.s - 0.72) / 0.3), 2) * h.g;
        });
        this.push += (push - this.push) * Math.min(1, dt * 18);
        var sub = Math.max(1, Math.ceil(dt / 0.008)), ds = dt / sub;
        for (var i = 0; i < sub; i++) for (var k in this.sp) this.sp[k].step(ds);
        this.dent *= Math.exp(-dt * 10);
        this.flash *= Math.exp(-dt * 2.2);
        this.shake *= Math.exp(-dt * 9);
        this.x = this.shake > 0.2 ? (Math.random() - 0.5) * this.shake * 2 : 0;
        this.y = this.shake > 0.2 ? (Math.random() - 0.5) * this.shake : 0;
        this.animate();
    };
    Sprite_WetWall.prototype.field = function (x, y) {
        var F = SW.FIELD, sp = this.sp, dx = 0, dy = 0;
        var rear = smooth(F.wall[1], F.wall[1] + 130, x), front = 1 - smooth(F.wall[0] - 140, F.wall[0], x);
        if (rear > 0) {
            var g = gauss(x, y, F.butt, F.buttR[0], F.buttR[1]), d = gauss(x, y, F.hips, F.hipsR[0], F.hipsR[1]);
            var feet = 1 - 0.6 * smooth(560, 810, y);
            dx += rear * feet * (-this.push * (0.55 + 0.45 * g) + clamp(sp.butt.x, sp.butt.max) * g - this.dent * 16 * d);
            dy += rear * feet * (clamp(sp.butt.y, sp.butt.max) * g - this.push * 0.1 * g);
        }
        if (front > 0) {
            var br = 0.8 * Math.sin(TAU * this.t / 3.4);
            dx += front * (-this.push * 0.3 + clamp(sp.torso.x, sp.torso.max));
            dy += front * (clamp(sp.torso.y, sp.torso.max) + br * smooth(200, 600, y));
        }
        return [dx, dy];
    };
    Sprite_WetWall.prototype.animate = function () {
        var self = this, F = SW.FIELD, sp = this.sp, run = SW.run || {};
        var att = F.attach[run.cup] || 290;
        var bx = clamp(sp.breast.x, 14), by = clamp(sp.breast.y, 24);
        var breath = 1.2 * Math.sin(TAU * this.t / 3.4 - 0.7);
        var field = this.field.bind(this);
        var breast = function (x, y) {
            var f = field(x, y), v = smooth(att, att + 420, y) * (1 - smooth(F.wall[0] - 140, F.wall[0], x));
            return [f[0] + bx * v, f[1] + (by + breath) * v];
        };
        var head = field(F.head[0], F.head[1]);
        head[0] += clamp(sp.head.x, sp.head.max) * 0.35; head[1] += clamp(sp.head.y, sp.head.max) * 0.35;
        var H = SW.HAIR, hx = clamp(sp.hair.x, sp.hair.max), hy = clamp(sp.hair.y, sp.hair.max), t = this.t;
        var hair = function (x, y, top, bottom) {
            var w = smooth(top + H.root, bottom, y), w2 = w * w;
            var sw = H.sway * Math.sin(TAU * t / 2.6 + x * 0.02) + 0.8 * Math.sin(TAU * t / 1.3 + y * 0.03);
            return [head[0] + w2 * (hx + sw), head[1] + w2 * (hy * 0.6 + 0.4 * sw * Math.sin(x * 0.05))];
        };
        var spanks = run.spanks || 0;
        var a1 = Math.min(1, spanks * 0.34 + this.flash), a2 = Math.min(1, Math.max(0, spanks - 2) * 0.25 + this.flash * 0.7);
        this._layers.forEach(function (l) {
            if (l.role === 'still') return;
            if (l.role === 'head') { l.sprite.x = head[0]; l.sprite.y = head[1]; return; }
            if (l.role === 'pussy' || l.role === 'anal') { self.cock(l, self.h[l.role]); return; }
            if (!l.mesh) {
                if (l.sprite) { var c = field((l.rec.bbox[0] + l.rec.bbox[2]) / 2, (l.rec.bbox[1] + l.rec.bbox[3]) / 2); l.sprite.x = c[0]; l.sprite.y = c[1]; }
                return;
            }
            if (l.role === 'hair') self.deform(l, function (x, y) { return hair(x, y, l.box[1], l.box[3]); });
            else if (l.role === 'body') self.deform(l, field);
            else if (l.role === 'spank') { l.mesh.alpha = /_2$/.test(l.rec.layer) ? a2 : a1; self.deform(l, field); }
            else if (l.role === 'breast') self.deform(l, breast);
            else if (l.role === 'edge') self.edgeCock(l);
        });
    };
    Sprite_WetWall.prototype.cock = function (l, h) {
        var sp = l.sprite;
        if (!sp || !h.man) return;
        var A = h.axis, vx = A[2] - A[0], vy = A[3] - A[1], L = Math.max(1, Math.sqrt(vx * vx + vy * vy)), ux = vx / L, uy = vy / L;
        var depth = Math.max(0, Math.min(1.08, h.s)) * L * (SW.DEPTH[h.name] || 0.23), f = this.field(A[2], A[3]), rub = h.rub;
        sp.x = ux * depth + f[0] * 0.5 - uy * rub;
        sp.y = uy * depth + f[1] * 0.5 + ux * rub;
    };
    Sprite_WetWall.prototype.edgeCock = function (l) {
        var e = this.edge;
        if (!e) return;
        var A = e.axis, bx = A[0], by = A[1], vx = A[2] - bx, vy = A[3] - by, L = Math.max(1, Math.sqrt(vx * vx + vy * vy)), ux = vx / L, uy = vy / L;
        var t = this.t - this.edgeT, th;
        if (e.state === 'soft') th = 0.05 * Math.sin(TAU * t / 1.7) + 0.08 * Math.exp(-t * 3) * Math.sin(TAU * t * 2.2);
        else th = 0.03 * Math.sin(TAU * t / 1.15) + (e.man.cum ? 0 : 0.018 * Math.sin(TAU * t / 0.34)) + 0.12 * Math.exp(-t * 4) * Math.sin(TAU * t * 2.6);
        this.deform(l, function (x, y) {
            var px = x - bx, py = y - by, u = Math.max(0, Math.min(1, (px * ux + py * uy) / L)), a = th * u, c = Math.cos(a), s = Math.sin(a);
            return [px * c - py * s - px, px * s + py * c - py];
        });
    };
    Sprite_WetWall.prototype.destroyAll = function () { this.clearLayers(); };

    function Window_WetWallLog() { this.initialize.apply(this, arguments); }
    Window_WetWallLog.prototype = Object.create(Window_Base.prototype);
    Window_WetWallLog.prototype.constructor = Window_WetWallLog;
    Window_WetWallLog.prototype.initialize = function () {
        Window_Base.prototype.initialize.call(this, 780, 2, 656, 206);
        this.opacity = 0;
        this._rows = [];
        this._bg = new Sprite(new Bitmap(656, 206));
        this._bg.bitmap.gradientFillRect(0, 0, 656, 206, 'rgba(10,4,12,0.78)', 'rgba(10,4,12,0.0)', false);
        this.addChildToBack(this._bg);
        this.createContents();
    };
    Window_WetWallLog.prototype.standardFontSize = function () { return 21; };
    Window_WetWallLog.prototype.lineHeight = function () { return 27; };
    Window_WetWallLog.prototype.standardPadding = function () { return 10; };
    Window_WetWallLog.prototype.maxRows = function () { return 6; };
    function plain(t) { return String(t).replace(/\\[A-Za-z]+\[[^\]]*\]/g, '').replace(/\\[{}.|!><^]/g, ''); }
    Window_WetWallLog.prototype.add = function (text) {
        this.resetFontSettings();
        var max = this.contentsWidth() - 6, words = String(text).split(' '), line = '', color = '', out = [];
        var self = this;
        words.forEach(function (w) {
            var test = line ? line + ' ' + w : w;
            if (line && self.textWidth(plain(test)) > max) {
                out.push(line);
                var cs = line.match(/\\C\[\d+\]/g);
                if (cs) color = cs[cs.length - 1];
                line = color + '   ' + w;
            } else line = test;
        });
        if (line) out.push(line);
        this._rows = this._rows.concat(out).slice(-this.maxRows());
        this.refresh();
    };
    Window_WetWallLog.prototype.refresh = function () {
        this.createContents();
        var n = this._rows.length, lh = this.lineHeight(), top = (this.maxRows() - n) * lh;
        for (var i = 0; i < n; i++) {
            this.contents.paintOpacity = Math.round(255 * Math.max(0.35, 1 - (n - 1 - i) * 0.14));
            this.drawTextEx(this._rows[i], 0, top + i * lh);
        }
        this.contents.paintOpacity = 255;
    };

    function Window_WetWallChoice() { this.initialize.apply(this, arguments); }
    Window_WetWallChoice.prototype = Object.create(Window_Command.prototype);
    Window_WetWallChoice.prototype.constructor = Window_WetWallChoice;
    Window_WetWallChoice.prototype.initialize = function () {
        Window_Command.prototype.initialize.call(this, 0, 0);
        this.x = Graphics.boxWidth - this.width - 14;
        this.y = Graphics.boxHeight - this.height - 18;
        this.openness = 0;
        this.deactivate();
    };
    Window_WetWallChoice.prototype.windowWidth = function () { return 250; };
    Window_WetWallChoice.prototype.makeCommandList = function () {
        this.addCommand('Fight it', 'resist');
        this.addCommand('Endure', 'endure');
        this.addCommand('Give in', 'givein');
    };

    SW.FACES = {
        proud: { eyes: ['eye_default', 'eye_default', 'eye_default', 'eye_looking_ahead'], brows: ['eyebrows_normal_kiri1', 'eyebrows_normal_ku1'], mouth: ['mouth_angry_showing_teeth', 'mouth_disgust'] },
        cracking: { eyes: ['eye_default', 'eye_default', 'eye_closed', 'eye_looking_ahead'], brows: ['eyebrows_normal_koma1', 'eyebrows_normal_ku1'], mouth: ['mouth_disgust', 'mouth_default', 'mouth_angry_showing_teeth'] },
        '0': { eyes: ['eye_looking_ahead', 'eye_closed', 'eye_closed', 'eye_default'], brows: ['eyebrows_normal_koma1', 'eyebrows_normal_ku1'], mouth: ['mouth_disgust', 'mouth_angry_showing_teeth', 'mouth_default'] },
        '1': { eyes: ['eye_default', 'eye_default', 'eye_looking_ahead', 'eye_closed'], brows: ['eyebrows_normal_koma1', 'eyebrows_normal_koma2'], mouth: ['mouth_default', 'mouth_disgust'] },
        '2': { eyes: ['eye_default', 'eye_default', 'eye_default', 'eye_looking_ahead'], brows: ['eyebrows_normal_koma2', 'eyebrows_normal_nico1'], mouth: ['mouth_provoke', 'mouth_licking_lips', 'mouth_smile'] },
        '3': { eyes: ['eye_default', 'eye_default', 'eye_default', 'eye_closed'], brows: ['eyebrows_normal_nico2', 'eyebrows_normal_nico1', 'eyebrows_normal_koma2'], mouth: ['mouth_ahegao', 'mouth_licking_lips', 'mouth_provoke', 'mouth_laugh'] },
        nympho: { eyes: ['eye_default'], brows: ['eyebrows_normal_nico2', 'eyebrows_normal_nico1'], mouth: ['mouth_ahegao', 'mouth_licking_lips', 'mouth_kiss', 'mouth_laugh'] },
        orgasm_low: { eyes: ['eye_closed'], brows: ['eyebrows_normal_ku1', 'eyebrows_normal_koma2'], mouth: ['mouth_angry_showing_teeth', 'mouth_ahegao'] },
        orgasm_high: { eyes: ['eye_closed', 'eye_default'], brows: ['eyebrows_normal_koma2'], mouth: ['mouth_ahegao'] },
        spank_low: { eyes: ['eye_closed', 'eye_default'], brows: ['eyebrows_normal_ku1', 'eyebrows_normal_koma1'], mouth: ['mouth_angry_showing_teeth', 'mouth_disgust'] },
        spank_high: { eyes: ['eye_default', 'eye_closed'], brows: ['eyebrows_normal_koma2'], mouth: ['mouth_provoke', 'mouth_ahegao'] },
        cum_low: { eyes: ['eye_closed', 'eye_default'], brows: ['eyebrows_normal_ku1', 'eyebrows_normal_koma1'], mouth: ['mouth_disgust', 'mouth_default'] },
        cum_high: { eyes: ['eye_default', 'eye_closed'], brows: ['eyebrows_normal_nico2', 'eyebrows_normal_koma2'], mouth: ['mouth_ahegao', 'mouth_licking_lips'] },
        insert_low: { eyes: ['eye_closed', 'eye_default'], brows: ['eyebrows_normal_ku1'], mouth: ['mouth_angry_showing_teeth', 'mouth_disgust'] },
        insert_high: { eyes: ['eye_default', 'eye_default', 'eye_closed'], brows: ['eyebrows_normal_koma2', 'eyebrows_normal_nico1'], mouth: ['mouth_provoke', 'mouth_ahegao', 'mouth_licking_lips'] },
        resist: { eyes: ['eye_default'], brows: ['eyebrows_normal_kiri1'], mouth: ['mouth_angry_showing_teeth'] },
        givein: { eyes: ['eye_default', 'eye_default', 'eye_closed'], brows: ['eyebrows_normal_nico1', 'eyebrows_normal_koma2'], mouth: ['mouth_provoke', 'mouth_licking_lips', 'mouth_smile'] }
    };
    SW.allFaceLayers = function () {
        var out = [];
        Object.keys(SW.FACES).forEach(function (k) { var f = SW.FACES[k]; out = out.concat(f.eyes, f.brows, f.mouth); });
        return out;
    };

    function Scene_WetStuckWall() { this.initialize.apply(this, arguments); }
    Scene_WetStuckWall.prototype = Object.create(Scene_Base.prototype);
    Scene_WetStuckWall.prototype.constructor = Scene_WetStuckWall;
    SW.Scene = Scene_WetStuckWall;

    Scene_WetStuckWall.prototype.initialize = function () {
        Scene_Base.prototype.initialize.call(this);
        this._opt = SW.pending || {};
        SW.pending = null;
        SW.run = SW.buildRun(this._opt);
        SW.loadLines();
        this._q = [];
        this._clock = 0;
        this._choice = null;
        this._closing = false;
        this._last = now();
    };
    Scene_WetStuckWall.prototype.create = function () {
        Scene_Base.prototype.create.call(this);
        var r = SW.run;
        this._stage = new Sprite_WetWall(this);
        this.addChild(this._stage);
        var names = ['background', 'all_bodybase_shadow', 'bodybase', 'bodybase_nude', r.cup, r.cup + '_nude', 'zaa_boobs_' + r.cup, 'zaa_boobs_pcup_nude',
                     'hair_' + r.hair, 'sweat_1', 'zaa_3_men', 'tie_' + r.cup, 'zaa_face_1', 'spank_rightbutt_1', 'spank_rightbutt_2',
                     'stray_butt_1', 'stray_butt_2', 'stray_butt_3', 'stray_boobs_1', 'stray_boobs_2', 'zaa_rightbutt_1', 'zaa_leftbutt_1', 'hat', 'shadow_static',
                     'zaa_hole_right_soft_1', 'zaa_hole_right_hard_high_1', 'zaa_hole_right_pussy_1', 'zaa_hole_right_anal_1', 'smoke_after_2_men'].concat(SW.allFaceLayers());
        r.men.forEach(function (m) { ['soft', 'hard_high', 'pussy', 'anal'].forEach(function (s) { names.push('hole_right_' + s + '_' + m.key); }); });
        this._stage.preload(names);
        this._flash = new Sprite(new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        this._flash.bitmap.fillAll('#ffffff');
        this._flash.opacity = 0;
        this.addChild(this._flash);
        this.createHud();
        this._timer = new Sprite(new Bitmap(250, 6));
        this._timer.visible = false;
        this.addChild(this._timer);
        this._cutTimer = 0;
        this._cutin = new Sprite_Picture(PICTURE_CUTIN_ID);
        this.addChild(this._cutin);
        this.createWindowLayer();
        this._log = new Window_WetWallLog();
        this.addWindow(this._log);
        this._choiceWin = new Window_WetWallChoice();
        ['resist', 'endure', 'givein'].forEach(function (s) { this._choiceWin.setHandler(s, this.onAttitude.bind(this, s, false)); }, this);
        this.addWindow(this._choiceWin);
        this._timer.x = this._choiceWin.x; this._timer.y = this._choiceWin.y - 10;
        this.face();
        this.drawGauge();
    };
    Scene_WetStuckWall.prototype.isReady = function () {
        return Scene_Base.prototype.isReady.call(this) && this._stage.isLoaded();
    };
    Scene_WetStuckWall.prototype.start = function () {
        Scene_Base.prototype.start.call(this);
        this.startFadeIn(36, false);
        this.playMusic();
        SW.running = true;
        this._last = now();
        this.begin();
    };
    Scene_WetStuckWall.prototype.terminate = function () {
        SW.running = false;
        SW.run = null;
        moan(null);
        try { karryn().resetCutIn(); } catch (e) { }
        if (this._bgm) { try { AudioManager.replayBgm(this._bgm); } catch (e) { } }
        try { if (this._stage) this._stage.destroyAll(); } catch (e) { console.error('[W.E.T] stuck wall', e); }
        Scene_Base.prototype.terminate.call(this);
    };

    Scene_WetStuckWall.prototype.then = function (ms, fn) { this._q.push({ wait: ms, fn: fn }); };
    Scene_WetStuckWall.prototype.now = function (items) { this._q.unshift.apply(this._q, items.filter(Boolean)); };
    Scene_WetStuckWall.prototype.update = function () {
        var t = now(), dt = Math.min(0.1, Math.max(0, t - this._last));
        this._last = t;
        var r = SW.run;
        if (r) this._stage.sync(r);
        this._stage.tick(dt);
        if (this._flash.opacity > 0) this._flash.opacity = Math.max(0, this._flash.opacity - dt * 420);
        if (this._cutTimer > 0) {
            $gameScreen.updatePictures();
            if (--this._cutTimer <= 0) { try { karryn().resetCutIn(); } catch (e) { } }
        }
        if (this._choice) this.updateChoice(dt);
        else if (!this._closing && r && !(this._cutTimer > 0)) {
            var fast = Input.isPressed('ok') || TouchInput.isPressed() || Input.isPressed('shift');
            this._clock += dt * 1000 * (fast ? 3 : 1);
            this.checkOrgasm();
            var guard = 0;
            while (this._q.length && !this._choice && this._clock >= this._q[0].wait && guard++ < 8) {
                var it = this._q.shift();
                this._clock -= it.wait;
                if (it.fn) { try { it.fn.call(this); } catch (e) { console.error('[W.E.T] stuck wall', e); } }
            }
        }
        if (this._gaugeDirty) this.drawGauge();
        if (this._closing && !this.isBusy()) this.popScene();
        Scene_Base.prototype.update.call(this);
    };
    Scene_WetStuckWall.prototype.isBusy = function () {
        return Scene_Base.prototype.isBusy.call(this) || (this._choiceWin && this._choiceWin.isClosing());
    };

    Scene_WetStuckWall.prototype.cutIn = function (id) {
        if (id === null || id === undefined) return;
        var r = WET.CutIn.play(id, null, { battle: false });
        if (r.shown) this._cutTimer = Math.max(r.wait || 0, CUTIN_DEFAULT_DURATION);
    };
    Scene_WetStuckWall.prototype.log = function (text) { this._log.add(text); };
    Scene_WetStuckWall.prototype.k = function (key, att) {
        var L = SW.loadLines(), mood = SW.mood(), pool = null;
        var a = att === undefined ? SW.run.att : att;
        if (a && a !== 'endure' && L[key + '@' + a] && Math.random() < 0.6) pool = byMood(L[key + '@' + a], mood);
        pool = pool || byMood(L[key], mood);
        var r = rows(pickFresh(pool || [])), self = this;
        r.forEach(function (t, i) { self.log('\\C[5]' + (i === 0 ? '"' : '') + fill(t) + (i === r.length - 1 ? '"' : '')); });
        if (r.length) this.kvoice(key, a);
        return r.length > 0;
    };
    Scene_WetStuckWall.prototype.m = function (man, key) {
        if (!man) return;
        var L = SW.loadLines(), g = L[key] || {};
        var pool = (g[man.race] && g[man.race].length && Math.random() < 0.65 ? g[man.race] : null) || g.any || g.human || [];
        var r = rows(pickFresh(pool)), self = this;
        if (!r.length) return;
        this.grunt(man, 'talk');
        r.forEach(function (t, i) { self.log((i === 0 ? '\\C[27]' + man.name + '\\C[0]: "' : '') + fill(t, man) + (i === r.length - 1 ? '"' : '')); });
    };
    Scene_WetStuckWall.prototype.n = function (key, variant) {
        var L = SW.loadLines(), g = L[key] || {}, pool = (variant && g[variant] && Math.random() < 0.7 ? g[variant] : null) || g.any || [];
        var self = this;
        rows(pickFresh(pool)).forEach(function (t) { self.log('\\C[8]' + fill(t) + '\\C[0]'); });
    };
    Scene_WetStuckWall.prototype.grunt = function (man, kind) {
        var e = man && man.e;
        if (!e || !AudioManager.playEnemyVoiceSe) return;
        try {
            if (kind === 'talk' && !e.isWerewolfType && BattleManager.playEnemyVoice_Talk) BattleManager.playEnemyVoice_Talk(e, 85);
            else if (BattleManager.playEnemyVoice_Skill) BattleManager.playEnemyVoice_Skill(e, 85);
        } catch (err) { }
    };
    Scene_WetStuckWall.prototype.holeNow = function () {
        var r = SW.run, c = this._choice, m = (c && c.man) || r.holes.pussy || r.holes.anal || r.men[Math.max(0, r.idx - 1)];
        return m && m.hole === 'anal' ? 1 : 0;
    };
    Scene_WetStuckWall.prototype.kvoice = function (key, att) {
        var r = SW.run, v = SW.KVOICE[key];
        if (key === 'k_after_man') {
            var last = r.lastCum;
            v = !last ? 'karryn_down_stamina' : last.out ? 'karryn_sight_butt_bukkake' : last.hole === 'anal' ? 'karryn_sight_butt_nakadashi' : 'karryn_sight_pussy_nakadashi';
        }
        if (key === 'k_att_resist' && SW.mood() === 'proud') v = 'karryn_taunt';
        if (Array.isArray(v)) v = v[this.holeNow()];
        if (v) voice(v, true);
    };
    Scene_WetStuckWall.prototype.face = function (kind) {
        var r = SW.run, mood = SW.mood(), row;
        if (kind === 'orgasm' || kind === 'spank' || kind === 'cum' || kind === 'insert') row = SW.FACES[kind + (SW.low() ? '_low' : '_high')];
        else row = SW.FACES[kind] || SW.FACES[mood] || SW.FACES['1'];
        r.face = { eyes: pick(row.eyes), brows: pick(row.brows), mouth: pick(row.mouth) };
    };
    Scene_WetStuckWall.prototype.flash = function (color, alpha) {
        this._flash.setBlendColor(color || [0, 0, 0, 0]);
        this._flash.opacity = alpha || 120;
    };
    Scene_WetStuckWall.prototype.playMusic = function () {
        try {
            this._bgm = AudioManager.saveBgm();
            var a = karryn(), req = typeof VAR_DEF_RS_LV3_REQ !== 'undefined' ? VAR_DEF_RS_LV3_REQ : 999;
            var slut = SW.mood() === 'nympho' || (a.getReactionScore && a.getReactionScore() >= req);
            AudioManager.playBgm(slut ? { name: 'H_Slut2', volume: 80, pitch: 100, pan: 0 } : { name: 'H_Defeated1', volume: 70, pitch: 100, pan: 0 });
        } catch (e) { console.error('[W.E.T] stuck wall bgm', e); }
    };
    Scene_WetStuckWall.prototype.createHud = function () {
        this._gauge = new Sprite(new Bitmap(300, 64));
        this._gauge.x = 18; this._gauge.y = Graphics.boxHeight - 70;
        this.addChild(this._gauge);
    };
    Scene_WetStuckWall.prototype.drawGauge = function () {
        this._gaugeDirty = false;
        var r = SW.run, b = this._gauge.bitmap;
        if (!r) return;
        b.clear();
        b.fontSize = 18;
        b.textColor = '#ffd0e6';
        b.outlineWidth = 3;
        b.drawText('Pleasure', 0, 0, 140, 22, 'left');
        b.drawText('Men: ' + Math.min(r.men.length, r.done) + ' / ' + r.men.length, 140, 0, 150, 22, 'right');
        b.fillRect(0, 26, 290, 12, 'rgba(0,0,0,0.6)');
        b.gradientFillRect(1, 27, Math.round(288 * Math.min(1, r.heat / 100)), 10, '#ff5aa8', '#ffb3d9');
        b.fontSize = 14;
        b.textColor = '#bba0b0';
        b.drawText('Hold OK to speed up', 0, 40, 290, 20, 'left');
    };
    Scene_WetStuckWall.prototype.addHeat = function (v) {
        var r = SW.run;
        r.heat = Math.max(0, Math.min(110, r.heat + v));
        this._gaugeDirty = true;
    };
    Scene_WetStuckWall.prototype.onImpact = function (h, P) {
        var r = SW.run;
        if (!r || this._closing) return;
        this.addHeat(P * SW.HEAT * (SW.HEAT_MOOD[SW.mood()] || 1) * (SW.HEAT_ATT[r.att] || 1) / Math.max(1, (h.cur && h.cur.period) ? 1 / h.cur.period : 1));
    };

    Scene_WetStuckWall.prototype.begin = function () {
        var r = SW.run, self = this;
        this.face(SW.mood() === 'proud' ? 'resist' : undefined);
        this.then(700, function () { this.n('n_intro', r.nude ? 'nude' : 'suit'); });
        this.then(2400, function () { this.k('k_intro', null); r.sweat = true; });
        this.then(3000, function () { this.n('n_men'); });
        this.then(2000, function () { self.nextMan(); });
    };
    Scene_WetStuckWall.prototype.dpChance = function () {
        var mood = SW.mood();
        return mood === 'nympho' ? 0.55 : mood === '3' ? 0.45 : mood === '2' ? 0.3 : 0.18;
    };
    Scene_WetStuckWall.prototype.nextMan = function () {
        var r = SW.run, m = r.men[r.idx++];
        if (!m) { this.ending(); return; }
        var b = null;
        if (r.idx < r.men.length && Math.random() < this.dpChance()) {
            b = r.men[r.idx++];
            b.hole = m.hole === 'pussy' ? 'anal' : 'pussy';
            b.out = false;
        }
        this.now(this.manScript(m, b));
    };
    function beatMs() { return 2600 + Math.randomInt(900); }
    Scene_WetStuckWall.prototype.manScript = function (m, b) {
        var I = [];
        function add(ms, fn) { I.push({ wait: ms, fn: fn }); }
        add(400, function () { this.arrive(m); });
        if (m.soft) add(2400, function () { this.harden(m); });
        add(2400, function () { this.askAttitude(m); });
        if (m.tease) add(2200, function () { this.tease(m); });
        add(m.tease ? 3000 : 2200, function () { this.insert(m); });
        var n = m.beats, join = b ? Math.min(2, n - 1) : -1;
        for (var i = 0; i < n; i++) {
            (function (i) {
                add(beatMs(), function () { this.beat(m, i, n); if (b && b.joined) this.beat(b, Math.min(i, b.beats - 3), b.beats, true); });
                if (i === join) {
                    add(1800, function () { this.dpArrive(b, m); });
                    add(2400, function () { this.insert(b, true); b.joined = true; });
                }
            })(i);
        }
        add(beatMs(), function () { this.cum(m); });
        add(2600, function () { this.pullOut(m); });
        add(2000, function () { this.leave(m); });
        if (b) {
            add(beatMs(), function () { this.beat(b, b.beats - 2, b.beats); });
            add(beatMs(), function () { this.beat(b, b.beats - 1, b.beats); });
            add(beatMs(), function () { this.cum(b); });
            add(2600, function () { this.pullOut(b); });
            add(2000, function () { this.leave(b); });
        }
        add(1800, function () { this.between(); });
        add(1400, function () { this.nextMan(); });
        return I;
    };

    Scene_WetStuckWall.prototype.arrive = function (m) {
        var r = SW.run;
        r.edge = { man: m, state: m.soft ? 'soft' : 'hard' };
        this._stage.setEdge(r.edge);
        this.n('n_arrive');
        this.m(m, 'm_arrive');
        this.face();
        if (Math.random() < 0.7) this.k('k_hear');
        this._stage.jolt(0.25);
    };
    Scene_WetStuckWall.prototype.harden = function (m) {
        var r = SW.run;
        r.edge = { man: m, state: 'hard' };
        this._stage.setEdge(r.edge);
        this.n('n_soft');
        if (Math.random() < 0.6) this.m(m, 'm_harden');
        se(['+Mucus01', '+Mucus02'], 50);
    };
    Scene_WetStuckWall.prototype.defaultAttitude = function () {
        var mood = SW.mood();
        if (mood === 'proud') return 'resist';
        if (mood === '3' || mood === 'nympho') return 'givein';
        if (mood === '2') return Math.random() < 0.5 ? 'givein' : 'endure';
        return 'endure';
    };
    Scene_WetStuckWall.prototype.askAttitude = function (m) {
        var r = SW.run;
        if (!r.interactive) { this.onAttitude(this.defaultAttitude(), true); return; }
        this.n('n_choice');
        var w = this._choiceWin, def = this.defaultAttitude();
        w.refresh();
        w.selectSymbol(def);
        w.open();
        w.activate();
        this._choice = { man: m, t: SW.CHOICE_TIME };
        this._timer.visible = true;
    };
    Scene_WetStuckWall.prototype.updateChoice = function (dt) {
        var c = this._choice;
        c.t -= dt;
        var b = this._timer.bitmap;
        b.clear();
        b.fillRect(0, 0, 250, 6, 'rgba(0,0,0,0.6)');
        b.fillRect(0, 0, Math.round(250 * Math.max(0, c.t / SW.CHOICE_TIME)), 6, '#ff7ab8');
        if (c.t <= 0) this.onAttitude(this.defaultAttitude(), true);
    };
    Scene_WetStuckWall.prototype.onAttitude = function (sym, auto) {
        var r = SW.run, c = this._choice, m = c ? c.man : r.men[Math.max(0, r.idx - 1)];
        this._choice = null;
        this._timer.visible = false;
        this._choiceWin.deactivate();
        this._choiceWin.close();
        r.att = sym;
        this._clock = 0;
        this.k('k_att_' + sym, null);
        this.face(sym === 'resist' ? 'resist' : sym === 'givein' ? 'givein' : undefined);
        if (sym === 'resist') { this._stage.jolt(0.6); if (Math.random() < 0.6) this.m(m, 'm_resist'); }
        if (sym === 'givein') {
            this._stage.jolt(0.35);
            if (Math.random() < 0.7) this.m(m, 'm_givein');
            if (WET.Nature && WET.Nature.isProud()) SW.crack(2);
        }
    };
    Scene_WetStuckWall.prototype.tease = function (m) {
        var r = SW.run;
        r.edge = null;
        this._stage.setEdge(null);
        r.holes[m.hole] = m;
        this._stage.enter(m.hole, m, true);
        this.n('n_tease');
        this.m(m, 'm_tease');
        this.k('k_tease');
        se(['+Mucus01', '+Mucus02', '+Mucus03'], 60);
        this.addHeat(4);
    };
    Scene_WetStuckWall.prototype.insert = function (m, dp) {
        var r = SW.run, hole = m.hole, other = hole === 'pussy' ? 'anal' : 'pussy';
        if (!dp) { r.edge = null; this._stage.setEdge(null); }
        r.holes[hole] = m;
        this._stage.enter(hole, m, false);
        se(hole === 'anal' ? 'X_Insert01' : 'X_Insert02', 90);
        this._stage.jolt(0.8);
        this.face('insert');
        var e = m.e || null, first = !m.had;
        m.had = true;
        rec(function (a) {
            if (first && e && a.addEnemySexualPartner) a.addEnemySexualPartner(e);
            if (hole === 'pussy') a.addToActorPussyFuckedRecord(first, e, first);
            else a.addToActorAnalFuckedRecord(first, e, first);
        });
        if (r.holes[other]) {
            rec(function (a) { if (a.addToActorDoublePenetrationRecord) a.addToActorDoublePenetrationRecord(); });
            voice(hole === 'anal' ? 'enemy_posejoin_analsex' : 'enemy_posejoin_sex');
            this.grunt(m, 'skill');
            this.n('n_dp');
            this.k('k_dp');
        } else {
            voice(hole === 'anal' ? 'enemy_posestart_analsex' : 'enemy_posestart_sex');
            this.n('n_insert_' + hole);
            this.k('k_insert_' + hole);
        }
        this.m(m, 'm_insert_' + hole);
        moan('sex');
        this.addHeat(5);
    };
    Scene_WetStuckWall.prototype.dpArrive = function (b, m) {
        this.n('n_arrive');
        this.m(b, 'm_dp');
        this._stage.jolt(0.3);
    };
    Scene_WetStuckWall.prototype.speedFor = function (m, i, n) {
        var r = SW.run, sp;
        if (i < 1) sp = m.speed === 'grind' ? 'grind' : 'slow';
        else if (i < 2) sp = m.speed === 'slow' || m.speed === 'grind' ? m.speed : 'steady';
        else if (i >= n - 2) sp = m.finish;
        else sp = m.speed;
        if (r.att === 'resist' && i >= 1 && Math.random() < 0.5) sp = SW.ROUGHER[sp] || sp;
        if (r.att === 'givein' && sp === 'slow' && i >= 1) sp = 'steady';
        return sp;
    };
    Scene_WetStuckWall.prototype.beat = function (m, i, n, quiet) {
        var r = SW.run;
        if (!m || r.holes[m.hole] !== m) return;
        var prev = this._stage.h[m.hole].speed, sp = this.speedFor(m, i, n);
        this._stage.setSpeed(m.hole, sp);
        var rough = sp === 'fast' || sp === 'brutal', said = 0;
        if (rough && prev !== sp && prev !== 'fast' && prev !== 'brutal') {
            this.n(sp === 'brutal' ? 'n_brutal' : 'n_fast');
            if (!quiet) { this.m(m, 'm_fast'); said++; }
            if (Math.random() < 0.7) this.k('k_fast');
            this.face();
            return;
        }
        if (!quiet && Math.random() < m.t.talk * 0.6) {
            var key = 'm_thrust', x = Math.random(), mood = SW.mood();
            if (r.creampies > 0 && x < 0.22) key = 'm_sloppy';
            else if ((mood === 'proud' || mood === 'cracking') && x < 0.4) key = 'm_proud';
            else if ((mood === 'nympho' || r.att === 'givein') && x < 0.4) key = 'm_nympho';
            else if (r.att === 'resist' && x < 0.4) key = 'm_resist';
            else if (rough && x < 0.6) key = 'm_fast';
            this.m(m, key);
            said++;
        }
        if (said < 2 && Math.random() < 0.5) { this.k(rough ? 'k_fast' : 'k_thrust'); said++; }
        if (said < 2 && Math.random() < 0.22) this.n(sp === 'slow' || sp === 'grind' ? 'n_slow' : sp === 'brutal' ? 'n_brutal' : 'n_fast');
        if (Math.random() < 0.3) voice(m.hole === 'anal' ? 'enemy_poseskill_analsex' : 'enemy_poseskill_sex', true);
        if (rough && Math.random() < 0.35) this.grunt(m, 'skill');
        if (Math.random() < 0.5) this.face();
        if (Math.random() < 0.35) se(['+Mucus01', '+Mucus02', '+Mucus03'], 45);
        if (r.strays && m.e && i >= 1) {
            rec(function (a) {
                if (a.postDamage_basicSex_attachStray && m.e.getBaseStrayAttachChance)
                    a.postDamage_basicSex_attachStray(m.e, m.hole === 'anal' ? SEXACT_ANALSEX : SEXACT_PUSSYSEX);
            });
        }
        var spank = m.t.spank + (r.att === 'resist' ? 0.25 : r.att === 'givein' ? 0.05 : 0);
        if (i >= 1 && Math.random() < spank) this.spank(m, quiet);
    };
    Scene_WetStuckWall.prototype.spank = function (m, quiet) {
        var r = SW.run, hard = m.power > 1.15 || Math.random() < 0.3;
        r.spanks++;
        this._stage.spank(hard ? 1.4 : 1);
        se(hard ? '+A4_Spank_b' : '+A4_Spank_a', 95);
        var first = !m.spanked, e = m.e || null;
        m.spanked = true;
        rec(function (a) { a.addToActorButtSpankedRecord(first, e, first); });
        this.n('n_spank');
        if (!quiet && Math.random() < 0.7) this.m(m, 'm_spank');
        if (Math.random() < 0.6) this.k('k_spank');
        voice('enemy_petting_spank');
        this.face('spank');
        this.addHeat(SW.low() ? 1 : 4);
    };
    Scene_WetStuckWall.prototype.ml = function (m) {
        var I = inf(), range = (I.ML && I.ML[m.race]) || (m.race === 'werewolf' ? [40, 70] : [20, 40]);
        var x = WET.InfExtras && WET.InfExtras.mlMult ? WET.InfExtras.mlMult() : 1;
        if (m.e && m.e._ejaculationVolume > 0) return Math.round(m.e._ejaculationVolume * x);
        return Math.round((range[0] + Math.randomInt(range[1] - range[0] + 1)) * x);
    };
    Scene_WetStuckWall.prototype.cum = function (m) {
        var r = SW.run, hole = m.hole, ml = this.ml(m), self = this;
        if (r.holes[hole] !== m) return;
        se('+Bukkake1', 90);
        this.flash(null, 90);
        m.cum = true;
        r.lastCum = { out: m.out, hole: hole };
        this.grunt(m, 'skill');
        if (m.out) {
            r.holes[hole] = null;
            this._stage.release(hole);
            r.edge = { man: m, state: 'hard' };
            this._stage.setEdge(r.edge);
            r.outside++;
            r.cums++;
            rec(function (a) {
                a.increaseLiquidBukkakeButtRight(Math.ceil(ml / 2));
                a.increaseLiquidBukkakeButtLeft(Math.floor(ml / 2));
                a.addToActorBukkakeTotalRecord(true, m.e || null, true);
                if (a.addToActorBukkakeButtMLRecord) a.addToActorBukkakeButtMLRecord(ml);
            });
            this.n('n_cum_butt');
            this.m(m, 'm_cum_out');
            this.k('k_cum_butt');
            voice('karryn_ejaculate_butt');
            this._stage.jolt(0.5);
            this.face('cum');
            this.addHeat(3);
        } else {
            this._stage.setSpeed(hole, 'cum');
            r.creampies++;
            var other = r.holes[hole === 'pussy' ? 'anal' : 'pussy'];
            if (r.idx >= r.men.length && !(other && other !== m)) this.cutIn(SW.creampieCut(m, hole));
            r.cums++;
            var over = Math.max(1, Math.round(ml * 0.25));
            rec(function (a) {
                a.increaseLiquidBukkakeButtRight(Math.ceil(over / 2));
                a.increaseLiquidBukkakeButtLeft(Math.floor(over / 2));
                if (hole === 'pussy') {
                    a.increaseLiquidCreampiePussy(ml);
                    a.addToActorPussyCreampieRecord(true, m.e || null, true);
                    if (a.addToActorPussyCreampieMLRecord) a.addToActorPussyCreampieMLRecord(ml);
                } else {
                    a.increaseLiquidCreampieAnal(ml);
                    a.addToActorAnalCreampieRecord(true, m.e || null, true);
                    if (a.addToActorAnalCreampieMLRecord) a.addToActorAnalCreampieMLRecord(ml);
                }
            });
            this.n('n_cum_' + hole);
            this.m(m, 'm_cum_in');
            this.k('k_cum_' + hole);
            voice(hole === 'anal' ? 'karryn_ejaculate_anal' : 'karryn_ejaculate_pussy');
            this._stage.jolt(1);
            this.face('cum');
            this.addHeat(SW.low() ? 5 : 10);
            [450, 900, 1350].forEach(function (ms) { setTimeout(function () { if (SW.run && self._stage) { self._stage.jolt(0.3); se('+Bukkake1', 45); } }, ms); });
        }
    };
    Scene_WetStuckWall.prototype.pullOut = function (m) {
        var r = SW.run;
        if (r.holes[m.hole] === m) {
            this._stage.pull(m.hole);
            se(['+Mucus01', '+Mucus02', '+Mucus03'], 75);
            this.n('n_leave');
        }
    };
    Scene_WetStuckWall.prototype.leave = function (m) {
        var r = SW.run;
        if (r.holes[m.hole] === m) { r.holes[m.hole] = null; this._stage.release(m.hole); }
        r.done++;
        this._gaugeDirty = true;
        var busy = r.holes.pussy || r.holes.anal;
        if (!busy) {
            r.edge = { man: m, state: 'soft' };
            this._stage.setEdge(r.edge);
        }
        this.m(m, 'm_leave');
        if (!busy) {
            moan(null);
            this.k('k_after_man');
            this.face();
        }
        if (WET.Nature && WET.Nature.isProud()) SW.crack(1);
    };
    Scene_WetStuckWall.prototype.between = function () {
        var r = SW.run;
        if (!(r.holes.pussy || r.holes.anal)) { r.edge = null; this._stage.setEdge(null); }
        if (r.creampies && Math.random() < 0.6) this.n('n_drip');
        r.att = 'endure';
    };
    Scene_WetStuckWall.prototype.checkOrgasm = function () {
        var r = SW.run;
        if (r.heat < 100 || this._orgasmQueued || !(r.holes.pussy || r.holes.anal)) return;
        this._orgasmQueued = true;
        this._clock = 0;
        this.now([{ wait: 0, fn: function () { this.orgasm(); } }]);
    };
    Scene_WetStuckWall.prototype.orgasm = function () {
        var r = SW.run, inside = r.holes.pussy || r.holes.anal;
        this._orgasmQueued = false;
        r.heat = 25;
        r.orgasms++;
        this._gaugeDirty = true;
        this.cutIn(constant(r.orgasms >= 2 ? 'CUTIN_KARRYN_ORGASM_TWO_ID' : 'CUTIN_KARRYN_ORGASM_ONE_ID'));
        this.face('orgasm');
        r.sweat = true;
        var oh = inside && inside.hole, cp = r.lastCum && !r.lastCum.out && r.lastCum.hole === oh;
        voice(!oh ? 'karryn_orgasm' : oh === 'pussy' ? (cp ? 'karryn_orgasm_pussycreampie' : 'karryn_orgasm_pussy') : (cp ? 'karryn_orgasm_analcreampie' : 'karryn_orgasm')) || voice('karryn_orgasm');
        this.n('n_orgasm');
        this.k('k_orgasm');
        if (inside && Math.random() < 0.8) this.m(inside, 'm_orgasm');
        this.flash([255, 120, 200, 255], 150);
        this._stage.jolt(1.6);
        rec(function (a) {
            a.addToActorOrgasmRecord(Math.round(10 + Math.random() * 20), 1);
            if (a.increaseLiquidPussyJuice) a.increaseLiquidPussyJuice(20);
        });
        if (WET.Nature && WET.Nature.isProud()) SW.crack(4);
        else if (!SW.low() || SW.mood() === '1') r.stage = Math.min(2, r.stage + 1);
        var self = this;
        setTimeout(function () { if (SW.run) self.face(); }, 1800);
    };
    Scene_WetStuckWall.prototype.ending = function () {
        var r = SW.run;
        this.then(1200, function () {
            r.edge = null; this._stage.setEdge(null);
            moan(null);
            this.n('n_end');
            this.face();
        });
        this.then(2800, function () { this.k('k_end', null); });
        this.then(4200, function () {
            rec(function (a) { if (a.gainFatigue) a.gainFatigue(4 + r.done * 3 + r.orgasms * 2); });
            if (WET.Nature && WET.Nature.isProud()) SW.crack(2);
            if (!r.gallery) SW.store().times++;
            SW.last = { men: r.done, creampies: r.creampies, outside: r.outside, spanks: r.spanks, orgasms: r.orgasms };
            this.startFadeOut(48, false);
            this._closing = true;
        });
    };

    SW.store = function () {
        if (!$gameSystem._wetStuckWall) $gameSystem._wetStuckWall = { times: 0 };
        return $gameSystem._wetStuckWall;
    };
    SW.times = function () { return SW.store().times || 0; };

    var _advanceDay = Game_Party.prototype.advanceNextDay;
    Game_Party.prototype.advanceNextDay = function () {
        var r = _advanceDay.apply(this, arguments);
        var data = $gameSelfSwitches._data;
        Object.keys(data).forEach(function (key) {
            var p = key.split(',');
            if (Number(p[0]) >= 900 && p[2] === 'D') delete data[key];
        });
        if (WET.SWITCH && WET.SWITCH.WALL_STUCK) $gameSwitches.setValue(WET.SWITCH.WALL_STUCK, false);
        $gameSelfSwitches.onChange();
        return r;
    };

    SW.start = function (opt) {
        if (SW.running || (WET.bonusUnlocked && !WET.bonusUnlocked())) return;
        SW.pending = opt || {};
        SW.running = true;
        SceneManager.push(Scene_WetStuckWall);
    };
    SW.queue = function (opt) { SW.queued = opt || {}; };

    var _mapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _mapUpdate.apply(this, arguments);
        if (SW.queued && !SceneManager.isSceneChanging() && this.isActive()) {
            var o = SW.queued;
            SW.queued = null;
            SW.start(o);
        }
    };
    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command !== 'WET_StuckWall') return _pluginCommand.apply(this, arguments);
        SW.start(SW.parse(args));
        this.setWaitMode('wetStuckWall');
    };
    var _updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function () {
        if (this._waitMode === 'wetStuckWall') {
            if (SW.running) return true;
            this._waitMode = '';
            return false;
        }
        return _updateWaitMode.apply(this, arguments);
    };
})();
