// by DragnaStudios
(function () {
    var N = WET.Nature;
    var NPC = WET.NPC = {};
    var CFG = NPC.CFG = {
        exitRegion: 30,
        nearRange: 2,
        nearReset: 3,
        nearRepeat: 150,
        ambient: [420, 1020],
        firstAmbient: [60, 600],
        talkGap: 36,
        talkPause: [480, 960],
        respawn: [7200, 14400],
        startDelay: [0, 30],
        fadeFrames: 24,
        iconChance: 0.25,
        bubble: { maxWidth: 190, fontSize: 15, lineHeight: 18, padding: 6, maxLines: 3, tail: 7, radius: 7, fade: 15, base: 2.4, perChar: 0.045 }
    };
    var RACE = {
        lizarmand: 'lizardman', lizarman: 'lizardman', lizarmed: 'lizardman', lizardmand: 'lizardman', yetis: 'yeti', lizardmen: 'lizardman', lizard: 'lizardman', prisioner: 'prisoner', prisionero: 'prisoner',
        inmate: 'prisoner', orco: 'orc', wolf: 'werewolf', homless: 'homeless', slimes: 'slime', goblins: 'goblin'
    };
    var SKIP = { npc: 1, with: 1, other: 1, walk: 1, walks: 1, walking: 1, near: 1, karry: 1, karryn: 1 };
    var ICON = { '!': 1, '?': 2, '♪': 3, '♥': 4, '❤': 4, anger: 5, '💢': 5, sweat: 6, '💧': 6, '...': 8, idea: 9, zzz: 10 };
    var SLIME = ['*squelch*', '*blorp*', '*glorp glorp*', '*wobbles*', '*bubbles*', '*splrrt*'];
    var FALLBACK = { proud: ['proud'], cracked: ['cracked', 'proud'], normal: ['normal'], slutty: ['slutty', 'nympho'], nympho: ['nympho', 'slutty'] };

    function rand(r) { return r[0] + Math.randomInt(r[1] - r[0] + 1); }
    function pick(list) { return list && list.length ? list[Math.randomInt(list.length)] : null; }

    NPC.parse = function (name) {
        var s = String(name || '').toLowerCase().trim();
        if (!/^npc\s/.test(s)) return null;
        var info = { race: '', walk: false, near: false, karry: false, group: 0, bubble: s.indexOf('$') >= 0 };
        var g = s.match(/\bother\s+(\d+)/);
        if (g) info.group = Number(g[1]);
        s.split(/\s+/).forEach(function (w) {
            if (w === 'walk' || w === 'walks' || w === 'walking') info.walk = true;
            else if (w === 'near') info.near = true;
            else if (w === 'karry' || w === 'karryn') info.karry = true;
            else if (!info.race && !SKIP[w] && /^[a-z]+$/.test(w)) info.race = RACE[w] || w;
        });
        if (!info.race) return null;
        info.slime = info.race === 'slime';
        if (info.walk) info.group = 0;
        return info;
    };

    NPC.moodKey = function () {
        if (N && N.isProud && N.isProud()) return N.crackRatio() >= 0.5 ? 'cracked' : 'proud';
        if (N && N.isNympho && (N.isNympho() || N.isBroken())) return 'nympho';
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        return a && (a.slutLvl || 0) >= 125 ? 'slutty' : 'normal';
    };
    NPC.mood = function (key) { return NPC.moodKey() === key; };
    NPC.naked = function () {
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        return !!(a && a.isNaked && a.isNaked());
    };

    var cache = {}, bubbles = {}, groupState = {}, regionCache = null, serial = 0, cacheMap = 0;

    function checkMap() {
        if ($gameMap && cacheMap !== $gameMap.mapId()) resetMap();
    }

    function resetMap() {
        cacheMap = $gameMap ? $gameMap.mapId() : 0;
        cache = {};
        bubbles = {};
        groupState = {};
        regionCache = null;
    }

    function infoOf(ev) {
        checkMap();
        var key = ev.eventId();
        if (!(key in cache)) cache[key] = { info: NPC.parse(ev.event().name), page: -2, lines: null };
        return cache[key];
    }

    function linesOf(ev) {
        var c = infoOf(ev);
        if (c.page !== ev._pageIndex) {
            c.page = ev._pageIndex;
            c.lines = {};
            var page = ev.page();
            (page ? page.list : []).forEach(function (cmd) {
                if (cmd.code !== 108 && cmd.code !== 408) return;
                var m = String(cmd.parameters[0]).match(/^\s*([a-z]+(?:\s+[a-z]+)?)\s*:\s*(.+)$/i);
                if (!m) return;
                var k = m[1].toLowerCase().replace(/\s+/g, ' ');
                (c.lines[k] = c.lines[k] || []).push(m[2].trim());
            });
        }
        return c.lines;
    }

    function pool(ev, key) {
        var lines = linesOf(ev), list = (lines[key] || []).slice();
        var fb = FALLBACK[NPC.moodKey()] || [];
        for (var i = 0; i < fb.length; i++) {
            var extra = lines[key + ' ' + fb[i]];
            if (extra && extra.length) { list = list.concat(extra); break; }
        }
        var bare = NPC.naked() && lines[key + ' naked'];
        if (bare && bare.length) list = list.concat(bare, bare);
        if (!list.length && infoOf(ev).info.slime) list = SLIME.slice();
        return list;
    }

    function icons(ev) {
        var raw = (linesOf(ev).icon || []).join(' ').split(/\s+/), out = [];
        raw.forEach(function (t) { var id = ICON[t] || ICON[t.toLowerCase()] || Number(t); if (id > 0) out.push(id); });
        return out;
    }

    NPC.isNpc = function (ev) { return ev instanceof Game_Event && !!ev.event() && !!infoOf(ev).info; };

    function state(ev) {
        if (!ev._wetNpcState) ev._wetNpcState = { ambient: rand(CFG.firstAmbient), near: false, nearCd: 0 };
        return ev._wetNpcState;
    }

    function hidden(ev) { var w = ev._wetNpcState && ev._wetNpcState.walk; return !!(w && w.hidden); }

    function viewW() { return $gameMap.screenTileX() * $gameMap.tileWidth(); }
    function viewH() { return $gameMap.screenTileY() * $gameMap.tileHeight(); }
    function onScreen(ev) {
        var x = ev.screenX(), y = ev.screenY();
        return x > 0 && x < viewW() && y > 0 && y < viewH() + 24;
    }

    NPC.paused = function () { return $gameMessage.isBusy() || $gameMap.isEventRunning() || $gamePlayer.isTransferring(); };

    NPC.say = function (ev, text) {
        if (!text || hidden(ev) || ev.isTransparent()) return 0;
        var frames = Math.round(60 * (CFG.bubble.base + CFG.bubble.perChar * text.length));
        bubbles[ev.eventId()] = { text: text, start: Graphics.frameCount, frames: frames, serial: ++serial };
        return frames;
    };

    function ambient(ev) {
        var ic = icons(ev);
        if (ic.length && Math.random() < CFG.iconChance && !ev.isBalloonPlaying()) { ev.requestBalloon(pick(ic)); return; }
        NPC.say(ev, pick(pool(ev, 'bubble')));
    }

    function distance(ev) {
        return Math.max(Math.abs($gameMap.deltaX(ev.x, $gamePlayer.x)), Math.abs($gameMap.deltaY(ev.y, $gamePlayer.y)));
    }

    function regions() {
        if (regionCache) return regionCache;
        var cells = [], groups = [], seen = {};
        for (var y = 0; y < $gameMap.height(); y++)
            for (var x = 0; x < $gameMap.width(); x++)
                if ($gameMap.regionId(x, y) === CFG.exitRegion) cells.push({ x: x, y: y });
        cells.forEach(function (c) {
            var k = c.x + ',' + c.y;
            if (seen[k]) return;
            var group = [], stack = [c];
            seen[k] = true;
            while (stack.length) {
                var p = stack.pop();
                group.push(p);
                cells.forEach(function (q) {
                    var qk = q.x + ',' + q.y;
                    if (!seen[qk] && Math.abs(q.x - p.x) <= 1 && Math.abs(q.y - p.y) <= 1) { seen[qk] = true; stack.push(q); }
                });
            }
            groups.push(group);
        });
        regionCache = groups;
        return groups;
    }

    function nearestGroup(x, y) {
        var best = -1, bd = 1e9;
        regions().forEach(function (g, i) {
            g.forEach(function (c) { var d = Math.abs(c.x - x) + Math.abs(c.y - y); if (d < bd) { bd = d; best = i; } });
        });
        return best;
    }

    var DIRS = [2, 4, 6, 8];
    function stepOk(x, y, d) {
        var x2 = $gameMap.roundXWithDirection(x, d), y2 = $gameMap.roundYWithDirection(y, d);
        return $gameMap.isValid(x2, y2) && $gameMap.isPassable(x, y, d) && $gameMap.isPassable(x2, y2, 10 - d);
    }

    function findPath(sx, sy, targets) {
        var W = $gameMap.width(), goal = {}, prev = {}, start = sy * W + sx, queue = [start], head = 0;
        targets.forEach(function (c) { goal[c.y * W + c.x] = true; });
        prev[start] = -1;
        while (head < queue.length) {
            var cur = queue[head++], x = cur % W, y = (cur - x) / W;
            if (goal[cur] && cur !== start) {
                var path = [];
                while (prev[cur] !== -1) { path.unshift(prev[cur].d); cur = prev[cur].from; }
                return path;
            }
            for (var i = 0; i < 4; i++) {
                var d = DIRS[i], x2 = $gameMap.roundXWithDirection(x, d), y2 = $gameMap.roundYWithDirection(y, d), n = y2 * W + x2;
                if (n in prev || !$gameMap.isValid(x2, y2)) continue;
                if (goal[n] ? !$gameMap.isPassable(x, y, d) : !stepOk(x, y, d)) continue;
                prev[n] = { from: cur, d: d };
                queue.push(n);
            }
        }
        return null;
    }

    function planRoute(ev, fromGroup) {
        var groups = regions(), order = [];
        for (var i = 0; i < groups.length; i++) if (i !== fromGroup) order.push(i);
        order.sort(function () { return Math.random() - 0.5; });
        for (var j = 0; j < order.length; j++) {
            var path = findPath(ev.x, ev.y, groups[order[j]]);
            if (path && path.length) return path;
        }
        return null;
    }

    function updateWalker(ev, st) {
        var w = st.walk;
        if (!w) {
            w = st.walk = { path: null, wait: rand(CFG.startDelay), fade: 0, hidden: false, wander: false };
            ev.setThrough(true);
            w.path = planRoute(ev, nearestGroup(ev.x, ev.y));
            if (!w.path) w.wander = true;
        }
        if (w.fade) {
            w.fade += w.fade > 0 ? -1 : 1;
            var t = Math.abs(w.fade) / CFG.fadeFrames;
            ev.setOpacity(Math.round(255 * (w.fadeIn ? 1 - t : t)));
            if (!w.fade && !w.fadeIn) {
                w.hidden = true;
                ev.setTransparent(true);
                w.wait = rand(CFG.respawn);
                delete bubbles[ev.eventId()];
            }
            return;
        }
        if (w.hidden) {
            if (--w.wait > 0) return;
            respawn(ev, w);
            return;
        }
        if (ev.isMoving() || ev.isJumping()) return;
        if (w.wait > 0) { w.wait--; return; }
        if (w.wander) {
            if (Math.random() < 0.02) ev.moveRandom();
            return;
        }
        if (!w.path || !w.path.length) {
            if ($gameMap.regionId(ev.x, ev.y) === CFG.exitRegion) { w.fade = CFG.fadeFrames; w.fadeIn = false; }
            else { w.path = planRoute(ev, -1); if (!w.path) w.wander = true; }
            return;
        }
        ev.moveStraight(w.path.shift());
    }

    function respawn(ev, w) {
        var groups = regions(), cells = [];
        groups.forEach(function (g, i) { g.forEach(function (c) { cells.push({ x: c.x, y: c.y, g: i }); }); });
        cells.sort(function () { return Math.random() - 0.5; });
        for (var i = 0; i < cells.length; i++) {
            var c = cells[i];
            if (c.x === $gamePlayer.x && c.y === $gamePlayer.y) continue;
            ev.locate(c.x, c.y);
            var path = planRoute(ev, c.g);
            if (!path) continue;
            w.path = path;
            w.hidden = false;
            w.fadeIn = true;
            w.fade = CFG.fadeFrames;
            w.wait = rand(CFG.startDelay);
            ev.setTransparent(false);
            ev.setOpacity(0);
            return;
        }
        w.wait = rand(CFG.respawn);
    }

    function updateNear(ev, st, info) {
        if (st.nearCd > 0) st.nearCd--;
        if (!info.near && !info.bubble) return;
        var d = distance(ev);
        if (d <= CFG.nearRange) {
            if (!st.near) { st.near = true; st.nearCd = 0; }
            if (st.nearCd <= 0 && !bubbles[ev.eventId()] && onScreen(ev)) {
                st.nearCd = NPC.say(ev, pick(pool(ev, 'near')) || pick(pool(ev, 'bubble'))) + CFG.nearRepeat;
            }
        } else if (st.near && d > CFG.nearReset) {
            st.near = false;
        }
    }

    NPC.updateEvent = function (ev) {
        var info = infoOf(ev).info;
        if (!info || ev._erased) return;
        var st = state(ev);
        if (NPC.paused()) return;
        if (info.walk) updateWalker(ev, st);
        if (hidden(ev)) return;
        updateNear(ev, st, info);
        if (info.group || !info.bubble || st.near) return;
        if (--st.ambient <= 0) {
            st.ambient = rand(CFG.ambient);
            if (onScreen(ev) && !bubbles[ev.eventId()]) ambient(ev);
        }
    };

    NPC.updateGroups = function () {
        checkMap();
        if (NPC.paused()) return;
        var groups = {};
        $gameMap.events().forEach(function (ev) {
            var info = infoOf(ev).info;
            if (info && info.group && info.bubble && !ev._erased && !hidden(ev)) (groups[info.group] = groups[info.group] || []).push(ev);
        });
        Object.keys(groups).forEach(function (gid) {
            var members = groups[gid].sort(function (a, b) { return a.eventId() - b.eventId(); });
            var st = groupState[gid] = groupState[gid] || { k: 0, wait: rand(CFG.firstAmbient) };
            if (--st.wait > 0) return;
            if (!members.some(onScreen)) { st.wait = 60; return; }
            var talk = members.map(function (ev) { var t = pool(ev, 'talk'); return t.length ? t : pool(ev, 'bubble'); });
            var rounds = Math.max.apply(null, talk.map(function (t) { return t.length; }));
            var total = rounds * members.length;
            if (!total) { st.wait = 600; return; }
            while (st.k < total) {
                var who = st.k % members.length, idx = Math.floor(st.k / members.length);
                st.k++;
                if (idx >= talk[who].length) continue;
                st.wait = NPC.say(members[who], talk[who][idx]) + CFG.talkGap;
                var listener = members[(who + 1) % members.length], ic = icons(listener);
                if (listener !== members[who] && ic.length && Math.random() < CFG.iconChance) listener.requestBalloon(pick(ic));
                return;
            }
            st.k = 0;
            st.wait = rand(CFG.talkPause);
        });
    };

    var _eventUpdate = Game_Event.prototype.update;
    Game_Event.prototype.update = function () {
        _eventUpdate.apply(this, arguments);
        if (this.event() && infoOf(this).info) NPC.updateEvent(this);
    };

    var _mapUpdate = Game_Map.prototype.update;
    Game_Map.prototype.update = function () {
        _mapUpdate.apply(this, arguments);
        NPC.updateGroups();
    };

    var _setupEvents = Game_Map.prototype.setupEvents;
    Game_Map.prototype.setupEvents = function () {
        resetMap();
        _setupEvents.apply(this, arguments);
    };

    var _start = Game_Event.prototype.start;
    Game_Event.prototype.start = function () {
        if (this.event() && infoOf(this).info && (hidden(this) || this.isTransparent())) return;
        _start.apply(this, arguments);
    };

    function Sprite_NpcBubble() { this.initialize.apply(this, arguments); }
    Sprite_NpcBubble.prototype = Object.create(Sprite.prototype);
    Sprite_NpcBubble.prototype.constructor = Sprite_NpcBubble;

    Sprite_NpcBubble.prototype.initialize = function () {
        var B = CFG.bubble;
        Sprite.prototype.initialize.call(this, new Bitmap(B.maxWidth + 8, B.lineHeight * B.maxLines + B.padding * 2 + B.tail + 6));
        this.anchor.x = 0.5;
        this.anchor.y = 1;
        this._serial = 0;
    };

    Sprite_NpcBubble.prototype.draw = function (text) {
        var B = CFG.bubble, b = this.bitmap, ctx = b.context;
        b.clear();
        b.fontSize = B.fontSize;
        b.outlineWidth = 2;
        b.outlineColor = 'rgba(0,0,0,0.6)';
        var max = B.maxWidth - B.padding * 2, rows = [], row = '';
        String(text).split(' ').forEach(function (word) {
            var test = row ? row + ' ' + word : word;
            if (row && b.measureTextWidth(test) > max) { rows.push(row); row = word; } else row = test;
        });
        if (row) rows.push(row);
        rows = rows.slice(0, B.maxLines);
        var tw = Math.max.apply(null, rows.map(function (r) { return b.measureTextWidth(r); }));
        var w = Math.min(B.maxWidth, Math.ceil(tw) + B.padding * 2), h = rows.length * B.lineHeight + B.padding * 2;
        var x0 = Math.floor((b.width - w) / 2), y0 = b.height - h - B.tail - 2, r = B.radius, cx = b.width / 2;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x0 + r, y0);
        ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r);
        ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
        ctx.lineTo(cx + 5, y0 + h);
        ctx.lineTo(cx, y0 + h + B.tail);
        ctx.lineTo(cx - 5, y0 + h);
        ctx.arcTo(x0, y0 + h, x0, y0, r);
        ctx.arcTo(x0, y0, x0 + w, y0, r);
        ctx.closePath();
        ctx.fillStyle = 'rgba(18,16,22,0.88)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(235,230,220,0.9)';
        ctx.stroke();
        ctx.restore();
        b.textColor = '#ffffff';
        rows.forEach(function (line, i) {
            b.drawText(line, x0 + B.padding, y0 + B.padding + i * B.lineHeight, w - B.padding * 2, B.lineHeight, 'center');
        });
        if (b._setDirty) b._setDirty();
    };

    var _createUpperLayer = Spriteset_Map.prototype.createUpperLayer;
    Spriteset_Map.prototype.createUpperLayer = function () {
        _createUpperLayer.apply(this, arguments);
        this._wetNpcLayer = new Sprite();
        this._wetNpcBubbles = {};
        this.addChild(this._wetNpcLayer);
    };

    Spriteset_Map.prototype.wetCharacterHeight = function (ev) {
        var list = this._characterSprites || [];
        for (var i = 0; i < list.length; i++) {
            if (list[i]._character === ev) return list[i].patternHeight ? list[i].patternHeight() : 48;
        }
        return 48;
    };

    var _spritesetUpdate = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function () {
        _spritesetUpdate.apply(this, arguments);
        if (!this._wetNpcLayer) return;
        checkMap();
        var sprites = this._wetNpcBubbles, layer = this._wetNpcLayer, B = CFG.bubble, busy = $gameMessage.isBusy();
        var self = this;
        Object.keys(sprites).forEach(function (id) {
            if (!bubbles[id]) { layer.removeChild(sprites[id]); delete sprites[id]; }
        });
        Object.keys(bubbles).forEach(function (id) {
            var data = bubbles[id], ev = $gameMap.event(Number(id)), age = Graphics.frameCount - data.start;
            if (!ev || age > data.frames || hidden(ev) || ev.isTransparent()) {
                delete bubbles[id];
                if (sprites[id]) { layer.removeChild(sprites[id]); delete sprites[id]; }
                return;
            }
            var sp = sprites[id];
            if (!sp) { sp = sprites[id] = new Sprite_NpcBubble(); layer.addChild(sp); }
            if (sp._serial !== data.serial) { sp._serial = data.serial; sp.draw(data.text); }
            var half = sp.bitmap.width / 2;
            sp.x = Math.max(half, Math.min(viewW() - half, ev.screenX()));
            sp.y = ev.screenY() - self.wetCharacterHeight(ev) - 2;
            var fade = Math.min(1, age / B.fade, (data.frames - age) / B.fade);
            sp.opacity = busy || !onScreen(ev) ? 0 : Math.round(255 * fade);
        });
    };
})();
