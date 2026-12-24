// by DragnaStudios
(function () {
    function blockedRegions(ev) {
        if (ev._wetBlock === undefined) {
            var data = ev.event && ev.event();
            var tag = data && data.meta && data.meta.WET_Block;
            ev._wetBlock = tag && tag !== true
                ? String(tag).split(',').map(function (s) { return Number(s.trim()); }).filter(function (n) { return n > 0; })
                : null;
        }
        return ev._wetBlock;
    }

    var _canPass = Game_CharacterBase.prototype.canPass;
    Game_CharacterBase.prototype.canPass = function (x, y, d) {
        if (this instanceof Game_Event) {
            var list = blockedRegions(this);
            if (list && list.length) {
                var x2 = $gameMap.roundXWithDirection(x, d), y2 = $gameMap.roundYWithDirection(y, d);
                if (list.indexOf($gameMap.regionId(x2, y2)) >= 0) return false;
            }
        }
        return _canPass.apply(this, arguments);
    };
    var _canPassDiag = Game_CharacterBase.prototype.canPassDiagonally;
    Game_CharacterBase.prototype.canPassDiagonally = function (x, y, horz, vert) {
        if (this instanceof Game_Event) {
            var list = blockedRegions(this);
            if (list && list.length) {
                var x2 = $gameMap.roundXWithDirection(x, horz), y2 = $gameMap.roundYWithDirection(y, vert);
                if (list.indexOf($gameMap.regionId(x2, y2)) >= 0) return false;
            }
        }
        return _canPassDiag.apply(this, arguments);
    };
})();
