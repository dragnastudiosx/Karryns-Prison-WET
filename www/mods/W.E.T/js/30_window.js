// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var Stable = WET.Stable;

    var SIZE_NAMES = ['Small', 'Medium', 'Large', 'Huge'];

    var LAYOUT = {
        zoneX: 0, zoneWidth: 720,
        margin: 24, gap: 12,
        fontSize: 26, lineHeight: 40, padding: 18,
        infoLines: 7, commandCols: 3, commandRows: 4, helpLines: 2,
        headerHeight: 96
    };

    function useCompactFont(proto) {
        proto.standardFontSize = function () { return LAYOUT.fontSize; };
        proto.lineHeight = function () { return LAYOUT.lineHeight; };
        proto.standardPadding = function () { return LAYOUT.padding; };
    }

    function fittingHeight(lines) { return lines * LAYOUT.lineHeight + LAYOUT.padding * 2; }

    WET.drawCreatureBanner = function (win, token, right, y, height, onReady) {
        if (!token || token.loose) return;
        var name = WET.breedArt(token.species, token.breed || 0);
        if (!WET.findOverride('img/enemies/' + name + '.png')) return;
        if ((token.heat || 0) >= CFG.CALM_HEAT && WET.findOverride('img/enemies/' + name + '_blush.png')) name += '_blush';
        var bmp = ImageManager.loadBitmap('img/enemies/', name, 0, true);
        if (!bmp.isReady()) { if (onReady) bmp.addLoadListener(onReady); return; }
        var scale = Math.min(1, height / bmp.height);
        var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
        win.contents.blt(bmp, 0, 0, bmp.width, bmp.height, right - w, y + Math.floor((height - h) / 2), w, h);
    };

    function Window_WetStallInfo() { this.initialize.apply(this, arguments); }
    Window_WetStallInfo.prototype = Object.create(Window_Base.prototype);
    Window_WetStallInfo.prototype.constructor = Window_WetStallInfo;
    useCompactFont(Window_WetStallInfo.prototype);

    Window_WetStallInfo.prototype.initialize = function (x, y, width, height, stallIndex) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this._stallIndex = stallIndex;
        this.refresh();
    };

    Window_WetStallInfo.prototype.stall = function () { return Stable.stall(this._stallIndex); };

    Window_WetStallInfo.prototype.drawLabel = function (label, value, x, y, width) {
        this.changeTextColor(this.systemColor());
        this.drawText(label, x, y, width);
        var labelWidth = this.textWidth(label + ' ');
        this.resetTextColor();
        this.drawText(value, x + labelWidth, y, width - labelWidth);
    };

    Window_WetStallInfo.prototype.drawPips = function (label, value, max, x, y, color) {
        var labelWidth = max > 5 ? 90 : 120;
        var size = max > 5 ? 12 : 16;
        var gap = max > 5 ? 3 : 4;
        this.changeTextColor(this.systemColor());
        this.drawText(label, x, y, labelWidth);
        var py = y + Math.floor((this.lineHeight() - size) / 2);
        for (var i = 0; i < max; i++) {
            var px = x + labelWidth + i * (size + gap);
            this.contents.fillRect(px, py, size, size, this.gaugeBackColor());
            if (i < value) this.contents.fillRect(px + 2, py + 2, size - 4, size - 4, color);
        }
        this.resetTextColor();
        this.drawText('(' + value + '/' + max + ')', x + labelWidth + max * (size + gap) + 6, y, 64);
    };

    Window_WetStallInfo.prototype.refresh = function () {
        this.clear();
        var stall = this.stall();
        var w = this.contentsWidth();
        var half = Math.floor(w / 2);
        var third = Math.floor(w / 3);
        var lh = this.lineHeight();
        var top = LAYOUT.headerHeight;
        var token = stall.token;

        WET.drawCreatureBanner(this, token, w, 0, top, this.refresh.bind(this));
        var headY = Math.floor(top / 2) - lh + 2;
        this.changeTextColor(this.systemColor());
        this.drawText('Stall ' + this._stallIndex + '/' + CFG.STALLS, 0, headY + lh - 4, w);
        this.resetTextColor();

        if (!stall.open || !token) {
            this.drawText(stall.open ? 'Empty stall' : 'Stall not built', 0, headY, w);
            this.drawLabel('Feed in stock:', Stable.data().feed + '/' + Stable.siloCapacity(), 0, top + lh * 6, w);
            return;
        }

        var species = WET.SPECIES_NAME[token.species];
        var title = WET.creatureName(token) || species;
        this.drawText(title, 0, headY, w);
        if (WET.drawStars && Stable.stars) WET.drawStars(this, Stable.stars(token), this.textWidth(title) + 14, headY, 22);

        var wide = Math.floor(w * 0.6);
        this.drawLabel('Species:', WET.speciesLabel(token), 0, top, wide);
        this.drawLabel('State:', Stable.stateLabel(token), wide, top, w - wide);

        this.drawPips('Heat', token.heat, CFG.MAX_STAT, 0, top + lh, this.textColor(18));
        this.drawPips('Training', token.craft, CFG.TRAINING_MAX, half, top + lh, this.textColor(17));
        this.drawPips('Filth', token.filth, CFG.MAX_STAT, 0, top + lh * 2, this.textColor(20));
        this.drawPips('Bond', token.bond, CFG.BOND_MAX, half, top + lh * 2, this.textColor(27));
        this.drawPips('Hunger', token.hunger, CFG.MAX_STAT, 0, top + lh * 3, this.textColor(2));
        this.drawLabel('Sated:', token.sated + (token.sated === 1 ? ' day' : ' days'), half, top + lh * 3, half);

        this.drawLabel('Cock:', SIZE_NAMES[token.cock], 0, top + lh * 4, third);
        this.drawLabel('Balls:', SIZE_NAMES[token.balls], third, top + lh * 4, third);
        this.drawLabel('Volume:', token.volume + ' ml', third * 2, top + lh * 4, third);

        this.drawLabel('Adopted:', token.adopted ? 'Yes' : 'No', 0, top + lh * 5, half);
        this.drawLabel('Bonus:', WET.AdoptBonus ? WET.AdoptBonus.label(stall) : '—', half, top + lh * 5, half);

        this.drawLabel('Feed in stock:', Stable.data().feed + '/' + Stable.siloCapacity(), 0, top + lh * 6, half);
        var marks = [];
        if (stall.today.fed) marks.push('Fed');
        if (stall.today.cleaned) marks.push('Clean');
        if (stall.today.petted) marks.push('Pet');
        if (stall.today.calmed) marks.push('Calm');
        if (stall.today.done) marks.push('Done');
        this.drawLabel('Today:', marks.length ? marks.join(', ') : '—', half, top + lh * 6, half);
    };

    function Window_WetStallCommand() { this.initialize.apply(this, arguments); }
    Window_WetStallCommand.prototype = Object.create(Window_Command.prototype);
    Window_WetStallCommand.prototype.constructor = Window_WetStallCommand;
    useCompactFont(Window_WetStallCommand.prototype);

    Window_WetStallCommand.prototype.initialize = function (x, y, width, stallIndex) {
        this._stallIndex = stallIndex;
        this._fixedWidth = width;
        Window_Command.prototype.initialize.call(this, x, y);
    };

    Window_WetStallCommand.prototype.windowWidth = function () { return this._fixedWidth; };
    Window_WetStallCommand.prototype.numVisibleRows = function () { return LAYOUT.commandRows; };
    Window_WetStallCommand.prototype.maxCols = function () { return LAYOUT.commandCols; };

    Window_WetStallCommand.prototype.makeCommandList = function () {
        var stall = Stable.stall(this._stallIndex);
        Stable.ACTIONS.forEach(function (action) {
            var always = action.symbol === 'buyFeed' || action.symbol === 'overview';
            if (!always && !stall.token && action.symbol !== 'buy') return;
            if (stall.token && action.symbol === 'buy') return;
            this.addCommand(action.name, action.symbol, !action.check(stall));
        }, this);
        this.addCommand('Leave', 'exit', true);
    };

    Window_WetStallCommand.prototype.updateHelp = function () {
        if (this._helpWindow) this._helpWindow.showAction(this.currentSymbol(), this._stallIndex);
    };

    function Window_WetStallHelp() { this.initialize.apply(this, arguments); }
    Window_WetStallHelp.prototype = Object.create(Window_Base.prototype);
    Window_WetStallHelp.prototype.constructor = Window_WetStallHelp;
    useCompactFont(Window_WetStallHelp.prototype);

    Window_WetStallHelp.prototype.initialize = function (x, y, width) {
        Window_Base.prototype.initialize.call(this, x, y, width, fittingHeight(LAYOUT.helpLines));
        this._result = '';
    };

    Window_WetStallHelp.prototype.setResult = function (text) { this._result = text; };

    Window_WetStallHelp.prototype.showAction = function (symbol, stallIndex) {
        this.clear();
        var w = this.contentsWidth();
        var action = Stable.action(symbol);
        if (!action) {
            this.drawText('Back to the barn.', 0, 0, w);
            return;
        }
        var stall = Stable.stall(stallIndex);
        this.resetTextColor();
        this.drawText(action.help(stall), 0, 0, w);
        var reason = action.check(stall);
        if (this._result) {
            this.changeTextColor(this.textColor(24));
            this.drawText(this._result, 0, this.lineHeight(), w);
            this._result = '';
        } else if (reason) {
            this.changeTextColor(this.textColor(18));
            this.drawText(reason, 0, this.lineHeight(), w);
        } else {
            this.changeTextColor(this.textColor(8));
            this.drawText('Q / W: other stalls', 0, this.lineHeight(), w);
        }
        this.resetTextColor();
    };

    function Scene_WetStall() { this.initialize.apply(this, arguments); }
    Scene_WetStall.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetStall.prototype.constructor = Scene_WetStall;

    Scene_WetStall.prototype.prepare = function (stallIndex) {
        this._stallIndex = Math.max(1, Math.min(CFG.STALLS, stallIndex || 1));
    };

    Scene_WetStall.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        if (!this._stallIndex) this._stallIndex = 1;

        var x = LAYOUT.zoneX + LAYOUT.margin;
        var width = LAYOUT.zoneWidth - LAYOUT.margin * 2;
        var infoHeight = fittingHeight(LAYOUT.infoLines) + LAYOUT.headerHeight;
        var commandHeight = fittingHeight(LAYOUT.commandRows);
        var helpHeight = fittingHeight(LAYOUT.helpLines);
        var total = infoHeight + commandHeight + helpHeight + LAYOUT.gap * 2;
        var y = Math.floor((Graphics.boxHeight - total) / 2);

        this._infoWindow = new Window_WetStallInfo(x, y, width, infoHeight, this._stallIndex);
        y += infoHeight + LAYOUT.gap;
        this._commandWindow = new Window_WetStallCommand(x, y, width, this._stallIndex);
        y += commandHeight + LAYOUT.gap;
        this._helpWindow = new Window_WetStallHelp(x, y, width);

        Stable.ACTIONS.forEach(function (action) {
            this._commandWindow.setHandler(action.symbol, this.onAction.bind(this));
        }, this);
        this._commandWindow.setHandler('exit', this.popScene.bind(this));
        this._commandWindow.setHandler('cancel', this.popScene.bind(this));
        this._commandWindow.setHelpWindow(this._helpWindow);

        this.addWindow(this._infoWindow);
        this.addWindow(this._commandWindow);
        this.addWindow(this._helpWindow);
    };

    Scene_WetStall.prototype.showFlaunt = function () {
        var a = $gameActors.actor(ACTOR_KARRYN_ID);
        var cup = WET.BarnPose ? WET.BarnPose.cup(a) : 'kcup';
        var name = 'cutin_flaunt1' + (cup === 'hcup' ? '_hcup' : cup === 'pcup' ? '_pcup' : '');
        if (this._flauntSprite) { releaseFlauntAnime(this._flauntSprite); this.removeChild(this._flauntSprite); }
        var sp = this._flauntSprite = new Sprite(ImageManager.loadPicture(name));
        sp.anchor.set(0.5, 1);
        sp.x = Graphics.boxWidth + 300;
        sp.y = Graphics.boxHeight;
        sp.opacity = 0;
        sp._wetTime = 0;
        this.addChild(sp);
        loadFlauntAnime(sp, name + '_anime');
        AudioManager.playSe({ name: 'Raise1', volume: 70, pitch: 110, pan: 0 });
    };

    function apngLoader() {
        if (ConfigManager.remCutinsFast || !SceneManager.tryLoadApngPicture || !SceneManager.setupApngLoaderIfNeed) return null;
        SceneManager.setupApngLoaderIfNeed();
        return SceneManager._apngLoaderPicture || null;
    }
    function releaseFlauntAnime(sp) {
        var a = sp && sp._wetApng, loader = SceneManager._apngLoaderPicture;
        if (!a) return;
        sp._wetApng = null;
        if (a.parent) a.parent.removeChild(a);
        if (loader && !loader.isPreloaded(a.name)) PIXI.Assets.unload(a.name);
    }
    function placeFlauntAnime(sp) {
        var a = sp._wetApng;
        if (!a || a._wetPlaced) return;
        var lb = a.getLocalBounds();
        if (lb.width <= 1) return;
        a.x = -lb.x - Math.round(lb.width * sp.anchor.x);
        a.y = -lb.y - Math.round(lb.height * sp.anchor.y);
        a._wetPlaced = true;
    }
    function loadFlauntAnime(sp, anim) {
        var loader = apngLoader();
        if (!loader || !loader.isApng(anim)) return;
        SceneManager.tryLoadApngPicture(anim).then(function (a) {
            if (!a) return;
            sp._wetApng = a;
            if (!sp.parent) { releaseFlauntAnime(sp); return; }
            if (a.anchor) a.anchor.set(0, 0);
            placeFlauntAnime(sp);
            if (a.totalFrames > 0) a.currentFrame = 0;
            a.play();
            sp.addChild(a);
            sp.bitmap = null;
        }).catch(function () {});
    }

    var _stallTerminate = Scene_WetStall.prototype.terminate;
    Scene_WetStall.prototype.terminate = function () {
        (_stallTerminate || Scene_MenuBase.prototype.terminate).apply(this, arguments);
        if (this._flauntSprite) { releaseFlauntAnime(this._flauntSprite); this._flauntSprite = null; }
    };

    Scene_WetStall.prototype.updateFlaunt = function () {
        var sp = this._flauntSprite;
        if (!sp) return;
        placeFlauntAnime(sp);
        var t = ++sp._wetTime, target = Graphics.boxWidth - 380;
        if (t <= 20) { sp.x += (target - sp.x) * 0.25; sp.opacity = Math.min(255, sp.opacity + 20); }
        else if (t > 100) { sp.opacity -= 12; sp.x += 6; }
        if (t > 100 && sp.opacity <= 0) { releaseFlauntAnime(sp); this.removeChild(sp); this._flauntSprite = null; }
    };

    var _stallUpdate = Scene_WetStall.prototype.update;
    Scene_WetStall.prototype.update = function () {
        (_stallUpdate || Scene_MenuBase.prototype.update).apply(this, arguments);
        this.updateFlaunt();
    };

    Scene_WetStall.prototype.start = function () {
        Scene_MenuBase.prototype.start.call(this);
        this._infoWindow.refresh();
        this._commandWindow.refresh();
        this._commandWindow.updateHelp();
    };

    Scene_WetStall.prototype.onAction = function () {
        var stall = Stable.stall(this._stallIndex);
        var action = Stable.action(this._commandWindow.currentSymbol());
        var result = action.run(stall);
        this._infoWindow.refresh();
        this._commandWindow.refresh();
        this._commandWindow.activate();
        this._helpWindow.setResult(result);
        this._commandWindow.updateHelp();
    };

    WET.Scene_Stall = Scene_WetStall;

    WET.openStall = function (stallIndex) {
        SceneManager.push(Scene_WetStall);
        SceneManager.prepareNextScene(stallIndex);
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'WET_Stall') WET.openStall(Number(args[0]) || 1);
    };
})();
