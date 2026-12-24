// by DragnaStudios
(function () {
    var fs = require('fs');
    var path = require('path');
    var KEY_END = 35;
    var OUT_DIR = path.join(WET.WWW, '..', 'map_exports');
    var TILE = 48;

    function pad(id) { return ('000' + id).slice(-3); }

    function waitBitmaps(bitmaps) {
        return new Promise(function (resolve, reject) {
            (function check() {
                if (bitmaps.some(function (b) { return b.isError(); })) return reject(new Error('tileset image missing'));
                if (bitmaps.every(function (b) { return b.isReady(); })) return resolve();
                setTimeout(check, 50);
            })();
        });
    }

    function savePng(bitmap, file) {
        var data = bitmap._canvas.toDataURL('image/png').split(',')[1];
        fs.writeFileSync(file, Buffer.from(data, 'base64'));
    }

    function drawTiles(tm, map, out) {
        var tableEdge = 10000;
        var passes = [[], []];
        for (var my = 0; my < map.height; my++) {
            for (var mx = 0; mx < map.width; mx++) {
                var t0 = tm._readMapData(mx, my, 0), t1 = tm._readMapData(mx, my, 1);
                var t2 = tm._readMapData(mx, my, 2), t3 = tm._readMapData(mx, my, 3);
                var shadow = tm._readMapData(mx, my, 4), up1 = tm._readMapData(mx, my - 1, 1);
                var lower = [], upper = [];
                (tm._isHigherTile(t0) ? upper : lower).push(t0);
                (tm._isHigherTile(t1) ? upper : lower).push(t1);
                lower.push(-shadow);
                if (tm._isTableTile(up1) && !tm._isTableTile(t1) && !Tilemap.isShadowingTile(t0)) lower.push(tableEdge + up1);
                (tm._isHigherTile(t2) ? upper : lower).push(t2);
                (tm._isHigherTile(t3) ? upper : lower).push(t3);
                passes[0].push([mx, my, lower, shadow, up1]);
                passes[1].push([mx, my, upper]);
            }
        }
        passes[0].forEach(function (c) {
            var dx = c[0] * TILE, dy = c[1] * TILE;
            c[2].forEach(function (id) {
                if (id < 0) tm._drawShadow(out, c[3], dx, dy);
                else if (id >= tableEdge) tm._drawTableEdge(out, c[4], dx, dy);
                else tm._drawTile(out, id, dx, dy);
            });
        });
        passes[1].forEach(function (c) {
            c[2].forEach(function (id) { tm._drawTile(out, id, c[0] * TILE, c[1] * TILE); });
        });
    }

    function drawGrid(w, h) {
        var b = new Bitmap(w * TILE, h * TILE);
        var ctx = b._context;
        ctx.strokeStyle = 'rgba(255,0,255,0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var x = 0; x <= w; x++) { ctx.moveTo(x * TILE + 0.5, 0); ctx.lineTo(x * TILE + 0.5, h * TILE); }
        for (var y = 0; y <= h; y++) { ctx.moveTo(0, y * TILE + 0.5); ctx.lineTo(w * TILE, y * TILE + 0.5); }
        ctx.stroke();
        b._setDirty();
        return b;
    }

    function drawRegions(map) {
        var b = new Bitmap(map.width * TILE, map.height * TILE);
        var n = map.width * map.height;
        b.fontSize = 18;
        for (var i = 0; i < n; i++) {
            var r = map.data[5 * n + i];
            if (!r) continue;
            var x = (i % map.width) * TILE, y = Math.floor(i / map.width) * TILE;
            var color = r === 8 ? 'rgba(255,0,0,0.45)' : r === 9 ? 'rgba(0,255,0,0.45)' : 'hsla(' + (r * 47 % 360) + ',90%,50%,0.45)';
            b.fillRect(x, y, TILE, TILE, color);
            b.drawText(String(r), x, y + 12, TILE, 24, 'center');
        }
        return b;
    }

    WET.exportMapImage = function (mapId) {
        mapId = mapId || $gameMap.mapId();
        var map = JSON.parse(fs.readFileSync(path.join(WET.WWW, 'data', 'Map' + pad(mapId) + '.json'), 'utf8'));
        var tileset = $dataTilesets[map.tilesetId];
        var tm = new Tilemap();
        tm.bitmaps = tileset.tilesetNames.map(function (n) { return ImageManager.loadTileset(n); });
        tm.flags = tileset.flags;
        tm.setData(map.width, map.height, map.data);
        tm.animationFrame = 0;
        return waitBitmaps(tm.bitmaps).then(function () {
            if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR);
            var base = path.join(OUT_DIR, 'Map' + pad(mapId));
            var out = new Bitmap(map.width * TILE, map.height * TILE);
            drawTiles(tm, map, out);
            savePng(out, base + '.png');
            savePng(drawGrid(map.width, map.height), base + '_grid.png');
            savePng(drawRegions(map), base + '_regions.png');
            var msg = '[W.E.T] map ' + mapId + ' exported (' + map.width * TILE + 'x' + map.height * TILE + ') -> ' + base + '.png';
            console.log(msg);
            return base + '.png';
        });
    };

    var _onKeyDown = SceneManager.onKeyDown;
    SceneManager.onKeyDown = function (event) {
        _onKeyDown.call(this, event);
        if (WET.DEBUG && event.keyCode === KEY_END && !event.ctrlKey && !event.altKey && SceneManager._scene instanceof Scene_Map) {
            event.preventDefault();
            WET.exportMapImage().then(function () {
                SoundManager.playSave();
            }, function (e) {
                console.error('[W.E.T] map export failed', e);
                SoundManager.playBuzzer();
            });
        }
    };
})();
