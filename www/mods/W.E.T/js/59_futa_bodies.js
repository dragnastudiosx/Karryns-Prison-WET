// by DragnaStudios
(function () {
    var FB = WET.FutaBodies = {
        LAYERS: ['BackA', 'BackB', 'BackC', 'BackD', 'BackE', 'FrontA', 'FrontB', 'FrontC', 'FrontD', 'FrontE', 'FrontF', 'FrontG', 'FrontH', 'FrontI'],
        CONTEXT: ['setKissedChange', 'setMouthInserted', 'setBoobsInserted', 'setPussyInserted', 'setAnalInserted', 'setRightHandInserted',
                  'setLeftHandInserted', 'setFeetInserted', 'setOther1Inserted', 'setOther2Inserted', 'setOther3Inserted', 'setOther4Inserted',
                  'setPussyCunni', 'setMouthRimming'],
        enemy: null
    };

    FB.isMaleBody = function (value) {
        if (typeof value !== 'string' || value.indexOf('chin') >= 0) return false;
        return /(^|_)(human|nerd|fat)(_|$)/.test(value) || value === 'pubes' || /_shorts_\d+$/.test(value);
    };

    function isFuta(e) { return !!(e && e.isWetFuta && e.isWetFuta()); }
    function isHuman(e) {
        if (!e || !e.isEnemy || !e.isEnemy()) return false;
        var cock = e.enemyCock ? String(e.enemyCock()) : '';
        return cock.indexOf('human') >= 0 || isFuta(e);
    }

    FB.partners = function (actor) {
        var out = [];
        Object.keys(actor).forEach(function (k) {
            if (!/^_\w*Target$/.test(k)) return;
            var e = actor[k];
            if (isHuman(e) && out.indexOf(e) < 0) out.push(e);
        });
        return out;
    };

    FB.hide = function (actor, value) {
        if (!FB.isMaleBody(value)) return false;
        if (FB.enemy) return isFuta(FB.enemy);
        var humans = FB.partners(actor);
        return humans.length > 0 && humans.every(isFuta);
    };

    FB.LAYERS.forEach(function (L) {
        var set = 'setTachie' + L, reset = 'resetTachie' + L, orig = Game_Actor.prototype[set];
        if (typeof orig !== 'function') return;
        Game_Actor.prototype[set] = function (value) {
            if (this.actorId() === ACTOR_KARRYN_ID && FB.hide(this, value)) {
                if (typeof this[reset] === 'function') return this[reset]();
                return;
            }
            return orig.apply(this, arguments);
        };
    });

    FB.LAYERS.forEach(function (L) {
        var name = 'tachie' + L + 'File', orig = Game_Actor.prototype[name];
        if (typeof orig !== 'function') return;
        Game_Actor.prototype[name] = function () {
            if (this.actorId() === ACTOR_KARRYN_ID && FB.hide(this, this['tachie' + L])) return null;
            return orig.apply(this, arguments);
        };
    });

    FB.CONTEXT.forEach(function (name) {
        var orig = Game_Actor.prototype[name];
        if (typeof orig !== 'function') return;
        Game_Actor.prototype[name] = function (flag, enemy) {
            var prev = FB.enemy;
            FB.enemy = enemy && enemy.isEnemy && enemy.isEnemy() ? enemy : null;
            try { return orig.apply(this, arguments); }
            finally {
                FB.enemy = prev;
                if (isFuta(enemy) && this.setCacheChanged) this.setCacheChanged();
            }
        };
    });
})();
