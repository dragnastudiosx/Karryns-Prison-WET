// by DragnaStudios
(function () {
    var SC = WET.BarnScene;
    var TEMPLATE_PASSIVE = 805;

    function good(t) { return '\\C[1]' + t; }
    function lewd(t) { return '\\C[27]' + t; }

    var D = [
        { key: 'ANIMAL', id: 5250, name: 'Animal Instincts', rec: 'cum', req: 1, color: 25, cat: [25, 19],
          flavor: "It's just an animal... so why can't I stop thinking about how it twitched in my hand?",
          eff: [lewd('Pleasure from creatures slightly increased.')] },
        { key: 'BATH', id: 5273, name: 'Bath Time', rec: 'washed', req: 2, color: 25, cat: [25],
          flavor: 'Just a bath. Soap, warm water, and her hands everywhere. Just a bath.',
          eff: [lewd('Cock Desire rises a little in barn scenes.')] },
        { key: 'MILKMAID', id: 5274, name: 'Barn Milkmaid', rec: 'milked', req: 2, color: 25, cat: [25, 19],
          flavor: "It's only polite to finish what she started. She's the Warden, after all.",
          eff: [lewd('Handjobs in the barn feel more natural.')] },
        { key: 'ALL_FOURS', id: 5275, name: 'On All Fours', rec: 'pose2', req: 1, color: 25, cat: [25, 37],
          flavor: 'Down on her hands and knees in the straw. It felt wrong. It felt right.',
          eff: [lewd('Pleasure from creatures slightly increased.')] },
        { key: 'HAY_BED', id: 5276, name: 'A Bed of Hay', rec: 'pose3', req: 1, color: 25, cat: [25, 37],
          flavor: 'The hay scratches her back. She stopped noticing halfway through.',
          eff: [lewd('Pleasure from creatures slightly increased.')] },
        { key: 'STABLE_HAND', id: 5251, name: 'Stable Hand', rec: 'calms', req: 3, color: 25, cat: [25],
          flavor: 'Somebody has to keep them calm. Might as well be me.',
          eff: [good('Fatigue from calming creatures decreased.')] },
        { key: 'TAMER', id: 5252, name: 'Beast Tamer', rec: 'calms', req: 15, after: ['STABLE_HAND'], color: 25, cat: [25, 37],
          flavor: 'They all know my scent now. One word from me and they come running... and so do I.♥',
          eff: [good('Calming a creature gives +1 extra Bond.')] },
        { key: 'DOG', id: 5253, name: 'Dog Lover', rec: 'cum_dogman', req: 8, color: 25, cat: [25, 19],
          flavor: 'That knot... the way it swells up and locks me in place...♥',
          eff: [lewd('Dogs feel more pleasure from Karryn.'), lewd('Pleasure from dogs increased.')] },
        { key: 'PIG', id: 5254, name: 'Pig Lover', rec: 'cum_pigman', req: 8, color: 25, cat: [25, 19],
          flavor: "They're filthy and they take forever... and they never, ever stop cumming.♥",
          eff: [lewd('Pigs feel more pleasure from Karryn.'), lewd('Pleasure from pigs increased.')] },
        { key: 'HORSE', id: 5255, name: 'Horse Lover', rec: 'cum_horseman', req: 8, color: 25, cat: [25, 19],
          flavor: "Nothing else fills me up like a stallion. Nothing else even comes close.♥",
          eff: [lewd('Horses feel more pleasure from Karryn.'), lewd('Pleasure from horses increased.')] },
        { key: 'BITCH', id: 5256, name: 'Bitch in Heat', rec: 'creampie_dogman', req: 5, after: ['DOG'], color: 30, cat: [25, 24],
          flavor: "Knotted and bred like a bitch... and I'm wagging my hips for more.♥",
          eff: [lewd('Pussy and Butt Desire rise when a dog cums inside.')] },
        { key: 'SOW', id: 5257, name: 'Prize Sow', rec: 'creampie_pigman', req: 5, after: ['PIG'], color: 30, cat: [25, 24],
          flavor: 'Fattened up on pig cum. A prize-winning sow, ready for the county fair.♥',
          eff: [lewd('Pussy and Butt Desire rise when a pig cums inside.')] },
        { key: 'MARE', id: 5258, name: 'Breeding Mare', rec: 'creampie_horseman', req: 5, after: ['HORSE'], color: 30, cat: [25, 24],
          flavor: 'A mare in season, stretched open for the stud. That is all I am in that barn.♥',
          eff: [lewd('Pussy and Butt Desire rise when a horse cums inside.')] },
        { key: 'MILKER', id: 5259, name: 'Beast Milker', rec: 'milked', req: 8, color: 25, cat: [25, 19],
          flavor: 'Two hands, one bucket, and a very grateful animal. I could do this all day.',
          eff: [lewd('Handjobs in the barn are more effective.')] },
        { key: 'TROUGH', id: 5260, name: 'Feeding Trough', rec: 'mlSwallow', req: 1500, color: 25, cat: [25, 23],
          flavor: "I've drunk liters of it by now... my body actually craves it.♥",
          eff: [good('Swallowing creature cum restores Energy.'), lewd('Mouth Desire rises when swallowing creature cum.')] },
        { key: 'BUCKET', id: 5261, name: 'Cum Bucket', rec: 'mlInside', req: 4000, color: 30, cat: [25, 24],
          flavor: 'Liters and liters pumped inside me... where does it all even go?♥',
          eff: [lewd('Karryn feels a rush of pleasure when a creature cums inside.')] },
        { key: 'DRENCHED', id: 5262, name: 'Seed-Drenched', rec: 'ml', req: 8000, color: 30, cat: [25, 24],
          flavor: "I'll never wash the smell out. I don't think I want to.♥",
          eff: [lewd('Creatures cum much more for Karryn.')] },
        { key: 'PACK', id: 5263, name: 'Pack Mare', rec: 'triple', req: 3, color: 30, cat: [25, 37],
          flavor: 'One after another after another. They line up for me now.♥',
          eff: [lewd('Creatures waiting their turn get excited twice as fast.')] },
        { key: 'HAYLOFT', id: 5264, name: 'Hayloft Regular', rec: 'pose3', req: 8, color: 25, cat: [25, 37],
          flavor: "There's a spot in the hay shaped exactly like me.",
          eff: [lewd('"Completely Naked" can always be chosen in the barn.')] },
        { key: 'DEFEATED', id: 5267, name: 'Stud Fodder', rec: 'defeats', req: 3, color: 30, cat: [25, 32],
          flavor: "Every time they break out, it ends the same way: me, on my back, in the hay.♥",
          eff: [lewd('Pleasure from creatures greatly increased after losing to them.')] },
        { key: 'MUSK', id: 5268, name: 'Barn Musk', rec: 'calms', req: 5, color: 25, cat: [25, 19],
          flavor: "The second I walk into the barn and smell them... my body starts getting ready on its own.",
          eff: [lewd('All Desires rise when a barn scene starts.')] },
        { key: 'RUT', id: 5269, name: 'Caught in the Rut', rec: 'cum', req: 15, color: 25, cat: [25, 19],
          flavor: "Their heat is contagious. When they're in rut, so am I.♥",
          eff: [lewd('Pleasure from creatures increased.'), lewd('Desire rises every time a creature uses Karryn.')] },
        { key: 'HEAT', id: 5270, name: 'Sympathetic Heat', rec: 'creampie', req: 10, after: ['RUT'], color: 30, cat: [25, 24],
          flavor: "I'm already wet before they even mount me. I'm in heat, just like them.♥",
          eff: [lewd('Karryn starts barn scenes Aroused and Horny.')] },
        { key: 'NATURE', id: 5271, name: 'Animal Nature', rec: 'ml', req: 3000, color: 30, cat: [25, 37],
          flavor: "Maybe this is what I really am. Just another animal in the barn.♥",
          eff: [lewd('Karryn reacts one level lewder in the barn.'), lewd('Desire surges when a creature goes deep.')] },
        { key: 'SCENT', id: 5272, name: 'Addicted to the Scent', rec: 'calms', req: 25, after: ['MUSK'], color: 30, cat: [25, 19],
          flavor: "I keep their smell on my uniform all day. I sniff it in my office when nobody's looking.♥",
          eff: [lewd('Desire rises much faster in the barn.'), lewd('Pleasure from creatures increased.')] },
        { key: 'QUEEN', id: 5265, name: 'Bestiality Queen', rec: 'cum', req: 60, after: ['DOG', 'PIG', 'HORSE'], color: 30, cat: [25, 19, 37],
          flavor: 'Dogs, pigs, horses... I belong to every beast in this prison, and they all belong to me.♥',
          eff: [lewd('All creatures feel more pleasure from Karryn.'), lewd('Karryn talks dirty in the barn.'),
                good('Calming a creature gives +1 extra Bond.')] },
        { key: 'BRIDE', id: 5266, name: 'Barnyard Bride', rec: 'creampie', req: 30, after: ['QUEEN'], color: 30, cat: [25, 24, 37],
          flavor: "Till death do us part... I said yes to the whole barn.♥",
          eff: [good('"Up on the Hay" unlocks at 3 less Bond.'), good('Creatures that cum inside give +1 extra Bond.')] }
    ];
    var BPAS = WET.BarnPassives = { LIST: D, ID: {} };
    D.forEach(function (d) { BPAS.ID[d.key] = d.id; });

    function passiveNote(d) {
        return ['<REM NAME ALL>', d.name, '</REM NAME ALL>', '<REM DESC ALL>', d.flavor]
            .concat(d.eff)
            .concat(['</REM DESC ALL>', '<Passive Color: ' + d.color + '>', '<Passive Category: ' + d.cat.join(',') + '>'])
            .join('\n');
    }
    function injectPassives() {
        var template = $dataSkills[TEMPLATE_PASSIVE];
        if (!template) return;
        var last = D.reduce(function (m, d) { return Math.max(m, d.id); }, 0);
        for (var i = $dataSkills.length; i <= last; i++) {
            var blank = JSON.parse(JSON.stringify(template));
            blank.id = i; blank.name = ''; blank.note = ''; blank.description = ''; blank.stypeId = 0;
            $dataSkills[i] = blank;
        }
        D.forEach(function (d) {
            var s = JSON.parse(JSON.stringify(template));
            s.id = d.id; s.name = d.name; s.description = d.flavor;
            s.note = passiveNote(d);
            DataManager.extractMetadata(s);
            $dataSkills[d.id] = s;
        });
    }
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSkills')) injectPassives();
    };

    function setupReqs(actor) {
        if (!actor._passiveRequirement_base) return;
        D.forEach(function (d) { if (!actor._passiveRequirement_base[d.id]) actor._passiveRequirement_base[d.id] = d.req; });
    }
    var _setupReqBase = Game_Actor.prototype.setupPassiveReqBaseArray;
    Game_Actor.prototype.setupPassiveReqBaseArray = function () {
        _setupReqBase.apply(this, arguments);
        setupReqs(this);
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    BPAS.has = function (key) {
        var a = $gameActors && karryn();
        return !!(a && BPAS.ID[key] && a.hasPassive(BPAS.ID[key]));
    };

    var _recalcSlut = Game_Actor.prototype.recalculateSlutLvl;
    Game_Actor.prototype.recalculateSlutLvl = function () {
        _recalcSlut.apply(this, arguments);
        var self = this, mod = D.concat((WET.FUTA && WET.FUTA.PASSIVES) || []);
        var extra = mod.filter(function (d) { return self.hasPassive(d.id); }).length;
        if (extra) this.setSlutLvl(this.slutLvl + extra);
    };

    var _checkPassives = Game_Actor.prototype.checkForNewPassives;
    Game_Actor.prototype.checkForNewPassives = function () {
        _checkPassives.apply(this, arguments);
        if (this.actorId() !== ACTOR_KARRYN_ID || !this._wetBarnRec) return;
        setupReqs(this);
        var r = SC.records(this), self = this;
        D.forEach(function (d) {
            if (self.hasPassive(d.id)) return;
            if (d.after && !d.after.every(function (k) { return self.hasPassive(BPAS.ID[k]); })) return;
            if (self.meetsPassiveReq(d.id, r[d.rec] || 0)) self.learnNewPassive(d.id);
        });
    };

    var LOVER = { dogman: 'DOG', pigman: 'PIG', horseman: 'HORSE' };
    var BREED = { dogman: 'BITCH', pigman: 'SOW', horseman: 'MARE' };

    BPAS.creatureMult = function (species) {
        var m = 1;
        if (BPAS.has(LOVER[species])) m += 0.25;
        if (BPAS.has('QUEEN')) m += 0.2;
        if (BPAS.has('MILKER') && SC.data && SC.data.pose === 1) m += 0.3;
        if (BPAS.has('MILKMAID') && SC.data && SC.data.pose === 1) m += 0.1;
        return m;
    };
    BPAS.karrynMult = function (species) {
        var m = 1;
        if (BPAS.has('ANIMAL')) m += 0.05;
        if (BPAS.has('ALL_FOURS')) m += 0.05;
        if (BPAS.has('HAY_BED')) m += 0.05;
        if (species && BPAS.has(LOVER[species])) m += 0.2;
        if (BPAS.has('DEFEATED') && SC.data && SC.data.defeat) m += 0.3;
        if (BPAS.has('RUT')) m += 0.25;
        if (BPAS.has('SCENT')) m += 0.15;
        return m;
    };

    function gainDesire(a, slot, value) {
        if (!slot) { a.gainCockDesire(value); a.gainPussyDesire(value); return; }
        if (slot.key === 'hand') a.gainCockDesire(value);
        else if (slot.key === 'mouth') a.gainMouthDesire(value);
        else if (slot.hole === 'anal') a.gainButtDesire(value);
        else a.gainPussyDesire(value);
    }
    BPAS.levelBonus = function () { return BPAS.has('NATURE') ? 1 : 0; };
    BPAS.onSceneStart = function (a) {
        if (BPAS.has('BATH')) a.gainCockDesire(5);
        if (BPAS.has('MUSK')) {
            a.gainCockDesire(15); a.gainMouthDesire(15); a.gainBoobsDesire(15); a.gainPussyDesire(15); a.gainButtDesire(15);
        }
        if (BPAS.has('HEAT')) {
            if (a.pleasure < a.arousalPoint()) a.setPleasureToArousalPoint();
            if (a.addHornyState) a.addHornyState();
        }
    };
    BPAS.onCreatureAct = function (a, slot) {
        var v = (BPAS.has('RUT') ? 4 : 0) + (BPAS.has('SCENT') ? 6 : 0);
        if (v) gainDesire(a, slot, v);
    };
    BPAS.onDeep = function (a, slot) {
        if (BPAS.has('NATURE')) gainDesire(a, slot, 15);
    };
    BPAS.volumeMult = function () { return BPAS.has('DRENCHED') ? 1.3 : 1; };
    BPAS.fatigueMult = function () { return BPAS.has('STABLE_HAND') ? 0.75 : 1; };
    BPAS.bondBonus = function (slot) {
        var extra = 0;
        if (BPAS.has('TAMER')) extra++;
        if (BPAS.has('QUEEN')) extra++;
        if (BPAS.has('BRIDE') && slot && slot.creampie) extra++;
        return 1 + extra;
    };
    BPAS.onCum = function (a, slot, where) {
        if (where === 'pussy' || where === 'anal') {
            if (BPAS.has(BREED[slot.species])) {
                if (where === 'pussy') a.gainPussyDesire(15); else a.gainButtDesire(15);
            }
            if (BPAS.has('BUCKET')) a.gainPleasure(Math.round(a.orgasmPoint() * 0.15));
        }
        if (where === 'mouth' && BPAS.has('TROUGH')) {
            a.gainMp(Math.round(a.mmp * 0.1));
            a.gainMouthDesire(15);
        }
    };
})();
