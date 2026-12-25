// Prove a schermo della PALESTRA: schermata, catalogo, scheda con figura, pacchetto personale (finto), seduta guidata, recupero, diario.
// L'orologio della pagina è finto e parte da un lunedì: così "oggi", i giorni della settimana e il recupero non dipendono da quando si prova.
import assert from 'node:assert/strict';
import { giri, INDIRIZZO, pausa, finche, senzaAvvio, apri, vai, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, composta } from './banco.mjs';

const LUNEDI = new Date(2026, 11, 21, 18, 0, 0);
const FOTO = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';
const PACCO = {
  nome: 'Finto', schede: { 'squat-manubrio': {
    dettagli: [{ passo: 'discesa', perche: 'Primo capoverso di prova.\nSecondo capoverso.', riferimenti: 'Libro finto p. 1' }],
    teoria: [{ titolo: 'Titolo di prova', sintesi: 'Una riga.', testo: 'Testo di prova.', riferimenti: '' }, { titolo: 'Solo sintesi', sintesi: 'Altra riga.', testo: '', riferimenti: '' }],
    foto: [{ id: 'f1', passo: 'discesa', etichetta: 'corretto', didascalia: 'Foto giusta', riferimenti: 'p. 2' }, { id: 'f2', passo: 'discesa', etichetta: 'errore', didascalia: 'Foto sbagliata', riferimenti: '' },
      { id: 'f3', passo: null, etichetta: 'neutra', didascalia: 'Foto generale', riferimenti: '' }, { id: 'manca', passo: null, etichetta: 'neutra', didascalia: 'Senza immagine', riferimenti: '' }]
  } }, immagini: { f1: FOTO, f2: FOTO, f3: FOTO }
};
const testi = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.textContent), sel);
const testo = async (p, sel) => (await testi(p, sel))[0];
// dentro i riquadri della seduta nulla esce dal bordo e nessuna etichetta va a capo
const inRiga = async (p, dove) => assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.pal-modulo, .pal-recupero')].flatMap(r => {
  const b = r.getBoundingClientRect(), fuori = [...r.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > b.right + 0.5).map(e => 'esce: ' + e.className + e.id);
  return [...fuori, ...[...r.querySelectorAll('label, .pal-conto, .btn, .pal-recupero > span')].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.matches('label') && e.getBoundingClientRect().height > 60).map(e => 'stretto: ' + e.textContent)];
})), [], dove);
const stato = p => p.evaluate(() => palFigura && palFigura.comandi.stato());
const premuti = (p, dove) => p.evaluate(s => [...document.querySelectorAll(s + ' [aria-pressed="true"]')].map(b => b.id), dove);

giri('palestra', async ({ t, p, contesto, ascolta, largo, alto, tema, immagine }) => {
  const scatta = async nome => { if (largo !== 1280 || tema === 'chiaro') await immagine('palestra-' + nome); };
  // carico, ripetizioni, riserva e "Fatta" stanno nella prima schermata, senza scorrere
  const tutta = async dove => { if (alto >= 640) assert.deepEqual(await p.evaluate(() => [scrollY, document.querySelector('.pal-modulo').getBoundingClientRect().bottom <= document.querySelector('.pal-azione').getBoundingClientRect().top, document.getElementById('pal-fatta').getBoundingClientRect().bottom <= innerHeight]), [0, true, true], dove); };
  const dopo = async (azione, percorso) => { await azione; await finche(p, h => location.hash === h, percorso); await pausa(80); };   // l'indirizzo cambia un attimo prima della schermata
  await p.clock.install({ time: LUNEDI });
  await apri(p);

  await t.test('schermata: che cosa tocca, la fase, la settimana, il diario vuoto', async () => {
    await vai(p, 'palestra');
    await finche(p, () => document.getElementById('pal-risposta'));
    assert.equal(await testo(p, '#pal-risposta'), 'Oggi tocca la Seduta A');
    assert.deepEqual(await testi(p, '.pal-risposta .marca span'), ['Settimana 1 di 12, riadattamento', '2 serie da 12-15, riserva 4']);
    assert.deepEqual(await testi(p, '#pal-settimana .pal-voce'), ['Seduta AOggi', 'Seduta Bmer 23 dic', 'Seduta Aven 25 dic', 'Cardio0 min su 90-120 min', 'Sedute a settimana3']);
    assert.equal(await p.locator('#pal-diario-vuoto').count(), 1);
    assert.equal(await p.getAttribute('.pal-cautela a', 'href'), '#guida/percLimiti', 'alla prima seduta l\'avvertenza è a vista');
    await p.click('[data-i="palFase"]'); assert.match(await testo(p, '.riquadro .pal-fonte'), /^Fonte: .*ACSM 2009/); await composta(p, 'fonte della fase'); await p.keyboard.press('Escape');
    await composta(p, 'palestra, prima apertura'); await scatta('inizio');
  });

  await t.test('numero di sedute: si sceglie sul posto o nella Taratura, cambia l\'elenco, si scrive nello storico, resta dopo una ricarica', async () => {
    await p.click('#pal-sedute'); await finestraAperta(p); await composta(p, 'foglio delle sedute'); await p.click('#pal-quante-4'); await finestraChiusa(p); await avvisoIntero(p, 'Sedute cambiate'); await svuotaAvvisi(p);
    assert.equal(await p.evaluate(() => location.hash), '#palestra', 'non porta altrove');
    await vai(p, 'percorso');
    await p.click('[data-i="palSedute"]');
    assert.match(await testo(p, '.riquadro .riquadro-valore'), /^Per ora il programma ne prevede 3 a settimana/);
    await composta(p, 'riquadro delle sedute');
    await p.keyboard.press('Escape');
    await vai(p, 'palestra');
    assert.equal(await testo(p, '#pal-settimana .sezione-riassunto'), '0 di 3');
    assert.match(await testo(p, '#pal-avviso'), /la quarta entra dalla settimana 9/);
    await composta(p, 'quattro sedute chieste, tre in calendario');
    // nella fase 9-12 il cardio non ha un massimo
    await p.evaluate(() => { window.__inizio = D.percorso.inizio; D.percorso.inizio = '2026-10-26'; disegna(); });
    assert.deepEqual([await testo(p, '#pal-settimana .sezione-riassunto'), (await testi(p, '#pal-settimana .pal-voce')).at(-2), await p.locator('#pal-avviso').count()], ['0 di 4', 'Cardio0 min, almeno 200 min', 0]);
    await composta(p, 'fase senza massimo di cardio');
    await p.evaluate(() => { D.percorso.inizio = window.__inizio; disegna(); });
    await vai(p, 'percorso'); await p.click('#perc-sedute-2'); await svuotaAvvisi(p); await vai(p, 'palestra');
    assert.deepEqual(await testi(p, '#pal-settimana .pal-voce'), ['Seduta AOggi', 'Seduta Bgio 24 dic', 'Cardio0 min su 90-120 min', 'Sedute a settimana2']);
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(() => [D.percorso.sedute, D.percorso.modifiche, D.modificati.percorso > 0]),
      [2, [{ data: '2026-12-21', cosa: 'sedute', da: 3, a: 2 }], true]);
  });

  await t.test('catalogo: ricerca, gruppi e attrezzi, i primi e "Altri N"', async () => {
    await vai(p, 'palestra');
    const nomi = () => testi(p, '#pal-cat-elenco .pal-nome'), quanti = await p.evaluate(() => Object.values(ESERCIZI).filter(e => e.pronto).length);
    assert.ok(quanti >= 58, 'tutti gli esercizi sono pronti: ' + quanti);
    assert.equal(await testo(p, '#pal-catalogo .sezione-riassunto'), String(quanti));
    assert.deepEqual([(await nomi()).length, await testo(p, '#pal-cat-altri')], [8, 'Altri ' + (quanti - 8)]);
    assert.deepEqual((await testi(p, '.pal-gruppi button')).sort(), ['Addome', 'Braccia', 'Gambe', 'Glutei', 'Petto', 'Polpacci', 'Schiena', 'Spalle']);
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('#pal-catalogo .pal-filtro, #pal-cat-elenco a')].every(e => e.querySelector('svg path').getAttribute('d'))), true, 'ogni gruppo ha la sua icona');
    await composta(p, 'catalogo');
    await p.evaluate(() => document.getElementById('pal-catalogo').scrollIntoView()); await scatta('catalogo');
    await p.click('#pal-cat-altri');
    assert.deepEqual([(await nomi()).length, await testo(p, '#pal-cat-altri')], [quanti, 'Mostra solo i primi']);
    await composta(p, 'catalogo per intero');
    // si scrive a pezzi, senza accenti né ordine; il fuoco resta nel campo
    await p.fill('#pal-cat-cerca', 'bilanciere panca');
    assert.deepEqual((await nomi()).sort(), ['Hip thrust', 'Panca a presa stretta', 'Panca con bilanciere']);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'pal-cat-cerca');
    await p.fill('#pal-cat-cerca', 'zzz');
    assert.match(await testo(p, '.pal-nulla'), /Nessun esercizio/); assert.equal(await p.isVisible('#pal-cat-altri'), false);
    await composta(p, 'catalogo, nessun risultato');
    await p.fill('#pal-cat-cerca', '');
    await p.click('#pal-cat-gruppo-petto'); await p.click('#pal-cat-attrezzi'); await p.click('#pal-cat-attrezzo-bilanciere');
    assert.deepEqual([await nomi(), await testo(p, '#pal-cat-attrezzi'), await premuti(p, '#pal-catalogo')], [['Panca con bilanciere'], 'Attrezzo: bilanciere', ['pal-cat-gruppo-petto', 'pal-cat-attrezzo-bilanciere']]);
    await composta(p, 'catalogo filtrato'); await scatta('catalogo-filtro');
    // aprendo una scheda e tornando il filtro è ancora lì; toccati di nuovo, i filtri si tolgono
    await p.click('#pal-apri-panca-bilanciere'); await finche(p, () => location.hash === '#palestra/panca-bilanciere'); await p.goBack(); await finche(p, () => document.getElementById('pal-cat-elenco'));
    assert.deepEqual(await nomi(), ['Panca con bilanciere']);
    await p.click('#pal-cat-gruppo-petto'); await p.click('#pal-cat-attrezzo-bilanciere'); await p.click('#pal-cat-attrezzi');
    assert.equal((await nomi()).length, 8);
    for (const [chiave, frase] of [['boh', 'Questo esercizio non c\'è.'], ['constructor', 'Questo esercizio non c\'è.'], ['svolta-boh', 'Questa seduta non è nel diario.']]) {
      await vai(p, 'palestra/' + chiave);
      assert.equal(await testo(p, '.pal-vuoto p'), frase);
      await composta(p, chiave);
    }
    assert.equal(await p.evaluate(() => document.getElementById('vista').textContent.includes('in arrivo')), false);
  });

  await t.test('avvertenza della scheda: sotto il nome, solo dove c\'è', async () => {
    const con = await p.evaluate(() => Object.keys(SCHEDE).find(id => SCHEDE[id].avvertenza));
    await vai(p, 'palestra/' + con);
    assert.equal(await testo(p, '#pal-avvertenza'), await p.evaluate(id => SCHEDE[id].avvertenza, con));
    assert.equal(await p.evaluate(() => document.getElementById('pal-avvertenza').closest('.pal-testa') !== null), true);
    await composta(p, 'avvertenza'); await scatta('avvertenza');
    await vai(p, 'palestra/squat-manubrio');
    assert.equal(await p.locator('#pal-avvertenza').count(), 0);
  });

  await t.test('registro rapido: segna, ripete in due tocchi, Annulla; riga del carico, storico, seduta libera', async () => {
    const prima = await p.evaluate(() => JSON.stringify(D));
    await vai(p, 'palestra/lat-machine');
    assert.deepEqual([await testo(p, '#pal-ultimo'), await p.locator('#pal-storico').count()], ['Mai segnato', 0]);
    await p.click('#pal-segna'); await finestraAperta(p);
    assert.deepEqual([await p.inputValue('#pal-rapido-carico'), await p.inputValue('#pal-rapido-rip')], ['', '12'], 'la prima volta il carico lo dice chi si allena');
    await p.click('#pal-rapido-segna');
    assert.match(await testo(p, '#pal-rapido-carico-errore'), /Scrivi il carico/);
    await composta(p, 'registro rapido, manca il carico');
    await p.fill('#pal-rapido-carico', '40');
    await p.click('dialog [aria-label="Più: Carico"]');
    assert.equal(await p.inputValue('#pal-rapido-carico'), '45', 'alla macchina il passo è 5');
    await p.click('dialog [aria-label="Meno: Carico"]');
    await p.click('#pal-rapido-segna'); await finestraChiusa(p);
    await avvisoIntero(p, 'Segnata: 40 kg x 12');
    assert.equal(await testo(p, '#pal-ultimo'), '40 kg x 12, oggi');
    // due tocchi: apri, segna
    await svuotaAvvisi(p);
    await p.click('#pal-segna'); await finestraAperta(p); await composta(p, 'registro rapido'); await scatta('rapido');
    await p.click('#pal-rapido-segna'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => vivi(D.allenamenti).map(a => [a.seduta, a.data, a.serie])), [['libera', '2026-12-21', [1, 2].map(n => ({ esercizio: 'lat-machine', n, carico: 40, rip: 12, riserva: null }))]]);
    await p.click('.avviso.con-azione button');
    assert.equal(await p.evaluate(() => D.allenamenti[0].serie.length), 1, 'Annulla toglie solo l\'ultima');
    // dal catalogo: la riga dice ultimo e prossimo, e chi è appena stato usato sta in cima
    await vai(p, 'palestra');
    assert.deepEqual([await testo(p, '#pal-cat-elenco .pal-nome'), await testo(p, '#pal-cat-elenco .pal-carichi')], ['Lat machine', 'Ultimo 40 kg x 12, oggiProssimo 40 kg, come prima']);
    await p.click('#pal-rapido-lat-machine'); await finestraAperta(p); await p.click('#pal-rapido-segna'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'pal-rapido-lat-machine', 'il fuoco torna sulla riga');
    // la settimana e la seduta che tocca non cambiano
    assert.deepEqual([await testo(p, '#pal-risposta'), await testo(p, '#pal-settimana .sezione-riassunto'), await testo(p, '#pal-diario li')], ['Oggi tocca la Seduta A', '0 di 2', 'Seduta liberalun 21 dic']);
    // senza peso: solo ripetizioni o secondi
    await vai(p, 'palestra/trazioni'); await p.click('#pal-segna'); await finestraAperta(p);
    assert.deepEqual(await testi(p, 'dialog .pal-contatore label'), ['Ripetizionia corpo libero']);
    await composta(p, 'registro rapido, corpo libero'); await p.click('.foglio-chiudi'); await finestraChiusa(p);
    // la seduta libera: si corregge, e può valere come una delle due
    await vai(p, 'palestra'); await p.click('#pal-diario a'); await finche(p, () => document.getElementById('pal-esito'));
    assert.equal(await testo(p, '#pal-esito'), 'Seduta libera');
    await composta(p, 'seduta libera'); await scatta('libera');
    await p.click('#pal-vale-seduta-b');
    assert.deepEqual(await p.evaluate(() => [D.allenamenti[0].seduta, D.giorni['2026-12-21'].allenamento, prossimaSeduta(D)]), ['seduta-b', true, 'seduta-a']);
    await svuotaAvvisi(p); await p.click('#pal-vale-libera');
    assert.deepEqual(await p.evaluate(() => [D.allenamenti[0].seduta, D.giorni['2026-12-21'].allenamento]), ['libera', null]);
    await svuotaAvvisi(p); await p.click('.pal-svolti button >> nth=0');
    assert.deepEqual(await p.evaluate(() => D.allenamenti[0].serie.map(s => s.n)), [1]);
    await svuotaAvvisi(p); await p.click('.pal-svolti button >> nth=0'); await finche(p, () => document.getElementById('pal-diario-vuoto'));
    await svuotaAvvisi(p);
    // storico: grafico, il più alto, gli ultimi giorni
    await p.evaluate(() => { for (let i = 0; i < 6; i++) D.allenamenti.push({ id: 'h' + i, data: '2026-12-' + (10 + i), seduta: 'seduta-a', serie: [1, 2].map(n => ({ esercizio: 'lat-machine', n, carico: [60, 65, 70, 80, 70, 70][i], rip: 16, riserva: null })), cardioMinuti: 0, modificato: 1 }); });
    await vai(p, 'palestra/lat-machine');
    assert.deepEqual([await testo(p, '#pal-ultimo'), await testo(p, '#pal-prossimo'), await testo(p, '#pal-primato .pal-destra'), await p.locator('#pal-grafico svg').count(), await testo(p, '#pal-storico-altri')], ['70 kg x 16, martedì', '75 kg, sale', '80 kg x 16, 13 dic', 1, 'Altri 3']);
    await p.click('#pal-carico [data-i="palCarico"]'); assert.match(await testo(p, '.riquadro .riquadro-valore'), /^Hai superato il limite alto in 2 serie: prova 75 kg/); await composta(p, 'perché del prossimo carico'); await p.keyboard.press('Escape');
    await composta(p, 'scheda con lo storico'); await p.evaluate(() => document.getElementById('pal-storico').scrollIntoView()); await scatta('storico');
    await p.click('#pal-storico-altri'); await composta(p, 'storico per intero'); await p.click('#pal-storico-altri');
    await p.click('#pal-segna'); await finestraAperta(p); await p.click('#pal-rapido-usa');
    assert.deepEqual([await p.inputValue('#pal-rapido-carico'), await p.inputValue('#pal-rapido-rip')], ['75', '12'], 'il proposto, dalle ripetizioni più basse');
    await p.click('.foglio-chiudi'); await finestraChiusa(p); await svuotaAvvisi(p);
    await p.evaluate(x => { D = JSON.parse(x); salva(); disegna(); }, prima);
  });

  await t.test('le sedute si modificano: sostituire, aggiungere, togliere, spostare; le versioni di prima si rimettono', async () => {
    const prima = await p.evaluate(() => JSON.stringify(D)), ids = () => p.evaluate(() => eserciziSeduta(D.sedute, 'seduta-a')), aSchermo = () => p.evaluate(() => [...document.querySelectorAll('#pal-mod-elenco .pal-nome')].map(e => e.textContent));
    const partenza = await ids(), apriModifica = async () => { await vai(p, 'palestra'); await p.click('#pal-scegli'); await finestraAperta(p); await p.click('#pal-modifica-seduta-a'); };
    await apriModifica();
    await composta(p, 'modifica della seduta'); await scatta('modifica');
    await p.click('#pal-mod-cambia-lat-machine');
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('#pal-mod-scelte [data-esercizio]')].every(b => ESERCIZI[b.dataset.esercizio].gruppo === 'schiena' && b.dataset.esercizio !== 'lat-machine')), true, 'stesso gruppo');
    await composta(p, 'sostituire'); await scatta('sostituisci');
    await p.click('[data-esercizio="pull-down"]');
    assert.equal((await aSchermo())[2], 'Pull down ai cavi');
    await p.click('#pal-mod-giu-pull-down'); assert.equal((await aSchermo())[3], 'Pull down ai cavi');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'pal-mod-giu-pull-down', 'si può spostare ancora senza cercare il tasto');
    await p.click('#pal-mod-togli-plank');
    await p.click('#pal-mod-aggiungi'); await composta(p, 'aggiungere un esercizio');
    await p.fill('#pal-agg-cerca', 'plank'); await p.click('[data-esercizio="side-plank"]');
    await composta(p, 'modifica, prima di salvare');
    assert.deepEqual(await ids(), partenza, 'finché non si salva non cambia nulla');
    // chiuso per sbaglio, si riprende
    await p.click('.foglio-chiudi'); await finestraChiusa(p); await p.click('.avviso.con-azione button'); await finestraAperta(p);
    await p.click('#pal-mod-salva'); await finestraChiusa(p); await avvisoIntero(p, 'Seduta A salvata');
    const mia = ['squat-manubrio', 'panca-manubri', 'hip-thrust', 'pull-down', 'alzate-laterali', 'curl-manubri', 'side-plank'];
    assert.deepEqual(await ids(), mia);
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
    assert.deepEqual(await ids(), mia, 'resta dopo una ricarica');
    await p.evaluate(() => palInizia('seduta-a', false));
    await finche(p, () => document.getElementById('pal-fatta'));
    assert.deepEqual(await p.evaluate(() => D.sedutaInCorso.esercizi.map(e => e.esercizio)), mia);
    await p.evaluate(() => { D.sedutaInCorso = null; salva(); });
    // la partenza si rimette, e la mia versione resta a un tocco
    await apriModifica(); await p.click('#pal-mod-versioni button >> nth=0'); await p.click('#pal-mod-salva'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.deepEqual(await ids(), partenza);
    await apriModifica(); await composta(p, 'versioni di prima');
    await p.click('#pal-mod-versioni button >> nth=0'); await p.click('#pal-mod-salva'); await finestraChiusa(p);
    assert.deepEqual(await ids(), mia);
    // un gruppo con un esercizio solo propone quelli vicini
    await svuotaAvvisi(p); await apriModifica(); await p.click('#pal-mod-cambia-hip-thrust');
    assert.match(await testo(p, 'dialog p'), /Per glutei non ci sono altri/); assert.ok(await p.locator('#pal-mod-scelte li').count() > 3);
    await p.click('#pal-mod-torna'); await p.click('.foglio-chiudi'); await finestraChiusa(p); await svuotaAvvisi(p);
    await p.evaluate(x => { D = JSON.parse(x); salva(); disegna(); }, prima);
  });

  await t.test('scheda: figura, corretto, errori, fasi, pausa; i passi e gli errori la comandano', async () => {
    await vai(p, 'palestra/squat-manubrio');
    await finche(p, () => document.getElementById('pal-senza'));
    assert.deepEqual(await testi(p, '#titolo'), ['Squat con manubrio']);
    assert.equal((await stato(p)).inMoto, true);
    assert.deepEqual([await testo(p, '#pal-moto'), await premuti(p, '.pal-varianti')], ['Pausa', ['pal-corretto']]);
    await composta(p, 'scheda senza pacchetto');
    await p.click('#pal-moto');
    assert.deepEqual([(await stato(p)).inMoto, await testo(p, '#pal-moto')], [false, 'Avvia']);
    await scatta('scheda');
    await p.click('#pal-fase-fondo');
    assert.deepEqual([await stato(p), await premuti(p, '.pal-fasi')], [{ variante: 'corretto', fase: 'fondo', inMoto: false }, ['pal-fase-fondo']]);
    await p.click('#pal-errore-talloni-su');
    assert.deepEqual([await stato(p), await premuti(p, '.pal-varianti')], [{ variante: 'talloni-su', fase: 'fondo', inMoto: false }, ['pal-errore-talloni-su']]);
    assert.match(await testo(p, '.figura-esito'), /^Errore: /);
    await composta(p, 'scheda con un errore'); await scatta('errore');
    await p.click('#pal-corretto'); await p.click('#pal-moto');
    assert.deepEqual([(await stato(p)).inMoto, (await stato(p)).variante], [true, 'corretto']);
    // dal passo: la figura va su quella fase, si ferma e torna in vista
    await p.click('#pal-passo-risalita .pal-passo-testa .btn');
    assert.deepEqual(await stato(p), { variante: 'corretto', fase: 'risalita', inMoto: false });
    await finche(p, () => { const r = document.getElementById('pal-riquadro').getBoundingClientRect(); return r.top >= 56 && r.top < 100; });
    await p.click('#pal-vedi-schiena-curva');
    assert.deepEqual(await stato(p), { variante: 'schiena-curva', fase: 'fondo', inMoto: false });
    await p.click('#pal-passo-piedi .pal-passo-testa .btn');   // un assetto si vede nella posizione di partenza, e nessuna fase si accende
    assert.deepEqual([await stato(p), await premuti(p, '.pal-fasi')], [{ variante: 'corretto', fase: 'risalita', inMoto: false }, []]);
    assert.deepEqual(await testi(p, '.pal-tipo'), ['Assetto', 'Assetto', 'Movimento', 'Movimento', 'Movimento']);
    // lasciata la pagina, la figura è smontata
    await p.evaluate(() => { window.__f = palFigura.comandi; window.__n = palFigura.nodo; });
    await vai(p, 'cibo');
    assert.deepEqual(await p.evaluate(() => [palFigura, window.__f.stato().inMoto, window.__n.children.length]), [null, false, 0]);
  });

  await t.test('tutte le schede pronte si aprono composte', async () => {
    for (const id of await p.evaluate(() => Object.values(ESERCIZI).filter(e => e.pronto).map(e => e.id))) {
      await vai(p, 'palestra/' + id);
      await finche(p, () => document.getElementById('pal-senza'));
      assert.equal(await p.locator('.figura-guasto').count(), 0, id);
      await composta(p, 'scheda ' + id);
    }
  });

  await t.test('un passo di assetto con una vista sua la mostra', async () => {
    const VISTE = { lato: 'di lato', fronte: 'di fronte', alto: 'dall\'alto', retro: 'da dietro' };
    const casi = await p.evaluate(() => Object.entries(ANIMAZIONI).flatMap(([id, a]) => Object.entries(a.passi || {}).map(([passo, { vista }]) => ({ id, passo, vista }))));
    assert.ok(casi.length >= 3, 'ci sono passi con una vista propria');
    for (const { id, passo, vista } of casi) {
      await vai(p, 'palestra/' + id);
      await p.click(`#pal-passo-${passo} .pal-passo-testa .btn`);
      assert.deepEqual([await testo(p, '.figura-vista'), (await stato(p)).inMoto], [VISTE[vista], false], id + ', ' + passo);
      await composta(p, id + ', passo ' + passo);
    }
  });

  await t.test('con "riduci movimento" la figura parte ferma e si muove solo se lo si chiede', async () => {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await vai(p, 'palestra'); await vai(p, 'palestra/squat-manubrio');
    assert.deepEqual([(await stato(p)).inMoto, await testo(p, '#pal-moto')], [false, 'Avvia']);
    await p.click('#pal-moto');
    assert.equal((await stato(p)).inMoto, true);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
  });

  await t.test('con il pacchetto: dettagli, teoria e foto, che si ingrandiscono; Indietro chiude solo la foto', async () => {
    assert.equal(await p.evaluate(x => magazzinoMetti(x), PACCO), true);
    await vai(p, 'palestra');
    await p.evaluate(() => { location.hash = '#palestra/squat-manubrio'; });   // non con vai(), che apre da sé tutte le parti richiudibili
    await finche(p, () => document.getElementById('pal-teoria'));
    assert.deepEqual([await p.locator('#pal-senza').count(), await testi(p, '.pal-passo summary .cresce'), await testi(p, '#pal-teoria summary .cresce')], [0, ['Perché e foto'], ['Titolo di prova', 'Solo sintesi', 'Altre foto']]);
    assert.equal(await p.locator('.pal-scatto').count(), 0, 'le foto si leggono solo aprendo');
    await p.click('#pal-dettagli-discesa summary');
    await finche(p, () => [...document.querySelectorAll('#pal-dettagli-discesa img')].filter(i => i.naturalWidth).length === 2);
    assert.deepEqual(await testi(p, '#pal-dettagli-discesa .pal-dentro > p'), ['Primo capoverso di prova.', 'Secondo capoverso.', 'Libro finto p. 1']);
    assert.deepEqual(await testi(p, '#pal-dettagli-discesa .pal-etichetta'), ['Corretto', 'Errore']);
    await p.evaluate(() => document.querySelectorAll('#pal-teoria details').forEach(d => { d.open = true; }));
    await finche(p, () => document.querySelectorAll('#pal-altre-foto .pal-scatto').length === 2 && document.querySelector('#pal-altre-foto .pal-scatto:disabled'));
    await composta(p, 'scheda con pacchetto, tutto aperto');
    await p.evaluate(() => document.getElementById('pal-passo-discesa').scrollIntoView()); await scatta('pacchetto');
    await p.click('#pal-dettagli-discesa .pal-scatto >> nth=1'); await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => [document.querySelector('dialog img').naturalWidth > 0, document.querySelector('dialog .pal-etichetta').textContent, document.querySelector('dialog h2').textContent]), [true, 'Errore', 'Foto sbagliata']);
    await composta(p, 'foto ingrandita');
    await p.goBack(); await finestraChiusa(p);
    assert.equal(await p.evaluate(() => location.hash), '#palestra/squat-manubrio');
    await p.click('#pal-dettagli-discesa .pal-scatto >> nth=0'); await finestraAperta(p); await p.click('.foglio-chiudi'); await finestraChiusa(p);
    if (await p.evaluate(() => ESERCIZI['alzate-laterali'].pronto)) {
      await vai(p, 'palestra/alzate-laterali'); await finche(p, () => document.getElementById('pal-senza'));
      assert.match(await testo(p, '#pal-senza'), /^Nel tuo pacchetto non ci sono/);
    }
    await p.evaluate(() => magazzinoSvuota());
  });

  await t.test('seduta: inizio, controlli dei campi, serie, recupero che si salta e che finisce', async () => {
    await vai(p, 'palestra/seduta');   // come da Oggi: senza una seduta in corso si inizia da qui
    assert.equal(await testo(p, '#pal-risposta'), 'Oggi tocca la Seduta A');
    await composta(p, 'seduta da iniziare');
    await p.click('#pal-inizia');
    await finche(p, () => document.getElementById('pal-fatta'));
    assert.deepEqual([await testo(p, '#titolo'), await testo(p, '.pal-serie'), await testo(p, '.pal-obiettivo > .tenue'), await testo(p, '#pal-proposta b')], ['Esercizio 1 di 7', '2 serie da 12-15', 'Riserva 4, recupero 90\u00a0s', 'scegli tu']);
    await composta(p, 'seduta, prima serie'); await scatta('seduta');
    assert.deepEqual(await premuti(p, '.pal-modulo'), ['pal-riserva-4'], 'la riserva della fase è già scelta');
    await tutta('prima serie');
    await p.click('[data-i="palCarico"]');
    assert.match(await testo(p, '.riquadro .riquadro-valore'), /^Prima volta: scegli un carico leggero/);
    await composta(p, 'ragione del carico');
    await p.click('[data-i="palCarico"]');
    await p.click('#pal-fatta');   // senza carico non si registra: lo si dice accanto al campo
    assert.deepEqual([await p.evaluate(() => D.sedutaInCorso.serie.length), (await testi(p, '.errore')).filter(Boolean)], [0, ['Scrivi il carico in kg, 0 se non c\'è']]);
    await composta(p, 'seduta, errore nel campo');
    const carico = '.pal-contatore >> nth=0', rip = '.pal-contatore >> nth=1';
    await p.fill(carico + ' >> input', '12,5');
    await p.click(carico + ' >> button >> nth=1');
    assert.equal(await p.inputValue(carico + ' >> input'), '13,5');
    await p.click(carico + ' >> button >> nth=0');
    await p.click(rip + ' >> button >> nth=1');
    await p.click('#pal-riserva-3');
    assert.deepEqual([await p.inputValue(carico + ' >> input'), await p.inputValue(rip + ' >> input'), await premuti(p, '.pal-modulo')], ['12,5', '13', ['pal-riserva-3']], 'scegliere la riserva non perde i numeri');
    await p.click('#pal-fatta');
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('bis-dati')).sedutaInCorso.serie), [{ esercizio: 'squat-manubrio', n: 1, carico: 12.5, rip: 13, riserva: 3 }], 'salvata subito');
    assert.deepEqual([await testo(p, '.pal-modulo h3'), await testo(p, '.pal-prima'), await p.inputValue(carico + ' >> input'), await premuti(p, '.pal-modulo')], ['Serie 2 di 2', 'prima: 12,5 kg x 13', '12,5', ['pal-riserva-3']]);
    await tutta('con il recupero');
    assert.match(await testo(p, '#pal-conto'), /^1:(30|29|28)$/);
    await composta(p, 'seduta, recupero'); await inRiga(p, 'seduta, recupero'); await scatta('recupero');
    await p.click('#pal-salta-recupero');
    assert.equal(await p.locator('#pal-recupero').count(), 0);
    await p.click('#pal-fatta');
    assert.equal(await testo(p, '#pal-avanti'), 'Avanti: Panca con manubri');
    await p.evaluate(() => { window.__vibra = 0; navigator.vibrate = () => { window.__vibra++; return true; }; });
    await p.clock.fastForward(60000);
    assert.match(await testo(p, '#pal-conto'), /^0:(30|29|28|27)$/);
    await p.clock.fastForward(31000);
    await finche(p, () => document.querySelector('.pal-finito'));
    assert.deepEqual([await testo(p, '#pal-recupero'), await p.evaluate(() => window.__vibra)], ['Recupero finito', 1]);
    await pausa(2500); await composta(p, 'recupero finito'); await scatta('recupero-finito');
  });

  await t.test('seduta: ricarica, serie tolta con Annulla, serie in più, salto, recupero da un\'altra schermata', async () => {
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
    assert.deepEqual([await testo(p, '#titolo'), await p.locator('.pal-fatte li').count(), await testo(p, '#pal-avanti')], ['Esercizio 1 di 7', 2, 'Avanti: Panca con manubri']);
    await vai(p, 'palestra');
    assert.deepEqual([await testo(p, '#pal-risposta'), await testo(p, '.pal-risposta .tenue')], ['Seduta A in corso', '2 serie fatte, iniziata oggi alle 18:00']);
    await composta(p, 'palestra con seduta in corso'); await scatta('in-corso');
    await dopo(p.click('#pal-riprendi'), '#palestra/seduta');
    const serie = () => p.evaluate(() => D.sedutaInCorso.serie.map(s => [s.esercizio, s.n, s.carico, s.rip].join(' ')));
    const prima = await serie();
    await p.click('.pal-fatte button >> nth=0');
    assert.deepEqual(await serie(), ['squat-manubrio 1 12.5 13']);
    await avvisoIntero(p, 'Serie eliminata');
    await composta(p, 'serie eliminata');
    await p.click('.avviso.con-azione button');
    assert.deepEqual(await serie(), prima);
    await p.click('#pal-altra-serie');
    assert.equal(await testo(p, '.pal-modulo h3'), 'Serie 3, in più');
    await p.click('#pal-fatta');
    assert.equal((await serie()).length, 3);
    // il recupero finisce mentre si guarda un'altra schermata: lo dice un avviso, con il ritorno
    await vai(p, 'cibo');
    await p.clock.fastForward(91000);
    await avvisoIntero(p, 'Recupero finito');
    await dopo(p.click('.avviso.con-azione button'), '#palestra/seduta');
    await p.click('#pal-avanti');
    assert.equal(await testo(p, '.pal-guida h2'), 'Panca con manubri');
    await p.click('#pal-prima'); assert.equal(await testo(p, '.pal-guida h2'), 'Squat con manubrio'); await p.click('#pal-dopo');
    await p.click('#pal-salta');
    assert.deepEqual([await testo(p, '.pal-guida h2'), await p.evaluate(() => D.sedutaInCorso.saltati)], ['Lat machine', ['panca-manubri']]);
    // il plank si misura in secondi: niente carico, niente riserva
    await p.evaluate(() => palVai(6));
    assert.deepEqual([await testi(p, '.pal-contatore label'), await testo(p, '.pal-serie'), await p.locator('#pal-riserva-0').count()], [['Secondia corpo libero'], '2 serie da 20-40 s', 0]);
    await composta(p, 'seduta, tenuta');
    await p.click('#pal-fatta');
    assert.deepEqual((await serie()).at(-1), 'plank 1  20');
  });

  await t.test('seduta: fine con cardio, riassunto, giorno segnato; Indietro non torna su una seduta chiusa', async () => {
    await p.click('#pal-passa');
    assert.equal(await testo(p, '#pal-fine'), '4 serie fatte');
    assert.deepEqual((await testi(p, '.pal-fatte .pal-voce')).slice(0, 2), ['Panca con manubrisaltato', 'Lat machineda fare']);
    for (let i = 0; i < 4; i++) await p.click('.pal-contatore >> button >> nth=1');
    await composta(p, 'fine seduta'); await inRiga(p, 'fine seduta'); await scatta('fine');
    await p.click('#pal-termina');
    await finche(p, () => location.hash.startsWith('#palestra/svolta-'));
    assert.equal(await testo(p, '#pal-esito'), 'Seduta A svolta in parte');
    assert.deepEqual(await testi(p, '.pal-numeri > div'), ['488 kgsollevati', '20 sdi tenuta', '20 mindi cardio']);
    assert.match((await testi(p, '#vista > .tenue')).join(), /^Non fatti: Panca con manubri, Lat machine/);
    await composta(p, 'riassunto'); await scatta('riassunto');
    assert.deepEqual(await p.evaluate(() => [D.sedutaInCorso, D.allenamenti.length, D.giorni['2026-12-21'].allenamento, D.allenamenti[0].cardioMinuti, giornoAllenamento(D, '2026-12-21')]), [null, 1, true, 20, true]);
    await p.click('#indietro');
    await finche(p, () => location.hash === '#cibo');   // da dove si era arrivati alla seduta
    await vai(p, 'palestra');
    assert.equal(await testo(p, '#pal-risposta'), 'Per oggi hai fatto. Poi Seduta B, giovedì');
    await composta(p, 'palestra dopo la seduta'); await scatta('dopo');
    await vai(p, 'palestra/seduta');
    await composta(p, 'seduta di oggi già fatta');
    await p.click('.pal-vuoto a'); await finche(p, () => document.getElementById('pal-esito'));
    await vai(p, 'palestra');
  });

  await t.test('diario: si riapre, si elimina con Annulla, il giorno segue', async () => {
    await p.click('#pal-diario a');
    await finche(p, () => document.getElementById('pal-elimina'));
    assert.equal(await p.locator('#vista input').count(), 0, 'sola lettura');
    const prima = await p.evaluate(() => JSON.stringify(D.allenamenti[0].serie));
    await p.click('#pal-elimina');
    await finche(p, () => location.hash === '#palestra' && document.getElementById('pal-diario-vuoto'));
    assert.deepEqual(await p.evaluate(() => [D.allenamenti[0].eliminato, D.giorni['2026-12-21'].allenamento]), [true, null]);
    await avvisoIntero(p, 'Seduta eliminata');
    await p.click('.avviso.con-azione button');
    assert.deepEqual(await p.evaluate(() => [JSON.stringify(vivi(D.allenamenti)[0].serie), D.giorni['2026-12-21'].allenamento]), [prima, true]);
    // elenco lungo: le prime tre e "Altre N"
    await p.evaluate(() => { for (let i = 1; i <= 5; i++) D.allenamenti.push({ id: 'x/' + i, data: '2026-12-0' + i, seduta: i === 1 ? null : 'seduta-b', serie: i === 1 ? [] : [{ esercizio: 'affondo', n: 1, carico: 8, rip: 10, riserva: null }], cardioMinuti: 30, modificato: 1 }); salva(); disegna(); });
    assert.deepEqual([await p.locator('#pal-diario li').count(), await testo(p, '#pal-altre')], [3, 'Altre 3']);
    await p.click('#pal-altre');
    assert.deepEqual([await p.locator('#pal-diario li').count(), (await testi(p, '#pal-diario li')).at(-1)], [6, 'Solo cardiomar 1 dic']);
    await p.click('#pal-diario li:nth-child(2) a');
    await finche(p, () => document.getElementById('pal-esito'));
    assert.deepEqual([await testo(p, '#pal-esito'), await testo(p, '.pal-svolti p')], ['Seduta B', '8 kg x 10, riserva -']);
    await composta(p, 'seduta senza previsioni');
  });

  await t.test('seduta B dal foglio, proposta di carico, abbandono con Annulla, settimana leggera', async () => {
    await svuotaAvvisi(p);
    await vai(p, 'palestra');
    await p.click('#pal-scegli'); await finestraAperta(p);
    await composta(p, 'foglio delle sedute'); await scatta('foglio');
    await dopo(p.click('#pal-inizia-seduta-b'), '#palestra/seduta');
    await finche(p, () => document.getElementById('pal-fatta'));
    assert.deepEqual([await testo(p, '.pal-guida h2'), await p.locator('.figura').count(), await p.evaluate(() => D.sedutaInCorso.seduta)], ['Affondo', 1, 'seduta-b']);
    await composta(p, 'primo esercizio della B'); await scatta('seduta-b');
    await p.click('#pal-dopo');
    await p.evaluate(() => palVai(9));
    await p.click('#pal-termina');
    assert.equal((await testi(p, '.errore')).join(''), 'Non c\'è nulla da registrare: segna una serie o i minuti');
    await composta(p, 'nulla da registrare');
    await p.click('#pal-abbandona');
    await finche(p, () => location.hash === '#palestra' && document.getElementById('pal-inizia'));
    await avvisoIntero(p, 'Seduta abbandonata');
    await dopo(p.click('.avviso.con-azione button'), '#palestra/seduta');
    assert.equal(await p.evaluate(() => D.sedutaInCorso.seduta), 'seduta-b');
    await p.click('#pal-abbandona');
    await finche(p, () => document.getElementById('pal-inizia'));
    await svuotaAvvisi(p);
    // ottava settimana: la proposta è leggera, quella intera resta a un tocco. E il carico sale se l'ultima volta si è superato il limite
    await p.evaluate(() => { D.percorso.inizio = '2026-11-02'; D.allenamenti.push({ id: 'forte', data: '2026-12-21', seduta: 'seduta-b', serie: [1, 2].map(n => ({ esercizio: 'squat-manubrio', n, carico: 20, rip: 14, riserva: 2 })), cardioMinuti: 0, modificato: Date.now() + 1 }); salva(); disegna(); });
    await composta(p, 'settimana leggera'); await scatta('leggera');
    await dopo(p.click('#pal-inizia'), '#palestra/seduta');
    assert.deepEqual([await testo(p, '.pal-serie'), await testo(p, '#pal-proposta b'), await p.inputValue('.pal-contatore input >> nth=0'), await p.inputValue('.pal-contatore input >> nth=1')], ['2 serie da 8-12', '21 kg, sale', '21', '8'], 'carico più alto, ripetizioni dal minimo');
    assert.equal(await testo(p, '#pal-ultima-volta'), 'Ultimo 20 kg x 14, oggi');
    await tutta('con l\'ultimo carico in vista');
    // segnata al volo mentre la seduta è in corso, la serie entra nella seduta
    await p.evaluate(() => palSegnaSerie('squat-manubrio', 21, 9));
    assert.deepEqual(await p.evaluate(() => [D.sedutaInCorso.serie.at(-1), palRapidaDi(giorno())]), [{ esercizio: 'squat-manubrio', n: 1, carico: 21, rip: 9, riserva: null }, null]);
    await p.click('.avviso.con-azione button'); assert.equal(await p.evaluate(() => D.sedutaInCorso.serie.length), 0);
    // senza un carico nuovo le ripetizioni della volta scorsa restano nell'intervallo
    assert.deepEqual(await p.evaluate(() => [['mantieni', 12], ['riduci', 8], ['ripetizioni', 14]].map(([azione, atteso]) => palPartenza({ esercizio: 'squat-manubrio', ripMin: 8, ripMax: 12 }, { azione }) === atteso)), [true, true, true]);
    await composta(p, 'carico proposto'); await scatta('proposta');
    // un'altra finestra dell'app trova la stessa seduta, e un indirizzo aperto direttamente torna alla Palestra
    const q = ascolta(await contesto.newPage());
    await q.goto(INDIRIZZO + '#palestra/seduta', { waitUntil: 'domcontentloaded' }); await q.mouse.click(5, 5); await senzaAvvio(q);
    assert.equal(await testo(q, '.pal-guida h2'), 'Squat con manubrio');
    await q.click('#indietro'); await finche(q, () => location.hash === '#palestra');
    await q.close();
  });
});
