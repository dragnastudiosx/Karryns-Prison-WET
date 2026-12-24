// by DragnaStudios
(function () {
    var E = WET.EDICT, INF = WET.Infirmary;
    var good = WET.edictText.good, bad = WET.edictText.bad;
    var TEMPLATE_PASSIVE = 805;

    Object.assign(E, {
        INF_DUTY: 5600, INF_BEDS: 5601, INF_WARD: 5602, INF_PAID: 5603, INF_SEDATIVES: 5604,
        INF_SHOTS: 5605, INF_UNIFORM: 5606, INF_OVERTIME: 5607, INF_RUMORS: 5608,
        INF_SAMPLES: 5609, INF_STRAPS: 5610, INF_TRAINING: 5611, INF_TRIAGE: 5612, INF_NOPANTIES: 5613, INF_GUARDS: 5614, INF_INCENSE: 5615
    });
    WET.EDICT_TREE_INFIRMARY = 505;
    var ROOTS = [E.INF_BEDS, E.INF_PAID, E.INF_SEDATIVES, E.INF_UNIFORM, E.INF_OVERTIME, E.INF_TRAINING, E.INF_GUARDS];

    function ic(key, fallback) { return WET.ICON && WET.ICON[key] !== undefined ? WET.ICON[key] : fallback; }
    var I = { DUTY: ic('INF_DUTY', 203), BEDS: ic('INF_BEDS', 181), WARD: ic('INF_WARD', 182), PAID: ic('INF_PAID', 235), RUMORS: ic('INF_RUMORS', 83),
              SEDATIVES: ic('INF_SEDATIVES', 232), SHOTS: ic('INF_SHOTS', 206), UNIFORM: ic('INF_UNIFORM', 128), OVERTIME: ic('INF_OVERTIME', 94),
              SAMPLES: ic('INF_SAMPLES', 176), STRAPS: ic('INF_STRAPS', 181), TRAINING: ic('INF_TRAINING', 230), TRIAGE: ic('INF_TRIAGE', 230),
              NOPANTIES: ic('INF_NOPANTIES', 128), GUARDS: ic('INF_GUARDS', 154), INCENSE: ic('INF_INCENSE', 188) };
    var DEFS = [
        { id: E.INF_DUTY, name: 'Nursing Duty', icon: I.DUTY, sp: 1, gold: 300,
          flavor: ["Nami's idea: the prison doctor never leaves the lounge, so Karryn covers the infirmary herself.",
                   "Nami already ordered the nurse uniform. In Karryn's size, of course."],
          eff: [good(I.DUTY, 'Unlocks Infirmary Shifts'), good(I.DUTY, 'Healed inmates raise Order')] },
        { id: E.INF_BEDS, name: 'Extra Beds', icon: I.BEDS, sp: 1, gold: 800, next: [E.INF_WARD],
          flavor: ['Squeeze a third bed into the infirmary.',
                   'More patients at once. Less room to breathe between them.'],
          eff: [good(I.BEDS, '3 beds in the infirmary')], tags: '<Edict Expense: 20>' },
        { id: E.INF_WARD, name: 'Ward Expansion', icon: I.WARD, sp: 2, gold: 2000, req: [E.INF_BEDS], col: E.INF_BEDS,
          flavor: ['Knock down the storage wall and turn the infirmary into a real ward.',
                   'Four beds, four patients, one nurse running between them.'],
          eff: [good(I.WARD, '4 beds in the infirmary')], tags: '<Edict Expense: 40>' },
        { id: E.INF_PAID, name: 'Paid Treatment', icon: I.PAID, sp: 1, gold: 600, next: [E.INF_RUMORS],
          flavor: ['Medicine is not free. Inmates pay from their work wages for every visit.',
                   'Those who leave "relieved" always find a little extra to give the nurse.'],
          eff: [good(I.PAID, 'Gold from shifts +125%')], tags: '<Edict Order Per Day: -1>' },
        { id: E.INF_RUMORS, name: 'Word of Mouth', icon: I.RUMORS, sp: 1, gold: 500, req: [E.INF_PAID], col: E.INF_PAID, after: E.INF_WARD, next: [E.INF_SAMPLES],
          flavor: ['Let the rumors spread. Every cell block knows the new nurse is... very attentive.',
                   'Suddenly a lot of perfectly healthy inmates feel sick.'],
          eff: [bad(I.RUMORS, 'More fake patients'), good(I.RUMORS, 'More patients per shift')], tags: '<Edict Corruption: 2>' },
        { id: E.INF_SEDATIVES, name: 'Sedatives', icon: I.SEDATIVES, sp: 1, gold: 700, next: [E.INF_SHOTS],
          flavor: ['Stock the cabinet with sleeping draughts and painkillers.',
                   'Patients stay calm and quiet while they wait for the nurse.'],
          eff: [good(I.SEDATIVES, 'Patience lost while waiting -35%'), good(I.SEDATIVES, 'Patients get aroused 15% slower')], tags: '<Edict Expense: 25>' },
        { id: E.INF_SHOTS, name: 'Experimental Shots', icon: I.SHOTS, sp: 2, gold: 1200, req: [E.INF_SEDATIVES], col: E.INF_SEDATIVES, after: E.INF_RUMORS, next: [E.INF_STRAPS],
          flavor: ['A "research partner" sends unmarked vials. The labels only say: increases blood flow.',
                   'Every injection leaves the patient flushed, panting... and very hard.'],
          eff: [bad(I.SHOTS, 'Injections make patients very aroused'), good(I.SHOTS, 'Injections no longer cost Patience')],
          tags: '<Edict Corruption: 2>' },
        { id: E.INF_UNIFORM, name: 'Short Uniform', icon: I.UNIFORM, sp: 1, gold: 400, next: [E.INF_NOPANTIES],
          flavor: ['The new nurse uniform is two sizes too small and the skirt barely covers anything.',
                   'Patients heal faster when they have something nice to look at. Probably.'],
          eff: [bad(I.UNIFORM, 'Patients get aroused 25% faster'), good(I.UNIFORM, 'Patience lost while waiting -15%')],
          tags: '<Edict Corruption: 1>' },
        { id: E.INF_OVERTIME, name: 'Long Shifts', icon: I.OVERTIME, sp: 1, gold: 500, next: [E.INF_INCENSE],
          flavor: ['The infirmary stays open late into the evening.',
                   'More time for every patient. More fatigue for the nurse.'],
          eff: [good(I.OVERTIME, 'Shifts last 30 minutes longer'), bad(I.OVERTIME, 'Fatigue from shifts +20%')] },
        { id: E.INF_NOPANTIES, name: 'No Underwear Policy', icon: I.NOPANTIES, sp: 1, gold: 500, req: [E.INF_UNIFORM], col: E.INF_UNIFORM, after: E.INF_SHOTS,
          flavor: ['"Elastic bands restrict blood flow." The new dress code forbids panties under the nurse uniform.',
                   'Every time she bends over a bed, the whole ward gets a free examination.'],
          eff: [good(I.NOPANTIES, 'Riding needs no Pull Panties Aside'), bad(I.NOPANTIES, 'Patients get aroused 15% faster')],
          tags: '<Edict Corruption: 2>' },
        { id: E.INF_INCENSE, name: 'Aphrodisiac Incense', icon: I.INCENSE, sp: 1, gold: 900, req: [E.INF_OVERTIME], col: E.INF_OVERTIME, after: E.INF_NOPANTIES,
          flavor: ['Burn "calming" incense in the ward. It smells sweet, heavy and a little too warm.',
                   'Nobody is calm. Everybody is sweating, panting and very, very hard. The nurse too.'],
          eff: [bad(I.INCENSE, 'Patients and Karryn get aroused every turn'), good(I.INCENSE, 'Relieved patients pay +50%')],
          tags: '<Edict Expense: 20>\n<Edict Corruption: 3>' },
        { id: E.INF_TRAINING, name: 'Nurse Training', icon: I.TRAINING, sp: 1, gold: 600, next: [E.INF_TRIAGE],
          flavor: ['Order a stack of real medical textbooks and study them at night.',
                   'Clean bandages, steady needle, proper doses. She is getting good at this.'],
          eff: [good(I.TRAINING, 'All treatments heal 20% more')] },
        { id: E.INF_TRIAGE, name: 'Triage Protocol', icon: I.TRIAGE, sp: 1, gold: 800, req: [E.INF_TRAINING], col: E.INF_TRAINING, after: E.INF_INCENSE,
          flavor: ['Tag every patient at the door: who bleeds, who waits, who is faking.',
                   'Less running around, less waiting, fewer complaints.'],
          eff: [good(I.TRIAGE, 'Treatments take 1 minute less'), good(I.TRIAGE, 'Patients arrive with +15 Patience')] },
        { id: E.INF_GUARDS, name: 'Guards on Duty', icon: I.GUARDS, sp: 1, gold: 500,
          flavor: ['Post two guards at the infirmary door.',
                   'Patients who start yelling get dragged back to their cells before the rest of the prison hears about it.'],
          eff: [good(I.GUARDS, 'Angry patients no longer cost Order or reputation')],
          tags: '<Edict Expense: 30>\n<Edict Guard Aggression: 1>' },
        { id: E.INF_SAMPLES, name: 'Sample Collection', icon: I.SAMPLES, sp: 1, gold: 700, req: [E.INF_RUMORS], col: E.INF_PAID,
          flavor: ['A laboratory in the capital pays well for "biological samples" from healthy inmates.',
                   'Every load the nurse collects goes into a labeled jar. The lab never asks how she collects them.'],
          eff: [good(I.SAMPLES, '+15 Gold for every ejaculation in a shift')],
          tags: '<Edict Corruption: 2>' },
        { id: E.INF_STRAPS, name: 'Restraint Straps', icon: I.STRAPS, sp: 1, gold: 600, req: [E.INF_SHOTS], col: E.INF_SEDATIVES, after: E.INF_SAMPLES,
          flavor: ['Leather straps on every bed. For the safety of the staff.',
                   'Patients can no longer storm out. They can only lie there, stare at the nurse and squirm.'],
          eff: [good(I.STRAPS, 'Patients never leave angry'), bad(I.STRAPS, 'Strapped patients at 0 Patience get aroused')],
          tags: '<Edict Corruption: 1>' }
    ];
    DEFS.forEach(function (d) { if (d.col) d.roots = ROOTS; });
    Array.prototype.push.apply(WET.EDICT_DEFS, DEFS);
    WET.EDICT_EXTRA_ROOTS.push(E.INF_DUTY);
    if (WET.Nami && WET.Nami.TASKS) WET.Nami.TASKS.infirmary = { lock: E.INF_DUTY, has: [E.INF_DUTY] };
    WET.EDICT_EXTRA_TREES.push({ id: WET.EDICT_TREE_INFIRMARY, name: 'Infirmary', roots: ROOTS,
                                 show: function (actor) { return actor.hasEdict(E.INF_DUTY); } });

    function lewd(t) { return '\\C[27]' + t; }
    function nice(t) { return '\\C[1]' + t; }
    var P = [
        { key: 'ANGEL', id: 5660, name: 'Angel in White', rec: 'healed', req: 10, color: 25, cat: [25],
          flavor: 'They call her "the Angel" in the cell blocks now. She pretends not to like it.',
          eff: [nice('Patients lose Patience 20% slower.')] },
        { key: 'BEDSIDE', id: 5661, name: 'Bedside Manner', rec: 'reassure', req: 15, color: 25, cat: [25],
          flavor: 'A soft voice and a hand on the shoulder. Even the orcs stop growling.',
          eff: [nice('Reassure restores 50% more Patience.')] },
        { key: 'MEDIC', id: 5662, name: 'Field Medic', rec: 'bandage', req: 20, color: 25, cat: [25],
          flavor: 'She can wrap a broken arm faster than she can swing her halberd.',
          eff: [nice('Bandages and injections heal 25% more.')] },
        { key: 'SPECIAL', id: 5663, name: 'Special Care', rec: 'relieved', req: 3, color: 25, cat: [25, 19],
          flavor: '"Relieving tension" is a perfectly valid medical treatment. She looked it up.',
          eff: [lewd('Relieving a patient heals him much more.')] },
        { key: 'HANDS', id: 5664, name: 'Healing Hands', rec: 'handjob', req: 8, color: 25, cat: [25, 19],
          flavor: 'Firm grip, steady rhythm, warm lotion. Her hands know exactly what the patient needs.',
          eff: [lewd('Handjobs in the infirmary are 30% more effective.')] },
        { key: 'ORAL', id: 5665, name: 'Oral Medicine', rec: 'blowjob', req: 5, color: 25, cat: [25, 23],
          flavor: 'Take it twice a day, with plenty of fluids. Doctor\'s orders.',
          eff: [lewd('Oral Treatment is 30% more effective.'), nice('Swallowing restores Energy.')] },
        { key: 'RIDER', id: 5666, name: 'Riding Therapy', rec: 'cowgirl', req: 4, color: 30, cat: [25, 24],
          flavor: 'Physical therapy for bedridden patients. Very physical.',
          eff: [lewd('Riding in the infirmary is 30% more effective.')] },
        { key: 'NURSE_SLUT', id: 5667, name: 'Naughty Nurse', rec: 'relieved', req: 20, after: ['SPECIAL'], color: 30, cat: [25, 19, 37],
          flavor: 'She hums while she undoes the top buttons. The patients line up before the doors open.',
          eff: [lewd('Karryn reacts one level lewder in the infirmary.'), lewd('More fake patients come.'), lewd('Shifts start with Karryn aroused.')] },
        { key: 'HEAD', id: 5668, name: 'Head Nurse', rec: 'shifts', req: 12, color: 25, cat: [25],
          flavor: 'The infirmary runs like clockwork. Even the doctor asks her for advice now.',
          eff: [nice('Gold from shifts +25%.'), nice('Fatigue from shifts -25%.')] },
        { key: 'GENTLE', id: 5669, name: 'Gentle Needle', rec: 'inject', req: 10, color: 25, cat: [25],
          flavor: 'Pinch, breathe, done. They barely feel it.',
          eff: [nice('Injections no longer cost Patience.')] },
        { key: 'MILKMAID', id: 5672, name: 'Milkmaid', rec: 'milked', req: 30, color: 30, cat: [25, 19],
          flavor: 'She has drained so many patients she can feel the exact throb that comes right before they blow.',
          eff: [lewd('Patients cum 25% more in the infirmary.'), lewd('+5 Gold for every ejaculation in a shift.')] },
        { key: 'GROUP', id: 5673, name: 'Group Session', rec: 'group', req: 1, color: 30, cat: [25, 19, 37],
          flavor: 'One nurse, a whole ward of patients, and not a single one left waiting in line.',
          eff: [lewd('Group Therapy needs less lust.'), nice('Patients lose Patience 10% slower.')] },
        { key: 'COMMUNAL', id: 5674, name: 'Ward Mattress', rec: 'group', req: 3, after: ['GROUP'], color: 30, cat: [25, 19, 37],
          flavor: 'The inmates have a nickname for her bed now. She has stopped pretending she does not know it.',
          eff: [lewd('Group Therapy pays double.'), lewd('Every patient arrives already aroused.')] },
        { key: 'CREAMPIE', id: 5675, name: 'Internal Medicine', rec: 'creampie', req: 12, color: 30, cat: [25, 24],
          flavor: 'The treatment works best when it is administered deep inside. All of it.',
          eff: [lewd('Riding in the infirmary is 25% more effective.'), lewd('Creampies heal the patient much more.')] }
    ];
    var EX = WET.InfExtras = { LIST: P, ID: {} };
    P.forEach(function (d) { EX.ID[d.key] = d.id; });

    function passiveNote(d) {
        return ['<REM NAME ALL>', d.name, '</REM NAME ALL>', '<REM DESC ALL>', d.flavor]
            .concat(d.eff)
            .concat(['</REM DESC ALL>', '<Passive Color: ' + d.color + '>', '<Passive Category: ' + d.cat.join(',') + '>'])
            .join('\n');
    }
    function injectPassives() {
        var template = $dataSkills[TEMPLATE_PASSIVE];
        if (!template) return;
        var last = P.reduce(function (m, d) { return Math.max(m, d.id); }, 0);
        for (var i = $dataSkills.length; i <= last; i++) {
            var blank = JSON.parse(JSON.stringify(template));
            blank.id = i; blank.name = ''; blank.note = ''; blank.description = ''; blank.stypeId = 0;
            $dataSkills[i] = blank;
        }
        P.forEach(function (d) {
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
        P.forEach(function (d) { if (!actor._passiveRequirement_base[d.id]) actor._passiveRequirement_base[d.id] = d.req; });
    }
    var _setupReqBase = Game_Actor.prototype.setupPassiveReqBaseArray;
    Game_Actor.prototype.setupPassiveReqBaseArray = function () {
        _setupReqBase.apply(this, arguments);
        setupReqs(this);
    };
    var _recalcSlut = Game_Actor.prototype.recalculateSlutLvl;
    Game_Actor.prototype.recalculateSlutLvl = function () {
        _recalcSlut.apply(this, arguments);
        var self = this;
        var extra = P.filter(function (d) { return self.hasPassive(d.id); }).length;
        if (extra) this.setSlutLvl(this.slutLvl + extra);
    };
    var _checkPassives = Game_Actor.prototype.checkForNewPassives;
    Game_Actor.prototype.checkForNewPassives = function () {
        _checkPassives.apply(this, arguments);
        if (this.actorId() !== ACTOR_KARRYN_ID || !this._wetInfRec) return;
        setupReqs(this);
        var r = INF.records(this), self = this;
        P.forEach(function (d) {
            if (self.hasPassive(d.id)) return;
            if (d.after && !d.after.every(function (k) { return self.hasPassive(EX.ID[k]); })) return;
            if (self.meetsPassiveReq(d.id, r[d.rec] || 0)) self.learnNewPassive(d.id);
        });
    };

    function karryn() { return $gameActors.actor(ACTOR_KARRYN_ID); }
    function has(id) { return WET.hasEdict ? WET.hasEdict(id) : false; }
    EX.has = function (key) {
        var a = $gameActors && karryn();
        if (key === 'SLUT') key = 'NURSE_SLUT';
        return !!(a && EX.ID[key] && a.hasPassive(EX.ID[key]));
    };
    EX.unlocked = function () { return has(E.INF_DUTY); };
    EX.extraBeds = function () { return has(E.INF_WARD) ? 2 : has(E.INF_BEDS) ? 1 : 0; };
    EX.extraMinutes = function () { return has(E.INF_OVERTIME) ? 30 : 0; };
    EX.paidTreatment = function () { return has(E.INF_PAID); };
    EX.aphrodisiacShot = function () { return has(E.INF_SHOTS); };
    EX.fakeMult = function () { return (has(E.INF_RUMORS) ? 1.6 : 1) * (EX.has('NURSE_SLUT') ? 1.4 : 1) * (has(E.INF_UNIFORM) ? 1.2 : 1); };
    EX.patientMult = function () { return (has(E.INF_UNIFORM) ? 1.25 : 1) * (has(E.INF_SEDATIVES) ? 0.85 : 1) * (has(E.INF_NOPANTIES) ? 1.15 : 1); };
    EX.karrynMult = function () { return 1; };
    EX.healMult = function () { return (EX.has('MEDIC') ? 1.25 : 1) * (has(E.INF_TRAINING) ? 1.2 : 1); };
    EX.reassureMult = function () { return EX.has('BEDSIDE') ? 1.5 : 1; };
    EX.handjobMult = function () { return EX.has('HANDS') ? 1.3 : 1; };
    EX.blowjobMult = function () { return EX.has('ORAL') ? 1.3 : 1; };
    EX.rideMult = function () { return (EX.has('RIDER') ? 1.3 : 1) * (EX.has('CREAMPIE') ? 1.25 : 1); };
    EX.mlMult = function () { return EX.has('MILKMAID') ? 1.25 : 1; };
    EX.reliefHealMult = function () { return EX.has('SPECIAL') ? 2.5 : 1; };
    EX.patienceMult = function () {
        var m = 1;
        if (has(E.INF_SEDATIVES)) m *= 0.65;
        if (has(E.INF_UNIFORM)) m *= 0.85;
        if (EX.has('ANGEL')) m *= 0.8;
        if (EX.has('GROUP')) m *= 0.9;
        return m;
    };
    EX.goldMult = function () { return (has(E.INF_PAID) ? 2.25 : 1) * (EX.has('HEAD') ? 1.25 : 1); };
    EX.fatigueMult = function () { return (has(E.INF_OVERTIME) ? 1.2 : 1) * (EX.has('HEAD') ? 0.75 : 1); };
    EX.staminaMult = function () { return 1; };
    EX.noPanties = function () { return has(E.INF_NOPANTIES); };
    EX.straps = function () { return has(E.INF_STRAPS); };
    EX.guards = function () { return has(E.INF_GUARDS); };
    EX.incense = function () { return has(E.INF_INCENSE); };
    EX.triage = function () { return has(E.INF_TRIAGE); };
    EX.sampleGold = function () { return (has(E.INF_SAMPLES) ? 15 : 0) + (EX.has('MILKMAID') ? 5 : 0); };
    EX.relievedGoldMult = function () { return has(E.INF_INCENSE) ? 1.5 : 1; };
    var _gentle = EX.has;
    EX.has = function (key) {
        if (key === 'GENTLE' && has(E.INF_SHOTS)) return true;
        return _gentle(key);
    };

    var _patientCount = INF.patientCount;
    INF.patientCount = function () {
        var n = _patientCount.apply(this, arguments);
        if (has(E.INF_RUMORS)) n += 1;
        return Math.min(INF.MAX_PATIENTS, n);
    };

    EX.onShiftStart = function (a) {
        if (EX.has('NURSE_SLUT')) {
            if (a.pleasure < a.arousalPoint()) a.setPleasureToArousalPoint();
            a.gainCockDesire(10); a.gainMouthDesire(10);
        }
        if (EX.has('COMMUNAL') && INF.data) INF.data.all.forEach(function (e) {
            e.gainPleasure(Math.round(e.orgasmPoint() * 0.25));
            INF.updateErect(e);
        });
    };
    EX.onCum = function (a, e, where) {
        if (where === 'mouth' && EX.has('ORAL')) a.gainMp(Math.round(a.mmp * 0.1));
        if ((where === 'pussy' || where === 'anal') && EX.has('CREAMPIE') && e && e._wetPatient) INF.heal(e, 15);
    };
    EX.onShiftEnd = function () { };
})();
