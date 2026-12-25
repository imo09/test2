// Prove a schermo di OGGI: la risposta, i sette giorni, i modi di segnare un pasto, allenamento, misure, soglie, profilo incompleto.
import assert from 'node:assert/strict';
import { giri, finche, senzaAvvio, apri, vai, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, guasta, ripara, composta, pausa } from './banco.mjs';

giri('oggi', async ({ t, p, largo, immagine }) => {
  // L'orologio è fermo su un mercoledì: ci sono sempre due giorni passati e quattro futuri nella stessa settimana.
  await p.clock.setFixedTime(new Date('2027-01-13T10:00:00'));
  const OGGI = '2027-01-13', IERI = '2027-01-12';
  const testo = s => p.evaluate(s => document.querySelector(s).textContent, s);
  const pasto = (nome, data = OGGI) => p.evaluate(([d, n]) => ((D.giorni[d] || {}).pasti || {})[n] || null, [data, nome]);
  const salvato = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem(CHIAVE_DATI))) === JSON.stringify(D));
  const premuto = s => p.getAttribute(s, 'aria-pressed');
  const fotografia = (segno, data = OGGI) => p.evaluate(([s, d]) => { const f = fotografaPasto(D, d, 'pranzo', s); return f; }, [segno, data]);   // il pasto come deve restare scritto
  const apriPasto = async nome => { await p.click('#oggi-apri-' + nome); await finestraAperta(p); };
  const azzera = () => p.evaluate(() => { D = datiNuovi(); D.percorso.inizio = '2027-01-11'; oggiScelto = null; sezioniAperte.delete('oggi-soglie'); salva(); disegna(); });
  p.setDefaultTimeout(6000);
  await apri(p);
  await azzera();

  await t.test('giorno vuoto: la risposta è in alto, i cinque pasti hanno combo, kcal e ingredienti, un collegamento dice che sono esempi', async () => {
    const s = await p.evaluate(() => ({
      prima: document.querySelector('#vista > *').contains(document.getElementById('oggi-frase')),
      frase: document.getElementById('oggi-frase').textContent, numeri: document.getElementById('oggi-numeri').textContent, sotto: document.getElementById('oggi-sotto'),
      atteso: numero(obiettivoGiorno(D, giorno()).kcal, 0),
      pasti: [...document.querySelectorAll('.oggi-pasto')].map(e => [e.querySelector('b').textContent, e.querySelector('.cibo-valore').textContent, e.querySelector('.oggi-ingredienti').textContent.length > 5]),
      piano: PASTI_GIORNO.map(x => { const c = trovaRecord(D.combo, D.settimana.mer[x]); return [c.nome, numero(totaleCombo(c, D.alimenti).kcal, 0) + '\u00a0kcal', true]; }),
      esempi: document.querySelector('#oggi-esempi a').getAttribute('href')
    }));
    assert.equal(s.prima, true);
    assert.equal(s.frase, `Restano ${s.atteso} kcal.`);
    assert.equal(s.numeri, `0 su ${s.atteso} kcal, con la seduta`, 'mercoledì è in calendario');
    assert.equal(s.sotto, null, 'una quota sola: della settimana non si parla qui');
    assert.doesNotMatch(await testo('#vista'), /\brata\b/i);
    assert.deepEqual(s.pasti, s.piano);
    assert.equal(s.esempi, '#percorso');
    assert.equal(await p.locator('.oggi-g').count(), 7);
    await composta(p, 'giorno vuoto');
    await immagine('oggi-vuoto');
  });

  await t.test('i cinque pasti si vedono senza scorrere, da vuoti e dopo i primi segni', async () => {
    if (largo < 360) return;
    const fuori = () => p.evaluate(() => { scrollTo(0, 0); const fondo = document.getElementById('barra-bassa').getBoundingClientRect().top; return [...document.querySelectorAll('.oggi-pasto')].filter(e => e.getBoundingClientRect().bottom > fondo + 0.5).map(e => e.id); });
    assert.deepEqual(await fuori(), []);
    await p.click('#oggi-segna-colazione'); await p.click('#oggi-segna-spuntino1');
    assert.deepEqual(await fuori(), []);
    await azzera();
  });

  await t.test('stesso obiettivo in Oggi e in Cibo con la seduta in calendario, e anche quando la si toglie', async () => {
    const letto = async () => {
      const oggi = (await testo('#oggi-numeri')).match(/su ([\d.]+) kcal/)[1];
      await vai(p, 'cibo');
      const cibo = await p.evaluate(() => { if (!document.querySelector('.cibo-giorno-corpo')) document.getElementById('cibo-giorno-mer').click(); return document.querySelector('.cibo-giorno-corpo .cibo-numeri li').textContent; });
      await vai(p, '');
      return [oggi, cibo.match(/Obiettivo([\d.]+)/)[1], /con la seduta/.test(cibo)];
    };
    assert.equal(await p.evaluate(() => (D.giorni[giorno()] || {}).allenamento ?? null), null);
    const [oggi, cibo, seduta] = await letto();
    assert.deepEqual([cibo, seduta], [oggi, true]);
    await p.click('#oggi-interruttore');
    const [senza, ciboSenza, sedutaSenza] = await letto();
    assert.deepEqual([ciboSenza, sedutaSenza], [senza, false]);
    assert.notEqual(senza, oggi);
    await azzera();
  });

  await t.test('un pasto segnato non cambia quando cambiano o spariscono la combo e i suoi alimenti', async () => {
    await p.click('#oggi-segna-colazione');
    const riga = () => testo('#oggi-riga-colazione'), prima = [await riga(), await testo('#oggi-numeri')];
    await p.evaluate(() => { const c = oggiPrevista(giorno(), 'colazione'); D = { ...D, combo: D.combo.map(x => x.id === c.id ? { ...x, nome: 'Altro nome', ingredienti: [{ ...x.ingredienti[0], grammi: 500 }] } : x), alimenti: D.alimenti.map(a => ({ ...a, per100: { ...a.per100, kcal: 900 } })) }; salva(); disegna(); });
    assert.deepEqual([await riga(), await testo('#oggi-numeri')], prima);
    await p.evaluate(() => { D = { ...D, combo: [], alimenti: [] }; salva(); disegna(); });
    assert.deepEqual([await riga(), await testo('#oggi-numeri')], prima);
    await apriPasto('colazione');
    assert.match(await testo('#oggi-cosa'), /Segnato/);
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await azzera();
  });

  await t.test('un tocco segna come da piano, con la combo scritta, e salva; un altro tocco toglie il segno, Annulla lo rimette', async () => {
    const prevista = await p.evaluate(() => D.settimana.mer.colazione), attesa = await fotografia({ stato: 'piano', combo: prevista });
    assert.ok(attesa.nome && attesa.valori.kcal > 0);
    await p.click('#oggi-segna-colazione');
    assert.deepEqual([await pasto('colazione'), await salvato(), await premuto('#oggi-segna-colazione')], [attesa, true, 'true']);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'oggi-segna-colazione', 'il fuoco resta sul cerchio');
    assert.match(await testo('#oggi-sotto'), /^Con il resto del piano: [\d.]+ kcal\.$/);
    await p.click('[data-i="oggi-conto"]'); assert.match(await testo('.riquadro'), /Il conto può sbagliare di circa [\d.]+ kcal, perché molti valori sono una stima/); await p.keyboard.press('Escape');
    assert.equal(await testo('#oggi-g-mer .oggi-segno'), '1/5');
    await composta(p, 'pasto come da piano');
    await p.click('#oggi-segna-colazione');
    await avvisoIntero(p, 'Segno tolto');
    assert.equal(await pasto('colazione'), null);
    await composta(p, 'segno tolto');
    await p.click('.avviso button');
    assert.deepEqual([await pasto('colazione'), await salvato()], [attesa, true]);
    await svuotaAvvisi(p);
  });

  await t.test('un\'altra combo: due tocchi; il foglio mostra le prime e "Altre N"; il segno si toglie anche dal foglio', async () => {
    await apriPasto('pranzo');
    assert.equal(await p.locator('#oggi-combo li').count(), 4);
    await composta(p, 'foglio del pasto');
    await immagine('oggi-foglio');
    await p.click('#oggi-altre');
    assert.equal(await p.locator('#oggi-combo li').count(), await p.evaluate(() => oggiProposte('pranzo').length - 1), 'tutte, tranne quella del piano');
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('#oggi-combo [data-combo]')].every(b => ['pranzo', 'libero'].includes(trovaRecord(D.combo, b.dataset.combo).tipo))), true, 'solo quelle adatte');
    await composta(p, 'foglio con tutte le combo');
    await p.fill('#oggi-cerca-combo', 'zzz');
    assert.match(await testo('#oggi-combo'), /Nessuna combo/);
    await p.fill('#oggi-cerca-combo', 'HAMBURGER');
    assert.match(await testo('#oggi-combo li'), /^cenaHamburger/, 'cercando si trovano anche le combo degli altri pasti');
    await composta(p, 'ricerca di una combo');
    await p.fill('#oggi-cerca-combo', '');
    const id = await p.getAttribute('#oggi-combo button >> nth=0', 'data-combo');
    await p.click('#oggi-combo button >> nth=0'); await finestraChiusa(p);
    assert.deepEqual([await pasto('pranzo'), await salvato()], [await fotografia({ stato: 'combo', combo: id }), true]);
    await apriPasto('pranzo');
    assert.match(await testo('#oggi-cosa'), /altra combo/);
    assert.equal(await premuto('#oggi-combo [data-combo="' + id + '"]'), 'true', 'riaperto, la scelta si riconosce');
    await composta(p, 'foglio riaperto');
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    // l'ultima usata sta in testa anche in un altro giorno; sostituire un segno offre Annulla
    await p.evaluate(() => oggiVai('2027-01-11')); await apriPasto('pranzo');
    assert.equal(await p.getAttribute('#oggi-combo button >> nth=0', 'data-combo'), id);
    await p.keyboard.press('Escape'); await finestraChiusa(p); await p.evaluate(() => oggiVai(giorno()));
    const segnato = await pasto('pranzo');
    await apriPasto('pranzo'); await p.click('#oggi-saltato'); await finestraChiusa(p);
    await avvisoIntero(p, 'Pasto cambiato');
    await p.click('.avviso button');
    assert.deepEqual(await pasto('pranzo'), segnato);
    await svuotaAvvisi(p);
    await apriPasto('pranzo');
    await p.click('#oggi-togli'); await finestraChiusa(p);
    assert.equal(await pasto('pranzo'), null);
    await svuotaAvvisi(p);
  });

  await t.test('a modo mio: parte dagli ingredienti, grammi cambiati, uno tolto e uno aggiunto; la combo non cambia', async () => {
    const combo = await p.evaluate(() => JSON.stringify(oggiPrevista(giorno(), 'pranzo')));
    const ingredienti = JSON.parse(combo).ingredienti;
    await apriPasto('pranzo');
    await p.click('#oggi-mio');
    assert.equal(await p.locator('.oggi-voce').count(), ingredienti.length);
    await composta(p, 'composizione');
    await immagine('oggi-componi');
    const prima = await testo('#oggi-somma b');
    await p.fill('.oggi-voce input >> nth=0', '92,5');
    assert.notEqual(await testo('#oggi-somma b'), prima, 'il totale segue i grammi');
    await p.click('.oggi-voce .bi >> nth=1');
    await p.click('#oggi-aggiungi');
    await composta(p, 'cerca un alimento');
    await p.fill('#oggi-cerca', 'zzz');
    assert.match(await testo('#oggi-trovati'), /Nessun alimento/);
    await p.fill('#oggi-cerca', 'BANA');
    await p.click('#oggi-trovati button');
    assert.equal(await p.evaluate(() => document.activeElement.closest('.oggi-voce') === document.querySelector('.oggi-voce:last-child')), true, 'il cursore va sui grammi');
    await p.keyboard.type('80');
    // un numero che non va bene ferma il salvataggio e lo dice
    await p.fill('.oggi-voce input >> nth=0', '0');
    await p.click('#oggi-salva-pasto');
    assert.match(await testo('#oggi-errore'), /più grande di zero/);
    await composta(p, 'quantità sbagliata');
    await p.fill('.oggi-voce input >> nth=0', '92,5');
    await p.keyboard.press('Enter'); await finestraChiusa(p);
    assert.deepEqual(await pasto('pranzo'), await fotografia({ stato: 'voci', voci: [{ ...ingredienti[0], grammi: 92.5 }, ...ingredienti.slice(2), { alimento: 'es-banana', grammi: 80 }] }));
    assert.deepEqual([await salvato(), await p.evaluate(() => JSON.stringify(oggiPrevista(giorno(), 'pranzo')))], [true, combo]);
    // riaperto riparte da ciò che è scritto; chiuso senza salvare si può riprendere
    await apriPasto('pranzo');
    await p.click('#oggi-mio');
    assert.equal(await p.inputValue('.oggi-voce input >> nth=0'), '92,5');
    await p.fill('.oggi-voce input >> nth=0', '200');
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    assert.equal((await pasto('pranzo')).voci[0].grammi, 92.5, 'non salvato: nulla cambia');
    await avvisoIntero(p, 'Modifiche non salvate');
    await p.click('.avviso button'); await finestraAperta(p);
    assert.equal(await p.inputValue('.oggi-voce input >> nth=0'), '200');
    await p.click('#oggi-salva-pasto'); await finestraChiusa(p);
    assert.equal((await pasto('pranzo')).voci[0].grammi, 200);
    await svuotaAvvisi(p);
  });

  await t.test('stima a occhio: nome e kcal, senza valori inventati; la quota stimata compare e si riparte da lì', async () => {
    // con alimenti da etichetta la quota stimata viene solo dalla voce libera
    await p.evaluate(() => { D.alimenti.forEach(a => { a.fonte = 'etichetta'; }); D.giorni = {}; salva(); disegna(); });
    await p.click('#oggi-segna-colazione'); await p.click('#oggi-segna-pranzo');
    const dalla = async () => { await p.click('[data-i="oggi-conto"]'); const t = await testo('.riquadro'); await p.keyboard.press('Escape'); return t; };
    assert.match(await dalla(), /Il conto può sbagliare di circa \d+ kcal\./);
    await apriPasto('cena');
    await p.click('#oggi-stima');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'oggi-libera-nome');
    await composta(p, 'stima a occhio');
    await p.click('#oggi-salva-pasto');
    assert.match(await testo('#oggi-errore'), /almeno un alimento/);
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    await apriPasto('cena');
    await p.click('#oggi-stima');
    await p.keyboard.type('Cena fuori');
    await p.keyboard.press('Enter');
    await p.keyboard.type('tante');
    await p.click('#oggi-salva-pasto');
    assert.match(await testo('#oggi-errore'), /quante kcal/);
    await composta(p, 'stima senza numero');
    await p.fill('#oggi-libera-kcal', '850');
    await p.keyboard.press('Enter'); await finestraChiusa(p);
    assert.deepEqual([await pasto('cena'), await salvato()], [await fotografia({ stato: 'voci', voci: [{ nome: 'Cena fuori', kcal: 850, p: null, c: null, g: null, fonte: 'stima' }] }), true]);
    assert.match(await dalla(), /Il conto può sbagliare di circa \d+ kcal[.,]/);
    await apriPasto('cena');
    assert.equal(await premuto('#oggi-stima'), 'true');
    await p.click('#oggi-stima');
    assert.equal(await p.inputValue('.oggi-voce input'), '850');
    await p.keyboard.press('Escape'); await finestraChiusa(p);
  });

  await t.test('saltato conta zero; con cinque segni la giornata è chiusa e le soglie danno un giudizio a parole', async () => {
    await apriPasto('spuntino2');
    await p.click('#oggi-saltato'); await finestraChiusa(p);
    assert.deepEqual(await pasto('spuntino2'), { stato: 'saltato' });
    assert.equal(await testo('#oggi-riga-spuntino2 .cibo-valore'), '0\u00a0kcal');
    await p.click('#oggi-segna-spuntino1');
    assert.match(await testo('#oggi-frase'), /^Giornata chiusa a [\d.]+ kcal, .*l'obiettivo\.$/);
    assert.equal(await p.locator('#oggi-sotto').count(), 0);
    await p.click('[data-i="oggi-conto"]'); assert.match(await testo('.riquadro'), /Fino a domenica ne restano [\d.]+ in tutto: l'obiettivo di oggi non cambia/); await p.keyboard.press('Escape');
    await p.click('#oggi-soglie summary');
    const soglie = await p.evaluate(() => [...document.querySelectorAll('.oggi-stato')].map(e => [e.textContent, !!e.querySelector('svg')]));
    assert.ok(soglie.every(([parola, segno]) => segno && ['in linea', 'quasi', 'sotto', 'un po\' alto', 'sopra'].includes(parola)), JSON.stringify(soglie));
    // la voce libera non ha i macronutrienti: lo dice una riga sola, e i numeri sono "almeno"
    assert.match(await testo('#oggi-soglie-manca'), /^Senza tutti i valori: cena \(850\u00a0kcal\)\.$/);
    assert.match(await testo('#oggi-soglia-p'), /almeno \d+ g/);
    assert.deepEqual(await p.evaluate(() => [{ stato: 'incompleto', valore: 38, min: 25 }, { stato: 'dentro', valore: 39, min: 42, max: 75 }, { stato: 'dentro', valore: 149.7, min: 150, max: 206 }].map(e => oggiStato(e).textContent)), ['in linea', 'quasi', 'in linea']);
    await composta(p, 'giornata chiusa con le soglie');
    if (largo === 390) { await p.evaluate(() => scrollTo(0, 9999)); await immagine('oggi-soglie'); await p.evaluate(() => scrollTo(0, 0)); }
  });

  await t.test('allenamento: decide il calendario finché non si tocca; l\'interruttore scrive vero o falso; la seduta porta in Palestra', async () => {
    await azzera();
    const obiettivo = () => p.evaluate(() => obiettivoGiorno(D, giorno()).kcal), con = await obiettivo(), extra = await p.evaluate(() => D.percorso.extraAllenamento);
    assert.equal(await p.getAttribute('#oggi-interruttore', 'aria-checked'), 'true');
    assert.match(await testo('#oggi-allenamento'), /Seduta A.*in calendario, 7 esercizi/);
    await p.click('#oggi-segna-colazione');
    assert.equal(await p.evaluate(() => D.giorni[giorno()].allenamento), null, 'segnare un pasto non decide l\'allenamento');
    await p.click('#oggi-interruttore');
    assert.deepEqual([await obiettivo(), await p.evaluate(() => D.giorni[giorno()].allenamento), await p.getAttribute('#oggi-interruttore', 'aria-checked'), await salvato()], [con - extra, false, 'false', true]);
    await p.click('#oggi-interruttore');
    assert.deepEqual([await obiettivo(), await p.evaluate(() => D.giorni[giorno()].allenamento)], [con, true]);
    await composta(p, 'giorno di allenamento');
    // una seduta cominciata in Palestra: le stesse parole
    await p.evaluate(() => { D.sedutaInCorso = { id: 'c', data: giorno(), iniziata: Date.now(), seduta: 'seduta-a', esercizi: [], serie: [{ esercizio: 'plank', n: 1, carico: 0, rip: 30, riserva: 3 }], cardioMinuti: 0, posto: 0, recuperoFino: null, saltati: [] }; disegna(); });
    assert.match(await testo('#oggi-allenamento'), /Seduta A in corso.*1 serie fatta/);
    assert.equal(await testo('#oggi-seduta'), 'Riprendi');
    await composta(p, 'seduta in corso');
    await p.evaluate(() => { D.sedutaInCorso = null; disegna(); });
    // una seduta già nel diario: niente interruttore, la seduta è fatta
    await p.evaluate(() => { D.allenamenti.push({ id: 'x', data: giorno(), seduta: 'seduta-a', serie: [{ esercizio: 'plank', n: 1, carico: 0, rip: 30, riserva: 3 }], cardioMinuti: 0, modificato: 1 }); salva(); disegna(); });
    assert.match(await testo('#oggi-allenamento'), /Seduta A.*fatta, 1 serie/);
    assert.equal(await p.locator('#oggi-interruttore').count(), 0);
    await composta(p, 'seduta fatta');
    await p.click('#oggi-seduta');
    await finche(p, () => location.hash === '#palestra/seduta');
    await vai(p, '');
  });

  await t.test('misure: peso con la virgola, vita con il punto, errore a parole, campo vuoto toglie la misura', async () => {
    await p.click('#oggi-misura'); await finestraAperta(p);
    await composta(p, 'foglio delle misure');
    await p.keyboard.type('804');
    await p.click('#oggi-salva-misure');
    assert.match(await testo('#oggi-errore'), /Peso: serve un numero fra 30 e 300 kg/);
    await composta(p, 'peso sbagliato');
    await p.fill('#oggi-peso', '80,4'); await p.fill('#oggi-vita', '91.5');
    await p.keyboard.press('Enter'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => [D.giorni[giorno()].peso, D.giorni[giorno()].vita]), [80.4, 91.5]);
    assert.match(await testo('#oggi-misure'), /Peso 80,4 kg, vita 91,5 cm/);
    assert.equal(await salvato(), true);
    await composta(p, 'misure segnate');
    await p.click('#oggi-misura'); await finestraAperta(p);
    assert.equal(await p.inputValue('#oggi-peso'), '80,4');
    await p.fill('#oggi-vita', '');
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    await avvisoIntero(p, 'Modifiche non salvate');
    await p.click('.avviso button'); await finestraAperta(p);
    assert.equal(await p.inputValue('#oggi-vita'), '');
    await p.click('#oggi-salva-misure'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => [D.giorni[giorno()].peso, D.giorni[giorno()].vita]), [80.4, null]);
    await avvisoIntero(p, 'Misure cambiate');
    await p.click('.avviso button');
    assert.equal(await p.evaluate(() => D.giorni[giorno()].vita), 91.5);
  });

  await t.test('giorno passato: si segna, la settimana ne tiene conto, un tocco torna a oggi', async () => {
    await azzera();
    await p.click('#oggi-g-mar');
    assert.match(await testo('#oggi-frase'), /^Martedì 12: nessun pasto segnato/);
    assert.match(await testo('#oggi-giorno'), /^Ieri, martedì 12 gennaio/);
    await composta(p, 'giorno passato');
    for (const x of ['colazione', 'spuntino1', 'pranzo', 'spuntino2']) await p.click('#oggi-segna-' + x);
    assert.match(await testo('#oggi-frase'), /manca un pasto da segnare/);
    await p.click('#oggi-segna-cena');
    assert.match(await testo('#oggi-frase'), /^Martedì 12: [\d.]+ kcal, .*l'obiettivo\.$/);
    assert.deepEqual([(await pasto('cena', IERI)).stato, await pasto('cena')], ['piano', null]);
    assert.equal(await p.locator('#oggi-g-mar svg').count(), 1, 'il giorno completo ha un segno');
    await p.click('#oggi-torna');
    assert.equal(await premuto('#oggi-g-mer'), 'true');
    await composta(p, 'oggi con un giorno completo');
    await immagine('oggi-settimana');
    // settimana precedente e ritorno; uscendo e rientrando si riparte da oggi
    await p.click('#oggi-prima');
    assert.match(await testo('#oggi-giorno'), /^Mercoledì 6 gennaio/);
    await composta(p, 'settimana precedente');
    await p.click('#oggi-dopo');
    assert.equal(await p.locator('#oggi-torna').count(), 0);
    await p.click('#oggi-g-lun');
    await vai(p, 'cibo'); await vai(p, '');
    assert.equal(await premuto('#oggi-g-mer'), 'true');
  });

  await t.test('giorno futuro: si vede il piano, non si segna nulla', async () => {
    await p.click('#oggi-g-sab');
    assert.match(await testo('#oggi-frase'), /^Sabato 16: il piano prevede [\d.]+\u00a0kcal\.$/);
    assert.deepEqual([await p.locator('.oggi-pasto').count(), await p.locator('.oggi-tondo, button.oggi-apri, #oggi-interruttore, #oggi-misura').count()], [5, 0]);
    await p.evaluate(() => oggiSegna('2027-01-16', 'cena', { stato: 'saltato' }));
    assert.equal(await pasto('cena', '2027-01-16'), null);
    await composta(p, 'giorno futuro');
    await p.click('#oggi-torna');
  });

  await t.test('settimana molto oltre: non si propongono giorni sotto la soglia minima, e lo si dice', async () => {
    await azzera();
    const minimo = await p.evaluate(() => { for (const d of ['2027-01-11', '2027-01-12']) for (const x of PASTI_GIORNO) oggiSegna(d, x, { stato: 'voci', voci: [{ nome: 'Tanto', kcal: 1200, fonte: 'stima' }] }); return sogliaMinima(D, giorno()); });
    const frase = await testo('#oggi-sotto');
    assert.match(frase, /non si recupera digiunando/);
    assert.doesNotMatch(frase, /\d/, 'nessuna seconda quota');
    await p.click('[data-i="oggi-conto"]'); assert.ok(Number((await testo('.riquadro')).match(/non scendere sotto ([\d.]+)/)[1].replace('.', '')) >= Math.floor(minimo)); await p.keyboard.press('Escape');
    await composta(p, 'settimana oltre');
    // giorni quasi a digiuno: un avviso sopra i pasti
    await p.evaluate(() => { for (const x of PASTI_GIORNO) oggiSegna('2027-01-12', x, { stato: 'saltato' }); document.getElementById('avvisi').replaceChildren(); });
    assert.match(await testo('.oggi-avviso'), /molto sotto il minimo/);
    await composta(p, 'giorno molto basso');
  });

  await t.test('settimana di pausa, piano vuoto e profilo incompleto: la schermata lo dice e indica dove andare', async () => {
    await azzera();
    await p.evaluate(() => { D.percorso.inizio = piuGiorni('2027-01-11', -49); D.settimana.mer = {}; tocca('profilo'); salva(); disegna(); });
    assert.match(await testo('#oggi-numeri'), /in pausa/);
    assert.match(await testo('#oggi-riga-cena'), /Scegli che cosa hai mangiato/);
    assert.equal(await p.locator('#oggi-esempi').count(), 0);
    await composta(p, 'pausa senza piano');
    await p.click('#oggi-segna-cena'); await finestraAperta(p);
    assert.equal(await p.locator('#oggi-piano').count(), 0);
    await composta(p, 'foglio senza combo prevista');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.evaluate(() => { D.profilo.altezza = null; D.combo = []; D.alimenti = []; salva(); disegna(); });
    assert.match(await testo('#oggi-frase'), /^Completa il profilo/);
    assert.equal(await testo('#oggi-numeri'), '0 su - kcal');
    await composta(p, 'profilo incompleto');
    await immagine('oggi-profilo');
    await p.click('#oggi-segna-cena'); await finestraAperta(p);
    await composta(p, 'foglio senza combo');
    await p.click('#oggi-saltato'); await finestraChiusa(p);
    await p.click('#oggi-profilo');
    await finche(p, () => location.hash === '#percorso');
    await vai(p, '');
  });

  await t.test('mezzanotte, ricarica e archivio pieno: niente resta sul giorno sbagliato e niente si perde in silenzio', async () => {
    await azzera();
    await p.click('#oggi-segna-colazione');
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
    assert.equal(await premuto('#oggi-segna-colazione'), 'true');
    await p.clock.setFixedTime(new Date('2027-01-14T00:05:00'));
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    assert.deepEqual([await premuto('#oggi-g-gio'), await premuto('#oggi-segna-colazione')], ['true', 'false']);
    await guasta(p);
    await p.click('#oggi-segna-colazione');
    assert.match(await testo('#striscia'), /Non salvato/);
    await ripara(p);
    await p.click('#oggi-segna-pranzo');
    assert.equal(await testo('#striscia'), '');
    await pausa(30);
  });

  await t.test('una combo in archivio ma nella settimana in uso resta prevista, e "Come da piano" la segna; una svuotata no', async () => {
    await p.evaluate(() => { window.__prima = D; D = structuredClone(D); const id = comboPrevista(D, giorno(), 'cena'); for (const g of Object.values(D.giorni)) delete g.pasti.cena; archivia(D, 'combo', id); salva(); disegna(); });
    assert.match(await testo('#oggi-riga-cena'), /\(in archivio\)/);
    assert.equal(await p.evaluate(() => Math.round(oggiLeggi(giorno()).piano.kcal) === Math.round(sommaTotali(PASTI_GIORNO.map(x => totaleCombo(oggiPrevista(giorno(), x), D.alimenti))).kcal)), true, 'gli stessi conti di Cibo');
    await composta(p, 'combo in archivio');
    await p.click('#oggi-apri-cena'); await finestraAperta(p);
    assert.match(await testo('#oggi-cosa'), /\(in archivio\)/); await composta(p, 'foglio con una combo in archivio');
    await p.click('#oggi-piano'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => { const c = D.giorni[giorno()].pasti.cena; return [c.stato, c.valori.kcal > 0]; }), ['piano', true]);
    await p.evaluate(() => { const id = comboPrevista(D, giorno(), 'cena'); delete D.giorni[giorno()].pasti.cena; D.combo = D.combo.map(c => c.id === id ? controllaRecord('combo', { id, eliminato: true, svuotato: true, modificato: 9 }) : c); disegna(); });
    assert.match(await testo('#oggi-riga-cena'), /Scegli che cosa hai mangiato/);
    await p.evaluate(() => { D = window.__prima; salva(); disegna(); }); await svuotaAvvisi(p);
  });

  await t.test('ogni "i" si apre e porta alla sua voce', async () => {
    await p.evaluate(() => { sezioniAperte.add('oggi-soglie'); disegna(); });
    const chiavi = await p.evaluate(() => [...document.querySelectorAll('#vista .i')].map(i => i.dataset.i));
    assert.deepEqual(chiavi.sort(), ['oggi-allenamento', 'oggi-conto', 'oggi-misure', 'oggi-settimana', 'oggi-soglie']);
    for (const chiave of chiavi) {
      await p.click(`[data-i="${chiave}"]`);
      await finche(p, () => document.querySelector('.riquadro'));
      assert.match(await testo('.riquadro'), /Font[ei]: /, chiave + ' dice da dove vengono i numeri');
      assert.equal(await p.evaluate(() => document.querySelector('.riquadro').getBoundingClientRect().bottom <= innerHeight), true, chiave + ' sta nello schermo');
      await composta(p, 'riquadro ' + chiave);
      await p.keyboard.press('Escape');
    }
  });
});
