// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var IP = WET.InfPose = {
        POSE: { 1: 9201, 2: 9202, 3: 9203, 4: 9204 },
        FOLDER: { 9201: 'wet_inf1', 9202: 'wet_inf2', 9203: 'wet_inf3', 9204: 'wet_inf4' },
        LAYER_BASE: 9200000,
        BATTLEBACK: 'wet_infirmary',
        RACES: ['human', 'nerd', 'orc', 'lizardman', 'goblin'],
        SHADOW: { human: 'bed_body_shadow', nerd: 'bed_body_shadow_nerds', orc: 'bed_body_shadow_orc',
                  lizardman: 'bed_body_shadow_lizardman', goblin: 'bed_body_shadow_goblins' },
        WOUNDS_ALL: ['wounds1_all', 'wounds2_all', 'wounds3_all'],
        WOUNDS_BIG: [5, 6, 7, 8],
        STAND_FACES: {
            0: { brows: ['eyebrown_default', 'eyebrows_kiri1', 'eyebrows_thinking'], mouth: ['mouth_default', 'mouth_talk', 'mouth_small_open'] },
            1: { brows: ['eyebrows_koma1', 'eyebrown_default', 'eyebrows_thinking'], mouth: ['mouth_small_open', 'mouth_smile', 'mouth_talk'] },
            2: { brows: ['eyebrows_koma1', 'eyebrows_kiri2'], mouth: ['mouth_smile', 'mouth_provoke', 'mouth_licking_lips', 'mouth_small_open'] },
            3: { brows: ['eyebrows_kiri2', 'eyebrows_koma1'], mouth: ['mouth_provoke', 'mouth_licking_lips', 'mouth_joking', 'mouth_open_big'] },
            proud: { brows: ['eyebrows_oko1', 'eyebrows_kiri1'], mouth: ['mouth_disgust', 'mouth_disgust2', 'mouth_angry'] },
            surprise: { brows: ['eyebrown_surprise'], mouth: ['mouth_open_big', 'mouth_small_open'] },
            orgasm: { brows: ['eyebrows_koma1'], eyes: ['eyes_closed'], mouth: ['mouth_open_big'] },
            wink: { brows: ['eyebrows_kiri2', 'eyebrows_koma1'], eyes: ['eyes_one_open_one_closed'], mouth: ['mouth_joking', 'mouth_provoke', 'mouth_smile'] }
        },
        COW_FACES: {
            0: { brows: ['eyebrows_default', 'eyebrows_kiri'], eyes: ['eyes_default'], mouth: ['mouth_serious', 'mouth_default', 'mouth_open_huh'] },
            1: { brows: ['eyebrows_koma', 'eyebrows_default'], eyes: ['eyes_default', 'eyes_sexy'], mouth: ['mouth_open', 'mouth_open_huh', 'mouth_smile'] },
            2: { brows: ['eyebrows_nico', 'eyebrows_koma'], eyes: ['eyes_sexy', 'eyes_closed'], mouth: ['mouth_smile_open', 'mouth_licking_lips', 'mouth_kiss'] },
            3: { brows: ['eyebrows_nico'], eyes: ['eyes_sexy_h', 'eyes_default_h'], mouth: ['mouth_smile_open_big', 'mouth_licking_lips', 'mouth_kiss'] },
            proud: { brows: ['eyebrows_oko', 'eyebrows_kiri'], eyes: ['eyes_default'], mouth: ['mouth_serious', 'mouth_open_huh'] },
            surprise: { brows: ['eyebrows_kiri'], eyes: ['eyes_default'], mouth: ['mouth_open_huh'] },
            orgasm: { brows: ['eyebrows_koma'], eyes: ['eyes_closed'], mouth: ['mouth_ahegao', 'mouth_open'] }
        },
        SUCK_FACES: {
            0: { brows: ['eyebrows_far_kiri1', 'eyebrows_far_koma1'], eyes: ['eyes_default'] },
            1: { brows: ['eyebrows_far_koma1', 'eyebrows_far_koma2'], eyes: ['eyes_default', 'eyes_one_open_one_closed'] },
            2: { brows: ['eyebrows_far_nico1', 'eyebrows_far_koma2'], eyes: ['eyes_one_open_one_closed', 'eyes_default'] },
            3: { brows: ['eyebrows_far_nico2', 'eyebrows_far_nico1'], eyes: ['eyes_default_h', 'eyes_one_open_one_closed_h'] },
            proud: { brows: ['eyebrows_far_oko1', 'eyebrows_far_kiri2'], eyes: ['eyes_default'] },
            surprise: { brows: ['eyebrows_far_kiri2'], eyes: ['eyes_default'] },
            orgasm: { brows: ['eyebrows_far_koma2'], eyes: ['eyes_one_open_one_closed_h', 'eyes_one_open_one_closed'] },
            swallow: { brows: ['eyebrows_far_koma2', 'eyebrows_far_nico1'], eyes: ['eyes_one_open_one_closed', 'eyes_one_open_one_closed_h'] },
            facial: { brows: ['eyebrows_far_koma1', 'eyebrows_far_kiri2'], eyes: ['eyes_default', 'eyes_one_open_one_closed'] }
        }
    };

    IP.manifest = {};
    IP.Z_BUMP = { 1: { zaa_face_close_1: 166.5 } };
    IP.loadManifest = function (n) {
        if (IP.manifest[n]) return IP.manifest[n];
        var file = path.join(WET.MOD_DIR, 'img', 'karryn', 'wet_inf' + n, '_layers.json');
        var m = { layers: [] };
        try { m = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('[W.E.T] infirmary pose ' + n, e); }
        m.byLayer = {}; m.byFile = {};
        var bump = IP.Z_BUMP[n] || {};
        (m.layers || []).forEach(function (l) {
            l.type = IP.LAYER_BASE + n * 1000 + l.z;
            l.zs = bump[l.layer] !== undefined ? bump[l.layer] : l.z;
            (m.byLayer[l.layer] = m.byLayer[l.layer] || []).push(l);
            m.byFile[l.file] = l;
        });
        IP.manifest[n] = m;
        return m;
    };
    IP.poseNumber = function (pose) {
        for (var n in IP.POSE) if (IP.POSE[n] === pose) return Number(n);
        return 0;
    };
    IP.isInfPose = function (pose) { return !!IP.FOLDER[pose]; };
    IP.has = function (n, layer) { return !!IP.loadManifest(n).byLayer[layer]; };

    IP.hair = function (a) {
        var c = a.getHairColorName ? a.getHairColorName() : 'purple';
        return c === 'black' ? 'b' : c === 'blond' ? 'y' : 'p';
    };
    IP.pubicColor = function (a) {
        var c = a.getPubicColorName ? a.getPubicColorName() : 'purple';
        return c === 'black' ? 'b' : c === 'blond' ? 'y' : 'p';
    };
    IP.bushy = function () { return typeof PUBIC_STYLE_BUSHY_ID !== 'undefined' && ConfigManager.KarrynPubicStyle === PUBIC_STYLE_BUSHY_ID; };
    IP.cup = function (a) {
        if (a.boobsSizeIsPCup && a.boobsSizeIsPCup()) return 'pcup';
        if (a.boobsSizeIsHCup && a.boobsSizeIsHCup()) return 'hcup';
        return 'kcup';
    };
    function strayLevel(v) { return v >= 3 ? 2 : v >= 1 ? 1 : 0; }
    IP.strays = function (a) {
        var on = typeof DLC_HAIR !== 'undefined' && DLC_HAIR && ConfigManager.displayStrayPubes;
        if (!on) return { face: 0, boobs: 0, crotch: 0, butt: 0, boobs3: 0 };
        return { face: strayLevel(a._strayFace || 0), boobs: strayLevel(a._strayBoobs || 0), crotch: strayLevel(a._strayGroin || 0),
                 butt: strayLevel(a._strayButt || 0), boobs3: Math.min(3, a._strayBoobs || 0) };
    };
    function liquid(a, id) {
        try { var l = a.getBodyLiquid(BodyLiquidId[id]); return l ? l.amount || 0 : 0; } catch (e) { return 0; }
    }
    IP.fluids = function (a) {
        return {
            face: liquid(a, 'FACE_SEMEN'),
            boobs: liquid(a, 'BOOB_LEFT_SEMEN') + liquid(a, 'BOOB_RIGHT_SEMEN'),
            butt: liquid(a, 'BUTT_TOP_LEFT_SEMEN') + liquid(a, 'BUTT_TOP_RIGHT_SEMEN') + liquid(a, 'BUTT_BOTTOM_LEFT_SEMEN') + liquid(a, 'BUTT_BOTTOM_RIGHT_SEMEN'),
            pussy: liquid(a, 'PUSSY_SEMEN'),
            anal: liquid(a, 'ANAL_SEMEN'),
            juice: liquid(a, 'PUSSY_JUICE')
        };
    };

    IP.newState = function () {
        return { pose: 1, right: 'clipboard', left: 'abovebreast', body: 'normal', suck: 'suck1', look: 'patient',
                 face: {}, mood: 0, sweat: 0, blush: false, wet: false, smoke: false, patient: null, extra: {} };
    };

    function cockKey(p) {
        if (p.race === 'human' || p.race === 'nerd') return p.race + '_' + (p.style || 'half') + '_' + (p.skin || 'normal');
        return p.race + '_' + (p.skin || 'normal');
    }
    IP.cockKey = cockKey;
    function bodyKey(p) { return 'backa_' + p.race + '_' + (p.bodySkin || p.skin || 'normal'); }
    function wounds(L, p) {
        (p.wounds || []).forEach(function (w) {
            var n = typeof w === 'object' ? w.n : w;
            if (typeof n === 'number') L.push(n <= 3 ? 'wounds' + n + '_all' : 'wounds' + n + (p.race === 'goblin' ? '_only_goblin' : '_humans_lizard_nerd_orc'));
            else if (n) L.push(n);
        });
    }
    function patientBody(L, p, shadow) {
        if (!p) return;
        if (shadow) L.push(IP.SHADOW[p.race]);
        L.push(bodyKey(p));
        wounds(L, p);
    }

    var RULES = {};
    RULES[1] = function (s, a) {
        var L = ['bodybase_standing', 'bed', 'hair' + IP.hair(a), 'hat'], cup = IP.cup(a), p = s.patient, fl = IP.fluids(a);
        L.push(cup);
        if (cup === 'pcup') L.push('pcup_shadow');
        if (s.left === 'hip') L.push('left_hip');
        else if (s.left === 'onbed') L.push(cup === 'kcup' ? 'left_onbed_kcup' : cup === 'hcup' ? 'left_onbed_hcup' : 'left_onbed');
        else L.push('left_abovebreast');
        switch (s.right) {
            case 'bandage': L.push('right_bandage'); break;
            case 'alcohol': L.push('right_alcohol'); break;
            case 'pills': L.push('right_pills'); break;
            case 'ointment': L.push('right_ointment', 'right_ointmen_shadow'); break;
            case 'syringe': L.push('right_syringe'); break;
            case 'chart': L.push('right_clipboardview'); break;
            case 'ok': L.push('right_ok'); break;
            case 'vulgar': L.push('right_vulgar_gesture'); break;
            case 'tent': L.push(p && p.sheet && p.erect ? 'right_tounch_cock_tip_sheet_erect_chin' : 'right_clipoard_' + cup); break;
            case 'tip': L.push('right_tounch_cock_tip', 'right_tounch_cock_tip_shadow'); break;
            case 'handjob': L.push('right_handjob', 'right_handjob_shadow'); break;
            default: L.push('right_clipoard_' + cup);
        }
        if (p) {
            patientBody(L, p, true);
            var hard = !p.limp && (p.erect || p.keepHard || p.cumming || s.right === 'handjob' || s.right === 'tip');
            if (p.sheet) {
                var tent = hard || (p.cumOnCock && p.sheetCum);
                L.push('sheet_over_body_' + p.race + (tent ? '_erect_chin' : ''));
                if (tent && p.sheetCum) L.push('sheet_over_body_erect_chin');
            } else {
                L.push((hard ? 'chin_hard_' : 'chin_soft_') + cockKey(p));
                if (p.cumOnCock) L.push(hard ? 'zaa_chin_hard_1' : 'zaa_chin_soft_1');
            }
        }
        if (s.wet || fl.juice > 0) L.push('zaa_wet_1');
        if (fl.pussy + fl.anal > 0) L.push('zaa_crotch_1');
        if (fl.pussy + fl.anal >= 60) L.push('zaa_crotch_2');
        if (fl.boobs > 0) L.push('zaa_boobs_boobs_1_' + cup);
        if (fl.face > 0) L.push('zaa_face_close_1');
        var st = IP.strays(a);
        if (st.face) L.push('stray_face_' + st.face);
        if (st.boobs3) L.push('stray_boobs_normal_' + st.boobs3);
        var f = s.face || {};
        var eyes = f.eyes || 'eye_default';
        L.push(eyes, f.brows || 'eyebrown_default', f.mouth || 'mouth_default');
        if (s.blush) L.push(eyes === 'eyes_closed' ? 'blush_closed_eyes' : eyes === 'eyes_one_open_one_closed' ? 'blush_one_open_one_closed' : 'blush');
        if (s.sweat) L.push('sweat_' + Math.min(2, s.sweat));
        if (s.smoke) L.push('smoke_postsex');
        L.push('border_black_effect');
        return L;
    };

    var COW_CUP = { kcup: 'k_cup', hcup: 'h_cup', pcup: 'pcup' };
    RULES[2] = function (s, a) {
        var L = ['body_cowgirl_shadow', 'body_cowgirl_shadow_bed', 'hair' + IP.hair(a), 'hat'], cup = IP.cup(a), p = s.patient, fl = IP.fluids(a);
        var body = s.body || 'normal';
        patientBody(L, p, false);
        L.push(COW_CUP[cup]);
        L.push({ normal: 'bodybase_cowgirl', view: 'bodybase_cowgirl_pussy_view', pussy: 'bodybase_cowgirl_pussy_sex', anal: 'bodybase_cowgirl_anal_sex' }[body]);
        var style = IP.bushy() ? 'blushy' : 'normal', pc = IP.pubicColor(a);
        if (body === 'pussy') L.push('pubic_hair_sexpussy_' + style + '_' + pc);
        else if (body === 'normal') L.push('pubic_hair_' + style + '_' + pc);
        else L.push('pubic_hair_view_' + style + '_' + pc);
        if (s.wet || fl.juice > 0) L.push({ normal: 'zaa_wet_normal', view: 'zaa_wet_pussy_view', pussy: 'zaa_wet_pussy_sex', anal: 'zaa_wet_anal_sex' }[body]);
        if (p) {
            var key = cockKey(p);
            if (body === 'pussy') L.push('chin_hard_' + key + '_pussy');
            else if (body === 'anal') L.push('chin_hard_' + key + '_anal');
            else if (p.cumOnCock && (p.erect || p.keepHard)) L.push('chin_hard_' + key, 'zaa_chin_hard_1');
            else if (p.erect) L.push('chin_hard_' + key + '_ghost');
        }
        if (fl.pussy > 0) L.push('zaa_crotch_1');
        if (fl.anal > 0) L.push('zaa_anaru_1');
        if (fl.butt > 0) L.push('zaa_butt_close_1');
        if (fl.face > 0) L.push('zaa_face_close_1');
        var st = IP.strays(a);
        if (st.butt) L.push('stray_butt_' + st.butt);
        if (st.crotch) L.push('stray_pussy_' + st.crotch);
        if (st.face) L.push('stray_face_' + st.face);
        var f = s.face || {};
        L.push(f.eyes || 'eyes_default', f.brows || 'eyebrows_default', f.mouth || 'mouth_default');
        if (s.sweat) L.push('sweat_1');
        if (s.smoke) L.push('smoke_postsex');
        L.push('border_black_effect');
        return L;
    };

    RULES[3] = function (s, a) {
        var L = ['body_suck_shadow', 'bed', 'hair' + IP.hair(a), 'hat'], cup = IP.cup(a), p = s.patient, fl = IP.fluids(a);
        patientBody(L, p, true);
        L.push(cup + '_shadow', cup);
        if (p) {
            L.push('chin_hard_' + cockKey(p));
            if (p.cumOnCock) L.push('zaa_chin_hard_1');
            if (p.race === 'human' || p.race === 'nerd') L.push('chin_hard_cut_only_human_and_nerd');
        }
        if (s.animated) L.push('bodybase_suck_animation', 'bodybase_suck_head_animation', '=bodybase_suck__2');
        else L.push('bodybase_suck');
        if (s.suck === 'lick' || s.suck === 'swirl') L.push('mouth_suck2', 'tongue_animation');
        else L.push(s.suck === 'suck2' ? 'mouth_suck2' : 'mouth_suck1');
        if (fl.face > 0) L.push('zaa_face_1');
        if (fl.boobs > 0) L.push(cup === 'pcup' ? 'zaa_boobs_boobs_1_pcup' : cup === 'hcup' ? 'zaa_boobs_boobs_1_kcup_copia' : 'zaa_boobs_boobs_1_kcup');
        var st = IP.strays(a);
        if (st.face) L.push('stray_face_close_' + st.face);
        if (st.boobs) {
            if (cup === 'pcup') { L.push('stray_boobs_1_pcup'); if (st.boobs > 1) L.push('stray_boobs_2_pcup'); }
            else { L.push('stray_boobs_1'); if (st.boobs > 1) L.push('stray_boobs_2'); }
        }
        var f = s.face || {};
        L.push(f.eyes || 'eyes_default', f.brows || 'eyebrows_far_kiri1');
        if (s.sweat) L.push('sweat_1');
        if (s.smoke) L.push('smoke_postsex');
        L.push('border_black_effect');
        return L;
    };
    IP.RULES = RULES;

    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }
    IP.STAND_EYES = {
        patient: 'eye_default', down: 'eye_looking_down', chart: 'eye_looking_clipboard'
    };
    IP.setFace = function (s, level, situation, proud) {
        var n = s.pose, row, heart = level >= 3 || (level >= 2 && (situation === 'orgasm' || s.horny));
        if (n === 1) {
            var T = IP.STAND_FACES;
            row = (situation && T[situation]) || (proud ? T.proud : null) || T[level] || T[0];
            var eyes = pick(row.eyes);
            if (!eyes) {
                eyes = IP.STAND_EYES[s.look] || 'eye_default';
                if (level >= 2 || s.focus) eyes += '_concentrated';
                if (heart && !proud) eyes += '_h';
                if (!IP.has(1, eyes)) eyes = IP.STAND_EYES[s.look] || 'eye_default';
            }
            s.face = { eyes: eyes, brows: pick(row.brows), mouth: pick(row.mouth) };
        } else if (n === 2) {
            var C = IP.COW_FACES;
            row = (situation && C[situation]) || (proud ? C.proud : null) || C[level] || C[0];
            var e2 = pick(row.eyes);
            if (heart && !proud && e2 && e2.indexOf('_h') < 0 && IP.has(2, e2 + '_h')) e2 += '_h';
            s.face = { eyes: e2, brows: pick(row.brows), mouth: pick(row.mouth) };
        } else {
            var K = IP.SUCK_FACES;
            row = (situation && K[situation]) || (proud ? K.proud : null) || K[level] || K[0];
            var e3 = pick(row.eyes);
            if (heart && !proud && e3 && e3.indexOf('_h') < 0 && IP.has(3, e3 + '_h')) e3 += '_h';
            s.face = { eyes: e3, brows: pick(row.brows) };
        }
        s.blush = level >= 1 || situation === 'orgasm' || !!s.forceBlush;
        return s.face;
    };

    IP.loadout = function (actor) {
        var s = actor._wetInf, n = s && s.pose;
        if (!n || !RULES[n]) return [];
        var m = IP.loadManifest(n);
        var want = {}, files = {};
        IP.ensureBattleback();
        RULES[n](s, actor).forEach(function (name) {
            if (!name) return;
            if (name.charAt(0) === '=') { if (m.byFile[name.slice(1)]) files[name.slice(1)] = true; return; }
            if (m.byLayer[name]) want[name] = true;
            else if (WET.DEBUG && !IP.missing[n + ':' + name]) { IP.missing[n + ':' + name] = true; console.warn('[W.E.T] infirmary layer missing', n, name); }
        });
        var pieces = m.layers.filter(function (l) {
            if (files[l.file]) return true;
            if (l.cond) return l.cond.every(function (c) { return want[c]; });
            return want[l.layer];
        });
        pieces.sort(function (x, y) { return y.zs - x.zs; });
        return pieces.map(function (l) { return l.type; });
    };
    IP.missing = {};
    IP.ensureBattleback = function () {
        if (!$gameParty.inBattle() || !BattleManager._spriteset) return;
        if (BattleManager.battleback1Name() === IP.BATTLEBACK && BattleManager.battleback2Name() === 'wet_blank') return;
        if (!IP.savedBattleback) IP.savedBattleback = [BattleManager.battleback1Name(), BattleManager.battleback2Name()];
        BattleManager.changeBattleback(IP.BATTLEBACK, 'wet_blank');
    };
    IP.lockBattleback = function () {
        var I = WET.Infirmary;
        return !!(I && I.active && $gameParty.inBattle() && $gameMap.mapId() === 23);
    };
    var _bmChangeBack = BattleManager.changeBattleback;
    BattleManager.changeBattleback = function (name1, name2) {
        if (IP.lockBattleback()) { name1 = IP.BATTLEBACK; name2 = 'wet_blank'; }
        return _bmChangeBack.call(this, name1, name2);
    };
    var _mapChangeBack = Game_Map.prototype.changeBattleback;
    Game_Map.prototype.changeBattleback = function (name1, name2) {
        if (IP.lockBattleback()) { name1 = IP.BATTLEBACK; name2 = 'wet_blank'; }
        return _mapChangeBack.call(this, name1, name2);
    };
    IP.fileOf = function (type) {
        var n = Math.floor((type - IP.LAYER_BASE) / 1000), z = (type - IP.LAYER_BASE) % 1000;
        var l = IP.loadManifest(n).layers[z];
        return l ? l.file : false;
    };
    IP.isOurType = function (type) {
        return typeof type === 'number' && type >= IP.LAYER_BASE + 1000 && type < IP.LAYER_BASE + 5000;
    };
    IP.filesFor = function (n, names) {
        var m = IP.loadManifest(n), out = [];
        names.forEach(function (name) { (m.byLayer[name] || []).forEach(function (l) { out.push(l.file); }); });
        return out;
    };

    Object.keys(IP.POSE).forEach(function (n) {
        var row = POSE_MAP_DEFAULT_POSE_ARRAY.slice();
        row[POSE_MAP_TIER_ID] = POSE_MAP_TIER_THREE_ID;
        POSESMAP.set(IP.POSE[n], row);
    });

    var _setPoseFolderName = Game_Actor.prototype.setPoseFolderName;
    Game_Actor.prototype.setPoseFolderName = function (name) {
        if (IP.FOLDER[name]) { this._poseFolderName = IP.FOLDER[name]; return; }
        return _setPoseFolderName.apply(this, arguments);
    };
    var _isCustom = Game_Actor.prototype.modding_isCustomTachieLayerPose;
    Game_Actor.prototype.modding_isCustomTachieLayerPose = function (pose) {
        return IP.isInfPose(pose) || _isCustom.apply(this, arguments);
    };
    var _getLoadout = Game_Actor.prototype.modding_getLayerLoadout;
    Game_Actor.prototype.modding_getLayerLoadout = function (pose) {
        if (IP.isInfPose(pose)) return IP.loadout(this);
        return _getLoadout.apply(this, arguments);
    };
    var _layerType = Game_Actor.prototype.modding_layerType;
    Game_Actor.prototype.modding_layerType = function (layerType) {
        return IP.isOurType(layerType) || _layerType.apply(this, arguments);
    };
    var _tachieFile = Game_Actor.prototype.modding_tachieFile;
    Game_Actor.prototype.modding_tachieFile = function (layerType) {
        if (IP.isOurType(layerType)) return IP.fileOf(layerType);
        return _tachieFile.apply(this, arguments);
    };
    var _preload = Game_Actor.prototype.preloadTachie;
    Game_Actor.prototype.preloadTachie = function () {
        if (!IP.isInfPose(this.poseName)) return _preload.apply(this, arguments);
        var self = this;
        IP.loadout(this).forEach(function (type) { self.doPreloadTachie(IP.fileOf(type)); });
    };
    var _emote = Game_Actor.prototype.emoteMasterManager;
    Game_Actor.prototype.emoteMasterManager = function () {
        if (IP.isInfPose(this.poseName)) { if (IP.onEmote) IP.onEmote(this); return; }
        return _emote.apply(this, arguments);
    };
    var _refreshPose = Game_Actor.prototype.refreshPose;
    Game_Actor.prototype.refreshPose = function () {
        if (IP.isInfPose(this.poseName)) return;
        return _refreshPose.apply(this, arguments);
    };
    var _poseBacks = Game_Actor.prototype.setPoseBattlebacks;
    Game_Actor.prototype.setPoseBattlebacks = function () {
        if (IP.isInfPose(this.poseName)) return IP.ensureBattleback();
        return _poseBacks.apply(this, arguments);
    };

    IP.PORTRAIT_SCALE = 0.8;
    var _ssUpdate = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _ssUpdate.apply(this, arguments);
        var field = this._battleField, enemies = this._enemySprites;
        if (!field || !enemies || !enemies.length || !window.Karryn) return;
        var inf = IP.isInfPose(Karryn.poseName);
        if (!inf && this._wetInfTachieIndex === undefined) return;
        var tachie = field.children.filter(function (c) { return c.constructor.name === 'TachieSprite'; })[0];
        if (tachie) {
            var ti = field.children.indexOf(tachie), first = field.children.indexOf(enemies[0]);
            if (inf && ti > first) {
                if (this._wetInfTachieIndex === undefined) this._wetInfTachieIndex = ti;
                field.removeChild(tachie); field.addChildAt(tachie, first);
            } else if (!inf && this._wetInfTachieIndex !== undefined) {
                field.removeChild(tachie);
                field.addChildAt(tachie, Math.min(this._wetInfTachieIndex, field.children.length));
                this._wetInfTachieIndex = undefined;
            }
        }
        var scale = inf ? IP.PORTRAIT_SCALE : 1;
        enemies.forEach(function (sp) {
            if (sp.scale.x !== scale && (inf || sp.scale.x === IP.PORTRAIT_SCALE)) sp.scale.set(scale, scale);
            var w = sp._remEnemyNameWindow;
            if (w && w.scale.x !== scale && (inf || w.scale.x === IP.PORTRAIT_SCALE)) w.scale.set(scale, scale);
        });
    };

    IP.enter = function (actor, n, state) {
        if (!IP.isInfPose(actor.poseName)) actor._wetInfPrevPose = actor.poseName;
        actor._wetInf = state || actor._wetInf || IP.newState();
        actor._wetInf.pose = n;
        actor.setPose(IP.POSE[n]);
        IP.refresh(actor);
    };
    IP.leave = function (actor) {
        var prev = actor._wetInfPrevPose;
        if (IP.savedBattleback) {
            if ($gameParty.inBattle() && BattleManager._spriteset) BattleManager.changeBattleback(IP.savedBattleback[0], IP.savedBattleback[1]);
            IP.savedBattleback = null;
        }
        actor._wetInf = null;
        actor._wetInfPrevPose = null;
        if (IP.isInfPose(actor.poseName)) {
            var to = prev && !IP.isInfPose(prev) ? prev : POSE_MAP;
            try {
                if (to === POSE_MAP) actor.setWardenMapPose();
                else { actor.setPose(to); actor.setSamePose(); }
                actor.emoteMasterManager();
            } catch (e) { console.error('[W.E.T] infirmary leave', e); actor.setWardenMapPose(); }
        }
        IP.refresh(actor);
    };
    IP.refresh = function (actor) {
        if (actor.setCacheChanged) actor.setCacheChanged();
        if (actor.setDirty) actor.setDirty();
    };
    var _onAfterLoad = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function () {
        _onAfterLoad.apply(this, arguments);
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        if (a && IP.isInfPose(a.poseName) && !(WET.Infirmary && WET.Infirmary.active)) IP.leave(a);
    };
})();
