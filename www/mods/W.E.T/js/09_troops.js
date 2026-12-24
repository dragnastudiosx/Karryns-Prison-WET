// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var file = path.join(WET.MOD_DIR, 'data', 'Troops.json');
    var defs = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
    var TEMPLATE = 231;
    var X = [209, 408, 607, 806, 1005, 1204];

    function inject() {
        var template = $dataTroops[TEMPLATE];
        if (!template || !defs.length) return;
        var last = defs.reduce(function (m, d) { return Math.max(m, d.id); }, 0);
        for (var i = $dataTroops.length; i <= last; i++) {
            $dataTroops[i] = { id: i, name: '', members: [], pages: JSON.parse(JSON.stringify(template.pages)) };
        }
        defs.forEach(function (d) {
            $dataTroops[d.id] = {
                id: d.id, name: d.name, pages: JSON.parse(JSON.stringify(template.pages)),
                members: d.members.map(function (enemyId, k) { return { enemyId: enemyId, x: X[k] || 209, y: 436, hidden: false }; })
            };
        });
    }

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.apply(this, arguments);
        if (command !== 'WET_Battle') return;
        var ids = args.map(Number).filter(function (n) { return n > 0 && $dataTroops[n]; });
        if (!ids.length) { console.error('[W.E.T] WET_Battle: grupo no válido', args); return; }
        var list = WET.BARN_ENEMY.battleList(ids[0]);
        if (ids.length > 1) {
            var waves = '$gameSystem.setConsBattlesRem([' + ids.slice(1).join(',') + ']);';
            list.forEach(function (c) {
                if ((c.code === 355 || c.code === 655) && /VARIABLE_TROOPID_ID/.test(c.parameters[0])) c.parameters[0] += ' ' + waves;
            });
        }
        this.setupChild(list, this._eventId);
    };

    var NIGHT_COMMON_EVENT = 64, NIGHT_TROOP = 14;
    WET.nightBattleList = function (ids) {
        var list = JSON.parse(JSON.stringify($dataCommonEvents[NIGHT_COMMON_EVENT].list));
        var waves = ids.length > 1 ? '$gameSystem.setConsBattlesRem([' + ids.slice(1).join(',') + ']);' : '$gameSystem.clearConsBat();';
        for (var k = 0; k < list.length; k++) {
            var c = list[k];
            if (c.code === 301 && c.parameters[0] === 0 && c.parameters[1] === NIGHT_TROOP) c.parameters[1] = ids[0];
            if (c.code === 355 && /Prison\.preNightBattleSetup\(\)/.test(c.parameters[0])) {
                list.splice(k + 1, 0, { code: 355, indent: c.indent, parameters: [waves] }); k++;
            }
        }
        return list;
    };
    var _pluginCommand2 = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand2.apply(this, arguments);
        if (command !== 'WET_NightBattle') return;
        var ids = args.map(Number).filter(function (n) { return n > 0 && $dataTroops[n]; });
        if (!ids.length) { console.error('[W.E.T] WET_NightBattle: grupo no válido', args); return; }
        this.setupChild(WET.nightBattleList(ids), this._eventId);
    };

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataTroops')) inject();
    };
    if (window.$dataTroops) inject();
})();
