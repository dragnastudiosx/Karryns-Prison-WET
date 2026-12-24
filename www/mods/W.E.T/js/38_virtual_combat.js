// by DragnaStudios
(function () {
    var V = WET.Virtual = { active: false, ready: false };
    var TROOP_BASE = 480, TROOP_PAGES_FROM = 23, MAX_ROWS = 6, MAX_ROUNDS = 5, SLUT_STEP = 5, SLUT_MAX = 500;
    var HUMAN = ['prisoner', 'thug', 'nerd', 'rogue', 'homeless'];

    var TYPES = [
        { key: 'prisoner', label: 'Prisoner' }, { key: 'thug', label: 'Thug' }, { key: 'nerd', label: 'Nerd' },
        { key: 'rogue', label: 'Rogue' }, { key: 'homeless', label: 'Homeless' }, { key: 'guard', label: 'Guard' },
        { key: 'goblin', label: 'Goblin' }, { key: 'orc', label: 'Orc' }, { key: 'lizardman', label: 'Lizardman' },
        { key: 'slime', label: 'Slime' }, { key: 'werewolf', label: 'Werewolf' }, { key: 'yeti', label: 'Yeti' },
        { key: 'futa', label: 'Futanari' },
        { key: 'b_yasu', label: 'Boss: Yasu', boss: 244, floor: 0 }, { key: 'b_tonkin', label: 'Boss: Tonkin', boss: 16, floor: 1 },
        { key: 'b_cargill', label: 'Boss: Dr. Cargill', boss: 159, group: [156, 157, 158, 159], rows: 6, floor: 2 },
        { key: 'b_aron', label: 'Boss: Aron', boss: 208, floor: 3 },
        { key: 'b_noinim', label: 'Boss: Noinim', boss: 240, floor: 4 },
        { key: 'b_gobriel', label: 'Boss: Noinim & Gobriel', boss: 243, group: [242, 243], rows: 6, floor: 5 }
    ];
    var STARTS = ['Normal', 'No Stamina', 'No Energy', 'No Stamina & Energy', 'Instant Defeat'];
    var START_DEFEAT = 4;

    var DEFEATS = [
        { key: 'lv1', label: 'Level 1 Defeat', setup: 'preDefeatedLevelOneBattleSetup', back: 'BATTLEBACK1_DEFEATED_LV1_NAME',
          troop: 'TROOP_DEFEATED_LV1_ID', fn: 'getDefeatedLevelOneEnemyIds',
          ids: [21, 22, 24, 25, 51, 53, 55, 81, 82, 83, 91, 92, 93, 94, 95, 141, 182, 191, 192, 194, 222] },
        { key: 'lv2', label: 'Level 2 Defeat', setup: 'preDefeatedLevelTwoBattleSetup', back: 'BATTLEBACK1_DEFEATED_LV2_NAME',
          troop: 'TROOP_DEFEATED_LV2_ID', fn: 'getDefeatedLevelTwoEnemyIds',
          ids: [25, 53, 54, 82, 83, 92, 94, 95, 122, 123, 131, 132, 141, 142, 143, 182, 193, 194, 222, 223] },
        { key: 'lv3', label: 'Level 3 Defeat', setup: 'preDefeatedLevelThreeBattleSetup', back: 'BATTLEBACK1_DEFEATED_LV3_NAME',
          troop: 'TROOP_DEFEATED_LV3_ID', fn: 'getDefeatedLevelThreeEnemyIds',
          ids: [53, 54, 81, 82, 83, 91, 93, 94, 122, 123, 131, 132, 142, 143, 181, 182, 191, 192, 211, 212, 222, 223] },
        { key: 'lv4', label: 'Level 4 Defeat', setup: 'preDefeatedLevelFourBattleSetup', back: 'BATTLEBACK1_DEFEATED_LV4_NAME',
          troop: 'TROOP_DEFEATED_LV4_ID', fn: 'getDefeatedLevelFourEnemyIds',
          ids: [54, 81, 82, 83, 92, 121, 125, 126, 132, 141, 143, 144, 181, 182, 183, 192, 193, 194, 212, 222] },
        { key: 'lv5', label: 'Level 5 Defeat', setup: 'preDefeatedLevelFiveBattleSetup', back: 'BATTLEBACK1_DEFEATED_LV5_NAME',
          troop: 'TROOP_DEFEATED_LV5_ID', fn: 'getDefeatedLevelFiveEnemyIds',
          ids: [51, 54, 58, 81, 83, 85, 86, 91, 92, 98, 99, 121, 122, 125, 126, 132, 134, 141, 142, 143, 145, 146, 181, 182, 183, 185, 186, 191, 193, 196, 198, 212, 215, 223, 224] },
        { key: 'guard', label: 'Guard Defeat', setup: 'preDefeatedGuardBattleSetup', back: 'BATTLEBACK1_DEFEATED_GUARD_NAME',
          troop: 'TROOP_DEFEATED_GUARD_ID', onlyTypes: ['guard'] }
    ];
    function defeatByKey(key) { return DEFEATS.filter(function (d) { return d.key === key; })[0] || null; }
    function constant(name) { return (0, eval)(name); }

    var DESIRES = [{ key: 'pleasure', label: 'Pleasure', pleasure: true,
                     help: 'Starting pleasure, as a percentage of what it takes her to orgasm. Normal leaves it as usual.' },
                   { key: 'mouth', label: 'Mouth Desire', cap: 'Mouth' }, { key: 'boobs', label: 'Boobs Desire', cap: 'Boobs' },
                   { key: 'pussy', label: 'Pussy Desire', cap: 'Pussy' }, { key: 'butt', label: 'Butt Desire', cap: 'Butt' },
                   { key: 'cock', label: 'Cock Desire', cap: 'Cock' }];
    var DESIRE_STEP = 5;

    var BACK_NAMES = /^(Floor[1-9]|WET_BarnInterior)$/;
    var backCache = null;
    function backgrounds() {
        if (backCache) return backCache;
        var fs = require('fs'), path = require('path'), found = {};
        [path.join(WET.WWW, 'img', 'battlebacks1'), path.join(WET.MOD_DIR, 'img', 'battlebacks1')].forEach(function (dir) {
            if (!fs.existsSync(dir)) return;
            fs.readdirSync(dir).forEach(function (f) {
                var m = /^(.+)\.(png|rpgmvp)$/i.exec(f);
                if (m) found[m[1]] = true;
            });
        });
        var names = Object.keys(found).sort();
        backCache = { all: names.filter(function (n) { return BACK_NAMES.test(n); }), has: found };
        backCache.random = backCache.all;
        return backCache;
    }
    function back2() {
        if (V.inDefeat || V.job) return '';
        return V.backName === 'WET_BarnInterior' ? 'WET_BarnBox' : 'Prison1';
    }
    function setBack(name) {
        V.backName = name;
        $dataMap.battleback1Name = name;
        $dataMap.battleback2Name = back2();
        $gameMap.changeBattleback(name, back2());
        if (SceneManager._scene instanceof Scene_Battle) BattleManager.changeBattleback(name, back2());
    }
    V.setBack = setBack;

    var JOBS = {
        bar: { label: 'Waitress (Bar)', setup: 'preWaitressBattleSetup', troop: 'TROOP_WAITRESS_ID', setTime: 'setWaitressBattleTimeLimit',
               time: [10, 15, 20, 25, 30, 45], seats: 10, valid: 'waitressBattle_validEnemyId', start: 'waitressBattle_startingCustomers',
               defeats: ['lv1'], arrivals: true,
               values: [{ key: 'rep', label: 'Bar Reputation', set: 'setBarReputation', field: '_barReputation', max: 40,
                          help: 'The better known the bar, the bigger the tips.' }],
               pool: { prisoner: [51, 53, 54, 55], thug: [91, 92, 93, 94, 95], goblin: [81, 83], nerd: [121], rogue: [142],
                       orc: [182, 183], lizardman: [191, 192, 193, 194], homeless: [211], guard: [21, 22, 23, 24, 25, 26] } },
        rec: { label: 'Receptionist', setup: 'preReceptionistBattleSetup', troop: 'TROOP_RECEPTIONIST_ID', setTime: 'setReceptionistBattleTimeLimit',
               time: [15, 20, 30, 40, 50, 60], seats: 8, valid: 'receptionistBattle_validVisitorId', start: 'receptionistBattle_startingVisitors',
               defeats: ['lv1', 'guard'], arrivals: true,
               values: [{ key: 'sat', label: 'Satisfaction', set: 'setReceptionistSatisfaction', field: '_receptionistSatisfaction', max: 30,
                          help: 'How happy visitors are with the service. It changes how many come, and how fast.' },
                        { key: 'fame', label: 'Fame', set: 'setReceptionistFame', field: '_receptionistFame', max: 30,
                          help: 'Your good name. It changes handshake tips and how fast visitors arrive.' },
                        { key: 'notoriety', label: 'Notoriety', set: 'setReceptionistNotoriety', field: '_receptionistNotoriety', max: 30,
                          help: 'Your bad name. It changes how fast visitors arrive, and what your noises cause.' },
                        { key: 'goblinsAtOnce', label: 'Goblins at Once', max: 3,
                          help: 'How many goblins can be behind the desk at the same time. 0 means none.' },
                        { key: 'goblinsTotal', label: 'Goblins in Total', max: 16,
                          help: 'How many goblins can sneak in during the whole shift.' }],
               pool: { v_normal: [162, 163], v_slow: [164, 165], v_fast: [166, 167], v_fan: [168, 169], v_perv: [170, 171, 172],
                       v_goblin: [173, 174], v_orc: [175, 176], v_lizard: [177, 178] } },
        glo: { label: 'Glory Hole', setup: 'preGloryBattleSetup', troop: 'TROOP_GLORY_ID', seats: 20, valid: 'gloryBattle_validGuestId',
               limit: true, defeats: ['lv2'],
               values: [{ key: 'rep', label: 'Glory Reputation', set: 'setGloryReputation', field: '_gloryReputation', max: 30,
                          help: 'Word gets around. It changes the room, how often guests come and what they want.' }],
               pool: { prisoner: [51, 52, 53, 54], thug: [91, 92, 93, 94, 95], goblin: [81, 82, 83], nerd: [121, 122, 123], rogue: [141, 142, 143],
                       orc: [181, 182, 183], lizardman: [191, 192, 193, 194], homeless: [211, 212], werewolf: [221, 222, 223], guard: [21, 22, 23, 24, 25, 26] } },
        str: { label: 'Stripper', setup: 'preStripperBattleSetup', troop: 'TROOP_STRIP_CLUB_ID', setTime: 'setStripperBattleTimeLimit',
               time: [8, 10, 12, 16, 20, 24], seats: 10, valid: 'stripperBattle_validEnemyId', start: 'stripperBattle_startingPatrons',
               defeats: ['lv4'], arrivals: true,
               values: [{ key: 'rep', label: 'Club Reputation', set: 'setStripClubReputation', field: '_stripClubReputation', max: 40,
                          help: 'A famous club fills up: more patrons come through the night.' }],
               pool: { prisoner: [51, 52, 53, 54], thug: [92, 93, 94, 95], goblin: [81, 82, 83, 84], nerd: [121, 122, 123], rogue: [141, 142, 143, 144],
                       orc: [181, 182, 183, 184], lizardman: [191, 192, 193, 194, 195, 196], homeless: [212, 213], guard: [21, 22, 23, 24, 25, 26] } },
        tra: { label: 'Gym Trainer', setup: 'preTrainerBattleSetup', troop: 'TROOP_GYM_TRAINER_ID', setTime: 'setTrainerBattleTimeLimit',
               time: [15, 20, 30, 45, 60], seats: 5, valid: 'trainerBattle_validEnemyId', start: 'trainerBattle_startingGymGoers',
               defeats: ['lv4'], arrivals: true,
               values: [{ key: 'rep', label: 'Gym Reputation', set: 'setGymReputation', field: '_gymReputation', max: 30,
                          help: 'A popular gym draws more people, and changes how strong they are.' },
                        { key: 'notoriety', label: 'Trainer Notoriety', set: 'setTrainerNotoriety', field: '_trainerNotoriety', max: 20, after: true,
                          help: 'Your reputation as a trainer. It changes how strong the gym goers are.' }],
               pool: { prisoner: [51, 52, 53, 54, 55], thug: [91, 94, 95], goblin: [81, 82], nerd: [121, 122, 123], rogue: [142],
                       orc: [181, 182, 183], lizardman: [191, 193, 194], homeless: [211, 212], guard: [21, 22, 23, 24, 25, 26] } }
    };
    var JOB_ORDER = ['bar', 'rec', 'glo', 'str', 'tra'];
    var VISITOR_LABEL = { v_normal: 'Visitor', v_slow: 'Slow Visitor', v_fast: 'Fast Visitor', v_fan: 'Fan', v_perv: 'Pervert',
                          v_goblin: 'Goblin Visitor', v_orc: 'Orc Visitor', v_lizard: 'Lizardman Visitor' };

    function config() {
        var s = $gameSystem;
        if (!s._wetVirtual) {
            s._wetVirtual = { slut: -1, rounds: 1, start: 0, defeat: null, counts: { thug: 2 } };
        }
        var c = s._wetVirtual;
        if (!c.back || (c.back !== 'random' && backgrounds().all.indexOf(c.back) < 0)) c.back = 'random';
        if (!c.desire) c.desire = {};
        if (!c.jobs) c.jobs = {};
        if (!c.mode) c.mode = 'combat';
        return c;
    }
    function jobOf(cfg) { return JOBS[(cfg || config()).mode] || null; }
    function cur(cfg) {
        cfg = cfg || config();
        var j = jobOf(cfg);
        if (!j) return cfg;
        if (!cfg.jobs[cfg.mode]) {
            var s = cfg.jobs[cfg.mode] = { counts: {}, defeat: null, time: j.time ? j.time[Math.floor(j.time.length / 2)] : 0 };
            s.counts[Object.keys(j.pool)[0]] = 2;
        }
        return cfg.jobs[cfg.mode];
    }
    function total(counts) {
        return Object.keys(counts).reduce(function (t, k) { return t + (counts[k] || 0); }, 0);
    }
    function typeOf(key) { return TYPES.filter(function (t) { return t.key === key; })[0]; }

    function pool(key) {
        var type = typeOf(key);
        if (type && type.boss) return $dataEnemies[type.boss] ? [$dataEnemies[type.boss]] : [];
        return $dataEnemies.filter(function (e) {
            if (!e || e.id < 10 || !e.battlerName || /^-/.test(e.name) || e.wetBarn) return false;
            if (/test|defeated|subject/i.test(e.name) || (e.hasTag && e.hasTag(TAG_UNIQUE_ENEMY))) return false;
            return key === 'futa' ? !!e.wetFuta : (!e.wetFuta && e.dataEnemyType === key);
        });
    }
    function rowHeight(key) {
        var type = typeOf(key);
        if (type && type.rows) return type.rows;
        return pool(key).reduce(function (m, e) { return Math.max(m, e.dataRowHeight || 1); }, 1);
    }
    function usedRows(cfg) {
        return Object.keys(cfg.counts).reduce(function (t, k) { return t + (cfg.counts[k] || 0) * rowHeight(k); }, 0);
    }
    function packRounds(counts, rounds) {
        var items = [], bins = [], used = [];
        for (var r = 0; r < rounds; r++) { bins.push([]); used.push(0); }
        TYPES.forEach(function (t) {
            for (var i = 0; i < (counts[t.key] || 0); i++) items.push({ key: t.key, h: rowHeight(t.key), boss: !!t.boss });
        });
        items.sort(function (a, b) { return (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || b.h - a.h; });
        for (var n = 0; n < items.length; n++) {
            var best = 0;
            for (var b = 1; b < rounds; b++) if (used[b] < used[best]) best = b;
            if (items[n].boss && used[best] > 0) return null;
            if (used[best] + items[n].h > MAX_ROWS) return null;
            bins[best].push(items[n].key);
            used[best] += items[n].h;
        }
        return bins;
    }
    function hasBoss(cfg) {
        return TYPES.some(function (t) { return t.boss && cfg.counts[t.key] > 0; });
    }
    function fitToRounds(cfg) {
        for (var i = TYPES.length - 1; i >= 0 && !packRounds(cfg.counts, cfg.rounds); ) {
            var k = TYPES[i].key;
            if (cfg.counts[k] > 0) cfg.counts[k]--;
            else i--;
        }
    }
    function chosenTypes(cfg) {
        var out = [], counts = cur(cfg).counts;
        Object.keys(counts).forEach(function (k) {
            if (counts[k] > 0 && typeOf(k) && !typeOf(k).boss) out = out.concat(k === 'futa' ? HUMAN : [k]);
        });
        return out;
    }
    function compatible(defeat, types) {
        if (defeat.onlyTypes) return defeat.onlyTypes.some(function (t) { return types.indexOf(t) >= 0; });
        return defeat.ids.some(function (id) {
            return $dataEnemies[id] && types.indexOf($dataEnemies[id].dataEnemyType) >= 0;
        });
    }
    V.defeatOptions = function (cfg) {
        cfg = cfg || config();
        var j = jobOf(cfg);
        if (j) return j.defeats.map(defeatByKey);
        var types = chosenTypes(cfg);
        return DEFEATS.filter(function (d) { return compatible(d, types); });
    };
    function validDefeat(cfg) {
        var list = V.defeatOptions(cfg), now = defeatByKey(cur(cfg).defeat);
        if (now && list.indexOf(now) >= 0) return now;
        if (!jobOf(cfg) && cfg.start === START_DEFEAT) return list[0] || null;
        return null;
    }
    V.startProblem = function (cfg) {
        if (!total(cur(cfg).counts)) return 'Pick at least one enemy.';
        if (!jobOf(cfg) && !Object.keys(cur(cfg).counts).some(function (k) { return cur(cfg).counts[k] > 0 && pool(k).length; }))
            return 'These enemies are not available in this game.';
        if (!jobOf(cfg) && cfg.start === START_DEFEAT && !validDefeat(cfg)) return 'No defeat scene fits these enemies.';
        return null;
    };

    function buildMembers(keys) {
        var out = [];
        keys.forEach(function (key) {
            var type = typeOf(key), list = pool(key);
            if (!list.length) return;
            var ids = type && type.group ? type.group : [list[Math.randomInt(list.length)].id];
            ids.forEach(function (id) { if ($dataEnemies[id]) out.push({ enemyId: id, x: 0, y: 436, hidden: false }); });
        });
        return out;
    }
    function buildTroops(cfg) {
        var ids = [], bins = (packRounds(cfg.counts, cfg.rounds) || []).filter(function (b) { return b.length; });
        for (var i = $dataTroops.length; i < TROOP_BASE + MAX_ROUNDS; i++) $dataTroops[i] = { id: i, name: '', members: [], pages: [] };
        bins.forEach(function (keys) {
            var members = buildMembers(keys);
            if (!members.length) return;
            var id = TROOP_BASE + ids.length, pages = JSON.parse(JSON.stringify($dataTroops[TROOP_PAGES_FROM].pages));
            keys.forEach(function (key) { pages = pages.concat(bossPages(key)); });
            $dataTroops[id] = { id: id, name: 'W.E.T Virtual ' + (ids.length + 1), members: members, pages: pages };
            ids.push(id);
        });
        return ids;
    }

    function cmd(code, indent, params) { return { code: code, indent: indent, parameters: params || [] }; }
    function script(text) { return cmd(355, 0, [text]); }

    function pageOf(cond, span, list) {
        var c = { actorHp: 50, actorId: 1, actorValid: false, enemyHp: 50, enemyIndex: 0, enemyValid: false, switchId: 1,
                  switchValid: false, turnA: 0, turnB: 0, turnEnding: false, turnValid: false };
        Object.keys(cond).forEach(function (k) { c[k] = cond[k]; });
        return { conditions: c, span: span, list: list.concat([cmd(0)]) };
    }
    function whenBossFalls(hp, list) { return pageOf({ enemyValid: true, enemyHp: hp }, 0, list); }
    function onDifficulty(test, command) { return [cmd(111, 0, [12, test]), command, cmd(0, 1), cmd(412, 0)]; }
    function bossPages(key) {
        switch (key) {
            case 'b_cargill': return [
                pageOf({ turnValid: true }, 1, [cmd(333, 0, [1, 0, 41]), cmd(333, 0, [2, 0, 41]), cmd(333, 0, [1, 0, 42]), cmd(333, 0, [2, 0, 42])]
                    .concat(onDifficulty('Prison.easyMode()', cmd(332, 1, [3, 1, 0, 40])))
                    .concat(onDifficulty('Prison.normalMode()', cmd(332, 1, [3, 1, 0, 20])))
                    .concat(onDifficulty('Prison.hardMode()', cmd(313, 1, [0, 1, 0, 11])))
                    .concat([script('Karryn.addHornyState();')])),
                whenBossFalls(0, [cmd(333, 0, [1, 1, 41]), cmd(333, 0, [2, 1, 41]), cmd(333, 0, [1, 1, 42]), cmd(333, 0, [2, 1, 42]), cmd(339, 0, [0, 3, 3, -2])])
            ];
            case 'b_aron': return [
                whenBossFalls(0, [cmd(331, 0, [-1, 1, 0, 9999, true])]),
                whenBossFalls(34, [script('$gameParty._aronCallLimit += 2;')])
            ];
            case 'b_noinim': return [whenBossFalls(0, [cmd(331, 0, [-1, 1, 0, 9999, true])])];
        }
        return [];
    }
    function floorConstant(floor) {
        return [PRISON_LEVEL_IS_LEVEL_OUTSIDE, PRISON_LEVEL_IS_LEVEL_ONE, PRISON_LEVEL_IS_LEVEL_TWO,
                PRISON_LEVEL_IS_LEVEL_THREE, PRISON_LEVEL_IS_LEVEL_FOUR, PRISON_LEVEL_IS_LEVEL_FIVE][floor];
    }
    function bossOfTroop(troopId) {
        var troop = troopId >= TROOP_BASE && troopId < TROOP_BASE + MAX_ROUNDS && $dataTroops[troopId];
        if (!troop) return null;
        return TYPES.filter(function (t) {
            return t.boss && troop.members.some(function (m) { return m.enemyId === t.boss; });
        })[0] || null;
    }
    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function (troopId) {
        if (V.active && !V.job) {
            var boss = bossOfTroop(troopId);
            $gameParty._currentPrisonLevel = boss ? floorConstant(boss.floor) : V.homeFloor;
            $gameSwitches.setValue(SWITCH_POST_CAPTAIN_INTERMISSION_ID, boss && boss.key === 'b_yasu' ? true : V.homeIntermission);
        }
        return _troopSetup.apply(this, arguments);
    };
    Object.keys(Game_Actor.prototype).forEach(function (name) {
        var area = /(Mouth|Boobs|Pussy|Butt|Cock)DesireRequirement$/.exec(name);
        if (!area) return;
        var original = Game_Actor.prototype[name];
        Game_Actor.prototype[name] = function () {
            var need = original.apply(this, arguments);
            return V.active ? Math.min(need, this['max' + area[1] + 'Desire']) : need;
        };
    });
    var SEX_SKILL_GATES = ['karrynKissSkillPassiveRequirement', 'karrynCockStareSkillPassiveRequirement',
        'karrynCockPetSkillPassiveRequirement', 'karrynHandjobSkillPassiveRequirement', 'karrynRimjobSkillPassiveRequirement',
        'karrynFootjobSkillPassiveRequirement', 'karrynBlowjobSkillPassiveRequirement', 'karrynTittyFuckSkillPassiveRequirement',
        'karrynPussySexSkillPassiveRequirement', 'karrynAnalSexSkillPassiveRequirement',
        'showEval_openPleasure', 'showEval_giveUp', 'showEval_surrender', 'showEval_karrynFlaunt',
        'showEval_mbTouchPussy_penisDildo', 'showEval_mbLickHalberd', 'showEval_mbTittyfuckHalberd', 'showEval_gloryMbPussyToy',
        'showEval_trainerPullShorts', 'showEval_trainerDemonstrate', 'customReq_trainerDemonstrate', 'customReq_trainerKiss'];
    var insideSexGate = 0;
    var _hasPassive = Game_Actor.prototype.hasPassive;
    Game_Actor.prototype.hasPassive = function (skillId) {
        return insideSexGate > 0 || _hasPassive.call(this, skillId);
    };
    SEX_SKILL_GATES.forEach(function (name) {
        var original = Game_Actor.prototype[name];
        if (!original) return console.warn('[W.E.T] Virtual: no existe ' + name);
        Game_Actor.prototype[name] = function () {
            if (!V.active) return original.apply(this, arguments);
            insideSexGate++;
            try { return original.apply(this, arguments); } finally { insideSexGate--; }
        };
    });

    var _postBattleCleanup = Game_Party.prototype.postBattleCleanup;
    Game_Party.prototype.postBattleCleanup = function () {
        if (V.active && !V.job) this._currentPrisonLevel = V.homeFloor;
        return _postBattleCleanup.apply(this, arguments);
    };
    function battleCommands(troopId, noEscape) {
        return [cmd(301, 0, [0, troopId, !noEscape, true]), cmd(601), cmd(0, 1), cmd(602), cmd(0, 1), cmd(603), cmd(0, 1), cmd(604)];
    }

    V.fightList = function () {
        var cfg = config(), list = [script('WET.Virtual.begin();')], job = jobOf(cfg);
        if (job) {
            list.push(script('WET.Virtual.jobValues(false);'));
            if (job.setTime) list.push(script('$gameParty.' + job.setTime + '(' + cur(cfg).time + ');'));
            list.push(script('Prison.' + job.setup + '();'));
            list.push(script('WET.Virtual.jobValues(true);'));
            list = list.concat(battleCommands(constant(job.troop), true));
        } else if (cfg.start !== START_DEFEAT) {
            var ids = buildTroops(cfg), boss = hasBoss(cfg);
            list.push(script(boss ? 'Prison.preBossBattleSetup();' : 'Prison.preBattleSetup();'));
            list.push(script('WET.Virtual.setBack(WET.Virtual.backName);'));
            if (cfg.night) list.push(script('$gameParty._nightBattle = true;'));
            if (ids.length > 1) list.push(script('$gameSystem.setConsBattlesRem([' + ids.slice(1).join(',') + ']);'));
            list = list.concat(battleCommands(ids[0], boss));
        }
        list.push(script('WET.Virtual.afterFight(this);'));
        list.push(cmd(0));
        return list;
    };

    function defeatList(defeat) {
        var back = config().back === 'random' ? defeat.back : JSON.stringify(V.backName);
        return [script('Prison.' + defeat.setup + '();'),
                script('WET.Virtual.setBack(' + back + ');')]
            .concat(battleCommands(constant(defeat.troop)))
            .concat([script('WET.Virtual.finish(this);'), cmd(0)]);
    }

    function snapshot() {
        var getName = JsonEx._getConstructorName;
        JsonEx._getConstructorName = function (value) {
            if (value.constructor) return getName.call(this, value);
            console.warn('[W.E.T] Virtual: objeto sin constructor en la copia', Object.keys(value).slice(0, 8));
            return 'Object';
        };
        try {
            return JsonEx.stringify({ actors: $gameActors, party: $gameParty, switches: $gameSwitches, variables: $gameVariables,
                                      selfSwitches: $gameSelfSwitches, system: $gameSystem, screen: $gameScreen });
        } finally {
            JsonEx._getConstructorName = getName;
        }
    }
    function restore(text) {
        var s = JsonEx.parse(text);
        $gameActors = s.actors;
        $gameParty = s.party;
        $gameSwitches = s.switches;
        $gameVariables = s.variables;
        $gameSelfSwitches = s.selfSwitches;
        $gameSystem = s.system;
        $gameScreen = s.screen;
    }

    V.begin = function () {
        var cfg = config();
        V.saved = snapshot();
        V.homeFloor = $gameParty._currentPrisonLevel;
        V.homeIntermission = $gameSwitches.value(SWITCH_POST_CAPTAIN_INTERMISSION_ID);
        V.defeat = validDefeat(cfg);
        V.types = chosenTypes(cfg);
        V.job = jobOf(cfg);
        V.jobCounts = V.job ? cur(cfg).counts : null;
        V.start = V.job ? 0 : cfg.start;
        V.bgm = AudioManager.saveBgm();
        V.back = [$gameMap._battleback1Name, $gameMap._battleback2Name];
        V.dataBack = [$dataMap.battleback1Name, $dataMap.battleback2Name];
        V.active = true;
        V.startPending = true;
        V.inDefeat = false;
        var list = backgrounds(), a = $gameActors.actor(ACTOR_KARRYN_ID);
        if (V.job) V.backName = null;
        else setBack(cfg.back === 'random' || !list.has[cfg.back]
            ? list.random[Math.randomInt(list.random.length)] : cfg.back);
        if (cfg.slut >= 0) a.setSlutLvl(cfg.slut);
        a.refreshSlutLvlStageVariables_General();
        $gameScreen.erasePicture(1);
        WET.Nami.hide();
        $gameScreen.hideMapInfo();
    };

    V.afterFight = function (interpreter) {
        var lost = $gameSwitches.value(SWITCH_DEFEATED_ID);
        if (V.defeat && (V.start === START_DEFEAT || lost)) {
            V.inDefeat = true;
            V.startPending = true;
            $gameParty._nightBattle = false;
            interpreter.setupChild(defeatList(V.defeat), interpreter._eventId);
            return;
        }
        V.finish(interpreter);
    };

    V.finish = function (interpreter) {
        V.active = false;
        V.startPending = false;
        BattleManager._mapBgm = null;
        restore(V.saved);
        V.saved = null;
        V.backName = null;
        $dataMap.battleback1Name = V.dataBack[0];
        $dataMap.battleback2Name = V.dataBack[1];
        $gameMap.changeBattleback(V.back[0], V.back[1]);
        BattleManager._battleback1Name = '';
        BattleManager._battleback2Name = '';
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        a.refresh();
        $gamePlayer.refresh();
        $gameMap.requestRefresh();
        $gameScreen.setMapInfoRefreshNeeded();
        AudioManager.playBgm(V.bgm);
        interpreter.setupChild([cmd(117, 0, [10]), script('Karryn.emoteMapPose();'), cmd(0)], interpreter._eventId);
    };

    ['performAutosave', 'backupAutosave', 'save'].forEach(function (name) {
        var orig = StorageManager[name];
        if (!orig) return;
        StorageManager[name] = function () {
            if (V.active) return;
            return orig.apply(this, arguments);
        };
    });
    var _saveGame = DataManager.saveGame;
    DataManager.saveGame = function () {
        if (V.active) return true;
        return _saveGame.apply(this, arguments);
    };

    var _startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _startBattle.apply(this, arguments);
        if (!V.active || !V.startPending) return;
        V.startPending = false;
        var a = $gameActors.actor(ACTOR_KARRYN_ID), cfg = config();
        DESIRES.forEach(function (d) {
            var pct = cfg.desire[d.key];
            if (!(pct >= 0)) return;
            if (d.pleasure) a.setPleasure(a.orgasmPoint() * pct / 100);
            else a['set' + d.cap + 'Desire'](a['max' + d.cap + 'Desire'] * pct / 100, false);
        });
        var juice = a.getBodyLiquid(BodyLiquidId.PUSSY_JUICE);
        if (cfg.desire.pussy >= 0 && a.pussyDesire >= a.pussySexPussyDesireRequirement(true)) {
            juice.amount = Math.max(juice.amount, LIQUID_PUSSY_WET_STAGE_ONE);
        }
        if (V.inDefeat) return;
        if (V.start === 1 || V.start === 3) a.setHp(0);
        if (V.start === 2 || V.start === 3) a.setMp(0);
    };

    var _playBattleBgm = BattleManager.playBattleBgm;
    BattleManager.playBattleBgm = function () {
        _playBattleBgm.apply(this, arguments);
        if (!V.active || !$gameParty.isNightBattle() || !Karryn.isInCombatPose()) return;
        var slutty = Karryn.getMapReactionScore() >= VAR_DEF_RS_LV2_REQ;
        AudioManager.playBgm({ name: slutty ? BM_NIGHT_BATTLE_SLUTTY_BGM_NAME : BM_NIGHT_BATTLE_NORMAL_BGM_NAME, pan: 0, pitch: 100,
                               volume: slutty ? BM_NIGHT_BATTLE_SLUTTY_BGM_VOLUME : BM_NIGHT_BATTLE_NORMAL_BGM_VOLUME, pos: 0 });
    };

    var _poseBacks = Game_Actor.prototype.setPoseBattlebacks;
    Game_Actor.prototype.setPoseBattlebacks = function () {
        if (V.active && V.backName) {
            $dataMap.battleback1Name = V.backName;
            $dataMap.battleback2Name = back2();
            if (!(backgrounds().has[V.backName + '_close'] && backgrounds().has[V.backName + '_far'])) {
                if (!BattleManager._spriteset) return;
                $gameMap.changeBattleback(V.backName, back2());
                BattleManager.changeBattleback(V.backName, back2());
                return;
            }
        }
        return _poseBacks.apply(this, arguments);
    };
    var _back1Name = Spriteset_Battle.prototype.battleback1Name;
    Spriteset_Battle.prototype.battleback1Name = function () {
        return _back1Name.apply(this, arguments) || (V.active && V.backName) || '';
    };
    var _back2Name = Spriteset_Battle.prototype.battleback2Name;
    Spriteset_Battle.prototype.battleback2Name = function () {
        return _back2Name.apply(this, arguments) || (V.active && back2()) || '';
    };

    DEFEATS.forEach(function (d) {
        if (!d.fn) return;
        var orig = Game_Party.prototype[d.fn];
        Game_Party.prototype[d.fn] = function () {
            if (V.active && V.defeat === d) {
                var ids = d.ids.filter(function (id) {
                    return $dataEnemies[id] && V.types.indexOf($dataEnemies[id].dataEnemyType) >= 0;
                });
                if (ids.length) return ids;
            }
            return orig.apply(this, arguments);
        };
    });

    function pickCustomer(job) {
        var list = [];
        Object.keys(V.jobCounts).forEach(function (k) {
            for (var i = 0; i < V.jobCounts[k]; i++) list.push(k);
        });
        var ids = job.pool[list[Math.randomInt(list.length)]];
        return ids[Math.randomInt(ids.length)];
    }
    function isActiveJob(job) { return V.active && V.job === job && !V.inDefeat && V.jobCounts; }
    JOB_ORDER.forEach(function (key) {
        var job = JOBS[key], valid = Game_Troop.prototype[job.valid];
        Game_Troop.prototype[job.valid] = function () {
            return isActiveJob(job) ? pickCustomer(job) : valid.apply(this, arguments);
        };
        if (!job.start) return;
        var start = Game_Troop.prototype[job.start];
        Game_Troop.prototype[job.start] = function () {
            if (!isActiveJob(job)) return start.apply(this, arguments);
            var out = [];
            Object.keys(V.jobCounts).forEach(function (k) {
                for (var i = 0; i < V.jobCounts[k]; i++) {
                    var ids = job.pool[k];
                    out.push(ids[Math.randomInt(ids.length)]);
                }
            });
            return out.slice(0, job.seats);
        };
    });
    var _gloryLimit = Game_Troop.prototype.calculateGloryGuestsSpawnLimit;
    Game_Troop.prototype.calculateGloryGuestsSpawnLimit = function () {
        _gloryLimit.apply(this, arguments);
        if (isActiveJob(JOBS.glo)) this._gloryGuestsSpawnLimit = total(V.jobCounts);
    };

    V.jobValues = function (after) {
        var job = V.job, s = cur(), p = $gameParty;
        (job.values || []).forEach(function (d) {
            var v = s.values && s.values[d.key];
            if (!d.set || !(v >= 0) || !!d.after !== after) return;
            p[d.set](v);
            p[d.field] = v;
        });
    };
    function jobValue(key) {
        var s = cur();
        return s.values && s.values[key] >= 0 ? s.values[key] : -1;
    }
    function noArrivals(job) { return isActiveJob(job) && cur().noArrivals; }

    [[JOBS.bar, 'waitressBattle_spawnCustomer'], [JOBS.rec, 'receptionistBattle_spawnVisitor']].forEach(function (pair) {
        var orig = Game_Troop.prototype[pair[1]];
        Game_Troop.prototype[pair[1]] = function () {
            if (noArrivals(pair[0])) return false;
            return orig.apply(this, arguments);
        };
    });
    var _setupStripper = Game_Troop.prototype.setupStripperBattle;
    Game_Troop.prototype.setupStripperBattle = function () {
        _setupStripper.apply(this, arguments);
        if (noArrivals(JOBS.str)) this._stripClubPatronsSpawnLimit = this._stripClubPatronsSpawnedCount;
    };
    var _setupTrainer = Game_Troop.prototype.setupTrainerBattle;
    Game_Troop.prototype.setupTrainerBattle = function () {
        _setupTrainer.apply(this, arguments);
        if (noArrivals(JOBS.tra)) this._gymGoersSpawnLimit = this._gymGoersSpawnedCount;
    };

    var GOBLIN_SCORE = { 1: 0, 2: 30, 3: 50 };
    var _setupReception = Game_Troop.prototype.setupReceptionistBattle;
    Game_Troop.prototype.setupReceptionistBattle = function () {
        _setupReception.apply(this, arguments);
        if (!isActiveJob(JOBS.rec)) return;
        var totalGoblins = jobValue('goblinsTotal');
        if (totalGoblins >= 0) this._goblins_spawned_max = totalGoblins;
        if (jobValue('goblinsAtOnce') === 0) this._goblins_spawned_max = 0;
    };
    var _spawnGoblin = Game_Troop.prototype.receptionistBattle_spawnGoblin;
    Game_Troop.prototype.receptionistBattle_spawnGoblin = function () {
        var atOnce = isActiveJob(JOBS.rec) ? jobValue('goblinsAtOnce') : -1;
        if (atOnce < 1) return _spawnGoblin.apply(this, arguments);
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        a.reactionScore_enemyGoblinPassive = function () { return GOBLIN_SCORE[atOnce]; };
        try { return _spawnGoblin.apply(this, arguments); } finally { delete a.reactionScore_enemyGoblinPassive; }
    };

    function subclass(Parent, body) {
        function Win() { this.initialize.apply(this, arguments); }
        Win.prototype = Object.create(Parent.prototype);
        Win.prototype.constructor = Win;
        Win.prototype.loadWindowskin = function () { this.windowskin = ImageManager.loadSystem('Window_Shop_Nami'); };
        Object.keys(body).forEach(function (k) { Win.prototype[k] = body[k]; });
        return Win;
    }
    var W_LEFT = 800, H_TITLE = 76;

    var Window_VirtualTitle = subclass(Window_Base, {
        initialize: function () {
            Window_Base.prototype.initialize.call(this, 0, 0, W_LEFT, H_TITLE);
            this.drawTextEx('\\WC[#ff7ad9,#b36bff]Virtual Combat [Gallery]\\WC[0]', 0, 0);
        }
    });

    var Window_VirtualList = subclass(Window_Selectable, {
        initialize: function (x, y, width, height) {
            Window_Selectable.prototype.initialize.call(this, x, y, width, height);
            this.setMode();
        },
        setMode: function () {
            var desires = DESIRES.map(function (d) { return { kind: 'desire', desire: d, helpText: d.help }; });
            var job = jobOf();
            if (job) {
                var help = job.limit ? 'guests' : 'customers';
                var first = [{ kind: 'slut' }].concat(job.time ? [{ kind: 'time' }] : []).concat([{ kind: 'defeat' }])
                    .concat((job.values || []).map(function (d) { return { kind: 'value', def: d, helpText: d.help }; }))
                    .concat(job.arrivals ? [{ kind: 'arrivals' }] : []);
                this._rows = first.concat(desires).concat(Object.keys(job.pool).map(function (k) {
                    return { kind: 'type', help: help, type: { key: k, label: VISITOR_LABEL[k] || typeOf(k).label } };
                })).concat([{ kind: 'go' }]);
            } else {
                this._rows = [{ kind: 'slut' }, { kind: 'rounds' }, { kind: 'start' }, { kind: 'defeat' }, { kind: 'back' }, { kind: 'night' }]
                    .concat(desires)
                    .concat(TYPES.map(function (t) { return { kind: 'type', type: t }; }))
                    .concat([{ kind: 'go' }]);
            }
            this.refresh();
            this.select(0);
        },
        lineHeight: function () { return 44; },
        standardFontSize: function () { return 26; },
        maxItems: function () { return this._rows ? this._rows.length : 0; },
        currentRow: function () { return this._rows ? this._rows[this.index()] : null; },
        valueText: function (r) {
            var cfg = config();
            switch (r.kind) {
                case 'slut': return cfg.slut < 0 ? 'Current (' + Karryn.slutLvl + ')' : String(cfg.slut);
                case 'rounds': return String(cfg.rounds);
                case 'start': return STARTS[cfg.start];
                case 'defeat': var d = validDefeat(cfg); return d ? d.label : 'None';
                case 'back': return cfg.back === 'random' ? 'Random' : cfg.back;
                case 'night': return cfg.night ? 'On' : 'Off';
                case 'desire': var p = cfg.desire[r.desire.key]; return p >= 0 ? p + '%' : 'Normal';
                case 'time': return cur(cfg).time + ' min';
                case 'value': var vals = cur(cfg).values || {}; return vals[r.def.key] >= 0 ? String(vals[r.def.key]) : 'Normal';
                case 'arrivals': return cur(cfg).noArrivals ? 'None' : 'Normal';
                case 'type': return String(cur(cfg).counts[r.type.key] || 0);
            }
            return '';
        },
        labelText: function (r) {
            switch (r.kind) {
                case 'slut': return 'Slut Level';
                case 'rounds': return 'Rounds';
                case 'start': return 'Start';
                case 'defeat': return 'Defeat Scene';
                case 'back': return 'Background';
                case 'night': return 'Night Battle';
                case 'time': return 'Shift Length';
                case 'value': return r.def.label;
                case 'arrivals': return 'New Arrivals';
                case 'desire': return r.desire.label;
                case 'type': return r.type.label;
                case 'go': return 'Begin Simulation';
            }
        },
        drawItem: function (index) {
            var r = this._rows[index], rect = this.itemRectForText(index);
            if (r.kind === 'go') {
                this.changePaintOpacity(!V.startProblem(config()));
                this.changeTextColor('#ffcf4d');
                this.drawText(this.labelText(r), rect.x, rect.y, rect.width, 'center');
                this.changePaintOpacity(true);
                this.resetTextColor();
                return;
            }
            this.changeTextColor(r.kind === 'type' ? this.normalColor() : '#ff9fdc');
            this.drawText(this.labelText(r), rect.x + 10, rect.y, rect.width / 2);
            this.resetTextColor();
            this.drawText(WET.trLine('◀ ' + WET.tr(this.valueText(r)) + ' ▶'), rect.x, rect.y, rect.width - 10, 'right');
        },
        adjust: function (dir) {
            var r = this.currentRow(), cfg = config();
            switch (r.kind) {
                case 'slut':
                    if (cfg.slut < 0) cfg.slut = dir > 0 ? 0 : SLUT_MAX;
                    else {
                        var nextSlut = cfg.slut + dir * SLUT_STEP;
                        cfg.slut = nextSlut < 0 || nextSlut > SLUT_MAX ? -1 : nextSlut;
                    }
                    break;
                case 'night': cfg.night = !cfg.night; break;
                case 'back':
                    var backs = ['random'].concat(backgrounds().all), here = backs.indexOf(cfg.back);
                    cfg.back = backs[(here + dir + backs.length) % backs.length];
                    break;
                case 'desire':
                    var dk = r.desire.key, pct = cfg.desire[dk];
                    if (!(pct >= 0)) cfg.desire[dk] = dir > 0 ? 0 : 100;
                    else {
                        var nextPct = pct + dir * DESIRE_STEP;
                        cfg.desire[dk] = nextPct < 0 || nextPct > 100 ? -1 : nextPct;
                    }
                    break;
                case 'rounds':
                    cfg.rounds = (cfg.rounds - 1 + dir + MAX_ROUNDS) % MAX_ROUNDS + 1;
                    fitToRounds(cfg);
                    break;
                case 'start': cfg.start = (cfg.start + dir + STARTS.length) % STARTS.length; break;
                case 'value':
                    var sv = cur(cfg), vk = r.def.key;
                    if (!sv.values) sv.values = {};
                    if (!(sv.values[vk] >= 0)) sv.values[vk] = dir > 0 ? 0 : r.def.max;
                    else {
                        var nv = sv.values[vk] + dir;
                        sv.values[vk] = nv < 0 || nv > r.def.max ? -1 : nv;
                    }
                    break;
                case 'arrivals': cur(cfg).noArrivals = !cur(cfg).noArrivals; break;
                case 'time':
                    var times = jobOf(cfg).time, tAt = times.indexOf(cur(cfg).time);
                    cur(cfg).time = times[(tAt + dir + times.length) % times.length];
                    break;
                case 'defeat':
                    var list = V.defeatOptions(cfg).slice();
                    if (jobOf(cfg) || cfg.start !== START_DEFEAT) list.unshift(null);
                    if (!list.length) { SoundManager.playBuzzer(); return; }
                    var at = list.indexOf(validDefeat(cfg));
                    var next = list[(at + dir + list.length) % list.length];
                    cur(cfg).defeat = next ? next.key : null;
                    break;
                case 'type':
                    var key = r.type.key, s = cur(cfg), now = s.counts[key] || 0, j = jobOf(cfg);
                    if (dir < 0 && now === 0) { SoundManager.playBuzzer(); return; }
                    var full;
                    if (j) full = total(s.counts) >= j.seats;
                    else {
                        var more = Object.assign({}, s.counts);
                        more[key] = now + 1;
                        full = !packRounds(more, cfg.rounds) || (r.type.boss && now >= 1);
                    }
                    if (dir > 0 && full) { SoundManager.playBuzzer(); return; }
                    s.counts[key] = now + dir;
                    break;
                default: return;
            }
            SoundManager.playCursor();
            this.refresh();
            this.updateHelp();
        },
        cursorRight: function () { this.adjust(1); },
        cursorLeft: function () { this.adjust(-1); },
        updateHelp: function () { if (this._helpWindow && this.currentRow()) this._helpWindow.setRow(this.currentRow()); }
    });

    var HELP = {
        slut: 'Karryn fights with this Slut Level. Current is her real one. It goes back to normal afterwards.',
        back: 'Where the fight takes place. Random picks one of these rooms.',
        night: 'A fight after lights out, with night music and a darker cell.',
        desire: 'Starting desire, as a percentage of her maximum. Normal leaves it as usual.',
        rounds: 'How many waves she faces. Your enemies are shared out between them, 6 rows per wave.',
        start: 'How Karryn begins: rested, drained, or already beaten.',
        defeat: 'What happens if she loses. Only scenes that fit your enemies are listed.',
        type: 'Enemies per wave. Large ones take up more room, up to 6 rows.',
        time: 'How long the shift lasts.',
        customers: 'Who is here when the shift starts. Unless you turn off New Arrivals, more of the same will come.',
        arrivals: 'Normal: more people keep coming during the shift. None: only the ones you picked.',
        guests: 'How many guests will come in total, and who they are.',
        mode: 'A straight fight, or one of the jobs? Nothing counts in here, so have fun.',
        go: 'Nothing that happens in there counts. Your record stays clean.'
    };
    var Window_VirtualModes = subclass(Window_Command, {
        windowWidth: function () { return W_LEFT; },
        numVisibleRows: function () { return JOB_ORDER.length + 1; },
        makeCommandList: function () {
            var self = this;
            this.addCommand('Combat', 'combat');
            JOB_ORDER.forEach(function (key) { self.addCommand(JOBS[key].label, key); });
        }
    });
    var Window_VirtualHelp = subclass(Window_Base, {
        initialize: function (x, y, width, height) {
            Window_Base.prototype.initialize.call(this, x, y, width, height);
        },
        lineHeight: function () { return 30; },
        standardFontSize: function () { return 22; },
        refresh: function () { if (this._row) this.setRow(this._row); },
        setRow: function (row) {
            this._row = row;
            var problem = row.kind === 'go' ? V.startProblem(config()) : null;
            var cfg = config(), text = problem || row.helpText || HELP[row.help || row.kind];
            if (row.kind === 'type' && !jobOf(cfg)) {
                text = (row.type.boss ? 'One of each, in a round of their own, without their story events. ' : 'Enemies in total, across all rounds. ') +
                    'Rows used: ' + usedRows(cfg) + ' of ' + MAX_ROWS * cfg.rounds + '.';
            }
            text = WET.tr(text);
            if (text === this._text) return;
            this._text = text;
            this.createContents();
            this.changeTextColor('#8fe05a');
            this.drawText('Nami', 0, 0, this.contentsWidth());
            this.resetTextColor();
            var self = this, line = '', y = this.lineHeight();
            String(text).split(' ').forEach(function (word) {
                var next = line ? line + ' ' + word : word;
                if (line && self.textWidth(next) > self.contentsWidth()) {
                    self.drawText(WET.trLine(line), 0, y, self.contentsWidth());
                    y += self.lineHeight();
                    line = word;
                } else line = next;
            });
            if (line) this.drawText(WET.trLine(line), 0, y, this.contentsWidth());
        }
    });

    function Scene_WetVirtual() { this.initialize.apply(this, arguments); }
    Scene_WetVirtual.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetVirtual.prototype.constructor = Scene_WetVirtual;
    Scene_WetVirtual.prototype.createBackground = function () {
        var bg = new Bitmap(Graphics.boxWidth, Graphics.boxHeight);
        bg.gradientFillRect(0, 0, bg.width, bg.height, '#2a0a1e', '#120614', true);
        this._backgroundSprite = new Sprite(bg);
        this.addChild(this._backgroundSprite);
    };
    Scene_WetVirtual.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        WET.Nami.set({ eyes: 'default', eyebrows: 'relax', mouth: 'smile', glasses: 'white' });
        var nami = new Sprite(WET.Nami.bitmap());
        nami.x = 750;
        nami.y = 34;
        this.addChildAt(nami, this.children.indexOf(this._windowLayer));
        var h = Graphics.boxHeight, w = Graphics.boxWidth;
        this.addWindow(new Window_VirtualTitle());
        this._list = new Window_VirtualList(0, H_TITLE, W_LEFT, h - H_TITLE);
        this._list.setHandler('ok', this.onOk.bind(this));
        this._list.setHandler('cancel', this.onListCancel.bind(this));
        this._list.hide();
        this._list.deactivate();
        this.addWindow(this._list);
        this._modes = new Window_VirtualModes(0, H_TITLE);
        ['combat'].concat(JOB_ORDER).forEach(function (key) { this._modes.setHandler(key, this.onMode.bind(this)); }, this);
        this._modes.setHandler('cancel', this.popScene.bind(this));
        this.addWindow(this._modes);
        this._help = new Window_VirtualHelp(W_LEFT + 20, h - 160, w - W_LEFT - 20, 160);
        this.addWindow(this._help);
        this._list.setHelpWindow(this._help);
        this._preview = new Sprite();
        this._preview.x = W_LEFT + 20;
        this._preview.y = 20;
        this._preview.visible = false;
        this.addChild(this._preview);
    };
    Scene_WetVirtual.prototype.update = function () {
        Scene_MenuBase.prototype.update.call(this);
        WET.Nami.updateBlink();
        if (this._modes.active) this._help.setRow({ kind: 'mode' });
        var row = this._list.visible ? this._list.currentRow() : null, back = config().back;
        var show = !!row && row.kind === 'back' && back !== 'random';
        this._preview.visible = show;
        if (show && this._previewName !== back) {
            this._previewName = back;
            var sprite = this._preview, width = Graphics.boxWidth - W_LEFT - 40;
            var bitmap = ImageManager.loadBattleback1(back);
            sprite.bitmap = bitmap;
            bitmap.addLoadListener(function () {
                var k = width / Math.max(1, bitmap.width);
                sprite.scale.x = k;
                sprite.scale.y = k;
            });
        }
    };
    Scene_WetVirtual.prototype.onMode = function () {
        config().mode = this._modes.currentSymbol();
        this._modes.hide();
        this._modes.deactivate();
        this._list.setMode();
        this._list.show();
        this._list.activate();
        this._list.updateHelp();
    };
    Scene_WetVirtual.prototype.onListCancel = function () {
        this._list.hide();
        this._list.deactivate();
        this._modes.show();
        this._modes.activate();
    };
    Scene_WetVirtual.prototype.onOk = function () {
        var row = this._list.currentRow();
        if (row.kind !== 'go') {
            this._list.adjust(1);
            this._list.activate();
            return;
        }
        if (V.startProblem(config())) {
            SoundManager.playBuzzer();
            this._list.activate();
            return;
        }
        V.ready = true;
        this.popScene();
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        if (command !== 'WET_Virtual') return _pluginCommand.apply(this, arguments);
        var word = String(args[0] || '').toLowerCase();
        if (word === 'setup') {
            V.ready = false;
            SceneManager.push(Scene_WetVirtual);
        } else if (word === 'run' && V.ready) {
            V.ready = false;
            this.setupChild(V.fightList(), this._eventId);
        }
    };
})();
