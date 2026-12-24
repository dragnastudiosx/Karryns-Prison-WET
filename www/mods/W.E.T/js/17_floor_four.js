// by DragnaStudios
(function () {
    var E = WET.EDICT;

    var FLOOR4 = {
        APPEAR: [
            { edict: E.APHRODISIAC, types: { werewolf: 2 } },
            { edict: E.MUSK,        types: { lizardman: 3 } },
            { edict: E.HORMONE,     types: { werewolf: 4, yeti: 4 } },
            { edict: E.LATCHES,     types: { orc: 2 } },
            { edict: E.OPEN_BARN,   types: { orc: 2, lizardman: 2 } },
            { edict: E.SHOWS,       types: { orc: 2, lizardman: 2, werewolf: 2, yeti: 2 } }
        ],
        SWAP: [
            { edict: E.APHRODISIAC, chance: 0.10, pool: 'werewolf' },
            { edict: E.PATROLS,     chance: 0.10, pool: 'werewolf' },
            { edict: E.HORMONE,     chance: 0.15, pool: 'both' }
        ],
        SWAP_MAX: 0.35,
        POOLS: { werewolf: [221, 222, 223], yeti: [231, 232] },
        NO_SWAP: [15, 16, 156, 157, 158, 159, 208, 240, 242, 243, 244]
    };
    WET.FLOOR4 = FLOOR4;

    function has(id) { return WET.hasEdict(id); }

    var _appearLvl = Game_Troop.prototype.getEnemyIdAppearLvl;
    Game_Troop.prototype.getEnemyIdAppearLvl = function (enemyId) {
        var lvl = _appearLvl.apply(this, arguments);
        try {
            var type = $dataEnemies[enemyId] && $dataEnemies[enemyId].dataEnemyType;
            if (type && Prison.currentlyPrisonLevelFour()) {
                FLOOR4.APPEAR.forEach(function (a) { if (a.types[type] && has(a.edict)) lvl += a.types[type]; });
            }
        } catch (e) { console.error('[W.E.T] floor 4 appear', e); }
        return lvl;
    };

    function swapChance() {
        var c = 0;
        FLOOR4.SWAP.forEach(function (s) { if (has(s.edict)) c += s.chance; });
        return Math.min(FLOOR4.SWAP_MAX, c);
    }

    function swapPool() {
        var ids = [];
        FLOOR4.SWAP.forEach(function (s) {
            if (!has(s.edict)) return;
            if (s.pool === 'werewolf' || s.pool === 'both') ids = ids.concat(FLOOR4.POOLS.werewolf);
            if (s.pool === 'yeti' || s.pool === 'both') ids = ids.concat(FLOOR4.POOLS.yeti);
        });
        return ids.filter(function (id) { return !!$dataEnemies[id]; });
    }

    function isNormalFloorFourBattle(troopId) {
        if (troopId < 18 || troopId === 321 || troopId === 322) return false;
        if (WET.BARN_ENEMY && WET.BARN_ENEMY.isBarnTroop(troopId)) return false;
        var p = $gameParty;
        if (p.isInReceptionistBattle || p.isInWaitressBattle || p.isInGloryBattle || p.isInStripperBattle || p.isInTrainerBattle) return false;
        if (p.isRiotBattle && p.isRiotBattle()) return false;
        if (typeof Karryn !== 'undefined' && Karryn.isInMasturbationCouchPose && Karryn.isInMasturbationCouchPose()) return false;
        return Prison.currentlyPrisonLevelFour();
    }

    var _setup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function (troopId) {
        var swap = null;
        try {
            var troop = $dataTroops[troopId];
            if (troop && isNormalFloorFourBattle(troopId) && Math.random() < swapChance()) {
                var members = troop.members.filter(function (m) { return FLOOR4.NO_SWAP.indexOf(m.enemyId) < 0; });
                var hasBoss = troop.members.some(function (m) { return FLOOR4.NO_SWAP.indexOf(m.enemyId) >= 0; });
                var pool = swapPool();
                if (!hasBoss && members.length && pool.length) {
                    var member = members[Math.randomInt(members.length)];
                    swap = { member: member, oldId: member.enemyId };
                    member.enemyId = pool[Math.randomInt(pool.length)];
                }
            }
        } catch (e) { console.error('[W.E.T] floor 4 swap', e); swap = null; }
        try {
            _setup.apply(this, arguments);
        } finally {
            if (swap) swap.member.enemyId = swap.oldId;
        }
    };
})();
