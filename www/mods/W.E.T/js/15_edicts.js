// by DragnaStudios
(function () {
    var CFG = WET.CFG;
    var Stable = WET.Stable;

    var E = WET.EDICT = {
        STALLS_1: 5100, STALLS_2: 5101, STALLS_3: 5102,
        FORAGE: 5103, SILO: 5104, HANDS: 5105, BEDDING: 5106, GATES: 5107, GATE_KEYS: 5108, SEDATIVE: 5109,
        QUOTA: 5110, QUOTA_2: 5111, BREEDING: 5112, MARKET: 5113,
        APHRODISIAC: 5114, LATCHES: 5115, STUD: 5116, BREED_PROGRAM: 5117, OPEN_BARN: 5118, HANDS_ON: 5119,
        KENNEL: 5120, PIG_FARM: 5121, HORSE_RANCH: 5122, RUTTING: 5123, DOCILE: 5124, STRICT: 5125,
        RATIONING: 5126, SHOWS: 5127, MUSK: 5128, OVERTIME: 5129, CONTRACT: 5130,
        TRADERS: 5131, PATROLS: 5132, EXOTIC: 5133, HAGGLING: 5134, AUCTION: 5135,
        TRAINER: 5136, OBEDIENCE: 5137, RIBBONS: 5138, RESTOCK: 5139,
        FEEDING: 5140, STABLEMEN: 5141, HORMONE: 5142,
        FUTA: 5143, FUTA_TAKEOVER: 5144, FUTA_OFF: 5145,
        FUTA_CELLS: 5146, FUTA_HUNG: 5147, FUTA_CHASTITY: 5148, FUTA_GIRLS_NIGHT: 5149, FUTA_SHOWCASE: 5150,
        FUTA_PHEROMONE: 5151,
        ESTRUS_MIST: 5152, WARDEN_SCENT: 5153
    };
    var PER_CREATURE_EXPENSE = { feeding: 15, stablemen: 20 };
    WET.PER_CREATURE_EXPENSE = PER_CREATURE_EXPENSE;
    WET.EDICT_TREE_ID = 500;
    WET.EDICT_TREE_BARN = 501;
    WET.EDICT_TREE_LIVESTOCK = 502;
    WET.EDICT_TREE_FUTA = 503;
    var TEMPLATE_SKILL = 506;
    var TEMPLATE_TREE = 20;

    var EXTRA_ICON = 79;
    var EXTRA_ROOTS = [E.STALLS_1, E.FUTA];
    var LIVESTOCK_ROOTS = [E.TRADERS, E.HAGGLING, E.TRAINER, E.PATROLS, E.RIBBONS, E.RESTOCK];
    var FUTA_ROOTS = [E.FUTA_CELLS, E.FUTA_HUNG, E.FUTA_CHASTITY, E.FUTA_GIRLS_NIGHT];
    var BARN_ROOTS = [E.STALLS_2, E.FORAGE, E.HANDS, E.GATES, E.QUOTA, E.BREEDING,
                      E.SEDATIVE, E.MARKET, E.APHRODISIAC, E.STUD, E.HANDS_ON, E.STRICT,
                      E.LATCHES, E.OPEN_BARN, E.RUTTING, E.KENNEL, E.PIG_FARM, E.HORSE_RANCH];

    function good(icon, text) { return '\\C[11]\\I[' + icon + ']' + text; }
    function bad(icon, text) { return '\\C[10]\\I[' + icon + ']' + text; }
    function lv4(text) { return bad(491, 'Lv4 ' + text) + '⬆'; }

    var DEFS = [
        { id: E.STALLS_1, name: 'Open the Barn', icon: 159, sp: 1, gold: 500,
          flavor: ["Nami's proposal: the old barn next to the Chicken Pasture has been gathering dust for years.",
                   "She already has the plans for its first five stalls. Someone has to look after them, though, and she knows who."],
          eff: [good(159, 'Barn opens'), good(159, 'Stalls 1-5')], tags: '<Edict Expense: 25>' },
        { id: E.STALLS_2, name: 'Barn Stalls II', icon: 159, sp: 1, gold: 1500, req: [E.STALLS_1], next: [E.STALLS_3],
          flavor: ['The barn is filling up exactly as fast as Nami said it would.',
                   'Her next proposal: fix up the middle row of stalls and make room for five more creatures.'],
          eff: [good(159, 'Stalls 6-10')], tags: '<Edict Expense: 50>' },
        { id: E.STALLS_3, name: 'Barn Stalls III', icon: 159, sp: 2, gold: 3000, req: [E.STALLS_2],
          flavor: ['Nami wants the back of the barn rebuilt from the ground up.',
                   'Every last stall will be ready for use. She is sure Karryn can keep up with all of them.'],
          eff: [good(159, 'Stalls 11-15')], tags: '<Edict Expense: 75>' },
        { id: E.FORAGE, name: 'Forage Contract', icon: 188, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.SILO],
          flavor: ['Sign a contract with a feed supplier from town.',
                   'Fresh sacks will be dropped off at the barn every morning.'],
          eff: [good(188, 'Feed +2 per day')], tags: '<Edict Expense: 40>' },
        { id: E.SILO, name: 'Expanded Silo', icon: 188, sp: 1, gold: 400, req: [E.FORAGE],
          flavor: ['Add a second bin to the silo.',
                   'More feed can be stored, so the creatures go hungry less often.'],
          eff: [good(188, 'Silo Capacity +4')] },
        { id: E.HANDS, name: 'Stable Hands', icon: 154, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.BEDDING],
          flavor: ['Assign a guard to help out in the barn every morning.',
                   "The guards aren't happy about mucking out stalls, but the work gets done."],
          eff: [good(154, 'Guard tends 2 stalls per day')], tags: '<Edict Expense: 40>\n<Edict Guard Aggression: 1>' },
        { id: E.BEDDING, name: 'Straw Bedding', icon: 154, sp: 1, gold: 250, req: [E.HANDS], next: [E.FEEDING],
          flavor: ['Lay down thick straw in every stall and change it regularly.',
                   'The stalls stay clean for much longer.'],
          eff: [good(154, 'Filth rises every 2 days')], tags: '<Edict Expense: 30>' },
        { id: E.FEEDING, name: 'Feeding Schedule', icon: 188, sp: 1, gold: 500, req: [E.BEDDING], next: [E.STABLEMEN], col: E.HANDS,
          flavor: ['The guards feed every creature in the barn each morning.',
                   'If the silo runs short, they buy more sacks. The bill grows with every mouth.'],
          eff: [good(188, 'Every creature fed daily'), bad(188, 'Expense +' + PER_CREATURE_EXPENSE.feeding + ' per creature')] },
        { id: E.STABLEMEN, name: 'Full-Time Stablemen', icon: 154, sp: 2, gold: 1000, req: [E.FEEDING], col: E.HANDS,
          flavor: ['Hire stablemen to muck out every stall each morning as well.',
                   "The barn runs itself, but the creatures don't bond with paid hands."],
          eff: [good(154, 'Every stall cleaned daily'), bad(154, 'Expense +' + PER_CREATURE_EXPENSE.stablemen + ' per creature')],
          tags: '<Edict Guard Aggression: 1>' },
        { id: E.GATES, name: 'Reinforced Gates', icon: 153, sp: 1, gold: 400, req: [E.STALLS_1], next: [E.GATE_KEYS],
          flavor: ['Replace the rotten stall gates with heavy iron-banded ones.',
                   'Even a creature in full heat will have trouble breaking through.'],
          eff: [good(153, 'Breakout Chance') + '⬇⬇'], tags: '<Edict Expense: 25>\n<Edict Order Per Day: 1>\n<Edict Remove: ' + E.LATCHES + '>' },
        { id: E.GATE_KEYS, name: "Warden's Gate Keys", icon: 153, sp: 1, gold: 200, req: [E.GATES],
          flavor: ['Have a set of keys made for every stall gate.',
                   'Karryn can open and close any stall herself, whenever she likes.'],
          eff: [good(153, 'Open and close stall gates')] },
        { id: E.SEDATIVE, name: 'Sedative Feed', icon: 188, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.DOCILE],
          flavor: ['Mix a mild sedative into the feed.',
                   "It's not exactly humane, but it keeps the creatures nice and calm."],
          eff: [good(188, 'Fed creatures: Heat Gain') + '⬇'], tags: '<Edict Expense: 30>\n<Edict Corruption: 1>' },
        { id: E.QUOTA, name: 'Stable Quota', icon: 249, sp: 1, gold: 400, req: [E.STALLS_1], next: [E.QUOTA_2],
          flavor: ['Officially register some of the creatures as the Chief Warden\'s own.',
                   'Nobody will question why she spends so much time with them.'],
          eff: [good(249, 'Adopted Creatures +2')], tags: '<Edict Corruption: 1>' },
        { id: E.QUOTA_2, name: 'Expanded Quota', icon: 249, sp: 1, gold: 800, req: [E.QUOTA],
          flavor: ['One more creature can be registered under the Chief Warden\'s name.',
                   'At this point the paperwork is just a formality.'],
          eff: [good(249, 'Adopted Creatures +1')], tags: '<Edict Corruption: 2>' },
        { id: E.BREEDING, name: 'Selective Breeding', icon: 249, sp: 1, gold: 500, req: [E.STALLS_1], next: [E.BREED_PROGRAM],
          flavor: ['Only buy creatures from the best breeders.',
                   'They cost the same, but the stock that arrives is noticeably bigger.'],
          eff: [good(249, 'Creature Size') + '⬆'] },
        { id: E.MARKET, name: 'Livestock Market', icon: 249, sp: 1, gold: 500, req: [E.QUOTA], next: [E.CONTRACT],
          flavor: ['Set up a deal with a livestock buyer from the capital.',
                   'Creatures sold from the barn fetch a much better price.'],
          eff: [good(249, 'Sell Price +25%')], tags: '<Edict Income: 50>\n<Edict Corruption: 1>' },
        { id: E.APHRODISIAC, name: 'Aphrodisiac Fodder', icon: 188, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.MUSK],
          flavor: ['Spike the fodder with a strong aphrodisiac.',
                   'The creatures will be in heat constantly, and they will produce a lot more.'],
          eff: [bad(188, 'Heat Gain') + '⬆', good(188, 'Cum Volume +25%'), lv4('Werewolves')], tags: '<Edict Expense: 30>\n<Edict Corruption: 3>' },
        { id: E.LATCHES, name: 'Cheap Latches', icon: 153, sp: 1, gold: 100, req: [E.STALLS_1],
          flavor: ['Who needs proper locks? A simple latch will do just fine.',
                   'It saves money, but even restless creatures might get out now.'],
          eff: [bad(153, 'Breakout Chance') + '⬆⬆', lv4('Orcs')],
          tags: '<Edict Expense: -20>\n<Edict Corruption: 2>\n<Edict Order Per Day: -1>\n<Edict Remove: ' + E.GATES + '>' },
        { id: E.STUD, name: 'Stud Service', icon: 249, sp: 1, gold: 400, req: [E.STALLS_1], next: [E.SHOWS],
          flavor: ['Rent out the creatures as studs to farms in the area.',
                   'It brings in good money, but they always come back filthy.'],
          eff: [bad(154, 'Filth Gain') + '⬆'], tags: '<Edict Income: 100>\n<Edict Corruption: 3>\n<Edict Order Per Day: -1>' },
        { id: E.BREED_PROGRAM, name: 'Breeding Program', icon: 249, sp: 2, gold: 800, req: [E.BREEDING],
          flavor: ['Start a breeding program focused purely on size.',
                   'Every new creature that arrives is bigger than the last.'],
          eff: [good(249, 'Large and Huge Creatures') + '⬆⬆'], tags: '<Edict Corruption: 4>' },
        { id: E.OPEN_BARN, name: 'Open Barn Hours', icon: 159, sp: 1, gold: 300, req: [E.STALLS_1],
          flavor: ['Let the inmates visit the barn during free time, for a fee.',
                   'They mostly come to watch the Chief Warden at work.'],
          eff: [lv4('Orcs, Lizardmen')], tags: '<Edict Income: 75>\n<Edict Corruption: 3>\n<Edict Guard Aggression: 1>\n<Edict Order Per Day: -1>' },
        { id: E.HANDS_ON, name: 'Hands-On Warden', icon: 159, sp: 1, gold: 200, req: [E.STALLS_1], next: [E.OVERTIME],
          flavor: ['The Chief Warden will take care of the creatures personally.',
                   "No guards, no stable hands. Just Karryn and the animals."],
          eff: [good(249, 'Calm Bond +1')], tags: '<Edict Corruption: 4>' },
        { id: E.KENNEL, name: 'Kennel Specialization', icon: 249, sp: 1, gold: 600, req: [E.STALLS_1],
          flavor: ['Turn the barn into a proper kennel and buy dogs in bulk.',
                   'They arrive trained and well bred. Other suppliers will charge more, though.'],
          eff: [good(249, 'Dogs: Price -30%'), good(249, 'Training +1'), good(249, 'Size') + '⬆', bad(249, 'Others: Price +25%')],
          tags: '<Edict Corruption: 1>\n<Edict Remove: ' + E.PIG_FARM + ',' + E.HORSE_RANCH + '>' },
        { id: E.PIG_FARM, name: 'Pig Farm Specialization', icon: 249, sp: 1, gold: 600, req: [E.STALLS_1],
          flavor: ['Focus the barn on raising pigs.',
                   'They eat less often and produce a lot more, but the rest of the barn gets filthy fast.'],
          eff: [good(249, 'Pigs: Volume +50%'), good(188, 'Hunger every 2 days'), bad(154, 'Others: Filth') + '⬆'],
          tags: '<Edict Corruption: 1>\n<Edict Remove: ' + E.KENNEL + ',' + E.HORSE_RANCH + '>' },
        { id: E.HORSE_RANCH, name: 'Horse Ranch Specialization', icon: 249, sp: 1, gold: 600, req: [E.STALLS_1],
          flavor: ['Rebuild the barn as a ranch for horses.',
                   'They eat a single sack and grow huge. The smaller creatures feel neglected and try to get out.'],
          eff: [good(188, 'Horses: 1 sack'), good(249, 'Size') + '⬆', bad(153, 'Others: Breakout') + '⬆'],
          tags: '<Edict Corruption: 1>\n<Edict Remove: ' + E.KENNEL + ',' + E.PIG_FARM + '>' },
        { id: E.RUTTING, name: 'Rutting Season', icon: 188, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.ESTRUS_MIST],
          flavor: ['Let the creatures follow their natural cycles instead of suppressing them.',
                   'They bond with whoever relieves them, but they are restless all the time.'],
          eff: [good(249, 'Calm Bond +1'), bad(188, 'Heat Gain') + '⬆', bad(153, 'Breakout Chance') + '⬆'],
          tags: '<Edict Corruption: 2>\n<Edict Remove: ' + E.DOCILE + '>' },
        { id: E.DOCILE, name: 'Docile Stock', icon: 188, sp: 1, gold: 400, req: [E.SEDATIVE],
          flavor: ['Keep every creature on a steady dose of sedatives.',
                   'None of them will ever reach full heat again, but they barely notice Karryn.'],
          eff: [good(188, 'Heat max 2'), good(153, 'No Breakouts'), bad(249, 'Calm Bond -1')],
          tags: '<Edict Expense: 40>\n<Edict Remove: ' + [E.RUTTING, E.HORMONE, E.ESTRUS_MIST, E.WARDEN_SCENT].join(',') + '>' },
        { id: E.STRICT, name: 'Strict Schedule', icon: 154, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.RATIONING],
          flavor: ['Post a strict daily schedule for the barn.',
                   'Every stall tended on time pleases the inmates. Every one forgotten riles up the whole barn.'],
          eff: [good(154, 'Order +1 per stall Done'), bad(188, 'Untended stall: everyone\'s Heat') + '⬆'] },
        { id: E.RATIONING, name: 'Feed Rationing', icon: 188, sp: 1, gold: 200, req: [E.STRICT],
          flavor: ['Cut every portion down to the bare minimum.',
                   'The silo lasts much longer, but the creatures are always hungry and resentful.'],
          eff: [good(188, 'Feed per creature -1'), bad(188, 'Hunger Gain') + '⬆⬆', bad(249, 'Calm Bond -1')] },
        { id: E.SHOWS, name: 'Public Breeding Shows', icon: 249, sp: 1, gold: 500, req: [E.STUD],
          flavor: ['Sell tickets to watch the studs at work.',
                   'The inmates pay well for the show, and the guards never miss one either.'],
          eff: [lv4('Enemies')], tags: '<Edict Income: 150>\n<Edict Corruption: 5>\n<Edict Guard Aggression: 2>\n<Edict Order Per Day: -2>' },
        { id: E.MUSK, name: 'Musk Exposure', icon: 188, sp: 1, gold: 200, req: [E.APHRODISIAC], next: [E.HORMONE],
          flavor: ['Stop airing out the barn. The thick musk lingers everywhere.',
                   'The creatures are more relaxed around Karryn, and Karryn is a lot less relaxed around them.'],
          eff: [good(249, 'Calm Bond +1'), good(154, 'Calm Fatigue') + '⬇', '\\C[10]\\I[271]Desire from chores⬆', lv4('Lizardmen')],
          tags: '<Edict Corruption: 3>' },
        { id: E.HORMONE, name: 'Hormone Injections', icon: 188, sp: 1, gold: 400, req: [E.MUSK], col: E.APHRODISIAC, after: E.FEEDING,
          flavor: ['Inject every creature with breeding hormones once a week.',
                   'They stay in heat almost all the time. Some of it ends up in the Level 4 water supply.'],
          eff: [good(249, 'Calm Training +1'), bad(188, 'Heat Gain') + '⬆⬆', lv4('Werewolves, Yetis')],
          tags: '<Edict Corruption: 5>\n<Edict Remove: ' + E.DOCILE + '>' },
        { id: E.ESTRUS_MIST, name: 'Estrus Mist', icon: 188, sp: 1, gold: 500, req: [E.RUTTING], next: [E.WARDEN_SCENT], gap: 2,
          flavor: ['Nami rigs the rafters with misters full of breeding hormones.',
                   'Every morning a few more stalls wake up in a frenzy. She calls it efficiency.'],
          eff: [bad(188, 'Wake in Heat 3') + '⬆⬆', bad(153, 'Breakout Chance') + '⬆'],
          tags: '<Edict Expense: 40>\n<Edict Corruption: 3>\n<Edict Remove: ' + E.DOCILE + '>' },
        { id: E.WARDEN_SCENT, name: "Warden's Scent", icon: 188, sp: 2, gold: 1200, req: [E.ESTRUS_MIST], col: E.RUTTING, after: E.HORMONE,
          flavor: ["Nami hangs the Chief Warden's worn underwear in every stall and changes it daily.",
                   'The lewder Karryn gets, the stronger it smells, and the creatures go wild for it.'],
          eff: [bad(188, 'Wake in Heat 3') + '⬆⬆', bad(249, 'Slut Level effect x2')],
          tags: '<Edict Corruption: 4>\n<Edict Remove: ' + E.DOCILE + '>' },
        { id: E.OVERTIME, name: 'Barn Overtime', icon: 154, sp: 1, gold: 200, req: [E.HANDS_ON],
          flavor: ['Karryn handles the barn chores after her regular shift.',
                   "The work doesn't tire her during the day, but she starts every morning worn out."],
          eff: [good(154, 'Barn chores cost no Fatigue'), bad(154, 'Fatigue +10 every morning')] },
        { id: E.CONTRACT, name: 'Breeding Quota', icon: 249, sp: 1, gold: 400, req: [E.MARKET],
          flavor: ['Sign a supply contract with the capital.',
                   'It pays very well, as long as the barn always holds at least five creatures.'],
          eff: [bad(249, 'Fewer than 5 creatures: Order -3')], tags: '<Edict Income: 200>\n<Edict Corruption: 2>' },
        { id: E.TRADERS, name: "Trader's Network", icon: 249, sp: 1, gold: 500, req: [E.STALLS_1], next: [E.EXOTIC],
          flavor: ['Put the word out to every livestock trader in the region.',
                   'More of them stop by the barn each morning, and the best stock comes to Karryn first.'],
          eff: [good(249, 'Offers +2'), good(249, '5★ Creatures') + '⬆'], tags: '<Edict Expense: 50>' },
        { id: E.EXOTIC, name: 'Exotic Imports', icon: 249, sp: 1, gold: 600, req: [E.TRADERS],
          flavor: ['Pay the traders to bring breeds from distant lands.',
                   'Rare breeds show up all the time now, though they cost a bit more.'],
          eff: [good(249, 'Rare Breeds') + '⬆⬆', bad(249, 'Buy Price +20%')] },
        { id: E.HAGGLING, name: 'Haggling', icon: 249, sp: 1, gold: 300, req: [E.STALLS_1], next: [E.AUCTION],
          flavor: ['Karryn handles the negotiations with the traders personally.',
                   'Her methods are very persuasive. The traders always leave with a smile.'],
          eff: [good(249, 'Buy Price -15%')], tags: '<Edict Corruption: 1>' },
        { id: E.AUCTION, name: 'Auction Day', icon: 249, sp: 1, gold: 400, req: [E.HAGGLING],
          flavor: ['Hold a daily auction at the prison gates.',
                   'The first creature sold each day goes for a fortune, but the crowds stir up trouble.'],
          eff: [good(249, 'First sale of the day x1.3')], tags: '<Edict Order Per Day: -1>' },
        { id: E.PATROLS, name: 'Guard Hunting Patrols', icon: 154, sp: 1, gold: 400, req: [E.STALLS_1],
          flavor: ['Send guard patrols into the woods to round up wild creatures.',
                   'Every few days they drag one back to an empty stall. Free, if not the finest stock.'],
          eff: [good(249, 'Free creature every 3 days'), bad(249, 'Only 1-3★'), lv4('Werewolves')], tags: '<Edict Guard Aggression: 1>' },
        { id: E.TRAINER, name: 'Hired Trainer', icon: 154, sp: 1, gold: 500, req: [E.STALLS_1], next: [E.OBEDIENCE],
          flavor: ['Hire a professional animal trainer to visit the barn.',
                   'Well-kept creatures learn twice as fast under his eye.'],
          eff: [good(154, 'Training Gain') + '⬆⬆'], tags: '<Edict Expense: 60>' },
        { id: E.OBEDIENCE, name: 'Obedience School', icon: 153, sp: 1, gold: 500, req: [E.TRAINER],
          flavor: ['Put every creature through strict obedience drills.',
                   'Once properly trained, they stay in their stalls no matter what.'],
          eff: [good(153, 'Training 3+: No Breakouts')], tags: '<Edict Expense: 40>' },
        { id: E.RIBBONS, name: 'Prize Ribbons', icon: 249, sp: 1, gold: 300, req: [E.STALLS_1],
          flavor: ['Enter the finest creatures in the regional livestock fair.',
                   'Every prize-winning animal in the barn brings the prison some respect.'],
          eff: [good(249, 'Order +1 per 5★ creature')], tags: '<Edict Expense: 30>' },
        { id: E.RESTOCK, name: 'Restock Request', icon: 154, sp: 1, gold: 400, req: [E.STALLS_1],
          flavor: ["Don't like today's livestock? Ask for a whole new batch.",
                   'Each extra batch costs twice as much as the last one, until the next day.'],
          eff: [good(249, 'Re-roll the market'), bad(249, 'Re-roll cost x2 each time')], tags: '<Edict Corruption: 2>' },
        { id: E.FUTA, name: 'Futanari Inmates', icon: 249, sp: 0, gold: 0, next: [E.FUTA_TAKEOVER, E.FUTA_OFF],
          flavor: ["Nami's idea: she arranged a transfer of inmates from very far away, and they are not quite what they seem.",
                   'Women with something extra between their legs now roam every floor. Where she comes from, this is normal.'],
          eff: [good(249, 'Futanari inmates on every floor'), good(249, 'Free')], tags: '<Edict Remove: ' + E.FUTA_OFF + '>' },
        { id: E.FUTA_TAKEOVER, name: 'Futanari Takeover', icon: 249, sp: 0, gold: 0, req: [E.FUTA],
          col: E.FUTA, roots: EXTRA_ROOTS,
          flavor: ['Nami has more transfers waiting. Move every male human inmate out and fill their cells with futanari.',
                   'Thugs, rogues, nerds, the homeless... all of them replaced. Guards stay as they are.'],
          eff: [good(249, 'All human inmates are futanari'), good(249, 'Free')] },
        { id: E.FUTA_OFF, name: 'No Futanari', icon: 249, sp: 0, gold: 0, req: [E.FUTA],
          flavor: ['Have Nami send every futanari inmate back where she came from. She looks disappointed.',
                   'Only the usual inmates from now on. Enact Futanari Inmates again to bring them back.'],
          eff: [good(249, 'Futanari no longer appear'), good(249, 'Free')],
          tags: '<Edict Remove: ' + [E.FUTA, E.FUTA_TAKEOVER].join(',') + '>' },
        { id: E.FUTA_CELLS, name: 'Futa Cell Block', icon: 249, sp: 1, gold: 800, next: [E.FUTA_SHOWCASE],
          flavor: ['Nami suggests clearing out a whole cell block just for the futanari inmates.',
                   'She sends for more of them every week, and they keep each other in line.'],
          eff: [good(249, 'Futanari Inmates') + '⬆⬆'], tags: '<Edict Expense: 40>\n<Edict Order Per Day: 1>' },
        { id: E.FUTA_HUNG, name: 'Hung Transfers', icon: 249, sp: 1, gold: 600, next: [E.FUTA_PHEROMONE],
          flavor: ['Nami personally screens each transfer and only accepts futanari who are... well endowed.',
                   "Her paperwork calls it 'physical fitness'. Nobody believes that."],
          eff: [bad(249, 'Futanari: +1 Ejaculation'), bad(249, 'Futanari Cum Volume +25%')], tags: '<Edict Corruption: 2>' },
        { id: E.FUTA_CHASTITY, name: 'Chastity Cages', icon: 249, sp: 1, gold: 500,
          flavor: ['Lock every futanari inmate in a chastity cage during the day.',
                   'They come out calmer... and a lot less eager. The keys are not cheap.'],
          eff: [good(249, 'Futanari Anger') + '⬇', good(249, 'Futanari start less aroused')], tags: '<Edict Expense: 50>' },
        { id: E.FUTA_GIRLS_NIGHT, name: "Girls' Night", icon: 249, sp: 1, gold: 500,
          flavor: ['Let the futanari inmates have the bar, the gym and the club on certain nights.',
                   'Business has never been better. Karryn just has to serve them too.'],
          eff: [good(249, 'Futanari customers at jobs') + '⬆⬆'], tags: '<Edict Income: 75>\n<Edict Corruption: 1>' },
        { id: E.FUTA_SHOWCASE, name: 'Futa Showcase', icon: 249, sp: 1, gold: 400, req: [E.FUTA_CELLS],
          flavor: ['Sell tickets to watch the futanari inmates in the showers.',
                   "The guards love it. The Chief Warden can't stop thinking about it either."],
          eff: [bad(249, 'Cock Desire rises when futanari are present')],
          tags: '<Edict Income: 100>\n<Edict Corruption: 3>\n<Edict Guard Aggression: 1>' },
        { id: E.FUTA_PHEROMONE, name: 'Pheromone Wing', icon: 249, sp: 1, gold: 700, req: [E.FUTA_HUNG],
          flavor: ["Don't air out the futanari wing. Their scent fills every corridor.",
                   "Karryn gets used to their teasing... but not to their touch."],
          eff: [good(249, 'Futanari Talk & Sight') + '⬇', bad(249, 'Pleasure from futanari +15%')],
          tags: '<Edict Corruption: 2>\n<Edict Order Per Day: -1>' }
    ];

    var GENERIC_ICONS = /\\I\[(153|154|159|188|249)\]/g;
    if (WET.ICON) {
        Object.keys(E).forEach(function (key) {
            var def = DEFS.filter(function (d) { return d.id === E[key]; })[0];
            if (!def || WET.ICON[key] === undefined) return;
            def.icon = WET.ICON[key];
            def.eff = (def.eff || []).map(function (t) { return t.replace(GENERIC_ICONS, '\\I[' + def.icon + ']'); });
        });
    }

    WET.EDICT_DEFS = DEFS;
    WET.EDICT_EXTRA_ROOTS = EXTRA_ROOTS;
    WET.EDICT_EXTRA_TREES = [];
    WET.edictText = { good: good, bad: bad };

    function effectLine(d) {
        var parts = (d.eff || []).slice();
        var tag = function (name) {
            var m = (d.tags || '').match(new RegExp('<Edict ' + name + ':\\s*(-?\\d+)>', 'i'));
            return m ? Number(m[1]) : 0;
        };
        var exp = tag('Expense'), inc = tag('Income'), ord = tag('Order Per Day'), agg = tag('Guard Aggression'), cor = tag('Corruption');
        if (inc) parts.push('\\REM_DESC[effect_income_exact_' + (inc > 0 ? 'plus]+' : 'minus]') + inc);
        if (ord) parts.push('\\REM_DESC[effect_control_exact_' + (ord > 0 ? 'plus]+' : 'minus]') + ord);
        if (agg) parts.push('\\REM_DESC[effect_guard_aggr_' + (agg > 0 ? 'plus]' : 'minus]') + new Array(Math.abs(agg) + 1).join(agg > 0 ? '⬆' : '⬇'));
        if (exp) parts.push('\\REM_DESC[effect_expense_exact_' + (exp > 0 ? 'plus]+' : 'minus]') + exp);
        if (cor) parts.push('\\REM_DESC[effect_corruption_exact]+' + cor);
        return '\\}' + parts.join('　');
    }

    function descLines(d) {
        return d.flavor.map(function (line) { return '\\}' + line; }).concat([effectLine(d)]);
    }

    function skillNote(d) {
        var sts = [];
        if (d.next) sts.push('skill: ' + d.next.join(','));
        sts.push('cost sp: ' + d.sp);
        sts.push('cost gold: ' + d.gold);
        if (d.req) sts.push('req_skill: ' + d.req.join(','));
        if (d.gap) sts.push('position: 0, ' + d.gap);
        if (d.col) {
            var roots = d.roots || BARN_ROOTS;
            var from = 0;
            if (d.after) {
                var prev = DEFS.filter(function (o) { return o.id === d.after; })[0];
                from = roots.indexOf(prev.col) + 1;
            }
            sts.push('position: 0, ' + Math.max(0, roots.indexOf(d.col) - from));
        }
        return ['<REM NAME ALL>', d.name, '</REM NAME ALL>', '<REM DESC ALL>']
            .concat(descLines(d))
            .concat(['</REM DESC ALL>', '<Set Sts Data>'])
            .concat(sts)
            .concat(['</Set Sts Data>', d.tags || ''])
            .join('\n');
    }

    function blankLike(template, id) {
        var o = JSON.parse(JSON.stringify(template));
        o.id = id; o.name = ''; o.note = ''; o.description = ''; o.iconIndex = 0;
        if ('stypeId' in o) o.stypeId = 0;
        if ('wtypeId' in o) o.wtypeId = 0;
        o.meta = {};
        return o;
    }

    function injectSkills() {
        var template = $dataSkills[TEMPLATE_SKILL];
        var last = DEFS.reduce(function (m, d) { return Math.max(m, d.id); }, 0);
        for (var i = $dataSkills.length; i <= last; i++) $dataSkills[i] = blankLike(template, i);
        DEFS.forEach(function (d) {
            var s = blankLike(template, d.id);
            s.name = d.name;
            s.description = d.flavor.join(' ');
            s.iconIndex = d.icon;
            s.stypeId = template.stypeId;
            s.note = skillNote(d);
            DataManager.extractMetadata(s);
            $dataSkills[d.id] = s;
        });
    }

    function makeTree(template, id, name, icon, roots) {
        var w = blankLike(template, id);
        w.name = name;
        w.iconIndex = icon;
        w.wtypeId = template.wtypeId;
        w.note = ['<REM NAME ALL>', name, '</REM NAME ALL>',
                  '<Set Sts Data>', 'skill: ' + roots.join(','), '</Set Sts Data>'].join('\n');
        DataManager.extractMetadata(w);
        $dataWeapons[id] = w;
    }

    function injectTree() {
        var template = $dataWeapons[TEMPLATE_TREE];
        var lastTree = WET.EDICT_EXTRA_TREES.reduce(function (m, x) { return Math.max(m, x.id); }, WET.EDICT_TREE_FUTA);
        for (var i = $dataWeapons.length; i <= lastTree; i++) $dataWeapons[i] = blankLike(template, i);
        makeTree(template, WET.EDICT_TREE_ID, 'Extra Tasks', EXTRA_ICON, EXTRA_ROOTS);
        makeTree(template, WET.EDICT_TREE_BARN, 'Barn', 0, BARN_ROOTS);
        makeTree(template, WET.EDICT_TREE_LIVESTOCK, 'Livestock', 0, LIVESTOCK_ROOTS);
        makeTree(template, WET.EDICT_TREE_FUTA, 'Futanari', 0, FUTA_ROOTS);
        WET.EDICT_EXTRA_TREES.forEach(function (x) { makeTree(template, x.id, x.name, 0, x.roots); });
    }

    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.apply(this, arguments);
        if (WET.isData(object, '$dataSkills')) injectSkills();
        if (WET.isData(object, '$dataWeapons')) injectTree();
    };

    WET.showEdictTree = function () { return true; };
    var _getTreeTypes = Game_Actor.prototype.getTreeTypes;
    Game_Actor.prototype.getTreeTypes = function () {
        var types = _getTreeTypes.call(this);
        if (this.actorId() === ACTOR_KARRYN_ID && WET.showEdictTree()) {
            var extraIds = WET.EDICT_EXTRA_TREES.map(function (x) { return x.id; });
            types = types.filter(function (id) {
                return id !== WET.EDICT_TREE_ID && id !== WET.EDICT_TREE_BARN && id !== WET.EDICT_TREE_LIVESTOCK &&
                    id !== WET.EDICT_TREE_FUTA && extraIds.indexOf(id) < 0;
            });
            types.push(WET.EDICT_TREE_ID);
            if (this.hasEdict(E.STALLS_1)) types.push(WET.EDICT_TREE_BARN, WET.EDICT_TREE_LIVESTOCK);
            if (this.hasEdict(E.FUTA)) types.push(WET.EDICT_TREE_FUTA);
            var self = this;
            WET.EDICT_EXTRA_TREES.forEach(function (x) { if (x.show(self)) types.push(x.id); });
        }
        return types;
    };

    var _stsCreate = Scene_STS.prototype.create;
    Scene_STS.prototype.create = function () {
        var actor = $gameActors.actor(ACTOR_KARRYN_ID);
        if ($gameMap.mapId() !== MAP_ID_KARRYN_OFFICE && actor._storedEdictPoints > 0) {
            actor.transferEdictPointsFromStorage();
            this._wetEdictPointsOut = true;
        }
        _stsCreate.apply(this, arguments);
    };
    var _stsPopScene = Scene_STS.prototype.popScene;
    Scene_STS.prototype.popScene = function () {
        _stsPopScene.apply(this, arguments);
        if (this._wetEdictPointsOut) {
            $gameActors.actor(ACTOR_KARRYN_ID).transferEdictPointsToStorage();
            this._wetEdictPointsOut = false;
        }
    };

    var _stsLearnSkill = Scene_STS.prototype.stsLearnSkill;
    Scene_STS.prototype.stsLearnSkill = function () {
        _stsLearnSkill.apply(this, arguments);
        var tw = this._stsTreeTypeWindow;
        if (!tw) return;
        var current = tw.item(tw.index());
        var before = (tw._data || []).length;
        tw.refresh();
        if ((tw._data || []).length !== before) {
            var index = tw._data.indexOf(current);
            if (index >= 0) tw.select(index);
        }
    };

    var SUBTREES = [WET.EDICT_TREE_BARN, WET.EDICT_TREE_LIVESTOCK, WET.EDICT_TREE_FUTA];
    var _drawItemName = Window_TreeType.prototype.drawItemName;
    Window_TreeType.prototype.drawItemName = function (item, x, y, width) {
        WET.EDICT_EXTRA_TREES.forEach(function (x) { if (SUBTREES.indexOf(x.id) < 0) SUBTREES.push(x.id); });
        var shownSubtrees = (this._data || []).filter(function (t) {
            return t && SUBTREES.indexOf(typeof t === 'object' ? t.id : t) >= 0;
        });
        var last = shownSubtrees[shownSubtrees.length - 1];
        var lastId = last && (typeof last === 'object' ? last.id : last);
        if (item && SUBTREES.indexOf(item.id) >= 0 && item.id === lastId) {
            var shown = Object.create(Object.getPrototypeOf(item));
            Object.assign(shown, item, { id: EDICT_TREE_LEVEL_FOUR });
            item = shown;
        }
        return _drawItemName.call(this, item, x, y, width);
    };

    WET.MAP_EDICT_LOCK = {};
    WET.MAP_EDICT_LOCK[WET.MAP.BARN_INSIDE] = E.STALLS_1;
    WET.MAP_LOCK_LINES = {};
    WET.MAP_LOCK_LINES[WET.MAP.BARN_INSIDE] = ['The barn door is locked tight.', "I'd need an edict to use this place. Maybe someone on my staff knows more about it."];

    function lockedTarget(list) {
        for (var i = 0; list && i < list.length; i++) {
            var c = list[i];
            if (c.code === 201 && c.parameters[0] === 0) {
                var edict = WET.MAP_EDICT_LOCK[c.parameters[1]];
                if (edict && !WET.hasEdict(edict)) return c.parameters[1];
            }
        }
        return 0;
    }

    function karrynLines(lines) {
        var list = [
            { code: 117, indent: 0, parameters: [9] },
            { code: 356, indent: 0, parameters: ['Tachie showName \\C[5]\\N[1]'] },
            { code: 101, indent: 0, parameters: ['', 0, 0, 2] }
        ];
        lines.forEach(function (line) { list.push({ code: 401, indent: 0, parameters: [line] }); });
        list.push({ code: 117, indent: 0, parameters: [8] });
        list.push({ code: 0, indent: 0, parameters: [] });
        return list;
    }

    var _eventList = Game_Event.prototype.list;
    Game_Event.prototype.list = function () {
        var list = _eventList.call(this);
        var target = lockedTarget(list);
        return target ? karrynLines(WET.MAP_LOCK_LINES[target]) : list;
    };

    WET.hasEdict = function (id) { return !!$gameActors && Karryn.hasEdict(id); };

    Stable.unlockedStalls = function () {
        var d = $gameSystem && $gameSystem._wetStable;
        if (d && d.debugAllStalls) return CFG.STALLS;
        if (WET.hasEdict(E.STALLS_3)) return 15;
        if (WET.hasEdict(E.STALLS_2)) return 10;
        if (WET.hasEdict(E.STALLS_1)) return 5;
        return 0;
    };

    var _data = Stable.data;
    Stable.data = function () {
        var d = _data.apply(this, arguments);
        var open = Stable.unlockedStalls();
        for (var i = 1; i < d.stalls.length; i++) if (d.stalls[i]) d.stalls[i].open = i <= open;
        return d;
    };

    Stable.creatureCount = function () {
        var d = $gameSystem && $gameSystem._wetStable;
        if (!d) return 0;
        var open = Stable.unlockedStalls();
        return d.stalls.filter(function (s, i) { return s && i <= open && s.token && !s.token.loose; }).length;
    };
    Stable.careExpense = function (actor) {
        var per = 0;
        if (actor.hasEdict(E.FEEDING)) per += PER_CREATURE_EXPENSE.feeding;
        if (actor.hasEdict(E.STABLEMEN)) per += PER_CREATURE_EXPENSE.stablemen;
        return per ? per * Stable.creatureCount() : 0;
    };
    var _additionalExpense = Game_Actor.prototype.additionalExpense;
    Game_Actor.prototype.additionalExpense = function () {
        var value = _additionalExpense.apply(this, arguments);
        if (this.actorId() === ACTOR_KARRYN_ID) {
            try { value += Stable.careExpense(this); } catch (e) { console.error('[W.E.T] care expense', e); }
        }
        return value;
    };

    Stable.adoptQuota = function () {
        if (WET.hasEdict(E.QUOTA_2)) return 3;
        if (WET.hasEdict(E.QUOTA)) return 2;
        return 0;
    };

    var _calmTraining = Stable.calmTraining;
    Stable.calmTraining = function () {
        return _calmTraining.apply(this, arguments) + (WET.hasEdict(E.HORMONE) ? 1 : 0);
    };

    var _calmBond = Stable.calmBond;
    Stable.calmBond = function () {
        var n = _calmBond.apply(this, arguments);
        if (WET.hasEdict(E.HANDS_ON)) n += 1;
        if (WET.hasEdict(E.RUTTING)) n += 1;
        if (WET.hasEdict(E.MUSK)) n += 1;
        if (WET.hasEdict(E.DOCILE)) n -= 1;
        if (WET.hasEdict(E.RATIONING)) n -= 1;
        return Math.max(0, n);
    };

    var _siloCapacity = Stable.siloCapacity;
    Stable.siloCapacity = function () {
        return _siloCapacity.call(this) + (WET.hasEdict(E.SILO) ? 4 : 0);
    };

    var _feedCost = Stable.feedCost;
    Stable.feedCost = function (species) {
        var n = _feedCost.call(this, species);
        if (species === 'horseman' && WET.hasEdict(E.HORSE_RANCH)) n = 1;
        if (WET.hasEdict(E.RATIONING)) n -= 1;
        return Math.max(1, n);
    };

    var _choreFatigue = Stable.choreFatigue;
    Stable.choreFatigue = function (kind) {
        if (WET.hasEdict(E.OVERTIME) && kind === 'clean') return 0;
        var n = _choreFatigue.call(this, kind);
        if (WET.hasEdict(E.MUSK) && kind !== 'clean') n = Math.max(0, n - 2);
        return n;
    };

    var _tokenPrice = Stable.tokenPrice;
    Stable.tokenPrice = function (species) {
        var price = _tokenPrice.call(this, species);
        if (WET.hasEdict(E.KENNEL)) price *= species === 'dogman' ? 0.7 : 1.25;
        return Math.round(price);
    };

    var MUSK_DESIRE = 4;
    Stable.ACTIONS.forEach(function (action) {
        if (action.symbol === 'buyFeed') return;
        var run = action.run;
        action.run = function (s) {
            var result = run.apply(this, arguments);
            if (WET.hasEdict(E.MUSK)) $gameActors.actor(ACTOR_KARRYN_ID).gainRandomDesireWithCockWeight(MUSK_DESIRE, 2);
            return result;
        };
    });

    var _newToken = Stable.newToken;
    Stable.newToken = function (species) {
        var t = _newToken.apply(this, arguments);
        var better = WET.hasEdict(E.BREED_PROGRAM) ? 1 : WET.hasEdict(E.BREEDING) ? 0.5 : 0;
        if (better && Math.random() < better) {
            t.cock = Math.max(t.cock, Stable.rollSize(species));
            var balls = Math.max(t.balls, Stable.rollSize(species));
            if (balls !== t.balls) { t.balls = balls; t.volume = Stable.rollVolume(species, balls); }
        }
        if (WET.hasEdict(E.APHRODISIAC)) t.volume = Math.round(t.volume * 1.25);
        if (species === 'dogman' && WET.hasEdict(E.KENNEL)) {
            t.craft = Math.max(t.craft, 1);
            t.cock = Math.max(t.cock, Stable.rollSize(species));
        }
        if (species === 'pigman' && WET.hasEdict(E.PIG_FARM)) t.volume = Math.round(t.volume * 1.5);
        if (species === 'horseman' && WET.hasEdict(E.HORSE_RANCH)) {
            t.cock = Math.max(t.cock, Stable.rollSize(species));
            var balls = Math.max(t.balls, Stable.rollSize(species));
            if (balls !== t.balls) { t.balls = balls; t.volume = Stable.rollVolume(species, balls); }
        }
        return t;
    };
})();
