// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');

    var RANGE = WET.ID_RANGE = { skills: [5000, 5799], weapons: [500, 529] };
    var MARK = 'W.E.T';

    function inRange(id, range) { return typeof id === 'number' && id >= range[0] && id <= range[1]; }

    function repairEelStorage() {
        var file = path.join(WET.WWW, 'save', 'eelStorage.json');
        if (!fs.existsSync(file)) return;
        var data;
        try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('[W.E.T] eelStorage read', e); return; }
        var changed = false, clash = [];
        [['reservedSkills', RANGE.skills], ['reservedWeapons', RANGE.weapons]].forEach(function (pair) {
            var key = pair[0], range = pair[1];
            var mods = data[key] = data[key] || {};
            Object.keys(mods).forEach(function (mod) {
                if (mod === MARK) return;
                Object.keys(mods[mod] || {}).forEach(function (local) {
                    if (inRange(mods[mod][local], range)) clash.push(mod + ' ' + local + ': ' + mods[mod][local]);
                });
            });
            var mark = mods[MARK] = mods[MARK] || {};
            if (mark.rangeStart !== range[0] || mark.rangeEnd !== range[1]) {
                mark.rangeStart = range[0];
                mark.rangeEnd = range[1];
                changed = true;
            }
        });
        if (clash.length) console.warn('[W.E.T] Easy Edict Library ids inside the W.E.T range: ' + clash.join(', '));
        if (!changed) return;
        try {
            fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 2));
            fs.renameSync(file + '.tmp', file);
        } catch (e) { console.error('[W.E.T] eelStorage write', e); }
    }

    function extend(list, upto) {
        if (!list || list.length > upto || !list[1]) return;
        var template = list[1];
        for (var i = list.length; i <= upto; i++) {
            var o = JSON.parse(JSON.stringify(template));
            o.id = i; o.name = ''; o.note = ''; o.description = ''; o.iconIndex = 0;
            if ('stypeId' in o) o.stypeId = 0;
            if ('wtypeId' in o) o.wtypeId = 0;
            o.meta = {};
            list[i] = o;
        }
    }

    try { repairEelStorage(); } catch (e) { console.error('[W.E.T] id guard', e); }

    var _loadDatabase = DataManager.loadDatabase;
    DataManager.loadDatabase = function () {
        if (!DataManager._wetIdGuard) {
            DataManager._wetIdGuard = true;
            var inner = DataManager.onLoad;
            DataManager.onLoad = function (object) {
                if (WET.isData(object, '$dataSkills')) extend($dataSkills, RANGE.skills[1]);
                if (WET.isData(object, '$dataWeapons')) extend($dataWeapons, RANGE.weapons[1]);
                return inner.apply(this, arguments);
            };
        }
        return _loadDatabase.apply(this, arguments);
    };

    var SKILL_IDS_VERSION = 2;
    var OLD_SKILLS = [2200, 2999], SKILL_OFFSET = 2800;
    var VALUE_LISTS = ['_skills', '_newPassivesUnlocked'];
    var NESTED_LISTS = ['_passivesObtainedOn_keyDate_valueSkillID', '_passiveCategory'];
    var BY_ID = ['_skillsLearned', '_stsLearnSkills', '_stsCount', '_stsUsedGold', '_stsUsedSp', '_stsUsedItem',
                 '_stsUsedWeapon', '_stsUsedArmor', '_stsUsedVar', '_passivesObtainedOn_keySkillID_valueDate',
                 '_cooldownTurns', '_warmupTurns', '_cooldownTickRate',
                 '_passiveRequirement_base', '_passiveRequirement_extra', '_passiveRequirement_multi'];

    function skillMap() {
        var map = {}, n = 0;
        for (var id = OLD_SKILLS[0]; id <= OLD_SKILLS[1]; id++) {
            var s = $dataSkills[id + SKILL_OFFSET];
            if (s && s.name) { map[id] = id + SKILL_OFFSET; n++; }
        }
        return n ? map : null;
    }
    function mapList(list, map) {
        if (!Array.isArray(list)) return 0;
        var n = 0;
        for (var i = 0; i < list.length; i++) if (map[list[i]]) { list[i] = map[list[i]]; n++; }
        return n;
    }
    function moveKeys(obj, map) {
        if (!obj || typeof obj !== 'object') return 0;
        var n = 0;
        Object.keys(map).forEach(function (old) {
            if (obj[old] === undefined || obj[old] === null) return;
            if (obj[map[old]] === undefined || obj[map[old]] === null) obj[map[old]] = obj[old];
            if (Array.isArray(obj)) obj[old] = undefined; else delete obj[old];
            n++;
        });
        return n;
    }
    function migrateActor(actor, map) {
        var n = 0;
        VALUE_LISTS.forEach(function (k) { n += mapList(actor[k], map); });
        NESTED_LISTS.forEach(function (k) {
            if (Array.isArray(actor[k])) actor[k].forEach(function (inner) { n += mapList(inner, map); });
        });
        BY_ID.forEach(function (k) { n += moveKeys(actor[k], map); });
        return n;
    }

    WET.migrateSkillIds = function () {
        var sys = $gameSystem;
        if (!sys || sys._wetSkillIds === SKILL_IDS_VERSION) return;
        var usedWet = Object.keys(sys).some(function (k) {
            return k.indexOf('_wet') === 0 && k !== '_wetMapIds' && k !== '_wetSkillIds';
        });
        sys._wetSkillIds = SKILL_IDS_VERSION;
        var map = usedWet && skillMap();
        if (!map) return;
        var moved = 0;
        ($gameActors && $gameActors._data || []).forEach(function (a) { if (a) moved += migrateActor(a, map); });
        var nature = sys._wetNature;
        if (nature) moved += mapList(nature.queue, map);
        moved += mapList(sys._wetRacesSaved, map);
        if (moved) console.log('[W.E.T] Skill ids moved to ' + RANGE.skills[0] + '+: ' + moved + ' entries');
    };

    var _extract = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function () {
        _extract.apply(this, arguments);
        try { WET.migrateSkillIds(); } catch (e) { console.error('[W.E.T] skill ids', e); }
    };

    var _setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function () {
        _setupNewGame.apply(this, arguments);
        if ($gameSystem) $gameSystem._wetSkillIds = SKILL_IDS_VERSION;
    };
})();
