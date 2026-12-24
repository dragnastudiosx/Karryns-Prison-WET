// by DragnaStudios
(function () {
    var NAMI_OFFICE_MAP = WET.MAP.NAMI_OFFICE;
    var REFUND_RATE = 0.5;
    var KNOWN_DEFAULTS = [584, 596];
    var LAYOUT = { x: 24, width: 672, fontSize: 24, lineHeight: 36, padding: 18, gap: 12, listRows: 9, detailRows: 9 };

    var RESET = WET.EdictReset = {};

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }

    var PROTECTED_NAMES = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'].reduce(function (list, n) {
        return list.concat(['EDICT_LEVEL_' + n + '_SUBJUGATED', 'EDICT_LEVEL_' + n + '_IS_NOT_RIOTING']);
    }, []);

    var keepCache = null;
    function keepIds() {
        if (keepCache) return keepCache;
        var E = WET.EDICT || {}, ids = [E.NAMI, E.STALLS_1, E.H_OATH].filter(function (id) { return id; });
        PROTECTED_NAMES.forEach(function (name) {
            try { var v = (0, eval)(name); if (typeof v === 'number') ids.push(v); } catch (e) {}
        });
        return (keepCache = ids);
    }

    function hasDefinedCost(actor, skill) {
        var costs = skill.sts && skill.sts.costs;
        if (!costs || !costs.length) return false;
        FTKR.setGameData(actor, null, skill);
        return costs.some(function (c) {
            try { return actor.evalStsFormula(c.value, 0, 0) > 0; } catch (e) { return false; }
        });
    }

    var defaultsCache = null;
    function defaultEdicts() {
        if (defaultsCache) return defaultsCache;
        var ids = KNOWN_DEFAULTS.slice();
        String(Game_Actor.prototype.setupStartingEdicts || '').replace(/learnSkill\((\w+)\)/g, function (m, name) {
            try { var v = (0, eval)(name); if (typeof v === 'number' && ids.indexOf(v) < 0) ids.push(v); } catch (e) {}
        });
        return (defaultsCache = ids);
    }

    function removesOf(id) {
        var s = $dataSkills[id];
        return s && s.edictRemove ? s.edictRemove : [];
    }

    function stallCap(actor, set) {
        var E = WET.EDICT || {}, d = $gameSystem && $gameSystem._wetStable;
        if (d && d.debugAllStalls) return WET.CFG.STALLS;
        function has(id) { return id && actor.isLearnedSkill(id) && !set[id]; }
        if (has(E.STALLS_3)) return 15;
        if (has(E.STALLS_2)) return 10;
        if (has(E.STALLS_1)) return 5;
        return 0;
    }

    RESET.creaturePlan = function (actor, set) {
        if (!WET.Stable || !$gameSystem || !$gameSystem._wetStable) return null;
        var d = WET.Stable.data(), cap = stallCap(actor, set), leaving = [], empty = [];
        for (var i = 1; i < d.stalls.length; i++) {
            var st = d.stalls[i];
            if (!st) continue;
            if (i > cap && st.token) leaving.push(i);
            else if (i <= cap && !st.token) empty.push(i);
        }
        if (!leaving.length) return null;
        var moves = [], sells = [], gold = 0;
        leaving.forEach(function (from) {
            if (empty.length) moves.push([from, empty.shift()]);
            else {
                var price = WET.Stable.sellPrice ? WET.Stable.sellPrice(d.stalls[from].token) : 0;
                sells.push({ stall: from, price: price });
                gold += price;
            }
        });
        return { moves: moves, sells: sells, gold: gold };
    };

    RESET.itemsLost = function (ids) {
        var tag = typeof TAG_ACCESSORY_EDICT !== 'undefined' ? TAG_ACCESSORY_EDICT : null;
        return ids.filter(function (id) {
            var s = $dataSkills[id], armor = $dataArmors[id];
            return tag && s && s.hasTag && s.hasTag(tag) && armor && $gameParty.hasItem(armor, true);
        }).map(function (id) { return $dataArmors[id]; });
    };

    RESET.isResettable = function (actor, id) {
        var s = $dataSkills[id];
        if (!s || keepIds().indexOf(id) >= 0 || defaultEdicts().indexOf(id) >= 0) return false;
        if (typeof SKILLTYPE_EDICTS_ID !== 'undefined' && s.stypeId !== SKILLTYPE_EDICTS_ID) return false;
        return actor.isLearnedSkill(id) && actor.stsCount(id) > 0 && wasPaid(actor, id) && hasDefinedCost(actor, s);
    };

    function wasPaid(actor, id) {
        var gold = actor.stsUsedGold ? actor.stsUsedGold(id) : 0;
        var sp = actor.stsUsedSp ? actor.stsUsedSp(id) : 0;
        return (gold || 0) > 0 || (sp || 0) > 0;
    }

    function treeSkills(actor, treeId) {
        var out = [];
        actor.getTreeDatas(treeId).forEach(function (s) {
            if (s && s.id && out.indexOf(s.id) < 0) out.push(s.id);
        });
        return out;
    }

    RESET.trees = function (actor) {
        return actor.getTreeTypes().filter(function (id) {
            return $dataWeapons[id] && treeSkills(actor, id).some(function (sid) { return RESET.isResettable(actor, sid); });
        });
    };

    RESET.plan = function (actor, treeIds) {
        var chosen = [], extra = [], set = {};
        treeIds.forEach(function (t) {
            treeSkills(actor, t).forEach(function (id) {
                if (!set[id] && RESET.isResettable(actor, id)) { set[id] = true; chosen.push(id); }
            });
        });
        var all = actor.getTreeTypes(), grew = chosen.length > 0;
        while (grew) {
            grew = false;
            all.forEach(function (t) {
                treeSkills(actor, t).forEach(function (id) {
                    if (set[id] || !RESET.isResettable(actor, id)) return;
                    var pre = [];
                    try { pre = actor.getPreskillId(id, t) || []; } catch (e) {}
                    if (pre.some(function (p) { return set[p]; })) { set[id] = true; extra.push(id); grew = true; }
                });
            });
        }
        var ids = chosen.concat(extra);
        var gold = 0, sp = 0;
        ids.forEach(function (id) { gold += actor.stsUsedGold(id); sp += actor.stsUsedSp(id); });
        var restore = [];
        defaultEdicts().forEach(function (d) {
            if (actor.isLearnedSkill(d)) return;
            var replacedHere = ids.some(function (id) { return removesOf(id).indexOf(d) >= 0; });
            if (!replacedHere) return;
            var stillReplaced = actor.skills().some(function (s) {
                return s && !set[s.id] && removesOf(s.id).indexOf(d) >= 0;
            });
            if (!stillReplaced) restore.push(d);
        });
        return {
            ids: ids, chosen: chosen, extra: extra, restore: restore, gold: gold, sp: sp,
            creatures: RESET.creaturePlan(actor, set), items: RESET.itemsLost(ids),
            refundGold: Math.floor(gold * REFUND_RATE), refundSp: Math.floor(sp * REFUND_RATE)
        };
    };

    RESET.refresh = function (actor) {
        try { $gameParty.closeEdictsMenuCalculations(); } catch (e) { console.error('[W.E.T] edict reset calc', e); }
        actor.setPleasure(actor.pleasure);
        actor._baseParamCache = [];
        if (actor.setCacheChanged) actor.setCacheChanged();
        actor.refresh();
        if (WET.syncSwitches) WET.syncSwitches();
        if ($gameMap) $gameMap.requestRefresh();
    };

    RESET.moveCreatures = function (actor, ids) {
        var set = {};
        ids.forEach(function (id) { set[id] = true; });
        var c = RESET.creaturePlan(actor, set);
        if (!c) return null;
        var d = WET.Stable.data();
        function clear(st) { st.token = null; st.gateOpen = false; st.today = { fed: false, cleaned: false, done: false }; }
        c.moves.forEach(function (m) {
            var from = d.stalls[m[0]], to = d.stalls[m[1]];
            to.token = from.token;
            to.today = from.today || { fed: false, cleaned: false, done: false };
            to.gateOpen = false;
            clear(from);
        });
        c.sells.forEach(function (s) {
            var st = d.stalls[s.stall];
            if (WET.Stable.recordSale) WET.Stable.recordSale(st.token.species);
            $gameParty.gainGold(s.price);
            clear(st);
        });
        return c;
    };

    RESET.apply = function (actor, plan) {
        RESET.moveCreatures(actor, plan.ids);
        plan.ids.slice().reverse().forEach(function (id) {
            actor.setStsUsedGold(id, 0);
            if (actor.setStsUsedSp) actor.setStsUsedSp(id, 0);
            actor.forgetSkill(id);
            actor.resetStsSkill(id);
        });
        plan.restore.forEach(function (id) { if (!actor.isLearnedSkill(id)) actor.learnSkill(id); });
        if (plan.refundGold > 0) $gameParty.gainGold(plan.refundGold);
        if (plan.refundSp > 0) {
            if ($gameMap.mapId() === MAP_ID_KARRYN_OFFICE) actor.getAsp(plan.refundSp);
            else actor._storedEdictPoints = (actor._storedEdictPoints || 0) + plan.refundSp;
        }
        RESET.refresh(actor);
    };

    function remName(item) {
        if (!item) return '';
        var name = item.hasRemNameDefault ? item.remNameDefault : item.name;
        if (TextManager.isEnglish && item.hasRemNameEN) name = item.remNameEN;
        name = String(name).replace(/\\REM_DESC\[(\w+)\]/gi, function (m, key) {
            try { return TextManager.remMiscDescriptionText(key); } catch (e) { return key; }
        });
        return String(name).replace(/\\[A-Za-z]+\[[^\]]*\]/g, '').replace(/[└├]\s*/g, '').trim();
    }

    function compact(proto) {
        proto.standardFontSize = function () { return LAYOUT.fontSize; };
        proto.lineHeight = function () { return LAYOUT.lineHeight; };
        proto.standardPadding = function () { return LAYOUT.padding; };
    }
    function fitting(lines) { return lines * LAYOUT.lineHeight + LAYOUT.padding * 2; }
    function money(n) { return n + ' ' + TextManager.currencyUnit; }

    function Window_WetResetList() { this.initialize.apply(this, arguments); }
    Window_WetResetList.prototype = Object.create(Window_Selectable.prototype);
    Window_WetResetList.prototype.constructor = Window_WetResetList;
    compact(Window_WetResetList.prototype);

    Window_WetResetList.prototype.initialize = function (x, y, w, h) {
        Window_Selectable.prototype.initialize.call(this, x, y, w, h);
        this.reload();
    };
    Window_WetResetList.prototype.reload = function () {
        var actor = karryn();
        this._rows = [{ all: true, trees: RESET.trees(actor) }].concat(RESET.trees(actor).map(function (t) { return { tree: t, trees: [t] }; }));
        this._rows.forEach(function (r) { r.plan = RESET.plan(actor, r.trees); });
        this.createContents();
        this.refresh();
    };
    Window_WetResetList.prototype.maxItems = function () { return this._rows ? this._rows.length : 0; };
    Window_WetResetList.prototype.row = function () { return this._rows && this._rows[this.index()]; };
    Window_WetResetList.prototype.isCurrentItemEnabled = function () {
        var r = this.row();
        return !!(r && r.plan.ids.length);
    };
    Window_WetResetList.prototype.drawItem = function (i) {
        var r = this._rows[i], rect = this.itemRectForText(i);
        this.changePaintOpacity(r.plan.ids.length > 0);
        if (r.all) {
            this.changeTextColor(this.textColor(6));
            this.drawText('All Categories', rect.x, rect.y, rect.width - 150);
        } else {
            this.drawItemName($dataWeapons[r.tree], rect.x, rect.y, rect.width - 150);
        }
        this.changeTextColor(this.systemColor());
        this.drawText(r.plan.ids.length + ' edicts', rect.x, rect.y, rect.width, 'right');
        this.resetTextColor();
        this.changePaintOpacity(true);
    };
    Window_WetResetList.prototype.updateHelp = function () {
        if (this._helpWindow) this._helpWindow.setPlan(this.row());
    };

    function Window_WetResetInfo() { this.initialize.apply(this, arguments); }
    Window_WetResetInfo.prototype = Object.create(Window_Base.prototype);
    Window_WetResetInfo.prototype.constructor = Window_WetResetInfo;
    compact(Window_WetResetInfo.prototype);

    Window_WetResetInfo.prototype.initialize = function (x, y, w, h) {
        Window_Base.prototype.initialize.call(this, x, y, w, h);
        this._row = null;
        this._note = '';
    };
    Window_WetResetInfo.prototype.setPlan = function (row) { this._row = row; this._note = ''; this.refresh(); };
    Window_WetResetInfo.prototype.setNote = function (text) { this._note = text; this.refresh(); };
    Window_WetResetInfo.prototype.refresh = function () {
        this.createContents();
        var w = this.contentsWidth(), lh = this.lineHeight(), y = 0;
        if (this._note) {
            this.changeTextColor(this.textColor(24));
            this.drawText(this._note, 0, y, w);
            this.resetTextColor();
            y += lh;
        }
        var r = this._row;
        if (!r) return;
        var p = r.plan;
        if (!p.ids.length) {
            this.changeTextColor(this.systemColor());
            this.drawText('Nothing to reset here.', 0, y, w);
            this.resetTextColor();
            return;
        }
        this.changeTextColor(this.systemColor());
        this.drawText('Paid', 0, y, w);
        this.resetTextColor();
        this.drawText(money(p.gold) + ' · ' + p.sp + ' edict pts', 0, y, w, 'right');
        y += lh;
        this.changeTextColor(this.textColor(24));
        this.drawText('Refund (50%)', 0, y, w);
        this.drawText(money(p.refundGold) + ' · ' + p.refundSp + ' edict pts', 0, y, w, 'right');
        this.resetTextColor();
        y += lh;
        if (p.extra.length) {
            this.changeTextColor(this.textColor(2));
            this.drawText('+' + p.extra.length + ' from other tabs that depend on these', 0, y, w);
            y += lh;
        }
        if (p.restore.length) {
            this.changeTextColor(this.textColor(4));
            this.drawText('Restores: ' + p.restore.map(function (id) { return remName($dataSkills[id]); }).join(', '), 0, y, w);
            y += lh;
        }
        if (p.items && p.items.length) {
            this.changeTextColor(this.textColor(10));
            this.drawText('Items lost: ' + p.items.map(remName).join(', '), 0, y, w);
            y += lh;
        }
        if (p.creatures) {
            var c = p.creatures, parts = [];
            if (c.moves.length) parts.push(c.moves.length + ' moved to free stalls');
            if (c.sells.length) parts.push(c.sells.length + ' sold (' + money(c.gold) + ')');
            this.changeTextColor(this.textColor(10));
            this.drawText('Creatures in closed stalls: ' + parts.join(', '), 0, y, w);
        }
        this.resetTextColor();
    };

    function Window_WetResetDetail() { this.initialize.apply(this, arguments); }
    Window_WetResetDetail.prototype = Object.create(Window_Selectable.prototype);
    Window_WetResetDetail.prototype.constructor = Window_WetResetDetail;
    compact(Window_WetResetDetail.prototype);

    Window_WetResetDetail.prototype.initialize = function (x, y, w, h) {
        Window_Selectable.prototype.initialize.call(this, x, y, w, h);
        this._ids = [];
        this._extra = [];
    };
    Window_WetResetDetail.prototype.setPlan = function (plan) {
        this._ids = plan ? plan.ids : [];
        this._extra = plan ? plan.extra : [];
        this.createContents();
        this.refresh();
        this.select(0);
    };
    Window_WetResetDetail.prototype.maxItems = function () { return this._ids ? this._ids.length : 0; };
    Window_WetResetDetail.prototype.drawItem = function (i) {
        var id = this._ids[i], rect = this.itemRectForText(i), actor = karryn();
        this.changePaintOpacity(this._extra.indexOf(id) < 0);
        this.drawItemName($dataSkills[id], rect.x, rect.y, rect.width - 190);
        this.changeTextColor(this.systemColor());
        this.drawText(money(actor.stsUsedGold(id)) + ' · ' + actor.stsUsedSp(id) + 'p', rect.x, rect.y, rect.width, 'right');
        this.resetTextColor();
        this.changePaintOpacity(true);
    };

    function Window_WetResetConfirm() { this.initialize.apply(this, arguments); }
    Window_WetResetConfirm.prototype = Object.create(Window_Command.prototype);
    Window_WetResetConfirm.prototype.constructor = Window_WetResetConfirm;
    compact(Window_WetResetConfirm.prototype);
    Window_WetResetConfirm.prototype.initialize = function (x, y, w) {
        this._w = w;
        Window_Command.prototype.initialize.call(this, x, y);
    };
    Window_WetResetConfirm.prototype.windowWidth = function () { return this._w; };
    Window_WetResetConfirm.prototype.maxCols = function () { return 2; };
    Window_WetResetConfirm.prototype.numVisibleRows = function () { return 1; };
    Window_WetResetConfirm.prototype.makeCommandList = function () {
        this.addCommand('Reset and refund', 'ok');
        this.addCommand('Cancel', 'cancel');
    };

    function Scene_WetEdictReset() { this.initialize.apply(this, arguments); }
    Scene_WetEdictReset.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetEdictReset.prototype.constructor = Scene_WetEdictReset;

    Scene_WetEdictReset.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        var x = LAYOUT.x, w = LAYOUT.width, g = LAYOUT.gap;
        var titleH = fitting(1), listH = fitting(LAYOUT.listRows), infoH = fitting(6), confirmH = fitting(1);
        var y = Math.max(12, Math.floor((Graphics.boxHeight - titleH - listH - infoH - confirmH - g * 3) / 2));
        this._title = new Window_Base(x, y, w, titleH);
        compact(this._title);
        this._title.createContents();
        y += titleH + g;
        this._list = new Window_WetResetList(x, y, w, listH);
        this._detail = new Window_WetResetDetail(x, y, w, listH);
        this._detail.hide();
        y += listH + g;
        this._info = new Window_WetResetInfo(x, y, w, infoH);
        y += infoH + g;
        this._confirm = new Window_WetResetConfirm(x, y, w);
        this._confirm.hide();
        this._confirm.deactivate();
        this._list.setHelpWindow(this._info);
        this._list.setHandler('ok', this.onPick.bind(this));
        this._list.setHandler('cancel', this.popScene.bind(this));
        this._confirm.setHandler('ok', this.onConfirm.bind(this));
        this._confirm.setHandler('cancel', this.onBack.bind(this));
        this._detail.setHandler('cancel', this.onBack.bind(this));
        this._detail.setHandler('ok', this.onDetailOk.bind(this));
        [this._title, this._list, this._detail, this._info, this._confirm].forEach(this.addWindow, this);
        this.drawTitle();
        this._list.select(0);
        this._list.activate();
        this._list.updateHelp();
    };

    Scene_WetEdictReset.prototype.drawTitle = function () {
        var t = this._title, w = t.contentsWidth();
        t.createContents();
        t.changeTextColor(t.textColor(6));
        t.drawText('Repeal Edicts', 0, 0, w);
        t.changeTextColor(t.systemColor());
        t.drawText('Gold ' + $gameParty.gold(), 0, 0, w, 'right');
        t.resetTextColor();
    };

    Scene_WetEdictReset.prototype.onPick = function () {
        var row = this._list.row();
        this._plan = RESET.plan(karryn(), row.trees);
        row.plan = this._plan;
        this._info.setPlan(row);
        this._list.hide();
        this._detail.setPlan(this._plan);
        this._detail.show();
        this._detail.deactivate();
        this._confirm.show();
        this._confirm.select(0);
        this._confirm.activate();
    };

    Scene_WetEdictReset.prototype.onDetailOk = function () {
        this._detail.deactivate();
        this._confirm.activate();
    };

    Scene_WetEdictReset.prototype.onBack = function () {
        this._confirm.hide();
        this._confirm.deactivate();
        this._detail.hide();
        this._detail.deactivate();
        this._list.show();
        this._list.activate();
        this._list.updateHelp();
    };

    Scene_WetEdictReset.prototype.onConfirm = function () {
        var plan = this._plan, actor = karryn();
        if (!plan || !plan.ids.length) { SoundManager.playBuzzer(); return this.onBack(); }
        RESET.apply(actor, plan);
        AudioManager.playSe({ name: 'Coin', volume: 90, pitch: 100, pan: 0 });
        var count = plan.ids.length;
        this._list.reload();
        this._list.select(Math.min(this._list.index(), this._list.maxItems() - 1));
        this.onBack();
        this.drawTitle();
        this._info.setNote('Reset ' + count + ' edicts. Refunded ' + money(plan.refundGold) + ' and ' + plan.refundSp + ' pts.');
    };

    WET.Scene_EdictReset = Scene_WetEdictReset;

    WET.openEdictReset = function () {
        if ($gameMap.mapId() !== NAMI_OFFICE_MAP) return false;
        SceneManager.push(Scene_WetEdictReset);
        return true;
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'WET_EditEdicts') WET.openEdictReset();
    };
})();
