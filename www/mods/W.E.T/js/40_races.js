// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var E = WET.EDICT;
    var good = WET.edictText.good, bad = WET.edictText.bad;

    Object.assign(E, {
        RACES: 5180,
        ELF_PROBLEM: 5181, ELF_HUNTERS: 5182, ELF_HUMBLE: 5183, ELF_TEMPT: 5184,
        DWARF_PROBLEM: 5185, DWARF_GANGS: 5186, DWARF_ALE: 5187, DWARF_FLATTER: 5188,
        RACES_OFF: 5189
    });

    var R = WET.Races = {
        HUMAN: ['prisoner', 'thug', 'nerd', 'rogue', 'homeless'],
        CHANCE: 0.06,
        MORE_CHANCE: 0.05,
        ELF_NAMES: ['Aelar', 'Thalion', 'Faelar', 'Erevan', 'Lucan', 'Sylvar', 'Caelum', 'Elrin', 'Ithil', 'Varis', 'Rolen', 'Soveliss',
                    'Laucian', 'Immeral', 'Adran', 'Berrian', 'Carric', 'Heian', 'Mindartis', 'Paelias', 'Quarion', 'Riardon', 'Theren', 'Galinndan'],
        DWARF_NAMES: ['Thorin', 'Balin', 'Durgan', 'Brottor', 'Baern', 'Dain', 'Gardain', 'Harbek', 'Kildrak', 'Morgran', 'Orsik', 'Oskar',
                      'Rangrim', 'Rurik', 'Taklinn', 'Thoradin', 'Tordek', 'Traubon', 'Ulfgar', 'Veit', 'Vondal', 'Grumli', 'Hilgrim', 'Borin'],
        force: null
    };
    function has(id) { return WET.hasEdict(id); }

    var variants = {};
    try {
        variants = JSON.parse(fs.readFileSync(path.join(WET.MOD_DIR, 'data', 'enemy_variants.json'), 'utf8'));
    } catch (e) { console.error('[W.E.T] enemy_variants.json', e); }
    R.variants = variants;

    var ALL = [E.RACES, E.ELF_PROBLEM, E.ELF_HUNTERS, E.ELF_HUMBLE, E.ELF_TEMPT, E.DWARF_PROBLEM, E.DWARF_GANGS, E.DWARF_ALE, E.DWARF_FLATTER];
    var I = { RACES: WET.ICON.RACES, ELF: WET.ICON.ELF, DWARF: WET.ICON.DWARF };
    var DEFS = [
        { id: E.RACES, name: 'Inter-Realm Transfers', icon: I.RACES, sp: 2, gold: 2000, gap: 3,
          next: [E.ELF_PROBLEM, E.RACES_OFF, E.DWARF_PROBLEM],
          flavor: ["Nami's contacts have a problem: too many prisoners from places nobody can find on a map.",
                   'She offers to take them off their hands, for a fee. Elves and dwarves start showing up in the cell blocks.'],
          eff: [bad(I.RACES, 'Elves and Dwarves join the human inmates')], tags: '<Edict Income: 150>\n<Edict Remove: ' + E.RACES_OFF + '>' },
        { id: E.RACES_OFF, name: 'Close the Transfers', icon: I.RACES, sp: 0, gold: 0, gap: 1, req: [E.RACES],
          flavor: ['Nami sends every elf and dwarf back through whatever door they came from. Only the usual inmates from now on.',
                   'She keeps the paperwork. Enact Inter-Realm Transfers again, free of charge, and everything comes back as it was.'],
          eff: [good(I.RACES, 'Elves and Dwarves no longer appear'), good(I.RACES, 'Removes their edicts and upkeep'), good(I.RACES, 'Free')],
          tags: '<Edict Remove: ' + ALL.join(',') + '>' },
        { id: E.ELF_PROBLEM, name: 'The Elf Problem', icon: I.ELF, sp: 0, gold: 0, gap: 5, req: [E.RACES], next: [E.ELF_HUNTERS, E.ELF_HUMBLE, E.ELF_TEMPT],
          flavor: ['The elves refuse to eat the food, refuse to speak to the guards, and refuse to stop being smug about it.',
                   'They move like nothing can touch them. Something has to be done.'],
          eff: [bad(I.ELF, 'Elven Grace: Agility +25%, Evasion +15%, Max Stamina -10%')], tags: '<Edict Order Per Day: -2>' },
        { id: E.ELF_HUNTERS, name: 'Train Elf Hunters', icon: I.ELF, sp: 1, gold: 850, gap: 5, req: [E.ELF_PROBLEM],
          flavor: ['A special squad learns how to corner something that thinks it can dance out of the way.'],
          eff: [good(I.ELF, 'Elves: Agility -40%')], tags: '<Edict Expense: 75>\n<Edict Order Per Day: 2>\n<Edict Remove: ' + E.ELF_HUMBLE + ',' + E.ELF_TEMPT + '>' },
        { id: E.ELF_HUMBLE, name: 'Humble the Elves', icon: I.ELF, sp: 1, gold: 100, req: [E.ELF_PROBLEM],
          flavor: ['Short hair, kitchen duty, mirrors removed. Their pride is the first thing to go, along with their footing.'],
          eff: [good(I.ELF, 'Elves: Evasion -60%'), bad(I.ELF, 'More Elves appear')], tags: '<Edict Remove: ' + E.ELF_HUNTERS + ',' + E.ELF_TEMPT + '>' },
        { id: E.ELF_TEMPT, name: 'Tempt the Elves', icon: I.ELF, sp: 1, gold: 100, req: [E.ELF_PROBLEM],
          flavor: ['A few centuries of composure, and it turns out they just needed the Chief Warden to bend over at the right moment.'],
          eff: [bad(I.ELF, 'Elves: Talk and Sight Lvl +2')], tags: '<Edict Corruption: 2>\n<Edict Order Per Day: 2>\n<Edict Remove: ' + E.ELF_HUNTERS + ',' + E.ELF_HUMBLE + '>' },
        { id: E.DWARF_PROBLEM, name: 'The Dwarf Problem', icon: I.DWARF, sp: 0, gold: 0, gap: 1, req: [E.RACES], next: [E.DWARF_GANGS, E.DWARF_ALE, E.DWARF_FLATTER],
          flavor: ['The dwarves have started digging. Nobody knows where the tools came from, and nobody can make them stop.',
                   'They take a beating like it is a compliment.'],
          eff: [bad(I.DWARF, 'Stout Constitution: Max Stamina +30%, Endurance +20%, Agility -15%')], tags: '<Edict Order Per Day: -2>' },
        { id: E.DWARF_GANGS, name: 'Dwarven Work Gangs', icon: I.DWARF, sp: 1, gold: 850, gap: 1, req: [E.DWARF_PROBLEM],
          flavor: ['If they are going to dig, they may as well dig where they are told. Long shifts leave them with less fight.'],
          eff: [good(I.DWARF, 'Dwarves: Max Stamina -30%')], tags: '<Edict Expense: 50>\n<Edict Income: 100>\n<Edict Remove: ' + E.DWARF_ALE + ',' + E.DWARF_FLATTER + '>' },
        { id: E.DWARF_ALE, name: 'Ale Rations', icon: I.DWARF, sp: 1, gold: 100, req: [E.DWARF_PROBLEM],
          flavor: ['A barrel a day keeps the tunnels away. Word gets around, and every dwarf in the realm suddenly wants to be arrested.'],
          eff: [good(I.DWARF, 'Dwarves: Dexterity -40%'), bad(I.DWARF, 'More Dwarves appear')], tags: '<Edict Expense: 25>\n<Edict Remove: ' + E.DWARF_GANGS + ',' + E.DWARF_FLATTER + '>' },
        { id: E.DWARF_FLATTER, name: 'Flatter the Dwarves', icon: I.DWARF, sp: 1, gold: 100, req: [E.DWARF_PROBLEM],
          flavor: ['Nobody has ever told them they are tall. The Chief Warden does, on her knees, and they settle down at once.'],
          eff: [bad(I.DWARF, 'Dwarves: Talk and Sight Lvl +2')], tags: '<Edict Corruption: 2>\n<Edict Order Per Day: 2>\n<Edict Remove: ' + E.DWARF_GANGS + ',' + E.DWARF_ALE + '>' }
    ];
    var tree = WET.EDICT_EXTRA_TREES.filter(function (x) { return x.id === WET.EDICT_TREE_NAMI; })[0];
    if (tree) tree.roots.push(E.RACES);
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);

    function pick(list) { return list[Math.randomInt(list.length)]; }

    R.unlocked = function () { return has(E.RACES) || !!R.force; };
    R.chance = function (race) {
        var c = R.CHANCE;
        if (race === 'elf' && has(E.ELF_HUMBLE)) c += R.MORE_CHANCE;
        if (race === 'dwarf' && has(E.DWARF_ALE)) c += R.MORE_CHANCE;
        return c;
    };
    function rollRace() {
        if (R.force) return R.force;
        if (!R.unlocked()) return null;
        var r = Math.random();
        var elf = R.chance('elf');
        if (r < elf) return 'elf';
        if (r < elf + R.chance('dwarf')) return 'dwarf';
        return null;
    }
    function syncRacesCost() {
        var sts = $dataSkills[E.RACES].sts;
        var free = $gameSystem && $gameSystem._wetRacesBought;
        sts.costs.forEach(function (c) {
            if (c.type === 'sp') c.value = free ? '0' : '2';
            if (c.type === 'gold') c.value = free ? '0' : '2000';
        });
    }
    var _stsCreate = Scene_STS.prototype.create;
    Scene_STS.prototype.create = function () {
        syncRacesCost();
        _stsCreate.apply(this, arguments);
    };

    var _learn = Game_Actor.prototype.learnSkill;
    Game_Actor.prototype.learnSkill = function (id) {
        var karryn = this.actorId() === ACTOR_KARRYN_ID;
        if (karryn && id === E.RACES_OFF) {
            $gameSystem._wetRacesSaved = ALL.filter(function (x) { return x !== E.RACES && has(x); });
        }
        var r = _learn.apply(this, arguments);
        if (karryn && id === E.RACES) {
            $gameSystem._wetRacesBought = true;
            syncRacesCost();
            var saved = $gameSystem._wetRacesSaved || [];
            $gameSystem._wetRacesSaved = null;
            saved.forEach(function (x) {
                this.learnSkill(x);
                if (this._stsLearnSkills) this._stsLearnSkills[x] = true;
            }, this);
        }
        return r;
    };

    var _wantedIds = Game_Party.prototype.findAvailableWantedIds;
    Game_Party.prototype.findAvailableWantedIds = function () {
        var ids = _wantedIds.apply(this, arguments);
        if (R.unlocked()) return ids;
        return ids.filter(function (id) { return !this.getWantedEnemyById(id)._wetRace; }, this);
    };

    function looksOf(kind) { return Object.keys(variants[kind] || {}); }

    Game_Enemy.prototype.wetRace = function () { return this._wetRace || null; };

    function raceName(race) {
        var names = race === 'elf' ? R.ELF_NAMES : R.DWARF_NAMES;
        var used = ($gameTroop && $gameTroop._namesCount) || {};
        var free = names.filter(function (n) { return !used[n]; });
        var name = pick(free.length ? free : names);
        used[name] = 1;
        return name;
    }

    var _randomNum = Game_Enemy.prototype.setupRandomBattlerNameNum;
    Game_Enemy.prototype.setupRandomBattlerNameNum = function () {
        _randomNum.apply(this, arguments);
        if (this.isWanted) return;
        this._wetRace = null; this._wetRaceNum = null;
        var kind = this.enemyType();
        if (this.enemy().wetFuta || this.isUnique || this.isBossType) return;
        var game = this.enemy().dataBatternameNum || [];
        var mine = looksOf(kind);
        if (mine.length && Math.random() < mine.length / (mine.length + Math.max(1, game.length))) {
            this._battlerNameNum = pick(mine);
        }
        if (R.HUMAN.indexOf(kind) < 0) return;
        var race = rollRace();
        var looks = race ? looksOf(race) : [];
        if (!looks.length) return;
        this._wetRace = race; this._wetRaceNum = pick(looks);
        this.setRandomName(raceName(race));
    };

    var SUFFIXES = ['_angry', '_blush', '_charge'];
    var _battlerName = Game_Enemy.prototype.battlerName;
    Game_Enemy.prototype.battlerName = function () {
        var name = _battlerName.apply(this, arguments);
        if (!this._wetRace || this._customEnemySprite || typeof name !== 'string' || this.isWanted) return name;
        if (this.isWetFuta && this.isWetFuta()) return name;
        var base = this.enemyType() + '_' + this.battlerNameNum();
        if (name.indexOf(base) !== 0) return name;
        var rest = name.slice(base.length);
        return this._wetRace + '_' + this._wetRaceNum + (SUFFIXES.indexOf(rest) >= 0 ? rest : '');
    };

    var STYLE = { prisoner: 'half', thug: 'cut', nerd: 'half', rogue: 'half', homeless: 'skin' };
    function currentLook(enemy) {
        if (enemy.isWanted) {
            var name = String(enemy._wantedBattlerName), cut = name.indexOf('_');
            return { kind: name.slice(0, cut), num: name.slice(cut + 1) };
        }
        if (enemy._wetRace) return { kind: enemy._wetRace, num: enemy._wetRaceNum };
        return { kind: enemy.enemyType(), num: enemy.battlerNameNum() };
    }
    var _setupCock = Game_Enemy.prototype.setupEnemyCock;
    Game_Enemy.prototype.setupEnemyCock = function () {
        _setupCock.apply(this, arguments);
        if (this.isUnique || this.isBossType || this.enemy().wetFuta) return;
        var look = currentLook(this);
        var tone = (variants[look.kind] || {})[look.num];
        if (!tone) return;
        if (look.kind === 'goblin') { this._enemyCock = 'goblin_normal'; return; }
        if (look.kind === 'rogue') tone = 'normal';
        this._enemyCock = 'human_' + (STYLE[this.enemyType()] || 'half') + '_' + tone;
    };

    var _Wanted = Wanted_Enemy.prototype.initialize;
    Wanted_Enemy.prototype.initialize = function (enemy) {
        _Wanted.apply(this, arguments);
        if (enemy && enemy._wetRace) {
            this._wetRace = enemy._wetRace;
            this._wetRaceNum = enemy._wetRaceNum;
            this._battlerName = enemy._wetRace + '_' + enemy._wetRaceNum;
        }
    };
    var _setupWanted = Game_Enemy.prototype.setupWanted;
    Game_Enemy.prototype.setupWanted = function (status) {
        _setupWanted.apply(this, arguments);
        if (status) { this._wetRace = status._wetRace || null; this._wetRaceNum = status._wetRaceNum || null; }
    };

    var _typeName = Game_Enemy.prototype.getEnemyTypeName;
    Game_Enemy.prototype.getEnemyTypeName = function () {
        if (this._wetRace === 'elf') return 'Elf';
        if (this._wetRace === 'dwarf') return 'Dwarf';
        return _typeName.apply(this, arguments);
    };
    var _randomName = Game_Enemy.prototype.getRandomName;
    Game_Enemy.prototype.getRandomName = function () {
        if (this._wetRace === 'elf') return pick(R.ELF_NAMES);
        if (this._wetRace === 'dwarf') return pick(R.DWARF_NAMES);
        return _randomName.apply(this, arguments);
    };

    var _paramRate = Game_Enemy.prototype.inmateEdictParamRate;
    Game_Enemy.prototype.inmateEdictParamRate = function (paramId) {
        var rate = _paramRate.apply(this, arguments);
        if (this._wetRace === 'elf') {
            if (paramId === PARAM_AGILITY_ID) rate *= 1.25 * (has(E.ELF_HUNTERS) ? 0.6 : 1);
            if (paramId === PARAM_MAXSTAMINA_ID) rate *= 0.9;
        } else if (this._wetRace === 'dwarf') {
            if (paramId === PARAM_MAXSTAMINA_ID) rate *= 1.3 * (has(E.DWARF_GANGS) ? 0.7 : 1);
            if (paramId === PARAM_ENDURANCE_ID) rate *= 1.2;
            if (paramId === PARAM_AGILITY_ID) rate *= 0.85;
            if (paramId === PARAM_DEXTERITY_ID && has(E.DWARF_ALE)) rate *= 0.6;
        }
        return rate;
    };
    var _xRate = Game_Enemy.prototype.enemyEdictXParamRate;
    Game_Enemy.prototype.enemyEdictXParamRate = function (paramId) {
        var rate = _xRate.apply(this, arguments);
        if (paramId === XPARAM_EVA_ID && this._wetRace === 'elf') rate *= 1.15 * (has(E.ELF_HUMBLE) ? 0.4 : 1);
        return rate;
    };
    function tempted(enemy) {
        return (enemy._wetRace === 'elf' && has(E.ELF_TEMPT)) || (enemy._wetRace === 'dwarf' && has(E.DWARF_FLATTER));
    }
    ['enemyEdictTalkLvl', 'enemyEdictSightLvl'].forEach(function (fn) {
        var orig = Game_Enemy.prototype[fn];
        if (!orig) return console.error('[W.E.T] Razas: no existe ' + fn);
        Game_Enemy.prototype[fn] = function () {
            return orig.apply(this, arguments) + (tempted(this) ? 2 : 0);
        };
    });
})();
