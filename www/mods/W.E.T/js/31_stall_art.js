// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var FOLDER = 'img/karryn/stable_minigame/menu_/';

    var ART = {
        scale: 1,
        offsetY: 0,
        DIRTY_AT: 2,
        DIRTY2_AT: 3,
        ERECT_AT: 2
    };
    WET.STALL_ART = ART;

    var FACE = {
        eyebrows: ['eyebrow1_', 'eyebrow2_', 'eyebrow3_'],
        eyes: ['normal_eye1_', 'normal_eye1_', 'normal_eye1_', 'semiclosed_eye2_'],
        mouths: ['mouth_default_', 'mouth_default2_', 'mouth_Smile_', 'mouth_open_'],
        closedEyes: 'closed_eye_',
        HIGH_BOND: 7,
        BLINK_EVERY: [150, 420],
        BLINK_FRAMES: 7
    };
    WET.STALL_FACE = FACE;

    var MOTION = {
        enabled: true,
        period: 4.2,
        breath: { pivot: [1000, 810], stretch: 0.0033 },
        breast: { kcup: [1105, 300], hcup: [1100, 290], pcup: [1095, 320], deg: 0.8, lift: 2, lag: 0.5 },
        butt: { pivot: [1135, 440], stretchY: 0.006, stretchX: 0.002, lag: 0.9 },
        bounce: { time: 1.4, period: 0.6, breast: 1.6, butt: 0.012, bodySway: 4, bodySquash: 0.008 },
        creature: {
            pivot: [1440, 810],
            heatSpeed: 0.1,
            dogman: { stretch: 0.006, period: 2.4, root: [1207, 712] },
            pigman: { stretch: 0.005, period: 3.2, root: [1130, 748] },
            horseman: { stretch: 0.004, period: 4, root: [1118, 665] },
            throb: { grow: 0.02, period: 2.6, deg: 0.5 }
        }
    };
    WET.STALL_MOTION = MOTION;

    var SPANK = ART.SPANK = {
        area: { cx: 940, cy: 575, rx: 215, ry: 135 },
        redHold: 2, redFade: 8, handAfter: 5, handHold: 10, handFade: 50,
        faceTime: 1.1, reactTime: 2.4, fx: 0.6, bounce: 2.2, cooldown: 0.18,
        eyes: 'semiclosed_eye_Spank', surpriseMouth: 'mouth_open_',
        mouths: ['mouth_disgust_', 'mouth_open_', 'mouth_default2_', 'mouth_sexy_'],
        se: ['+A4_Spank_a', '+A4_Spank_b']
    };
    WET.StallSpank = WET.StallSpank || { count: 0, redAt: -999, handAt: -999, fxAt: -999, faceUntil: 0, reactUntil: 0, mouth: null, last: -999 };

    var SPECIES = ['dogman', 'pigman', 'horseman'];
    var TAU = Math.PI * 2;
    var RAD = Math.PI / 180;

    var exactTransform = (typeof Yanfly !== 'undefined' && Yanfly.Core && Yanfly.Core.Sprite_updateTransform)
        || PIXI.Sprite.prototype.updateTransform;

    function layerSprite(bitmap) {
        var sprite = new Sprite(bitmap);
        sprite.updateTransform = exactTransform;
        return sprite;
    }

    function pick(list) { return list[Math.randomInt(list.length)]; }

    function now() { return performance.now() / 1000; }

    function lewdEnough(t) { return Karryn.slutLvl >= (CFG.SLUT_REQ[t.species] || 0); }

    WET.stallFace = function (stall, action) {
        var t = stall && stall.token;
        var face = { eyebrow: pick(FACE.eyebrows), eyes: pick(FACE.eyes), mouth: pick(FACE.mouths) };
        if (!t || t.loose) return face;
        var aroused = t.heat >= CFG.MAX_STAT - 1 || t.bond >= FACE.HIGH_BOND;
        if (t.filth >= CFG.MAX_STAT || (t.heat >= CFG.MAX_STAT && !lewdEnough(t))) {
            face.eyes = 'semiclosed_eye2_';
            face.mouth = 'mouth_disgust_';
        } else if (aroused && lewdEnough(t)) {
            face.mouth = 'mouth_sexy_';
            if (Math.random() < 0.5) face.eyes = 'semiclosed_eye2_';
        } else if (action === 'feed' || action === 'calm' || action === 'pet') {
            face.mouth = 'mouth_Smile_';
        }
        return face;
    };

    function cupId() {
        var size = ConfigManager.KarrynBoobsSize;
        if (size === 1) return 'hcup';
        if (size === 2 && typeof DLC_PCUP !== 'undefined' && DLC_PCUP) return 'pcup';
        return 'kcup';
    }

    function hairId() {
        switch (ConfigManager.KarrynHairColor) {
            case HAIR_COLOR_BLOND_ID: return 'hairy_';
            case HAIR_COLOR_BLACK_ID: return 'hairb_';
            default: return 'hairp_';
        }
    }

    function hasClothes() { return !$gameActors.actor(ACTOR_KARRYN_ID).isClothingMaxDamaged(); }

    function creatureLayers(token) {
        if (!token || token.loose) return [];
        var s = token.species;
        var dirty = token.filth >= ART.DIRTY_AT;
        var dirty2 = token.filth >= ART.DIRTY2_AT;
        var erect = token.heat >= ART.ERECT_AT;
        if (s === 'horseman') {
            return [erect && 'horseman_erect', 'horseman_base', dirty && 'horseman_dirty', dirty2 && 'horseman_dirty2'];
        }
        return [s + '_base', dirty && s + '_dirty', dirty2 && s + '_dirty2', erect && s + '_erect'];
    }

    function strayLevel(v) { return v >= 3 ? 2 : v >= 1 ? 1 : 0; }

    WET.stallBodyState = function () {
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        var strays = typeof DLC_HAIR !== 'undefined' && DLC_HAIR && ConfigManager.displayStrayPubes;
        return {
            wet: !!a.isWet,
            cum: (a._liquidCreampiePussy || 0) + (a._liquidCreampieAnal || 0) + (a._liquidBukkakeButt || 0) > 0,
            strayFace: strays ? strayLevel(a._strayFace || 0) : 0,
            strayBoobs: strays ? strayLevel(a._strayBoobs || 0) : 0,
            strayButt: strays ? strayLevel(a._strayButt || 0) : 0
        };
    };

    WET.stallArtLayers = function (stall, face) {
        face = face || WET.stallFace(stall);
        var cup = cupId();
        var dressed = hasClothes();
        var b = WET.stallBodyState();
        return ['background']
            .concat(creatureLayers(stall.token))
            .concat(['object', cup, b.strayBoobs && 'stray_boobs_' + b.strayBoobs + '_' + cup, dressed && 'outfit_' + cup + '_', 'bodybase', 'butt'])
            .concat([b.wet && 'zaa_wet_1', b.cum && 'zaa_crotch_1', b.strayButt && 'stray_butt_' + b.strayButt, 'spank', 'spank_hand_mark'])
            .concat([face.mouth, hairId(), face.eyes, face.eyebrow, b.strayFace && 'stray_face_' + b.strayFace])
            .concat(dressed ? ['outfit_back', 'outfit_butt', 'hat'] : [])
            .concat(['Spank_animation_1', 'Spank_animation_2'])
            .filter(function (name) { return name && WET.findOverride(FOLDER + name + '.png'); });
    };

    function layerRole(name) {
        if (name === 'background' || name === 'object') return 'fixed';
        if (/^Spank_animation_/.test(name)) return 'fx';
        if (SPECIES.indexOf(name.split('_')[0]) >= 0) return /_erect$/.test(name) ? 'erect' : 'creature';
        if (/^(outfit_)?[khp]cup_?$/.test(name) || /^stray_boobs_/.test(name)) return 'breast';
        if (/^(butt|outfit_butt|spank|spank_hand_mark|zaa_wet_1|zaa_crotch_1)$/.test(name) || /^stray_butt_/.test(name)) return 'butt';
        return 'body';
    }

    function moverFor(name, role) {
        switch (role) {
            case 'breast': return { pivot: MOTION.breast[name.match(/[khp]cup/)[0]] };
            case 'butt': return { pivot: MOTION.butt.pivot };
            case 'erect':
                var sp = MOTION.creature[name.split('_')[0]];
                return sp ? { pivot: sp.root } : null;
        }
        return null;
    }

    function place(sprite, px, py, sx, sy, rot, dy) {
        var c = Math.cos(rot), s = Math.sin(rot);
        sprite.scale.x = sx;
        sprite.scale.y = sy;
        sprite.rotation = rot;
        sprite.x = px - (c * sx * px - s * sy * py);
        sprite.y = py - (s * sx * px + c * sy * py) + (dy || 0);
    }

    function rise(t, period, lag) { return (1 - Math.cos(TAU * t / period - (lag || 0))) / 2; }

    function swing(t, period, lag) { return Math.sin(TAU * t / period - (lag || 0)); }

    function Sprite_WetStallArt() { this.initialize.apply(this, arguments); }
    Sprite_WetStallArt.prototype = Object.create(Sprite.prototype);
    Sprite_WetStallArt.prototype.constructor = Sprite_WetStallArt;

    Sprite_WetStallArt.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.scale.x = this.scale.y = ART.scale;
        this.y = ART.offsetY;
        this._key = '';
        this._groups = {};
        this._movers = [];
        this._layers = [];
        this._start = now();
        this._last = 0;
        this._creatureTime = 0;
        this._bounceStart = null;
    };

    Sprite_WetStallArt.prototype.layers = function () { return this._layers; };

    Sprite_WetStallArt.prototype.holder = function (role) {
        if (role === 'fixed' || role === 'fx') return this;
        var key = role === 'creature' || role === 'erect' ? 'creature' : 'karryn';
        if (!this._groups[key]) {
            this._groups[key] = layerSprite();
            this.addChild(this._groups[key]);
        }
        return this._groups[key];
    };

    Sprite_WetStallArt.prototype.refresh = function (stall, face) {
        face = face || WET.stallFace(stall);
        var token = stall && stall.token;
        this._species = token && !token.loose ? token.species : null;
        this._heat = token ? token.heat || 0 : 0;
        var layers = WET.stallArtLayers(stall, face);
        var key = layers.join('|');
        if (key === this._key) return;
        this._key = key;
        this.removeChildren();
        this._groups = {};
        this._movers = [];
        this._layers = [];
        this._eyesSprite = null;
        this._named = {};
        layers.forEach(function (name) {
            var role = layerRole(name);
            var sprite = layerSprite(ImageManager.loadBitmap(FOLDER, name, 0, true));
            this._named[name] = sprite;
            if (name === face.eyes) { this._eyesSprite = sprite; this._openEyes = sprite.bitmap; }
            if (name === face.mouth) { this._mouthSprite = sprite; this._baseMouth = sprite.bitmap; }
            this.holder(role).addChild(sprite);
            this._layers.push(sprite);
            var mover = moverFor(name, role);
            if (mover) {
                mover.sprite = sprite;
                mover.role = role;
                this._movers.push(mover);
            }
        }, this);
        this._closedEyes = WET.findOverride(FOLDER + FACE.closedEyes + '.png')
            ? ImageManager.loadBitmap(FOLDER, FACE.closedEyes, 0, true) : null;
        this._blinkTimer = FACE.BLINK_EVERY[0] + Math.randomInt(FACE.BLINK_EVERY[1] - FACE.BLINK_EVERY[0]);
        this._spankEyes = WET.findOverride(FOLDER + SPANK.eyes + '.png') ? ImageManager.loadBitmap(FOLDER, SPANK.eyes, 0, true) : null;
        this._mouths = {};
        SPANK.mouths.concat([SPANK.surpriseMouth]).forEach(function (m) {
            if (WET.findOverride(FOLDER + m + '.png')) this._mouths[m] = ImageManager.loadBitmap(FOLDER, m, 0, true);
        }, this);
        this.updateSpank();
        if (MOTION.enabled) this.updateMotion();
    };

    Sprite_WetStallArt.prototype.bounce = function (strength, body) {
        this._bounceStart = now() - this._start;
        this._bounceStrength = strength || 1;
        this._bounceBody = !!body;
    };

    Sprite_WetStallArt.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this.updateBlink();
        this.updateSpank();
        if (MOTION.enabled) this.updateMotion();
    };

    function fade(since, hold, length) {
        if (since < 0) return 0;
        if (since <= hold) return 1;
        return Math.max(0, 1 - (since - hold) / length);
    }

    Sprite_WetStallArt.prototype.updateSpank = function () {
        var st = WET.StallSpank, t = now(), n = this._named || {};
        if (n.spank) n.spank.opacity = Math.round(255 * fade(t - st.redAt, SPANK.redHold, SPANK.redFade));
        var hand = st.count >= SPANK.handAfter ? fade(t - st.handAt, SPANK.handHold, SPANK.handFade) : 0;
        if (st.count >= SPANK.handAfter && hand <= 0) st.count = 0;
        if (n.spank_hand_mark) n.spank_hand_mark.opacity = Math.round(255 * hand);
        var fx = t - st.fxAt, half = SPANK.fx / 2;
        if (n.Spank_animation_1) n.Spank_animation_1.opacity = fx >= 0 && fx < half ? 255 : 0;
        if (n.Spank_animation_2) n.Spank_animation_2.opacity = fx >= half && fx < SPANK.fx ? Math.round(255 * (1 - (fx - half) / half)) : 0;
        var surprised = t < st.faceUntil, reacting = t < st.reactUntil;
        if (this._eyesSprite) {
            if (surprised && this._spankEyes) this._eyesSprite.bitmap = this._spankEyes;
            else if (this._eyesSprite.bitmap === this._spankEyes) this._eyesSprite.bitmap = this._openEyes;
        }
        if (this._mouthSprite) {
            var want = surprised ? this._mouths[SPANK.surpriseMouth] : reacting ? this._mouths[st.mouth] : null;
            this._mouthSprite.bitmap = want || this._baseMouth;
        }
    };

    Sprite_WetStallArt.prototype.spank = function (tier) {
        var st = WET.StallSpank, t = now();
        st.count++;
        st.redAt = t;
        st.fxAt = t;
        st.faceUntil = t + SPANK.faceTime;
        st.reactUntil = t + SPANK.faceTime + SPANK.reactTime;
        st.mouth = SPANK.mouths[Math.max(0, Math.min(SPANK.mouths.length - 1, tier))];
        var marked = st.count === SPANK.handAfter;
        if (st.count >= SPANK.handAfter) st.handAt = t;
        this.bounce(SPANK.bounce, true);
        this.updateSpank();
        return { marked: marked };
    };

    Sprite_WetStallArt.prototype.updateBlink = function () {
        if (!this._eyesSprite || !this._closedEyes) return;
        if (now() < WET.StallSpank.faceUntil) return;
        if (--this._blinkTimer > 0) return;
        if (this._eyesSprite.bitmap === this._closedEyes) {
            this._eyesSprite.bitmap = this._openEyes;
            this._blinkTimer = FACE.BLINK_EVERY[0] + Math.randomInt(FACE.BLINK_EVERY[1] - FACE.BLINK_EVERY[0]);
        } else {
            this._eyesSprite.bitmap = this._closedEyes;
            this._blinkTimer = FACE.BLINK_FRAMES;
        }
    };

    Sprite_WetStallArt.prototype.updateMotion = function (at) {
        var t = at === undefined ? now() - this._start : at;
        var dt = Math.min(Math.max(t - this._last, 0), 0.1);
        this._last = t;
        var P = MOTION.period, B = MOTION.bounce, C = MOTION.creature;
        var env = 0, osc = 0, kick = 0;
        if (this._bounceStart !== null) {
            var bt = t - this._bounceStart;
            var left = 1 - bt / B.time;
            if (left > 0 && bt >= 0) {
                env = left * left * (this._bounceStrength || 1);
                osc = Math.sin(TAU * bt / B.period);
                kick = env * (1 - Math.cos(TAU * bt / B.period)) / 2;
            } else if (bt >= 0) {
                this._bounceStart = null;
            }
        }
        var sp = C[this._species];
        var ct = this._creatureTime += dt * (1 + C.heatSpeed * this._heat);
        var creature = this._groups.creature, karryn = this._groups.karryn, W = MOTION.breath;
        if (creature && sp) place(creature, C.pivot[0], C.pivot[1], 1, 1 + sp.stretch * rise(ct, sp.period), 0);
        var bodyKick = this._bounceBody ? kick : 0;
        if (karryn) {
            place(karryn, W.pivot[0], W.pivot[1], 1 + B.bodySquash * 0.5 * bodyKick, 1 + W.stretch * rise(t, P) - B.bodySquash * bodyKick, 0);
            if (this._bounceBody) karryn.x += B.bodySway * env * osc;
        }
        this._movers.forEach(function (m) {
            var p = m.pivot;
            switch (m.role) {
                case 'breast':
                    var R = MOTION.breast;
                    var inhale = rise(t, P, R.lag);
                    place(m.sprite, p[0], p[1], 1, 1, RAD * (B.breast * env * osc - R.deg * inhale), -R.lift * inhale);
                    break;
                case 'butt':
                    var U = MOTION.butt;
                    var sag = rise(t, P, U.lag);
                    place(m.sprite, p[0], p[1], 1 + U.stretchX * sag + B.butt * 0.4 * kick, 1 + U.stretchY * sag + B.butt * kick, 0);
                    break;
                case 'erect':
                    var T = C.throb;
                    var grow = 1 + T.grow * rise(ct, T.period);
                    place(m.sprite, p[0], p[1], grow, grow, RAD * T.deg * swing(ct, T.period * 2.3));
                    break;
            }
        });
    };

    WET.Sprite_StallArt = Sprite_WetStallArt;

    var Scene = WET.Scene_Stall;

    Scene.prototype.createBackground = function () {
        var stall = WET.Stable.stall(this._stallIndex || 1);
        this._face = WET.stallFace(stall);
        this._backgroundSprite = new Sprite_WetStallArt();
        this._backgroundSprite.refresh(stall, this._face);
        this.addChild(this._backgroundSprite);
    };

    function onButt(x, y) {
        var a = SPANK.area, dx = (x / ART.scale - a.cx) / a.rx, dy = ((y - ART.offsetY) / ART.scale - a.cy) / a.ry;
        return dx * dx + dy * dy <= 1;
    }

    function spankTier(actor) {
        var score = actor.getButtSpankingReactionScore ? actor.getButtSpankingReactionScore() : 0;
        var tier = score >= VAR_DEF_RS_LV3_REQ ? 3 : score >= VAR_DEF_RS_LV2_REQ ? 2 : score >= VAR_DEF_RS_LV1_REQ ? 1 : 0;
        var N = WET.Nature;
        if (N && (N.isNympho() || N.isBroken())) tier = Math.max(1, tier);
        if (N && N.isProud()) tier = Math.min(tier, 1 + Math.floor(N.crackRatio() * 2.99));
        return tier;
    }

    var _sceneUpdate = Scene.prototype.update;
    Scene.prototype.update = function () {
        _sceneUpdate.apply(this, arguments);
        if (TouchInput.isTriggered() && this._commandWindow && this._commandWindow.active &&
            this._backgroundSprite && onButt(TouchInput.x, TouchInput.y)) this.onSpank();
    };

    Scene.prototype.onSpank = function () {
        var st = WET.StallSpank, t = now();
        if (t - st.last < SPANK.cooldown) return;
        st.last = t;
        var a = $gameActors.actor(ACTOR_KARRYN_ID), N = WET.Nature;
        var tier = spankTier(a);
        AudioManager.playSe({ name: SPANK.se[Math.randomInt(SPANK.se.length)], volume: 90, pitch: 92 + Math.randomInt(16), pan: 0 });
        var hit = this._backgroundSprite.spank(tier);
        var line = N ? (hit.marked ? N.markLine() : N.spankLine(tier)) : null;
        if (N) N.crack(N.CFG.crack.stallSpank);
        if (line && this.karrynSay) this.karrynSay(line);
        else if (line && this._helpWindow) {
            this._helpWindow.setResult('"' + line.join(' ') + '"');
            this._commandWindow.updateHelp();
        }
    };

    var _onAction = Scene.prototype.onAction;
    Scene.prototype.onAction = function () {
        var symbol = this._commandWindow.currentSymbol();
        _onAction.call(this);
        var stall = WET.Stable.stall(this._stallIndex);
        this._face = WET.stallFace(stall, symbol);
        this._backgroundSprite.refresh(stall, this._face);
        this._backgroundSprite.bounce();
    };
})();
