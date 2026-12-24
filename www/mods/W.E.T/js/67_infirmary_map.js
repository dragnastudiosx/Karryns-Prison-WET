// by DragnaStudios
(function () {
    var INF = WET.Infirmary, E = WET.EDICT;

    INF.MAP = { hall: 18, room: 23 };
    delete WET.MAP_EDICT_LOCK[INF.MAP.room];

    var LINES = {
        ask: {
            '': ['The cabinet is stocked and the beds are made.', 'Should I start my shift in the infirmary?'],
            proud: ['Patching up the same inmates I beat into the ground...', 'Fine. Should I get this over with?'],
            nympho: ['Mmh... my patients are waiting for their nurse. ♥', 'Should I start my shift?']
        },
        done: {
            '': ["I've already covered today's shift.", 'The patients can wait until tomorrow.'],
            proud: ['One shift a day is more than they deserve.'],
            nympho: ['Already done for today... I wish I could do another round. ♥']
        },
        locked: {
            '': ["I'm not the nurse here. Not officially, anyway.", 'If I enacted Nursing Duty, I could cover the shifts myself.']
        },
        locked_nami: {
            '': ["I'm not the nurse here. Not officially, anyway.", 'Nami mentioned a proposal about the infirmary. I should ask her first.'],
            proud: ['Playing nurse is beneath me.', '...Still, Nami said she had a proposal about this place. I could hear her out.'],
            nympho: ['A whole room of beds and nobody to look after...', 'Nami had some idea about the infirmary. I should go and ask her. ♥']
        },
        empty: {
            '': ['Every bed is empty. There is nobody to treat.', 'If I want patients, I have to knock a few inmates out first.'],
            proud: ['Empty beds. Nobody has been foolish enough to challenge me today.', 'I suppose I should go and remind them.'],
            nympho: ['All the beds are empty... how boring.', 'I should go rough up a few inmates. Then they will need their nurse. ♥']
        },
        empty_random: {
            '': ['Nobody was admitted today.', 'Maybe the beds will fill up tomorrow.'],
            proud: ['Not a single patient. Good. They finally learned to stay healthy.'],
            nympho: ['Not one patient today... and I put the uniform on for nothing.']
        },
        ask_good: {
            '': ['The patients smile when I walk in now. Some of them even say thank you.', 'Should I start my shift?'],
            proud: ['They call me "the Angel" in the cell blocks. Ridiculous.', '...Still, somebody has to look after them. Should I start?'],
            nympho: ['My patients ask for me by name now... ♥', 'Should I start my shift?']
        },
        ask_lewd: {
            '': ['Half the ward is "sick" again. I know exactly what they came for.', 'Should I start my shift?'],
            proud: ['Fakers, all of them. Lining up for the nurse instead of the medicine.', 'Should I start anyway?'],
            nympho: ['A whole ward of naughty boys pretending to be sick... ♥', 'Should I start my shift?']
        },
        ask_bad: {
            '': ['The patients groan when they see me. My reputation in here is terrible.', 'Should I start my shift anyway?'],
            proud: ['They complain about my care. Ungrateful brutes.', 'Should I start?'],
            nympho: ["They don't trust their nurse yet... I'll just have to win them over. ♥", 'Should I start my shift?']
        },
        start: {
            '': ['Gloves on, clipboard ready. Next patient!'],
            proud: ["Let's see who I have to fix today."],
            nympho: ["Time for my rounds... let's see who needs special care. ♥"]
        }
    };
    INF.MAP_LINES = LINES;
    INF.CHOICES = ['Start the shift', 'Not now'];

    function pickLines(group) {
        var nat = INF.nature();
        return group[nat] || group[''];
    }
    function talk(list, lines, indent) {
        list.push({ code: 101, indent: indent, parameters: ['', 0, 0, 2] });
        lines.forEach(function (l) { list.push({ code: 401, indent: indent, parameters: [l] }); });
    }
    INF.shiftDoneToday = function () {
        var store = INF.store();
        return !!(store && store.lastDay === (Prison.date || 0) && store.shifts > 0);
    };
    INF.deskList = function () {
        var list = [
            { code: 117, indent: 0, parameters: [9] },
            { code: 356, indent: 0, parameters: ['Tachie showName \\C[5]\\N[1]'] }
        ];
        var ex = WET.InfExtras;
        if (ex && ex.unlocked && !ex.unlocked()) {
            var askNami = WET.Nami && WET.Nami.taskUnlocked && WET.Nami.TASKS && WET.Nami.TASKS.infirmary && !WET.Nami.taskUnlocked('infirmary');
            talk(list, pickLines(askNami ? LINES.locked_nami : LINES.locked), 0);
        }
        else if (INF.shiftDoneToday()) talk(list, pickLines(LINES.done), 0);
        else if (!(INF.hasPatients ? INF.hasPatients() : INF.store().wounded.length > 0)) {
            var rnd = WET.InfWard && WET.InfWard.randomMode && WET.InfWard.randomMode();
            talk(list, pickLines(rnd ? LINES.empty_random : LINES.empty), 0);
        } else {
            var tier = INF.deskTier ? INF.deskTier() : '';
            var ask = pickLines(LINES['ask_' + tier] || LINES.ask).slice();
            var count = WET.InfWard && WET.InfWard.occupied ? WET.InfWard.occupied().length : 0;
            if (count) ask.push('\\C[16]' + count + (count === 1 ? ' patient is' : ' patients are') + ' waiting in the beds.\\C[0]');
            talk(list, ask, 0);
            list.push({ code: 102, indent: 0, parameters: [INF.CHOICES.slice(), 1, 0, 2, 0] });
            list.push({ code: 402, indent: 0, parameters: [0, INF.CHOICES[0]] });
            talk(list, pickLines(LINES.start), 1);
            list.push({ code: 117, indent: 1, parameters: [8] });
            list.push({ code: 356, indent: 1, parameters: ['WET_Infirmary'] });
            list.push({ code: 0, indent: 1, parameters: [] });
            list.push({ code: 402, indent: 0, parameters: [1, INF.CHOICES[1]] });
            list.push({ code: 117, indent: 1, parameters: [8] });
            list.push({ code: 0, indent: 1, parameters: [] });
            list.push({ code: 404, indent: 0, parameters: [] });
            list.push({ code: 0, indent: 0, parameters: [] });
            return list;
        }
        list.push({ code: 117, indent: 0, parameters: [8] });
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    };

    var _getMapName = Game_Party.prototype.getMapName;
    Game_Party.prototype.getMapName = function (id) {
        if (id === INF.MAP.room) return DataManager.getMapLocationDisplayNameRem(id) || 'The Infirmary';
        return _getMapName.apply(this, arguments);
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'WET_InfirmaryDesk') this.setupChild(INF.deskList(), this._eventId);
    };
})();
