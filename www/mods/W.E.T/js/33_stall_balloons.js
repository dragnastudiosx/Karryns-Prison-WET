// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var Stable = WET.Stable;

    var B = { EXCLAMATION: 1, QUESTION: 2, MUSIC: 3, HEART: 4, ANGER: 5, SWEAT: 6, FRUSTRATION: 7,
              SILENCE: 8, IDEA: 9, ZZZ: 10, SPARK: 11, TEARS: 12, STEAM: 13 };
    WET.BALLOON = B;

    var ACTION_BALLOON = { feed: B.STEAM, clean: B.MUSIC, pet: B.MUSIC, close: B.ZZZ, calm: B.STEAM };
    WET.STALL_ACTION_BALLOON = ACTION_BALLOON;

    WET.stallMoodBalloon = function (token) {
        if (!token || token.loose) return null;
        if (token.heat >= CFG.MAX_STAT) return B.HEART;
        if (token.hunger >= 2) return B.FRUSTRATION;
        if (token.filth >= CFG.MAX_STAT) return B.TEARS;
        return null;
    };

    var MAP_INTERVAL = [480, 1080];
    var MENU_SCALE = 2;

    var HEAD = {
        dogman:   { x: 1388, y: 470 },
        pigman:   { x: 1360, y: 460 },
        horseman: { x: 1370, y: 250 }
    };
    WET.STALL_BALLOON_POS = HEAD;

    function headOf(species) {
        return HEAD[species] || { x: 1260, y: 450 };
    }

    var Scene = WET.Scene_Stall;

    var _createBackground = Scene.prototype.createBackground;
    Scene.prototype.createBackground = function () {
        _createBackground.call(this);
        this._wetBalloonLayer = new Sprite();
        this.addChild(this._wetBalloonLayer);
    };

    Scene.prototype.showCreatureBalloon = function (balloonId) {
        var token = Stable.stall(this._stallIndex).token;
        if (!balloonId || !token) return;
        this._wetPendingBalloon = { id: balloonId, species: token.species };
    };

    var _start = Scene.prototype.start;
    Scene.prototype.start = function () {
        _start.call(this);
        this.showCreatureBalloon(WET.stallMoodBalloon(Stable.stall(this._stallIndex).token));
    };

    var _update = Scene.prototype.update;
    Scene.prototype.update = function () {
        _update.call(this);
        var layer = this._wetBalloonLayer;
        layer.children.slice().forEach(function (b) { if (!b.isPlaying()) layer.removeChild(b); });
        var pending = this._wetPendingBalloon;
        if (!pending) return;
        var head = headOf(pending.species);
        this._wetPendingBalloon = null;
        this._wetBalloonLayer.removeChildren();
        var sprite = new Sprite_Balloon();
        sprite.scale.x = sprite.scale.y = MENU_SCALE;
        sprite.x = head.x;
        sprite.y = head.y;
        sprite.setup(pending.id);
        this._wetBalloonLayer.addChild(sprite);
    };

    var _onAction = Scene.prototype.onAction;
    Scene.prototype.onAction = function () {
        var symbol = this._commandWindow.currentSymbol();
        _onAction.call(this);
        var id = ACTION_BALLOON[symbol];
        if (id) {
            this.showCreatureBalloon(id);
            WET._stallMapBalloon = { stall: this._stallIndex, id: id };
        }
    };

    var _sync = WET.syncStallEvents;
    WET.syncStallEvents = function () {
        _sync.apply(this, arguments);
        var pending = WET._stallMapBalloon;
        WET._stallMapBalloon = null;
        if (!pending || !$gameMap) return;
        $gameMap.events().forEach(function (ev) {
            var info = ev.wetStallRole();
            if (info && info.role === 'creature' && info.stall === pending.stall) ev.requestBalloon(pending.id);
        });
    };

    var _eventUpdate = Game_Event.prototype.update;
    Game_Event.prototype.update = function () {
        _eventUpdate.call(this);
        var info = this.wetStallRole();
        if (!info || info.role !== 'creature') return;
        if (this._wetBalloonTimer === undefined) this._wetBalloonTimer = MAP_INTERVAL[0] + Math.randomInt(MAP_INTERVAL[1] - MAP_INTERVAL[0]);
        if (--this._wetBalloonTimer > 0) return;
        this._wetBalloonTimer = MAP_INTERVAL[0] + Math.randomInt(MAP_INTERVAL[1] - MAP_INTERVAL[0]);
        var stall = Stable.stall(info.stall);
        var id = WET.stallMoodBalloon(stall && stall.token);
        if (id && !this.isBalloonPlaying()) this.requestBalloon(id);
    };
})();
