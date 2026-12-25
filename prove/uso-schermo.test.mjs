// Prove a schermo dei percorsi d'uso che attraversano più schermate: partire a metà settimana, seguire il piano, chiudere una seduta a metà, importare una
// settimana, ripristinare una combo, creare un alimento che manca, tornare a un elenco; e la seduta su schermi stretti o con caratteri grandi.
// Con IMMAGINI=/una/cartella salva le schermate. Dati finti, orologio fermo.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { INDIRIZZO, finche, pausa, senzaAvvio, vai, finestraChiusa, finestraAperta, nuovoContesto, composta, svuotaAvvisi } from './banco.mjs';

const VENERDI = new Date(2026, 11, 18, 10, 0, 0), SABATO = new Date(2026, 11, 19, 10, 0, 0);
const TEMI = (process.env.TEMI || 'chiaro,scuro').split(',');
async function app({ largo = 360, alto = 800, quando = VENERDI, tema = 'chiaro', gira = false } = {}) {
  const contesto = await nuovoContesto({ viewport: { width: largo, height: alto }, colorScheme: tema === 'scuro' ? 'dark' : 'light', reducedMotion: 'reduce', acceptDownloads: true }), p = await contesto.newPage(), errori = [];
  p.on('pageerror', e => errori.push(String(e))); p.on('console', m => { if (m.type() === 'error') errori.push(m.text()); });
  p.setDefaultTimeout(6000);
  if (gira) await p.clock.install({ time: quando }); else await p.clock.setFixedTime(quando);
  await p.goto(INDIRIZZO, { waitUntil: 'domcontentloaded' }); await p.mouse.click(5, 5); await senzaAvvio(p);
  const testo = s => p.evaluate(x => { const e = document.querySelector(x); return e && e.textContent.replace(/\u00a0/g, ' '); }, s);
  const foto = async nome => { await svuotaAvvisi(p); await p.evaluate(() => document.fonts.ready); if (process.env.IMMAGINI) await p.screenshot({ path: path.join(process.env.IMMAGINI, `${nome}-${largo}-${tema}.png`) }); };
  return { p, testo, foto, fine: async () => { await contesto.close(); assert.deepEqual(errori, []); } };
}
const profilo = p => p.evaluate(() => { Object.assign(D.profilo, { sesso: 'M', eta: 40, altezza: 178, peso: 88 }); D.modificati.profilo = 1; salva(); disegna(); });
const numeri = t => [...t.matchAll(/\d[\d.]*/g)].map(m => Number(m[0].replaceAll('.', '')));
const vaiSenzaAprire = async (p, dove) => { await p.evaluate(d => vaiA(d), dove); await finche(p, d => mostrata === d, dove); };

for (const tema of TEMI) {
  test(`partenza di venerdì: Cibo, Oggi, Palestra e Percorso contano dalla partenza e lo dicono (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ quando: SABATO, tema });
    await profilo(p);
    await p.evaluate(() => { D.percorso.inizio = '2026-12-18'; salva(); disegna(); });
    const atteso = await p.evaluate(() => { const o = ['2026-12-18', '2026-12-19', '2026-12-20'].map(d => obiettivoGiorno(D, d).kcal); return [Math.round(o.reduce((a, b) => a + b) / 3), Math.round(obiettivoGiorno(D, '2026-12-17').kcal)]; });
    await vaiSenzaAprire(p, 'cibo');
    const risposta = await testo('#cibo-risposta');
    assert.equal(numeri(risposta.match(/Obiettivo medio [\d.]+/)[0])[0], atteso[0], 'la media dei soli giorni dalla partenza');
    assert.match(risposta, /Conta dalla partenza: 3 giorni/);
    await p.evaluate(() => { ciboGiorno = 'lun'; disegna(); });
    assert.match(await testo('.cibo-giorno-corpo .cibo-numeri li'), /prima della partenza/); assert.match(await testo('#cibo-giorno-lun'), /prima$/);
    await composta(p, 'cibo, partenza a metà'); await foto('01-cibo-partenza');
    // l'istruzione per l'assistente chiede una settimana normale: tre sedute su sette giorni
    const [chiede, normale] = await p.evaluate(() => [ciboIstruzione('settimana', D, giorno()).match(/In media circa ([\d.]+)/)[1], numero(GIORNI_SETTIMANA.reduce((n, _, i) => n + obiettivoGiorno(D, piuGiorni('2026-12-21', i)).kcal, 0) / 7, 0)]);
    assert.equal(chiede, normale);
    await vaiSenzaAprire(p, '');
    await p.click('#oggi-g-gio');
    assert.match(await testo('#oggi-numeri'), /^0 kcal, prima della partenza$/);
    for (const x of ['colazione', 'spuntino1', 'pranzo', 'spuntino2', 'cena']) await p.click('#oggi-segna-' + x);
    assert.match(await testo('#oggi-frase'), /^Giovedì 17: [\d.]+ kcal, prima della partenza\.$/);
    assert.match(await p.getAttribute('#oggi-g-gio', 'aria-label'), /completo, prima della partenza/);
    await composta(p, 'giorno prima della partenza'); await foto('02-oggi-prima');
    await vaiSenzaAprire(p, 'palestra'); assert.equal(await testo('#pal-settimana .sezione-riassunto'), '0 di 1', 'in calendario c\'era solo venerdì');
    await vaiSenzaAprire(p, 'percorso'); assert.match(await p.getAttribute('#perc-tappa-1', 'aria-label'), /dal 18 dicembre 2026/);
    assert.equal(await p.evaluate(() => riassuntoTappa(D, 1, giorno()).registro.giorni), 1, 'il registro della tappa parte da venerdì');
    await fine();
  });

  test(`chi mangia come da piano non legge "sotto": stesse parole in Oggi, Cibo e Percorso (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ quando: SABATO, tema });
    await profilo(p);
    // un piano poco sotto l'obiettivo, tutti i giorni: quattro pasti da 0 e uno da 93% dell'obiettivo
    const semina = quota => p.evaluate(q => {
      D.percorso.inizio = '2026-12-07'; const c = k => ({ kcal: k, p: 90, c: 150, g: 50, fibre: 26, sale: 4 });
      const o = obiettivoGiorno(D, '2026-12-17').kcal;
      D.combo = [controllaRecord('combo', { id: 'z', nome: 'Finto zero', tipo: 'spuntino', stima: { kcal: 0, p: 0, c: 0, g: 0, fibre: 0, sale: 0 }, modificato: 2 }), controllaRecord('combo', { id: 'g', nome: 'Finto giorno', tipo: 'libero', stima: c(o * q), modificato: 2 }), controllaRecord('combo', { id: 'gs', nome: 'Finto giorno di seduta', tipo: 'libero', stima: c((o + 300) * q), modificato: 2 })];
      D.settimana = Object.fromEntries(GIORNI_SETTIMANA.map(g => [g, { colazione: 'z', spuntino1: 'z', pranzo: ['lun', 'mer', 'ven'].includes(g) ? 'gs' : 'g', spuntino2: 'z', cena: 'z' }]));
      D.giorni = {};
      for (let i = 0; i < 12; i++) { const d = piuGiorni('2026-12-07', i); D.giorni[d] = { pasti: Object.fromEntries(PASTI_GIORNO.map(x => [x, fotografaPasto(D, d, x, { stato: 'piano' })])), allenamento: ['lun', 'mer', 'ven'].includes(giornoSettimana(d)), peso: null, vita: null, modificato: 1 }; }
      oggiScelto = null; salva(); disegna();
    }, quota);
    await semina(.93);
    const stati = () => p.evaluate(() => ['lun', 'mar', 'mer', 'gio', 'ven'].map(g => document.getElementById('oggi-g-' + g).getAttribute('aria-label').split(': ')[1]));
    assert.deepEqual(await stati(), Array(5).fill('completo, in linea'));
    await p.click('#oggi-g-gio'); assert.match(await testo('#oggi-frase'), /in linea con l'obiettivo\.$/); await foto('03-oggi-in-linea');
    await vaiSenzaAprire(p, 'cibo'); assert.match(await testo('#cibo-risposta'), /in linea con l'obiettivo/); assert.doesNotMatch(await testo('#cibo-risposta'), /aggiungi/); await foto('04-cibo-in-linea');
    await vaiSenzaAprire(p, 'percorso'); await p.click('#perc-tappa-1'); await finestraAperta(p); assert.match(await testo('#perc-dettaglio'), /7 giorni completi su 7, in linea con l'obiettivo/); await p.keyboard.press('Escape'); await finestraChiusa(p);
    // un piano scarso: la giornata resta "come da piano", e Cibo dice quanto aggiungere
    await semina(.85); await vaiSenzaAprire(p, '');
    const basso = 'completo, come da piano, sotto il minimo'; assert.deepEqual(await stati(), ['completo, come da piano', basso, 'completo, come da piano', basso, 'completo, come da piano']);
    await p.click('#oggi-g-gio'); assert.match(await testo('#oggi-frase'), /come da piano, sotto il minimo\.$/);
    await vaiSenzaAprire(p, 'cibo'); assert.match(await testo('#cibo-risposta'), /sotto l'obiettivo.*aggiungi (circa )?\d+ kcal al giorno/); await foto('05-cibo-scarso');
    await fine();
  });

  test(`dalla scheda aperta durante la seduta: l'ultimo carico c'è già, e si torna alla seduta (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ tema });
    await p.evaluate(() => palInizia('seduta-a', false)); await finche(p, () => document.getElementById('pal-fatta'));
    await p.fill('.pal-contatore >> nth=0 >> input', '16'); await p.fill('.pal-contatore >> nth=1 >> input', '12'); await p.click('#pal-fatta'); await p.click('#pal-fatta');
    await p.click('#pal-scheda'); await finche(p, () => document.getElementById('pal-carico'));
    assert.equal(await testo('#pal-ultimo'), '16 kg x 12, 2 serie oggi');
    assert.deepEqual([await p.locator('#pal-segna').count(), await testo('#pal-torna-seduta')], [0, 'Torna alla seduta']);
    await composta(p, 'scheda con la seduta in corso'); await foto('06-scheda-in-seduta');
    await p.click('#pal-torna-seduta'); await finche(p, () => location.hash === '#palestra/seduta');
    await vaiSenzaAprire(p, 'palestra'); assert.match(await testo('#pal-apri-squat-manubrio') || await p.evaluate(() => { palFiltro.testo = 'squat con man'; disegna(); return document.getElementById('pal-apri-squat-manubrio').textContent; }), /Ultimo 16 kg x 12, 2 serie oggi/);
    await fine();
  });

  test(`importare una settimana: quella in uso resta, l'anteprima dice i vuoti, "Metti in uso" è un gesto a parte (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ tema });
    await vai(p, 'cibo');
    const uso = () => p.evaluate(() => JSON.stringify([D.settimana, D.settimanaInUso, D.modificati.settimana])), prima = await uso();
    await p.click('#cibo-incolla'); await finestraAperta(p);
    await p.fill('#cibo-incollato', JSON.stringify({ tipo: 'bis-importazione', versione: 1, nomeSettimana: 'Due pasti', combo: [{ id: 'x', nome: 'Pasto finto', tipo: 'libero', ingredienti: [], stima: { kcal: 700, p: 30, c: 80, g: 25, fibre: 5, sale: 2 } }], settimana: { lun: { pranzo: 'x' }, mar: { cena: 'x' } } }));
    await p.click('#cibo-controlla');
    assert.match(await testo('#cibo-settimana-arriva'), /^La settimana in uso non cambia\. "Due pasti" va fra le settimane salvate, con 33 pasti vuoti su 35\./);
    assert.equal(await testo('#cibo-esito'), 'Entrano 2 voci.');
    await composta(p, 'anteprima di una settimana'); await foto('07-anteprima');
    await Promise.all([p.waitForEvent('download'), p.click('#cibo-conferma')]); await finestraChiusa(p);
    assert.equal(await uso(), prima, 'importare non mette in uso');
    const id = await p.evaluate(() => D.settimane.find(s => s.nome === 'Due pasti').id);
    assert.equal(await testo('#piani-usa-' + id), 'Metti in uso');
    assert.equal(await p.evaluate(i => { const r = document.getElementById('piani-usa-' + i).getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }, id), true, 'il passo dopo è a vista');
    await composta(p, 'settimana importata'); await foto('08-importata');
    await p.click('#piani-usa-' + id); assert.deepEqual(await p.evaluate(() => [D.settimanaInUso, vivi(D.settimane).length]), [id, 2]);
    await fine();
  });

  test(`una combo eliminata e ripristinata torna nei suoi posti, se sono ancora vuoti (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ tema });
    await vai(p, 'cibo');
    const colazioni = () => p.evaluate(() => ['lun', 'ven'].map(g => D.settimana[g].colazione || null)), id = 'es-col-uova-patate', quante = await p.evaluate(() => D.settimane.length);
    const elimina = async () => { await p.click('#cibo-tipo-colazione'); await p.click('#cibo-combo-' + id); await finestraAperta(p); };
    await elimina(); assert.match(await testo('.cibo-coda'), /lunedì a colazione, venerdì a colazione/);
    await p.evaluate(() => document.querySelector('.cibo-coda').scrollIntoView()); await foto('09-elimina');
    await p.click('#cibo-elimina'); await finestraChiusa(p);
    assert.deepEqual([await colazioni(), await p.evaluate(() => D.settimane.length)], [[null, null], quante], 'nessuna copia della settimana che nessuno ha chiesto');
    await svuotaAvvisi(p); await p.click('#piani-ripristina-' + id); assert.deepEqual(await colazioni(), [id, id]); await svuotaAvvisi(p);
    assert.equal(await p.evaluate(i => 'tolta' in D.combo.find(c => c.id === i), id), false);
    // un posto riempito nel frattempo resta com'è
    await elimina(); await p.click('#cibo-elimina'); await finestraChiusa(p);
    const altra = await p.evaluate(() => { const c = comboProponibili(D, 'colazione')[0].id; ciboCambiaPasto('lun', 'colazione', c); return c; }); await svuotaAvvisi(p);
    await p.click('#piani-ripristina-' + id); assert.deepEqual(await colazioni(), [altra, id]);
    await fine();
  });

  test(`un alimento che manca si crea da dove si è, e ciò che si stava scrivendo resta (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ tema });
    const riempi = async nome => { await composta(p, 'alimento sopra ' + nome); for (const [k, v] of [['kcal', '60'], ['g', '3'], ['c', '5'], ['fibre', '0'], ['p', '4'], ['sale', '0,1']]) await p.fill(`dialog:last-of-type [data-campo="per100.${k}"]`, v); };
    // Oggi, a modo mio
    await p.click('#oggi-apri-colazione'); await finestraAperta(p); await p.click('#oggi-mio');
    await p.fill('.oggi-voce input >> nth=0', '77'); const voci = await p.locator('.oggi-voce').count();
    await p.click('#oggi-aggiungi'); await p.fill('#oggi-cerca', 'yogurt finto'); await composta(p, 'alimento che manca'); await foto('10-manca');
    await p.click('#cibo-crea-qui'); await finche(p, () => document.querySelectorAll('dialog[open]').length === 2);
    assert.equal(await p.inputValue('dialog:last-of-type [data-campo="nome"]'), 'Yogurt finto');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('dialog:last-of-type [data-campo^="per100."]')].map(c => c.dataset.campo.slice(7))), ['kcal', 'g', 'c', 'fibre', 'p', 'sale'], 'l\'ordine delle etichette');
    await riempi('il pasto'); await foto('11-crea');
    await p.click('#cibo-salva-qui'); await finche(p, () => document.querySelectorAll('dialog[open]').length === 1);
    assert.deepEqual([await p.locator('.oggi-voce').count(), await p.inputValue('.oggi-voce input >> nth=0')], [voci + 1, '77']); assert.match(await testo('.oggi-voce:last-child'), /Yogurt finto/);
    await p.click('#oggi-salva-pasto'); await finestraChiusa(p);
    assert.equal(await p.evaluate(() => { const v = D.giorni[giorno()].pasti.colazione.voci; return v[0].grammi === 77 && D.alimenti.find(a => a.id === v.at(-1).alimento).nome === 'Yogurt finto'; }), true);
    // o si segna a stima, con il nome già scritto
    await p.click('#oggi-apri-pranzo'); await finestraAperta(p); await p.click('#oggi-mio'); await p.click('#oggi-aggiungi'); await p.fill('#oggi-cerca', 'torta finta'); await p.click('#oggi-cerca-stima');
    assert.deepEqual([await p.inputValue('#oggi-libera-nome'), await p.evaluate(() => document.activeElement.id)], ['torta finta', 'oggi-libera-kcal']);
    await p.fill('#oggi-libera-kcal', '300'); await p.click('#oggi-salva-pasto'); await finestraChiusa(p); await svuotaAvvisi(p);
    // Cibo, combo nuova
    await vai(p, 'cibo'); assert.match(await testo('#cibo-trovati li'), /Yogurt finto/, 'l\'ultimo creato si vede subito');
    await p.click('#cibo-nuova-combo'); await finestraAperta(p); await p.fill('#cibo-campo-nome', 'Combo finta'); await p.fill('#cibo-ingrediente', 'kiwi finto'); await p.click('#cibo-crea-qui');
    await finche(p, () => document.querySelectorAll('dialog[open]').length === 2); await riempi('la combo'); await p.click('#cibo-salva-qui'); await finche(p, () => document.querySelectorAll('dialog[open]').length === 1);
    assert.deepEqual([await p.inputValue('#cibo-campo-nome'), await p.locator('#cibo-ingredienti li').count()], ['Combo finta', 1]);
    await p.click('#cibo-salva'); await finestraChiusa(p); assert.equal(await p.evaluate(() => D.combo.at(-1).ingredienti.length), 1);
    await fine();
  });

  test(`esercizi: ricerca per muscolo e nome comune, filtri fermi, e tornando l'elenco è dov'era (${tema})`, async () => {
    const { p, foto, fine } = await app({ tema });
    await vaiSenzaAprire(p, 'palestra'); await p.evaluate(() => { document.getElementById('pal-catalogo').open = true; });
    const nomi = () => p.evaluate(() => [...document.querySelectorAll('#pal-cat-elenco .pal-nome')].map(e => e.textContent)), filtri = () => p.evaluate(() => [...document.querySelectorAll('.pal-gruppi button')].map(e => e.textContent));
    for (const [cerca, trova] of [['bicipiti', 'Curl con manubri'], ['pettorali', 'Panca con manubri'], ['dorsali', 'Lat machine'], ['addominali', 'Plank'], ['quadricipiti', 'Squat con manubrio'], ['push up', 'Piegamenti sulle braccia'], ['leg press', 'Pressa'], ['cavi', 'Pulley basso']]) {
      await p.fill('#pal-cat-cerca', cerca); if (await p.isVisible('#pal-cat-altri')) await p.click('#pal-cat-altri');
      assert.ok((await nomi()).includes(trova), cerca + ': ' + (await nomi()).join(', '));
    }
    await p.fill('#pal-cat-cerca', 'bicipiti'); await p.evaluate(() => document.getElementById('pal-catalogo').scrollIntoView()); await foto('12-bicipiti');
    await p.fill('#pal-cat-cerca', '');
    const ordine = await filtri(); await p.click('#pal-cat-gruppo-petto'); await p.click('#pal-cat-elenco li:last-child a >> nth=0', { trial: true });
    const y = await p.evaluate(() => { document.getElementById('pal-cat-elenco').scrollIntoView(); return Math.round(scrollY); }); assert.ok(y > 100);
    await p.click('#pal-cat-elenco li:nth-child(2) a'); await finche(p, () => document.getElementById('pal-carico')); assert.equal(await p.evaluate(() => scrollY), 0);
    await p.click('#indietro'); await finche(p, () => document.getElementById('pal-cat-elenco'));
    assert.deepEqual([await p.evaluate(() => Math.round(scrollY)), await filtri(), await p.getAttribute('#pal-cat-gruppo-petto', 'aria-pressed')], [y, ordine, 'true']);
    await p.evaluate(() => palSegnaSerie('croci-manubri', 10, 12)); assert.deepEqual(await filtri(), ordine, 'segnare una serie non sposta i filtri');
    await p.click('#vai-palestra'); assert.equal(await p.evaluate(() => scrollY), 0, 'dalla barra si parte dall\'alto');
    await fine();
  });

  test(`la seduta si termina in un tocco da qualunque esercizio, e la conferma dice che cosa si salva (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ tema, gira: true });
    await p.evaluate(() => palInizia('seduta-a', false)); await finche(p, () => document.getElementById('pal-fatta'));
    for (let i = 0; i < 7; i++) { assert.equal(await p.evaluate(() => { const b = document.getElementById('pal-chiudi'), r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), true, 'esercizio ' + (i + 1)); await p.click('#pal-dopo'); }
    assert.equal(await p.locator('#pal-chiudi').count(), 0, 'in fondo c\'è già il suo pulsante');
    await p.evaluate(() => palVai(0)); await p.fill('.pal-contatore >> nth=0 >> input', '16'); await p.click('#pal-fatta');
    await p.click('#pal-chiudi'); await finestraAperta(p);
    assert.match(await testo('dialog'), /Nel diario va 1 serie: Squat con manubrio 1 di 2\.Non fatti: Panca con manubri/); await composta(p, 'conferma'); await foto('13-termina');
    await p.click('.foglio-chiudi'); await finestraChiusa(p); assert.equal(await p.evaluate(() => !!D.sedutaInCorso), true, 'chiudere il foglio non chiude la seduta');
    // anche dalla schermata Palestra
    await vaiSenzaAprire(p, 'palestra'); await composta(p, 'palestra con la seduta in corso'); await foto('14-palestra-in-corso');
    await p.click('#pal-chiudi-qui'); await finestraAperta(p); await p.click('#pal-chiudi-si'); await finche(p, () => document.getElementById('pal-esito'));
    assert.deepEqual(await p.evaluate(() => [D.sedutaInCorso, D.allenamenti.map(a => a.serie.length)]), [null, [1]]);
    // senza serie non si salva nulla per sbaglio; si può abbandonare
    await p.evaluate(() => palInizia('seduta-b', false)); await finche(p, () => document.getElementById('pal-fatta')); await p.click('#pal-chiudi'); await finestraAperta(p);
    await p.click('#pal-chiudi-si'); assert.match(await testo('#pal-chiudi-cardio-errore'), /Non c'è nulla/); await p.click('#pal-chiudi-abbandona'); await finche(p, () => location.hash === '#palestra' && !D.sedutaInCorso);
    assert.equal(await p.evaluate(() => D.allenamenti.length), 1);
    // dopo l'ultima serie il recupero non parte, anche se un esercizio è stato saltato; il cronometro della tenuta conta
    await p.evaluate(() => { document.getElementById('avvisi').replaceChildren(); palInizia('seduta-a', false); }); await finche(p, () => document.getElementById('pal-fatta'));
    await p.click('#pal-salta'); assert.equal(await p.locator('.pal-saltata').count(), 1);
    await p.evaluate(() => { const c = palInCorso(); for (const e of c.esercizi.slice(1, 6)) for (let n = 1; n <= e.serie; n++) c.serie.push({ esercizio: e.esercizio, n, carico: 5, rip: 12, riserva: 3 }); palVai(6); });
    await p.click('#pal-cronometro'); await p.clock.fastForward(23000); await finche(p, () => Number(document.querySelector('.pal-contatore input').value) >= 23); await p.click('#pal-cronometro'); await foto('15-cronometro');
    await p.click('#pal-fatta'); assert.equal(await p.locator('#pal-recupero').count(), 1); await p.click('#pal-fatta'); assert.equal(await p.locator('#pal-recupero').count(), 0);
    await fine();
  });

  test(`accanto al carico c'è scritto che cosa si conta, e "per lato" dove serve (${tema})`, async () => {
    const { p, testo, foto, fine } = await app({ tema });
    const casi = [['affondo', 'Carico' + 'kg per manubrio', 'Ripetizioni' + 'per lato'], ['panca-bilanciere', 'Carico' + 'kg sul bilanciere, compresa la sbarra', 'Ripetizioni'], ['pressa', 'Carico' + 'kg alla macchina', 'Ripetizioni'], ['side-plank', null, 'Secondi' + 'a corpo libero, per lato']];
    for (const [id, carico, rip] of casi) {
      await vai(p, 'palestra/' + id); const riga = await testo('#pal-unita');
      await p.click('#pal-segna'); await finestraAperta(p);
      assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('dialog .pal-contatore label')].map(l => l.textContent)), [carico, rip].filter(Boolean), id);
      if (carico) assert.ok(riga.toLowerCase().includes(carico.slice(6)), riga);
      await composta(p, 'registro ' + id); await foto('16-segna-' + id);
      if (id === 'panca-bilanciere') { await p.click('dialog [aria-label="Più: Carico"]'); assert.equal(await p.inputValue('#pal-rapido-carico'), '20', 'si parte da un valore comune'); await p.click('dialog [aria-label="Più: Carico"]'); assert.equal(await p.inputValue('#pal-rapido-carico'), '22,5'); }
      await p.click('.foglio-chiudi'); await finestraChiusa(p); await svuotaAvvisi(p);
    }
    await fine();
  });

  test(`con un accento rosso l'errore non è rosso: ha il colore del testo, la parola e un bordo più spesso (${tema})`, async () => {
    const { p, foto, fine } = await app({ tema });
    await p.evaluate(() => { D.imp.ambienti = { cibo: 'madia', palestra: 'ripresa', percorso: null }; salva(); palInizia('seduta-a', false); }); await finche(p, () => document.getElementById('pal-fatta'));
    await p.click('#pal-fatta');
    const [errore, testo, detto, bordo, accento] = await p.evaluate(() => { const e = document.querySelector('.pal-contatore .errore:not(:empty)'), c = document.querySelector('.casella[aria-invalid="true"]'); return [getComputedStyle(e).color, getComputedStyle(document.body).color, getComputedStyle(e, '::before').content, getComputedStyle(c).borderTopWidth, getComputedStyle(document.getElementById('pal-fatta')).backgroundColor]; });
    assert.deepEqual([errore, detto, bordo], [testo, '"Errore: "', '4px']); assert.notEqual(accento, errore); await composta(p, 'errore in Ripresa'); await foto('20-errore-ripresa');
    await fine();
  });

  for (const [largo, alto, caratteri] of [[320, 640, 100], [320, 640, 150], [360, 640, 150], [360, 800, 100]]) test(`seduta a ${largo} x ${alto}, caratteri al ${caratteri}%: niente si accavalla e "Fatta" non copre i campi (${tema})`, async () => {
    const { p, foto, fine } = await app({ largo, alto, tema });
    await p.evaluate(v => { document.documentElement.style.fontSize = v + '%'; }, caratteri);
    // nessun campo sotto la barra d'azione, nessun pezzo della barra sopra un altro
    const guasti = () => p.evaluate(() => {
      const r = e => e.getBoundingClientRect(), barra = document.querySelector('.pal-azione'), sopra = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, esce = [];
      for (const e of document.querySelectorAll('.pal-modulo input, .pal-modulo button, .pal-modulo label')) if (sopra(r(e), r(barra))) esce.push('coperto: ' + (e.id || e.textContent));
      const pezzi = [...document.querySelectorAll('.pal-recupero > *, #pal-fatta')].filter(e => r(e).width > 2);
      for (const a of pezzi) for (const b of pezzi) if (a !== b && a.compareDocumentPosition(b) & 4 && sopra(r(a), r(b))) esce.push('accavallati: ' + a.textContent + ' e ' + b.textContent);
      return esce;
    });
    await p.evaluate(() => palInizia('seduta-a', false)); await finche(p, () => document.getElementById('pal-fatta')); await pausa(60);
    assert.deepEqual(await guasti(), []); await composta(p, 'prima serie'); await foto('17-seduta-' + alto + '-' + caratteri);
    await p.fill('.pal-contatore >> nth=0 >> input', '112,5'); await p.click('#pal-fatta'); await pausa(60);
    assert.deepEqual(await guasti(), []); await composta(p, 'recupero'); await foto('18-recupero-' + alto + '-' + caratteri);
    if (caratteri === 100) assert.ok(await p.evaluate(() => document.getElementById('pal-recupero').getBoundingClientRect().height) < 60, 'il recupero sta su una riga');
    assert.equal(await p.locator('.pal-mini').count(), caratteri === 150 ? 0 : 1, 'con i caratteri grandi la figura lascia il posto ai campi');
    // un esercizio con il bilanciere ha l'unità più lunga
    await p.evaluate(() => palVai(3)); await pausa(60); assert.deepEqual(await guasti(), []); await foto('19-bilanciere-' + alto + '-' + caratteri);
    await fine();
  });
}
