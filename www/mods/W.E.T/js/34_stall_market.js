// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var Stable = WET.Stable;
    var E = WET.EDICT;

    var MARKET = {
        OFFERS: 4,
        SPECIES_WEIGHT: { dogman: 45, pigman: 35, horseman: 20 },
        STAR_PRICE: [0.8, 0.9, 1.0, 1.15, 1.3],
        TRAINING_BUY: [1.0, 1.2, 1.4, 1.6, 1.8, 2.0],
        TRAINING_SELL: [0.6, 0.85, 1.1, 1.4, 1.7, 2.0],
        AUCTION: 1.3,
        SATURATION: { perSale: 0.15, floor: 0.55, days: 5 },
        BAD_ARRIVAL: [0.7, 0.45, 0.25, 0.08, 0.03],
        SELL_BASE: 1.0,
        CONDITION_GOOD: 1.1,
        CONDITION_LOSS: [0, 0.05, 0.15, 0.3],
        CONDITION_HEAT3: 0.1,
        CONDITION_MIN: 0.4,
        MARKET_EDICT: 1.25,
        SOURCES: {
            1: ['Found half-starved near the sewer outflow.',
                'A guard won it at cards. Nobody else wanted it.',
                'Turned away by three farms before ending up here.',
                "Caught raiding the prison's trash heap.",
                "A smuggler's leftover, sold for pocket change.",
                "Left tied to the front gate with a 'free' sign."],
            2: ['Bought cheap from a struggling village farmer.',
                'A guard patrol caught it wandering the woods.',
                'An old work animal, retired from a mill.',
                'Traded for a crate of confiscated liquor.',
                'Picked up at the weekly market in town.',
                'A stray that followed the supply wagon home.'],
            3: ['Bought from a farmer in the nearby village.',
                'A traveling livestock trader stopped at the gate.',
                'Confiscated from smugglers at the front gate.',
                "Raised on a decent ranch two days' ride away.",
                'Sold off by a ranch that went under.',
                "A healthy animal from the town's livestock auction."],
            4: ['Hand-picked by a trader who knows good stock.',
                'Bred on a respected ranch in the highlands.',
                'Won a ribbon at the regional fair last season.',
                "A noble's spare stud, sold to clear his stables.",
                'The pride of a breeder who needed quick money.',
                'Imported by a trader from the eastern provinces.'],
            5: ['A champion stud from a famous breeding estate.',
                'A gift from a noble who owes the prison a favor.',
                'Its bloodline is a legend among breeders.',
                "The prize of a trader's career. He wept a little.",
                'Smuggled out of a royal stable. Best not to ask.',
                'Every breeder in the region knows this one.']
        },
        REROLL_GOLD: 100,
        SOUNDS: { dogman: 'Dog', pigman: '+Voice_Pig1', horseman: 'Horse' }
    };
    WET.MARKET = MARKET;

    function se(name, volume, pitch) { AudioManager.playSe({ name: name, volume: volume || 90, pitch: pitch || 100, pan: 0 }); }
    WET.playCreatureCry = function (species, volume) { se(MARKET.SOUNDS[species], volume || 80, 100); };

    Stable.qualityScore = function (t) {
        var range = CFG.VOLUME_ML[t.species];
        var lo = range[0] * CFG.BALLS_VOLUME_MULT[0], hi = range[1] * CFG.BALLS_VOLUME_MULT[3];
        var vol = Math.max(0, Math.min(1, (t.volume - lo) / (hi - lo)));
        var breed = Stable.breedOf(t);
        var rarity = breed ? Math.max(0, 1 - breed.weight / 10) : 0;
        return 0.30 * t.cock / 3 + 0.25 * t.balls / 3 + 0.25 * vol + 0.15 * t.craft / CFG.TRAINING_MAX + 0.05 * rarity;
    };

    var STAR_PERCENTILES = [0.15, 0.45, 0.75, 0.92];
    var cuts = {};
    WET.SPECIES.forEach(function (species) {
        var scores = [];
        for (var i = 0; i < 3000; i++) scores.push(Stable.qualityScore(Stable.newToken(species)));
        scores.sort(function (x, y) { return x - y; });
        cuts[species] = STAR_PERCENTILES.map(function (p) { return scores[Math.floor(p * scores.length)]; });
    });
    WET.STAR_CUTS = cuts;

    Stable.stars = function (t) {
        var score = Stable.qualityScore(t), c = cuts[t.species], stars = 1;
        for (var i = 0; i < c.length; i++) if (score > c[i]) stars = i + 2;
        return stars;
    };

    Stable.buyPrice = function (t) {
        var price = Stable.breedPrice(t.species, t.breed || 0) * MARKET.STAR_PRICE[Stable.stars(t) - 1];
        price *= MARKET.TRAINING_BUY[Math.min(CFG.TRAINING_MAX, t.craft)];
        if (WET.hasEdict(E.EXOTIC)) price *= 1.2;
        if (WET.hasEdict(E.HAGGLING)) price *= 0.85;
        return Math.round(price);
    };

    function auctionAvailable() {
        var d = Stable.data();
        return WET.hasEdict(E.AUCTION) && d.auctionDay !== (Prison.date || 0);
    }

    Stable.sellCondition = function (t) {
        if (t.filth === 0 && t.hunger === 0 && t.heat < CFG.MAX_STAT) return MARKET.CONDITION_GOOD;
        var c = 1 - MARKET.CONDITION_LOSS[Math.min(3, t.filth)] - MARKET.CONDITION_LOSS[Math.min(3, t.hunger)];
        if (t.heat >= CFG.MAX_STAT) c -= MARKET.CONDITION_HEAT3;
        return Math.max(MARKET.CONDITION_MIN, c);
    };

    Stable.daysInBarn = function (t) {
        return t.arrivedDay === undefined ? 99 : (Prison.date || 0) - t.arrivedDay;
    };

    Stable.sellPrice = function (t) {
        var breed = Stable.breedOf(t);
        var price = CFG.TOKEN_PRICE[t.species] * MARKET.SELL_BASE * (breed ? breed.price : 1);
        price *= MARKET.TRAINING_SELL[Math.min(CFG.TRAINING_MAX, t.craft)];
        price *= MARKET.STAR_PRICE[Stable.stars(t) - 1];
        price *= Stable.sellCondition(t);
        if (WET.hasEdict(E.MARKET)) price *= MARKET.MARKET_EDICT;
        if (auctionAvailable()) price *= MARKET.AUCTION;
        price *= Stable.saturation(t.species);
        return Math.round(price);
    };

    function recentSales() {
        var d = Stable.data(), today = Prison.date || 0;
        d.sales = (d.sales || []).filter(function (s) { return today - s.day < MARKET.SATURATION.days; });
        return d.sales;
    }

    Stable.saturation = function (species) {
        var n = recentSales().filter(function (s) { return s.species === species; }).length;
        return Math.max(MARKET.SATURATION.floor, 1 - MARKET.SATURATION.perSale * n);
    };

    Stable.recordSale = function (species) {
        recentSales().push({ species: species, day: Prison.date || 0 });
    };

    function rollSpecies() {
        var w = MARKET.SPECIES_WEIGHT, total = 0, k;
        for (k in w) total += w[k];
        var r = Math.random() * total;
        for (k in w) { if ((r -= w[k]) < 0) return k; }
        return 'dogman';
    }

    Stable.rollOffer = function () {
        var token = Stable.newToken(rollSpecies());
        if (WET.hasEdict(E.TRADERS)) {
            var other = Stable.newToken(rollSpecies());
            if (Stable.stars(other) > Stable.stars(token)) token = other;
        }
        var stars = Stable.stars(token);
        var bad = MARKET.BAD_ARRIVAL[stars - 1];
        if (Math.random() < bad) token.filth = 1 + Math.randomInt(2);
        if (Math.random() < bad) token.hunger = 1 + Math.randomInt(2);
        if (Math.random() < bad) token.heat = 1 + Math.randomInt(CFG.MAX_STAT);
        var list = MARKET.SOURCES[stars];
        return { token: token, source: list[Math.randomInt(list.length)] };
    };

    var _rollBreed = Stable.rollBreed;
    Stable.rollBreed = function (species) {
        if (!WET.hasEdict(E.EXOTIC)) return _rollBreed.apply(this, arguments);
        var list = WET.BREEDS[species];
        var weights = list.map(function (b) { return Math.max(1, 14 - b.weight); });
        var total = weights.reduce(function (a, b) { return a + b; }, 0);
        var r = Math.random() * total;
        for (var i = 0; i < weights.length; i++) { if ((r -= weights[i]) < 0) return i; }
        return list.length - 1;
    };

    Stable.offers = function () {
        var d = Stable.data();
        var day = Prison.date || 0;
        if (!d.offers || d.offersDay !== day) {
            var count = MARKET.OFFERS + (WET.hasEdict(E.MARKET) ? 2 : 0) + (WET.hasEdict(E.TRADERS) ? 2 : 0);
            d.offers = [];
            for (var i = 0; i < count; i++) d.offers.push(Stable.rollOffer());
            d.offers.sort(function (a, b) { return Stable.stars(b.token) - Stable.stars(a.token); });
            d.offersDay = day;
        }
        return d.offers;
    };

    Stable.rerollCost = function () {
        var d = Stable.data();
        var n = d.rerollDay === (Prison.date || 0) ? (d.rerolls || 0) : 0;
        return MARKET.REROLL_GOLD * Math.pow(2, n);
    };
    Stable.canReroll = function () { return WET.hasEdict(E.RESTOCK); };
    Stable.rerollOffers = function () {
        var d = Stable.data(), day = Prison.date || 0;
        var cost = Stable.rerollCost();
        if (!Stable.canReroll() || $gameParty.gold() < cost) return false;
        $gameParty.loseGold(cost);
        d.rerolls = (d.rerollDay === day ? (d.rerolls || 0) : 0) + 1;
        d.rerollDay = day;
        d.offersDay = -1;
        Stable.offers();
        return true;
    };

    Stable.buyOffer = function (offerIndex, stallIndex) {
        var offers = Stable.offers();
        var offer = offers[offerIndex];
        var stall = Stable.stall(stallIndex);
        if (!offer || !stall || !stall.open || stall.token) return false;
        var price = Stable.buyPrice(offer.token);
        if ($gameParty.gold() < price) return false;
        $gameParty.loseGold(price);
        offer.token.isNew = true;
        offer.token.arrivedDay = Prison.date || 0;
        stall.token = offer.token;
        stall.today = { fed: false, cleaned: false, done: false };
        stall.gateOpen = false;
        offers.splice(offerIndex, 1);
        return true;
    };

    var buyAction = {
        symbol: 'buy', name: 'Buy Creature',
        help: function () { return "See today's livestock and buy one for this stall."; },
        check: function (s) {
            if (!s.open) return 'This stall is not built yet.';
            if (s.token) return 'The stall is occupied.';
            return null;
        },
        run: function () { return ''; }
    };
    var feedIndex = Stable.ACTIONS.map(function (a) { return a.symbol; }).indexOf('buyFeed');
    Stable.ACTIONS.splice(feedIndex, 0, buyAction);

    Stable.ACTIONS.forEach(function (action) {
        if (action.symbol !== 'sell') return;
        action.help = function (s) {
            if (!s || !s.token || s.token.loose) return 'Sell the creature. The stall becomes empty.';
            var glut = Math.round((1 - Stable.saturation(s.token.species)) * 100);
            return 'Sell this creature for ' + Stable.sellPrice(s.token) + 'G. The stall becomes empty.' +
                (glut > 0 ? ' Market flooded: -' + glut + '%.' : '');
        };
        action.check = function (s) {
            if (!s.token) return 'The stall is empty.';
            if (s.token.loose) return 'The creature is loose.';
            var wait = CFG.MIN_DAYS_BEFORE_SALE - Stable.daysInBarn(s.token);
            if (wait > 0) return 'Buyers want it settled in first (' + wait + (wait === 1 ? ' more day).' : ' more days).');
            return null;
        };
        action.run = function () { return ''; };
    });

    var LAYOUT = { x: 24, width: 672, fontSize: 26, lineHeight: 40, padding: 18, gap: 12, headerHeight: 96 };
    function compact(proto) {
        proto.standardFontSize = function () { return LAYOUT.fontSize; };
        proto.lineHeight = function () { return LAYOUT.lineHeight; };
        proto.standardPadding = function () { return LAYOUT.padding; };
    }
    function fitting(lines) { return lines * LAYOUT.lineHeight + LAYOUT.padding * 2; }

    function drawStars(win, n, x, y, size) {
        var ctx = win.contents.context;
        size = size || 22;
        var cy = y + win.lineHeight() / 2;
        for (var i = 0; i < 5; i++) {
            var cx = x + i * (size + 3) + size / 2;
            ctx.save();
            ctx.beginPath();
            for (var p = 0; p < 10; p++) {
                var r = p % 2 === 0 ? size / 2 : size / 4.6;
                var a = -Math.PI / 2 + p * Math.PI / 5;
                ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
            }
            ctx.closePath();
            ctx.fillStyle = i < n ? '#ffd23f' : 'rgba(255,255,255,0.18)';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = i < n ? '#a8760a' : 'rgba(0,0,0,0.5)';
            ctx.stroke();
            ctx.restore();
        }
        win.contents._setDirty();
        return 5 * (size + 3);
    }
    WET.drawStars = drawStars;

    var SIZE_NAMES = ['Small', 'Medium', 'Large', 'Huge'];
    var TEMPER_NAMES = { '-1': 'Calm', '0': 'Normal', '1': 'Fiery' };

    function Window_WetMarketList() { this.initialize.apply(this, arguments); }
    Window_WetMarketList.prototype = Object.create(Window_Selectable.prototype);
    Window_WetMarketList.prototype.constructor = Window_WetMarketList;
    compact(Window_WetMarketList.prototype);

    Window_WetMarketList.prototype.initialize = function (x, y, width, height) {
        Window_Selectable.prototype.initialize.call(this, x, y, width, height);
        this.refresh();
        this.select(0);
    };
    Window_WetMarketList.prototype.maxItems = function () { return Stable.offers().length + (Stable.canReroll() ? 1 : 0); };
    Window_WetMarketList.prototype.offer = function () { return Stable.offers()[this.index()]; };
    Window_WetMarketList.prototype.isRerollRow = function (index) {
        return Stable.canReroll() && (index === undefined ? this.index() : index) === Stable.offers().length;
    };
    Window_WetMarketList.prototype.isCurrentItemEnabled = function () {
        if (this.isRerollRow()) return $gameParty.gold() >= Stable.rerollCost();
        var o = this.offer();
        return !!o && $gameParty.gold() >= Stable.buyPrice(o.token);
    };
    Window_WetMarketList.prototype.refresh = function () {
        this.clear();
        this.createContents();
        this.drawAllItems();
    };
    Window_WetMarketList.prototype.drawItem = function (index) {
        var rect = this.itemRectForText(index);
        if (this.isRerollRow(index)) {
            var cost = Stable.rerollCost();
            this.changePaintOpacity($gameParty.gold() >= cost);
            this.changeTextColor(this.textColor(24));
            this.drawText('Re-roll', rect.x, rect.y, rect.width);
            this.changeTextColor(this.textColor(17));
            this.drawText(cost + 'G', rect.x, rect.y, rect.width, 'right');
            this.changePaintOpacity(true);
            this.resetTextColor();
            return;
        }
        var o = Stable.offers()[index];
        if (!o) return;
        var price = Stable.buyPrice(o.token);
        var w = drawStars(this, Stable.stars(o.token), rect.x, rect.y);
        this.changePaintOpacity($gameParty.gold() >= price);
        this.resetTextColor();
        this.drawText(WET.speciesLabel(o.token), rect.x + w + 10, rect.y, rect.width - w - 130);
        this.changeTextColor(this.textColor(17));
        this.drawText(price + 'G', rect.x, rect.y, rect.width, 'right');
        this.changePaintOpacity(true);
        this.resetTextColor();
    };

    function Window_WetMarketInfo() { this.initialize.apply(this, arguments); }
    Window_WetMarketInfo.prototype = Object.create(Window_Base.prototype);
    Window_WetMarketInfo.prototype.constructor = Window_WetMarketInfo;
    compact(Window_WetMarketInfo.prototype);

    Window_WetMarketInfo.prototype.label = function (label, value, x, y, width) {
        this.changeTextColor(this.systemColor());
        this.drawText(label, x, y, width);
        var lw = this.textWidth(label + ' ');
        this.resetTextColor();
        this.drawText(value, x + lw, y, width - lw);
    };
    Window_WetMarketInfo.prototype.setOffer = function (offer, stallIndex) {
        this.clear();
        var w = this.contentsWidth(), lh = this.lineHeight(), third = Math.floor(w / 3), half = Math.floor(w / 2);
        this._offer = null;
        if (this._reroll) {
            this.changeTextColor(this.textColor(24));
            this.drawText('Re-roll', 0, 0, w);
            this.resetTextColor();
            this.drawText('Get a new batch of creatures for today.', 0, lh, w);
            this.drawText('The price doubles each time, until tomorrow.', 0, lh * 2, w);
            this.label('Cost:', Stable.rerollCost() + 'G', 0, lh * 4, half);
            this.label('Funds:', $gameParty.gold() + 'G', half, lh * 4, half);
            return;
        }
        if (!offer) { this.drawText('No more livestock today.', 0, 0, w); return; }
        var t = offer.token, breed = Stable.breedOf(t) || {};
        var top = LAYOUT.headerHeight, headY = Math.floor(top / 2) - lh + 2;
        var self = this;
        WET.drawCreatureBanner(this, t, w, 0, top, function () {
            if (self._offer === offer) self.setOffer(offer, stallIndex);
        });
        this._offer = offer;
        this.changeTextColor(this.textColor(6));
        this.drawText(WET.speciesLabel(t), 0, headY, w);
        drawStars(this, Stable.stars(t), 0, headY + lh - 4, 22);
        this.changeTextColor(this.textColor(8));
        this.drawText(offer.source, 0, top, w);
        this.label('Cock:', SIZE_NAMES[t.cock], 0, top + lh, third);
        this.label('Balls:', SIZE_NAMES[t.balls], third, top + lh, third);
        this.label('Volume:', t.volume + ' ml', third * 2, top + lh, third);
        this.label('Training:', t.craft + '/' + CFG.TRAINING_MAX, 0, top + lh * 2, half);
        this.label('Temper:', TEMPER_NAMES[String(breed.temper || 0)], half, top + lh * 2, half);
        this.label('Price:', Stable.buyPrice(t) + 'G', 0, top + lh * 3, half);
        this.label('Funds:', $gameParty.gold() + 'G', half, top + lh * 3, half);
        var cond = [];
        if (t.filth > 0) cond.push('Dirty');
        if (t.hunger > 0) cond.push('Hungry');
        if (t.heat > 0) cond.push('Restless');
        this.label('Condition:', cond.length ? cond.join(', ') : 'Good', 0, top + lh * 4, w);
        this.changeTextColor(this.systemColor());
        this.drawText('For stall ' + stallIndex, 0, top + lh * 4, w, 'right');
        this.resetTextColor();
    };

    function Scene_WetMarket() { this.initialize.apply(this, arguments); }
    Scene_WetMarket.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_WetMarket.prototype.constructor = Scene_WetMarket;

    Scene_WetMarket.prototype.prepare = function (stallIndex, fromMap) { this._stallIndex = stallIndex; this._fromMap = !!fromMap; };

    Scene_WetMarket.prototype.createBackground = function () {
        this._art = new WET.Sprite_StallArt();
        this.addChild(this._art);
    };

    Scene_WetMarket.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        var x = LAYOUT.x, w = LAYOUT.width;
        var titleH = fitting(1), infoH = fitting(5) + LAYOUT.headerHeight, listH = fitting(6);
        var y = Math.floor((Graphics.boxHeight - titleH - infoH - listH - LAYOUT.gap * 2) / 2);
        this._title = new Window_Base(x, y, w, titleH);
        compact(this._title);
        y += titleH + LAYOUT.gap;
        this._list = new Window_WetMarketList(x, y, w, listH);
        y += listH + LAYOUT.gap;
        this._info = new Window_WetMarketInfo(x, y, w, infoH);
        this._list.setHandler('ok', this.onBuy.bind(this));
        this._list.setHandler('cancel', this.popScene.bind(this));
        this.addWindow(this._title);
        this.addWindow(this._list);
        this.addWindow(this._info);
        this._lastIndex = -1;
        this._flash = 0;
    };

    Scene_WetMarket.prototype.start = function () {
        Scene_MenuBase.prototype.start.call(this);
        this._title.clear();
        this._title.changeTextColor(this._title.textColor(6));
        this._title.drawText("Today's Livestock", 0, 0, this._title.contentsWidth());
        this._title.resetTextColor();
        this._title.drawText('Day ' + Prison.date, 0, 0, this._title.contentsWidth(), 'right');
        this._list.refresh();
        this._list.activate();
        this.refreshOffer();
    };

    Scene_WetMarket.prototype.refreshOffer = function () {
        var offer = this._list.offer();
        this._info._reroll = this._list.isRerollRow();
        this._info.setOffer(offer, this._stallIndex);
        var stall = { open: true, token: offer ? offer.token : null, today: {} };
        this._art.refresh(stall, WET.stallFace(stall));
    };

    Scene_WetMarket.prototype.update = function () {
        Scene_MenuBase.prototype.update.call(this);
        if (this._list.index() !== this._lastIndex) {
            this._lastIndex = this._list.index();
            this.refreshOffer();
        }
        if (this._rerollFlash > 0) {
            this._rerollFlash--;
            this._art.setBlendColor([255, 255, 255, Math.round(160 * this._rerollFlash / 20)]);
        }
        if (this._flash > 0) {
            this._flash--;
            this._art.setBlendColor([255, 255, 255, Math.round(255 * this._flash / 40)]);
            if (this._flash === 0) {
                if (this._fromMap) {
                    SceneManager.goto(WET.Scene_Stall);
                    SceneManager.prepareNextScene(this._stallIndex);
                } else {
                    this.popScene();
                }
            }
        }
    };

    Scene_WetMarket.prototype.onBuy = function () {
        if (this._list.isRerollRow()) {
            if (Stable.rerollOffers()) {
                se('Coin', 90, 100);
                se('Bell1', 70, 120);
                this._list.refresh();
                this._list.select(0);
                this._lastIndex = -1;
                this._art.setBlendColor([255, 255, 255, 160]);
                this._rerollFlash = 20;
            } else {
                SoundManager.playBuzzer();
            }
            this._list.activate();
            return;
        }
        var offer = this._list.offer();
        if (!offer || !Stable.buyOffer(this._list.index(), this._stallIndex)) {
            SoundManager.playBuzzer();
            this._list.activate();
            return;
        }
        se('Coin', 90, 100);
        WET.playCreatureCry(offer.token.species);
        this._art.refresh({ open: true, token: offer.token, today: {} }, WET.stallFace({ token: offer.token }, 'feed'));
        this._flash = 40;
        WET._stallArrival = this._stallIndex;
    };

    WET.Scene_Market = Scene_WetMarket;

    var Scene = WET.Scene_Stall;

    var _prepare = Scene.prototype.prepare;
    Scene.prototype.prepare = function (stallIndex) {
        _prepare.apply(this, arguments);
        WET._lastStallIndex = this._stallIndex;
    };
    var _create = Scene.prototype.create;
    Scene.prototype.create = function () {
        if (!this._stallIndex && WET._lastStallIndex) this._stallIndex = WET._lastStallIndex;
        _create.apply(this, arguments);
        this.createSellConfirm();
    };

    var _start = Scene.prototype.start;
    Scene.prototype.start = function () {
        _start.apply(this, arguments);
        if (WET._stallArrival === this._stallIndex) {
            WET._stallArrival = null;
            this.showCreatureBalloon(WET.BALLOON.EXCLAMATION);
            this._arrivalText = 'A new ' + WET.SPECIES_NAME[Stable.stall(this._stallIndex).token.species].toLowerCase() + ' arrives at the barn!';
            this._arrivalDelay = 10;
        }
    };

    function Window_WetSellConfirm() { this.initialize.apply(this, arguments); }
    Window_WetSellConfirm.prototype = Object.create(Window_Command.prototype);
    Window_WetSellConfirm.prototype.constructor = Window_WetSellConfirm;
    compact(Window_WetSellConfirm.prototype);
    Window_WetSellConfirm.prototype.windowWidth = function () { return 420; };
    Window_WetSellConfirm.prototype.makeCommandList = function () {
        this.addCommand(this._label || 'Sell', 'sell');
        this.addCommand('Keep it', 'cancel');
    };

    Scene.prototype.createSellConfirm = function () {
        var cw = this._commandWindow;
        var win = new Window_WetSellConfirm(cw.x + Math.floor((cw.width - 420) / 2), cw.y + Math.floor((cw.height - 116) / 2));
        win.setHandler('sell', this.onSellConfirm.bind(this));
        win.setHandler('cancel', this.onSellCancel.bind(this));
        win.hide();
        win.deactivate();
        this._sellWindow = win;
        this.addWindow(win);
    };

    var NAME_MAX = 12;
    function Scene_WetCreatureName() { this.initialize.apply(this, arguments); }
    Scene_WetCreatureName.prototype = Object.create(Scene_Name.prototype);
    Scene_WetCreatureName.prototype.constructor = Scene_WetCreatureName;
    Scene_WetCreatureName.prototype.prepare = function (stallIndex) {
        this._stallIndex = stallIndex;
        this._maxLength = NAME_MAX;
    };
    Scene_WetCreatureName.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        this._actor = { name: function () { return ''; }, faceName: function () { return ''; }, faceIndex: function () { return 0; } };
        this.createEditWindow();
        this.createInputWindow();
        var scene = this;
        this._inputWindow.processBack = function () {
            if (scene._editWindow.name()) return Window_NameInput.prototype.processBack.call(this);
            SoundManager.playCancel();
            scene.backToStall();
        };
    };
    Scene_WetCreatureName.prototype.onInputOk = function () {
        var name = this._editWindow.name().trim();
        if (name) Stable.stall(this._stallIndex).token.name = name;
        this.backToStall();
    };
    Scene_WetCreatureName.prototype.backToStall = function () {
        SceneManager.pop();
        SceneManager.prepareNextScene(this._stallIndex);
    };

    var _onAction = Scene.prototype.onAction;
    Scene.prototype.onAction = function () {
        var symbol = this._commandWindow.currentSymbol();
        if (symbol === 'buy') {
            SceneManager.push(Scene_WetMarket);
            SceneManager.prepareNextScene(this._stallIndex);
            return;
        }
        if (symbol === 'name') {
            SceneManager.push(Scene_WetCreatureName);
            SceneManager.prepareNextScene(this._stallIndex);
            return;
        }
        if (symbol === 'sell') {
            var t = Stable.stall(this._stallIndex).token;
            this._sellWindow._label = 'Sell for ' + Stable.sellPrice(t) + 'G';
            this._sellWindow.refresh();
            this._commandWindow.hide();
            this._sellWindow.show();
            this._sellWindow.select(1);
            this._sellWindow.activate();
            return;
        }
        _onAction.apply(this, arguments);
    };

    Scene.prototype.onSellCancel = function () {
        this._sellWindow.hide();
        this._sellWindow.deactivate();
        this._commandWindow.show();
        this._commandWindow.activate();
    };

    Scene.prototype.onSellConfirm = function () {
        this._sellWindow.hide();
        this._sellWindow.deactivate();
        this._commandWindow.show();
        this._wetBalloonLayer.removeChildren();
        this._wetPendingBalloon = null;
        WET._stallMapBalloon = null;
        var stall = Stable.stall(this._stallIndex);
        var price = Stable.sellPrice(stall.token);
        if (auctionAvailable()) Stable.data().auctionDay = Prison.date || 0;
        Stable.recordSale(stall.token.species);
        $gameParty.gainGold(price);
        se('Coin', 90, 100);
        WET.playCreatureCry(stall.token.species);
        this._sellFade = { frames: 45, price: price, species: stall.token.species };
    };

    var _update = Scene.prototype.update;
    Scene.prototype.update = function () {
        _update.apply(this, arguments);
        if (this._arrivalText && --this._arrivalDelay <= 0) {
            this._helpWindow.setResult(this._arrivalText);
            this._commandWindow.updateHelp();
            this._arrivalText = null;
        }
        var fade = this._sellFade;
        if (!fade) return;
        fade.frames--;
        var species = fade.species;
        this._backgroundSprite.layers().forEach(function (sprite) {
            var url = sprite.bitmap && sprite.bitmap._url || '';
            if (url.indexOf('/' + species + '_') >= 0) sprite.opacity = Math.round(255 * fade.frames / 45);
        });
        if (fade.frames > 0) return;
        this._sellFade = null;
        var stall = Stable.stall(this._stallIndex);
        stall.token = null;
        stall.today = { fed: false, cleaned: false, done: false };
        stall.gateOpen = false;
        this._face = WET.stallFace(stall);
        this._backgroundSprite.refresh(stall, this._face);
        this._infoWindow.refresh();
        this._commandWindow.refresh();
        this._commandWindow.activate();
        this._helpWindow.setResult('Sold for ' + fade.price + 'G.');
        this._commandWindow.updateHelp();
    };

    var _sync = WET.syncStallEvents;
    WET.syncStallEvents = function () {
        _sync.apply(this, arguments);
        if (!$gameMap) return;
        $gameMap.events().forEach(function (ev) {
            var info = ev.wetStallRole();
            if (!info || info.role !== 'creature') return;
            var stall = Stable.stall(info.stall);
            if (stall && stall.token && stall.token.isNew) {
                delete stall.token.isNew;
                ev.setOpacity(0);
                ev._wetFadeIn = true;
                ev.requestBalloon(WET.BALLOON.EXCLAMATION);
            }
        });
    };

    var _eventUpdate = Game_Event.prototype.update;
    Game_Event.prototype.update = function () {
        _eventUpdate.apply(this, arguments);
        if (this._wetFadeIn) {
            this.setOpacity(Math.min(255, this.opacity() + 6));
            if (this.opacity() >= 255) this._wetFadeIn = false;
        }
    };

    WET.useStallWall = function (interpreter, index) {
        var stall = Stable.stall(index);
        if (!stall || !stall.open) {
            $gameMessage.add("Stall " + index + " isn't ready yet. I'd need another edict to fit it out.");
            interpreter.setWaitMode('message');
            return;
        }
        if (!stall.token) {
            WET._lastStallIndex = index;
            SceneManager.push(Scene_WetMarket);
            SceneManager.prepareNextScene(index, true);
            return;
        }
        WET.openStall(index);
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'WET_StallWall') WET.useStallWall(this, Number(args[0]) || 1);
    };

    var _sync2 = WET.syncStallEvents;
    WET.syncStallEvents = function () {
        _sync2.apply(this, arguments);
        if (!$gameMap) return;
        $gameMap.events().forEach(function (ev) {
            var info = ev.wetStallRole();
            if (!info || info.role !== 'creature') return;
            var stall = Stable.stall(info.stall);
            if (!stall || !stall.token) { ev._balloonId = 0; ev._balloonPlaying = false; }
        });
    };
})();
