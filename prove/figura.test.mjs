// Prove della figura animata: gli esercizi pronti non hanno difetti, e i controlli scoprono davvero quelli messi apposta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica, leggi } from './carica.mjs';
import { FILE_FIGURA, STILI_FIGURA, esempiGuida } from './figura-comune.mjs';

const prendi = carica(FILE_FIGURA());
const F = prendi('Figura'), D = prendi('FiguraDisegno'), ANIMAZIONI = prendi('ANIMAZIONI'), ESERCIZI = prendi('ESERCIZI'), controlla = prendi('controllaEsercizio');
const SCHEDE = prendi('SCHEDE'), PRIMI = ['alzate-laterali', 'curl-manubri', 'hip-thrust', 'lat-machine', 'panca-manubri', 'plank', 'squat-manubrio'];
const ESEMPI = esempiGuida(prendi), copiaEsempio = id => structuredClone(JSON.parse(JSON.stringify(ESEMPI[id])));
const testo = d => [...d].map(x => `${x.variante} / ${x.fase} / ${x.regola}: ${x.dettaglio}`);
const copia = id => structuredClone(JSON.parse(JSON.stringify(ANIMAZIONI[id])));
const regole = dati => new Set(controlla(dati).map(d => d.regola));

test('il catalogo comincia con i 14 esercizi delle due sedute; ogni esercizio è pronto quando ha animazione e scheda', () => {
  assert.deepEqual(Object.keys(ESERCIZI).slice(0, 14), ['squat-manubrio', 'panca-manubri', 'lat-machine', 'hip-thrust', 'alzate-laterali', 'curl-manubri', 'plank',
    'affondo', 'rematore-manubrio', 'lento-avanti-manubri', 'pulley-basso', 'extrarotazioni', 'push-down', 'side-plank']);
  for (const [id, e] of Object.entries(ESERCIZI)) {
    assert.ok(e.nome && e.gruppo && e.attrezzo && ['multi', 'mono', 'tenuta'].includes(e.tipo), id);
    assert.equal(e.pronto, id in ANIMAZIONI && id in SCHEDE, id);
  }
  for (const id of PRIMI) assert.ok(ESERCIZI[id].pronto, id);
});

test('ogni animazione ha il suo esercizio in catalogo e la sua scheda, in qualunque ordine arrivino i file', () => {
  assert.deepEqual([...prendi('animazioniSciolte')()], []);
  // un'animazione di un esercizio che entra in catalogo dopo, con la sua scheda, come fa la build
  const file = FILE_FIGURA().filter(f => !f.startsWith('28-')), taglio = file.indexOf('29-schede.js');
  const p = carica(file.slice(0, taglio));
  p("registraEsercizio('trazioni', {}); registraEsercizio('trazzioni', {})");
  assert.throws(() => p("registraEsercizio('trazioni', {})"), /due volte/);
  for (const f of file.slice(taglio)) p(leggi('src/' + f) + '\n;0');
  assert.equal(p("ESERCIZI['trazioni'].pronto"), true);
  assert.deepEqual([...p('animazioniSciolte()')], ['trazzioni'], 'un id scritto male si scopre');
});

for (const id of Object.keys(ANIMAZIONI)) {
  test(`${id}: nessun difetto`, () => assert.deepEqual(testo(controlla(id)), []));
  test(`${id}: fasi ed errori hanno le chiavi della scheda`, () => {
    const passi = SCHEDE[id].passi.filter(p => p.tipo === 'movimento').map(p => p.chiave), errori = SCHEDE[id].errori.map(e => e.chiave);
    for (const f of ANIMAZIONI[id].fasi) assert.ok(passi.includes(f.chiave), 'fase senza passo: ' + f.chiave);
    assert.deepEqual([...ANIMAZIONI[id].fasi.map(f => f.chiave)], [...passi], 'tutti i passi di movimento, nello stesso ordine');
    // ogni errore della scheda è animato, oppure dichiarato non animabile con il motivo
    assert.deepEqual([...ANIMAZIONI[id].errori, ...(ANIMAZIONI[id].nonAnimati || [])].map(e => e.chiave).sort(), [...errori].sort());
  });
  test(`${id}: ogni fotogramma si disegna, senza numeri rotti`, () => {
    const dati = ANIMAZIONI[id], giusta = F.linea(F.variante(dati));
    for (const nome of [undefined, ...dati.errori.map(e => e.chiave)]) {
      const li = F.linea(F.variante(dati, nome)), q = D.riquadro(dati, li.v.vista);
      assert.ok(q.every(Number.isFinite));
      for (let i = 0; i < 25; i++) assert.equal(/NaN|undefined|Infinity/.test(D.forme(li, li.durata * i / 25, q, nome && giusta)), false, `${nome} ${i}`);
      // i controlli guardano 37 istanti per fase, la pagina tutti: nessuna posa deve uscire dai limiti fra un istante e l'altro
      for (let i = 0; i < 1000; i++) assert.deepEqual([...F.fuoriLimite(F.risolvi(li.v.dati, li.posa(li.durata * i / 1000)), !!nome)], [], `${nome} a ${(li.durata * i / 1000).toFixed(2)} s`);
    }
  });
}

for (const [id, dati] of Object.entries(ESEMPI)) test(`scheletro di partenza ${id}: nessun difetto, si disegna da ogni lato, riparte senza salti`, () => {
  assert.deepEqual(testo(controlla(dati)), []);
  for (const vista of F.VISTE_FIGURA) {
    const li = F.linea(F.variante(dati, null, vista)), q = D.riquadro(dati, vista);
    for (let i = 0; i < 12; i++) assert.equal(/NaN|undefined|Infinity/.test(D.forme(li, li.durata * i / 12, q)), false, `${vista} ${i}`);
  }
  const li = F.linea(F.variante(dati)), a = F.risolvi(dati, li.posa(li.durata - 1e-6)).p, b = F.risolvi(dati, li.posa(li.ritorno)).p;
  for (const k in a) assert.ok(F.dista(a[k], b[k]) < 0.01, k);
});
test('la guida ha uno scheletro per ogni famiglia', () => {
  for (const id of ['curl-manubri', 'una-gamba', 'passo-avanti', 'supino', 'bacino-che-sale', 'busto-che-ruota', 'fianco', 'appeso', 'parallele', 'mani-a-terra', 'due-panche', 'ginocchio-su-panca', 'prono',
    'leva-con-le-mani', 'leva-con-le-gambe', 'rullo-sulle-cosce', 'carrello', 'busto-su-carrello', 'cavo-alto', 'cavo-basso', 'cavo-di-lato', 'ruota']) assert.ok(ESEMPI[id], id);
});

// ---------- il motore ----------
test('il ginocchio piega sempre dalla parte giusta, il gomito anche', () => {
  const squat = F.linea(F.variante(ANIMAZIONI['squat-manubrio'])), { p } = F.risolvi(ANIMAZIONI['squat-manubrio'], squat.posa(2.5));
  const linea = F.fra(p.ancaD, p.cavigliaD, 0.5);
  assert.ok(p.ginocchioD[0] > linea[0] + 10, 'ginocchio davanti');
  assert.ok(p.ancaD[1] < p.ginocchioD[1], 'anca sotto il ginocchio: appena sotto il parallelo');
  assert.ok(p.ancaD[1] > p.ginocchioD[1] - 12, 'ma non accosciata completa');
  const curl = F.risolvi({}, { piano: 90, gomito: 90 }).p;
  assert.ok(curl.manoD[0] > curl.gomitoD[0] + 20, 'il gomito piegato porta la mano in avanti');
});

test('le rotazioni della spalla vanno nel verso giusto', () => {
  const pollice = rotazione => F.risolvi({}, { spalla: 90, piano: 0, rotazione }).dir.polliceD;
  assert.ok(pollice(60)[1] > 0.8, 'extrarotazione: pollice in su');
  assert.ok(pollice(-60)[1] < -0.8, 'intrarotazione: pollice in giù');
  const sup = F.risolvi({}, { piano: 90, gomito: 90, avambraccio: -85 }), pro = F.risolvi({}, { piano: 90, gomito: 90, avambraccio: 85 });
  assert.ok(sup.dir.polliceD[2] > 0.9 && pro.dir.polliceD[2] < -0.9, 'supinazione: pollice in fuori; pronazione: in dentro');
});

test('gli angoli ricavati dalle mani ricostruiscono la stessa posa', () => {
  const dati = { braccia: 'mani', maniRif: 'torace' }, posa = { maniX: 30, maniY: -10, maniZ: 25, gomiti: 40, tallone: 0 };
  const a = F.risolvi(dati, posa), b = F.risolvi({}, { spalla: a.ang.spallaD, piano: a.ang.pianoD, rotazione: a.ang.rotazioneD, gomito: a.ang.gomitoD });
  assert.equal(a.guasti.length, 0);
  assert.ok(F.dista(a.p.manoD, b.p.manoD) < 0.01 && F.dista(a.p.gomitoD, b.p.gomitoD) < 0.01);
  assert.ok(F.dista(a.p.manoS, [a.p.manoD[0], a.p.manoD[1], -a.p.manoD[2]]) < 1e-9);
});

test('fra una posa e l\'altra gli angoli non superano mai i valori delle pose', () => {
  const li = F.linea(F.variante(ANIMAZIONI['alzate-laterali']));
  for (let i = 0; i <= 400; i++) { const s = li.posa(li.durata * i / 400).spalla; assert.ok(s >= 6 - 1e-9 && s <= 88 + 1e-9, String(s)); }
});

// ---------- i controlli scoprono i difetti ----------
test('difetti messi apposta: ognuno è segnalato dalla sua regola', () => {
  const casi = {
    'ginocchio al contrario': ['limiti', 'squat-manubrio', d => { d.pose.giu.ginocchio = -30; }],
    'anca oltre il limite': ['limiti', 'squat-manubrio', d => { d.pose.giu.anca = 150; }],
    'gomito al contrario': ['limiti', 'alzate-laterali', d => { d.comune.gomito = -20; }],
    'mano che non arriva': ['appoggi', 'squat-manubrio', d => { d.pose.giu.maniX = 90; }],
    'tallone che si alza': ['appoggi', 'squat-manubrio', d => { d.pose.giu.tallone = 15; }],
    'piede che scivola': ['appoggi', 'squat-manubrio', d => { d.pose.giu.piediX = 5; }],
    'corpo sbilanciato': ['baricentro', 'squat-manubrio', d => { d.pose.giu.anca = 85; }],
    'carico lontano': ['carico', 'squat-manubrio', d => { d.pose.giu.maniX = 14; }],
    'scatto': ['scatti', 'squat-manubrio', d => { d.fasi[0].durata = 0.3; d.fasi[2].durata = 0.3; }],
    'discesa più veloce della salita': ['tempi', 'squat-manubrio', d => { d.fasi[0].durata = 1; }],
    'destra diversa da sinistra': ['simmetria', 'alzate-laterali', d => { d.pose.su.sinistra = { spalla: 60 }; }],
    'errore uguale al corretto': ['visibile', 'squat-manubrio', d => { d.errori[0].pose = {}; }],
    'angolo scritto male': ['dati', 'squat-manubrio', d => { d.pose.giu.ginocio = 10; }],
    'regola che non si sospende': ['dati', 'squat-manubrio', d => { d.errori[0].ammette = ['limiti']; }]
  };
  for (const [nome, [regola, id, guasta]] of Object.entries(casi)) {
    const dati = copia(id);
    guasta(dati);
    if (!['visibile', 'dati'].includes(regola)) dati.errori = [];   // si guarda l'esecuzione corretta: gli errori farebbero solo perdere tempo
    assert.ok(regole(dati).has(regola), `${nome}: atteso "${regola}", trovato ${[...regole(dati)].join(', ') || 'nulla'}`);
  }
});

test('difetti di appoggio: dentro la panca, sotto il pavimento, giro inutile del carico', () => {
  const caso = (id, guasta) => { const d = copia(id); guasta(d); return regole(d); };
  assert.ok(caso('panca-manubri', d => { d.ancora.y = 46; }).has('panca'));
  assert.ok(caso('hip-thrust', d => { d.pose.basso.tronco = -20; }).has('pavimento'));
  assert.ok(caso('curl-manubri', d => { d.fasi[0].passa = [{ posa: 'su', quando: 0.4 }, { posa: 'giu', quando: 0.7 }]; }).has('traiettoria'));
});

test('regole di realismo: ogni difetto messo apposta è scoperto, nell\'esecuzione corretta', () => {
  const casi = {
    'manubrio dentro le cosce': ['attraversa', 'squat-manubrio', d => { d.pose.su.maniX = 3; }],
    'manubri uno dentro l\'altro': ['attraversa', 'panca-manubri', d => { d.pose.alto.maniZ = 8; }],
    'bilanciere dentro il bacino': ['attraversa', 'hip-thrust', d => { d.attrezzi.find(a => a.tipo === 'bilanciere').x = 5; d.comune.maniX = 5; }],
    'avambracci dentro le cosce': ['attraversa', 'squat-manubrio', d => { d.pose.giu.ginocchia = 0; }],
    'dischi sotto il pavimento': ['pavimento', 'hip-thrust', d => { d.attrezzi.find(a => a.tipo === 'bilanciere').disco = 40; }],
    'mani lontane dal bilanciere': ['presa', 'hip-thrust', d => { d.comune.maniX = 16; }],
    'mani storte sulla sbarra': ['presa', 'lat-machine', d => { d.pose.giu.gomiti = 90; d.pose.giu.gomitiAvanti = 40; }],
    'manubri fuori dai gomiti': ['gravita', 'panca-manubri', d => { d.pose.basso.maniZ = 62; }],
    'manubrio lontano dal corpo': ['gravita', 'squat-manubrio', d => { d.pose.su.maniX = 28; }],
    'gomito che va avanti nel curl': ['assetto', 'curl-manubri', d => { d.pose.su.spalla = 45; }],
    'busto che oscilla nel curl': ['assetto', 'curl-manubri', d => { d.pose.su.anca = -10; }],
    'plank con il sedere in alto': ['assetto', 'plank', d => { d.pose.linea.anca = 20; }],
    'tibie inclinate in alto': ['assetto', 'hip-thrust', d => { d.piedi.x = 92; }],
    'ginocchia che cadono in dentro': ['assetto', 'squat-manubrio', d => { d.pose.giu.ginocchia = -20; }],
    'schiena sollevata dalla panca': ['contatto', 'panca-manubri', d => { d.ancora.y = 56; }],
    'cuscini alti sopra le cosce': ['contatto', 'lat-machine', d => { d.attrezzi.filter(a => a.tipo === 'blocco')[1].y = 75; }],
    'cavo che si allenta': ['cavo', 'lat-machine', d => { d.fasi[0].passa = [{ posa: 'giu', quando: 0.4 }, { posa: 'su', quando: 0.7 }]; }],
    'cavo attraverso la testa': ['cavo', 'lat-machine', d => { d.attrezzi.find(a => a.tipo === 'cavo').x = -150; }],
    'vincolo sconosciuto': ['dati', 'plank', d => { d.vincoli[0].tipo = 'boh'; }],
    'errore non animato senza motivo': ['dati', 'hip-thrust', d => { delete d.nonAnimati[0].motivo; }]
  };
  for (const [nome, [regola, id, guasta]] of Object.entries(casi)) {
    const dati = copia(id);
    guasta(dati); dati.errori = [];
    const trovate = new Set(controlla(dati).filter(d => d.variante === 'corretto' || d.variante === '-').map(d => d.regola));
    assert.ok(trovate.has(regola), `${nome}: atteso "${regola}", trovato ${[...trovate].join(', ') || 'nulla'}`);
  }
});

// Le capacità aggiunte dopo i primi sette esercizi: ogni regola è provata con un difetto messo in uno scheletro della guida.
test('appoggi, attrezzi e macchine: ogni difetto messo apposta è scoperto', () => {
  const attrezzo = (d, tipo) => d.attrezzi.find(a => a.tipo === tipo), casi = {
    'in piedi su una gamba, bacino non sopra il piede': ['baricentro', 'una-gamba', d => { d.pose.su.bacinoZ = 0; }],
    'in piedi su una gamba, corpo troppo avanti': ['baricentro', 'una-gamba', d => { d.pose.su.caviglia = 24; }],
    'piede che poggia sul vuoto': ['appoggi', 'una-gamba', d => { attrezzo(d, 'gradino').alto = 32; }],
    'piede dentro il gradino': ['panca', 'una-gamba', d => { d.pose.mezzo.sinistra.piediX = 20; }],
    'il piede che fa il passo non torna a terra': ['appoggi', 'una-gamba', d => { d.piedi.sinistra.mobile = ['salita', 'arrivo']; }],
    'passo troppo lungo': ['appoggi', 'passo-avanti', d => { d.piedi.sinistra.x = -100; }],
    'ginocchio dietro sotto il pavimento': ['pavimento', 'passo-avanti', d => { d.pose.giu.ginocchio = 112; d.pose.giu.anca = 105; }],
    'braccio che non pende': ['gravita', 'passo-avanti', d => { d.comune.piano = 90; d.comune.spalla = 25; }],
    'bacino che lascia il pavimento': ['contatto', 'supino', d => { d.ancora.y = 13; }],
    'mani sotto il pavimento': ['pavimento', 'bacino-che-sale', d => { d.comune.spalla = -14; }],
    'spalle che si alzano da terra': ['contatto', 'bacino-che-sale', d => { d.pose.su.dorso = -60; }],
    'bacino che cade sul fianco': ['assetto', 'fianco', d => { d.pose.linea.piega = 20; }],
    'gomito troppo lontano sul fianco': ['appoggi', 'fianco', d => { d.ancora.gomito = 230; }],
    'appeso che dondola': ['baricentro', 'appeso', d => { d.pose.su.bacinoX = 12; }],
    'sbarra attraverso il corpo': ['attraversa', 'appeso', d => { d.pose.su.bacinoX = 10; }],
    'mani storte sulla sbarra': ['presa', 'appeso', d => { d.pose.su.gomito = 128; d.pose.su.gomiti = 14; d.pose.su.gomitiAvanti = -34; }],
    'corpo lontano dalle parallele': ['appoggi', 'parallele', d => { delete d.pose.su.gomito; delete d.pose.giu.gomito; d.ancora.y = 160; }],
    'mani che scivolano a terra': ['appoggi', 'mani-a-terra', d => { d.pose.giu.maniX = 146; }],
    'mani a mezz\'aria': ['appoggi', 'mani-a-terra', d => { d.comune.maniY = 6; }],
    'palmo sul vuoto accanto alla panca': ['appoggi', 'ginocchio-su-panca', d => { d.comune.sinistra.maniX = 78; d.attrezzi[0].seduta = 66; }],
    'ginocchio sopra la panca senza toccarla': ['appoggi', 'ginocchio-su-panca', d => { d.ancora.y = 47; }],
    'ruota sollevata': ['attrezzo', 'ruota', d => { d.comune.maniY = 14; }],
    'ruota troppo lontana': ['baricentro', 'ruota', d => { d.attrezzi = []; }],
    'leva oltre la sua corsa': ['leva', 'leva-con-le-mani', d => { attrezzo(d, 'leva').a = 10; }],
    'maniglie fuori portata': ['presa', 'leva-con-le-mani', d => { d.pose.aperto.leva = 40; attrezzo(d, 'leva').a = 60; }],
    'schiena staccata dallo schienale': ['contatto', 'leva-con-le-mani', d => { d.comune.tronco = 6; }],
    'perno lontano dal ginocchio': ['leva', 'leva-con-le-gambe', d => { attrezzo(d, 'leva').y = 50; }],
    'rullo che non tocca': ['leva', 'leva-con-le-gambe', d => { attrezzo(d, 'leva').x = 130; }],
    'carrello oltre la guida': ['carrello', 'carrello', d => { attrezzo(d, 'carrello').a = 10; }],
    'carrello che va da solo': ['carrello', 'carrello', d => { delete d.piedi.su; }],
    'piedi che scivolano sulla pedana': ['carrello', 'carrello', d => { d.pose.su.piediX = 3; }],
    'bacino che esce dalla guida': ['carrello', 'busto-su-carrello', d => { d.pose.giu.bacinoX = 5; }],
    'piedi staccati dalla pedana': ['appoggi', 'carrello', d => { d.piedi.x -= 4; d.piedi.y -= 4; }],
    'cavo che si allenta': ['cavo', 'cavo-alto', d => { d.fasi[0].posa = 'su'; d.fasi[1].posa = 'giu'; }],
    'cavo attraverso il corpo': ['cavo', 'cavo-basso', d => { attrezzo(d, 'cavo').x = -90; }],
    'cavo di una mano sola attraverso il corpo': ['cavo', 'cavo-di-lato', d => { attrezzo(d, 'cavo').x = -60; }],
    'mani più larghe della corda': ['presa', 'cavo-alto', d => { d.attrezzi = d.attrezzi.map(a => (a.tipo === 'sbarra' ? { tipo: 'corda', dove: 'mani', lunga: 12 } : a)); }],
    'caviglia che cede sotto il gradino': ['limiti', 'rullo-sulle-cosce', d => { d.pose.giu.tallone = -34; }],
    'tallone sotto il pavimento': ['limiti', 'cavo-alto', d => { d.pose.su.tallone = -10; }],
    'busto girato troppo': ['limiti', 'busto-che-ruota', d => { d.pose.su.torsione = -60; }],
    'destra e sinistra diverse senza dirlo': ['dati', 'una-gamba', d => { delete d.asimmetrico; }],
    'attrezzo che non esiste': ['dati', 'cavo-alto', d => { d.attrezzi.push({ tipo: 'vogatore' }); }],
    'campo scritto male': ['dati', 'cavo-alto', d => { attrezzo(d, 'cavo').altezza = 3; }],
    'presa su un attrezzo che manca': ['dati', 'appeso', d => { d.attrezzi = []; }],
    'leva mossa senza leva': ['dati', 'cavo-alto', d => { d.pose.su.leva = 10; }],
    'su un carrello che manca': ['dati', 'carrello', d => { d.piedi.su = 'slita'; }]
  };
  for (const [nome, [regola, id, guasta]] of Object.entries(casi)) {
    const dati = copiaEsempio(id);
    guasta(dati);
    const trovate = new Set(controlla(dati).map(d => d.regola));
    assert.ok(trovate.has(regola), `${nome}: atteso "${regola}", trovato ${[...trovate].join(', ') || 'nulla'}`);
  }
});

test('il peso di un cavo sposta l\'equilibrio, l\'area d\'appoggio conta tutti i contatti', () => {
  const dati = copiaEsempio('cavo-basso'), senza = F.risolvi(dati, { ...dati.comune, ...dati.pose.avanti });
  const prima = F.pressione(dati, senza)[0];
  dati.attrezzi.find(a => a.tipo === 'cavo').kg = 20;
  assert.ok(F.pressione(dati, senza)[0] > prima + 5, 'il cavo davanti tira in avanti');
  assert.ok(Math.abs(prima - F.baricentro(dati, senza)[0]) < 1e-9, 'senza peso è il baricentro');
  const quadro = [[0, 0], [10, 0], [10, 10], [0, 10], [5, 5]];
  assert.ok(Math.abs(F.dentroBase(quadro, [5, 3]) - 3) < 1e-9 && Math.abs(F.dentroBase(quadro, [14, 5]) + 4) < 1e-9);
});

test('busto girato e piegato: verso destra con il più, le ossa non cambiano lunghezza', () => {
  const a = F.risolvi({}, { torsione: 30 }).p, b = F.risolvi({}, { piega: 20 }).p, c = F.risolvi({}, { bacinoGira: 40, bacinoPiega: 10, piega: -20, torsione: 30, lombare: 10, colloGira: 20 });
  assert.ok(a.spallaD[0] < -5 && a.spallaS[0] > 5, 'girando a destra la spalla destra va indietro');
  assert.ok(b.collo[2] > 8 && b.spallaD[1] < b.spallaS[1], 'piegandosi a destra scende la spalla destra');
  assert.ok(Math.abs(F.dista(c.p.d12, c.p.collo) - F.S.toracica) < 1e-9 && Math.abs(F.dista(c.p.spallaD, c.p.gomitoD) - F.L.braccio) < 1e-9);
  const T = c.tel.torace;
  for (const [x, y] of [['u', 'f'], ['u', 'z'], ['f', 'z']]) assert.ok(Math.abs(F.punto(T[x], T[y])) < 1e-9, 'telaio ad angoli retti');
});

test('un errore può cambiare l\'assetto degli attrezzi: si accende, l\'originale resta tratteggiato, gli altri non cambiano', () => {
  const dati = copiaEsempio('leva-con-le-mani');
  dati.errori = [{ chiave: 'sedile-basso', etichetta: 'sedile basso', fase: 'spinta', evidenza: ['attrezzo'], trascina: ['tronco', 'braccio', 'avambraccio', 'testa', 'coscia', 'gamba'], ancora: { y: 47 }, attrezzi: { blocco: { y: 38 }, cuscino: { y: 43 } } }];
  assert.deepEqual(testo(controlla(dati)).filter(x => x.includes('evidenza') || x.includes('visibile') || x.includes('dati')), []);
  const v = F.variante(dati, 'sedile-basso'), li = F.linea(v), s = D.forme(li, 1.4, D.riquadro(dati, 'lato'), F.linea(F.variante(dati)));
  assert.ok(s.includes('fig-appoggio fig-evid') && /<rect class="fig-fantasma"/.test(s));
  assert.equal(dati.attrezzi[0].y, 45);
  assert.equal(D.forme(F.linea(F.variante(dati)), 1.4, D.riquadro(dati, 'lato')).includes('fig-evid'), false);
});

test('se sbaglia un lato solo, si accende solo quello', () => {
  const dati = copiaEsempio('passo-avanti');
  dati.errori = [{ chiave: 'x', etichetta: 'x', fase: 'discesa', evidenza: ['gamba'], trascina: ['coscia', 'piede'], pose: { giu: { sinistra: { ginocchia: 25 } } } }];
  const li = F.linea(F.variante(dati, 'x', null)), s = D.forme(li, 2.39, D.riquadro(dati, 'lato'), F.linea(F.variante(dati)));
  assert.equal((s.match(/fig-arto[^"]*fig-evid/g) || []).length, 1);
  assert.ok(/fig-lontano fig-evid/.test(s));
});

test('un attrezzo proprio si registra da un file di dati, una volta sola', () => {
  const registra = prendi('registraAttrezzo');
  assert.throws(() => registra('panca', { campi: [] }), /due volte/);
  assert.throws(() => registra('prova-senza-campi', {}), /campi/);
});

// I vincoli della fonte: ognuno è provato mettendo apposta nell'esercizio il difetto che deve impedire.
test('vincoli della fonte: ogni difetto messo apposta è scoperto', () => {
  const errore = (d, chiave) => d.errori.find(e => e.chiave === chiave);
  const casi = {
    'plank che sale e scende': ['tenuta', 'plank', 'corretto', d => { d.pose.respiro.anca = 14; }],
    'plank con il bacino sotto le spalle': ['assetto', 'plank', 'corretto', d => { d.pose.linea = { anca: -10, lombare: 9, toracica: 8, protrazione: 15 }; }],
    'plank con la bassa schiena inarcata': ['assetto', 'plank', 'corretto', d => { d.pose.linea.lombare = 0; }],
    'squat che tira con le braccia': ['assetto', 'squat-manubrio', 'corretto', d => { d.pose.giu.maniY = -61; }],
    'squat che si ferma alto': ['assetto', 'squat-manubrio', 'corretto', d => { Object.assign(d.pose.giu, { caviglia: 24, ginocchio: 95, anca: 105 }); }],
    'panca con il gomito che si ferma alto': ['assetto', 'panca-manubri', 'corretto', d => { d.pose.basso.maniX = 26; }],
    'panca senza scapole': ['assetto', 'panca-manubri', 'corretto', d => { d.comune.protrazione = 0; }],
    'lat con il gomito davanti alla spalla': ['assetto', 'lat-machine', 'corretto', d => { Object.assign(d.pose.giu, { gomiti: 25, gomitiAvanti: 14, maniZ: 30 }); }],
    'lat con le braccia piegate in alto': ['assetto', 'lat-machine', 'corretto', d => { d.pose.su.maniY = 170; }],
    'bilanciere sul ventre': ['assetto', 'hip-thrust', 'corretto', d => { d.pose.alto.maniY = 8; }],
    'braccia piegate sul bilanciere': ['assetto', 'hip-thrust', 'corretto', d => { d.comune.maniZ = 42; }],
    'alzate fuori dal piano scapolare': ['assetto', 'alzate-laterali', 'corretto', d => { d.comune.piano = 0; }],
    'curl con il manubrio davanti in partenza': ['assetto', 'curl-manubri', 'corretto', d => { d.comune.spalla = 12; }],
    'braccio staccato dal busto': ['spalla', 'panca-manubri', 'corretto', d => { d.pose.alto.scapole = 30; d.pose.alto.protrazione = 30; }],
    'ginocchia che non superano le caviglie': ['mostra', 'squat-manubrio', 'ginocchia-dentro', d => { errore(d, 'ginocchia-dentro').pose.giu.ginocchia = 12; }],
    'spalle avanti senza vuoto sulla panca': ['mostra', 'panca-manubri', 'spalle-avanti', d => { Object.assign(errore(d, 'spalle-avanti').pose.alto, { toracica: 0, maniX: 72, maniY: 3 }); }],
    'rosso acceso su un piede fermo': ['evidenza', 'squat-manubrio', 'schiena-curva', d => { errore(d, 'schiena-curva').evidenza.push('piede'); }],
    'rosso che si accende due volte': ['evidenza', 'squat-manubrio', 'talloni-su', d => { const e = errore(d, 'talloni-su'); e.pose.alto = { ...d.pose.mezzo, caviglia: 15, tallone: 8 }; e.fasi = { discesa: { passa: [{ posa: 'alto', quando: 0.25 }, { posa: 'mezzo', quando: 0.6 }] } }; e.pose.mezzo = {}; }],
    'una parte cambia senza che si dica': ['errore-puro', 'lat-machine', 'presa-inversa', d => { errore(d, 'presa-inversa').trascina = []; }],
    'mano girata senza un segno che lo mostri': ['visibile', 'lat-machine', 'presa-inversa', d => { d.segni = []; }],
    'entrata a metà giro': ['dati', 'plank', '-', d => { d.fasi.reverse(); }],
    'vincolo senza misura': ['dati', 'plank', '-', d => { d.vincoli = [{ tipo: 'angolo', nome: 'lombare' }]; }],
    'vincolo su un punto che non esiste': ['dati', 'plank', '-', d => { d.vincoli = [{ tipo: 'quota', punto: 'nasoD', max: 3 }]; }]
  };
  for (const [nome, [regola, id, variante, guasta]] of Object.entries(casi)) {
    const dati = copia(id);
    guasta(dati);
    if (variante === 'corretto') dati.errori = [];
    const trovate = new Set(controlla(dati).filter(d => d.variante === variante).map(d => d.regola));
    assert.ok(trovate.has(regola), `${nome}: atteso "${regola}", trovato ${[...trovate].join(', ') || 'nulla'}`);
  }
});

test('il plank entra in posizione una volta sola, poi resta fermo e il giro non salta', () => {
  const li = F.linea(F.variante(ANIMAZIONI.plank)), p = t => F.risolvi(ANIMAZIONI.plank, li.posa(t)).p;
  assert.ok(li.ritorno > 0 && li.fase(li.durata + 0.01).chiave === 'tenuta', 'dopo il primo giro non si torna all\'entrata');
  assert.ok(F.dista(p(0).bacino, p(li.ritorno).bacino) > 5, 'l\'entrata si vede');
  for (const k of Object.keys(p(0))) {
    assert.ok(F.dista(p(li.ritorno - 1e-6)[k], p(li.ritorno + 1e-6)[k]) < 0.01, 'salto fra entrata e tenuta: ' + k);
    assert.ok(F.dista(p(li.durata - 1e-6)[k], p(li.durata + 1e-6)[k]) < 0.01, 'salto a fine giro: ' + k);
  }
});

for (const id of Object.keys(ANIMAZIONI)) test(`${id}: ogni animazione riparte senza salti`, () => {
  const dati = ANIMAZIONI[id];
  for (const nome of [undefined, ...dati.errori.map(e => e.chiave)]) {
    const li = F.linea(F.variante(dati, nome)), a = F.risolvi(dati, li.posa(li.durata - 1e-6)).p, b = F.risolvi(dati, li.posa(li.ritorno)).p;
    for (const k in a) assert.ok(F.dista(a[k], b[k]) < 0.01, `${nome}: ${k}`);
  }
});

test('se la scheda parla di scapole o di bacino, l\'animazione dichiara il vincolo', () => {
  const parole = [[/scapole (vicine|si allontanino)|avvicinale/, ['scapole', 'protrazione']], [/[Rr]accogli il bacino|curva naturale/, ['lombare']], [/braccia distese/, ['gomito']]];
  for (const [id, dati] of Object.entries(ANIMAZIONI)) for (const passo of SCHEDE[id].passi) for (const [parola, angoli] of parole)
    if (parola.test(passo.testo)) assert.ok((dati.vincoli || []).some(v => v.tipo === 'angolo' && angoli.includes(v.nome)), `${id}, passo ${passo.chiave}: manca un vincolo su ${angoli.join(' o ')}`);
});

test('i passi con una vista propria si disegnano e si guardano da lì', () => {
  assert.equal(ANIMAZIONI['alzate-laterali'].passi.piano.vista, 'alto');
  for (const [id, dati] of Object.entries(ANIMAZIONI)) for (const [chiave, passo] of Object.entries(dati.passi || {})) {
    assert.ok(SCHEDE[id].passi.some(p => p.chiave === chiave), `${id}: ${chiave}`);
    const li = F.linea(F.variante(dati, null, passo.vista));
    assert.ok(D.forme(li, 1, D.riquadro(dati, passo.vista)).length > 500);
  }
});

test('la persona ha la stessa grandezza in tutte le viste: una vista ingrandita è segnalata', () => {
  const vero = D.riquadro;
  D.riquadro = (d, v) => { const q = vero(d, v); if (v === 'fronte') q[2] /= 2; return q; };
  try { assert.ok(regole(copia('lat-machine')).has('proporzioni')); } finally { D.riquadro = vero; }
  assert.equal(regole(copia('lat-machine')).has('proporzioni'), false);
});

test('ogni esercizio dichiara i vincoli che lo rendono credibile', () => {
  for (const [id, dati] of Object.entries(ANIMAZIONI)) assert.ok((dati.vincoli || []).length >= 2, id + ': almeno due vincoli presi dalla fonte');
  const attesi = { 'squat-manubrio': ['carico-appeso', 'ginocchia-in-linea'], 'panca-manubri': ['polsi-sopra', 'contatto'], 'lat-machine': ['contatto'],
    'hip-thrust': ['contatto', 'tibie-verticali'], 'curl-manubri': ['gomiti-fermi', 'busto-fermo', 'avanti'], plank: ['linea', 'quota', 'angolo'], 'alzate-laterali': ['angolo', 'busto-fermo'] };
  for (const [id, tipi] of Object.entries(attesi)) for (const t of tipi) assert.ok(ANIMAZIONI[id].vincoli.some(v => v.tipo === t), `${id}: manca ${t}`);
});

test('le lunghezze si controllano davvero: con un osso cambiato la prova protesta', () => {
  const risolvi = F.risolvi;
  F.risolvi = (d, p) => { const f = risolvi(d, p); f.p.gomitoD = F.piu(f.p.gomitoD, [2, 0, 0]); return f; };
  try { assert.ok(regole(copia('squat-manubrio')).has('lunghezze')); } finally { F.risolvi = risolvi; }
});

test('una posa fuori limite non si disegna', () => {
  const dati = copia('squat-manubrio');
  dati.pose.giu.ginocchio = 170;
  const li = F.linea(F.variante(dati));
  assert.throws(() => D.forme(li, 2.6, [0, 0, 10, 10]), /limiti/);
});

test('stile: solo ruoli già definiti, ogni classe disegnata ha la sua regola', () => {
  const stile = STILI_FIGURA.map(leggi).join(''), ruoli = new Set([...leggi('src/10-stile.css').matchAll(/--([\w-]+):/g)].map(m => m[1]));
  for (const m of stile.matchAll(/var\(--([\w-]+)\)/g)) assert.ok(ruoli.has(m[1]), m[1]);
  assert.equal(stile.replace(/\/\*[\s\S]*?\*\//g, '').match(/#[0-9a-f]{3,8}\b|rgb/i), null);
  for (const m of leggi('src/26-figura.js').matchAll(/fig-[a-z]+(-[a-z]+)*/g)) assert.ok(stile.includes('.' + m[0]), m[0]);
});

// ---------- capacità aggiunte al motore ----------
const errore = (d, chiave) => d.errori.find(e => e.chiave === chiave);
const disegna = (dati, k, t, vista) => { const li = F.linea(F.variante(dati, k, vista)), q = D.riquadro(dati, li.v.vista); return D.forme(li, t(li), q, k ? F.linea(F.variante(dati)) : null); };
const fine = (nome, quando = 1) => li => { const f = li.fasi.find(x => x.chiave === nome); return f.inizio + (f.fine - f.inizio) * quando - 1e-4; };

test('la presa si misura dalla maniZ della posa, anche per la mano sinistra', () => {
  const dati = copiaEsempio('appeso');
  dati.comune = { ...dati.comune, maniZ: 36 };
  assert.deepEqual(testo(controlla(dati)).filter(x => x.includes('presa')), []);
  dati.asimmetrico = true; dati.comune.sinistra = { maniZ: 34 };
  assert.deepEqual(testo(controlla(dati)).filter(x => x.includes('dalla presa')), []);
});

test('di lato il cavo passa davanti al corpo solo se mano e carrucola stanno dalla parte di chi guarda', () => {
  const ordine = z => {
    const dati = copia('curl-cavo-di-spalle');
    dati.attrezzi.find(a => a.tipo === 'cavo').z = z;
    const s = disegna(dati, null, fine('rotazione')), busto = s.indexOf('fig-busto'), cavo = s.indexOf('fig-cavo'), coscia = s.indexOf('fig-arto"', busto);
    return [cavo > busto, cavo > coscia];
  };
  assert.deepEqual(ordine(40), [true, true]);
  assert.deepEqual(ordine(0), [false, false]);
});

test('evidenza di un lato solo e di un pezzo della panca', () => {
  const rossi = s => (s.match(/fig-arto[^"]*fig-evid/g) || []), prima = copia('step-up'), dati = copia('step-up'), e = errore(dati, 'estensione-incompleta');
  Object.assign(errore(prima, 'estensione-incompleta'), { evidenza: ['coscia', 'gamba'] });
  Object.assign(e, { evidenza: ['cosciaD', 'gambaD'], trascina: ['tronco', 'braccio', 'avambraccio', 'testa', 'piede', 'cosciaS', 'gambaS'] });
  assert.deepEqual(testo(controlla(dati)), []);
  assert.ok(rossi(disegna(prima, e.chiave, fine('salita', 0.7))).some(x => x.includes('lontano')), 'senza lato si accendono tutte e due');
  assert.deepEqual(rossi(disegna(dati, e.chiave, fine('salita', 0.7))).filter(x => x.includes('lontano')), []);
  assert.equal(rossi(disegna(dati, e.chiave, fine('salita', 0.7))).length, 2);
  e.trascina = e.trascina.filter(k => k !== 'cosciaS');
  assert.ok(testo(controlla(dati)).some(x => x.includes('errore-puro: cosciaS')), 'l\'altro lato che si sposta va dichiarato');

  const panca = copia('curl-panca-inclinata'), accesi = () => (disegna(panca, 'panca-bassa', fine('discesa')).match(/fig-appoggio fig-evid/g) || []).length;
  errore(panca, 'panca-bassa').evidenza = ['attrezzo', 'braccio'];
  assert.equal(accesi(), 2);
  errore(panca, 'panca-bassa').evidenza = ['schienale', 'braccio'];
  assert.equal(accesi(), 1);
  assert.deepEqual(testo(controlla(panca)), []);

  const simmetrico = copia('squat-manubrio');
  simmetrico.errori[0].evidenza = ['cosciaD'];
  assert.ok(regole(simmetrico).has('dati'), 'il lato serve solo con asimmetrico');
  const senza = copia('squat-manubrio');
  senza.errori[0].evidenza = ['schienale'];
  assert.ok(regole(senza).has('dati'), 'schienale senza una panca cambiata');
});

test('piede: di fronte resta unito alla gamba, sul fianco si vede, sul dorso le dita sono ferme', () => {
  // di fronte, con il tallone alzato, una forma parte dalla caviglia e una dalla piega delle dita
  const dati = copia('calf-seduto'), alto = disegna(dati, 'punte-girate', fine('salita'));
  assert.equal((alto.match(/fig-arto fig-evid/g) || []).length, 4, 'due pezzi per piede');
  // sul fianco il piede è più largo della caviglia: una forma di traverso alla gamba
  const plank = ANIMAZIONI['side-plank'], f = F.risolvi(plank, F.linea(F.variante(plank)).posa(3)), quante = (disegna(plank, null, () => 3).match(/fig-arto/g) || []).length;
  assert.equal(quante, 2 * (2 + 2 + 2 + 1), 'gamba, coscia, due pezzi di piede, braccio, avambraccio e mano per lato');
  assert.ok(F.dista(f.p.avampiedeD, f.p.cavigliaD) > 10);
  // sul dorso
  const bulgaro = copia('squat-bulgaro'), li = F.linea(F.variante(bulgaro)), punti = Array.from({ length: 20 }, (_, i) => F.risolvi(bulgaro, li.posa(li.durata * i / 20)).p);
  for (const p of punti) {
    for (const k of ['avampiedeS', 'puntaS']) assert.ok(F.dista(p[k], punti[0][k]) < 0.01, k + ' fermo');
    assert.ok(Math.abs(p.avampiedeS[1] - F.DITA - 40) < 0.01 && Math.abs(p.puntaS[1] - F.DITA - 40) < 0.01, 'dita sul piano');
  }
  assert.ok(Math.max(...punti.map(p => p.cavigliaS[1])) - Math.min(...punti.map(p => p.cavigliaS[1])) > 4, 'la caviglia si muove');
  bulgaro.attrezzi[0].y = 36; bulgaro.errori = [];
  assert.ok(testo(controlla(bulgaro)).some(x => x.includes('il dorso del piede S non poggia')));
});

test('il ginocchio oltre la linea dritta: solo negli errori, fino a 8 gradi', () => {
  const conErrore = g => { const d = copia('stacco-gambe-tese'), e = errore(d, 'ginocchia-bloccate'); Object.assign(e, { mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: -5 }], pose: { su: { caviglia: -5, ginocchio: g, anca: -1 }, mezzo: { caviglia: -11, ginocchio: g, anca: 34 }, giu: { caviglia: -16, ginocchio: g, anca: 81 } } }); return d; };
  assert.deepEqual(testo(controlla(conErrore(-7))), []);
  assert.ok(controlla(conErrore(-10)).some(x => x.variante === 'ginocchia-bloccate' && x.regola === 'limiti'), 'oltre gli 8 gradi no');
  const giusto = copia('stacco-gambe-tese');
  giusto.pose.su.ginocchio = -4;
  assert.ok(controlla(giusto).some(x => x.variante === 'corretto' && x.regola === 'limiti'), 'nel corretto il limite resta la linea dritta');
  const f = F.risolvi({}, { ginocchio: -7 }), g = F.risolvi({}, { ginocchio: 7 });
  assert.ok(Math.abs(f.ang.ginocchioD + 7) < 0.01 && Math.abs(f.ang.ginocchioS + 7) < 0.01);
  const via = x => F.punto(F.meno(x.p.ginocchioD, F.fra(x.p.ancaD, x.p.cavigliaD, 0.5)), [1, 0, 0]);
  assert.ok(via(f) < -1 && via(g) > 1, 'il ginocchio sta dietro la linea anca-caviglia');
  // nella pressa il carrello va dove lo porta il ginocchio scritto nella posa
  const pressa = copia('pressa');
  Object.assign(errore(pressa, 'ginocchia-bloccate'), { mostra: [{ tipo: 'angolo', nome: 'ginocchio', max: -5 }], pose: { giu: { ginocchio: 79 }, su: { ginocchio: -7 } } });
  assert.deepEqual(testo(controlla(pressa)), []);
});

test('la sagoma del busto segue le spalle, il petto sale da supini con le scapole vicine', () => {
  const cima = scapole => F.stazioniBusto(F.risolvi({}, { scapole }), 'fronte')[8][0][1];
  assert.ok(cima(21) > cima(0) + 6 && cima(-10) < cima(0) - 2);
  const petto = (tronco, protrazione) => F.stazioniBusto(F.risolvi({ ancora: { tipo: 'bacino', x: 0, y: 52 }, gambe: 'libere' }, { tronco, protrazione }), 'lato')[5][3] * F.H;
  assert.ok(petto(-90, -16) - petto(-90, 0) > 2 && petto(-90, -16) - petto(-90, 0) <= 3.01);
  assert.ok(Math.abs(petto(0, -16) - petto(0, 0)) < 0.01, 'in piedi non cambia');
  assert.ok(disegna(ANIMAZIONI['lento-avanti-manubri'], 'spalle-bloccate', fine(errore(ANIMAZIONI['lento-avanti-manubri'], 'spalle-bloccate').fase)).includes('fig-tratto-evid'), 'la schiena alta si accende anche di fronte');
});

// ---------- nella pagina ----------
test('montaggio: comandi, riduci movimento, fuori vista, spegnimento', async t => {
  let chromium;
  try { ({ chromium } = await import(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright/index.mjs')); }
  catch { assert.fail('Playwright non trovato: indicarlo con PLAYWRIGHT=/percorso/index.mjs'); }
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  t.after(() => browser.close());
  const apri = async opzioni => {
    const p = await browser.newPage({ viewport: { width: 360, height: 640 }, ...opzioni });
    p.guasti = [];
    p.on('pageerror', e => p.guasti.push(e.message));
    await p.setContent(`<!doctype html><html lang="it"><style>${leggi('src/10-stile.css').replace(/@font-face[^}]*\}/g, '')}${STILI_FIGURA.map(leggi).join('')}</style><body><div id="q"></div></body></html>`);
    for (const f of FILE_FIGURA()) await p.addScriptTag({ content: leggi('src/' + f) });
    await p.evaluate(() => { window.cambi = []; window.q = document.getElementById('q'); window.f = montaFigura(q, 'squat-manubrio', { quandoCambia: s => cambi.push(s) }); });
    return p;
  };
  const disegno = p => p.evaluate(() => q.querySelector('.figura-svg').innerHTML);
  const siMuove = async p => { const a = await disegno(p); await p.waitForTimeout(250); return a !== await disegno(p); };

  const p = await apri({});
  assert.equal(await p.evaluate(() => q.innerText.split('\n')[0]), 'Corretto');
  assert.ok(await siMuove(p), 'parte in moto');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sta nella larghezza');
  await p.evaluate(() => f.pausa());
  assert.equal(await siMuove(p), false);
  await p.evaluate(() => f.vai('fondo'));
  assert.deepEqual(await p.evaluate(() => f.stato()), { variante: 'corretto', fase: 'fondo', inMoto: false });
  await p.evaluate(() => f.errore('talloni-su'));
  assert.equal(await p.evaluate(() => q.innerText.split('\n')[0]), 'Errore: talloni che si alzano');
  assert.ok((await disegno(p)).includes('fig-fantasma'), 'la posa giusta resta tratteggiata');
  assert.equal((await p.evaluate(() => f.stato())).variante, 'talloni-su');
  // un passo con una vista sua: la figura cambia punto di vista e lo dice, poi torna
  await p.evaluate(() => { f.smonta(); window.f = montaFigura(q, 'alzate-laterali', {}); f.corretto(); f.vai('piano'); });
  assert.equal(await p.evaluate(() => q.querySelector('.figura-vista').textContent), 'dall\'alto');
  assert.deepEqual(await p.evaluate(() => f.stato()), { variante: 'corretto', fase: 'arrivo', inMoto: false });
  await p.evaluate(() => f.vai('arrivo'));
  assert.equal(await p.evaluate(() => q.querySelector('.figura-vista').textContent), 'di fronte');
  await p.evaluate(() => { f.smonta(); window.f = montaFigura(q, 'squat-manubrio', { quandoCambia: s => cambi.push(s) }); });
  await p.evaluate(() => { f.corretto(); f.avvia(); });
  assert.ok(await siMuove(p));
  await p.evaluate(() => { q.style.marginTop = '3000px'; });
  await p.waitForTimeout(200);
  assert.equal(await siMuove(p), false, 'fuori vista è ferma');
  await p.evaluate(() => { q.style.marginTop = '0'; });
  await p.waitForTimeout(200);
  assert.ok(await siMuove(p), 'tornata in vista riparte');
  assert.ok(await p.evaluate(() => cambi.length > 3));
  await p.evaluate(() => f.smonta());
  assert.equal(await p.evaluate(() => q.children.length), 0);
  assert.equal(await p.evaluate(() => { const g = montaFigura(q, 'non-esiste'); g.avvia(); return q.innerText; }), 'Figura non disponibile');
  assert.deepEqual(p.guasti, []);

  const r = await apri({ reducedMotion: 'reduce' });
  assert.deepEqual(await r.evaluate(() => f.stato()), { variante: 'corretto', fase: 'fondo', inMoto: false });
  assert.equal(await siMuove(r), false, 'con riduci movimento è ferma');
  await r.evaluate(() => f.avvia());
  assert.ok(await siMuove(r), 'ma si muove se lo si chiede');
  assert.deepEqual(r.guasti, []);
});
