// DATI DI ESEMPIO: neutri e dichiarati tali (scheda S57). Nessun dato di una persona reale, nessuna marca, nessun pesce.
// I valori degli alimenti sono medie per prodotti generici, non verificate una per una: per questo sono dichiarati 'stima'.

const PROFILO_NEUTRO = { sesso: 'M', eta: 40, altezza: 175, peso: 80, attivita: parametro('attivita'), fabbisogno: null };

// inizio va riempito alla prima apertura, per esempio con giorno(): qui non si può sapere che giorno sarà
// traguardo: il peso a cui si vuole arrivare, null se non è stato scelto     esclusi: nessuno, li decide chi usa l'app
const PERCORSO_PARTENZA = { inizio: null, traguardo: null, deficit: parametro('deficitPartenza'), extraAllenamento: parametro('extraAllenamento'), sedute: 3, esclusi: [] };

// id, nome, reparto, porzione, unità, poi per 100 g: kcal, proteine, carboidrati, grassi, fibre, sale
const ALIMENTI_ESEMPIO = [
  ['uovo', 'Uovo intero', 'carne-uova', 120, { nome: 'uovo', grammi: 60 }, 128, 12.4, 0.7, 8.7, 0, 0.35],
  ['pollo', 'Petto di pollo cotto', 'carne-uova', 130, null, 165, 31, 0, 3.6, 0, 0.3],
  ['manzo', 'Manzo magro cotto', 'carne-uova', 130, null, 175, 30, 0, 6, 0, 0.3],
  ['tacchino', 'Petto di tacchino arrosto, affettato', 'carne-uova', 120, null, 107, 19, 1.5, 2.5, 0, 1.9],
  ['hamburger-magro', 'Hamburger magro di manzo', 'carne-uova', 150, null, 130, 21, 0.5, 5, 0, 0.8],
  ['olio', 'Olio extravergine', 'dispensa', 5, null, 899, 0, 0, 99.9, 0, 0],
  ['pasta-integrale', 'Pasta integrale, peso a secco', 'cereali-pane', 65, null, 324, 13, 66.2, 2.5, 11.5, 0.01],
  ['riso', 'Riso parboiled, peso a secco', 'cereali-pane', 60, null, 337, 7, 73, 2.8, 1.9, 0.01],
  ['patate', 'Patate al forno', 'frutta-verdura', 200, null, 78, 2, 17, 0.1, 1.6, 0.01],
  ['pomodori', 'Pomodori', 'frutta-verdura', 100, null, 19, 1, 3.5, 0.2, 1, 0.01],
  ['banana', 'Banana', 'frutta-verdura', 100, null, 65, 1.2, 15.5, 0.3, 1.8, 0],
  ['frutti-di-bosco', 'Frutti di bosco, anche surgelati', 'frutta-verdura', 150, null, 43, 1, 7, 0.4, 4.5, 0],
  ['ceci', 'Ceci lessati, sgocciolati', 'legumi', 140, null, 120, 7, 15, 2.5, 5.5, 0.5],
  ['lenticchie', 'Lenticchie lessate, sgocciolate', 'legumi', 140, null, 100, 7, 12, 0.5, 5, 0.5]
].map(([id, nome, reparto, porzione, unita, kcal, p, c, g, fibre, sale]) => ({
  id: 'es-' + id, nome, marca: '', per100: { kcal, p, c, g, fibre, sale }, porzione, unita, reparto, fonte: 'stima', tag: [], esempio: true, modificato: 1
}));

const COMBO_ESEMPIO = [
  ['col-uova-patate', 'Uova, patate e pomodori', 'colazione', { uovo: 120, patate: 200, pomodori: 100 }],
  ['col-uova-riso', 'Uova, riso e frutta', 'colazione', { uovo: 120, riso: 40, banana: 100, 'frutti-di-bosco': 150 }],
  ['col-uova-frutta', 'Uova, banana e frutti di bosco', 'colazione', { uovo: 120, banana: 150, 'frutti-di-bosco': 150 }],
  ['col-tacchino', 'Tacchino, patate e banana', 'colazione', { tacchino: 120, patate: 200, banana: 100 }],
  ['spu-uovo-bosco', 'Uovo sodo e frutti di bosco', 'spuntino', { uovo: 60, 'frutti-di-bosco': 150 }],
  ['spu-ceci', 'Ceci e pomodori', 'spuntino', { ceci: 140, pomodori: 100 }],
  ['spu-tacchino', 'Tacchino e banana', 'spuntino', { tacchino: 80, banana: 150 }],
  ['pra-pollo-riso', 'Pollo, riso e pomodori', 'pranzo', { pollo: 150, riso: 70, pomodori: 150, olio: 8 }],
  ['pra-manzo-patate', 'Manzo, patate e pomodori', 'pranzo', { manzo: 130, patate: 280, pomodori: 150, olio: 8 }],
  ['pra-pasta-lenticchie', 'Pasta e lenticchie', 'pranzo', { 'pasta-integrale': 70, lenticchie: 200, pomodori: 150, olio: 8 }],
  ['pra-tacchino-ceci', 'Tacchino, ceci e riso', 'pranzo', { tacchino: 120, ceci: 140, riso: 50, pomodori: 100, olio: 5 }],
  ['cen-hamburger', 'Hamburger magro e patate', 'cena', { 'hamburger-magro': 150, patate: 250, pomodori: 150, olio: 8 }],
  ['cen-frittata', 'Frittata con patate e pomodori', 'cena', { uovo: 180, patate: 250, pomodori: 150, olio: 5 }],
  ['cen-pollo-lenticchie', 'Pollo e lenticchie', 'cena', { pollo: 130, lenticchie: 200, pomodori: 150, olio: 8 }],
  ['cen-pasta-manzo', 'Pasta con manzo e pomodori', 'cena', { 'pasta-integrale': 60, manzo: 120, pomodori: 150, olio: 5 }],
  ['lib-fuori', 'Pasto libero fuori casa', 'libero', {}, { kcal: 800, p: 32, c: 100, g: 26, fibre: 5, sale: 4 }]
].map(([id, nome, tipo, quanto, stima = null]) => ({
  id: 'es-' + id, nome, tipo, ingredienti: Object.entries(quanto).map(([a, grammi]) => ({ alimento: 'es-' + a, grammi })), stima, esempio: true, modificato: 1
}));

const SETTIMANA_ESEMPIO = Object.fromEntries([
  ['lun', 'col-uova-patate', 'spu-uovo-bosco', 'pra-pollo-riso', 'spu-tacchino', 'cen-pollo-lenticchie'],
  ['mar', 'col-uova-frutta', 'spu-ceci', 'pra-manzo-patate', 'spu-uovo-bosco', 'cen-pasta-manzo'],
  ['mer', 'col-tacchino', 'spu-uovo-bosco', 'pra-pasta-lenticchie', 'spu-tacchino', 'cen-hamburger'],
  ['gio', 'col-uova-frutta', 'spu-uovo-bosco', 'pra-tacchino-ceci', 'spu-ceci', 'cen-frittata'],
  ['ven', 'col-uova-patate', 'spu-uovo-bosco', 'pra-pollo-riso', 'spu-ceci', 'cen-pasta-manzo'],
  ['sab', 'col-uova-frutta', 'spu-tacchino', 'pra-pasta-lenticchie', 'spu-uovo-bosco', 'lib-fuori'],
  ['dom', 'col-uova-riso', 'spu-tacchino', 'pra-manzo-patate', 'spu-uovo-bosco', 'cen-pollo-lenticchie']
].map(([giorno, ...combo]) => [giorno, Object.fromEntries(combo.map((c, i) => [PASTI_GIORNO[i], 'es-' + c]))]));

// Seduta A e B con i numeri della prima fase del programma
const SEDUTE_MODELLO = modelliSeduta(1);
