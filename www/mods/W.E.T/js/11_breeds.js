// by DragnaStudios
(function () {
    var Stable = WET.Stable;
    var CFG = WET.CFG;

    var BREEDS = WET.BREEDS = {
        dogman: [
            { name: 'Labrador',        weight: 10, size: 0,  volume: 1.0, temper: -1, price: 1.0, train: 0, look: 3 },
            { name: 'German Shepherd', weight: 10, size: 0,  volume: 1.0, temper: 0,  price: 1.1, train: 1, look: 6 },
            { name: 'Husky',           weight: 10, size: 0,  volume: 1.0, temper: 1,  price: 1.0, train: 0, look: 4 },
            { name: 'Rottweiler',      weight: 8,  size: 1,  volume: 1.1, temper: 1,  price: 1.2, train: 0, look: 1 },
            { name: 'Doberman',        weight: 8,  size: 0,  volume: 1.1, temper: 1,  price: 1.1, train: 1, look: 2 },
            { name: 'Great Dane',      weight: 4,  size: 2,  volume: 1.2, temper: -1, price: 1.4, train: 0, look: 7 },
            { name: 'Mastiff',         weight: 6,  size: 1,  volume: 1.3, temper: -1, price: 1.3, train: 0, look: 5 },
            { name: 'Pit Bull',        weight: 10, size: 0,  volume: 1.0, temper: 1,  price: 0.9, train: 0, look: 0 },
            { name: 'Saint Bernard',   weight: 4,  size: 1,  volume: 1.4, temper: -1, price: 1.3, train: 0, look: 5 },
            { name: 'Border Collie',   weight: 8,  size: -1, volume: 0.9, temper: 0,  price: 0.8, train: 1, look: 1 },
            { name: 'Special', file: 'special', weight: 2, size: 1, volume: 1.2, temper: 0, price: 1.6, train: 1, look: 4 }
        ],
        pigman: [
            { name: 'Yorkshire',       weight: 10, size: 0,  volume: 1.0, temper: 0,  price: 1.0, train: 0, look: 0 },
            { name: 'Berkshire',       weight: 8,  size: 0,  volume: 1.1, temper: -1, price: 1.1, train: 0, look: 1 },
            { name: 'Duroc',           weight: 8,  size: 1,  volume: 1.2, temper: 0,  price: 1.2, train: 0, look: 2 },
            { name: 'Hampshire',       weight: 10, size: 0,  volume: 1.0, temper: 0,  price: 0.9, train: 0, look: 3 },
            { name: 'Large Black',     weight: 6,  size: 1,  volume: 1.1, temper: -1, price: 1.1, train: 0, look: 4 },
            { name: 'Tamworth',        weight: 8,  size: 0,  volume: 1.0, temper: 1,  price: 0.9, train: 0, look: 5 },
            { name: 'Old Spot',        weight: 8,  size: 0,  volume: 1.2, temper: -1, price: 1.1, train: 0, look: 6 },
            { name: 'Mangalica',       weight: 4,  size: -1, volume: 0.9, temper: 1,  price: 1.3, train: 1, look: 7 },
            { name: 'Pietrain',        weight: 6,  size: 1,  volume: 1.0, temper: 1,  price: 1.2, train: 0, look: 2 },
            { name: 'Meishan',         weight: 4,  size: -1, volume: 1.5, temper: -1, price: 1.3, train: 0, look: 4 },
            { name: 'Special', file: 'special', weight: 2, size: 1, volume: 1.2, temper: 0, price: 1.6, train: 1, look: 0 }
        ],
        horseman: [
            { name: 'Arabian',         weight: 8,  size: 0,  volume: 1.0, temper: 1,  price: 1.3, train: 1, look: 0 },
            { name: 'Thoroughbred',    weight: 8,  size: 0,  volume: 1.0, temper: 1,  price: 1.4, train: 1, look: 1 },
            { name: 'Clydesdale',      weight: 4,  size: 2,  volume: 1.2, temper: -1, price: 1.4, train: 0, look: 2 },
            { name: 'Shire',           weight: 4,  size: 2,  volume: 1.3, temper: -1, price: 1.5, train: 0, look: 3 },
            { name: 'Friesian',        weight: 6,  size: 1,  volume: 1.1, temper: 0,  price: 1.3, train: 0, look: 4 },
            { name: 'Mustang',         weight: 10, size: 0,  volume: 1.0, temper: 1,  price: 0.8, train: 0, look: 5 },
            { name: 'Appaloosa',       weight: 10, size: 0,  volume: 1.0, temper: 0,  price: 1.0, train: 0, look: 6 },
            { name: 'Quarter Horse',   weight: 10, size: 0,  volume: 1.0, temper: 0,  price: 0.9, train: 1, look: 7 },
            { name: 'Percheron',       weight: 6,  size: 1,  volume: 1.2, temper: -1, price: 1.2, train: 0, look: 2 },
            { name: 'Andalusian',      weight: 6,  size: 1,  volume: 1.1, temper: 0,  price: 1.3, train: 0, look: 4 },
            { name: 'Special', file: 'special', weight: 2, size: 1, volume: 1.2, temper: 0, price: 1.6, train: 1, look: 5 }
        ]
    };

    Stable.rollBreed = function (species) {
        var list = BREEDS[species];
        var total = list.reduce(function (a, b) { return a + b.weight; }, 0);
        var r = Math.random() * total;
        for (var i = 0; i < list.length; i++) { if ((r -= list[i].weight) < 0) return i; }
        return list.length - 1;
    };

    Stable.breedOf = function (token) {
        var list = token && BREEDS[token.species];
        return list ? list[token.breed || 0] : null;
    };

    WET.breedArt = function (species, breedIndex) {
        var b = BREEDS[species][breedIndex || 0];
        return species + '_' + (b.file || b.name.toLowerCase().replace(/ /g, '_'));
    };

    WET.speciesLabel = function (token) {
        var breed = Stable.breedOf(token);
        return WET.SPECIES_NAME[token.species] + (breed ? ' (' + breed.name + ')' : '');
    };

    function rollBiased(species, bias) {
        var size = Stable.rollSize(species);
        for (var i = 0; i < Math.abs(bias); i++) {
            var other = Stable.rollSize(species);
            size = bias > 0 ? Math.max(size, other) : Math.min(size, other);
        }
        return size;
    }

    var _newToken = Stable.newToken;
    Stable.newToken = function (species) {
        var t = _newToken.apply(this, arguments);
        t.breed = Stable.rollBreed(species);
        var b = BREEDS[species][t.breed];
        if (b.size) {
            t.cock = rollBiased(species, b.size);
            t.balls = rollBiased(species, b.size);
        }
        t.volume = Math.round(Stable.rollVolume(species, t.balls) * b.volume);
        t.craft = Math.min(CFG.TRAINING_MAX, t.craft + b.train);
        t.look = b.look;
        return t;
    };

    Stable.breedPrice = function (species, breedIndex) {
        return Math.round(Stable.tokenPrice(species) * BREEDS[species][breedIndex].price);
    };
})();
