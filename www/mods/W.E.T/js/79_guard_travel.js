// by DragnaStudios
(function () {
    var T = WET.Travel = {};
    T.DEST = [
        { id: 'v904', map: WET.MAP.NO_MANS_HOLLOW, x: 14, y: 16, d: 8, text: "Take me to No Man's Hollow." },
        { id: 'v900', map: WET.MAP.BARN, x: 16, y: 9, d: 8, text: 'Take me to the Barn.' }
    ];
    var GUARDS = [
        { key: 'map18_ev32_p1_choice_1', body: function (d, i) {
            return [{ code: 356, indent: i, parameters: ['TE_CALL_MAP_EVENT TakeGuard 1'] },
                { code: 201, indent: i, parameters: [0, d.map, d.x, d.y, d.d, 0] }];
        } },
        { key: 'commonevent150_choice_1', only: ['v900'], body: function (d, i) {
            return [{ code: 250, indent: i, parameters: [{ name: '+Footstep1', volume: 90, pitch: 110, pan: 0 }] },
                { code: 356, indent: i, parameters: ['MapScrollDisable 0'] },
                { code: 201, indent: i, parameters: [0, d.map, d.x, d.y, d.d, 0] }];
        } }
    ];

    function store() {
        if (!$gameSystem._wetVisited) $gameSystem._wetVisited = {};
        return $gameSystem._wetVisited;
    }
    T.visited = function (mapId) {
        if ($gameSystem && $gameSystem._wetVisited && $gameSystem._wetVisited[mapId]) return true;
        var names = $gameParty && $gameParty._mapNames;
        return !!(names && names[mapId]);
    };
    T.DEST.forEach(function (d) {
        Object.defineProperty(T, d.id, { get: function () { return !!$gameMap && $gameMap.mapId() !== d.map && T.visited(d.map); } });
    });

    var _setup = Game_Map.prototype.setup;
    Game_Map.prototype.setup = function (mapId) {
        _setup.apply(this, arguments);
        if (T.DEST.some(function (d) { return d.map === mapId; })) store()[mapId] = true;
    };

    function inject(list) {
        if (!list) return;
        for (var i = 0; i < list.length; i++) {
            var c = list[i];
            if (c.code !== 102 || c._wetTravel) continue;
            var keys = JSON.stringify(c.parameters[0]);
            var guard = GUARDS.filter(function (g) { return keys.indexOf(g.key) >= 0; })[0];
            if (!guard) continue;
            c._wetTravel = true;
            var ind = c.indent, first = c.parameters[0].length, end = i + 1;
            while (end < list.length && !(list[end].code === 404 && list[end].indent === ind)) end++;
            if (end >= list.length) continue;
            var add = [];
            T.DEST.filter(function (d) { return !guard.only || guard.only.indexOf(d.id) >= 0; }).forEach(function (d, k) {
                var label = d.text + ' if(WET.Travel.' + d.id + ')';
                c.parameters[0].push(label);
                add.push({ code: 402, indent: ind, parameters: [first + k, label] });
                add = add.concat(guard.body(d, ind + 1));
                add.push({ code: 0, indent: ind + 1, parameters: [] });
            });
            Array.prototype.splice.apply(list, [end, 0].concat(add));
            i = end + add.length;
        }
    }
    function injectCommon() {
        if (window.$dataCommonEvents) $dataCommonEvents.forEach(function (ev) { if (ev) inject(ev.list); });
    }
    function injectMap() {
        if (window.$dataMap && $dataMap.events) $dataMap.events.forEach(function (ev) {
            if (ev) ev.pages.forEach(function (p) { inject(p.list); });
        });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataCommonEvents')) injectCommon();
        else if (WET.isData(object, '$dataMap')) injectMap();
    };
    injectCommon();
})();
