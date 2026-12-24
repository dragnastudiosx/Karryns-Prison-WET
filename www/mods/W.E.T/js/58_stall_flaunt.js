// by DragnaStudios
(function () {
    var Scene = WET.Scene_Stall;
    var F = WET.StallFlaunt = { SKILL: 1039, LINE: 65, FRAME_MS: 1000 / 15 };

    function localized(id) {
        var L = window.$remLines && $remLines[id];
        var pick = function (table, key) { return table && table[id] && table[id][key]; };
        var text = null;
        if (TextManager.isEnglish) text = L && L.en;
        else if (TextManager.isJapanese) text = L && L.jp;
        else if (TextManager.isTChinese) text = pick(window.$remLinesCH, 'tch');
        else if (TextManager.isSChinese) text = pick(window.$remLinesCH, 'sch');
        else if (TextManager.isRussian) text = pick(window.$remLinesRU, 'text');
        else if (TextManager.isKorean) text = pick(window.$remLinesKR, 'kr');
        else if (TextManager.isSpanish) text = pick(window.$remLinesSP, 'en');
        if (!text && L) text = L.en;
        if (!text) return null;
        return [].concat(text);
    }

    function clean(row) {
        return String(row).replace(/\\[A-Za-z]+(\[[^\]]*\]|<[^>]*>)?/g, '').replace(/\\[{}.|!><^$]/g, '').replace(/\s{2,}/g, ' ').trim();
    }

    F.line = function () {
        if (typeof Rem_Lines === 'undefined') return null;
        var arr = new Rem_Lines(F.LINE, false).getLineArray();
        if (!arr) return null;
        var id = arr[LINEARRAY_LINE_ID], rows = localized(id);
        BattleManager._lastRemLineId = id;
        if (!rows) return null;
        rows = rows.map(clean).filter(function (r) { return r && r !== '""'; });
        return rows.length ? { id: id, voiced: !!arr[LINEARRAY_IS_VOICED], rows: rows } : null;
    };

    F.playSkillSounds = function () {
        var skill = $dataSkills[F.SKILL], anim = skill && $dataAnimations[skill.animationId];
        if (!anim || !anim.timings) return;
        anim.timings.forEach(function (t) {
            if (!t.se || !t.se.name) return;
            setTimeout(function () { AudioManager.playSe(t.se); }, t.frame * 4 * 1000 / 60);
        });
    };

    var _showFlaunt = Scene.prototype.showFlaunt;
    Scene.prototype.showFlaunt = function () {
        _showFlaunt.apply(this, arguments);
        try {
            F.playSkillSounds();
            var line = F.line();
            if (!line) return;
            if (line.voiced && BattleManager.playKarrynVoice_RemLine) BattleManager.playKarrynVoice_RemLine(line.id);
            if (this.karrynSay) this.karrynSay(line.rows);
        } catch (e) { console.error('[W.E.T] stall flaunt', e); }
    };
})();
