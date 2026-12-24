// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var DATA = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'data', 'nami_shop.json'), 'utf8'));
    var FIRST_ID = 501, TEMPLATE_ARMOR = 17;
    var ITEMS = DATA.items;
    ITEMS.forEach(function (it, i) { it.id = FIRST_ID + i; });
    var BY_ID = {};
    ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

    var RARITY = {
        bronze:   { label: 'Bronze',   color: '#d9925a', key: 'BRONZE' },
        silver:   { label: 'Silver',   color: '#d5dbe6', key: 'SILVER' },
        gold:     { label: 'Gold',     color: '#ffcf4d', key: 'GOLD' },
        platinum: { label: 'Platinum', color: '#b6f0ff', key: 'PLATINUM' },
        lewd:     { label: 'Intimate', color: '#ff7ac8', key: 'LEWD' },
        cursed:   { label: 'Cursed',   color: '#a765e0', key: 'CURSED' },
        supply:   { label: 'Supply',   color: '#9fe08a', key: 'SUPPLY' }
    };
    var TABS = [['All', null], ['Bronze', 'bronze'], ['Silver', 'silver'], ['Gold', 'gold'],
                ['Platinum', 'platinum'], ['Intimate', 'lewd'], ['Cursed', 'cursed'], ['Supplies', 'supply']];

    function iconOf(it) {
        if (it.icon) return WET.ICON[it.icon];
        return WET.ICON['SHOP_' + it.type.toUpperCase() + '_' + RARITY[it.rarity].key];
    }

    var GOOD = '\\C[11]', BAD = '\\C[10]', LEWD = '\\C[27]';
    var P_NAME = { str: 'Strength', dex: 'Dexterity', agi: 'Agility', end: 'Endurance', mind: 'Mind', charm: 'Charm',
                   stamina: 'Max Stamina', energy: 'Max Energy' };
    var X_NAME = { hit: 'Accuracy', eva: 'Evasion', crit: 'Crit Rate', critEva: 'Crit Evasion', graze: 'Graze', cnt: 'Counter',
                   staRegen: 'Stamina Regen', enRegen: 'Energy Regen' };
    var S_NAME = { wpDef: 'Will Defense', recovery: 'Recovery', wpAtk: 'Will Attack', wpRegen: 'Will Regen', exp: 'EXP' };
    var EL_NAME = { talk: 'Talk', sight: 'Sight', strip: 'Strip', petting: 'Petting', sex: 'Sex',
                    slash: 'Slash', pierce: 'Pierce', blunt: 'Blunt' };
    var JOB_NAME = { waitress: 'Waitress Tips', receptionist: 'Receptionist Earnings', glory: 'Glory Hole Earnings', stripper: 'Stripper Earnings', all: 'Side Job Earnings' };
    var AREA = { mouth: 'Mouth', boobs: 'Boobs', nipples: 'Nipples', clit: 'Clit', pussy: 'Pussy', butt: 'Butt', anal: 'Anal', cock: 'Cock', all: 'Body' };

    function pct(mult) {
        var v = Math.round((mult - 1) * 100);
        return (v >= 0 ? '+' : '') + v + '%';
    }
    function signed(v) { return (v >= 0 ? '+' : '') + v; }
    function each(obj, fn) { Object.keys(obj || {}).forEach(function (k) { fn(k, obj[k]); }); }

    var TOYS = {
        clit:  { name: 'Pink Rotor',  worn: 'isWearingClitToy',  put: 'setClitToy_PinkRotor',  remove: 'removeClitToy',  field: '_wearingClitToy' },
        pussy: { name: 'Penis Dildo', worn: 'isWearingPussyToy', put: 'setPussyToy_PenisDildo', remove: 'removePussyToy', field: '_wearingPussyToy' },
        anal:  { name: 'Anal Beads',  worn: 'isWearingAnalToy',  put: 'setAnalToy_AnalBeads',  remove: 'removeAnalToy',  field: '_wearingAnalToy' }
    };

    function effectTexts(fx) {
        var out = [];
        var add = function (color, text) { out.push(color + text + '\\C[0]'); };
        each(fx.plus, function (k, v) { add(k === 'charm' ? LEWD : v >= 0 ? GOOD : BAD, P_NAME[k] + ' ' + signed(v)); });
        each(fx.rate, function (k, v) { add(k === 'charm' ? LEWD : v >= 1 ? GOOD : BAD, P_NAME[k] + ' ' + pct(v)); });
        each(fx.xplus, function (k, v) { add(v >= 0 ? GOOD : BAD, X_NAME[k] + ' ' + signed(Math.round(v * 100)) + '%'); });
        each(fx.xrate, function (k, v) { add(v >= 1 ? GOOD : BAD, X_NAME[k] + ' ' + pct(v)); });
        each(fx.srate, function (k, v) { add(v >= 1 ? GOOD : BAD, S_NAME[k] + ' ' + pct(v)); });
        each(fx.el, function (k, v) { add(v <= 0 ? GOOD : BAD, EL_NAME[k] + ' Resist ' + signed(Math.round(-v * 100)) + '%'); });
        if (fx.critDmg) add(fx.critDmg >= 1 ? GOOD : BAD, 'Crit Damage ' + pct(fx.critDmg));
        if (fx.fatigue) add(fx.fatigue <= 1 ? GOOD : BAD, 'Fatigue Gain ' + pct(fx.fatigue));
        if (fx.rest) add(fx.rest >= 0 ? GOOD : BAD, 'Office Rest ' + signed(fx.rest) + ' Fatigue');
        if (fx.durability) add(GOOD, 'Clothing Durability ' + signed(fx.durability));
        if (fx.income) add(fx.income >= 1 ? GOOD : BAD, 'Income ' + pct(fx.income));
        if (fx.expense) add(fx.expense <= 0 ? GOOD : BAD, 'Expenses ' + signed(fx.expense));
        if (fx.edictCost) add(fx.edictCost <= 1 ? GOOD : BAD, 'Edict Gold Cost ' + pct(fx.edictCost));
        if (fx.edictPoints) add(GOOD, signed(fx.edictPoints) + ' Edict Point per day');
        if (fx.order) add(fx.order >= 0 ? GOOD : BAD, 'Order ' + signed(fx.order) + ' per day');
        if (fx.food) add(GOOD, 'Meal Effects ' + signed(Math.round(fx.food * 100)) + '%');
        if (fx.item) add(GOOD, 'Store Item Effects ' + signed(Math.round(fx.item * 100)) + '%');
        if (fx.growth) add(GOOD, 'Stat Growth ' + pct(fx.growth));
        if (fx.anger) add(LEWD, 'Enemy Anger ' + signed(fx.anger));
        if (fx.desire) add(LEWD, 'Desire Gain ' + pct(fx.desire));
        each(fx.desireArea, function (k, v) { add(LEWD, AREA[k] + ' Desire Gain ' + pct(v)); });
        if (fx.desireReq) add(LEWD, 'Sex Act Desire Req ' + pct(fx.desireReq));
        each(fx.sens, function (k, v) { add(LEWD, AREA[k] + ' Sensitivity ' + pct(v)); });
        if (fx.startPleasure) add(LEWD, 'Start Battles with ' + Math.round(fx.startPleasure * 100) + '% Pleasure');
        if (fx.cum) add(LEWD, 'Enemy Cum Volume ' + pct(fx.cum));
        if (fx.reaction) add(LEWD, 'Reaction Score ' + signed(fx.reaction));
        (fx.toys || []).forEach(function (k) { add(LEWD, 'Always Wearing ' + TOYS[k].name); });
        each(fx.jobs, function (k, v) { add(GOOD, JOB_NAME[k] + ' ' + pct(v)); });
        if (fx.infGold) add(GOOD, 'Infirmary Gold ' + pct(fx.infGold));
        if (fx.infPatience) add(GOOD, 'Patient Patience Loss ' + pct(fx.infPatience));
        if (fx.infFatigue) add(GOOD, 'Infirmary Fatigue ' + pct(fx.infFatigue));
        if (fx.barnSale) add(GOOD, 'Barn Sale Prices ' + pct(fx.barnSale));
        if (fx.barnCare) add(GOOD, 'Barn Care Costs ' + pct(fx.barnCare));
        if (fx.edictEvery) add(GOOD, '+1 Edict Point every ' + fx.edictEvery + ' days');
        if (fx.remote) add(LEWD, 'Nami may buzz the egg every turn (' + Math.round(fx.remote * 100) + '%)');
        if (fx.debt) add(BAD, 'Nami collects ' + Math.round(fx.debt * 100) + '% of your funds every 7 days');
        var u = fx.use || {};
        if (u.fatigue) add(GOOD, 'Fatigue ' + signed(u.fatigue) + ' right away');
        if (u.candy) add(LEWD, 'All Desires +' + u.candy + ' at the start of the next battle');
        if (u.calm) add(GOOD, 'Resets all Desires right away');
        if (u.order) add(GOOD, 'Order ' + signed(u.order) + ' right away');
        return out;
    }
    ITEMS.forEach(function (it) { it.effects = effectTexts(it.fx); });

    function blankArmor(template, id) {
        var o = JSON.parse(JSON.stringify(template));
        o.id = id; o.name = ''; o.note = ''; o.description = ''; o.iconIndex = 0; o.meta = {};
        o.etypeId = 0; o.atypeId = 0;
        return o;
    }
    function injectArmors() {
        var template = $dataArmors[TEMPLATE_ARMOR];
        var last = FIRST_ID + ITEMS.length - 1;
        for (var i = $dataArmors.length; i <= last; i++) $dataArmors[i] = blankArmor(template, i);
        ITEMS.forEach(function (it) {
            if (it.consumable) return;
            var a = blankArmor(template, it.id);
            var name = '[' + it.type + '] ' + it.name;
            a.name = name;
            a.iconIndex = iconOf(it);
            a.etypeId = template.etypeId;
            a.atypeId = template.atypeId;
            a.description = it.flavor;
            a.note = ['<REM NAME ALL>', name, '</REM NAME ALL>', '<REM DESC ALL>',
                      '\\}' + it.flavor, '\\}' + it.effects.join('　'), '</REM DESC ALL>',
                      '<Tags: ' + it.type + '>'].join('\n');
            DataManager.extractMetadata(a);
            $dataArmors[it.id] = a;
        });
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataArmors')) injectArmors();
    };

    var SLOT_FIRST = 1, SLOT_LAST = 5;
    function worn(actor) {
        var list = [], equips = actor.equips();
        var last = actor.isUsingThisTitle(TITLE_ID_FINAL_DESTINATION) ? SLOT_FIRST : SLOT_LAST;
        for (var i = SLOT_FIRST; i <= last; i++) {
            var def = equips[i] && BY_ID[equips[i].id];
            if (def) list.push(def.fx);
        }
        return list;
    }
    function sum(actor, getter, start) {
        return worn(actor).reduce(function (t, fx) { var v = getter(fx); return v ? t + v : t; }, start || 0);
    }
    function product(actor, getter) {
        return worn(actor).reduce(function (t, fx) { var v = getter(fx); return v ? t * v : t; }, 1);
    }
    function isKarryn(actor) { return actor.actorId() === ACTOR_KARRYN_ID; }

    function wrapSum(owner, name, getter) {
        var orig = owner[name];
        if (!orig) return console.error('[W.E.T] Tienda: no existe ' + name);
        owner[name] = function () {
            var v = orig.apply(this, arguments);
            return isKarryn(this) ? v + sum(this, getter) : v;
        };
    }
    function wrapProduct(owner, name, getter) {
        var orig = owner[name];
        if (!orig) return console.error('[W.E.T] Tienda: no existe ' + name);
        owner[name] = function () {
            var v = orig.apply(this, arguments);
            return isKarryn(this) ? v * product(this, getter) : v;
        };
    }

    var A = Game_Actor.prototype;
    var P_ID = { stamina: 0, energy: 1, str: 2, end: 3, dex: 4, mind: 5, agi: 6, charm: 7 };
    var X_ID = { hit: 0, eva: 1, crit: 2, critEva: 3, graze: 4, cnt: 6, staRegen: 7, enRegen: 8 };
    var S_ID = { wpDef: 1, recovery: 2, wpAtk: 4, wpRegen: 5, exp: 9 };
    function idMap(ids) {
        var m = {};
        Object.keys(ids).forEach(function (k) { m[ids[k]] = k; });
        return m;
    }
    function tableSum(name, field, ids) {
        var byId = idMap(ids), orig = A[name];
        A[name] = function (id) {
            var v = orig.apply(this, arguments);
            var k = byId[id];
            return k ? v + sum(this, function (fx) { return fx[field] && fx[field][k]; }) : v;
        };
    }
    function tableProduct(name, field, ids) {
        var byId = idMap(ids), orig = A[name];
        A[name] = function (id) {
            var v = orig.apply(this, arguments);
            var k = byId[id];
            return k ? v * product(this, function (fx) { return fx[field] && fx[field][k]; }) : v;
        };
    }
    tableSum('accessoriesParamPlus', 'plus', P_ID);
    tableProduct('accessoriesParamRate', 'rate', P_ID);
    tableSum('accessoriesXParamPlus', 'xplus', X_ID);
    tableProduct('accessoriesXParamRate', 'xrate', X_ID);
    tableProduct('accessoriesSParamRate', 'srate', S_ID);

    var _elementRate = A.karrynAccessoryElementRate;
    var EL_KEY = {};
    A.karrynAccessoryElementRate = function (elementId) {
        var v = _elementRate.apply(this, arguments);
        if (!EL_KEY.ready) {
            EL_KEY = { ready: true };
            EL_KEY[ELEMENT_TALK_ID] = 'talk'; EL_KEY[ELEMENT_SIGHT_ID] = 'sight'; EL_KEY[ELEMENT_STRIP_ID] = 'strip';
            EL_KEY[ELEMENT_PETTING_ID] = 'petting'; EL_KEY[ELEMENT_SEX_ID] = 'sex'; EL_KEY[ELEMENT_SLASH_ID] = 'slash';
            EL_KEY[ELEMENT_PIERCE_ID] = 'pierce'; EL_KEY[ELEMENT_BLUNT_ID] = 'blunt';
        }
        var k = EL_KEY[elementId];
        return k ? v + sum(this, function (fx) { return fx.el && fx.el[k]; }) : v;
    };

    wrapProduct(A, 'fatigueGainRate', function (fx) { return fx.fatigue; });
    wrapProduct(A, 'incomeMultipler', function (fx) { return fx.income; });
    wrapProduct(A, 'getEdictGoldRate', function (fx) { return fx.edictCost; });
    wrapProduct(A, 'criticalDamageRate', function (fx) { return fx.critDmg; });
    wrapSum(A, 'edictsBonusClothingMaxDurability', function (fx) { return fx.durability; });
    wrapSum(A, 'additionalExpense', function (fx) { return fx.expense; });
    wrapSum(A, 'getArtisanFoodEffectRate', function (fx) { return fx.food; });
    wrapSum(A, 'getStoreItemEffectRate', function (fx) { return fx.item; });
    wrapSum(A, 'getMapReactionScore', function (fx) { return fx.reaction; });

    var _rest = A.edictsFatigueRestOffice;
    A.edictsFatigueRestOffice = function () {
        return Math.max(0, _rest.apply(this, arguments) + sum(this, function (fx) { return fx.rest; }));
    };

    ['Stamina', 'Energy', 'Strength', 'Dexterity', 'Agility', 'Endurance', 'Mind', 'Charm'].forEach(function (stat) {
        var name = 'get' + stat + 'GrowthRate';
        if (A[name]) wrapProduct(A, name, function (fx) { return fx.growth; });
    });

    [['Mouth', 'mouth'], ['Boobs', 'boobs'], ['Pussy', 'pussy'], ['Butt', 'butt'], ['Cock', 'cock']].forEach(function (d) {
        var name = 'gain' + d[0] + 'Desire', orig = A[name];
        A[name] = function (value) {
            var args = Array.prototype.slice.call(arguments);
            if (value > 0) {
                args[0] = value * product(this, function (fx) { return fx.desire; }) *
                    product(this, function (fx) { return fx.desireArea && fx.desireArea[d[1]]; });
            }
            return orig.apply(this, args);
        };
    });
    Object.getOwnPropertyNames(A).filter(function (n) { return /DesireRequirement$/.test(n); }).forEach(function (name) {
        var orig = A[name];
        A[name] = function () {
            var v = orig.apply(this, arguments);
            return typeof v === 'number' ? Math.round(v * product(this, function (fx) { return fx.desireReq; })) : v;
        };
    });
    ['mouth', 'boobs', 'nipples', 'clit', 'pussy', 'butt', 'anal'].forEach(function (area) {
        wrapProduct(A, area + 'Sensitivity', function (fx) {
            if (!fx.sens) return 0;
            return (fx.sens[area] || 1) * (fx.sens.all || 1);
        });
    });

    var _anger = Game_Enemy.prototype.anger;
    if (_anger) Game_Enemy.prototype.anger = function () {
        var v = _anger.apply(this, arguments);
        var extra = sum($gameActors.actor(ACTOR_KARRYN_ID), function (fx) { return fx.anger; });
        return Math.max(0, v + extra);
    };
    var _ejaculationVolume = Game_Enemy.prototype.ejaculationVolume;
    Game_Enemy.prototype.ejaculationVolume = function () {
        var v = _ejaculationVolume.apply(this, arguments);
        return Math.round(v * product($gameActors.actor(ACTOR_KARRYN_ID), function (fx) { return fx.cum; }));
    };

    var _preBattle = A.preBattleSetup;
    A.preBattleSetup = function () {
        _preBattle.apply(this, arguments);
        var start = sum(this, function (fx) { return fx.startPleasure; });
        if (start > 0 && this.orgasmPoint) this.setPleasure(this.pleasure + Math.round(this.orgasmPoint() * start));
    };

    var _newDayPoints = A.getNewDayEdictPoints;
    A.getNewDayEdictPoints = function () {
        _newDayPoints.apply(this, arguments);
        if ($gameSwitches.value(SWITCH_POST_CAPTAIN_INTERMISSION_ID)) return;
        this._storedEdictPoints += sum(this, function (fx) { return fx.edictPoints; });
    };
    var _advance = A.modding_advanceNextDay;
    A.modding_advanceNextDay = function () {
        if (_advance) _advance.apply(this, arguments);
        var order = sum(this, function (fx) { return fx.order; });
        if (order) $gameParty.increaseOrder(order);
    };

    function wantedToys(actor) {
        var out = {};
        worn(actor).forEach(function (fx) { (fx.toys || []).forEach(function (k) { out[k] = true; }); });
        return out;
    }
    function inJob(actor) {
        return $gameParty.isInWaitressBattle || $gameParty.isInReceptionistBattle || $gameParty.isInGloryBattle ||
               $gameParty.isInStripperBattle || $gameParty.isInTrainerBattle || actor.isInJobPose();
    }
    function bodyOccupied(actor, key) {
        var ids = { clit: [CLIT_ID], pussy: [PUSSY_ID, CLIT_ID], anal: [ANAL_ID] }[key];
        return ids.some(function (id) {
            var st = actor.getBodySlotStatus(id);
            return st === SLOT_PENIS || st === SLOT_ANUS || st === SLOT_TONGUE;
        });
    }
    var toysBusy = false;
    function syncToys(actor) {
        if (toysBusy || actor._wearingClitToy === undefined || !actor._body) return;
        var want = wantedToys(actor), bound = actor._wetToyBound || (actor._wetToyBound = {}), changed = false;
        toysBusy = true;
        try {
            each(TOYS, function (key, toy) {
                if (want[key]) {
                    if (!actor[toy.worn]() && !inJob(actor) && (actor.isInMapPose() || actor.isInCombatPose()) && !bodyOccupied(actor, key)) {
                        actor[toy.put](false);
                        changed = true;
                    }
                    bound[key] = true;
                } else if (bound[key]) {
                    delete bound[key];
                    if (actor[toy.worn]()) { actor[toy.remove](); changed = true; }
                }
            });
            if (want.pussy && actor.isWearingPussyToy() && actor._wearingPanties) {
                actor.takeOffPanties();
                actor._wetToyPanties = true;
                changed = true;
            } else if (!want.pussy && actor._wetToyPanties) {
                actor._wetToyPanties = false;
                if (!actor._lostPanties && actor.isInMapPose()) { actor.putOnPanties(); changed = true; }
            }
        } finally {
            toysBusy = false;
        }
        if (changed) actor.setCacheChanged();
    }
    var _refreshToys = Game_Actor.prototype.refresh;
    Game_Actor.prototype.refresh = function () {
        if (isKarryn(this) && $gameParty) syncToys(this);
        return _refreshToys.apply(this, arguments);
    };
    var _mentalToys = Game_Actor.prototype.enterMentalPhase;
    Game_Actor.prototype.enterMentalPhase = function () {
        var result = _mentalToys.apply(this, arguments);
        if (isKarryn(this)) { syncToys(this); this.refresh(); }
        return result;
    };
    var toysHeld = false;
    var _postOrgasmToys = Game_Actor.prototype.postOrgasmToys;
    Game_Actor.prototype.postOrgasmToys = function () {
        toysHeld = true;
        try { return _postOrgasmToys.apply(this, arguments); } finally { toysHeld = false; }
    };
    ['pussy', 'anal'].forEach(function (key) {
        var name = TOYS[key].remove, orig = Game_Actor.prototype[name];
        Game_Actor.prototype[name] = function () {
            if (toysHeld && this._wetToyBound && this._wetToyBound[key]) return;
            return orig.apply(this, arguments);
        };
    });
    function withoutBoundToys(actor, fn) {
        var saved = {}, bound = actor._wetToyBound || {};
        toysBusy = true;
        each(TOYS, function (key, toy) {
            if (bound[key] && actor[toy.worn]()) { saved[toy.field] = actor[toy.field]; actor[toy.field] = NO_TOY; }
        });
        try { return fn(); } finally {
            each(saved, function (field, value) { actor[field] = value; });
            toysBusy = false;
        }
    }
    ['showEval_removeToy', 'showEval_cant_removeToy', 'afterEval_removeToy'].forEach(function (name) {
        var orig = Game_Actor.prototype[name];
        if (!orig) return console.error('[W.E.T] Tienda: no existe ' + name);
        Game_Actor.prototype[name] = function () {
            var self = this, args = arguments;
            return withoutBoundToys(this, function () { return orig.apply(self, args); });
        };
    });

    var SHOP = WET.NamiShop = { items: ITEMS, rarity: RARITY, effectTexts: effectTexts, worn: worn, sum: sum, product: product };
    SHOP.price = function (it) { return Math.round(it.price * (WET.Prison && WET.Prison.shopDiscount ? WET.Prison.shopDiscount() : 1)); };
    function supplies() {
        var day = (typeof Prison !== 'undefined' && Prison.date) || 0;
        var st = $gameSystem._wetNamiSupply;
        if (!st || st.day !== day) st = $gameSystem._wetNamiSupply = { day: day, count: {} };
        return st;
    }
    SHOP.soldOut = function (it) { return !!it.consumable && (supplies().count[it.id] || 0) >= (it.daily || 1); };
    function bought() {
        if (!$gameSystem._wetNamiShop) $gameSystem._wetNamiShop = {};
        return $gameSystem._wetNamiShop;
    }
    function wearing(armor) {
        return ($gameActors._data || []).some(function (a) { return a && a.equips().indexOf(armor) >= 0; });
    }
    SHOP.owned = function (it) {
        if (it.consumable) return false;
        var armor = $dataArmors[it.id];
        return !!armor && ($gameParty.numItems(armor) > 0 || wearing(armor));
    };
    var _ngPlus = Game_Actor.prototype.setUpAsKarryn_newGamePlusContinue;
    Game_Actor.prototype.setUpAsKarryn_newGamePlusContinue = function () {
        var keep = this.equips().filter(function (e) {
            return e && DataManager.isArmor(e) && ITEMS.some(function (it) { return !it.consumable && it.id === e.id; });
        });
        _ngPlus.apply(this, arguments);
        keep.forEach(function (e) { if (!wearing(e)) $gameParty.gainItem(e, 1, false); });
    };
    SHOP.canBuy = function (it) { return !SHOP.owned(it) && !SHOP.soldOut(it) && $gameParty.gold() >= SHOP.price(it); };
    SHOP.buy = function (it) {
        if (!SHOP.canBuy(it)) return false;
        $gameParty.loseGold(SHOP.price(it));
        if (it.consumable) {
            var st = supplies(); st.count[it.id] = (st.count[it.id] || 0) + 1;
            if (SHOP.useSupply) SHOP.useSupply(it);
            return true;
        }
        $gameParty.gainItem($dataArmors[it.id], 1, false);
        bought()[it.id] = true;
        return true;
    };

    function wipe(win) { win.createContents(); }
    function wrap(win, text) {
        var lines = [], line = '';
        String(text).split(' ').forEach(function (word) {
            var next = line ? line + ' ' + word : word;
            if (line && win.textWidth(next) > win.contentsWidth()) {
                lines.push(line);
                line = word;
            } else line = next;
        });
        if (line) lines.push(line);
        return lines.map(WET.trLine);
    }
    var _textColor = Window_Base.prototype.textColor;
    Window_Base.prototype.textColor = function (n) {
        var skin = this.windowskin, main = ImageManager.loadSystem('Window');
        if (skin && skin !== main && main.isReady()) return _textColor.call({ windowskin: main }, n);
        return _textColor.apply(this, arguments);
    };
    function useShopSkin(Win) {
        Win.prototype.loadWindowskin = function () { this.windowskin = ImageManager.loadSystem('Window_Shop_Nami'); };
    }
    function subclass(Parent, name, body) {
        function Win() { this.initialize.apply(this, arguments); }
        Win.prototype = Object.create(Parent.prototype);
        Win.prototype.constructor = Win;
        useShopSkin(Win);
        Object.keys(body).forEach(function (k) { Win.prototype[k] = body[k]; });
        return Win;
    }

    var W_LEFT = 800, Y_TITLE = 0, H_TITLE = 76, H_TABS = 84, H_DETAIL = 256;

    var Window_NamiTitle = subclass(Window_Base, 'Title', {
        initialize: function () {
            Window_Base.prototype.initialize.call(this, 0, Y_TITLE, W_LEFT, H_TITLE);
            this.refresh();
        },
        refresh: function () {
            wipe(this);
            this.drawTextEx("\\WC[#ff7ad9,#b36bff]Nami's Little Toys\\WC[0]", 0, 0);
            var gold = String($gameParty.gold());
            var w = this.contentsWidth();
            this.changeTextColor(this.systemColor());
            this.drawText('Funds', 0, 0, w - this.textWidth(gold) - 40, 'right');
            this.resetTextColor();
            this.drawText(gold + ' G', 0, 0, w, 'right');
        }
    });

    var Window_NamiTabs = subclass(Window_HorzCommand, 'Tabs', {
        initialize: function () {
            Window_HorzCommand.prototype.initialize.call(this, 0, H_TITLE);
        },
        windowWidth: function () { return W_LEFT; },
        windowHeight: function () { return H_TABS; },
        maxCols: function () { return TABS.length; },
        itemHeight: function () { return 34; },
        lineHeight: function () { return 34; },
        numVisibleRows: function () { return 1; },
        standardFontSize: function () { return 20; },
        makeCommandList: function () {
            var self = this;
            TABS.forEach(function (t, i) { self.addCommand(t[0], 'tab' + i); });
        },
        rarity: function () { return TABS[Math.max(0, this.index())][1]; },
        update: function () {
            Window_HorzCommand.prototype.update.call(this);
            if (this._listWindow) this._listWindow.setRarity(this.rarity());
        },
        setListWindow: function (w) { this._listWindow = w; }
    });

    var Window_NamiList = subclass(Window_Selectable, 'List', {
        initialize: function (x, y, width, height) {
            Window_Selectable.prototype.initialize.call(this, x, y, width, height);
            this._rarity = undefined;
            this.setRarity(null);
        },
        setRarity: function (rarity) {
            if (this._rarity === rarity) return;
            this._rarity = rarity;
            this._data = ITEMS.filter(function (it) { return !rarity || it.rarity === rarity; });
            this.refresh();
            this.resetScroll();
            this.select(0);
        },
        maxItems: function () { return this._data ? this._data.length : 0; },
        item: function () { return this._data && this._data[this.index()]; },
        isCurrentItemEnabled: function () { var it = this.item(); return !!it && SHOP.canBuy(it); },
        drawItem: function (index) {
            var it = this._data[index], r = this.itemRectForText(index);
            var owned = SHOP.owned(it);
            this.drawIcon(iconOf(it), r.x, r.y + 2);
            var sold = SHOP.soldOut(it), price = SHOP.price(it);
            this.changePaintOpacity(!owned && !sold && $gameParty.gold() >= price);
            this.changeTextColor(RARITY[it.rarity].color);
            this.drawText(it.name, r.x + 42, r.y, r.width - 200);
            this.resetTextColor();
            if (owned || sold) {
                this.changeTextColor(this.textColor(11));
                this.drawText(owned ? 'Owned' : 'Sold out today', r.x, r.y, r.width, 'right');
            } else {
                if ($gameParty.gold() < price) this.changeTextColor(this.textColor(10));
                this.drawText(price + ' G', r.x, r.y, r.width, 'right');
            }
            this.resetTextColor();
            this.changePaintOpacity(true);
        },
        updateHelp: function () { if (this._helpWindow) this._helpWindow.setItem(this.item()); }
    });

    var Window_NamiDetail = subclass(Window_Base, 'Detail', {
        initialize: function (x, y, width, height) {
            Window_Base.prototype.initialize.call(this, x, y, width, height);
            this._item = null;
        },
        lineHeight: function () { return 30; },
        standardFontSize: function () { return 22; },
        setItem: function (it) {
            if (this._item === it) return;
            this._item = it;
            this.refresh();
        },
        refresh: function () {
            wipe(this);
            var it = this._item;
            if (!it) return;
            var r = RARITY[it.rarity], w = this.contentsWidth();
            this.drawIcon(iconOf(it), 0, 0);
            this.changeTextColor(r.color);
            this.drawText(it.name, 42, 0, w - 42);
            this.drawText(r.label + ' ' + it.type, 0, 0, w, 'right');
            this.resetTextColor();
            var self = this, y = 36, col = 0, half = Math.floor(w / 2);
            wrap(this, WET.tr(it.flavor)).forEach(function (line) {
                self.drawText(line, 0, y, w);
                y += self.lineHeight();
            });
            y += 6;
            var HEX = { 11: '#7fe27f', 10: '#ff6b6b', 27: '#ff8fd0' };
            var skin = ImageManager.loadSystem('Window');
            function gameColor(n) {
                if (!skin.isReady()) return HEX[n] || '#ffffff';
                return skin.getPixel(96 + (n % 8) * 12 + 6, 144 + Math.floor(n / 8) * 12 + 6);
            }
            it.effects.forEach(function (text) {
                var m = text.match(/^\\C\[(\d+)\]/);
                self.changeTextColor(m ? gameColor(Number(m[1])) : '#ffffff');
                self.drawText(text.replace(/\\C\[\d+\]/g, ''), col * half, y, half - 8);
                self.resetTextColor();
                col++;
                if (col === 2) { col = 0; y += self.lineHeight(); }
            });
        }
    });

    var Window_NamiSpeech = subclass(Window_Base, 'Speech', {
        initialize: function (x, y, width, height) {
            Window_Base.prototype.initialize.call(this, x, y, width, height);
        },
        lineHeight: function () { return 30; },
        standardFontSize: function () { return 22; },
        refresh: function () { if (this._raw) this.setLine(this._raw); },
        setLine: function (raw) {
            this._raw = raw;
            var text = WET.tr(raw);
            if (this._text === text) return;
            this._text = text;
            wipe(this);
            this.changeTextColor('#8fe05a');
            this.drawText('Nami', 0, 0, this.contentsWidth());
            this.resetTextColor();
            var self = this, y = this.lineHeight();
            wrap(this, text).forEach(function (line) {
                self.drawText(line, 0, y, self.contentsWidth());
                y += self.lineHeight();
            });
        }
    });

    var Window_NamiConfirm = subclass(Window_Command, 'Confirm', {
        initialize: function (x, y) {
            Window_Command.prototype.initialize.call(this, x, y);
            this.openness = 0;
            this.deactivate();
        },
        windowWidth: function () { return 240; },
        numVisibleRows: function () { return 2; },
        makeCommandList: function () {
            this.addCommand('Buy', 'buy');
            this.addCommand('Cancel', 'cancel');
        }
    });

    function Scene_NamiShop() { this.initialize.apply(this, arguments); }
    window.Scene_NamiShop = Scene_NamiShop;
    Scene_NamiShop.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_NamiShop.prototype.constructor = Scene_NamiShop;

    Scene_NamiShop.prototype.createBackground = function () {
        var bg = new Bitmap(Graphics.boxWidth, Graphics.boxHeight);
        bg.gradientFillRect(0, 0, bg.width, bg.height, '#2a0a1e', '#120614', true);
        this._backgroundSprite = new Sprite(bg);
        this.addChild(this._backgroundSprite);
    };
    Scene_NamiShop.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        WET.Nami.refresh();
        this._namiSprite = new Sprite(WET.Nami.bitmap());
        this._namiSprite.x = 750;
        this._namiSprite.y = 34;
        this.addChildAt(this._namiSprite, this.children.indexOf(this._windowLayer));

        var w = Graphics.boxWidth, h = Graphics.boxHeight;
        this._title = new Window_NamiTitle();
        this.addWindow(this._title);
        this._tabs = new Window_NamiTabs();
        this._tabs.setHandler('cancel', this.popScene.bind(this));
        TABS.forEach(function (t, i) { this._tabs.setHandler('tab' + i, this.onTabOk.bind(this)); }, this);
        this.addWindow(this._tabs);

        var listY = H_TITLE + H_TABS, listH = h - listY - H_DETAIL;
        this._list = new Window_NamiList(0, listY, W_LEFT, listH);
        this._list.setHandler('ok', this.onItemOk.bind(this));
        this._list.setHandler('cancel', this.onListCancel.bind(this));
        this.addWindow(this._list);
        this._tabs.setListWindow(this._list);

        this._detail = new Window_NamiDetail(0, h - H_DETAIL, W_LEFT, H_DETAIL);
        this.addWindow(this._detail);
        this._list.setHelpWindow(this._detail);

        this._speech = new Window_NamiSpeech(W_LEFT + 20, h - 160, w - W_LEFT - 20, 160);
        this.addWindow(this._speech);

        this._confirm = new Window_NamiConfirm(280, listY + 90);
        this._confirm.setHandler('buy', this.onBuy.bind(this));
        this._confirm.setHandler('cancel', this.onConfirmCancel.bind(this));
        this.addWindow(this._confirm);

        this.setNami(DATA.greeting);
        this._list.updateHelp();
    };
    Scene_NamiShop.prototype.update = function () {
        Scene_MenuBase.prototype.update.call(this);
        WET.Nami.updateBlink();
        this._detail.setItem(this._tabs.active ? this._list._data[0] : this._list.item());
        var it = this._list.active ? this._list.item() : null;
        var cursed = !!it && it.rarity === 'cursed';
        if (it && cursed !== this._onCursed) {
            this._onCursed = cursed;
            this.setNami(cursed ? DATA.lines.cursed : DATA.lines.browse);
        }
    };
    Scene_NamiShop.prototype.setNami = function (entry) {
        var face = { eyes: 'default', eyebrows: 'default', mouth: 'default', glasses: 'normal', blush: 'off', sweat: 'off' };
        (entry.f || '').split(' ').forEach(function (word, i, all) { if (i % 2 === 0 && all[i + 1]) face[word] = all[i + 1]; });
        WET.Nami.set(face);
        this._speech.setLine(entry.t);
    };
    Scene_NamiShop.prototype.onTabOk = function () {
        this._tabs.deactivate();
        this._list.activate();
        this._list.select(Math.max(0, this._list.index()));
        this.setNami(DATA.lines.browse);
    };
    Scene_NamiShop.prototype.onListCancel = function () {
        this._list.deselect();
        this._list.deactivate();
        this._tabs.activate();
    };
    Scene_NamiShop.prototype.onItemOk = function () {
        var it = this._list.item();
        if (it.rarity === 'cursed') this.setNami(DATA.lines.cursed);
        else if (it.rarity === 'lewd') this.setNami(DATA.lines.lewd);
        this._list.deactivate();
        this._confirm.select(0);
        this._confirm.open();
        this._confirm.activate();
    };
    Window_NamiList.prototype.processOk = function () {
        var it = this.item();
        if (it && !SHOP.canBuy(it)) {
            this.playBuzzerSound();
            var scene = SceneManager._scene;
            if (scene.setNami) scene.setNami(SHOP.owned(it) || SHOP.soldOut(it) ? DATA.lines.owned : DATA.lines.broke);
            return;
        }
        Window_Selectable.prototype.processOk.call(this);
    };
    Scene_NamiShop.prototype.onConfirmCancel = function () {
        this._confirm.close();
        this._confirm.deactivate();
        this._list.activate();
    };
    Scene_NamiShop.prototype.onBuy = function () {
        var it = this._list.item();
        if (SHOP.buy(it)) {
            SoundManager.playShop();
            var lines = DATA.lines;
            this.setNami(it.rarity === 'cursed' ? lines.bought_cursed : it.rarity === 'lewd' ? lines.bought_lewd :
                it.rarity === 'gold' || it.rarity === 'platinum' ? lines.bought_top : lines.bought);
        }
        this._confirm.close();
        this._confirm.deactivate();
        this._title.refresh();
        this._list.refresh();
        this._list.activate();
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command === 'WET_Nami' && String(args[0] || '').toLowerCase() === 'shop') {
            SceneManager.push(Scene_NamiShop);
            return;
        }
        return _pluginCommand.apply(this, arguments);
    };
})();
