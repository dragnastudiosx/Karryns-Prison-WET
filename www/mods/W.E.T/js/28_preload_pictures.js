// by DragnaStudios
(function () {
    var PICTURES = ['Patrons_SRank', 'Patrons_GuildMasters_1', 'Patrons_GuildMasters_2', 'Patrons_GuildMasters_3',
        'Patrons_GuildMasters_4', 'Patrons_GuildMasters_5', 'Patrons_GuildMasters_6', 'Patrons_GuildMasters_7',
        'Patrons_GuildMasters_8', 'Patrons_GuildMasters_9'];

    var _start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _start.apply(this, arguments);
        PICTURES.forEach(function (name) { ImageManager.reservePicture(name); });
    };
})();
