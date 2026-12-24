// by DragnaStudios
(function () {
    var CFG = WET.CFG, Stable = WET.Stable;
    var Scene = WET.Scene_Stall;
    var LAYOUT = { x: 24, width: 672, fontSize: 26, lineHeight: 40, padding: 18, gap: 12 };

    function compact(proto) {
        proto.standardFontSize = function () { return LAYOUT.fontSize; };
        proto.lineHeight = function () { return LAYOUT.lineHeight; };
        proto.standardPadding = function () { return LAYOUT.padding; };
    }
    function fitting(lines) { return lines * LAYOUT.lineHeight + LAYOUT.padding * 2; }
    function openStalls() {
        var out = [];
        for (var i = 1; i <= CFG.STALLS; i++) {
            var s = Stable.stall(i);
            if (s && s.open) out.push(i);
        }
        return out;
    }

    var _create = Scene.prototype.create;
    Scene.prototype.create = function () {
        _create.apply(this, arguments);
        this._commandWindow.setHandler('pagedown', this.switchStall.bind(this, 1));
        this._commandWindow.setHandler('pageup', this.switchStall.bind(this, -1));
    };
    Scene.prototype.switchStall = function (delta) {
        var open = openStalls(), pos = open.indexOf(this._stallIndex);
        if (open.length > 1) {
            this.goToStall(open[(pos + delta + open.length) % open.length]);
        }
        this._commandWindow.activate();
    };
    Scene.prototype.goToStall = function (index) {
        this._stallIndex = index;
        WET._lastStallIndex = index;
        this._infoWindow._stallIndex = index;
        this._commandWindow._stallIndex = index;
        this._infoWindow.refresh();
        this._commandWindow.refresh();
        this._commandWindow.select(0);
        this._commandWindow.updateHelp();
        var stall = Stable.stall(index);
        this._face = WET.stallFace(stall);
        this._backgroundSprite.refresh(stall, this._face);
    };

    Stable.ACTIONS.push({
        symbol: 'overview', name: 'Overview',
        help: function () { return 'See every stall at a glance.'; },
        check: function () { return null; },
        run: function () { return ''; }
    });

    function Window_WetBarnList() { this.initialize.apply(this, arguments); }
    Window_WetBarnList.prototype = Object.create(Window_Selectable.prototype);
    Window_WetBarnList.prototype.constructor = Window_WetBarnList;
    compact(Window_WetBarnList.prototype);

    Window_WetBarnList.prototype.initialize = function (x, y, width, height) {
        this._stalls = openStalls();
        Window_Selectable.prototype.initialize.call(this, x, y, width, height);
        this.refresh();
    };
    Window_WetBarnList.prototype.maxItems = function () { return this._stalls.length; };
    Window_WetBarnList.prototype.stallIndex = function () { return this._stalls[this.index()]; };
    Window_WetBarnList.prototype.refresh = function () {
        this.clear();
        this.createContents();
        this.drawAllItems();
    };
    Window_WetBarnList.prototype.drawPips = function (value, x, y, color) {
        var size = 12, gap = 3;
        var py = y + Math.floor((this.lineHeight() - size) / 2);
        for (var i = 0; i < CFG.MAX_STAT; i++) {
            var px = x + i * (size + gap);
            this.contents.fillRect(px, py, size, size, this.gaugeBackColor());
            if (i < value) this.contents.fillRect(px + 2, py + 2, size - 4, size - 4, color);
        }
    };
    Window_WetBarnList.prototype.drawItem = function (index) {
        var rect = this.itemRectForText(index), n = this._stalls[index], stall = Stable.stall(n), t = stall.token;
        this.changeTextColor(this.systemColor());
        this.drawText(n + '.', rect.x, rect.y, 44);
        var x = rect.x + 44, pipsX = rect.x + rect.width - 214;
        if (!t) {
            this.changeTextColor(this.textColor(8));
            this.drawText('Empty', x, rect.y, pipsX - x);
            this.resetTextColor();
            return;
        }
        var urgent = t.loose || t.hunger >= CFG.MAX_STAT || t.filth >= CFG.MAX_STAT || t.heat >= CFG.MAX_STAT;
        if (urgent) this.changeTextColor(this.textColor(18));
        else this.resetTextColor();
        this.drawText(t.loose ? 'Loose!' : (WET.creatureName(t) || WET.SPECIES_NAME[t.species]), x, rect.y, pipsX - x - 8);
        if (!t.loose) {
            this.drawPips(t.heat, pipsX, rect.y, this.textColor(18));
            this.drawPips(t.filth, pipsX + 56, rect.y, this.textColor(20));
            this.drawPips(t.hunger, pipsX + 112, rect.y, this.textColor(2));
            if (stall.today.done || stall.today.calmed) {
                this.changeTextColor(this.textColor(24));
                this.drawText('✓', rect.x, rect.y, rect.width, 'right');
            }
        }
        this.resetTextColor();
    };

    function Scene_WetBarnOverview() { this.initialize.apply(this, arguments); }
    Scene_WetBarnOverview.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetBarnOverview.prototype.constructor = Scene_WetBarnOverview;

    Scene_WetBarnOverview.prototype.createBackground = function () {
        this._art = new WET.Sprite_StallArt();
        this.addChild(this._art);
    };
    Scene_WetBarnOverview.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        var x = LAYOUT.x, w = LAYOUT.width, titleH = fitting(1), helpH = fitting(2);
        var rows = Math.min(openStalls().length, 15);
        var listH = Math.min(fitting(rows), Graphics.boxHeight - titleH - helpH - LAYOUT.gap * 2 - 24);
        var y = Math.floor((Graphics.boxHeight - titleH - listH - helpH - LAYOUT.gap * 2) / 2);
        this._title = new Window_Base(x, y, w, titleH);
        compact(this._title);
        y += titleH + LAYOUT.gap;
        this._list = new Window_WetBarnList(x, y, w, listH);
        y += listH + LAYOUT.gap;
        this._help = new Window_Base(x, y, w, helpH);
        compact(this._help);
        this._list.setHandler('ok', this.onPick.bind(this));
        this._list.setHandler('cancel', this.popScene.bind(this));
        this.addWindow(this._title);
        this.addWindow(this._list);
        this.addWindow(this._help);
    };
    Scene_WetBarnOverview.prototype.start = function () {
        Scene_MenuBase.prototype.start.call(this);
        var w = this._title.contentsWidth();
        this._title.clear();
        this._title.changeTextColor(this._title.textColor(6));
        this._title.drawText('Barn Overview', 0, 0, w);
        this._title.resetTextColor();
        this._title.drawText('Feed ' + Stable.data().feed + '/' + Stable.siloCapacity(), 0, 0, w, 'right');
        var at = this._list._stalls.indexOf(WET._lastStallIndex);
        this._list.refresh();
        this._list.select(Math.max(0, at));
        this._list.activate();
        this._last = -1;
        this.refreshSelected();
    };
    Scene_WetBarnOverview.prototype.refreshSelected = function () {
        var n = this._list.stallIndex(), stall = Stable.stall(n), t = stall.token;
        this._art.refresh(stall, WET.stallFace(stall));
        var w = this._help.contentsWidth(), lh = this._help.lineHeight();
        this._help.clear();
        if (!t) { this._help.drawText('Stall ' + n + ' is empty.', 0, 0, w); return; }
        if (t.loose) { this._help.drawText('This creature is loose in the barn.', 0, 0, w); return; }
        this._help.drawText(WET.speciesLabel(t) + ' — ' + Stable.stateLabel(t), 0, 0, w);
        this._help.drawText('Heat ' + t.heat + '  Filth ' + t.filth + '  Hunger ' + t.hunger + '  Bond ' + t.bond + '  Training ' + t.craft, 0, lh, w);
    };
    Scene_WetBarnOverview.prototype.update = function () {
        Scene_MenuBase.prototype.update.call(this);
        if (this._list.index() !== this._last) {
            this._last = this._list.index();
            this.refreshSelected();
        }
    };
    Scene_WetBarnOverview.prototype.onPick = function () {
        WET._lastStallIndex = this._list.stallIndex();
        this.popScene();
    };

    var _onAction = Scene.prototype.onAction;
    Scene.prototype.onAction = function () {
        if (this._commandWindow.currentSymbol() === 'overview') {
            WET._lastStallIndex = this._stallIndex;
            SceneManager.push(Scene_WetBarnOverview);
            return;
        }
        _onAction.apply(this, arguments);
    };

    var buyFeed = Stable.action('buyFeed');
    var buyHelp = buyFeed.help, buyRun = buyFeed.run;
    buyFeed.help = function () { return buyHelp.apply(this, arguments) + ' Shift: fill it.'; };
    buyFeed.run = function () {
        if (!Input.isPressed('shift')) return buyRun.apply(this, arguments);
        var data = Stable.data();
        var n = Math.min(Stable.siloCapacity() - data.feed, Math.floor($gameParty.gold() / CFG.FEED_SACK_PRICE));
        if (n <= 0) return 'Nothing to buy.';
        $gameParty.loseGold(n * CFG.FEED_SACK_PRICE);
        data.feed += n;
        return 'Bought ' + n + (n === 1 ? ' sack' : ' sacks') + '. Silo ' + data.feed + '/' + Stable.siloCapacity() + '.';
    };
})();
