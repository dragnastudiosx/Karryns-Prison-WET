// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var Debug = WET.Debug = { noclip: false, fast: false, posInfo: false, regions: false };

    var LAYOUT = { x: 24, width: 672, gap: 12, fontSize: 24, lineHeight: 36, padding: 16, infoLines: 6, commandRows: 10, helpLines: 2 };

    function useCompactFont(proto) {
        proto.standardFontSize = function () { return LAYOUT.fontSize; };
        proto.lineHeight = function () { return LAYOUT.lineHeight; };
        proto.standardPadding = function () { return LAYOUT.padding; };
    }
    function fittingHeight(lines) { return lines * LAYOUT.lineHeight + LAYOUT.padding * 2; }
    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function onOff(v) { return v ? 'ON' : 'OFF'; }

    var NIGHT_NAMES = ['Auto', 'Forced ON', 'Forced OFF'];
    var _nightScore = Game_Actor.prototype.calculateNightModeScore;
    Game_Actor.prototype.calculateNightModeScore = function () {
        if (Debug.night === 1) return 999;
        if (Debug.night === 2) return -999;
        return _nightScore.apply(this, arguments);
    };
    var _nightClothes = Game_Actor.prototype.isWearingValidNightModeClothes;
    Game_Actor.prototype.isWearingValidNightModeClothes = function () {
        return Debug.night === 1 || Debug.night === 2 || _nightClothes.apply(this, arguments);
    };

    Debug.floor = 1;
    var FLOOR_WORDS = ['One', 'Two', 'Three', 'Four', 'Five'];
    function floorStatus(n) {
        var w = FLOOR_WORDS[n - 1], p = $gameParty;
        if (p['prisonLevel' + w + 'IsAnarchy']()) return 'Anarchy';
        if (p['prisonLevel' + w + 'IsRioting']()) return 'Rioting';
        if (p['prisonLevel' + w + 'IsSubjugated']()) return 'Subjugated';
        return 'Unknown';
    }
    function setFloor(n, what) {
        var w = FLOOR_WORDS[n - 1], p = $gameParty;
        if (what === 'riot') {
            Debug.forcingRiot = true;
            try {
                if (n === 5 || !p['riotOutbreakPrisonLevel' + w]) p['setPrisonLevel' + w + 'Riot']();
                else { p['setPrisonLevel' + w + 'Subjugated'](); p['riotOutbreakPrisonLevel' + w](); }
            } finally { Debug.forcingRiot = false; }
        } else if (what === 'anarchy') p['setPrisonLevel' + w + 'Anarchy']();
        else p['setPrisonLevel' + w + 'Subjugated']();
        $gameMap.requestRefresh();
        return 'Level ' + n + ': ' + floorStatus(n) + '. Change map to see the inmates.';
    }
    function refreshKarryn() {
        var a = karryn();
        a.setCacheChanged();
        $gameScreen.setMapInfoRefreshNeeded();
        if (a.refreshNightModeSettings) a.refreshNightModeSettings();
    }

    var BARN_KINDS = ['dog', 'pig', 'horse', 'mixed'];
    function devStat(symbol, name, key, max) {
        return {
            symbol: symbol, dev: { key: key, max: max },
            label: function () { var t = WET.Stable.stall(Debug.stall || WET._lastStallIndex || 1); t = t && t.token; return '  ' + name + ': ' + (t ? (t[key] || 0) + '/' + max() : '—'); },
            help: name + ' of the creature. OK / W: +1, Q: -1 (wraps around).',
            run: function () { return Debug.devChange(symbol, 1); }
        };
    }
    function edictPoints(a) { return a.stsAsp() + (a._storedEdictPoints || 0); }

    var HUMAN = ['prisoner', 'thug', 'nerd', 'rogue', 'homeless'];
    var BATTLE_GROUPS = [
        { name: 'Mixed', parts: [HUMAN.concat(['goblin', 'orc', 'lizardman', 'slime', 'werewolf', 'yeti'])] },
        { name: 'Humans', parts: [HUMAN] },
        { name: 'Goblins', parts: [['goblin']] },
        { name: 'Orcs', parts: [['orc']] },
        { name: 'Lizardmen', parts: [['lizardman']] },
        { name: 'Slimes', parts: [['slime']] },
        { name: 'Werewolves & Yetis', parts: [['werewolf', 'yeti']] },
        { name: 'Humans + Goblins', parts: [HUMAN, ['goblin']] },
        { name: 'Humans + Orcs', parts: [HUMAN, ['orc']] },
        { name: 'Humans + Lizardmen', parts: [HUMAN, ['lizardman']] }
    ];
    Debug.BATTLE_GROUPS = BATTLE_GROUPS;
    var DEBUG_TROOP_ID = 406;
    var TROOP_PAGES_FROM = 23;
    var FUTA_MODES = [null, 0, 1, 2];
    var FUTA_MODE_NAMES = { 'null': 'Edicts', '0': 'Off', '1': 'Inmates (30%)', '2': 'Takeover' };
    function battleGroup() { return BATTLE_GROUPS[Debug.battleGroup || 0]; }
    function futaModeName() { return FUTA_MODE_NAMES[String(Debug.futaMode == null ? null : Debug.futaMode)]; }

    function enemyPool(types) {
        return $dataEnemies.filter(function (e) {
            return e && e.id >= 10 && e.battlerName && !/^-/.test(e.name) && types.indexOf(e.dataEnemyType) >= 0 &&
                !e.wetFuta && !e.wetBarn &&
                !/test|defeated|subject/i.test(e.name) && !(e.hasTag && e.hasTag(TAG_UNIQUE_ENEMY));
        });
    }

    Debug.randomMembers = function (group) {
        var pools = group.parts.map(enemyPool);
        var want = 3 + Math.randomInt(2), members = [], rows = 0;
        for (var tries = 0; members.length < want && tries < 50; tries++) {
            var pool = pools[members.length % pools.length];
            if (!pool.length) continue;
            var e = pool[Math.randomInt(pool.length)];
            var h = e.dataRowHeight || 1;
            if (rows + h > TROOP_NORMAL_BATTLE_MAX_SIZE) continue;
            members.push({ enemyId: e.id, x: 0, y: 436, hidden: false });
            rows += h;
        }
        return members;
    };

    Debug.startRandomBattle = function (group) {
        var members = Debug.randomMembers(group);
        if (!members.length) return false;
        $dataTroops[DEBUG_TROOP_ID] = { id: DEBUG_TROOP_ID, name: 'W.E.T Debug ' + group.name, members: members,
            pages: JSON.parse(JSON.stringify($dataTroops[TROOP_PAGES_FROM].pages)) };
        Debug.queuedBattle = WET.BARN_ENEMY.battleList(DEBUG_TROOP_ID);
        return members.map(function (m) { return $dataEnemies[m.enemyId].name; });
    };
    var _setupStartingEvent = Game_Map.prototype.setupStartingEvent;
    Game_Map.prototype.setupStartingEvent = function () {
        if (Debug.queuedBattle && !this._interpreter.isRunning()) {
            this._interpreter.setup(Debug.queuedBattle, 0);
            Debug.queuedBattle = null;
            return true;
        }
        return _setupStartingEvent.apply(this, arguments);
    };

    var ACTIONS = [
        { symbol: 'restore', label: function () { return 'Full restore'; },
          help: 'Stamina, energy and will to max. Fatigue and pleasure to 0.',
          run: function () {
              var a = karryn();
              a.setHp(a.mhp); a.setMp(a.mmp); a.setWill(a.maxwill);
              a.setFatigue(0); a.setPleasure(0);
              refreshKarryn();
              return 'Karryn restored.';
          } },
        { symbol: 'clean', label: function () { return 'Clean Karryn'; },
          help: 'Removes all body liquids and stray hairs.',
          run: function () {
              var a = karryn();
              a.setupLiquids(); a.setupStray();
              refreshKarryn();
              return 'Karryn is clean.';
          } },
        { symbol: 'clothes', label: function () { return 'Fix clothes'; },
          help: 'Repairs the uniform and puts panties, gloves and hat back on.',
          run: function () {
              var a = karryn();
              a.restoreClothingDurability(); a.putOnPanties(); a.putOnGlovesAndHat();
              refreshKarryn();
              return 'Clothes restored.';
          } },
        { symbol: 'level', label: function () { return 'Level +1'; },
          help: 'Raises Karryn one level.',
          run: function () {
              var a = karryn();
              a.changeLevel(Math.min(a.level + 1, a.maxLevel()), false);
              return 'Level ' + a.level + '.';
          } },
        { symbol: 'levelMax', label: function () { return 'Max level'; },
          help: 'Sets Karryn to the max level.',
          run: function () {
              var a = karryn();
              a.changeLevel(a.maxLevel(), false);
              return 'Level ' + a.level + '.';
          } },
        { symbol: 'gold', label: function () { return 'Gold +10,000'; },
          help: 'Adds 10,000 gold.',
          run: function () { $gameParty.gainGold(10000); return 'Gold: ' + $gameParty.gold() + '.'; } },
        { symbol: 'goldMax', label: function () { return 'Max gold'; },
          help: 'Sets gold to the game limit.',
          run: function () { $gameParty.gainGold($gameParty.maxGold()); return 'Gold: ' + $gameParty.gold() + '.'; } },
        { symbol: 'edicts', label: function () { return 'Edict points +5'; },
          help: 'Unused points are lost at the start of the next day.',
          run: function () {
              var a = karryn();
              if (a.stsAsp() > 0 || $gameMap.mapId() === MAP_ID_KARRYN_OFFICE) a.getAsp(5);
              else a._storedEdictPoints = (a._storedEdictPoints || 0) + 5;
              return 'Edict points: ' + edictPoints(a) + '.';
          } },
        { symbol: 'orderUp', label: function () { return 'Order +10'; },
          help: 'Raises prison order by 10.',
          run: function () { $gameParty.increaseOrder(10); return 'Order: ' + $gameParty.order + '.'; } },
        { symbol: 'orderDown', label: function () { return 'Order -10'; },
          help: 'Lowers prison order by 10.',
          run: function () { $gameParty.increaseOrder(-10); return 'Order: ' + $gameParty.order + '.'; } },
        { symbol: 'freeMode', label: function () { return 'Free Mode: ' + onOff($gameSwitches.value(SWITCH_FREE_MODE_ID)); },
          help: 'Toggles the game\'s Free Mode switch.',
          run: function () {
              $gameSwitches.setValue(SWITCH_FREE_MODE_ID, !$gameSwitches.value(SWITCH_FREE_MODE_ID));
              $gameMap.requestRefresh();
              return 'Free Mode ' + onOff($gameSwitches.value(SWITCH_FREE_MODE_ID)) + '.';
          } },
        { symbol: 'nightMode', label: function () { return 'Night Mode: ' + NIGHT_NAMES[Debug.night || 0]; },
          help: 'Auto = the game decides (clothes, semen, arousal). Forced on/off ignores the score. Needs the Warden uniform.',
          run: function () {
              Debug.night = ((Debug.night || 0) + 1) % NIGHT_NAMES.length;
              karryn().refreshNightModeSettings();
              $gameMap.autoplay(); $gameMap.requestRefresh();
              return 'Night Mode: ' + NIGHT_NAMES[Debug.night] + ' (now ' + onOff($gameParty.isNightMode()) + ').';
          } },
        { symbol: 'floor', label: function () { return 'Prison level: ' + Debug.floor + ' (' + floorStatus(Debug.floor) + ')'; },
          help: 'Picks the level for the three options below.',
          run: function () { Debug.floor = Debug.floor % 5 + 1; return 'Level ' + Debug.floor + ': ' + floorStatus(Debug.floor) + '.'; } },
        { symbol: 'floorRiot', label: function () { return 'Level ' + Debug.floor + ': start a riot'; },
          help: 'Every room of that level riots, like a real outbreak (Nami\'s edicts do not stop it).',
          run: function () { return setFloor(Debug.floor, 'riot'); } },
        { symbol: 'floorAnarchy', label: function () { return 'Level ' + Debug.floor + ': anarchy'; },
          help: 'The level falls into anarchy.',
          run: function () { return setFloor(Debug.floor, 'anarchy'); } },
        { symbol: 'floorSubdue', label: function () { return 'Level ' + Debug.floor + ': subjugated'; },
          help: 'The level is back under control.',
          run: function () { return setFloor(Debug.floor, 'subdue'); } },
        { symbol: 'teleport', label: function () { return 'Teleport...'; },
          help: 'Pick a map. Karryn lands on a walkable tile near the center.' },
        { symbol: 'noclip', label: function () { return 'Walk through walls: ' + onOff(Debug.noclip); },
          help: 'Karryn ignores walls and regions.',
          run: function () { Debug.noclip = !Debug.noclip; return 'Walk through walls ' + onOff(Debug.noclip) + '.'; } },
        { symbol: 'fast', label: function () { return 'Fast walk: ' + onOff(Debug.fast); },
          help: 'Karryn moves one speed step faster.',
          run: function () { Debug.fast = !Debug.fast; return 'Fast walk ' + onOff(Debug.fast) + '.'; } },
        { symbol: 'posInfo', label: function () { return 'Position info: ' + onOff(Debug.posInfo); },
          help: 'Shows map, X/Y, region and terrain tag on screen.',
          run: function () { Debug.posInfo = !Debug.posInfo; return 'Position info ' + onOff(Debug.posInfo) + '.'; } },
        { symbol: 'regions', label: function () { return 'Show regions: ' + onOff(Debug.regions); },
          help: 'Paints regions over the map (red 8 = blocked, green 9 = walkable).',
          run: function () { Debug.regions = !Debug.regions; return 'Regions ' + onOff(Debug.regions) + '.'; } },
        { symbol: 'export', label: function () { return 'Export map image'; },
          help: 'Saves this map as PNG in map_exports/ (same as the End key).',
          run: function (scene) {
              WET.exportMapImage().then(function (file) {
                  scene.showResult('Saved ' + path.basename(file) + ' in map_exports/.');
              }, function (e) { scene.showResult('Export failed: ' + e.message); });
              return 'Exporting...';
          } },
        { symbol: 'stall', label: function () { return 'Test stall 1'; },
          help: 'Opens stall 1 with a test Dog (same as the Home key).',
          run: function () { WET.debugFillStall(1); WET.openStall(1); return ''; } },
        { symbol: 'fillStable', label: function () { return 'Fill stable (random)'; },
          help: 'Opens all stalls (ignores the Barn Stalls edicts) with random creatures. Two come adopted.',
          run: function () {
              var S = WET.Stable;
              S.data().debugAllStalls = true;
              var r = function (n) { return Math.randomInt(n); };
              var adopted = [];
              while (adopted.length < 2) { var a = 1 + r(WET.CFG.STALLS); if (adopted.indexOf(a) < 0) adopted.push(a); }
              for (var i = 1; i <= WET.CFG.STALLS; i++) {
                  var stall = S.stall(i);
                  var t = S.newToken(WET.SPECIES[r(WET.SPECIES.length)]);
                  t.heat = r(4); t.filth = r(4); t.hunger = r(4); t.craft = r(4); t.bond = r(6);
                  if (adopted.indexOf(i) >= 0) { t.bond = WET.CFG.BOND_TO_ADOPT; t.adopted = true; }
                  stall.open = true;
                  stall.token = t;
                  stall.today = { fed: false, cleaned: false, done: false };
              }
              return 'Stable filled: ' + WET.CFG.STALLS + ' creatures (adopted in ' + adopted.join(' and ') + ').';
          } },
        { symbol: 'devStall', label: function () { return 'Creature: ' + devTargetLabel(); },
          help: 'Creature to edit (the stall you opened last). OK: next occupied stall. F9 inside a stall opens it here.',
          run: function () {
              var S = WET.Stable, start = devStallIndex();
              for (var k = 1; k <= WET.CFG.STALLS; k++) {
                  var i = (start - 1 + k) % WET.CFG.STALLS + 1, s = S.stall(i);
                  if (s && s.token) { Debug.stall = i; return 'Editing stall ' + i + '.'; }
              }
              return 'No creatures in the stable.';
          } },
        devStat('devHeat', 'Heat', 'heat', function () { return WET.CFG.MAX_STAT; }),
        devStat('devBond', 'Bond', 'bond', function () { return WET.CFG.BOND_MAX; }),
        devStat('devTrain', 'Training', 'craft', function () { return WET.CFG.TRAINING_MAX; }),
        devStat('devFilth', 'Filth', 'filth', function () { return WET.CFG.MAX_STAT; }),
        devStat('devHunger', 'Hunger', 'hunger', function () { return WET.CFG.MAX_STAT; }),
        { symbol: 'devAdopt', label: function () { var t = devToken(); return 'Adopted: ' + (t ? (t.adopted ? 'Yes' : 'No') : '—'); },
          help: 'Adopts or un-adopts the creature (ignores the quota). Adopting sets Bond to max.',
          run: function () {
              var t = devToken();
              if (!t) return 'The stall is empty.';
              if (t.adopted && WET.Companion && WET.Companion.isFollowing(devStallIndex())) WET.Companion.dismiss();
              t.adopted = !t.adopted;
              if (t.adopted) { t.bond = WET.CFG.BOND_MAX; t.calmDays = 0; if (WET.Companion) WET.Companion.personality(t); }
              return t.adopted ? 'Adopted.' : 'No longer adopted.';
          } },
        { symbol: 'barnBattle', label: function () { return 'Barn battle: ' + BARN_KINDS[Debug.barnKind || 0]; },
          help: 'Starts a fight against barn creatures with random breeds. The group is set below.',
          run: function (scene) {
              WET.BARN_ENEMY.queue(BARN_KINDS[Debug.barnKind || 0]);
              scene.popScene();
              return '';
          } },
        { symbol: 'barnKind', label: function () { return 'Barn battle group: ' + BARN_KINDS[Debug.barnKind || 0]; },
          help: 'Changes the group for "Barn battle": dog, pig, horse or mixed.',
          run: function () {
              Debug.barnKind = ((Debug.barnKind || 0) + 1) % BARN_KINDS.length;
              return 'Group: ' + BARN_KINDS[Debug.barnKind] + '.';
          } },
        { symbol: 'infirmary', label: function () { return 'Infirmary shift'; },
          help: 'Starts a nurse shift in the infirmary with the wounded inmates (random patients if there are none).',
          run: function (scene) {
              WET.Infirmary.queue();
              scene.popScene();
              return '';
          } },
        { symbol: 'infirmaryWounded', label: function () { var d = WET.Infirmary.store(); return 'Infirmary: wounded inmates (' + (d ? d.wounded.length : 0) + ')'; },
          help: 'Adds 4 random wounded inmates to the infirmary list, as if Karryn had beaten them.',
          run: function () {
              var d = WET.Infirmary.store(), pool = WET.Infirmary.poolIds();
              for (var i = 0; i < 4 && pool.length; i++) d.wounded.push({ enemyId: pool[Math.randomInt(pool.length)], sev: 1 + Math.randomInt(3) });
              return 'Wounded inmates: ' + d.wounded.length + '.';
          } },
        { symbol: 'infirmaryEdicts', label: function () { return 'Infirmary: learn all edicts'; },
          help: 'Learns every Infirmary edict for testing (beds, paid treatment, sedatives, shots, uniform, long shifts).',
          run: function () {
              var a = karryn();
              for (var id = 5600; id <= 5615; id++) if (!a.isLearnedSkill(id)) a.learnSkill(id);
              return 'Infirmary edicts learned.';
          } },
        { symbol: 'stuckWall', label: function () { return 'Scene: Stuck in the Wall'; },
          help: 'Plays the Stuck in the Wall scene with 3-5 random men (same as the plugin command WET_StuckWall).',
          run: function (scene) {
              WET.StuckWall.queue({});
              scene.popScene();
              return '';
          } },
        { symbol: 'randomBattle', label: function () { return 'Random battle: ' + battleGroup().name; },
          help: 'Fight 3-4 random enemies of the game. Futanari show up as set below.',
          run: function (scene) {
              if (!Debug.startRandomBattle(battleGroup())) return 'No enemies for ' + battleGroup().name + '.';
              scene.popScene();
              return '';
          } },
        { symbol: 'battleGroup', label: function () { return 'Battle enemies: ' + battleGroup().name; },
          help: 'Mixed, Humans, Goblins, Orcs, Lizardmen, Slimes, Werewolves & Yetis or Humans + another race.',
          run: function () {
              Debug.battleGroup = ((Debug.battleGroup || 0) + 1) % BATTLE_GROUPS.length;
              return 'Enemies: ' + battleGroup().name + '.';
          } },
        { symbol: 'futaMode', label: function () { return 'Futanari: ' + futaModeName(); },
          help: 'Edicts = what Karryn enacted. Off, Inmates (30% of humans) or Takeover force it for testing.',
          run: function () {
              var i = FUTA_MODES.indexOf(Debug.futaMode == null ? null : Debug.futaMode);
              Debug.futaMode = FUTA_MODES[(i + 1) % FUTA_MODES.length];
              return 'Futanari: ' + futaModeName() + '.';
          } },
        { symbol: 'switches', label: function () { return 'Switches & variables'; },
          help: 'RPG Maker debug screen (what F9 did before).',
          run: function () { SceneManager.push(Scene_Debug); return ''; } },
        { symbol: 'console', label: function () { return 'Open console'; },
          help: 'Developer tools (same as F8).',
          run: function () { require('nw.gui').Window.get().showDevTools(); return ''; } },
        { symbol: 'close', label: function () { return 'Close'; }, help: 'Back to the map.' }
    ];
    function devStallIndex() { return Debug.stall || WET._lastStallIndex || 1; }
    function devToken() { var s = WET.Stable.stall(devStallIndex()); return s && s.token || null; }
    function devTargetLabel() {
        var i = devStallIndex(), t = devToken();
        if (!t) return 'stall ' + i + ' (empty)';
        var name = WET.creatureName ? WET.creatureName(t) : '';
        return 'stall ' + i + ' (' + WET.SPECIES_NAME[t.species] + (name ? ' ' + name : '') + ')';
    }
    function devChange(key, max, delta) {
        var t = devToken();
        if (!t) return 'The stall is empty.';
        var v = (t[key] || 0) + delta;
        if (v > max) v = 0;
        if (v < 0) v = max;
        t[key] = v;
        if (key === 'craft') t.craftPoints = 0;
        if (key === 'heat') { t.heat3Days = 0; if (v > 0) t.sated = 0; }
        return 'Stall ' + devStallIndex() + ': ' + key + ' ' + v + '/' + max + '.';
    }
    Debug.devChange = function (symbol, delta) {
        var a = action(symbol);
        return a && a.dev ? devChange(a.dev.key, a.dev.max(), delta) : null;
    };
    function action(symbol) {
        for (var i = 0; i < ACTIONS.length; i++) if (ACTIONS[i].symbol === symbol) return ACTIONS[i];
        return null;
    }

    var BLOCK_REGIONS = [8, 101, 102];
    var PASS_REGIONS = [9, 100];

    function isWalkable(map, flags, x, y) {
        var n = map.width * map.height;
        var i = y * map.width + x;
        var region = map.data[5 * n + i];
        if (BLOCK_REGIONS.indexOf(region) >= 0) return false;
        if (PASS_REGIONS.indexOf(region) >= 0) return true;
        for (var z = 3; z >= 0; z--) {
            var f = flags[map.data[z * n + i]] || 0;
            if ((f & 0x10) !== 0) continue;
            if ((f & 0x0f) === 0) return true;
            if ((f & 0x0f) === 0x0f) return false;
        }
        return false;
    }

    var entrances = null;
    function mapEntrances(mapId) {
        if (!entrances) {
            entrances = {};
            fs.readdirSync(path.join(WET.WWW, 'data')).forEach(function (f) {
                if (!/^Map\d{3}\.json$/.test(f)) return;
                var map = JSON.parse(fs.readFileSync(path.join(WET.WWW, 'data', f), 'utf8'));
                (map.events || []).forEach(function (ev) {
                    (ev && ev.pages || []).forEach(function (page) {
                        page.list.forEach(function (cmd) {
                            var p = cmd.parameters;
                            if (cmd.code === 201 && p[0] === 0) (entrances[p[1]] = entrances[p[1]] || []).push({ x: p[2], y: p[3] });
                        });
                    });
                });
            });
        }
        return entrances[mapId] || [];
    }

    WET.findSpot = function (mapId) {
        var known = mapEntrances(mapId);
        if (known.length) return known[0];
        var file = path.join(WET.WWW, 'data', 'Map' + ('000' + mapId).slice(-3) + '.json');
        var map = JSON.parse(fs.readFileSync(file, 'utf8'));
        var flags = ($dataTilesets[map.tilesetId] || {}).flags || [];
        var cx = Math.floor(map.width / 2), cy = Math.floor(map.height / 2);
        for (var r = 0; r < Math.max(map.width, map.height); r++) {
            for (var dy = -r; dy <= r; dy++) {
                for (var dx = -r; dx <= r; dx++) {
                    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
                    var x = cx + dx, y = cy + dy;
                    if (x >= 0 && y >= 0 && x < map.width && y < map.height && isWalkable(map, flags, x, y)) return { x: x, y: y };
                }
            }
        }
        return { x: cx, y: cy };
    };

    function Window_WetDebugInfo() { this.initialize.apply(this, arguments); }
    Window_WetDebugInfo.prototype = Object.create(Window_Base.prototype);
    Window_WetDebugInfo.prototype.constructor = Window_WetDebugInfo;
    useCompactFont(Window_WetDebugInfo.prototype);

    Window_WetDebugInfo.prototype.drawPairs = function (pairs, y) {
        var col = Math.floor(this.contentsWidth() / pairs.length);
        pairs.forEach(function (p, i) {
            var x = i * col;
            this.changeTextColor(this.systemColor());
            this.drawText(p[0], x, y, col);
            var lw = this.textWidth(p[0] + ' ');
            this.resetTextColor();
            this.drawText(p[1], x + lw, y, col - lw);
        }, this);
    };

    Window_WetDebugInfo.prototype.refresh = function () {
        this.clear();
        var a = karryn();
        var lh = this.lineHeight();
        var info = $dataMapInfos[$gameMap.mapId()];
        this.changeTextColor(this.textColor(6));
        this.drawText('W.E.T DEBUG', 0, 0, this.contentsWidth());
        this.drawText('Day ' + Prison.date, 0, 0, this.contentsWidth(), 'right');
        this.drawPairs([['Gold', String($gameParty.gold())], ['Order', String($gameParty.order)], ['Edict pts', String(edictPoints(a))]], lh);
        this.drawPairs([['Level', String(a.level)], ['Slut lvl', String(a.slutLvl)], ['Fatigue', String(a._fatigue || 0)]], lh * 2);
        this.drawPairs([['Stamina', a.hp + '/' + a.mhp], ['Energy', a.mp + '/' + a.mmp]], lh * 3);
        this.drawPairs([['Will', a.will + '/' + a.maxwill], ['Pleasure', String(a.tp)]], lh * 4);
        this.drawPairs([['Map', (info && info.name) || String($gameMap.mapId())], ['X/Y', $gamePlayer.x + ',' + $gamePlayer.y]], lh * 5);
    };

    function Window_WetDebugCommand() { this.initialize.apply(this, arguments); }
    Window_WetDebugCommand.prototype = Object.create(Window_Command.prototype);
    Window_WetDebugCommand.prototype.constructor = Window_WetDebugCommand;
    useCompactFont(Window_WetDebugCommand.prototype);

    Window_WetDebugCommand.prototype.windowWidth = function () { return LAYOUT.width; };
    Window_WetDebugCommand.prototype.numVisibleRows = function () { return LAYOUT.commandRows; };
    Window_WetDebugCommand.prototype.maxCols = function () { return 2; };
    Window_WetDebugCommand.prototype.makeCommandList = function () {
        ACTIONS.forEach(function (a) { this.addCommand(a.label(), a.symbol); }, this);
    };
    Window_WetDebugCommand.prototype.updateHelp = function () {
        var a = action(this.currentSymbol());
        this._helpWindow.showText(a ? a.help : '');
    };

    function Window_WetDebugMaps() { this.initialize.apply(this, arguments); }
    Window_WetDebugMaps.prototype = Object.create(Window_Command.prototype);
    Window_WetDebugMaps.prototype.constructor = Window_WetDebugMaps;
    useCompactFont(Window_WetDebugMaps.prototype);

    Window_WetDebugMaps.prototype.windowWidth = function () { return LAYOUT.width; };
    Window_WetDebugMaps.prototype.numVisibleRows = function () { return LAYOUT.commandRows; };
    Window_WetDebugMaps.prototype.maxCols = function () { return 2; };
    Window_WetDebugMaps.prototype.makeCommandList = function () {
        $dataMapInfos.forEach(function (info) {
            if (info && info.name) this.addCommand(info.id + ' ' + info.name, 'map', true, info.id);
        }, this);
    };
    Window_WetDebugMaps.prototype.updateHelp = function () {
        var id = this.currentExt();
        this._helpWindow.showText(id ? 'Go to map ' + id + '. Cancel to go back.' : '');
    };

    function Window_WetDebugHelp() { this.initialize.apply(this, arguments); }
    Window_WetDebugHelp.prototype = Object.create(Window_Base.prototype);
    Window_WetDebugHelp.prototype.constructor = Window_WetDebugHelp;
    useCompactFont(Window_WetDebugHelp.prototype);

    Window_WetDebugHelp.prototype.initialize = function (x, y, width) {
        Window_Base.prototype.initialize.call(this, x, y, width, fittingHeight(LAYOUT.helpLines));
        this._text = ''; this._result = '';
    };
    Window_WetDebugHelp.prototype.showText = function (text) { this._text = text; this.refresh(); };
    Window_WetDebugHelp.prototype.showResult = function (text) { this._result = text; this.refresh(); };
    Window_WetDebugHelp.prototype.refresh = function () {
        this.clear();
        var w = this.contentsWidth();
        this.resetTextColor();
        this.drawText(this._text, 0, 0, w);
        if (this._result) {
            this.changeTextColor(this.textColor(24));
            this.drawText(this._result, 0, this.lineHeight(), w);
            this.resetTextColor();
        }
    };

    function Scene_WetDebug() { this.initialize.apply(this, arguments); }
    Scene_WetDebug.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetDebug.prototype.constructor = Scene_WetDebug;

    Scene_WetDebug.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        var infoH = fittingHeight(LAYOUT.infoLines);
        var cmdH = fittingHeight(LAYOUT.commandRows);
        var helpH = fittingHeight(LAYOUT.helpLines);
        var y = Math.floor((Graphics.boxHeight - infoH - cmdH - helpH - LAYOUT.gap * 2) / 2);

        this._infoWindow = new Window_WetDebugInfo(LAYOUT.x, y, LAYOUT.width, infoH);
        y += infoH + LAYOUT.gap;
        this._commandWindow = new Window_WetDebugCommand(LAYOUT.x, y);
        this._mapWindow = new Window_WetDebugMaps(LAYOUT.x, y);
        y += cmdH + LAYOUT.gap;
        this._helpWindow = new Window_WetDebugHelp(LAYOUT.x, y, LAYOUT.width);

        ACTIONS.forEach(function (a) { this._commandWindow.setHandler(a.symbol, this.onAction.bind(this)); }, this);
        this._commandWindow.setHandler('teleport', this.openMaps.bind(this));
        this._commandWindow.setHandler('close', this.popScene.bind(this));
        this._commandWindow.setHandler('pageup', this.onDevStep.bind(this, -1));
        this._commandWindow.setHandler('pagedown', this.onDevStep.bind(this, 1));
        this._commandWindow.setHandler('cancel', this.popScene.bind(this));
        this._commandWindow.setHelpWindow(this._helpWindow);

        this._mapWindow.setHandler('map', this.onMap.bind(this));
        this._mapWindow.setHandler('cancel', this.closeMaps.bind(this));
        this._mapWindow.setHelpWindow(this._helpWindow);
        this._mapWindow.hide();
        this._mapWindow.deactivate();

        this.addWindow(this._infoWindow);
        this.addWindow(this._commandWindow);
        this.addWindow(this._mapWindow);
        this.addWindow(this._helpWindow);
    };

    Scene_WetDebug.prototype.start = function () {
        Scene_MenuBase.prototype.start.call(this);
        if (Debug.focus) { this._commandWindow.selectSymbol(Debug.focus); Debug.focus = null; }
        this._infoWindow.refresh();
        this._commandWindow.refresh();
        this._commandWindow.updateHelp();
    };

    Scene_WetDebug.prototype.onDevStep = function (delta) {
        var result = Debug.devChange(this._commandWindow.currentSymbol(), delta);
        this._commandWindow.refresh();
        this._commandWindow.activate();
        this._commandWindow.updateHelp();
        if (result) this.showResult(result);
    };

    Scene_WetDebug.prototype.showResult = function (text) {
        this._infoWindow.refresh();
        this._helpWindow.showResult(text);
    };

    Scene_WetDebug.prototype.onAction = function () {
        var a = action(this._commandWindow.currentSymbol());
        var result = '';
        try { result = a.run(this); } catch (e) { console.error('[W.E.T] debug', e); result = 'Error: ' + e.message; }
        this._commandWindow.refresh();
        this._commandWindow.activate();
        this._commandWindow.updateHelp();
        if (result) this.showResult(result);
    };

    Scene_WetDebug.prototype.openMaps = function () {
        this._commandWindow.hide();
        this._mapWindow.select(Math.max(0, this._mapWindow.findExt($gameMap.mapId())));
        this._mapWindow.show();
        this._mapWindow.activate();
        this._mapWindow.updateHelp();
    };

    Scene_WetDebug.prototype.closeMaps = function () {
        this._mapWindow.hide();
        this._mapWindow.deactivate();
        this._commandWindow.show();
        this._commandWindow.activate();
        this._commandWindow.updateHelp();
    };

    Scene_WetDebug.prototype.onMap = function () {
        var mapId = this._mapWindow.currentExt();
        var spot = WET.findSpot(mapId);
        $gamePlayer.reserveTransfer(mapId, spot.x, spot.y, 2, 0);
        this.popScene();
    };

    WET.Scene_Debug = Scene_WetDebug;

    var _isDebugCalled = Scene_Map.prototype.isDebugCalled;
    Scene_Map.prototype.isDebugCalled = function () {
        return WET.DEBUG ? false : _isDebugCalled.call(this);
    };

    var _sceneMapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _sceneMapUpdate.call(this);
        if (WET.DEBUG && Input.isTriggered('debug') && this.isActive() && !SceneManager.isSceneChanging()
            && !$gameMap.isEventRunning() && !$gameMessage.isBusy() && !$gamePlayer.isTransferring()) {
            SceneManager.push(Scene_WetDebug);
        }
    };

    var StallScene = WET.Scene_Stall;
    var _stallUpdate = StallScene.prototype.update;
    StallScene.prototype.update = function () {
        _stallUpdate.apply(this, arguments);
        if (WET.DEBUG && Input.isTriggered('debug') && !SceneManager.isSceneChanging()) {
            Debug.stall = this._stallIndex;
            WET._lastStallIndex = this._stallIndex;
            Debug.focus = 'devHeat';
            SceneManager.push(Scene_WetDebug);
        }
    };

    var _isDebugThrough = Game_Player.prototype.isDebugThrough;
    Game_Player.prototype.isDebugThrough = function () {
        return (WET.DEBUG && Debug.noclip) || _isDebugThrough.call(this);
    };

    var _realMoveSpeed = Game_Player.prototype.realMoveSpeed;
    Game_Player.prototype.realMoveSpeed = function () {
        return _realMoveSpeed.call(this) + (WET.DEBUG && Debug.fast ? 1 : 0);
    };

    function regionColor(r) {
        if (r === 8 || r === 101 || r === 102) return 'rgba(255,0,0,0.40)';
        if (r === 9 || r === 100) return 'rgba(0,255,0,0.40)';
        return 'hsla(' + (r * 47 % 360) + ',90%,50%,0.40)';
    }

    function buildRegionBitmap() {
        var tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        var b = new Bitmap($gameMap.width() * tw, $gameMap.height() * th);
        b.fontSize = 16;
        for (var y = 0; y < $gameMap.height(); y++) {
            for (var x = 0; x < $gameMap.width(); x++) {
                var r = $gameMap.regionId(x, y);
                if (!r) continue;
                b.fillRect(x * tw, y * th, tw, th, regionColor(r));
                b.drawText(String(r), x * tw, y * th + 12, tw, 24, 'center');
            }
        }
        return b;
    }

    var _createUpperLayer = Spriteset_Map.prototype.createUpperLayer;
    Spriteset_Map.prototype.createUpperLayer = function () {
        _createUpperLayer.call(this);
        this._wetRegionSprite = new Sprite();
        this.addChild(this._wetRegionSprite);
        this._wetPosSprite = new Sprite(new Bitmap(560, 36));
        this._wetPosSprite.x = 24;
        this._wetPosSprite.y = 612;
        this.addChild(this._wetPosSprite);
        this._wetPosKey = '';
    };

    var _spritesetUpdate = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function () {
        _spritesetUpdate.call(this);
        if (!this._wetRegionSprite) return;
        var showRegions = WET.DEBUG && Debug.regions;
        if (showRegions && this._wetRegionMap !== $gameMap.mapId()) {
            this._wetRegionSprite.bitmap = buildRegionBitmap();
            this._wetRegionMap = $gameMap.mapId();
        }
        this._wetRegionSprite.visible = showRegions;
        if (showRegions) {
            this._wetRegionSprite.x = Math.round(-$gameMap.displayX() * $gameMap.tileWidth());
            this._wetRegionSprite.y = Math.round(-$gameMap.displayY() * $gameMap.tileHeight());
        }

        var showPos = WET.DEBUG && Debug.posInfo;
        this._wetPosSprite.visible = showPos;
        if (showPos) {
            var x = $gamePlayer.x, y = $gamePlayer.y;
            var text = 'Map ' + $gameMap.mapId() + '  X ' + x + '  Y ' + y + '  Region ' + $gameMap.regionId(x, y) + '  Tag ' + $gameMap.terrainTag(x, y);
            if (text !== this._wetPosKey) {
                var b = this._wetPosSprite.bitmap;
                b.clear();
                b.fillRect(0, 0, b.width, b.height, 'rgba(0,0,0,0.6)');
                b.fontSize = 22;
                b.drawText(text, 10, 0, b.width - 20, b.height);
                this._wetPosKey = text;
            }
        }
    };
})();
