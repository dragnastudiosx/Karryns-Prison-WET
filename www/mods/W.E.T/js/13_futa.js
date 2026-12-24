// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var FUTA = WET.FUTA = {
        FIRST_ID: 501,
        SOURCE_IDS: [51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61,
                     91, 92, 93, 94, 95, 96, 97, 98, 99, 110, 111, 112, 113,
                     121, 122, 123, 124, 125, 126, 127, 128, 129,
                     141, 142, 143, 144, 145, 146, 147, 148, 149,
                     211, 212, 213, 214, 215, 216, 217, 218],
        ROW_HEIGHT: 2,
        CHANCE: 0.3,
        TRAIT_CHANCE: 0.45,
        TRAITS: { hung: 'Hung', shy: 'Shy', gushing: 'Gushing', dominant: 'Dominant', bratty: 'Bratty' },
        TONES: ['g2', 'g1', 'n', 'a1', 'a2'],
        SKIN: { 1: 'pale', 2: 'pale', 3: 'normal', 4: 'normal', 5: 'black', 6: 'normal', 7: 'normal', 8: 'normal',
                9: 'pale', 10: 'normal' },
        COCK_STYLE: { thug: ['cut'], prisoner: ['half'], nerd: ['half', 'skin'], rogue: ['half', 'cut'],
                      homeless: ['skin', 'half'] },
        TYPE_NAME: 'Futa',
        NAMES: ['Jessica', 'Ashley', 'Amber', 'Brittany', 'Tiffany', 'Crystal', 'Destiny', 'Heather', 'Megan',
                'Samantha', 'Vanessa', 'Monica', 'Rachel', 'Natalie', 'Victoria', 'Stephanie', 'Nicole', 'Jasmine',
                'Chloe', 'Bella', 'Sophie', 'Olivia', 'Emma', 'Ava', 'Mia', 'Lily', 'Grace', 'Hannah', 'Zoe', 'Ruby',
                'Scarlett', 'Violet', 'Hazel', 'Ivy', 'Luna', 'Stella', 'Aurora', 'Nora', 'Claire', 'Alice', 'Diana',
                'Fiona', 'Gwen', 'Holly', 'Jade', 'Kayla', 'Lola', 'Maya', 'Nina', 'Paige', 'Quinn', 'Roxy', 'Sasha',
                'Tara', 'Vera', 'Wendy', 'Yvonne', 'Zara', 'Bianca', 'Carla', 'Daisy', 'Erica', 'Felicia', 'Gina',
                'Helena', 'Iris', 'Jenna', 'Kelly', 'Lacey', 'Mandy', 'Naomi', 'Penny', 'Rosa', 'Sienna', 'Trixie',
                'Ursula', 'Valerie', 'Willow', 'Xena', 'Yasmin', 'Becky', 'Charlotte', 'Danielle', 'Evelyn', 'Faith',
                'Gabby', 'Harley', 'Kendra', 'Lexi', 'Morgan', 'Raven', 'Tasha', 'Bonnie', 'Cleo',
                'Anita Mann', 'Ivana Pound', 'Dixie Normus', 'Lotta Load', 'Wanda Wood', 'Ophelia Cox', 'Candy Cane',
                'Cherry Bomb', 'Big Bertha', 'Lady Longrod', 'Miss Hung', 'Peggy Pegs', 'Cocky Cathy', 'Tess Tickles',
                'Bea Hind', 'Willie Mae', 'Juicy Lucy', 'Dolly Dong', 'Sticky Vicky', 'Polly Pecker', 'Bratty Patty',
                'Krystal Ball', 'Barbie Bulge', 'Mona Lott', 'Ginger Snap', 'Holly Wood', 'Lucy Lust',
                'Miss Massive', 'Moxie', 'Tinkerbelle', 'Sugar'],
        EPITHET_CHANCE: 0.75,
        EPITHETS: {
            adj: ['Horny', 'Hung', 'Busty', 'Sultry', 'Bratty', 'Thicc', 'Shameless', 'Needy', 'Smug', 'Sweaty',
                  'Eager', 'Lewd', 'Thirsty', 'Pent-Up', 'Insatiable', 'Teasing', 'Dominant', 'Bossy', 'Cheeky',
                  'Wild', 'Throbbing', 'Leaking', 'Pouty', 'Spoiled', 'Kinky'],
            noun: ['Dickgirl', 'Vixen', 'Minx', 'Tease', 'Brat', 'Siren', 'Temptress', 'Bimbo', 'Goddess', 'Queen',
                   'Diva', 'Stud', 'Heartbreaker']
        },
        NAME_MAX: 34
    };

    FUTA.idOf = {};
    FUTA.SOURCE_IDS.forEach(function (src, i) { FUTA.idOf[src] = FUTA.FIRST_ID + i; });

    FUTA.mode = function () {
        if (WET.Debug && WET.Debug.futaMode != null) return WET.Debug.futaMode;
        var E = WET.EDICT;
        if (!E || !$gameActors || !$gameActors.actor(ACTOR_KARRYN_ID)) return 0;
        if (!WET.hasEdict(E.FUTA)) return 0;
        return WET.hasEdict(E.FUTA_TAKEOVER) ? 2 : 1;
    };

    FUTA.looks = function () {
        if (!FUTA._looks) {
            var dir = path.join(WET.MOD_DIR, 'img', 'enemies');
            FUTA._looks = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
                .map(function (f) { return /^(futa_(\d\d)_v\d\d)\.png$/.exec(f); })
                .filter(Boolean)
                .map(function (m) { return { key: m[1], girl: Number(m[2]) }; });
        }
        return FUTA._looks;
    };

    function setTag(note, tag, value) {
        var re = new RegExp('<' + tag + ':[^>]*>', 'i');
        var line = '<' + tag + ': ' + value + '>';
        return re.test(note) ? note.replace(re, line) : note + '\n' + line;
    }

    function futaNote(note) {
        note = note.replace(/<Enemy (Upgrade|Downgrade) Id:\s*(\d+)>/gi, function (m, kind, id) {
            var f = FUTA.idOf[Number(id)];
            return f ? '<Enemy ' + kind + ' Id: ' + f + '>' : '';
        });
        return setTag(note, 'Row Height', FUTA.ROW_HEIGHT);
    }

    function injectEnemies() {
        var last = FUTA.FIRST_ID + FUTA.SOURCE_IDS.length - 1;
        var filler = $dataEnemies[FUTA.SOURCE_IDS[0]];
        for (var i = $dataEnemies.length; i <= last; i++) {
            var blank = JSON.parse(JSON.stringify(filler));
            blank.id = i; blank.name = ''; blank.note = ''; blank.battlerName = '';
            $dataEnemies[i] = blank;
        }
        FUTA.SOURCE_IDS.forEach(function (src) {
            var t = $dataEnemies[src];
            if (!t) return;
            var e = JSON.parse(JSON.stringify(t));
            e.id = FUTA.idOf[src];
            e.name = 'Futa ' + t.name;
            e.note = futaNote(t.note);
            e.wetFuta = { source: src };
            DataManager.extractMetadata(e);
            $dataEnemies[e.id] = e;
        });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataEnemies')) injectEnemies();
    };

    FUTA.usedLooks = [];

    function pick(list) { return list[Math.randomInt(list.length)]; }

    FUTA.roll = function (enemy) {
        var looks = FUTA.looks();
        var free = looks.filter(function (l) { return FUTA.usedLooks.indexOf(l.key) < 0; });
        var look = pick(free.length ? free : looks) || { key: 'futa_01_v00', girl: 1 };
        FUTA.usedLooks.push(look.key);
        var styles = FUTA.COCK_STYLE[enemy.enemyType()] || ['half'];
        var trait = Math.random() < FUTA.TRAIT_CHANCE ? pick(Object.keys(FUTA.TRAITS)) : null;
        if (trait) enemy._wetEpithet = { adj: FUTA.TRAITS[trait] };
        return {
            look: look.key,
            tone: pick(FUTA.TONES),
            cock: 'human_' + pick(styles) + '_' + (FUTA.SKIN[look.girl] || 'normal'),
            trait: trait
        };
    };

    FUTA.chance = function (job) {
        var c = FUTA.CHANCE;
        if (FUTA.chanceBonus) c += FUTA.chanceBonus(job);
        return Math.max(0, Math.min(1, c));
    };

    Game_Enemy.prototype.isWetFuta = function () {
        return !!((this.enemy() && this.enemy().wetFuta) || this._wetFutaJob);
    };
    Game_Enemy.prototype.wetFuta = function () {
        if (!this.isWetFuta()) return null;
        if (!this._wetFuta) this._wetFuta = FUTA.roll(this);
        return this._wetFuta;
    };

    var _setupEnemyCock = Game_Enemy.prototype.setupEnemyCock;
    Game_Enemy.prototype.setupEnemyCock = function () {
        _setupEnemyCock.apply(this, arguments);
        var f = this.wetFuta();
        if (f) this._enemyCock = f.cock;
    };

    var SUFFIXES = ['_angry', '_blush', '_charge'];
    var _battlerName = Game_Enemy.prototype.battlerName;
    Game_Enemy.prototype.battlerName = function () {
        var name = _battlerName.apply(this, arguments);
        var f = this.wetFuta();
        if (!f || this._customEnemySprite || typeof name !== 'string') return name;
        var base = this.enemyType() + '_' + this.battlerNameNum();
        if (name.indexOf(base) !== 0) return name;
        var rest = name.slice(base.length);
        return f.look + (this._wetFutaJob ? FUTA.SMALL : '') + (SUFFIXES.indexOf(rest) >= 0 ? rest : '');
    };

    var _typeName = Game_Enemy.prototype.getEnemyTypeName;
    Game_Enemy.prototype.getEnemyTypeName = function () {
        return this.isWetFuta() ? FUTA.TYPE_NAME : _typeName.apply(this, arguments);
    };

    var _randomName = Game_Enemy.prototype.getRandomName;
    Game_Enemy.prototype.getRandomName = function () {
        if (!this.isWetFuta()) return _randomName.apply(this, arguments);
        var ep = FUTA.EPITHETS;
        this._wetEpithet = null;
        if (Math.random() < FUTA.EPITHET_CHANCE) {
            var isNoun = Math.random() < ep.noun.length / (ep.noun.length + ep.adj.length);
            this._wetEpithet = isNoun ? { noun: pick(ep.noun) } : { adj: pick(ep.adj) };
        }
        return pick(FUTA.NAMES);
    };

    function epithetName(enemy) {
        var ep = enemy._wetEpithet;
        if (!ep || enemy.hasNamePrefix() || !TextManager.isEnglish) return null;
        var full = enemy._randomEnemyName + ' the ' + (ep.noun || ep.adj + ' ' + FUTA.TYPE_NAME);
        return full.length <= FUTA.NAME_MAX ? full : null;
    }

    var _name = Game_Enemy.prototype.name;
    Game_Enemy.prototype.name = function () {
        if (this.isWetFuta() && !$gameParty.isInGloryBattle && this._randomEnemyName) {
            var full = epithetName(this);
            if (full) return full;
        }
        return _name.apply(this, arguments);
    };

    ['playEnemyVoice_Talk', 'playEnemyVoice_Skill', 'playEnemyVoice_SideJob'].forEach(function (fn) {
        var original = BattleManager[fn];
        if (!original) return;
        BattleManager[fn] = function (enemy) {
            FUTA.speaker = enemy;
            try { return original.apply(this, arguments); } finally { FUTA.speaker = null; }
        };
    });

    var VOICE = /^voice_(prisoner|thug)_[a-z]+\d$/;
    var _playEnemyVoiceSe = AudioManager.playEnemyVoiceSe;
    AudioManager.playEnemyVoiceSe = function (enemyVoice) {
        var e = FUTA.speaker;
        var f = e && e.wetFuta && e.wetFuta();
        if (f && enemyVoice && VOICE.test(enemyVoice.name)) {
            enemyVoice = Object.assign({}, enemyVoice, { name: 'WETF_' + f.tone + '_' + enemyVoice.name });
        }
        return _playEnemyVoiceSe.call(this, enemyVoice);
    };

    var _createBuffer = AudioManager.createBuffer;
    AudioManager.createBuffer = function (folder, name) {
        if (folder !== 'enemy' || !/^WETF_/.test(name)) return _createBuffer.apply(this, arguments);
        this._audioCacheEnemy = this._audioCacheEnemy || {};
        if (!this._audioCacheEnemy[name]) {
            this._audioCacheEnemy[name] = new WebAudio(WET.MOD_URL + 'audio/enemy/' + encodeURIComponent(name) + '.ogg');
        }
        return this._audioCacheEnemy[name];
    };

    function isModAudio(url) { return String(url).indexOf(WET.MOD_URL) >= 0; }
    var _webAudioLoad = WebAudio.prototype._load;
    WebAudio.prototype._load = function (url) {
        if (!isModAudio(url)) return _webAudioLoad.apply(this, arguments);
        this._wetPlain = true;
        var encrypted = Decrypter.hasEncryptedAudio;
        Decrypter.hasEncryptedAudio = false;
        try { return _webAudioLoad.apply(this, arguments); } finally { Decrypter.hasEncryptedAudio = encrypted; }
    };
    var _webAudioXhrLoad = WebAudio.prototype._onXhrLoad;
    WebAudio.prototype._onXhrLoad = function () {
        if (!this._wetPlain) return _webAudioXhrLoad.apply(this, arguments);
        var encrypted = Decrypter.hasEncryptedAudio;
        Decrypter.hasEncryptedAudio = false;
        try { return _webAudioXhrLoad.apply(this, arguments); } finally { Decrypter.hasEncryptedAudio = encrypted; }
    };

    FUTA.normalBattle = function (troopId) {
        var p = $gameParty;
        if (Karryn.isInMasturbationCouchPose()) return false;
        if (p.isInReceptionistBattle || p.isInWaitressBattle || p.isInGloryBattle || p.isInStripperBattle ||
            p.isInTrainerBattle || p.isRiotBattle()) return false;
        var special = [TROOP_GUARD_ID, TROOP_TEST_ID, TROOP_DEFEATED_LV1_ID, TROOP_DEFEATED_LV2_ID, TROOP_DEFEATED_LV3_ID,
                       TROOP_DEFEATED_LV4_ID, TROOP_DEFEATED_LV5_ID, TROOP_DEFEATED_GUARD_ID, TROOP_NIGHT_ID,
                       TROOP_ENDLESS_ID, TROOP_CUSTOM_ID];
        if (special.indexOf(troopId) >= 0) return false;
        if (WET.BARN_ENEMY && WET.BARN_ENEMY.isBarnTroop(troopId)) return false;
        return true;
    };

    function rowHeight(id) {
        var d = $dataEnemies[id];
        return (d && d.dataRowHeight) || 1;
    }

    FUTA.swapMembers = function (members, mode) {
        var out = members.map(function (m) { return Object.assign({}, m); });
        var rows = out.reduce(function (n, m) { return n + rowHeight(m.enemyId); }, 0);
        var order = out.map(function (m, i) { return i; }).sort(function () { return Math.random() - 0.5; });
        order.forEach(function (i) {
            var m = out[i];
            var f = FUTA.idOf[m.enemyId];
            if (!f || m.hidden || !$dataEnemies[f] || !$dataEnemies[f].wetFuta) return;
            if (mode === 1 && Math.random() >= FUTA.chance()) return;
            var extra = rowHeight(f) - rowHeight(m.enemyId);
            if (rows + extra <= TROOP_NORMAL_BATTLE_MAX_SIZE) {
                m.enemyId = f;
                rows += extra;
            } else if (mode === 2) {
                rows -= rowHeight(m.enemyId);
                out[i] = null;
            }
        });
        return out.filter(Boolean);
    };

    var _setup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function (troopId) {
        FUTA.usedLooks = [];
        var troop = $dataTroops[troopId];
        var mode = FUTA.mode();
        if (!troop || !mode || !FUTA.normalBattle(troopId)) return _setup.apply(this, arguments);
        var saved = troop.members;
        troop.members = FUTA.swapMembers(saved, mode);
        try {
            _setup.apply(this, arguments);
        } finally {
            troop.members = saved;
        }
    };

    FUTA.SWAP_SETUPS = ['setupRiotBattle', 'setupNightBattle', 'normalBattle_spawnEnemy'];
    FUTA.SWAP_SETUPS.forEach(function (fn) {
        var original = Game_Troop.prototype[fn];
        if (!original) return;
        Game_Troop.prototype[fn] = function () {
            var was = FUTA.swapping;
            FUTA.swapping = true;
            try { return original.apply(this, arguments); } finally { FUTA.swapping = was; }
        };
    });

    var _setupEnemyIdForBattle = Game_Troop.prototype.setupEnemyIdForBattle;
    Game_Troop.prototype.setupEnemyIdForBattle = function (enemyId) {
        var mode = FUTA.swapping ? FUTA.mode() : 0;
        var f = mode && FUTA.idOf[enemyId];
        if (f && (mode === 2 || Math.random() < FUTA.chance())) {
            var open = this._enemySpots.filter(function (s) { return !s; }).length;
            if (open >= rowHeight(f)) {
                var args = Array.prototype.slice.call(arguments);
                args[0] = f;
                return _setupEnemyIdForBattle.apply(this, args);
            }
            if (mode === 2) return false;
        }
        return _setupEnemyIdForBattle.apply(this, arguments);
    };

    FUTA.isFutaId = function (id) { return !!($dataEnemies[id] && $dataEnemies[id].wetFuta); };

    var _wantedInit = Wanted_Enemy.prototype.initialize;
    Wanted_Enemy.prototype.initialize = function (enemy) {
        _wantedInit.apply(this, arguments);
        var f = enemy && enemy.wetFuta && enemy.wetFuta();
        if (!f) return;
        this._wetFuta = { look: f.look, tone: f.tone, cock: f.cock, trait: f.trait || null };
        this._wetEpithet = enemy._wetEpithet || null;
        this._battlerName = f.look;
        if (enemy._wetFutaJob && FUTA.idOf[this._enemyId]) this._enemyId = FUTA.idOf[this._enemyId];
    };

    var _setupWanted = Game_Enemy.prototype.setupWanted;
    Game_Enemy.prototype.setupWanted = function (wantedStatus) {
        _setupWanted.apply(this, arguments);
        if (wantedStatus && wantedStatus._wetFuta) {
            this._wetFuta = Object.assign({}, wantedStatus._wetFuta);
            this._wetEpithet = wantedStatus._wetEpithet || null;
            FUTA.usedLooks.push(this._wetFuta.look);
        }
    };

    FUTA.HUMAN_TYPES = ['prisoner', 'thug', 'nerd', 'rogue', 'homeless'];
    var _findWantedIds = Game_Party.prototype.findAvailableWantedIds;
    Game_Party.prototype.findAvailableWantedIds = function (enemy) {
        var ids = _findWantedIds.apply(this, arguments);
        if (!enemy || !Array.isArray(ids)) return ids;
        var futaSlot = !!enemy.wetFuta;
        return ids.filter(function (id) {
            var w = this.getWantedEnemyById(id);
            if (!w) return true;
            if (FUTA.isFutaId(w._enemyId)) return futaSlot;
            return !futaSlot || FUTA.HUMAN_TYPES.indexOf(w._enemyType) < 0;
        }, this);
    };

    FUTA.SMALL = '_s';
    FUTA.JOB_SETUPS = ['setup_waitressBattle_customer', 'setup_stripperBattle_patron', 'setup_trainerBattle_gymGoer',
                       'setup_gloryBattle_guest'];

    FUTA.JOB_SETUPS.forEach(function (fn) {
        var original = Game_Troop.prototype[fn];
        if (!original) return;
        Game_Troop.prototype[fn] = function (enemyId) {
            var mode = FUTA.mode(), data = $dataEnemies[enemyId];
            var human = data && !data.wetFuta && FUTA.HUMAN_TYPES.indexOf(data.dataEnemyType) >= 0;
            var was = FUTA.jobFuta;
            FUTA.jobFuta = !!(mode && human && (mode === 2 || Math.random() < FUTA.chance(true)));
            try { return original.apply(this, arguments); } finally { FUTA.jobFuta = was; }
        };
    });

    var _findWanted = Prison.findAvailableWanted;
    Prison.findAvailableWanted = function () {
        if (FUTA.jobFuta) return false;
        return _findWanted.apply(this, arguments);
    };

    var _enemySetup = Game_Enemy.prototype.setup;
    Game_Enemy.prototype.setup = function () {
        if (FUTA.jobFuta) this._wetFutaJob = true;
        return _enemySetup.apply(this, arguments);
    };
})();
