// by DragnaStudios
(function () {
    var Stable = WET.Stable;

    var BARN = WET.BARN_ENEMY = {
        FIRST_ID: 401,
        PER_SPECIES: 20,
        TEMPLATE: { dogman: 222, pigman: 184, horseman: 232 },
        ROW_HEIGHT: { dogman: 1, pigman: 1, horseman: 2 },
        COCK: { dogman: 'Werewolf', pigman: 'Human', horseman: 'Yeti' },
        TEMPER_ANGER: { '-1': 0.75, '0': 1, '1': 1.3 },
        TROOPS: [
            { id: 401, kind: 'dog',   name: 'Barn Dogs',   members: ['dogman', 'dogman', 'dogman'] },
            { id: 402, kind: 'pig',   name: 'Barn Pigs',   members: ['pigman', 'pigman', 'pigman'] },
            { id: 403, kind: 'horse', name: 'Barn Horses', members: ['horseman', 'horseman'] },
            { id: 404, kind: 'mixed', name: 'Barn Mixed',  members: ['dogman', 'pigman', 'horseman'] },
            { id: 405, kind: 'stall', name: 'Barn Stall',  members: ['dogman'] }
        ],
        TEMPLATE_TROOP: 231,
        BATTLE_COMMON_EVENT: 50,
        NAMES: {
            dogman: ['Rex', 'Max', 'Buster', 'Duke', 'Rocky', 'Bruno', 'Tank', 'Brutus', 'Zeus', 'Diesel', 'Bandit', 'Rusty',
                     'Shadow', 'Thor', 'Hunter', 'Boomer', 'Fang', 'Ranger', 'Butch', 'Spike', 'Rocco', 'Bear', 'Bolt',
                     'Jax', 'Ace', 'Odin', 'Loki', 'Rufus', 'Moose', 'Gunner', 'Ziggy', 'Champ', 'Cooper', 'Murphy',
                     'Toby', 'Bentley', 'Hank', 'Otis', 'Ralph', 'Kaiser', 'Wolfie', 'Scout', 'Fido', 'Bones', 'Tyson',
                     'Hachi', 'Blue', 'Rambo', 'Sarge', 'Dozer',
                     'Barksalot', 'Mr. Wiggles', 'Chewbarka', 'Woofgang', 'Bark Twain', 'Droolius',
                     'Biscuit', 'Meatball', 'Sniffles', 'Pupperoni', 'Cpt. Slobber', 'Fluffington',
                     'Snoop Doggo', 'Furrari', 'Barkley', 'Muttley', 'Humpsalot', 'Kibbles', 'Noodle', 'Bork'],
            pigman: ['Porky', 'Hamlet', 'Truffle', 'Wilbur', 'Snout', 'Chops', 'Hogan', 'Trotter', 'Gristle', 'Boris',
                     'Mudsy', 'Grunt', 'Tubbs', 'Brisket', 'Rasher', 'Bruno', 'Otto', 'Gus', 'Norbert', 'Mortimer',
                     'Bubba', 'Harold', 'Bertram', 'Rufus', 'Moe', 'Clyde', 'Gordo', 'Barnaby', 'Wallace', 'Ogden',
                     'Hubert', 'Dudley', 'Elmer', 'Floyd', 'Hector', 'Lardo', 'Tusk', 'Snorty', 'Bristle', 'Babe',
                     'Kevin Bacon', 'Pork Chop', 'Bacon Bits', 'Oinksalot', 'Piggy Smalls', 'Hogzilla',
                     'Hamuel', 'Swinestein', 'Bonapork', 'Big Pig', 'Sausage', 'Lard',
                     'Oinkers', 'Slop', 'Mr. Truffles', 'Hambo', 'Spare Ribs', 'Snoutula', 'Sir Hamsalot'],
            horseman: ['Thunder', 'Blaze', 'Titan', 'Comet', 'Goliath', 'Maverick', 'Storm', 'Apollo', 'Bronco',
                       'Hercules', 'Jumper', 'Midnight', 'Samson', 'Trojan', 'Colt', 'Atlas', 'Ranger', 'Hoss',
                       'Spirit', 'Shadowfax', 'Duke', 'Diablo', 'Cyclone', 'Outlaw', 'Tornado', 'Rebel', 'Ajax', 'Rocket',
                       'Phantom', 'Bandit', 'Major', 'Chief', 'Zeus', 'Brutus', 'Caesar', 'Magnum', 'Cobalt', 'Domino',
                       'Ember', 'Hurricane',
                       'Big Mac', 'Usain Colt', 'Hoof Hearted', 'Neighthan', 'Trotsalot', 'Mane Event',
                       'McHorseface', 'Hay-Z', 'Gallop Poll', 'Clip Clop', 'Seabiscuit', 'Neighpoleon',
                       'Gallopsalot', 'Pony Soprano', 'Hoofington', 'Trotsky', 'Mustache', 'Carrot Top']
        },
        EPITHET_CHANCE: 0.75,
        EPITHETS: {
            dogman: {
                adj: ['Alpha', 'Loyal', 'Feral', 'Mangy', 'Drooling', 'Horny', 'Rabid', 'Good', 'Bad', 'Stray', 'Big',
                      'Shaggy', 'Howling', 'Sniffing', 'Hungry', 'Slobbering', 'Clingy', 'Spoiled', 'Lazy', 'Eager'],
                noun: ['Mutt', 'Hound', 'Good Boy', 'Lapdog', 'Mongrel', 'Top Dog', 'Underdog', 'Bad Boy']
            },
            pigman: {
                adj: ['Greedy', 'Filthy', 'Fat', 'Muddy', 'Hungry', 'Smelly', 'Lazy', 'Horny', 'Grunting', 'Chubby',
                      'Sweaty', 'Snorting', 'Lucky', 'Spoiled', 'Gluttonous', 'Juicy', 'Prize', 'Stubborn'],
                noun: ['Hog', 'Boar', 'Swine', 'Porker', 'Oinker', 'Piglet', 'Mud King', 'Prize Hog']
            },
            horseman: {
                adj: ['Wild', 'Untamed', 'Proud', 'Champion', 'Hung', 'Raging', 'Galloping', 'Noble', 'Restless',
                      'Mighty', 'Purebred', 'Kicking', 'Fiery', 'Snorting', 'Stubborn', 'Prize'],
                noun: ['Stallion', 'Stud', 'Mustang', 'Steed', 'Workhorse', 'Racehorse', 'Bronco', 'Warhorse']
            }
        },
        NAME_MAX: 34,
        POSE_SKILLS: [1600, 1799],
        AROUSED_VOLUME: 85
    };

    BARN.enemyId = function (species, breed) {
        return BARN.FIRST_ID + WET.SPECIES.indexOf(species) * BARN.PER_SPECIES + (breed || 0);
    };
    BARN.isBarnTroop = function (troopId) {
        return BARN.TROOPS.some(function (t) { return t.id === troopId; });
    };
    function troopDef(key) {
        return BARN.TROOPS.filter(function (t) { return t.id === key || t.kind === key; })[0] || null;
    }

    function blankLike(template, id) {
        var o = JSON.parse(JSON.stringify(template));
        o.id = id; o.name = ''; o.note = ''; o.battlerName = '';
        return o;
    }

    function setTag(note, tag, value) {
        var re = new RegExp('<' + tag + ':[^>]*>', 'i');
        var line = '<' + tag + ': ' + value + '>';
        return re.test(note) ? note.replace(re, line) : note + '\n' + line;
    }

    function enemyNote(template, species, breed) {
        var note = template.note
            .replace(/<Enemy (?:Upgrade|Downgrade) (?:Req|Id):[^>]*>\n?/gi, '')
            .replace(/<Min Appear Req:[^>]*>\n?/gi, '')
            .replace(/<AI Pose(?:Start|Join) Skills:[^>]*>\n?/gi, '')
            .replace(/<Counter Skills:[^>]*>\n?/gi, '');
        note = note.replace(/<AI Charge Skills:([^>]*)>/i, function (m, list) {
            var ids = list.split(',').map(function (x) { return x.trim(); }).filter(function (x) {
                var n = Number(x);
                return x && !(n >= BARN.POSE_SKILLS[0] && n <= BARN.POSE_SKILLS[1]);
            });
            return ids.length ? '<AI Charge Skills: ' + ids.join(',') + '>' : '';
        });
        note = setTag(note, 'Row Height', BARN.ROW_HEIGHT[species]);
        note = setTag(note, 'Enemy Cock', BARN.COCK[species]);
        var anger = /<Base Anger:\s*(\d+)>/i.exec(note);
        if (anger) note = setTag(note, 'Base Anger', Math.round(Number(anger[1]) * BARN.TEMPER_ANGER[String(breed.temper || 0)]));
        var amount = /<Ejaculation Amount:\s*([\d.]+)>/i.exec(note);
        if (amount) note = setTag(note, 'Ejaculation Amount', Math.round(Number(amount[1]) * breed.volume));
        return note + '\n<Tags: DontAddWanted>';
    }

    function injectEnemies() {
        var last = BARN.enemyId(WET.SPECIES[WET.SPECIES.length - 1], BARN.PER_SPECIES - 1);
        var filler = $dataEnemies[BARN.TEMPLATE.dogman];
        for (var i = $dataEnemies.length; i <= last; i++) $dataEnemies[i] = blankLike(filler, i);
        WET.SPECIES.forEach(function (species) {
            var template = $dataEnemies[BARN.TEMPLATE[species]];
            WET.BREEDS[species].forEach(function (breed, index) {
                var id = BARN.enemyId(species, index);
                var e = blankLike(template, id);
                e.name = breed.name + ' ' + WET.SPECIES_NAME[species];
                e.battlerName = WET.breedArt(species, index);
                e.note = enemyNote(template, species, breed);
                e.wetBarn = { species: species, breed: index };
                DataManager.extractMetadata(e);
                $dataEnemies[id] = e;
            });
        });
    }

    function injectTroops() {
        var template = $dataTroops[BARN.TEMPLATE_TROOP];
        var last = BARN.TROOPS[BARN.TROOPS.length - 1].id;
        for (var i = $dataTroops.length; i <= last; i++) {
            $dataTroops[i] = { id: i, name: '', members: [], pages: JSON.parse(JSON.stringify(template.pages)) };
        }
        BARN.TROOPS.forEach(function (def) {
            $dataTroops[def.id] = {
                id: def.id, name: def.name, pages: JSON.parse(JSON.stringify(template.pages)),
                members: def.members.map(function (s) {
                    return { enemyId: BARN.enemyId(s, 0), x: 0, y: 436, hidden: false };
                })
            };
        });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataEnemies')) injectEnemies();
        if (WET.isData(object, '$dataTroops')) injectTroops();
    };

    function barnInfo(enemy) { return enemy.enemy() && enemy.enemy().wetBarn; }

    var SUFFIXES = ['_angry', '_blush', '_charge'];
    function _typeOf(enemy) { return enemy._enemyType; }
    var _battlerName = Game_Enemy.prototype.battlerName;
    Game_Enemy.prototype.battlerName = function () {
        var masked = this._wetMaskType, name;
        this._wetMaskType = false;
        try { name = _battlerName.apply(this, arguments); } finally { this._wetMaskType = masked; }
        var info = barnInfo(this);
        if (!info || this._customEnemySprite || typeof name !== 'string') return name;
        var base = _typeOf(this) + '_' + this.battlerNameNum(), alt = 'WetAnimal_' + this.battlerNameNum();
        if (name.indexOf(alt) === 0) base = alt;
        else if (name.indexOf(base) !== 0) return name;
        var rest = name.slice(base.length);
        return WET.breedArt(info.species, info.breed) + (SUFFIXES.indexOf(rest) >= 0 ? rest : '');
    };

    var _typeName = Game_Enemy.prototype.getEnemyTypeName;
    Game_Enemy.prototype.getEnemyTypeName = function () {
        var info = barnInfo(this);
        if (!info) return _typeName.apply(this, arguments);
        return WET.SPECIES_NAME[info.species];
    };

    function pick(list) { return list[Math.randomInt(list.length)]; }

    BARN.pendingNames = {};
    var _randomName = Game_Enemy.prototype.getRandomName;
    Game_Enemy.prototype.getRandomName = function () {
        var info = barnInfo(this);
        if (!info) return _randomName.apply(this, arguments);
        var ep = BARN.EPITHETS[info.species];
        this._wetEpithet = null;
        if (Math.random() < BARN.EPITHET_CHANCE) {
            var isNoun = Math.random() < ep.noun.length / (ep.noun.length + ep.adj.length);
            this._wetEpithet = isNoun ? { noun: pick(ep.noun) } : { adj: pick(ep.adj) };
        }
        var given = BARN.pendingNames[this.enemyId()];
        if (given) { delete BARN.pendingNames[this.enemyId()]; return given; }
        return pick(BARN.NAMES[info.species]);
    };

    function epithetName(enemy, info) {
        var ep = enemy._wetEpithet;
        if (!ep || enemy.hasNamePrefix() || !TextManager.isEnglish) return null;
        var full = enemy._randomEnemyName + ' the ' + (ep.noun || ep.adj + ' ' + WET.SPECIES_NAME[info.species]);
        return full.length <= BARN.NAME_MAX ? full : null;
    }

    var _name = Game_Enemy.prototype.name;
    Game_Enemy.prototype.name = function () {
        var info = barnInfo(this);
        if (info && !$gameParty.isInGloryBattle && this._randomEnemyName) {
            var full = epithetName(this, info);
            if (full) return full;
        }
        return _name.apply(this, arguments);
    };

    var _setPleasure = Game_Enemy.prototype.setPleasure;
    Game_Enemy.prototype.setPleasure = function () {
        _setPleasure.apply(this, arguments);
        var info = barnInfo(this);
        if (!info || !$gameParty.inBattle()) return;
        var aroused = this.isAroused();
        if (aroused && !this._wetAroused && WET.playCreatureCry) WET.playCreatureCry(info.species, BARN.AROUSED_VOLUME);
        this._wetAroused = aroused;
    };

    BARN.picks = null;

    function rollMembers(def) {
        return def.members.map(function (species) { return { species: species, breed: Stable.rollBreed(species) }; });
    }

    var _setup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function (troopId) {
        var troop = $dataTroops[troopId];
        if (!troop || !BARN.isBarnTroop(troopId)) return _setup.apply(this, arguments);
        var saved = troop.members;
        var picks = BARN.picks || rollMembers(troopDef(troopId));
        BARN.picks = null;
        troop.members = picks.map(function (p) {
            var id = BARN.enemyId(p.species, p.breed);
            if (p.name) BARN.pendingNames[id] = p.name;
            return { enemyId: id, x: 0, y: 436, hidden: false };
        });
        BARN.inSetup = true;
        var karryn = $gameActors.actor(ACTOR_KARRYN_ID), ownHasEdict = karryn && karryn.hasOwnProperty('hasEdict') ? karryn.hasEdict : null;
        var failed = typeof EDICT_FAILED_STATE_EFFECTS !== 'undefined' ? EDICT_FAILED_STATE_EFFECTS : -1;
        if (karryn) {
            var baseHasEdict = karryn.hasEdict;
            karryn.hasEdict = function (id) { return id === failed ? false : baseHasEdict.apply(this, arguments); };
        }
        try {
            _setup.apply(this, arguments);
        } finally {
            if (karryn) { if (ownHasEdict) karryn.hasEdict = ownHasEdict; else delete karryn.hasEdict; }
            BARN.inSetup = false;
            BARN.pendingNames = {};
            troop.members = saved;
        }
        var used = [];
        picks.forEach(function (p) {
            if (!p.token) return;
            var enemy = this.members().filter(function (e) {
                return used.indexOf(e) < 0 && e.enemyId() === BARN.enemyId(p.species, p.breed);
            })[0];
            if (enemy) {
                used.push(enemy);
                BARN.syncIdentity(enemy, p.token);
                enemy._wetEscapeStrength = p.token.loose ? 1 + (p.token.craft || 0) * WET.DAWN.ESCAPE.strengthPerTraining : 1;
            }
        }, this);
    };

    var _enemyParamRate = Game_Enemy.prototype.paramRate;
    Game_Enemy.prototype.paramRate = function (paramId) {
        var r = _enemyParamRate.apply(this, arguments);
        return this._wetEscapeStrength && paramId >= 2 ? r * this._wetEscapeStrength : r;
    };

    BARN.syncIdentity = function (enemy, t) {
        var b = t.battle;
        if (!b) {
            t.battle = {
                name: enemy._randomEnemyName,
                epithet: enemy._wetEpithet || null,
                prefix: enemy.hasNamePrefix() ? enemy.getNamePrefix() : null,
                prefixType: enemy.hasNamePrefix() ? enemy.getNamePrefixType() : null
            };
            if (t.name) t.battle.name = t.name;
            return;
        }
        enemy.setRandomName(t.name || b.name);
        enemy._wetEpithet = b.epithet;
        if (b.prefix) {
            enemy.addNamePrefix(b.prefix, b.prefixType);
        } else {
            enemy._hasEnemyNamePrefix = false;
            enemy._enemyNamePrefix = false;
            enemy._enemyNamePrefixType = false;
        }
    };

    WET.creatureName = function (t) {
        return (t && (t.name || (t.battle && t.battle.name))) || '';
    };

    var _findWanted = Prison.findAvailableWanted;
    Prison.findAvailableWanted = function () {
        if (BARN.inSetup) return false;
        return _findWanted.apply(this, arguments);
    };

    BARN.battleList = function (troopId) {
        var list = JSON.parse(JSON.stringify($dataCommonEvents[BARN.BATTLE_COMMON_EVENT].list));
        list.forEach(function (cmd) {
            if ((cmd.code === 355 || cmd.code === 655) && /Prison\.setTroopIds\(\)/.test(cmd.parameters[0])) {
                cmd.parameters[0] = cmd.parameters[0].replace('Prison.setTroopIds();',
                    '$gameVariables.setValue(VARIABLE_TROOPID_ID, ' + troopId + ');');
            }
        });
        return list;
    };

    BARN.prepare = function (kind, arg) {
        var def = troopDef(kind);
        if (!def) return null;
        if (kind === 'stall') {
            var stall = Stable.stall(Number(arg) || 1);
            var t = stall && stall.token;
            if (!t) return null;
            BARN.picks = [{ species: t.species, breed: t.breed || 0, name: WET.creatureName(t), token: t }];
        } else {
            BARN.picks = rollMembers(def);
        }
        return BARN.battleList(def.id);
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command !== 'WET_BarnBattle') return;
        var list = BARN.prepare(String(args[0] || 'mixed').toLowerCase(), args[1]);
        if (list) this.setupChild(list, this._eventId);
    };

    BARN.queue = function (kind, arg) { BARN.queued = { kind: kind, arg: arg }; };
    var _setupStarting = Game_Map.prototype.setupStartingEvent;
    Game_Map.prototype.setupStartingEvent = function () {
        if (BARN.queued && !this._interpreter.isRunning()) {
            var q = BARN.queued;
            BARN.queued = null;
            var list = BARN.prepare(q.kind, q.arg);
            if (list) { this._interpreter.setup(list, 0); return true; }
        }
        return _setupStarting.apply(this, arguments);
    };
})();
