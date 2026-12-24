// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var CFG = WET.CFG, Stable = WET.Stable, MAX = CFG.MAX_STAT;

    var Comp = WET.Companion = {
        PERSONALITIES: ['dominant', 'shy', 'jealous', 'pervert', 'serious'],
        PERSONALITY_NAME: { dominant: 'Dominant', shy: 'Shy', jealous: 'Jealous', pervert: 'Perverted', serious: 'Serious' },
        PERSONALITY_WEIGHT: {
            hot:  { dominant: 30, shy: 8, jealous: 20, pervert: 30, serious: 12 },
            calm: { dominant: 10, shy: 30, jealous: 20, pervert: 12, serious: 28 },
            none: { dominant: 20, shy: 20, jealous: 20, pervert: 20, serious: 20 }
        },
        HOLE_NAME: { hand: 'Hands', mouth: 'Mouth', pussy: 'Pussy', anal: 'Ass' },
        TIER2_TRAINING: 2,
        DAMAGE_CUT: { dogman: 0.92, pigman: 0.85, horseman: 1 },
        HIT_RATE: { dogman: [0.08, 0.12], pigman: [0.07, 0.10], horseman: [0.15, 0.30] },
        ATTACK_COLOR: 24,
        ANIM: { dogman: { normal: 229, strong: 234 }, pigman: { normal: 161, strong: 2 }, horseman: { normal: 188, strong: 22 } },
        STRONG: { angerCooldown: 4, chargeCooldown: 2, faceMs: 60000 },
        LUST_TIER: { eager: 35, needy: 70 },
        LUST_LINE_CHANCE: { calm: 0, eager: 0.35, needy: 0.6 },
        LUST_CHARGE_BONUS: { calm: 0, eager: 0.05, needy: 0.12 },
        BEHAVE: { afterAct: 0.35, idle: 0.3 },
        TONE: { neutral: 6, good: 11, bad: 10, lewd: 27, attack: 24 },
        NIGHT: {
            maxEvents: 1, maxChance: 0.35, rollChance: 0.4,
            fight: { base: 0.02, perDominant: 0.03, perJealous: 0.015, perHeat: 0.01, heatMax: 0.06, crowd: 10, crowdMult: 1.3,
                     mult: { RUTTING: 1.5, HORMONE: 1.3, APHRODISIAC: 1.3, RATIONING: 1.4, STUD: 1.2, AUCTION: 1.2, OPEN_BARN: 1.2, HORSE_RANCH: 1.2,
                             SEDATIVE: 0.6, DOCILE: 0.3, HANDS: 0.7, STABLEMEN: 0.8, STRICT: 0.8, GATES: 0.8 } },
            escapade: { base: 0.02, perWild: 0.01, gateOpen: 2,
                        mult: { LATCHES: 2, RUTTING: 1.5, HORSE_RANCH: 1.3, GATES: 0.4, HANDS: 0.8, DOCILE: 0 } },
            nami: { base: 0.05, neglect: 0.04, mult: { ESTRUS_MIST: 1.5, HANDS_ON: 0.5, STABLEMEN: 0.5, FEEDING: 0.7 } },
            quiet: { base: 0.02, add: { SEDATIVE: 0.06, DOCILE: 0.08, BEDDING: 0.03, STRICT: 0.02 }, mult: { RUTTING: 0.5, HORMONE: 0.5 } },
            musk: { base: 0, add: { MUSK: 0.05, WARDEN_SCENT: 0.04, ESTRUS_MIST: 0.05, APHRODISIAC: 0.03, HORMONE: 0.02 }, mult: { DOCILE: 0.3, SEDATIVE: 0.7 } },
            intruders: { base: 0, add: { OPEN_BARN: 0.03, AUCTION: 0.02, SHOWS: 0.02 }, mult: { HANDS: 0.5, STRICT: 0.7, GATES: 0.7 } },
            trainer: { base: 0, add: { TRAINER: 0.07 }, points: 2 },
            power: { dogman: 1, pigman: 1.5, horseman: 2.2 },
            jealousySlower: 'HANDS_ON', jealousyFaster: 'RUTTING'
        },
        STYLE: {
            dominant: { name: 'Aggressive', every: 2, charge: 0.35, chargedMult: 2.2, angerHit: 0.10, angerHp: 0.40, angryMult: 1.6, maxStrong: 3 },
            serious:  { name: 'Steady',     every: 3, charge: 0.25, chargedMult: 2.2, angerHit: 0.15, angerHp: 0.30, angryMult: 1.5, maxStrong: 2 },
            jealous:  { name: 'Protective', every: 3, charge: 0.15, chargedMult: 2.0, angerHit: 0.08, angerHp: 0.45, angryMult: 1.7, maxStrong: 3 },
            pervert:  { name: 'Distracted', every: 4, charge: 0.10, chargedMult: 2.0, angerHit: 0.20, angerHp: 0.25, angryMult: 1.4, maxStrong: 1 },
            shy:      { name: 'Timid',      every: 4, charge: 0.15, chargedMult: 2.0, angerHit: 0.25, angerHp: 0.20, angryMult: 2.0, maxStrong: 1 }
        },
        HELP_NAME: { dogman: 'Watchdog', pigman: 'Thick Hide', horseman: 'Stampede' },
        LUST: {
            start: 15, perHeat: 4, slutDiv: 30, slutMax: 10, aroused: 4, nympho: 4, proud: -2, act: 100, after: 35,
            personality: { pervert: 14, dominant: 10, jealous: 9, shy: 6, serious: 3 },
            seriousMult: 0.4
        },
        PROUD_CRACK: 0.1,
        BETRAY: { pervert: 0.9, dominant: 0.8, jealous: 0.7, shy: 0.35, serious: 0.2 },
        BARN_MAPS: [WET.MAP.BARN, WET.MAP.BARN_INSIDE],
        JEALOUS_AT: { jealous: 1, other: 3 },
        FOLLOW: { gap: 1, warp: 4, turnKeep: 0.45 },
        MARKER: { text: "{name}'s stall", sheet: 'C_Extra1', index: 6, cell: 60, labelY: -54, frameWait: 10, width: 220, fontSize: 18, y: -24, bob: 3 },
        BUBBLE_FRAMES: [2700, 7200],
        TALK: { fontSize: 16, lineHeight: 22, padding: 8, maxWidth: 240, hold: 180, above: 52 },
        BUBBLE_SHY_MULT: 1.5,
        PANEL: { right: 12, top: 70, width: 402, scale: 0.8, alpha: 191, fade: 25, slide: 40, nameFont: 22, nameX: 3, nameY: -6, nameWidth: 300,
                 gauge: { x: 2, width: 202, height: 12, hpY: -3, pleasureY: 7, back: 19, hp: [20, 6], pleasure: [0, 27] } },
        battle: null, char: null, betraying: false
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function has(obj, fn) { return obj && typeof obj[fn] === 'function'; }
    function speciesType(t) { return (WET.SPECIES_NAME[t.species] || 'creature').toLowerCase(); }
    function nameOf(t) { return (WET.creatureName && WET.creatureName(t)) || WET.SPECIES_NAME[t.species]; }

    Comp.data = function () {
        var d = Stable.data();
        if (!d.companion) d.companion = { stall: 0, cid: 0, bags: {}, notices: [], barnNotices: [] };
        var c = d.companion;
        c.bags = c.bags || {}; c.notices = c.notices || []; c.barnNotices = c.barnNotices || [];
        return c;
    };

    Comp.lines = function () {
        if (Comp._lines) return Comp._lines;
        try { Comp._lines = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'loc', 'companion_lines.json'), 'utf8')); }
        catch (e) { console.error('[W.E.T] companion lines', e); Comp._lines = {}; }
        return Comp._lines;
    };

    function pickNode(node, keys, trail) {
        if (!node) return null;
        if (Array.isArray(node)) return node.length ? { list: node, key: trail } : null;
        if (typeof node !== 'object') return null;
        var tries = keys.length ? [keys[0], 'any'] : ['any'];
        for (var i = 0; i < tries.length; i++) {
            if (tries[i] === undefined || node[tries[i]] === undefined) continue;
            var r = pickNode(node[tries[i]], keys.slice(1), trail + '.' + tries[i]);
            if (r) return r;
        }
        return null;
    }

    Comp.bondTier = function (t) {
        var b = t.bond || 0;
        return b >= 9 ? 'high' : b >= 5 ? 'mid' : 'low';
    };
    Comp.tier = function (t) { return (t.heat || 0) >= 2 ? 'heat' : Comp.bondTier(t); };

    Comp.SOUNDS = {
        dogman:   { sound: 'Woof!', growl: 'Grrrr...', whine: '*whines*', happy: '*wags its tail*' },
        pigman:   { sound: 'Oink!', growl: '*snorts angrily*', whine: '*squeals softly*', happy: '*grunts happily*' },
        horseman: { sound: 'Neigh!', growl: '*snorts and stamps*', whine: '*whinnies softly*', happy: '*nickers happily*' }
    };
    Comp.label = function (t) {
        var name = WET.creatureName && WET.creatureName(t);
        return name || 'the ' + speciesType(t);
    };
    Comp.fill = function (text, t, extra) {
        var out = String(text);
        if (t) {
            var snd = Comp.SOUNDS[t.species] || {};
            out = out.replace(/\{name\}/g, Comp.label(t)).replace(/\{type\}/g, speciesType(t));
            Object.keys(snd).forEach(function (k) { out = out.split('{' + k + '}').join(snd[k]); });
        }
        Object.keys(extra || {}).forEach(function (k) { out = out.split('{' + k + '}').join(String(extra[k])); });
        return out.charAt(0).toUpperCase() + out.slice(1);
    };

    Comp.draw = function (group, keys, t, extra) {
        var root = Comp.lines()[group];
        var found = null;
        if (t && keys.indexOf('@tier') >= 0) {
            var heatKeys = keys.map(function (k) { return k === '@tier' ? 'heat' : k; });
            if (t.heat >= 2) found = pickNode(root, heatKeys, group);
            if (!found) found = pickNode(root, keys.map(function (k) { return k === '@tier' ? Comp.bondTier(t) : k; }), group);
        } else {
            found = pickNode(root, keys, group);
        }
        if (!found) return null;
        var bags = Comp.data().bags, bag = bags[found.key];
        if (!bag || !bag.length || bag.some(function (i) { return i >= found.list.length; })) {
            bag = found.list.map(function (_, i) { return i; });
        }
        var at = Math.randomInt(bag.length), index = bag[at];
        bag.splice(at, 1);
        bags[found.key] = bag;
        return Comp.fill(found.list[index], t, extra);
    };

    Comp.personality = function (t) {
        if (!t) return null;
        if (!t.personality && t.adopted) {
            var temper = (Stable.breedOf && Stable.breedOf(t) || {}).temper || 0;
            var w = Comp.PERSONALITY_WEIGHT[temper > 0 ? 'hot' : temper < 0 ? 'calm' : 'none'];
            var total = 0, k;
            for (k in w) total += w[k];
            var r = Math.random() * total;
            for (k in w) { if ((r -= w[k]) < 0) { t.personality = k; break; } }
            t.personality = t.personality || 'serious';
        }
        return t.personality || null;
    };

    Comp.record = function (t) {
        var r = t.wetRec = t.wetRec || { calms: 0, first: null, holes: {} };
        r.holes = r.holes || {};
        return r;
    };
    Comp.favoriteHole = function (t) {
        var h = Comp.record(t).holes, best = null;
        Object.keys(h).forEach(function (k) { if (h[k] > 0 && (!best || h[k] > h[best])) best = k; });
        return best;
    };

    Comp.token = function () {
        var c = Comp.data();
        if (!c.stall) return null;
        var s = Stable.stall(c.stall), t = s && s.token;
        if (!t || t.cid !== c.cid || !t.adopted || t.loose) { c.stall = 0; c.cid = 0; return null; }
        return t;
    };
    Comp.stallIndex = function () { return Comp.token() ? Comp.data().stall : 0; };
    Comp.isFollowing = function (stallIndex) { return !!stallIndex && Comp.stallIndex() === stallIndex; };

    Comp.follow = function (stallIndex) {
        var s = Stable.stall(stallIndex), t = s && s.token;
        if (!t || !t.adopted || t.loose) return false;
        var c = Comp.data();
        if (!t.cid) t.cid = Date.now() + Math.randomInt(100000);
        c.stall = stallIndex;
        c.cid = t.cid;
        Comp.personality(t);
        s.gateOpen = false;
        Comp.char = null;
        if (WET.syncStallEvents) WET.syncStallEvents();
        return true;
    };
    Comp.dismiss = function () {
        var c = Comp.data(), back = Comp.token();
        if (back) back.wetFadeIn = true;
        c.stall = 0; c.cid = 0;
        Comp.char = null;
        if (WET.syncStallEvents) WET.syncStallEvents();
    };

    var _gainBond = Stable.gainBond;
    Stable.gainBond = function (stall) {
        var t = stall && stall.token, before = !!(t && t.adopted);
        var text = _gainBond.apply(this, arguments);
        if (t && !before && t.adopted) {
            Comp.personality(t);
            text += ' Use Take Along to bring it with you.';
        }
        return text;
    };

    function needAdoptedFree(s) {
        var t = s.token;
        if (!t.adopted) return 'Adopted creatures only (Bond ' + CFG.BOND_TO_ADOPT + ').';
        if (t.loose) return 'It is loose.';
        var cur = Comp.token();
        if (cur && cur !== t) return nameOf(cur) + ' is already following you. Send it back first.';
        return null;
    }

    var companionAction = {
        symbol: 'companion',
        help: function (s) {
            return Comp.isFollowing(Stable.data().stalls.indexOf(s))
                ? 'Send it back to its stall. It stops following you.'
                : 'Take it along. It follows you and helps in normal battles.';
        },
        check: function (s) { return s.token ? needAdoptedFree(s) : 'The stall is empty.'; },
        run: function (s) {
            var index = Stable.data().stalls.indexOf(s), t = s.token;
            Comp.personality(t);
            if (Comp.isFollowing(index)) {
                Comp.dismiss();
                var back = Comp.draw('return', [t.personality, '@tier'], t);
                return back || nameOf(t) + ' goes back into its stall.';
            }
            Comp.follow(index);
            return Comp.draw('take', [t.personality, '@tier'], t) || nameOf(t) + ' follows you now.';
        }
    };
    Object.defineProperty(companionAction, 'name', {
        enumerable: true,
        get: function () {
            var s = WET._companionMenuStall && Stable.stall(WET._companionMenuStall);
            return s && Comp.isFollowing(WET._companionMenuStall) ? 'Send Back' : 'Take Along';
        }
    });
    var recordAction = {
        symbol: 'record', name: 'Record',
        help: function () { return "This creature's record."; },
        check: function (s) { return s.token ? null : 'The stall is empty.'; },
        run: function () { return ''; }
    };
    var nameIndex = Stable.ACTIONS.map(function (a) { return a.symbol; }).indexOf('name');
    if (nameIndex < 0) nameIndex = Stable.ACTIONS.length;
    Stable.ACTIONS.splice(nameIndex, 0, companionAction, recordAction);

    var sell = Stable.action('sell');
    if (sell) {
        var _sellCheck = sell.check;
        sell.check = function (s) {
            var r = _sellCheck.apply(this, arguments);
            if (r) return r;
            return Comp.isFollowing(Stable.data().stalls.indexOf(s)) ? 'It is following you. Send it back first.' : null;
        };
    }

    var Scene = WET.Scene_Stall;
    var _create = Scene.prototype.create;
    Scene.prototype.create = function () {
        WET._companionMenuStall = this._stallIndex || 1;
        _create.apply(this, arguments);
        var scene = this, info = this._infoWindow, cmd = this._commandWindow;
        if (!info || !cmd) return;
        var _refresh = info.refresh;
        info.refresh = function () {
            WET._companionMenuStall = this._stallIndex;
            if (scene._wetRecord) Comp.drawRecord(this); else _refresh.apply(this, arguments);
        };
        var _updateHelp = cmd.updateHelp;
        cmd.updateHelp = function () {
            _updateHelp.apply(this, arguments);
            var rec = this.currentSymbol() === 'record';
            if (rec !== !!scene._wetRecord) { scene._wetRecord = rec; info.refresh(); }
        };
        var _cmdRefresh = cmd.refresh;
        cmd.refresh = function () {
            WET._companionMenuStall = this._stallIndex || scene._stallIndex;
            _cmdRefresh.apply(this, arguments);
            if (this.index() >= this.maxItems()) this.select(0);
        };
        var _makeList = cmd.makeCommandList;
        cmd.makeCommandList = function () {
            var index = this._stallIndex || scene._stallIndex;
            if (!Comp.isFollowing(index)) return _makeList.apply(this, arguments);
            this.addCommand('Send Back', 'companion', true);
            this.addCommand('Leave', 'exit', true);
        };
        cmd.refresh();
        cmd.select(0);
    };

    function withoutFollower(stall) {
        if (!stall || !stall.token || !Comp.isFollowing(Stable.data().stalls.indexOf(stall))) return stall;
        var copy = Object.create(stall);
        copy.token = null;
        return copy;
    }
    if (WET.Sprite_StallArt) {
        var _artRefresh = WET.Sprite_StallArt.prototype.refresh;
        WET.Sprite_StallArt.prototype.refresh = function (stall) {
            var args = Array.prototype.slice.call(arguments);
            args[0] = withoutFollower(stall);
            return _artRefresh.apply(this, args);
        };
    }
    if (WET.stallFace) {
        var _stallFace = WET.stallFace;
        WET.stallFace = function (stall) {
            var args = Array.prototype.slice.call(arguments);
            args[0] = withoutFollower(stall);
            return _stallFace.apply(this, args);
        };
    }
    if (Scene.prototype.showCreatureBalloon) {
        var _showBalloon = Scene.prototype.showCreatureBalloon;
        Scene.prototype.showCreatureBalloon = function () {
            if (Comp.isFollowing(this._stallIndex)) return;
            return _showBalloon.apply(this, arguments);
        };
    }

    var _stallStart = Scene.prototype.start;
    Scene.prototype.start = function () {
        _stallStart.apply(this, arguments);
        var t = Comp.isFollowing(this._stallIndex) && Comp.token();
        if (t && this._helpWindow && this._commandWindow) {
            this._helpWindow.setResult(nameOf(t) + ' is with you. Send it back to use this stall.');
            this._commandWindow.updateHelp();
        }
    };


    Comp.drawRecord = function (win) {
        win.createContents();
        var stall = Stable.stall(win._stallIndex), t = stall && stall.token;
        var w = win.contentsWidth(), lh = win.lineHeight(), top = 96, half = Math.floor(w / 2);
        if (!t) { win.drawText('Empty stall', 0, 30, w); return; }
        WET.drawCreatureBanner(win, t, w, 0, top, function () { win.refresh(); });
        win.resetTextColor();
        win.drawText(nameOf(t) + ' — Record', 0, Math.floor(top / 2) - lh + 2, w);
        var r = Comp.record(t), p = t.adopted ? Comp.personality(t) : t.personality;
        var label = function (l, v, x, y, width) {
            win.changeTextColor(win.systemColor());
            win.drawText(l, x, y, width);
            var lw = win.textWidth(l + ' ');
            win.resetTextColor();
            win.drawText(v, x + lw, y, width - lw);
        };
        label('Personality:', p ? Comp.PERSONALITY_NAME[p] : (t.adopted ? '—' : 'Unknown until adopted'), 0, top, w);
        label('Times calmed:', String(r.calms || 0), 0, top + lh, half);
        label('First time:', r.first === null || r.first === undefined ? '—' : 'Day ' + r.first, half, top + lh, half);
        var fav = Comp.favoriteHole(t);
        label('Favorite:', fav ? Comp.HOLE_NAME[fav] : '—', 0, top + lh * 2, w);
        var parts = ['hand', 'mouth', 'pussy', 'anal'].map(function (k) { return Comp.HOLE_NAME[k] + ' ' + (r.holes[k] || 0); });
        label('Used:', parts.join('  ·  '), 0, top + lh * 3, w);
        label('Jealousy:', String(Math.min(3, t.jealousy || 0)) + '/3', 0, top + lh * 4, half);
        label('Companion:', Comp.isFollowing(win._stallIndex) ? 'Following you' : (t.adopted ? 'In its stall' : '—'), half, top + lh * 4, half);
        var tier2 = (t.craft || 0) >= Comp.TIER2_TRAINING;
        label('Battle help:', t.adopted ? Comp.HELP_NAME[t.species] + (tier2 ? ' II' : ' I') + (p ? ' · ' + Comp.style(t).name : '') : '—', 0, top + lh * 5, w);
    };

    var SC = WET.BarnScene;
    if (SC) {
        var _finish = SC.finish;
        SC.finish = function (result) {
            var d = SC.data;
            if (d && result === 0) {
                d.order.forEach(function (sl) {
                    var t = sl.token;
                    if (!t) return;
                    var r = Comp.record(t);
                    r.calms = (r.calms || 0) + 1;
                    if (r.first === null || r.first === undefined) r.first = Prison.date || 0;
                    if (!sl.contact) return;
                    var hole = sl.key === 'back' ? sl.hole : sl.key;
                    if (Comp.HOLE_NAME[hole]) r.holes[hole] = (r.holes[hole] || 0) + 1;
                });
            }
            var wasBetraying = Comp.betraying;
            Comp.betraying = false;
            var out = _finish.apply(this, arguments);
            var t = Comp.token();
            if (wasBetraying && t) Comp.data().notices.push(Comp.tone(Comp.draw('rejoin', ['any'], t) || nameOf(t) + ' is back at your side.', 'neutral'));
            return out;
        };

        var _defeat = SC.defeat;
        SC.defeat = function (interpreter, stalls) {
            var t = Comp.token(), idx = Comp.stallIndex();
            Comp.betraying = false;
            if (t && Comp.BARN_MAPS.indexOf($gameMap.mapId()) >= 0 && stalls.indexOf(idx) < 0 &&
                Math.random() < (Comp.BETRAY[Comp.personality(t)] || 0.5)) {
                var picked = SC.fitRound([stalls[0], idx].concat(stalls.slice(1))).slice(0, SC.SLOTS[3].length);
                if (picked.indexOf(idx) >= 0) { stalls = picked; Comp.betraying = true; }
            }
            return _defeat.call(this, interpreter, stalls);
        };

        var _activate = SC.activate;
        SC.activate = function () {
            _activate.apply(this, arguments);
            var t = Comp.token();
            if (!Comp.betraying || !t) return;
            var line = Comp.draw('betray', [Comp.personality(t)], t);
            if (line) SC.log('\\C[27]' + line + '\\C[0]');
        };
    }

    function specialBattle() {
        var P = $gameParty;
        var guard = has(P, 'isInGuardBattle') ? P.isInGuardBattle() : P.isInGuardBattle;
        return !!(P.isInGloryBattle || P.isInTrainerBattle || P.isInStripperBattle || P.isInWaitressBattle || P.isInReceptionistBattle || guard);
    }

    Comp.inNormalBattle = function () {
        if (!$gameParty.inBattle() || !Comp.token()) return false;
        if (WET.Virtual && WET.Virtual.active) return false;
        if (SC && (SC.active || SC.pending)) return false;
        if (specialBattle()) return false;
        if (BattleManager._phase === 'battleEnd' || $gameParty.isAllDead() || $gameTroop.isAllDead()) return false;
        var a = karryn();
        if (!a || a.isDead()) return false;
        if (has(a, 'isInSexPose') && a.isInSexPose()) return false;
        if (has(a, 'isInDefeatedPose') && a.isInDefeatedPose()) return false;
        return true;
    };

    function natureKey() {
        var N = WET.Nature;
        if (!N) return 'normal';
        if (N.isProud()) return N.crackRatio && N.crackRatio() >= 0.5 ? 'proud_cracked' : 'proud';
        if (N.isNympho() || N.isBroken()) return 'nympho';
        return 'normal';
    }

    function log(text) {
        if (text && BattleManager._logWindow && BattleManager._logWindow.displayRemLine) BattleManager._logWindow.displayRemLine(text);
    }

    Comp.tier2 = function (t) { return (t.craft || 0) >= Comp.TIER2_TRAINING; };

    Comp.visibleFoes = function () {
        return $gameTroop.aliveMembers().filter(function (e) {
            return e.isAppeared() && !e._tagDontDrawImage && (!e._spriteEnemy || e._spriteEnemy.visible !== false);
        });
    };

    function hit(t, rate, strong) {
        var foes = Comp.visibleFoes();
        if (!foes.length || rate <= 0) return null;
        var e = foes[Math.randomInt(foes.length)];
        var anim = (Comp.ANIM[t.species] || {})[strong ? 'strong' : 'normal'];
        if (anim && $dataAnimations[anim]) e.startAnimation(anim, false, 0);
        if (e.result) e.result().clear();
        e.gainHp(-Math.max(1, Math.round(e.mhp * rate)));
        if (e.startDamagePopup) e.startDamagePopup();
        if (e.isDead()) e.performCollapse();
        return e;
    }

    Comp.flash = function (variant, ms) { if (Comp.battle) { Comp.battle.variant = variant; Comp.battle.variantUntil = Date.now() + (ms || 1200); } };

    function attackLog(line) { if (line) log('\\C[' + Comp.ATTACK_COLOR + ']' + line + '\\C[0]'); }

    Comp.lustTier = function () {
        var b = Comp.battle, l = b ? b.lust : 0, T = Comp.LUST_TIER;
        return l >= T.needy ? 'needy' : l >= T.eager ? 'eager' : 'calm';
    };
    function hasList(node, keys) {
        for (var i = 0; i < keys.length; i++) { node = node && node[keys[i]]; }
        return Array.isArray(node) && node.length > 0;
    }
    Comp.tone = function (text, tone) {
        return text ? '\\C[' + (Comp.TONE[tone] || Comp.TONE.neutral) + ']' + text + '\\C[0]' : text;
    };
    Comp.behave = function (chance) {
        var t = Comp.token(), b = Comp.battle;
        if (!t || !b || Math.random() >= chance) return;
        var line = Comp.draw('battle_behavior', [Comp.personality(t), Comp.lustTier()], t, {});
        if (line) log(Comp.tone(line, 'neutral'));
    };

    Comp.style = function (t) { return Comp.STYLE[Comp.personality(t)] || Comp.STYLE.serious; };
    function canStrong(b, st) { return (b.strongUsed || 0) < st.maxStrong; }

    Comp.act = function (opening) {
        var t = Comp.token(), b = Comp.battle;
        if (!t || !b || !Comp.inNormalBattle()) return;
        var p = Comp.personality(t), sp = t.species, two = Comp.tier2(t), rates = Comp.HIT_RATE[sp], S = Comp.STRONG, st = Comp.style(t);
        if (!opening) { b.lastActTurn = $gameTroop.turnCount(); if (b.chargeCooldown > 0) b.chargeCooldown--; }
        var base = two ? rates[1] : rates[0], target = null, kind = null;
        var tier = Comp.lustTier();
        var say = function (k, foe) {
            var extra = { target: foe ? foe.name() : 'the enemy' }, root = Comp.lines().battle_help;
            if (hasList(root, [sp, k, 'any', tier]) && Math.random() < Comp.LUST_LINE_CHANCE[tier]) return Comp.draw('battle_help', [sp, k, 'any', tier], t, extra);
            return Comp.draw('battle_help', [sp, k, p], t, extra);
        };
        if (!opening && (b.charging || b.angry)) {
            kind = b.charging ? 'charged' : 'angry';
            var mult = b.charging ? st.chargedMult : st.angryMult;
            if (b.charging) b.chargeCooldown = S.chargeCooldown;
            b.charging = false; b.angry = false;
            target = hit(t, base * mult, true);
            Comp.flash(kind === 'charged' ? 'charge' : 'angry', 1500);
            if (target) attackLog(say(kind, target));
            if (WET.playCreatureCry) WET.playCreatureCry(sp, 90);
            return;
        }
        if (!opening && !b.chargeCooldown && canStrong(b, st) && Math.random() < st.charge + Comp.LUST_CHARGE_BONUS[tier]) {
            b.charging = true;
            b.strongUsed = (b.strongUsed || 0) + 1;
            Comp.flash('charge', S.faceMs);
            log(Comp.tone(say('charging'), 'neutral'));
            return;
        }
        if (sp === 'dogman') {
            kind = two && !opening ? 'bite' : 'watch';
            if (kind === 'bite') target = hit(t, base, false);
        } else if (sp === 'pigman') {
            kind = two && !opening ? 'charge' : 'guard';
            if (kind === 'charge') target = hit(t, base, false);
        } else {
            if (opening && WET.AdoptBonus && WET.AdoptBonus.active('horseman')) return;
            kind = two ? 'strong' : 'weak';
            target = hit(t, base, two);
            if (!target) kind = null;
        }
        if (!kind) return;
        if (target) { Comp.flash('charge', 1200); attackLog(say(kind, target)); }
        else log(Comp.tone(say(kind), 'neutral'));
        if (!opening) Comp.behave(Comp.BEHAVE.afterAct);
        if (WET.playCreatureCry) WET.playCreatureCry(sp, 70);
    };

    Comp.enrage = function () {
        var t = Comp.token(), b = Comp.battle;
        if (!t || !b || b.angry || b.charging || !canStrong(b, Comp.style(t))) return;
        var turn = $gameTroop.turnCount();
        if (b.lastAngerTurn !== undefined && turn - b.lastAngerTurn < Comp.STRONG.angerCooldown) return;
        b.lastAngerTurn = turn;
        b.strongUsed = (b.strongUsed || 0) + 1;
        b.angry = true;
        Comp.flash('angry', Comp.STRONG.faceMs);
        log(Comp.tone(Comp.draw('battle_help', [t.species, 'enraged', Comp.personality(t)], t, {}), 'neutral'));
        if (WET.playCreatureCry) WET.playCreatureCry(t.species, 90);
    };

    Comp.lustGain = function (t) {
        var L = Comp.LUST, a = karryn(), p = Comp.personality(t);
        var n = (L.personality[p] || 6) + (t.heat || 0) * L.perHeat + Math.min(L.slutMax, Math.max(0, a.slutLvl || 0) / L.slutDiv);
        if (has(a, 'isAroused') && a.isAroused()) n += L.aroused;
        var nk = natureKey();
        if (nk === 'nympho') n += L.nympho;
        if (nk === 'proud' || nk === 'proud_cracked') n += L.proud;
        if (p === 'serious') n *= L.seriousMult;
        return Math.max(1, Math.round(n));
    };

    Comp.lewd = function (t) {
        var p = Comp.personality(t);
        var line = Comp.draw('battle_lewd', [t.species, p, '@tier'], t);
        log('\\C[27]' + (line || nameOf(t) + ' gets a little too friendly with Karryn.'));
        var nk = natureKey();
        var reply = Comp.draw('karryn_lewd', [nk], t) || (nk === 'proud_cracked' ? Comp.draw('karryn_lewd', ['proud'], t) : null);
        if (reply) log('\\C[5]Karryn:\\C[0] ' + reply);
        Comp.flash('blush');
        if (WET.playCreatureCry) WET.playCreatureCry(t.species, 60);
        var N = WET.Nature;
        if (N && N.isProud && N.isProud() && N.crack) N.crack(Comp.PROUD_CRACK);
    };

    var _startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _startBattle.apply(this, arguments);
        var t = Comp.token();
        Comp.battle = t ? { lust: Math.min(90, (t.heat || 0) * Comp.LUST.start), variant: null, variantUntil: 0, charging: false, angry: false } : null;
        if (t) { try { Comp.act(true); } catch (e) { console.error('[W.E.T] companion', e); } }
    };

    var _endTurn = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        _endTurn.apply(this, arguments);
        var t = Comp.token(), b = Comp.battle;
        if (!t || !b || !Comp.inNormalBattle()) return;
        try {
            var turn = $gameTroop.turnCount();
            var since = turn - (b.lastActTurn || 0);
            if (turn > 0 && since > 0 && (b.angry || since >= Comp.style(t).every)) Comp.act(false);
            else Comp.behave(Comp.BEHAVE.idle);
            b.lust = Math.min(Comp.LUST.act, b.lust + Comp.lustGain(t));
            if (b.lust >= Comp.LUST.act) { Comp.lewd(t); b.lust = Comp.LUST.after; }
        } catch (e) { console.error('[W.E.T] companion turn', e); }
    };

    var _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function () {
        Comp.battle = null;
        return _endBattle.apply(this, arguments);
    };

    var _executeHpDamage = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        if (value > 0 && target && target.isActor() && target.actorId() === ACTOR_KARRYN_ID && Comp.inNormalBattle()) {
            var cut = Comp.DAMAGE_CUT[Comp.token().species] || 1;
            if (cut < 1) value = Math.max(1, Math.round(value * cut));
        }
        var before = target && target.hp;
        var out = _executeHpDamage.call(this, target, value);
        if (value > 0 && target && target.isActor() && target.actorId() === ACTOR_KARRYN_ID && Comp.battle && Comp.inNormalBattle()) {
            var st = Comp.style(Comp.token()), line = target.mhp * st.angerHp;
            if (value >= target.mhp * st.angerHit || (before >= line && target.hp < line)) Comp.enrage();
        }
        return out;
    };

    function Window_WetCompanionRow() { this.initialize.apply(this, arguments); }
    Window_WetCompanionRow.prototype = Object.create(Window_Base.prototype);
    Window_WetCompanionRow.prototype.constructor = Window_WetCompanionRow;
    Window_WetCompanionRow.prototype.initialize = function (width, height) {
        var pad = this.standardPadding();
        Window_Base.prototype.initialize.call(this, -pad, -pad, width + pad * 2, height + pad * 2);
        this.opacity = 0;
    };
    Window_WetCompanionRow.prototype.gaugeHeight = function () { return Comp.PANEL.gauge.height; };
    Window_WetCompanionRow.prototype.gaugeBackColor = function () { return this.textColor(Comp.PANEL.gauge.back); };
    Window_WetCompanionRow.prototype.drawGauge = function (dx, dy, dw, rate, c1, c2) {
        if (typeof Window_VisualPleasureGauge !== 'undefined' && Window_VisualPleasureGauge.prototype.drawGauge) {
            return Window_VisualPleasureGauge.prototype.drawGauge.call(this, dx, dy, dw, rate, c1, c2);
        }
        return Window_Base.prototype.drawGauge.call(this, dx, dy, dw, rate, c1, c2);
    };
    Window_WetCompanionRow.prototype.drawRow = function (name, lustRate) {
        var P = Comp.PANEL, G = P.gauge;
        this.createContents();
        this.contents.fontSize = P.nameFont;
        this.changeTextColor(this.textColor(0));
        this.drawText(name, P.nameX, P.nameY, P.nameWidth);
        this.drawGauge(G.x, G.hpY, G.width, 1, this.textColor(G.hp[0]), this.textColor(G.hp[1]));
        this.drawGauge(G.x, G.pleasureY, G.width, Math.max(0, Math.min(1, lustRate)), this.textColor(G.pleasure[0]), this.textColor(G.pleasure[1]));
    };

    function Sprite_WetCompanionPanel() { this.initialize.apply(this, arguments); }
    Sprite_WetCompanionPanel.prototype = Object.create(Sprite.prototype);
    Sprite_WetCompanionPanel.prototype.constructor = Sprite_WetCompanionPanel;

    Sprite_WetCompanionPanel.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this._face = new Sprite();
        this.addChild(this._face);
        this._row = null;
        this._rowSize = '';
        this.y = Comp.PANEL.top;
        this.scale.set(Comp.PANEL.scale, Comp.PANEL.scale);
        this.opacity = 0;
        this._faceKey = '';
        this._hudKey = '';
        this.place(Comp.PANEL.width);
    };

    Sprite_WetCompanionPanel.prototype.place = function (width) {
        this._baseX = Graphics.boxWidth - Math.round(width * Comp.PANEL.scale) - Comp.PANEL.right;
    };

    Sprite_WetCompanionPanel.prototype.faceName = function (t) {
        var base = WET.breedArt(t.species, t.breed || 0), b = Comp.battle, v = null;
        if (b && b.variant && b.variantUntil > Date.now()) v = b.variant;
        else if (b && b.lust >= 60) v = 'blush';
        if (v && WET.findOverride('img/enemies/' + base + '_' + v + '.png')) return base + '_' + v;
        return base;
    };

    Sprite_WetCompanionPanel.prototype.refreshFace = function (t) {
        var name = this.faceName(t);
        if (name === this._faceKey) return;
        var bmp = ImageManager.loadBitmap('img/enemies/', name, 0, true), self = this;
        if (!bmp.isReady()) { bmp.addLoadListener(function () { self._faceKey = ''; }); this._faceKey = name + '#'; return; }
        this._faceKey = name;
        this._face.bitmap = bmp;
        this._face.setFrame(0, 0, bmp.width, bmp.height);
        var size = bmp.width + 'x' + bmp.height;
        if (size !== this._rowSize) {
            this._rowSize = size;
            if (this._row) this.removeChild(this._row);
            this._row = new Window_WetCompanionRow(bmp.width, bmp.height);
            this.addChild(this._row);
            this._hudKey = '';
            this.place(bmp.width);
        }
    };

    Sprite_WetCompanionPanel.prototype.refreshHud = function (t) {
        if (!this._row) return;
        var b = Comp.battle, lust = b ? Math.round(b.lust) : 0;
        var key = nameOf(t) + '|' + lust;
        if (key === this._hudKey) return;
        this._hudKey = key;
        this._row.drawRow(nameOf(t), lust / Comp.LUST.act);
    };

    Sprite_WetCompanionPanel.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var P = Comp.PANEL, show = Comp.inNormalBattle(), t = show ? Comp.token() : null;
        if (t) { this.refreshFace(t); this.refreshHud(t); }
        this.opacity = show ? Math.min(P.alpha, this.opacity + P.fade) : Math.max(0, this.opacity - P.fade);
        this.x = this._baseX + Math.round(P.slide * (1 - this.opacity / P.alpha));
        this.visible = this.opacity > 0;
    };

    WET.Sprite_CompanionPanel = Sprite_WetCompanionPanel;

    var _createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _createDisplayObjects.apply(this, arguments);
        this._wetCompanionPanel = new Sprite_WetCompanionPanel();
        this.addChild(this._wetCompanionPanel);
    };

    function Game_WetCompanion() { this.initialize.apply(this, arguments); }
    Game_WetCompanion.prototype = Object.create(Game_Character.prototype);
    Game_WetCompanion.prototype.constructor = Game_WetCompanion;

    Game_WetCompanion.prototype.initialize = function () {
        Game_Character.prototype.initialize.call(this);
        this.setThrough(true);
        this.setPriorityType(1);
    };
    Game_WetCompanion.prototype.refreshImage = function (t) {
        var sheet = WET.STALL_SPRITES && WET.STALL_SPRITES[t.species];
        if (t.look === undefined) t.look = Math.randomInt(8);
        if (sheet && (this._characterName !== sheet || this._characterIndex !== t.look)) this.setImage(sheet, t.look);
    };
    Game_WetCompanion.prototype.isMoving = function () { return !!this._wetMoving; };
    Game_WetCompanion.prototype.place = function (x, y) {
        this._realX = x; this._realY = y; this._x = x; this._y = y;
    };
    Game_WetCompanion.prototype.resetTrail = function () {
        var px = $gamePlayer._realX, py = $gamePlayer._realY, d = $gamePlayer.direction(), g = Comp.FOLLOW.gap;
        var bx = px - (d === 6 ? g : d === 4 ? -g : 0), by = py - (d === 2 ? g : d === 8 ? -g : 0);
        this._wetTrail = [[bx, by], [px, py]];
        this.place(bx, by);
        this.setDirection(d);
        this._wetMoving = false;
    };
    Game_WetCompanion.prototype.turnToward = function (dx, dy) {
        var ax = Math.abs(dx), ay = Math.abs(dy), big = Math.max(ax, ay), keep = Comp.FOLLOW.turnKeep;
        var h = ax > big * keep ? (dx > 0 ? 6 : 4) : 0, v = ay > big * keep ? (dy > 0 ? 2 : 8) : 0;
        var cur = this.direction(), pd = $gamePlayer.direction();
        if (h && v) {
            if (cur === h || cur === v) return;
            this.setDirection(pd === h || pd === v ? pd : (ax >= ay ? h : v));
            return;
        }
        this.setDirection(h || v || cur);
    };
    Game_WetCompanion.prototype.followTrail = function () {
        var px = $gamePlayer._realX, py = $gamePlayer._realY, tr = this._wetTrail;
        if (!tr || !tr.length) { this.resetTrail(); tr = this._wetTrail; }
        var last = tr[tr.length - 1];
        if (Math.abs(px - last[0]) + Math.abs(py - last[1]) > Comp.FOLLOW.warp ||
            Math.abs(px - this._realX) + Math.abs(py - this._realY) > Comp.FOLLOW.warp) {
            this.resetTrail();
            return;
        }
        if (px !== last[0] || py !== last[1]) tr.push([px, py]);
        var need = Comp.FOLLOW.gap, x = tr[0][0], y = tr[0][1], cut = 0;
        for (var i = tr.length - 1; i > 0; i--) {
            var a = tr[i], b = tr[i - 1], seg = Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
            if (seg >= need) {
                var k = seg > 0 ? need / seg : 0;
                x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k;
                cut = i - 1; need = 0;
                break;
            }
            need -= seg;
        }
        if (need > 0) { x = this._realX; y = this._realY; }
        else if (cut > 0) tr.splice(0, cut);
        var dx = x - this._realX, dy = y - this._realY, moved = Math.abs(dx) + Math.abs(dy) > 0.0005;
        if (moved) this.turnToward(dx, dy);
        this._wetMoving = moved;
        this.place(x, y);
    };
    Game_WetCompanion.prototype.update = function () {
        this.setMoveSpeed($gamePlayer.realMoveSpeed());
        this.setOpacity($gamePlayer.opacity());
        this.setBlendMode($gamePlayer.blendMode());
        this.setWalkAnime(true);
        this.setStepAnime(false);
        this.setTransparent($gamePlayer.isTransparent());
        this.followTrail();
        Game_Character.prototype.update.call(this);
    };

    Comp.ensureChar = function () {
        var t = Comp.token();
        if (!t || !$gamePlayer) { Comp.char = null; return null; }
        if (!Comp.char) {
            Comp.char = new Game_WetCompanion();
            Comp.char.resetTrail();
        }
        Comp.char.refreshImage(t);
        return Comp.char;
    };

    var _locate = Game_Player.prototype.locate;
    Game_Player.prototype.locate = function () {
        _locate.apply(this, arguments);
        if (Comp.char) Comp.char.resetTrail();
    };
    var _playerUpdate = Game_Player.prototype.update;
    Game_Player.prototype.update = function () {
        _playerUpdate.apply(this, arguments);
        if (Comp.char) {
            if (!Comp.token()) Comp.char = null;
            else Comp.char.update();
        }
    };

    function Sprite_WetCompanion() { this.initialize.apply(this, arguments); }
    Sprite_WetCompanion.prototype = Object.create(Sprite_Character.prototype);
    Sprite_WetCompanion.prototype.constructor = Sprite_WetCompanion;

    Sprite_WetCompanion.prototype.initialize = function (character) {
        Sprite_Character.prototype.initialize.call(this, character);
        this._wetName = new Sprite();
        this._wetName.anchor.set(0.5, 1);
        this._wetName.y = -50;
        this.addChild(this._wetName);
        this._wetNameKey = '';
        this._wetBubbleWait = this.nextBubbleWait();
    };

    Sprite_WetCompanion.prototype.nextBubbleWait = function () {
        var r = Comp.BUBBLE_FRAMES, t = Comp.token();
        var n = r[0] + Math.randomInt(r[1] - r[0]);
        return t && t.personality === 'shy' ? Math.round(n * Comp.BUBBLE_SHY_MULT) : n;
    };

    Sprite_WetCompanion.prototype.drawName = function (t) {
        var name = nameOf(t);
        if (name === this._wetNameKey) return;
        this._wetNameKey = name;
        var bmp = new Bitmap(200, 24);
        bmp.fontSize = 16;
        bmp.outlineWidth = 3;
        bmp.drawText(name, 0, 0, 200, 24, 'center');
        this._wetName.bitmap = bmp;
    };

    Sprite_WetCompanion.prototype.showBubble = function (text) {
        var win = Comp.talkWindow, t = Comp.token();
        if (win && t && win.parent) win.say(nameOf(t), text, this);
    };

    Sprite_WetCompanion.prototype.update = function () {
        Sprite_Character.prototype.update.call(this);
        var t = Comp.token();
        if (!t) { this.visible = false; return; }
        this.drawName(t);
        var talking = Comp.talkWindow && Comp.talkWindow.isTalking();
        if (!talking && --this._wetBubbleWait <= 0) {
            this._wetBubbleWait = this.nextBubbleWait();
            if (!$gameMessage.isBusy() && !$gameMap.isEventRunning()) {
                var line = Comp.draw('follow', [Comp.personality(t), '@tier'], t);
                if (line) this.showBubble(line);
            }
        }
    };

    function Window_WetCompanionTalk() { this.initialize.apply(this, arguments); }
    Window_WetCompanionTalk.prototype = Object.create(Window_Base.prototype);
    Window_WetCompanionTalk.prototype.constructor = Window_WetCompanionTalk;
    Window_WetCompanionTalk.prototype.standardFontSize = function () { return Comp.TALK.fontSize; };
    Window_WetCompanionTalk.prototype.lineHeight = function () { return Comp.TALK.lineHeight; };
    Window_WetCompanionTalk.prototype.standardPadding = function () { return Comp.TALK.padding; };
    Window_WetCompanionTalk.prototype.initialize = function () {
        Window_Base.prototype.initialize.call(this, 0, 0, 200, this.fittingHeight(2));
        this.openness = 0;
        this._life = 0;
        this._source = null;
    };
    Window_WetCompanionTalk.prototype.isTalking = function () { return this._life > 0 || this.isOpening() || !this.isClosed(); };
    Window_WetCompanionTalk.prototype.say = function (name, text, source) {
        var T = Comp.TALK;
        this.resetFontSettings();
        var words = String(text).split(' '), rows = [], row = '', self = this;
        words.forEach(function (w) {
            var test = row ? row + ' ' + w : w;
            if (row && self.textWidth(test) > T.maxWidth) { rows.push(row); row = w; } else row = test;
        });
        if (row) rows.push(row);
        rows = rows.slice(0, 2);
        var inner = 0;
        rows.forEach(function (r) { inner = Math.max(inner, self.textWidth(r)); });
        var w = Math.ceil(inner) + this.standardPadding() * 2 + this.textPadding() * 2;
        var h = this.fittingHeight(rows.length);
        this.move(this.x, this.y, w, h);
        this.createContents();
        rows.forEach(function (r, i) { self.drawText(r, 0, i * self.lineHeight(), self.contentsWidth(), 'center'); });
        this._source = source;
        this._life = T.hold;
        this.place();
        this.open();
    };
    Window_WetCompanionTalk.prototype.place = function () {
        var sp = this._source;
        if (!sp || !sp.worldTransform) return;
        var gx = sp.worldTransform.tx, gy = sp.worldTransform.ty;
        this.x = Math.max(0, Math.min(Graphics.boxWidth - this.width, Math.round(gx - this.width / 2)));
        this.y = Math.max(0, Math.round(gy - Comp.TALK.above - this.height));
    };
    Window_WetCompanionTalk.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        if (this._life > 0) {
            var sp = this._source;
            var hidden = !sp || !sp.visible || !Comp.token() || $gameMessage.isBusy();
            this._life = hidden ? 0 : this._life - 1;
            this.place();
            if (this._life <= 0) this.close();
        }
    };
    WET.Window_CompanionTalk = Window_WetCompanionTalk;

    var _mapCreateAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function () {
        _mapCreateAllWindows.apply(this, arguments);
        this._wetTalkWindow = Comp.talkWindow = new Window_WetCompanionTalk();
        this.addWindow(this._wetTalkWindow);
    };
    var _mapTerminate = Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate = function () {
        _mapTerminate.apply(this, arguments);
        if (Comp.talkWindow === this._wetTalkWindow) Comp.talkWindow = null;
    };

    var _createCharacters = Spriteset_Map.prototype.createCharacters;
    Spriteset_Map.prototype.createCharacters = function () {
        _createCharacters.apply(this, arguments);
        var c = Comp.ensureChar();
        if (!c) return;
        var sp = new Sprite_WetCompanion(c);
        this._characterSprites.push(sp);
        this._tilemap.addChild(sp);
    };

    function Sprite_WetStallMarker() { this.initialize.apply(this, arguments); }
    Sprite_WetStallMarker.prototype = Object.create(Sprite.prototype);
    Sprite_WetStallMarker.prototype.constructor = Sprite_WetStallMarker;
    Sprite_WetStallMarker.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        var M = Comp.MARKER;
        this._label = new Sprite();
        this._label.anchor.set(0.5, 1);
        this._label.y = M.labelY;
        this.addChild(this._label);
        this._hand = new Sprite(ImageManager.loadCharacter(M.sheet));
        this._hand.anchor.set(0.5, 1);
        this.addChild(this._hand);
        this._key = '';
        this._t = 0;
        this.updateHand();
    };
    Sprite_WetStallMarker.prototype.setLabel = function (text) {
        if (text === this._key) return;
        this._key = text;
        var M = Comp.MARKER, bmp = new Bitmap(M.width, M.fontSize + 8);
        bmp.fontSize = M.fontSize;
        bmp.outlineWidth = 4;
        bmp.drawText(text, 0, 0, M.width, M.fontSize + 8, 'center');
        this._label.bitmap = bmp;
    };
    Sprite_WetStallMarker.prototype.updateHand = function () {
        var M = Comp.MARKER, c = M.cell, frames = [0, 1, 2, 1];
        var pattern = frames[Math.floor(this._t / M.frameWait) % frames.length];
        var col = (M.index % 4) * 3 + pattern, row = Math.floor(M.index / 4) * 4;
        this._hand.setFrame(col * c, row * c, c, c);
    };
    Sprite_WetStallMarker.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this._t++;
        this.updateHand();
        this.y = Comp.MARKER.y + Math.round(Math.sin(this._t / 12) * Comp.MARKER.bob);
    };

    Spriteset_Map.prototype.updateWetStallMarker = function () {
        var idx = Comp.stallIndex(), t = idx ? Comp.token() : null, host = null;
        if (t && this._characterSprites) {
            for (var i = 0; i < this._characterSprites.length; i++) {
                var ch = this._characterSprites[i]._character, info = ch && ch.wetStallRole && ch.wetStallRole();
                if (info && info.role === 'menu' && info.stall === idx) { host = this._characterSprites[i]; break; }
            }
        }
        var m = this._wetStallMarker;
        if (!host) { if (m && m.parent) m.parent.removeChild(m); return; }
        if (!m) m = this._wetStallMarker = new Sprite_WetStallMarker();
        if (m.parent !== host) { if (m.parent) m.parent.removeChild(m); host.addChild(m); }
        m.setLabel(Comp.MARKER.text.replace('{name}', nameOf(t)));
    };
    var _spritesetMapUpdate = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function () {
        _spritesetMapUpdate.apply(this, arguments);
        try { this.updateWetStallMarker(); } catch (e) { console.error('[W.E.T] stall marker', e); }
    };

    var _syncStalls = WET.syncStallEvents;
    WET.syncStallEvents = function () {
        _syncStalls.apply(this, arguments);
        if (!$gameMap || !(SceneManager._scene instanceof Scene_Map)) return;
        $gameMap.events().forEach(function (ev) {
            var info = ev.wetStallRole && ev.wetStallRole();
            if (!info || info.role !== 'creature') return;
            var st = Stable.stall(info.stall), t = st && st.token;
            if (!t || !t.wetFadeIn || Comp.isFollowing(info.stall)) return;
            delete t.wetFadeIn;
            ev.setOpacity(0);
            ev._wetFadeIn = true;
        });
    };

    var _setupPageSettings = Game_Event.prototype.setupPageSettings;
    Game_Event.prototype.setupPageSettings = function () {
        _setupPageSettings.apply(this, arguments);
        var info = this.wetStallRole && this.wetStallRole();
        if (info && info.role === 'creature' && Comp.isFollowing(info.stall)) {
            this.setImage('', 0);
            this.setThrough(true);
        }
    };
    var _eventList = Game_Event.prototype.list;
    Game_Event.prototype.list = function () {
        var info = this.wetStallRole && this.wetStallRole();
        if (info && info.role === 'creature' && Comp.isFollowing(info.stall)) return [{ code: 0, indent: 0, parameters: [] }];
        return _eventList.apply(this, arguments);
    };
    var _updateSelfMovement = Game_Event.prototype.updateSelfMovement;
    Game_Event.prototype.updateSelfMovement = function () {
        var info = this.wetStallRole && this.wetStallRole();
        if (info && info.role === 'creature' && Comp.isFollowing(info.stall)) return;
        return _updateSelfMovement.apply(this, arguments);
    };

    function dawnLine(key, extra, t) {
        var list = (Comp.lines().dawn || {})[key];
        if (!list || !list.length) return null;
        return Comp.fill(list[Math.randomInt(list.length)], t, extra);
    }

    function edict(key) { return !!(WET.hasEdict && WET.EDICT && WET.EDICT[key] && WET.hasEdict(WET.EDICT[key])); }
    function nightChance(cfg, extra) {
        var p = (cfg.base || 0) + (extra || 0), k;
        for (k in (cfg.add || {})) if (edict(k)) p += cfg.add[k];
        for (k in (cfg.mult || {})) if (edict(k)) p *= cfg.mult[k];
        return Math.max(0, Math.min(Comp.NIGHT.maxChance, p));
    }
    function pickWeighted(list, weight) {
        var total = 0;
        list.forEach(function (e) { total += weight(e); });
        var r = Math.random() * total;
        for (var i = 0; i < list.length; i++) { if ((r -= weight(list[i])) < 0) return list[i]; }
        return list[list.length - 1];
    }
    function where(e) { return Comp.label(e.t) + ' in stall ' + e.i; }
    function push(c, text, tone) { if (text) c.barnNotices.push(Comp.tone(text, tone)); }

    var NIGHT_EVENTS = {
        fight: function (c, list) {
            var N = Comp.NIGHT.fight, obedient = edict('OBEDIENCE');
            var able = list.filter(function (e) { return !(obedient && (e.t.craft || 0) >= 3); });
            if (able.length < 2) return false;
            var extra = 0;
            able.forEach(function (e) {
                if (e.t.personality === 'dominant') extra += N.perDominant;
                if (e.t.personality === 'jealous') extra += N.perJealous;
            });
            extra += Math.min(N.heatMax, able.filter(function (e) { return (e.t.heat || 0) >= 2; }).length * N.perHeat);
            var p = nightChance(N, extra);
            if (able.length >= N.crowd) p = Math.min(Comp.NIGHT.maxChance, p * N.crowdMult);
            if (Math.random() >= p) return false;
            var a = pickWeighted(able, function (e) {
                var w = 1, pr = e.t.personality;
                if (pr === 'dominant') w *= 3; else if (pr === 'jealous') w *= 2; else if (pr === 'shy') w *= 0.3;
                if ((e.t.heat || 0) >= 2) w *= 1.5;
                if ((e.t.hunger || 0) >= 2) w *= 1.3;
                return w;
            });
            var rest = able.filter(function (e) { return e !== a; });
            rest.sort(function (x, y) { return Math.abs(x.i - a.i) - Math.abs(y.i - a.i); });
            var b = rest[Math.randomInt(Math.min(2, rest.length))];
            var power = function (e) {
                return (Comp.NIGHT.power[e.t.species] || 1) + (e.t.craft || 0) * 0.25 + (e.t.personality === 'dominant' ? 0.5 : 0) + Math.random() * 1.5;
            };
            var winner = power(a) >= power(b) ? a : b, loser = winner === a ? b : a;
            [a, b].forEach(function (e) { e.t.filth = Math.min(MAX, (e.t.filth || 0) + 1); });
            if (!edict('DOCILE')) winner.t.heat = Math.min(MAX, (winner.t.heat || 0) + 1);
            if (!loser.t.adopted) loser.t.bond = Math.max(0, (loser.t.bond || 0) - 1);
            loser.t.sated = 0;
            push(c, dawnLine(winner === a ? 'fight_won' : 'fight_lost', { a: where(a), b: where(b) }), 'bad');
            return true;
        },
        escapade: function (c, list) {
            var N = Comp.NIGHT.escapade, obedient = edict('OBEDIENCE');
            var wild = list.filter(function (e) { return (e.t.heat || 0) >= 2 && !(obedient && (e.t.craft || 0) >= 3); });
            if (!wild.length || Math.random() >= nightChance(N, N.perWild * wild.length)) return false;
            var w = pickWeighted(wild, function (e) {
                var x = e.s.gateOpen ? N.gateOpen : 1;
                if (edict('HORSE_RANCH') && e.t.species !== 'horseman') x *= 1.5;
                return x * ((e.t.heat || 0) >= MAX ? 2 : 1);
            });
            w.t.filth = MAX;
            w.t.heat = Math.max(0, (w.t.heat || 0) - 1);
            var fed = Math.random() < 0.5;
            if (fed) w.t.hunger = 0;
            push(c, dawnLine(fed ? 'escapade_fed' : 'escapade', { who: where(w) }), 'neutral');
            return true;
        },
        nami: function (c, list) {
            var N = Comp.NIGHT.nami;
            if (!(WET.Nami && WET.Nami.hired && WET.Nami.hired()) || !list.length) return false;
            var avg = list.reduce(function (n, e) { return n + (e.t.hunger || 0) + (e.t.filth || 0); }, 0) / list.length;
            if (Math.random() >= nightChance(N, avg >= 2 ? N.neglect : 0)) return false;
            var needy = list.slice().sort(function (x, y) { return (y.t.hunger + y.t.filth) - (x.t.hunger + x.t.filth); })[0];
            if (needy.t.hunger + needy.t.filth <= 0) return false;
            needy.t.hunger = 0; needy.t.filth = 0;
            var mist = edict('ESTRUS_MIST') && Math.random() < 0.5;
            if (mist) needy.t.heat = Math.min(edict('DOCILE') ? MAX - 1 : MAX, (needy.t.heat || 0) + 1);
            push(c, dawnLine(mist ? 'nami_mist' : 'nami', { who: where(needy) }), 'lewd');
            return true;
        },
        quiet: function (c, list) {
            var restless = list.filter(function (e) { return (e.t.heat || 0) >= 2; });
            if (!restless.length || Math.random() >= nightChance(Comp.NIGHT.quiet)) return false;
            restless.slice(0, 2).forEach(function (e) { e.t.heat = Math.max(0, e.t.heat - 1); });
            push(c, dawnLine('quiet', { who: where(restless[0]) }), 'good');
            return true;
        },
        musk: function (c, list) {
            var cap = edict('DOCILE') ? MAX - 1 : MAX;
            var calm = list.filter(function (e) { return (e.t.heat || 0) < cap; });
            if (!calm.length || Math.random() >= nightChance(Comp.NIGHT.musk)) return false;
            var hit = calm.sort(function () { return Math.random() - 0.5; }).slice(0, 2);
            hit.forEach(function (e) { e.t.heat = Math.min(cap, (e.t.heat || 0) + 1); e.t.sated = 0; });
            push(c, dawnLine('musk', { who: where(hit[0]) }), 'lewd');
            return true;
        },
        intruders: function (c, list) {
            var closed = list.filter(function (e) { return !e.s.gateOpen; });
            if (!closed.length || Math.random() >= nightChance(Comp.NIGHT.intruders)) return false;
            var e = closed[Math.randomInt(closed.length)];
            e.s.gateOpen = true;
            e.t.filth = Math.min(MAX, (e.t.filth || 0) + 1);
            push(c, dawnLine('intruders', { who: where(e), stall: e.i }), 'bad');
            return true;
        },
        trainer: function (c, list) {
            var green = list.filter(function (e) { return (e.t.craft || 0) < CFG.TRAINING_MAX; });
            if (!green.length || Math.random() >= nightChance(Comp.NIGHT.trainer)) return false;
            var e = green[Math.randomInt(green.length)], need = WET.DAWN && WET.DAWN.TRAINING_POINTS[e.t.craft || 0];
            e.t.craftPoints = (e.t.craftPoints || 0) + Comp.NIGHT.trainer.points;
            if (need && e.t.craftPoints >= need) { Stable.gainTraining(e.t, 1); e.t.craftPoints = 0; }
            push(c, dawnLine('trainer', { who: where(e) }), 'good');
            return true;
        }
    };

    function dawnEvents(c) {
        var d = Stable.data(), follow = Comp.stallIndex(), list = [];
        for (var i = 1; i < d.stalls.length; i++) {
            var s = d.stalls[i];
            if (s && s.open && s.token && !s.token.loose && i !== follow) list.push({ i: i, s: s, t: s.token });
        }
        if (!list.length || Math.random() >= Comp.NIGHT.rollChance) return;
        var keys = Object.keys(NIGHT_EVENTS).sort(function () { return Math.random() - 0.5; }), done = 0;
        for (var k = 0; k < keys.length && done < Comp.NIGHT.maxEvents; k++) {
            if (NIGHT_EVENTS[keys[k]](c, list)) done++;
        }
    }
    Comp.NIGHT_EVENTS = NIGHT_EVENTS;

    var _stableDawn = WET.stableDawn;
    WET.stableDawn = function () {
        var d = Stable.data(), c = Comp.data(), follow = Comp.token(), followStall = Comp.stallIndex();
        var calmed = [], adopted = [];
        for (var i = 1; i < d.stalls.length; i++) {
            var s = d.stalls[i];
            if (!s || !s.open || !s.token) continue;
            if (s.today && s.today.calmed) calmed.push(i);
            if (s.token.adopted) adopted.push(i);
        }
        if (follow) { follow.heat3Days = 0; Stable.stall(followStall).gateOpen = false; }
        var report = _stableDawn.apply(this, arguments);
        if (!report) return report;
        try {
            if (follow && !Comp.token() && !(report.lostAdoption && report.lostAdoption.indexOf(followStall) >= 0)) {
                c.notices.push(Comp.tone(dawnLine('lost', {}, follow) || nameOf(follow) + ' is no longer at your side.', 'bad'));
                Comp.char = null;
            }
            adopted.forEach(function (idx) {
                var s = Stable.stall(idx), t = s && s.token;
                if (!t || !t.adopted || t.loose) return;
                var p = Comp.personality(t);
                if (calmed.indexOf(idx) >= 0) { t.jealousy = 0; return; }
                if (!calmed.length) return;
                t.jealousy = Math.min(3, (t.jealousy || 0) + (p === 'jealous' ? 2 : 1) + (edict(Comp.NIGHT.jealousyFaster) ? 1 : 0));
                var at = (p === 'jealous' ? Comp.JEALOUS_AT.jealous : Comp.JEALOUS_AT.other) + (edict(Comp.NIGHT.jealousySlower) ? 1 : 0);
                if (t.jealousy >= at) {
                    t.heat = Math.min(MAX, (t.heat || 0) + 1);
                    t.sated = 0;
                    var line = dawnLine('jealous', { stall: idx }, t);
                    if (line) (idx === followStall ? c.notices : c.barnNotices).push(Comp.tone(line, 'bad'));
                }
            });
            dawnEvents(c);
        } catch (e) { console.error('[W.E.T] companion dawn', e); }
        return report;
    };

    var _setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function () { Comp.char = null; Comp.battle = null; return _setupNewGame.apply(this, arguments); };
    var _extract = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function () { Comp.char = null; Comp.battle = null; return _extract.apply(this, arguments); };

    var _sceneMapStart = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _sceneMapStart.apply(this, arguments);
        var d = $gameSystem && $gameSystem._wetStable;
        if (!d || !d.companion) return;
        var c = d.companion, inBarn = $gameMap.events().some(function (ev) { return ev.wetStallRole && ev.wetStallRole(); });
        var out = (c.notices || []).splice(0);
        if (inBarn) out = out.concat((c.barnNotices || []).splice(0));
        out.forEach(function (text) { if (WET.addNotice) WET.addNotice(text); else $gameMessage.add(text); });
    };
})();
