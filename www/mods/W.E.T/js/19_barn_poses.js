// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var BP = WET.BarnPose = {
        POSE: { 1: 9101, 2: 9102, 3: 9103 },
        FOLDER: { 9101: 'wet_barn1', 9102: 'wet_barn2', 9103: 'wet_barn3' },
        LAYER_BASE: 9100000,
        COCK: {
            1: { dogman: 'dogman', pigman: 'pigman', horseman: 'horseman' },
            2: { dogman: 'dogman', pigman: 'pigman', horseman: 'horseman' },
            3: { dogman: 'dogman', pigman: 'pig', horseman: 'horse' }
        },
        HAND: { dogman: 'dogcock', pigman: 'pigcock', horseman: 'horsecock' },
        OUTFITS: {
            1: ['cowgirl', 'no_bottom', 'boots_hat', 'naked'],
            2: ['cowgirl', 'no_bottom', 'boots_hat', 'naked'],
            3: ['cowgirl', 'defeat', 'naked']
        },
        OUTFIT_NAME: { cowgirl: 'Cowgirl Outfit', no_bottom: 'Cowgirl, No Shorts', boots_hat: 'Boots & Hat Only',
                       naked: 'Completely Naked', defeat: 'Torn Uniform' }
    };

    BP.manifest = {};
    BP.loadManifest = function (n) {
        if (BP.manifest[n]) return BP.manifest[n];
        var file = path.join(WET.MOD_DIR, 'img', 'karryn', 'wet_barn' + n, '_layers.json');
        var m = { layers: [], byLayer: {} };
        try { m = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('[W.E.T] barn pose ' + n, e); }
        m.byLayer = {};
        (m.layers || []).forEach(function (l) {
            l.type = BP.LAYER_BASE + n * 1000 + l.z;
            (m.byLayer[l.layer] = m.byLayer[l.layer] || []).push(l);
        });
        BP.manifest[n] = m;
        return m;
    };
    BP.poseNumber = function (pose) {
        for (var n in BP.POSE) if (BP.POSE[n] === pose) return Number(n);
        return 0;
    };
    BP.has = function (n, layer) { return !!BP.loadManifest(n).byLayer[layer]; };

    BP.hair = function (actor) {
        var c = actor.getHairColorName ? actor.getHairColorName() : 'purple';
        return c === 'black' ? 'b' : c === 'blond' ? 'y' : 'p';
    };
    BP.pubicColor = function (actor) {
        var c = actor.getPubicColorName ? actor.getPubicColorName() : 'purple';
        return c === 'black' ? 'b' : c === 'blond' ? 'y' : 'p';
    };
    BP.pubicStyle = function () {
        switch (ConfigManager.KarrynPubicStyle) {
            case PUBIC_STYLE_TRIMMED_ID: return 'trimmed';
            case PUBIC_STYLE_BUSHY_ID: return 'bushy';
            default: return 'normal';
        }
    };
    BP.cup = function (actor) {
        if (actor.boobsSizeIsPCup && actor.boobsSizeIsPCup()) return 'pcup';
        if (actor.boobsSizeIsHCup && actor.boobsSizeIsHCup()) return 'hcup';
        return 'kcup';
    };

    function strayLevel(v) { return v >= 3 ? 2 : v >= 1 ? 1 : 0; }
    BP.strays = function (a) {
        var on = typeof DLC_HAIR !== 'undefined' && DLC_HAIR && ConfigManager.displayStrayPubes;
        if (!on) return { face: 0, boobs: 0, crotch: 0, butt: 0 };
        return { face: strayLevel(a._strayFace || 0), boobs: strayLevel(a._strayBoobs || 0),
                 crotch: strayLevel(a._strayGroin || 0), butt: strayLevel(a._strayButt || 0) };
    };
    function strayLayer(n, base, lvl, tail) {
        for (var i = lvl; i >= 1; i--) {
            var name = base + i + (tail || '');
            if (BP.has(n, name)) return name;
        }
        return null;
    }
    function addStrays(L, n, a, opt) {
        var st = BP.strays(a), cup = BP.cup(a);
        if (st.boobs) L.push(strayLayer(n, 'stray_boobs_', st.boobs, '_' + cup));
        if (st.crotch && !opt.noCrotch) L.push(strayLayer(n, 'stray_crotch_', st.crotch));
        if (st.butt) L.push(strayLayer(n, 'stray_butt_', st.butt));
        if (st.face) L.push(opt.bj ? strayLayer(n, 'stray_face_', st.face, '_blowjob') : strayLayer(n, 'stray_face_', st.face));
    }

    BP.newState = function (pose, outfit) {
        return { pose: pose, outfit: outfit || BP.OUTFITS[pose][0], slots: {}, left: 'relax', right: 'relax',
                 face: {}, sweat: 0, wet: 0, cum: {}, smoke: false, defeat: false, fucked: 0 };
    };

    var RULES = {};

    RULES[1] = function (s, a) {
        var L = ['background', 'bodybase'], cup = BP.cup(a), slot = s.slots.hand;
        var top = s.outfit === 'cowgirl' || s.outfit === 'no_bottom';
        var bottom = s.outfit === 'cowgirl';
        var boots = s.outfit !== 'naked';
        if (boots) L.push('outfit_boots', 'outfit_hat');
        if (bottom) L.push('outfit_bottom');
        else L.push('pubic_' + BP.pubicColor(a) + '_' + BP.pubicStyle());
        if (top) L.push('outfit_top_' + cup);
        L.push(cup, 'hair' + BP.hair(a));
        if (s.wet) L.push(bottom ? 'zaa_wet_clothes' : 'zaa_wet_no_bottom');
        if (slot) {
            var sp = BP.COCK[1][slot.species], hand = BP.HAND[slot.species];
            L.push(sp + '_cock');
            if (slot.phase === 'near' || slot.phase === 'cum') L.push(sp + '_cock_veins');
            if (slot.phase === 'cum') L.push(sp + '_cock_eyaculation');
            if (s.left === 'balls') L.push('left_arm_tease_' + hand);
            else if (s.left === 'grab') { L.push('left_arm_grab_' + hand); if (s.stroking) L.push('left_arm_grab_' + hand + '_effect'); }
            else L.push('left_arm_relax');
        } else L.push('left_arm_relax');
        L.push('right_arm_' + (s.right || 'relax'));
        if (s.sweat > 0) L.push('sweat_normal_' + Math.min(3, s.sweat));
        if (s.cum.body) L.push('zaa_cum_body');
        if (s.smoke) L.push('smoke_postsex');
        addStrays(L, 1, a, { noCrotch: bottom });
        face(L, s, '');
        return L;
    };

    RULES[2] = function (s, a) {
        var L = [], cup = BP.cup(a), back = s.slots.back, mouth = s.slots.mouth;
        var horse = back && back.species === 'horseman';
        var bj = !!mouth;
        var hz = horse ? '_horseman' : '';
        L.push(horse ? 'background_horseman' : 'background');
        L.push('bodybase' + (bj ? '_blowjob' : '') + hz);
        L.push(cup, 'hair' + BP.hair(a) + (bj ? '_blowjob' : ''));
        var penetrated = back && back.phase !== 'tease';
        var boots = s.outfit !== 'naked', top = s.outfit === 'cowgirl' || s.outfit === 'no_bottom';
        if (s.outfit === 'cowgirl' && !penetrated && !s.fucked) L.push('outfit_bottom' + hz);
        if (boots) { L.push('outfit_boots' + hz); L.push(bj ? 'hat_blowjob' : 'hat'); }
        if (top) L.push('outfit_' + cup);
        if (back) {
            var sp = BP.COCK[2][back.species], hole = back.hole || 'pussy';
            var deep = back.phase === 'deep';
            if (!penetrated) L.push(sp + '_cock');
            else if (hole === 'pussy') {
                if (deep && back.species === 'horseman') L.push('pussy_horseman_cock_full_inside', 'vaginal_horseman_cock_full_inside');
                else L.push('pussy_' + sp + '_cock_' + (deep ? 'full_inside' : 'inside'));
                if (back.creampie && !deep) L.push('zaa_' + sp + '_pussy_inside');
            } else {
                if (back.species === 'horseman') L.push(deep ? 'anal_horseman_cock_full_inside' : 'anal_horseman_cock_inside');
                else if (back.species === 'pigman') L.push(deep ? 'anal_pigman_cock_inside_full_inside' : 'anal_pigman_cock_inside');
                else L.push('anal_dogman_cock_' + (deep ? 'full_inside' : 'inside'));
                if (back.creampie && !deep) L.push(back.species === 'horseman' ? 'zaa_anal_horseman_inside' : 'zaa_' + sp + '_anal_inside');
            }
        }
        if (mouth) {
            var ms = BP.COCK[2][mouth.species], mh = BP.HAND[mouth.species];
            var suck = mouth.phase !== 'tease';
            L.push(ms + '_cock_blowjob' + (suck ? '_suck' : ''));
            if (suck) {
                L.push('zaa_chin_mouth_' + mh + '_suck');
                var fera = mouth.species === 'pigman' || (s.lust || 0) >= 2 ? 'mouth_fera_2_' + mh : 'mouth_fera_' + mh;
                L.push(fera);
            }
        }
        if (s.cum.face) L.push('zaa_face_1');
        if (s.wet) L.push('zaa_wetpussy' + Math.min(2, s.wet) + hz);
        if (s.sweat > 0) {
            if (bj && horse) L.push('sweat_2_blowjob_horseman');
            else if (horse) L.push('sweat_1_horseman');
            else L.push('sweat_' + Math.min(2, s.sweat) + (bj ? '_blowjob' : ''));
        }
        if (s.cum.butt) L.push('zaa_butt' + hz);
        if (s.cum.back) L.push('zaa_back');
        if (s.cum.final) L.push('zaa_cum_final' + hz);
        if (s.smoke) L.push('smoke_postsex');
        if (s.blush) L.push(bj ? 'blush_1_blowjob' : 'blush_1');
        addStrays(L, 2, a, { bj: bj });
        face(L, s, bj ? '_blowjob' : '');
        return L;
    };

    RULES[3] = function (s, a) {
        var L = ['background', 'bodybase'], cup = BP.cup(a);
        var P = s.slots.pussy, A = s.slots.anal, O = s.slots.out;
        L.push(cup, 'hair' + BP.hair(a));
        L.push(s.defeat ? 'hands_defeat' : 'hands_default');
        if (s.outfit === 'cowgirl') L.push('cowgirl_outfit');
        if (s.outfit === 'defeat') L.push('karry_outfit_defeat');
        function cockLayers(slot, hole) {
            var sp = BP.COCK[3][slot.species];
            if (slot.phase === 'tease') return;
            var deep = slot.phase === 'deep';
            if (slot.species === 'horseman' && hole === 'anal') L.push(deep ? 'horse_cock_inside_deep_anal' : 'horse_cock_inside_anal');
            else L.push(sp + '_cock_inside_' + (deep ? 'deep_' : '') + hole);
            if (slot.creampie && !deep) L.push(sp + '_cock_inside_' + hole + '_cum');
        }
        var pussyIn = P && P.phase !== 'tease', analIn = A && A.phase !== 'tease';
        if (P) { if (pussyIn) cockLayers(P, 'pussy'); else L.push(BP.COCK[3][P.species] + '_cock'); }
        if (A) { if (analIn) cockLayers(A, 'anal'); else L.push(BP.COCK[3][A.species] + '_cock'); }
        if (O) L.push(BP.COCK[3][O.species] + '_cock');
        var pussyOpen = pussyIn && P.species !== 'pigman';
        if (pussyOpen) L.push('pussy_open');
        if (analIn && A.species !== 'pigman') L.push('anus_open');
        var style = BP.pubicStyle(), pc = BP.pubicColor(a);
        if (style === 'bushy') L.push('pubichair_' + pc + '_bushy' + (pussyIn || pussyOpen ? '_open_pussy' : ''));
        else L.push('pubichair_' + pc + '_normal');
        if (s.wet) L.push(pussyIn ? 'zaa_wet_1_open' : 'zaa_wet_1');
        if (s.sweat > 0) L.push('sweat_' + Math.min(2, s.sweat));
        if (s.cum.crotch) L.push('zaa_crotch_1');
        if (s.cum.anaru) L.push('zaa_anaru_1');
        if (s.cum.butt) L.push('zaa_butt_1');
        if (s.cum.legs) L.push('zaa_right_leg', 'zaa_left_leg');
        if (s.fucked >= 3) L.push('zaa_boobs', 'cum_background');
        if (s.blush) L.push('blush');
        if (s.smoke) L.push('smoke_post_sex');
        addStrays(L, 3, a, {});
        face(L, s, '');
        return L;
    };

    function face(L, s, suffix) {
        var f = s.face || {};
        if (f.brows) L.push(f.brows + suffix);
        if (f.eyes) L.push(f.eyes + suffix);
        if (s.licking && s.pose === 1) L.push('mouth_licking_lips');
        else if (f.mouth) L.push(f.mouth + suffix);
    }

    BP.FACES = {
        1: {
            0: { brows: ['eyebrow_default', 'eyebrows_normal_koma'], eyes: ['eyes_default', 'eyes_looking_cock'], mouth: ['mouth_kiss', 'mouth_open'] },
            1: { brows: ['eyebrows_normal_koma', 'eyebrow_default2'], eyes: ['eyes_looking_cock', 'eyes_concentrated', 'eyes_default'], mouth: ['mouth_open', 'mouth_kiss'] },
            2: { brows: ['eyebrows_normal_koma', 'eyebrows_normal_nico'], eyes: ['eyes_looking_cock', 'eyes_concentrated2', 'eye_oneclosed'], mouth: ['mouth_licking_lips', 'mouth_smile', 'mouth_open'] },
            3: { brows: ['eyebrows_normal_nico'], eyes: ['eyes_looking_cock_h', 'eyes_default_h', 'eyes_concentrated_h', 'eye_oneclosed_h'], mouth: ['mouth_licking_lips', 'mouth_smile', 'mouth_joke'] },
            surprise: { brows: ['eyebrow_surprise'], eyes: ['eyes_surprise'], eyesH: ['eyes_surprise_h'], mouth: ['mouth_open_surprise'] },
            orgasm: { brows: ['eyebrows_normal_koma'], eyes: ['eye_closed', 'eyes_concentrated_h'], mouth: ['mouth_ahegao'] }
        },
        2: {
            0: { brows: ['eyebrows_default', 'eyebrows_normal_koma1'], eyes: ['eye_default', 'eye_concentrated'], mouth: ['mouth_serious', 'mouth_open'] },
            1: { brows: ['eyebrows_normal_koma1', 'eyebrows_default'], eyes: ['eye_concentrated', 'eye_default'], mouth: ['mouth_open'] },
            2: { brows: ['eyebrows_normal_koma1', 'eyebrows_normal_nico1'], eyes: ['eye_happy', 'eye_concentrated_h'], mouth: ['mouth_open', 'mouth_licking_lips', 'mouth_smile'] },
            3: { brows: ['eyebrows_normal_nico2', 'eyebrows_normal_maso1'], eyes: ['eye_happy_h', 'eye_default_h'], mouth: ['mouth_licking_lips', 'mouth_smile', 'mouth_ahegao2'] },
            surprise: { brows: ['eyebrows_surprise'], eyes: ['eye_default'], eyesH: ['eye_default_h'], mouth: ['mouth_open'] },
            orgasm: { brows: ['eyebrows_normal_maso1'], eyes: ['eye_ahegao'], eyesH: ['eye_ahegao_h'], mouth: ['mouth_ahegao'] },
            bj: {
                0: { brows: ['eyebrows_default'], eyes: ['eye_default', 'eye_closed'], mouth: ['mouth_open'] },
                1: { brows: ['eyebrows_normal_koma1', 'eyebrows_default'], eyes: ['eye_concentrated', 'eye_closed'], mouth: ['mouth_open'] },
                2: { brows: ['eyebrows_normal_koma1', 'eyebrows_normal_nico1'], eyes: ['eye_concentrated_h', 'eye_default'], mouth: ['mouth_licking_lips', 'mouth_open'] },
                3: { brows: ['eyebrows_normal_nico2', 'eyebrows_normal_maso1'], eyes: ['eye_default_h', 'eye_concentrated_h'], mouth: ['mouth_licking_lips'] },
                orgasm: { brows: ['eyebrows_normal_maso1'], eyes: ['eye_ahegao'], eyesH: ['eye_ahegao_h'], mouth: ['mouth_ahegao'] }
            }
        },
        3: {
            0: { brows: ['eyebrows_default', 'eyebrows_koma1'], eyes: ['eyes_default', 'eyes_concentrated'], mouth: ['mouth_huh_small', 'mouth_open'] },
            1: { brows: ['eyebrows_koma1', 'eyebrows_kiri2'], eyes: ['eyes_concentrated', 'eyes_default'], mouth: ['mouth_open', 'mouth_huh_small'] },
            2: { brows: ['eyebrows_koma2', 'eyebrows_nico1'], eyes: ['eyes_concentrated', 'eyes_one_open_closed', 'eyes_default_h'], mouth: ['mouth_open_big', 'mouth_sexy_smile', 'mouth_smile_open'] },
            3: { brows: ['eyebrows_nico2', 'eyebrows_nico1'], eyes: ['eyes_default_h', 'eyes_concentrated_h', 'eyes_one_open_closed_h'], mouth: ['mouth_sexy_smile_open', 'mouth_licking_lips', 'mouth_kiss'] },
            surprise: { brows: ['eyebrows_kiri1'], eyes: ['eyes_surprise'], eyesH: ['eyes_surprise_h'], mouth: ['mouth_huh_big'] },
            orgasm: { brows: ['eyebrows_koma2'], eyes: ['eyes_orgams'], eyesH: ['eyes_orgams_h'], mouth: ['mouth_ahegao', 'mouth_ahegao2'] }
        }
    };

    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }

    BP.setFace = function (s, level, situation) {
        var t = BP.FACES[s.pose];
        var bj = s.pose === 2 && s.slots.mouth;
        if (bj) t = t.bj;
        var row = (situation && t[situation]) || t[level] || t[0];
        var heart = level >= 3 || (level >= 2 && (situation === 'orgasm' || s.horny));
        s.face = {
            brows: pick(row.brows),
            eyes: pick(heart && row.eyesH ? row.eyesH : row.eyes),
            mouth: pick(row.mouth)
        };
        if (bj && s.slots.mouth.phase !== 'tease' && situation !== 'orgasm') s.face.mouth = null;
        s.blush = level >= 1;
        return s.face;
    };

    BP.loadout = function (actor) {
        var s = actor._wetBarn, n = s && s.pose;
        if (!n || !RULES[n]) return [];
        var m = BP.loadManifest(n);
        var want = {};
        RULES[n](s, actor).forEach(function (name) { if (name && m.byLayer[name]) want[name] = true; });
        if ($gameParty.inBattle() && BattleManager._spriteset) {
            var bb = want.background_horseman ? 'wet_barn' + n + '_horseman' : 'wet_barn' + n;
            delete want.background; delete want.background_horseman;
            if (BattleManager.battleback1Name() !== bb) {
                if (!BP.savedBattleback) BP.savedBattleback = [BattleManager.battleback1Name(), BattleManager.battleback2Name()];
                BattleManager.changeBattleback(bb, 'wet_blank');
            }
        }
        var pieces = m.layers.filter(function (l) {
            if (l.cond) return l.cond.every(function (c) { return want[c]; });
            return want[l.layer];
        });
        pieces.sort(function (x, y) { return y.z - x.z; });
        return pieces.map(function (l) { return l.type; });
    };
    BP.fileOf = function (type) {
        var n = Math.floor((type - BP.LAYER_BASE) / 1000), z = (type - BP.LAYER_BASE) % 1000;
        var l = BP.loadManifest(n).layers[z];
        return l ? l.file : false;
    };
    BP.isOurType = function (type) {
        return typeof type === 'number' && type >= BP.LAYER_BASE + 1000 && type < BP.LAYER_BASE + 4000;
    };

    BP.isBarnPose = function (pose) { return !!BP.FOLDER[pose]; };

    Object.keys(BP.POSE).forEach(function (n) {
        var row = POSE_MAP_DEFAULT_POSE_ARRAY.slice();
        row[POSE_MAP_TIER_ID] = POSE_MAP_TIER_THREE_ID;
        POSESMAP.set(BP.POSE[n], row);
    });

    var _setPoseFolderName = Game_Actor.prototype.setPoseFolderName;
    Game_Actor.prototype.setPoseFolderName = function (name) {
        if (BP.FOLDER[name]) { this._poseFolderName = BP.FOLDER[name]; return; }
        return _setPoseFolderName.apply(this, arguments);
    };

    var _isCustom = Game_Actor.prototype.modding_isCustomTachieLayerPose;
    Game_Actor.prototype.modding_isCustomTachieLayerPose = function (pose) {
        return BP.isBarnPose(pose) || _isCustom.apply(this, arguments);
    };
    var _getLoadout = Game_Actor.prototype.modding_getLayerLoadout;
    Game_Actor.prototype.modding_getLayerLoadout = function (pose) {
        if (BP.isBarnPose(pose)) return BP.loadout(this);
        return _getLoadout.apply(this, arguments);
    };
    var _layerType = Game_Actor.prototype.modding_layerType;
    Game_Actor.prototype.modding_layerType = function (layerType) {
        return BP.isOurType(layerType) || _layerType.apply(this, arguments);
    };
    var _tachieFile = Game_Actor.prototype.modding_tachieFile;
    Game_Actor.prototype.modding_tachieFile = function (layerType) {
        if (BP.isOurType(layerType)) return BP.fileOf(layerType);
        return _tachieFile.apply(this, arguments);
    };

    BP.WHEEL = { 1: { x: 585, y: -340 }, 3: { x: 575, y: -315 } };
    var _wheel = Window_ActorCommand.prototype.getWheelPositionOffset;
    Window_ActorCommand.prototype.getWheelPositionOffset = function (poseName) {
        var o = _wheel.apply(this, arguments), n = BP.poseNumber(poseName), d = n && BP.WHEEL[n];
        return d ? { x: (o ? o.x : 0) + d.x, y: (o ? o.y : 0) + d.y } : o;
    };

    BP.PORTRAIT_SCALE = 0.75;
    BP.PORTRAIT_OPACITY = 166;
    var _ssUpdate = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _ssUpdate.apply(this, arguments);
        var field = this._battleField, enemies = this._enemySprites;
        if (!field || !enemies || !enemies.length) return;
        var barn = BP.isBarnPose(Karryn.poseName), scale = barn ? BP.PORTRAIT_SCALE : 1;
        var tachie = field.children.filter(function (c) { return c.constructor.name === 'TachieSprite'; })[0];
        if (tachie) {
            var ti = field.children.indexOf(tachie), first = field.children.indexOf(enemies[0]);
            if (barn && ti > first) {
                if (this._wetTachieIndex === undefined) this._wetTachieIndex = ti;
                field.removeChild(tachie); field.addChildAt(tachie, first);
            } else if (!barn && this._wetTachieIndex !== undefined) {
                field.removeChild(tachie);
                field.addChildAt(tachie, Math.min(this._wetTachieIndex, field.children.length));
                this._wetTachieIndex = undefined;
            }
        }
        enemies.forEach(function (s) {
            if (s.scale.x !== scale) s.scale.set(scale, scale);
            var shown = s._battler && s._battler.isAppeared();
            if (barn && shown && !s._effectType) s.opacity = BP.PORTRAIT_OPACITY;
            else if (!barn && shown && !s._effectType && s.opacity === BP.PORTRAIT_OPACITY) s.opacity = 255;
            var w = s._remEnemyNameWindow;
            if (w && w.scale.x !== scale) w.scale.set(scale, scale);
            if (w && barn) w.visible = !!shown;
        });
    };

    var _preload = Game_Actor.prototype.preloadTachie;
    Game_Actor.prototype.preloadTachie = function () {
        if (!BP.isBarnPose(this.poseName)) return _preload.apply(this, arguments);
        var self = this;
        BP.loadout(this).forEach(function (type) { self.doPreloadTachie(BP.fileOf(type)); });
    };

    var _emote = Game_Actor.prototype.emoteMasterManager;
    Game_Actor.prototype.emoteMasterManager = function () {
        if (BP.isBarnPose(this.poseName)) { if (BP.onEmote) BP.onEmote(this); return; }
        return _emote.apply(this, arguments);
    };

    BP.enter = function (actor, n, state) {
        actor._wetBarnPrevPose = actor.poseName;
        actor._wetBarn = state || BP.newState(n);
        actor._wetBarn.pose = n;
        actor.setPose(BP.POSE[n]);
        BP.refresh(actor);
    };
    BP.leave = function (actor) {
        var prev = actor._wetBarnPrevPose;
        actor._wetBarn = null;
        actor._wetBarnPrevPose = null;
        if (BP.savedBattleback) {
            if ($gameParty.inBattle() && BattleManager._spriteset) BattleManager.changeBattleback(BP.savedBattleback[0], BP.savedBattleback[1]);
            BP.savedBattleback = null;
        }
        if (BP.isBarnPose(actor.poseName)) {
            var to = prev && !BP.isBarnPose(prev) ? prev : POSE_MAP;
            try {
                if (to === POSE_MAP) actor.setWardenMapPose();
                else { actor.setPose(to); actor.setSamePose(); }
                actor.emoteMasterManager();
            } catch (e) { console.error('[W.E.T] barn leave', e); actor.setWardenMapPose(); }
        }
        BP.refresh(actor);
    };
    var _onAfterLoad = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function () {
        _onAfterLoad.apply(this, arguments);
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        if (a && BP.isBarnPose(a.poseName) && !(a._wetBarn && WET.BarnScene && WET.BarnScene.active)) BP.leave(a);
    };
    BP.refresh = function (actor) {
        if (actor.setCacheChanged) actor.setCacheChanged();
        if (actor.setDirty) actor.setDirty();
    };
})();
