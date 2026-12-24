// by DragnaStudios
(function () {
    var COLS = 16, SIZE = 32;
    WET.ICON_BASE = 720;

    var ORDER = [
        'STALLS_1', 'STALLS_2', 'STALLS_3', 'FORAGE', 'SILO', 'HANDS', 'BEDDING', 'GATES', 'GATE_KEYS', 'SEDATIVE',
        'QUOTA', 'QUOTA_2', 'BREEDING', 'MARKET', 'APHRODISIAC', 'LATCHES', 'STUD', 'BREED_PROGRAM', 'OPEN_BARN',
        'HANDS_ON', 'KENNEL', 'PIG_FARM', 'HORSE_RANCH', 'RUTTING', 'DOCILE', 'STRICT', 'RATIONING', 'SHOWS', 'MUSK',
        'OVERTIME', 'CONTRACT', 'TRADERS', 'PATROLS', 'EXOTIC', 'HAGGLING', 'AUCTION', 'TRAINER', 'OBEDIENCE',
        'RIBBONS', 'RESTOCK', 'FEEDING', 'STABLEMEN', 'HORMONE',
        'FUTA', 'FUTA_TAKEOVER', 'FUTA_OFF',
        'FUTA_CELLS', 'FUTA_HUNG', 'FUTA_CHASTITY', 'FUTA_GIRLS_NIGHT', 'FUTA_SHOWCASE', 'FUTA_PHEROMONE',
        'NAMI', 'NAMI_ROUNDS', 'NAMI_WARDS', 'NAMI_RAPID', 'NAMI_TRADE', 'NAMI_MARTIAL', 'NAMI_OPEN_DOOR', 'NAMI_SECRET'
    ];
    ['BRACELET', 'RING', 'EARRINGS', 'NECKLACE', 'MISC'].forEach(function (type) {
        ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'LEWD', 'CURSED'].forEach(function (rarity) {
            ORDER.push('SHOP_' + type + '_' + rarity);
        });
    });
    ORDER.push('RACES', 'ELF', 'DWARF');
    ORDER.push('ESTRUS_MIST', 'WARDEN_SCENT');
    ORDER.push('INF_MOVE', 'INF_CHART', 'INF_SHEET', 'INF_COVER', 'INF_CLEAN', 'INF_BANDAGE', 'INF_OINTMENT', 'INF_INJECT', 'INF_PILLS',
               'INF_REASSURE', 'INF_REST', 'INF_END', 'INF_FLIRT', 'INF_LEAN', 'INF_TENT', 'INF_TIP', 'INF_HANDJOB', 'INF_HJ_FAST', 'INF_HJ_SQUEEZE',
               'INF_BLOWJOB', 'INF_LICK', 'INF_SUCK', 'INF_SUCK_HARD', 'INF_DEEPTHROAT', 'INF_STRADDLE', 'INF_GRIND', 'INF_TAKE_PUSSY', 'INF_TAKE_ANAL',
               'INF_RIDE', 'INF_BOUNCE', 'INF_HIPS', 'INF_STOP',
               'INF_DUTY', 'INF_BEDS', 'INF_WARD', 'INF_PAID', 'INF_RUMORS', 'INF_SEDATIVES', 'INF_SHOTS', 'INF_UNIFORM', 'INF_OVERTIME', 'INF_SWIRL', 'INF_ASIDE',
               'INF_LOOK_EYES', 'INF_LOOK_COCK', 'INF_SAMPLES', 'INF_STRAPS', 'INF_TRAINING', 'INF_TRIAGE', 'INF_NOPANTIES', 'INF_GUARDS', 'INF_INCENSE');
    ORDER.push('PR_INSPECT', 'PR_SOLITARY', 'PR_PUNISH', 'PR_CURFEW', 'PR_SNITCH', 'PR_INSPECTOR', 'PR_LAUNDRY', 'PR_WORKSHOP',
               'PR_CHAINGANG', 'PR_KITCHEN', 'PR_CONTRABAND', 'PR_LIBRARY', 'PR_MOVIES', 'PR_GYM', 'PR_SHOWERS', 'PR_CONJUGAL',
               'PR_SUPPLY', 'PR_HOTLINE', 'PR_GUARD_INF', 'PR_STABLE_HANDS',
               'SUPPLY_ESPRESSO', 'SUPPLY_CANDY', 'SUPPLY_TEA', 'SUPPLY_BRIBE');
    ORDER.push('INF_GROUP');
    ORDER.push('H_OPEN_BODY', 'H_BODY_TAX', 'H_WALL_DUTY', 'H_LUST_DEBT', 'H_HUNGER', 'H_CHAINED', 'H_PRIDE', 'H_OATH');
    ORDER.push('NMH_WORD', 'NMH_QUEUE', 'NMH_FESTIVAL', 'NMH_COIN', 'NMH_NOPULL', 'NMH_BOTH');
    WET.ICON = {};
    ORDER.forEach(function (key, i) { WET.ICON[key] = WET.ICON_BASE + i; });

    var SHEETS = { IconSet: 'WET_Icons', IconSetGray: 'WET_IconsGray' };

    function loadModSheet(name) {
        var url = WET.MOD_URL + 'img/system/' + name + '.png';
        var enc = encodeURI(url);
        if (Decrypter._ignoreList.indexOf(enc) < 0) Decrypter._ignoreList.push(enc);
        return ImageManager.loadNormalBitmap(enc, 0);
    }

    var _loadSystem = ImageManager.loadSystem;
    ImageManager.loadSystem = function (filename, hue) {
        var original = _loadSystem.apply(this, arguments);
        var sheet = SHEETS[filename];
        if (!sheet || hue) return original;
        var key = this._generateCacheKey('W.E.T', filename);
        var merged = this.cache.getItem(key);
        if (merged) return merged;

        var extra = loadModSheet(sheet);
        merged = new Bitmap(COLS * SIZE, SIZE);
        merged._loadingState = 'loading';
        merged._url = original._url;
        var finish = function () {
            if (!original.isReady() || !extra.isReady() || merged._loadingState === 'loaded') return;
            var top = Math.max(original.height, WET.ICON_BASE / COLS * SIZE);
            var h = extra.isError() ? top : top + extra.height;
            merged.resize(COLS * SIZE, h);
            merged.blt(original, 0, 0, original.width, original.height, 0, 0);
            if (!extra.isError()) merged.blt(extra, 0, 0, extra.width, extra.height, 0, top);
            merged.smooth = original.smooth;
            merged._loadingState = 'loaded';
            merged._callLoadListeners();
        };
        original.addLoadListener(finish);
        extra.addLoadListener(finish);
        this.cache.setItem(key, merged);
        return merged;
    };
})();
