// Prove a schermo della DOTAZIONE COMUNE: avvio, barra, Impostazioni, aiuto, temi, avvisi, salvataggio, copia di sicurezza,
// schede aperte insieme, aggiornamento. Non toccano le schermate dell'app: barra bassa, percorsi e pacchetto personale stanno in
// ossatura-schermo.test.mjs. Rispetto al guscio cambiano solo due conti delle Impostazioni: le sezioni Pacchetto, Dropbox e Assistente, con le loro "i".
// Un giro completo per ogni misura e per ogni tema, in un browser vero (vedi banco.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONF, leggi } from './carica.mjs';
import { giri, NOME, CHIAVE, DA_PARTE, AIUTO, INDIRIZZO, ruolo, rgb, pausa, inLinea, prossimaVersione, pubblica, costruito, finche, avvio, senzaAvvio, apri, nuovaSessione, vai,
  scarico, importa, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, guasta, ripara, composta } from './banco.mjs';

const FONDO = ruolo('fondo');

test('i file pronti da pubblicare sono la build dei sorgenti di adesso', () => {
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest']) assert.equal(leggi(f), costruito(f), f + ': rifai la build con node build.mjs');
});

giri('dotazione comune', async ({ t, p, contesto, ascolta, largo, alto, tema, schema, immagine }) => {
  const altro = tema === 'chiaro' ? 'scuro' : 'chiaro';
  const dati = () => p.evaluate(() => JSON.stringify(D));
  const salvati = () => p.evaluate(k => localStorage.getItem(k), CHIAVE);
  const temaDi = q => q.evaluate(() => document.documentElement.dataset.tema);

  await t.test('avvio a tempo: marchio, nome, firma, versione; esce da sola; tema deciso prima del primo disegno', async () => {
    const inizio = Date.now();
    await p.goto(INDIRIZZO, { waitUntil: 'domcontentloaded' });
    const s = await p.evaluate(() => {
      const a = document.getElementById('avvio'), r = a.getBoundingClientRect(), b = a.querySelector('b');
      return { modo: document.documentElement.dataset.avvio, copre: r.width === innerWidth && r.height === innerHeight, marchio: !!a.querySelector('svg .marchio-riga + .marchio-punto'),
        nome: a.querySelector('.nome-app').textContent, versione: a.querySelector('.mono').textContent, firma: b.textContent, peso: +getComputedStyle(b).fontWeight,
        sotto: getComputedStyle(document.querySelector('.testata')).visibility, entra: getComputedStyle(a.querySelector('.avvio-entra')).display };
    });
    assert.deepEqual(s, { modo: 'tempo', copre: true, marchio: true, nome: NOME, versione: 'versione ' + inLinea(), firma: 'nautargo', peso: 800, sotto: 'hidden', entra: 'none' });
    if (largo === 390 && tema === 'scuro') { await pausa(1000); await immagine('avvio'); }
    await senzaAvvio(p);
    const durata = Date.now() - inizio;
    assert.ok(durata >= 1500 && durata <= 4000, 'è rimasta ' + durata + ' ms');
    assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('avvio')).display), 'none');
    assert.deepEqual(await p.evaluate(() => [window.__spia.temaSenzaCorpo, document.documentElement.dataset.tema, document.documentElement.lang]), [true, tema, 'it']);
    assert.equal(await p.evaluate(() => getComputedStyle(document.body).backgroundColor), rgb(FONDO[tema]));
    assert.equal(await p.textContent('#titolo'), NOME);
    await composta(p, 'schermata principale');
  });

  await t.test('ricarica nella stessa sessione: niente schermata di avvio', async () => {
    await p.reload({ waitUntil: 'domcontentloaded' });
    await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(() => window.__spia.avvii), []);
  });

  await t.test('avvio a tempo: un tocco la salta, senza toccare ciò che sta sotto', async () => {
    await nuovaSessione(p);
    assert.equal(await avvio(p), 'tempo');
    const inizio = Date.now();
    await p.mouse.click(largo / 2, alto / 2);
    await senzaAvvio(p);
    assert.ok(Date.now() - inizio < 1200, 'uscita subito');
    assert.deepEqual(await p.evaluate(() => [location.hash, JSON.stringify(D) === JSON.stringify(datiNuovi()), document.querySelectorAll('.riquadro, .avviso, [open]').length - document.querySelectorAll('.sezione[open]').length]), ['', true, 0]);
  });

  await t.test('ingranaggio vero in barra, unico accesso alle Impostazioni; tema a due tocchi; versione e firma in fondo', async () => {
    const aperte = await p.evaluate(() => document.querySelectorAll('.sezione[open]').length);
    const barra = await p.evaluate(() => {
      const legami = [...document.querySelectorAll('[href="#impostazioni"]')], g = legami[0], r = g.getBoundingClientRect(), n = document.getElementById('titolo').getBoundingClientRect();
      return { quanti: legami.length, id: g.id, etichetta: g.getAttribute('aria-label'), denti: (g.querySelector('path').getAttribute('d').match(/L/g) || []).length,
        aDestra: r.left >= n.right - 1 && r.left > innerWidth / 2 && r.right <= innerWidth, fissa: getComputedStyle(document.querySelector('.testata')).position };
    });
    assert.deepEqual(barra, { quanti: 1, id: 'ingranaggio', etichetta: 'Impostazioni', denti: 24, aDestra: true, fissa: 'sticky' });
    await p.evaluate(() => { document.getElementById('vista').style.paddingBottom = '1500px'; scrollTo(0, 400); });
    assert.equal(await p.evaluate(() => Math.round(document.querySelector('.testata').getBoundingClientRect().top)), 0, 'la barra resta in alto scorrendo');
    await p.evaluate(() => { document.getElementById('vista').style.paddingBottom = ''; });
    assert.equal(await p.evaluate(() => document.querySelectorAll('.sezione[open]').length), aperte);
    await p.click('#ingranaggio');
    await finche(p, () => location.hash === '#impostazioni' && document.getElementById('versione'));
    assert.equal(await p.textContent('#titolo'), 'Impostazioni');
    // il tema è già a schermo: ingranaggio, poi la scelta (due tocchi)
    assert.deepEqual(await p.evaluate(() => { const b = document.getElementById('tema-scuro').getBoundingClientRect(); return [document.getElementById('aspetto').open, b.height >= 44 && b.bottom <= innerHeight, document.getElementById('ingranaggio').hidden]; }), [true, true, true]);
    assert.equal(await p.textContent('#versione'), 'versione ' + inLinea());
    assert.equal(await p.textContent('#versione'), await p.textContent('#avvio .mono'), 'stesso numero nella schermata di avvio e nelle Impostazioni');
    // stesso ordine nei due posti: prima la versione, poi la firma
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.avvio-piede, .piede')].map(e => [...e.querySelectorAll('.mono, b')].map(x => x.tagName).join(' '))), ['SPAN B', 'SPAN B']);
    // il nome dello studio, ovunque compaia a schermo, è minuscolo e in grassetto
    const firme = await p.evaluate(() => {
      const trovate = [], giro = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = giro.nextNode());) if (/nautargo/i.test(n.textContent) && !n.parentElement.closest('script')) trovate.push([n.textContent, +getComputedStyle(n.parentElement).fontWeight]);
      return trovate;
    });
    assert.deepEqual(firme, [['nautargo', 800], ['nautargo', 800]]);
    await vai(p, 'impostazioni');
    await composta(p, 'impostazioni');
    await finche(p, () => document.querySelector('#pacchetto .sezione-riassunto').textContent);   // il magazzino risponde dopo un attimo
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.sezione-riassunto')].map(r => [r.textContent, r.scrollWidth <= r.clientWidth])), [['Tema automatico', true], ['Icone accese', true], [await p.evaluate(() => riassuntoDati(D)), true], ['Nessuno', true], ['Spento', true]], 'i riassunti stanno nella riga');
    if (largo === 390 && tema === 'scuro') { await pausa(300); await immagine('impostazioni'); }
    await p.click('#indietro');
    await finche(p, () => location.hash === '');
    assert.equal(await p.evaluate(() => document.getElementById('ingranaggio').hidden), false);
  });

  await t.test('"i": riquadro con titolo, testo breve e rimando; non copre ciò che spiega; il tocco fuori chiude soltanto', async () => {
    await vai(p, 'impostazioni');
    const misura = chiave => p.evaluate(chiave => {
      const pulsante = document.querySelector(`[data-i="${chiave}"]`), q = document.querySelector('.riquadro'), b = q.getBoundingClientRect(), a = q.querySelector('a');
      const spiegato = pulsante.closest('.campo, .riga').getBoundingClientRect(), colonna = document.getElementById('vista').getBoundingClientRect();
      return { titolo: q.querySelector('h3').textContent, breve: q.querySelector('p').textContent, rimando: a.textContent, dove: a.getAttribute('href'), etichetta: pulsante.getAttribute('aria-label'), aperta: pulsante.getAttribute('aria-expanded'),
        dentro: b.left >= 0 && b.right <= innerWidth && b.top >= document.querySelector('.testata').getBoundingClientRect().bottom,
        nonCopre: b.bottom <= spiegato.top || b.top >= spiegato.bottom, neiMargini: b.left >= colonna.left + 15.5 && b.right <= colonna.right - 15.5,
        iconaAccesa: getComputedStyle(pulsante.querySelector('svg')).fill !== 'none', quanti: document.querySelectorAll('.riquadro').length };
    }, chiave);
    for (const chiave of ['tema', 'avvio', 'aiuti']) {   // la prima è vicina al bordo alto: il riquadro si apre sotto; le altre sopra
      await p.evaluate(() => scrollTo(0, 0));
      await p.click(`[data-i="${chiave}"]`);
      assert.deepEqual(await misura(chiave), { titolo: AIUTO[chiave].titolo, breve: AIUTO[chiave].breve, rimando: 'Approfondisci', dove: '#guida/' + chiave, etichetta: 'Informazioni: ' + AIUTO[chiave].titolo, aperta: 'true',
        dentro: true, nonCopre: true, neiMargini: true, iconaAccesa: true, quanti: 1 });
      await composta(p, 'riquadro di ' + chiave);
      await p.click(`[data-i="${chiave}"]`);   // toccata di nuovo, si chiude
      assert.deepEqual([await p.locator('.riquadro').count(), await p.getAttribute(`[data-i="${chiave}"]`, 'aria-expanded')], [0, 'false']);
    }
    // la pagina scorre: il riquadro resta accanto alla sua "i"; quando la "i" passa sotto la barra si chiude
    const i = '[data-i="avvio"]';
    await p.click(i);
    await p.evaluate(() => { document.getElementById('vista').style.paddingBottom = '2000px'; scrollTo(0, 30); }); await pausa(150);
    assert.equal((await misura('avvio')).nonCopre, true, 'segue lo scorrimento');
    await p.evaluate(sel => scrollTo(0, document.querySelector(sel).getBoundingClientRect().top + scrollY - 20), i); await pausa(150);
    assert.deepEqual([await p.locator('.riquadro').count(), await p.getAttribute(i, 'aria-expanded')], [0, 'false'], 'chiuso quando la "i" esce dalla vista');
    await p.evaluate(() => { document.getElementById('vista').style.paddingBottom = ''; scrollTo(0, 0); }); await pausa(150);
    // Esc; da tastiera il fuoco torna sulla "i"
    await p.click(i); await p.keyboard.press('Escape');
    assert.equal(await p.locator('.riquadro').count(), 0, 'Esc');
    await p.click(i); await p.focus('.riquadro a'); await p.keyboard.press('Escape');
    assert.deepEqual(await p.evaluate(() => [document.querySelectorAll('.riquadro').length, document.activeElement.dataset.i]), [0, 'avvio'], 'il fuoco torna sulla "i"');
    // un tocco fuori chiude soltanto: il segmento non cambia la scelta, l'interruttore non scatta, il collegamento non porta via, un'altra "i" non si apre
    // (si provano i controlli che il riquadro lascia scoperti: quali siano dipende dalla misura dello schermo)
    const prima = await dati();
    let provati = 0;
    for (const fuori of ['#tema-' + altro, '#avvio-no', '#aiuti', '#apri-guida', '[data-i="aiuti"]', '[data-i="tema"]']) {
      await p.click(i);
      const scoperto = await p.evaluate(sel => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), sopra = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top > 60 && r.bottom < innerHeight && e.contains(sopra); }, fuori);
      if (!scoperto) { await p.keyboard.press('Escape'); continue; }
      await p.click(fuori);
      provati++;
      assert.deepEqual(await p.evaluate(() => [document.querySelectorAll('.riquadro').length, location.hash]), [0, '#impostazioni'], 'tocco fuori su ' + fuori);
      assert.equal(await dati(), prima, 'tocco fuori su ' + fuori + ': nulla è cambiato');
    }
    assert.ok(provati >= 3, 'provati ' + provati + ' controlli');
  });

  await t.test('"Approfondisci" apre la Guida sul punto giusto; ogni "i" ha la sua voce; Indietro torna da dove si veniva', async () => {
    await p.click('[data-i="avvio"]'); await p.click('.riquadro a');
    await finche(p, () => location.hash === '#guida/avvio' && document.getElementById('guida-avvio'));
    // la voce aperta sta subito sotto la barra, oppure la pagina è già scorsa fin dove può
    const g = await p.evaluate(() => {
      const v = document.getElementById('guida-avvio'), r = v.getBoundingClientRect();
      return { titolo: document.getElementById('titolo').textContent, aperta: v.open, altreAperte: document.querySelectorAll('#vista details[open]').length - 1, ingranaggio: document.getElementById('ingranaggio').hidden,
        sottoLaBarra: r.top >= 56 && (r.top <= 70 || Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight),
        paragrafi: [...v.querySelectorAll('p b')].map(b => b.textContent.trim()), primaRiga: v.querySelector('.sezione-corpo p').textContent.slice(0, 14), testo: v.textContent };
    });
    assert.equal(g.testo.includes(AIUTO.avvio.breve), false, 'la frase appena letta nel riquadro non si ripete');
    delete g.testo;
    assert.deepEqual(g, { titolo: 'Guida', aperta: true, altreAperte: 0, ingranaggio: true, sottoLaBarra: true, paragrafi: ['Come funziona.', 'Opzioni.', 'Attenzione.'], primaRiga: 'Come funziona.' });
    assert.equal(await p.locator('#vista details').count(), Object.keys(AIUTO).length);
    await p.click('#guida-tema summary');
    assert.equal(await p.textContent('#guida-tema .sezione-corpo p'), AIUTO.tema.breve, 'aperta a mano, la voce comincia dalla frase breve');
    await p.click('#indietro');
    await finche(p, () => location.hash === '#impostazioni');
    // tutte le "i" delle schermate portano a una voce esistente della Guida
    const chiavi = new Set();
    for (const schermata of ['', 'impostazioni']) { await vai(p, schermata); for (const k of await p.evaluate(() => [...document.querySelectorAll('[data-i]')].map(e => e.dataset.i))) chiavi.add(k); }
    for (const comune of ['aiuti', 'avvio', 'copia', 'tema', 'pacchetto', 'assChiave', 'assInvio']) assert.ok(chiavi.has(comune), 'manca la "i" ' + comune);
    await vai(p, 'guida');
    for (const k of chiavi) assert.equal(await p.locator('#guida-' + k).count(), 1, 'voce della Guida per la "i" ' + k);
    await composta(p, 'guida');
    // Guida aperta direttamente: Indietro porta alla schermata principale, mai fuori dall'app
    const q = ascolta(await contesto.newPage());
    await q.goto(INDIRIZZO + '#guida/tema', { waitUntil: 'domcontentloaded' });
    await q.mouse.click(5, 5); await senzaAvvio(q);
    assert.equal(await q.evaluate(() => document.getElementById('guida-tema').open), true);
    await q.click('#indietro');
    await finche(q, () => location.hash === '' && document.getElementById('titolo').classList.contains('nome-app'));
    assert.ok(q.url().startsWith(INDIRIZZO));
    await q.close();
  });

  await t.test('tema: chiaro, scuro e automatico, che segue il sistema ad app aperta', async () => {
    await vai(p, 'impostazioni');
    const stato = () => p.evaluate(() => [document.documentElement.dataset.tema, getComputedStyle(document.body).backgroundColor, document.querySelector('meta[name="theme-color"]').content,
      document.querySelector('#vista [aria-pressed="true"][id^="tema-"]').id, document.activeElement.id, document.querySelector('#aspetto .sezione-riassunto').textContent]);
    await p.click('#tema-' + altro);
    assert.deepEqual(await stato(), [altro, rgb(FONDO[altro]), FONDO[altro], 'tema-' + altro, 'tema-' + altro, 'Tema ' + altro]);
    await composta(p, 'impostazioni, tema ' + altro);
    await p.reload({ waitUntil: 'domcontentloaded' });   // la scelta resta, ed è applicata prima del primo disegno
    await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(() => [window.__spia.temaSenzaCorpo, document.documentElement.dataset.tema]), [true, altro]);
    await vai(p, 'impostazioni');
    await p.click('#tema-' + tema);
    assert.equal((await stato())[0], tema);
    await p.click('#tema-auto');
    assert.deepEqual((await stato()).slice(0, 2), [tema, rgb(FONDO[tema])]);
    await p.emulateMedia({ colorScheme: schema === 'dark' ? 'light' : 'dark' });   // il dispositivo cambia tema mentre l'app è aperta
    await finche(p, a => document.documentElement.dataset.tema === a, altro);
    assert.equal(await p.evaluate(() => getComputedStyle(document.body).backgroundColor), rgb(FONDO[altro]));
    await p.emulateMedia({ colorScheme: schema });
    await finche(p, a => document.documentElement.dataset.tema === a, tema);
  });

  await t.test('avvio a tocco: resta finché non si entra, con Invio, Spazio, Esc o tocco', async () => {
    await vai(p, 'impostazioni');
    await p.click('#avvio-tocco');
    assert.equal(await p.getAttribute('#avvio-tocco', 'aria-pressed'), 'true');
    for (const entra of ['Enter', 'Space', 'Escape', 'tocco']) {
      await nuovaSessione(p);
      assert.equal(await avvio(p), 'tocco');
      if (entra === 'Enter') {
        await pausa(2300);   // ben oltre il tempo della schermata "a tempo"
        assert.equal(await avvio(p), 'tocco', 'non esce da sola');
        // l'invito è una riga di testo, non un pulsante con la cornice
        assert.deepEqual(await p.evaluate(() => { const e = document.querySelector('.avvio-entra'), s = getComputedStyle(e); return [s.display !== 'none', e.textContent, s.borderTopWidth, getComputedStyle(document.getElementById('vista')).visibility]; }),
          [true, 'Tocca per continuare', '0px', 'hidden']);
        await p.keyboard.press('a'); await p.keyboard.press('Tab');
        assert.equal(await avvio(p), 'tocco', 'gli altri tasti non fanno entrare');
      }
      if (entra === 'tocco') await p.mouse.click(largo / 2, alto / 3); else await p.keyboard.press(entra);
      await senzaAvvio(p);
      assert.equal(await p.evaluate(() => location.hash), '#impostazioni', 'sotto non è successo nulla');
    }
  });

  await t.test('riduci movimento: a tocco resta ferma, a tempo non compare', async () => {
    await p.emulateMedia({ reducedMotion: 'reduce', colorScheme: schema });
    await nuovaSessione(p);
    assert.equal(await avvio(p), 'tocco');
    assert.deepEqual(await p.evaluate(() => [getComputedStyle(document.querySelector('.marchio-punto')).animationName, getComputedStyle(document.querySelector('#avvio .nome-app')).animationName]), ['none', 'none']);
    await p.keyboard.press('Enter'); await senzaAvvio(p);
    await vai(p, 'impostazioni');
    await p.click('#avvio-tempo');
    await nuovaSessione(p); await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(() => window.__spia.avvii), [], 'a tempo con riduci movimento: mai comparsa');
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.interruttore'), '::after').transitionDuration), '0s');
    await p.emulateMedia({ reducedMotion: 'no-preference', colorScheme: schema });
  });

  await t.test('avvio spento: l\'app si apre direttamente, senza lampi', async () => {
    await vai(p, 'impostazioni');
    await p.click('#avvio-no');
    assert.equal(await p.getAttribute('#avvio-no', 'aria-pressed'), 'true');
    await nuovaSessione(p); await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(() => [window.__spia.avvii, getComputedStyle(document.getElementById('avvio')).display]), [[], 'none']);
    await vai(p, 'impostazioni');
    await p.click('#avvio-tempo');
    assert.equal(await p.evaluate(k => localStorage.getItem(k), NOME + '-avvio'), 'tempo');
  });

  await t.test('icone di aiuto: si spengono dalle Impostazioni, la Guida resta raggiungibile', async () => {
    const visibili = () => p.evaluate(() => [...document.querySelectorAll('.i')].filter(e => e.getBoundingClientRect().width).length);
    await vai(p, 'impostazioni');
    assert.equal(await visibili(), 9);   // tema, avvio, ambienti, icone, copia, esempi, pacchetto, chiave, costo e dati; Dropbox non è attivo e non c'è
    await p.click('#aiuti');
    assert.deepEqual([await p.getAttribute('#aiuti', 'aria-checked'), await visibili(), await p.textContent('#aiuto .sezione-riassunto')], ['false', 0, 'Icone spente']);
    await composta(p, 'impostazioni senza icone');
    await vai(p, '');
    assert.equal(await visibili(), 0);
    await composta(p, 'schermata principale senza icone');
    await vai(p, 'impostazioni');
    await p.click('#apri-guida');
    await finche(p, () => location.hash === '#guida' && document.getElementById('guida-tema'));
    // e con la Guida il punto sui limiti dell'app: chi spegne le "i" lo trova lo stesso
    await vai(p, 'impostazioni');
    await p.click('#apri-limiti');
    await finche(p, () => location.hash === '#guida/percLimiti' && document.getElementById('guida-percLimiti').open);
    assert.match(await p.textContent('#guida-percLimiti'), /medico/);
    await vai(p, 'impostazioni');
    await p.click('#aiuti');
    assert.equal(await visibili(), 9);   // tema, avvio, ambienti, icone, copia, esempi, pacchetto, chiave, costo e dati; Dropbox non è attivo e non c'è
  });

  await t.test('avvisi: su una riga, al massimo due; uno con un\'azione non viene mai spinto fuori; il Tab porta sull\'azione e riporta indietro', async () => {
    await vai(p, 'impostazioni');
    const testi = () => p.evaluate(() => [...document.querySelectorAll('.avviso > span')].map(s => s.textContent));
    const fondo = () => p.evaluate(() => getComputedStyle(document.getElementById('vista')).paddingBottom);
    assert.equal(await fondo(), '24px');
    await p.evaluate(() => { for (const n of [1, 2, 3]) avviso('notizia ' + n); });
    assert.deepEqual(await testi(), ['notizia 2', 'notizia 3'], 'delle notizie restano le ultime due');
    await svuotaAvvisi(p);
    await p.evaluate(() => { window.__fatte = []; for (const n of ['Uno', 'Due']) avviso(n, { azione: { testo: 'Fai', fai: () => window.__fatte.push(n) } }); for (const n of [1, 2, 3]) avviso('notizia ' + n); });
    assert.deepEqual(await testi(), ['Uno', 'Due', 'notizia 3'], 'le azioni restano tutte, delle notizie resta l\'ultima');
    assert.deepEqual(await p.evaluate(() => { const a = document.getElementById('avvisi'), r = a.getBoundingClientRect(), b = getComputedStyle(a.querySelector('button'));
      return [getComputedStyle(a).position, r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, b.borderTopColor === 'rgba(0, 0, 0, 0)', getComputedStyle(document.getElementById('vista')).paddingBottom]; }), ['fixed', true, true, '128px']);
    await composta(p, 'avvisi');
    await p.click('.avviso >> nth=0 >> button');
    assert.deepEqual([await p.evaluate(() => window.__fatte), await testi()], [['Uno'], ['Due', 'notizia 3']]);
    await svuotaAvvisi(p);
    // un testo lungo non alza l'avviso: una riga, troncata
    await p.evaluate(() => avviso('Eliminata: Rata del mutuo della casa al mare con assicurazione inclusa e spese', { azione: { testo: 'Annulla', fai: () => {} } }));
    await p.evaluate(() => avviso('Aggiunta: una voce dal nome piuttosto lungo, per vedere se esce dallo schermo'));
    assert.ok(await p.evaluate(() => [...document.querySelectorAll('.avviso')].every(a => a.getBoundingClientRect().height <= 56)));
    await composta(p, 'avvisi con testo lungo');
    await svuotaAvvisi(p);
    // tastiera: con un avviso con azione a schermo, il primo Tab va sulla sua azione e il successivo riporta dove si era
    await p.focus('#tema-chiaro');
    await p.evaluate(() => avviso('Fatto', { azione: { testo: 'Annulla', fai: () => window.__fatte.push('annullato') } }));
    const fuoco = () => p.evaluate(() => document.activeElement.id || document.activeElement.textContent);
    await p.keyboard.press('Tab');
    assert.equal(await fuoco(), 'Annulla', 'l\'azione è il passo successivo del Tab');
    await p.keyboard.press('Tab');
    assert.equal(await fuoco(), 'tema-chiaro', 'un altro Tab riporta dove si era');
    await p.keyboard.press('Tab');
    assert.equal(await fuoco(), 'tema-scuro', 'poi il Tab prosegue come sempre');
    await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab');
    await svuotaAvvisi(p);
    await p.evaluate(() => avviso('Fatto', { azione: { testo: 'Annulla', fai: () => window.__fatte.push('annullato') } }));
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
    assert.deepEqual([await p.evaluate(() => window.__fatte.at(-1)), await p.locator('.avviso').count(), (await fuoco()).startsWith('tema-')], ['annullato', 0, true], 'azione fatta da tastiera, il fuoco torna dov\'era');
    // a tempo: escono da soli, e con loro lo spazio in fondo alla pagina
    await p.evaluate(() => avviso('una notizia'));
    await pausa(3300);
    assert.deepEqual([await p.locator('.avviso').count(), await fondo()], [0, '24px']);
  });

  await t.test('salvataggio che non riesce: striscia fissa e bassa con il rimedio, ogni azione dà un esito, nulla si perde, il tema si applica lo stesso', async () => {
    await vai(p, 'impostazioni');
    const prima = await salvati();
    await guasta(p);
    await p.click('#aiuti');   // una modifica qualsiasi: l'interruttore delle icone
    await finche(p, () => document.querySelector('#striscia p'));
    const s = await p.evaluate(() => { const st = document.getElementById('striscia'), r = st.getBoundingClientRect(), colonna = document.getElementById('vista').getBoundingClientRect();
      return { testo: st.querySelector('p').textContent, ruolo: st.getAttribute('role'), pulsanti: [...st.querySelectorAll('.azioni .btn')].map(b => b.textContent), aiuto: st.querySelector('.i') && st.querySelector('.i').dataset.i,
        bassa: r.height <= 96, allineata: Math.round(st.querySelector('p').getBoundingClientRect().left - colonna.left) }; });
    // la "i" della striscia è nascosta, perché la modifica di prova ha spento proprio le icone: la si riaccende in memoria per guardarla
    assert.deepEqual(s, { testo: 'Non salvato: esporta una copia.', ruolo: 'alert', pulsanti: ['Esporta', 'Riprova'], aiuto: 'salvataggio', bassa: true, allineata: 16 });
    assert.deepEqual([await p.getAttribute('#aiuti', 'aria-checked'), await salvati()], ['false', prima], 'la modifica resta a schermo, ciò che era salvato è intatto');
    await p.click('#aiuti');
    await p.click('#tema-' + altro);   // senza archivio la scelta vale comunque finché l'app è aperta
    assert.deepEqual([await temaDi(p), await p.evaluate(() => getComputedStyle(document.body).backgroundColor), await salvati()], [altro, rgb(FONDO[altro]), prima]);
    await pausa(3300);
    assert.equal(await p.locator('#striscia p').count(), 1, 'la striscia non sparisce da sola');
    await p.evaluate(() => { document.getElementById('vista').style.paddingBottom = '1500px'; scrollTo(0, 300); });
    assert.ok(await p.evaluate(() => document.getElementById('striscia').getBoundingClientRect().top >= 0), 'resta a vista scorrendo');
    await p.evaluate(() => { document.getElementById('vista').style.paddingBottom = ''; scrollTo(0, 0); });
    await composta(p, 'striscia');
    await p.click('#striscia .i');   // il resto lo spiega la "i"
    assert.deepEqual(await p.evaluate(() => { const q = document.querySelector('.riquadro'), b = q.getBoundingClientRect(); return [q.querySelector('h3').textContent, b.top >= document.querySelector('#striscia p').getBoundingClientRect().bottom, b.left >= 0 && b.right <= innerWidth]; }), [AIUTO.salvataggio.titolo, true, true]);
    await p.keyboard.press('Escape');
    const copia = await scarico(p, () => p.click('#striscia .azioni .btn >> nth=0'));
    assert.match(copia.nome, new RegExp(`^${NOME}-copia-\\d{4}-\\d{2}-\\d{2}\\.json$`));
    assert.equal(JSON.parse(copia.testo).dati.imp.tema, altro, 'la copia esportata contiene anche l\'ultima modifica');
    await finche(p, () => [...document.querySelectorAll('.avviso')].some(a => a.textContent.startsWith('Copia esportata: ')));
    await p.click('#striscia .azioni .btn >> nth=1');   // Riprova, ancora senza spazio: la striscia resta e lo dice
    await avvisoIntero(p, 'Il salvataggio non riesce ancora');
    assert.equal(await p.locator('#striscia p').count(), 1);
    await ripara(p);
    await p.click('#striscia .azioni .btn >> nth=1');
    await avvisoIntero(p, 'Salvato');
    assert.deepEqual([await p.locator('#striscia p').count(), JSON.parse(await salvati()).imp.tema], [0, altro], 'salvato: la striscia va via');
    await p.click('#tema-auto');
    await svuotaAvvisi(p);
  });

  await t.test('esporta e importa: esito a schermo, copia di sicurezza prima di importare, Annulla finché i dati non cambiano ancora, file sbagliati spiegati; la finestra si chiude con Indietro, velo, Esc', async () => {
    await vai(p, 'impostazioni');
    const riassunto = await p.evaluate(() => riassuntoDati(D));
    assert.match(await p.textContent('#dati .sezione-riassunto'), new RegExp('^' + riassunto + ', salvato \\d\\d:\\d\\d$'));
    assert.ok(await p.evaluate(() => { const r = document.querySelector('#dati .sezione-riassunto'); return r.scrollWidth <= r.clientWidth; }), 'riassunto intero');
    const copia = await scarico(p, () => p.click('#esporta'));
    const pacco = JSON.parse(copia.testo), prima = await dati();
    assert.deepEqual([pacco.app, pacco.versione, JSON.stringify(pacco.dati)], [NOME, inLinea(), prima]);
    await finche(p, n => [...document.querySelectorAll('.avviso')].some(a => a.textContent === 'Copia esportata: ' + n), copia.nome);
    await svuotaAvvisi(p);
    // nel file: gli stessi dati con un'altra preferenza. Non c'è nulla da unire, quindi "Unisci" non viene offerto
    const nelFile = structuredClone(pacco);
    nelFile.dati.imp.tema = altro;
    await importa(p, JSON.stringify(nelFile)); await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => [[...document.querySelectorAll('dialog p')].map(e => e.textContent).slice(0, 2), [...document.querySelectorAll('dialog .azioni button')].map(b => b.textContent)]),
      [[`Nel file: ${riassunto}. Qui: ${riassunto}.`, 'Il file non porta nulla di nuovo: non c\'è niente da unire.'], ['Sostituisci']]);
    await composta(p, 'finestra di importazione');
    // Indietro chiude la finestra e lascia la schermata dov'era; anche un tocco sul velo e anche Esc
    await p.goBack(); await finestraChiusa(p);
    assert.deepEqual([await p.evaluate(() => location.hash), await dati()], ['#impostazioni', prima]);
    await importa(p, JSON.stringify(nelFile)); await finestraAperta(p);
    await p.mouse.click(4, 4); await finestraChiusa(p);
    await importa(p, JSON.stringify(nelFile)); await finestraAperta(p);
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    assert.deepEqual([await p.evaluate(() => location.hash), await dati()], ['#impostazioni', prima]);
    // Sostituisci: prima esporta da sola la copia dei dati di adesso; porta anche le preferenze; Annulla rimette tutto
    await importa(p, JSON.stringify(nelFile)); await finestraAperta(p);
    const sicurezza = await scarico(p, () => p.click('#sostituisci'));
    await finestraChiusa(p);
    assert.match(sicurezza.nome, new RegExp(`^${NOME}-prima-di-importare-`));
    assert.equal(JSON.stringify(JSON.parse(sicurezza.testo).dati), prima);
    assert.deepEqual([await temaDi(p), await dati()], [altro, JSON.stringify(nelFile.dati)]);
    await avvisoIntero(p, 'Dati sostituiti');
    await p.click('.avviso.con-azione button');   // Annulla
    assert.deepEqual([await temaDi(p), await dati(), await salvati()], [tema, prima, prima]);
    await svuotaAvvisi(p);
    // se dopo l'importazione i dati cambiano ancora, "Annulla" non li riporta indietro (cancellerebbe la modifica): lo dice, e resta la copia
    await importa(p, JSON.stringify(nelFile)); await finestraAperta(p);
    await scarico(p, () => p.click('#sostituisci'));
    await finestraChiusa(p);
    await p.click('#aiuti');
    const cambiati = await dati();
    await p.click('.avviso.con-azione button');
    await avvisoIntero(p, 'Non più annullabile: c\'è la copia');
    assert.deepEqual([await dati(), await salvati()], [cambiati, cambiati]);
    await svuotaAvvisi(p);
    // se il salvataggio non riesce, l'avviso non dice che è andata bene
    await guasta(p);
    await importa(p, JSON.stringify(nelFile)); await finestraAperta(p);
    await scarico(p, () => p.click('#sostituisci'));
    await finestraChiusa(p);
    await avvisoIntero(p, 'Sostituiti, non salvati');
    assert.equal(await p.locator('#striscia p').count(), 1);
    await ripara(p);
    await p.click('.avviso.con-azione button');   // Annulla: tornano i dati di prima, e questa volta si salvano
    assert.deepEqual([await dati(), await salvati(), await p.locator('#striscia p').count()], [cambiati, cambiati, 0]);
    await svuotaAvvisi(p);
    // file sbagliati: ognuno con il suo motivo, e nulla cambia
    const sbagliati = [['non sono dati', 'Questo file non si legge'], [JSON.stringify({ app: 'altra', dati: pacco.dati }), 'È la copia di un\'altra app'],
      [JSON.stringify({ ...pacco, dati: { ...pacco.dati, schema: 99 } }), 'Copia più nuova: aggiorna l\'app'], [JSON.stringify({ app: NOME, dati: 5 }), 'Questo file non è una copia'], ['', 'Questo file non si legge']];
    for (const [testo, motivo] of sbagliati) {
      await importa(p, testo);
      await avvisoIntero(p, motivo);
      assert.deepEqual([await p.locator('dialog').count(), await dati()], [0, cambiati]);
      await svuotaAvvisi(p);
    }
    // i dati senza involucro, come quelli scaricati dalla schermata di recupero, si importano; e così si torna ai dati di partenza
    await importa(p, prima); await finestraAperta(p);
    await scarico(p, () => p.click('#sostituisci'));
    await finestraChiusa(p);
    assert.deepEqual([await dati(), await p.evaluate(() => !!(history.state && history.state.finestra))], [prima, false]);
    await svuotaAvvisi(p);
  });

  await t.test('foglio: dal basso o al centro, testa e azioni sempre in vista, il corpo scorre; fuoco dentro e poi restituito; Riprendi; più livelli', async () => {
    await vai(p, 'impostazioni');
    const apriFoglio = (nome, righe = 40) => p.evaluate(([nome, righe]) => {
      const salvaFinta = () => { window.__salvato = document.getElementById('prova-campo').value; f.close(); };
      const f = finestra({ titolo: nome, aiuto: info('tema', () => 'Adesso: ' + D.imp.tema + '.'), invia: salvaFinta, azioni: [el('button.btn', { type: 'button', testo: 'Altro' }), el('button.btn.principale', { type: 'submit', id: 'prova-salva', testo: 'Salva' })] },
        el('div', {}, el('label.etichetta', { for: 'prova-campo', testo: 'Campo' }), el('input.casella', { id: 'prova-campo', value: 'uno' })),
        Array.from({ length: righe }, (_, i) => el('p', { testo: 'Riga ' + i })), el('input.casella', { id: 'prova-ultimo', 'aria-label': 'Ultimo' }));
      window.__f = f;
    }, [nome, righe]);
    const forma = () => p.evaluate(() => {
      const r = s => { const b = [...document.querySelectorAll(s)].at(-1).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
      const c = __f.corpo, [fs, ft, fd, fb] = r('dialog'), testa = r('.foglio-testa'), fondo = r('.foglio-fondo');
      return { sopra: ft, sotto: innerHeight - fb, sinistra: fs, destra: innerWidth - fd, scorre: c.scrollHeight > c.clientHeight, testaInVista: testa[1] >= ft && testa[1] >= 0, fondoInVista: fondo[3] <= fb && fondo[3] <= innerHeight };
    });
    await p.focus('#apri-guida');
    await apriFoglio('Prova'); await finestraAperta(p); await pausa(250);
    const f1 = await forma();
    assert.deepEqual([f1.scorre, f1.testaInVista, f1.fondoInVista, f1.sopra >= (largo < 600 ? 30 : 14)], [true, true, true, true], JSON.stringify(f1));
    if (largo < 600) assert.deepEqual([f1.sotto, f1.sinistra, f1.destra], [0, 0, 0], 'dal basso, a tutta larghezza');
    else assert.ok(f1.sotto >= 14 && Math.abs(f1.sinistra - f1.destra) <= 1 && Math.abs(f1.sopra - f1.sotto) <= 1, 'al centro');
    await composta(p, 'foglio');
    if (largo === 390) await immagine('foglio');
    assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H2', 'si apre dal titolo: la tastiera non sale da sola');
    // la "i" dentro il foglio legge il valore; Esc chiude prima lei, poi il foglio
    await p.click('dialog .i');
    assert.deepEqual(await p.evaluate(() => { const b = document.querySelector('.riquadro').getBoundingClientRect(); return [document.querySelector('.riquadro-valore').textContent, b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth]; }), ['Adesso: auto.', true]);
    await composta(p, 'riquadro in un foglio');
    await p.keyboard.press('Escape');
    assert.deepEqual([await p.locator('.riquadro').count(), await p.locator('dialog').count()], [0, 1]);
    // il Tab gira dentro il foglio, nei due versi
    await p.focus('#prova-salva'); await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => document.activeElement.closest('dialog') !== null && document.activeElement.className.includes('i')), true);
    await p.keyboard.press('Shift+Tab');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'prova-salva');
    // telefono girato: resta un foglio dal basso, con le azioni in vista
    if (largo === 390) {
      await p.setViewportSize({ width: 844, height: 390 }); await pausa(100);
      const g = await forma();
      assert.deepEqual([g.sotto, g.scorre, g.testaInVista, g.fondoInVista], [0, true, true, true]);
      await immagine('foglio-girato');
      await p.setViewportSize({ width: largo, height: alto }); await pausa(100);
    }
    // la tastiera del telefono copre 260 px: il foglio sale e l'ultimo campo resta in vista
    if (largo < 600) {
      await p.focus('#prova-ultimo');
      await p.evaluate(() => { Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => innerHeight - 260 }); visualViewport.dispatchEvent(new Event('resize')); });
      const t = await forma();
      const campo = await p.evaluate(() => { const b = document.getElementById('prova-ultimo').getBoundingClientRect(), c = __f.corpo.getBoundingClientRect(); return b.top >= c.top - 1 && b.bottom <= c.bottom + 1 && b.bottom <= innerHeight - 260; });
      assert.deepEqual([t.sotto, t.testaInVista, campo], [260, true, true]);
      await p.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')); });
      assert.equal((await forma()).sotto, 0);
    }
    // chiuso senza aver scritto nulla: nessun avviso, e il fuoco torna da dove si era partiti
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    assert.deepEqual([await p.locator('.avviso').count(), await p.evaluate(() => document.activeElement.id)], [0, 'apri-guida']);
    // chiuso dopo aver scritto, in ogni modo: Riprendi lo riapre com'era; salvato, non c'è nulla da riprendere
    for (const modo of ['chiudi', 'velo', 'esc', 'indietro']) {
      await apriFoglio('Prova'); await finestraAperta(p); await pausa(250);
      await p.fill('#prova-campo', 'due');
      if (modo === 'chiudi') await p.click('.foglio-chiudi'); else if (modo === 'velo') await p.mouse.click(3, 3); else if (modo === 'esc') await p.keyboard.press('Escape'); else await p.goBack();
      await finestraChiusa(p);
      await avvisoIntero(p, 'Modifiche non salvate');
      await p.click('.avviso.con-azione button'); await finestraAperta(p);
      assert.equal(await p.inputValue('#prova-campo'), 'due', modo);
      await p.focus('#prova-campo'); await p.keyboard.press('Enter'); await finestraChiusa(p);
      assert.deepEqual([await p.evaluate(() => window.__salvato), await p.locator('.avviso').count(), await p.evaluate(() => location.hash)], ['due', 0, '#impostazioni']);
    }
    // due fogli: Indietro ne chiude uno alla volta, e resta la schermata
    await apriFoglio('Primo', 1); await apriFoglio('Secondo', 1);
    await finche(p, () => history.state.finestra === 2);
    await p.goBack();
    await finche(p, () => document.querySelectorAll('dialog').length === 1 && history.state.finestra === 1);
    assert.equal(await p.getAttribute('dialog', 'aria-label'), 'Primo');
    await p.goBack(); await finestraChiusa(p);
    // chiuderne uno e aprirne subito un altro: il passo nella cronologia resta uno
    await apriFoglio('Primo', 1);
    await p.evaluate(() => { __f.close(); }); await apriFoglio('Secondo', 1);
    await finche(p, () => document.querySelectorAll('dialog').length === 1 && history.state.finestra === 1);
    await pausa(150);
    assert.equal(await p.getAttribute('dialog', 'aria-label'), 'Secondo');
    // cambia il contenuto dello stesso foglio
    const fuocoScorsa = await p.evaluate(() => {
      const righe = () => Array.from({ length: 60 }, (_, i) => el('button.btn', { type: 'button', id: 'riga-' + i, testo: 'Riga ' + i }));
      __f.cambia({ titolo: 'Lungo' }, righe()); document.getElementById('riga-50').focus(); const y = __f.corpo.scrollTop;
      __f.cambia({ titolo: 'Lungo', resta: true }, righe());
      const dopo = [y > 0 && __f.corpo.scrollTop === y, document.activeElement.id];
      __f.cambia({ titolo: 'Lungo' }, righe());
      return [...dopo, __f.corpo.scrollTop, document.activeElement.tagName];
    });
    assert.deepEqual(fuocoScorsa, [true, 'riga-50', 0, 'H2']);
    await p.evaluate(() => __f.cambia({ titolo: 'Terzo' }, el('p', { testo: 'nuovo' })));
    assert.deepEqual(await p.evaluate(() => [document.querySelectorAll('dialog').length, __f.getAttribute('aria-label'), __f.corpo.textContent, document.querySelector('.foglio-fondo')]), [1, 'Terzo', 'nuovo', null]);
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    assert.equal(await p.evaluate(() => location.hash), '#impostazioni');
  });

  await t.test('ricarica a metà di un foglio: un avviso dice quale, e riaprendolo i testi ci sono; se i dati sotto sono cambiati no', async () => {
    const apriFoglio = valore => p.evaluate(v => { window.__sentiti = 0; finestra({ titolo: 'Peso' }, el('input.casella', { id: 'prova-peso', 'aria-label': 'Peso', value: v, oninput: () => { window.__sentiti++; } })); }, valore);
    await apriFoglio('80'); await finestraAperta(p);
    await p.fill('#prova-peso', '79,4');
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p); await finestraChiusa(p);
    await avvisoIntero(p, 'Testi tenuti: riapri "Peso"');
    await apriFoglio('80'); await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => [document.getElementById('prova-peso').value, window.__sentiti]), ['79,4', 1], 'il campo avvisa chi lo legge');
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p); await finestraChiusa(p);
    await apriFoglio('75'); await finestraAperta(p);
    assert.equal(await p.inputValue('#prova-peso'), '75', 'un altro valore di partenza: il testo di prima non c\'entra');
    await p.keyboard.press('Escape'); await finestraChiusa(p); await svuotaAvvisi(p);
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
    await svuotaAvvisi(p); await p.evaluate(() => { bozzaFoglio = null; });
  });

  await t.test('una schermata che non si apre lo dice e offre il rimedio; il promemoria della copia compare e se ne va esportando', async () => {
    await vai(p, 'cibo');
    const q = await contesto.newPage();   // senza ascolto della console: qui l'errore è voluto
    await apri(q);
    await q.evaluate(() => { window.vistaCibo = () => { throw new Error('prova'); }; location.hash = '#cibo'; });
    await finche(q, () => document.querySelector('.recupero'));
    assert.deepEqual(await q.evaluate(() => [document.querySelector('.recupero h2').textContent, [...document.querySelectorAll('.recupero .btn')].map(b => b.textContent)]), ['Questa schermata non si apre', ['Esporta', 'Apri le Impostazioni']]);
    await composta(q, 'schermata guasta');
    await q.click('.recupero a');
    await finche(q, () => document.getElementById('versione'));
    await q.close();
    const prima = await dati();
    await p.evaluate(() => { localStorage.removeItem(CHIAVE_COPIA); for (let i = 1; i < 9; i++) D.giorni['2026-01-0' + i] = { pasti: {}, allenamento: null, peso: null, vita: null, modificato: 1 }; disegna(); });
    assert.deepEqual(await p.evaluate(() => [document.getElementById('ingranaggio').getAttribute('aria-label'), getComputedStyle(document.getElementById('ingranaggio'), '::after').content]), ['Impostazioni, copia di sicurezza da fare', '""']);
    if (largo === 390) await immagine('promemoria');
    await vai(p, 'impostazioni');
    assert.equal(await p.textContent('#dati .sezione-riassunto'), '8 giorni segnati, copia da fare');
    await scarico(p, () => p.click('#esporta'));
    assert.equal(/copia da fare/.test(await p.textContent('#dati .sezione-riassunto')), false);
    assert.equal(await p.getAttribute('#ingranaggio', 'aria-label'), 'Impostazioni');
    await p.evaluate(v => { D = JSON.parse(v); salva(); disegna(); }, prima);
    await svuotaAvvisi(p);
  });

  await t.test('due schede aperte: ciò che una salva compare nell\'altra; una scheda che non riesce a salvare non perde ciò che ha in memoria', async () => {
    const q = ascolta(await contesto.newPage());
    await apri(q);
    await vai(p, 'impostazioni');
    await p.click('#aiuti');
    await finche(q, () => document.documentElement.dataset.aiuti === 'no' && D.imp.aiuti === false);
    // la seconda scheda non riesce a salvare: la sua scelta resta in memoria anche quando la prima salva altro
    await vai(q, 'impostazioni');
    await guasta(q);
    await q.click('#tema-' + altro);
    await finche(q, () => document.querySelector('#striscia p'));
    await p.click('#aiuti');
    await finche(q, () => modifiche > 0 && document.getElementById('aiuti'));
    await pausa(300);
    assert.deepEqual(await q.evaluate(() => [D.imp.tema, document.documentElement.dataset.tema, document.querySelectorAll('#striscia p').length, nonSalvato]), [altro, altro, 1, true]);
    await ripara(q);
    await q.click('#striscia .azioni .btn >> nth=1');
    await finche(p, a => D.imp.tema === a, altro);   // riuscito il salvataggio, la scelta arriva anche nella prima
    await q.close();
    await p.click('#tema-auto');
    if (await p.getAttribute('#aiuti', 'aria-checked') === 'false') await p.click('#aiuti');
    await svuotaAvvisi(p);
  });

  await t.test('dati illeggibili all\'avvio: non riparte vuota, mette da parte, offre di scaricare o ricominciare', async () => {
    const rotto = '{"schema":1,"voci":[{"id":"a","nome":"Pane","impor';
    await vai(p, '');
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [CHIAVE, rotto]);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('.recupero'));
    const r = await p.evaluate(([k, d]) => ({ titolo: document.querySelector('.recupero h2').textContent, testo: document.querySelector('.recupero p').textContent, ruolo: document.querySelector('.recupero').getAttribute('role'), pulsanti: [...document.querySelectorAll('.recupero button')].map(b => b.textContent),
      salvato: localStorage.getItem(k), daParte: localStorage.getItem(d), ingranaggio: document.getElementById('ingranaggio').hidden, altro: document.querySelectorAll('#vista > *').length }), [CHIAVE, DA_PARTE]);
    assert.deepEqual(r, { titolo: 'I dati salvati non si leggono', testo: 'Non è stato cancellato nulla: i dati sono stati messi da parte così come sono.', ruolo: 'alert', pulsanti: ['Scarica i dati', 'Ricomincia'], salvato: rotto, daParte: rotto, ingranaggio: true, altro: 1 });
    await composta(p, 'recupero');
    await p.reload({ waitUntil: 'domcontentloaded' });   // anche riaprendo, finché non si sceglie nulla viene toccato
    await finche(p, () => document.querySelector('.recupero'));
    assert.equal(await salvati(), rotto);
    const grezzi = await scarico(p, () => p.click('#scarica-grezzi'));
    assert.deepEqual([grezzi.testo, /-dati-da-parte-.*\.txt$/.test(grezzi.nome)], [rotto, true]);
    // due schede sulla schermata di recupero: la prima ricomincia e lavora, la seconda ricomincia e prende ciò che c'è, senza sovrascrivere
    const q = ascolta(await contesto.newPage());
    await q.goto(INDIRIZZO, { waitUntil: 'domcontentloaded' });
    await finche(q, () => document.querySelector('.recupero'));
    await p.click('#ricomincia');
    await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(([k, d]) => [JSON.stringify(D) === JSON.stringify(datiNuovi(false)), localStorage.getItem(k) === JSON.stringify(D), localStorage.getItem(d), document.getElementById('ingranaggio').hidden], [CHIAVE, DA_PARTE]), [true, true, rotto, false], 'archivio nuovo, senza le voci di esempio; la copia da parte resta');
    await vai(p, 'impostazioni');
    await p.click('#aiuti');
    const lavoro = await salvati();
    await q.mouse.click(5, 5);
    await q.click('#ricomincia');
    await senzaAvvio(q);
    assert.deepEqual([await q.evaluate(() => JSON.stringify(D)), await salvati()], [lavoro, lavoro], 'il lavoro fatto nell\'altra scheda non è stato sostituito');
    await q.close();
    await p.click('#aiuti');
    // i dati messi da parte restano scaricabili dalle Impostazioni
    assert.equal(await p.textContent('#scarica-da-parte'), 'Scarica i dati');
    assert.equal((await scarico(p, () => p.click('#scarica-da-parte'))).testo, rotto);
    await composta(p, 'impostazioni con dati da parte');
    // un secondo incidente: la prima copia resta, la seconda le sta accanto; ognuna si toglie, con Annulla
    const rotto2 = rotto + 'X';
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [CHIAVE, rotto2]);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('.recupero'));
    await p.click('#ricomincia');
    await senzaAvvio(p);
    await vai(p, 'impostazioni');
    assert.deepEqual(await p.evaluate(() => datiDaParte().map(c => c.grezzo)), [rotto, rotto2]);
    assert.equal((await scarico(p, () => p.click('#scarica-da-parte-2'))).testo, rotto2);
    await composta(p, 'due copie da parte');
    await svuotaAvvisi(p);
    await p.click('#togli-da-parte');
    assert.equal(await p.locator('#scarica-da-parte-2').count(), 0);
    await p.click('.avviso.con-azione button');
    assert.equal(await p.evaluate(() => datiDaParte().length), 2);
    // con i due posti occupati, un terzo testo non ne cancella nessuno: l'app lo dice e chiede prima di ricominciare
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [CHIAVE, rotto + 'Y']);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('.recupero'));
    assert.match(await p.textContent('.recupero'), /Ci sono già due copie messe da parte, che restano/);
    await p.click('#ricomincia'); await finestraAperta(p);
    await p.click('#cancella'); await senzaAvvio(p); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => datiDaParte().map(c => c.grezzo).sort()), [rotto, rotto2].sort());
    await p.evaluate(() => { for (const c of datiDaParte()) togliDaParte(c.posto); });
  });

  await t.test('dati illeggibili e troppo grandi per metterli da parte: l\'app lo dice, e "Ricomincia" non li cancella senza un sì esplicito', async () => {
    // archivio vero, senza simulazioni: tre milioni e mezzo di caratteri troncati non lasciano il posto per una seconda copia
    const lunghi = await p.evaluate(([k, d]) => { localStorage.removeItem(d); const grezzo = '{"schema":1,"voci":[{"id":"a","nome":"' + 'x'.repeat(3500000); localStorage.setItem(k, grezzo); return grezzo.length; }, [CHIAVE, DA_PARTE]);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('.recupero'));
    const stato = () => p.evaluate(([k, d]) => [localStorage.getItem(k).length, localStorage.getItem(d), document.querySelectorAll('.recupero').length], [CHIAVE, DA_PARTE]);
    assert.equal(await p.textContent('.recupero p'), 'Non è stato cancellato nulla, ma manca lo spazio per metterne da parte una copia: scaricali prima di ricominciare.');
    assert.deepEqual(await stato(), [lunghi, null, 1]);
    await composta(p, 'recupero senza copia');
    await p.click('#ricomincia');   // non ricomincia: chiede
    await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => [document.querySelector('dialog h2').textContent, [...document.querySelectorAll('dialog button')].map(b => b.textContent)]), ['Cancellare i dati vecchi?', ['Chiudi', 'Cancella e ricomincia', 'Scarica i dati']]);
    await composta(p, 'conferma di cancellazione');
    assert.deepEqual(await stato(), [lunghi, null, 1], 'finché non si conferma l\'originale è intatto');
    await p.click('dialog button >> nth=0'); await finestraChiusa(p);
    assert.deepEqual(await stato(), [lunghi, null, 1]);
    await p.click('#ricomincia'); await finestraAperta(p);
    const grezzi = await scarico(p, () => p.click('#scarica-prima'));
    await finestraChiusa(p);
    assert.deepEqual([grezzi.testo.length, await stato()], [lunghi, [lunghi, null, 1]], 'scaricati per intero, e ancora al loro posto');
    await p.click('#ricomincia');   // ora che sono stati scaricati, ricomincia senza chiedere altro
    await senzaAvvio(p);
    assert.deepEqual(await p.evaluate(k => [localStorage.getItem(k) === JSON.stringify(D), JSON.stringify(D) === JSON.stringify(datiNuovi(false))], CHIAVE), [true, true]);
    // senza averli scaricati serve il sì esplicito: "Cancella e ricomincia"
    await p.evaluate(k => localStorage.setItem(k, '{"schema":1,"voci":[{"id":"a","nome":"' + 'x'.repeat(3500000)), CHIAVE);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('.recupero'));
    await p.click('#ricomincia'); await finestraAperta(p);
    await p.click('#cancella');
    await senzaAvvio(p);
    await finestraChiusa(p);
    assert.equal(await p.evaluate(k => localStorage.getItem(k) === JSON.stringify(D), CHIAVE), true);
    // dati scritti da una versione più nuova: lo dice, e indica il rimedio
    await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ ...D, schema: 99 })), CHIAVE);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('.recupero'));
    assert.deepEqual(await p.evaluate(() => [document.querySelector('.recupero h2').textContent, /ricarica la pagina con la rete attiva/.test(document.querySelector('.recupero').textContent)]), ['Dati di una versione più nuova', true]);
    await p.evaluate(([k, d]) => { localStorage.removeItem(k); localStorage.removeItem(d); }, [CHIAVE, DA_PARTE]);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await senzaAvvio(p);
  });

  await t.test('archivio non disponibile: l\'app parte lo stesso e lo dice; il tema si applica', async () => {
    const q = ascolta(await contesto.newPage());
    await q.addInitScript(() => { Storage.prototype.getItem = Storage.prototype.setItem = function () { throw new DOMException('chiuso', 'SecurityError'); }; });
    await q.goto(INDIRIZZO, { waitUntil: 'domcontentloaded' });
    await finche(q, () => document.querySelector('#vista > *') && D);
    assert.deepEqual(await q.evaluate(() => [window.__spia.avvii, JSON.stringify(D) === JSON.stringify(datiNuovi())]), [[], true], 'la schermata di avvio non blocca e l\'app è partita');
    assert.equal(await q.textContent('#striscia p'), 'Archivio negato: nulla resta salvato.');
    assert.deepEqual(await q.evaluate(() => [[...document.querySelectorAll('#striscia .azioni .btn')].map(b => b.textContent), document.getElementById('striscia').getBoundingClientRect().height <= 96]), [['Esporta', 'Riprova'], true]);
    await composta(q, 'archivio non disponibile');
    await q.click('#ingranaggio');
    await q.click('#tema-' + altro);
    assert.equal(await temaDi(q), altro);
    await q.close();
  });

  await t.test('senza rete l\'app si apre lo stesso', async () => {
    await vai(p, 'impostazioni');
    await finche(p, () => navigator.serviceWorker.controller);
    await finche(p, async n => (await caches.keys()).some(k => k.startsWith(n)), NOME + '-' + inLinea() + '-');
    await contesto.setOffline(true);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.getElementById('versione') && D);
    assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('titolo')).fontFamily.includes('Epilogue') && [400, 600, 800].every(w => [...document.fonts].some(f => f.family.includes('Epilogue') && f.weight === String(w) && f.status === 'loaded'))), true, 'caratteri incorporati');
    await contesto.setOffline(false);
  });

  await t.test('versione nuova pubblicata: l\'app se ne accorge tornando in primo piano; un solo avviso anche con due versioni; "Aggiorna" salva, porta all\'ultima e lo conferma; l\'altra scheda non perde nulla', async () => {
    const vecchia = inLinea();
    const avvisi = () => p.evaluate(() => [...document.querySelectorAll('.avviso.con-azione')].map(a => a.textContent));
    const inAttesa = v => finche(p, async v => { const r = await navigator.serviceWorker.getRegistration(); return r.waiting && (await caches.keys()).some(k => k.includes('-' + v + '-')); }, v, 15000);
    const primoPiano = q => q.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    // una seconda scheda con una modifica che non riesce a salvare
    const q = ascolta(await contesto.newPage());
    await apri(q); await vai(q, 'impostazioni');
    await guasta(q);
    await q.click('#tema-' + altro);
    await finche(q, () => document.querySelector('#striscia p'));
    // pubblicata la prima versione: senza tornare in primo piano non succede nulla; al ritorno l'app controlla e avvisa.
    // (la pausa lascia finire il controllo che il browser fa da sé dopo ogni apertura di pagina, qui quella della seconda scheda)
    await pausa(3000);
    const prima = prossimaVersione(largo);
    pubblica({ versione: prima });
    await pausa(1500);
    assert.deepEqual([await avvisi(), await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r.installing || r.waiting); })], [[], false], 'nessun controllo senza il ritorno in primo piano');
    await primoPiano(p);
    await inAttesa(prima);
    await avvisoIntero(p, 'Nuova versione pronta');
    assert.deepEqual([await avvisi(), await p.evaluate(() => [document.getElementById('versione').textContent, document.getElementById('aggiorna').textContent])], [['Nuova versione prontaAggiorna'], ['versione ' + vecchia, 'Aggiorna alla versione nuova']]);
    await composta(p, 'avviso di versione');
    if (tema === 'chiaro') {   // lasciato stare, l'avviso va via da solo; il pulsante resta in fondo alle Impostazioni
      await pausa(10300);
      assert.deepEqual([await p.locator('.avviso').count(), await p.locator('#aggiorna').count()], [0, 1]);
    }
    // esce una seconda versione prima di aver aggiornato: l'avviso resta uno solo
    const nuova = prossimaVersione(largo);
    pubblica({ versione: nuova });
    await primoPiano(p);
    await inAttesa(nuova);
    await finche(p, () => document.querySelectorAll('.avviso.con-azione').length === 1);
    await pausa(300);
    assert.deepEqual(await avvisi(), ['Nuova versione prontaAggiorna']);
    // ignorato e ricaricato a mano: resta la versione in uso, coerente, e l'avviso torna
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelectorAll('.avviso.con-azione').length === 1);
    assert.equal(await p.textContent('#versione'), 'versione ' + vecchia);
    // se il salvataggio non riesce non si ricarica
    await guasta(p);
    await p.click('.avviso button');
    await finche(p, () => document.querySelector('#striscia p'));
    await pausa(600);
    assert.equal(await p.textContent('#versione'), 'versione ' + vecchia);
    await ripara(p);
    await p.click('#striscia .azioni .btn >> nth=1');
    await finche(p, () => !document.querySelector('#striscia p'));
    const r2 = ascolta(await contesto.newPage());
    await apri(r2);
    await r2.evaluate(() => { finestra({ titolo: 'Prova' }, el('input.casella', { id: 'prova-r2', 'aria-label': 'Prova' })); });
    await r2.fill('#prova-r2', 'in scrittura');
    // "Aggiorna" dal fondo delle Impostazioni: salva, ricarica sull'ultima versione e lo conferma
    await p.evaluate(() => { D.imp.aiuti = false; });   // una modifica non ancora salvata
    await p.click('#aggiorna');
    await finche(p, v => document.getElementById('versione') && document.getElementById('versione').textContent === 'versione ' + v, nuova, 15000);
    await avvisoIntero(p, 'Aggiornata alla versione ' + nuova);
    assert.deepEqual(await p.evaluate(() => [document.querySelector('#avvio .mono').textContent, document.title, D.imp.aiuti, window.__spia.avvii, !!document.getElementById('aggiorna')]), ['versione ' + nuova, 'Impostazioni - ' + NOME, false, [], false]);
    assert.deepEqual(await p.evaluate(async () => (await caches.keys()).length), 1, 'le memorie delle versioni vecchie sono state cancellate');
    assert.ok(await p.evaluate(async v => (await caches.keys())[0].includes('-' + v + '-'), nuova));
    // una scheda con un foglio aperto aspetta che lo si chiuda, poi passa alla versione nuova da sola
    await finche(r2, () => document.querySelector('dialog[open]'));
    assert.deepEqual(await r2.evaluate(() => [document.querySelector('#avvio .mono').textContent, document.getElementById('prova-r2').value]), ['versione ' + vecchia, 'in scrittura']);
    await r2.keyboard.press('Escape');
    await svuotaAvvisi(r2);
    await finche(r2, v => document.querySelector('#avvio .mono').textContent === 'versione ' + v, nuova, 15000);
    await r2.close();
    // l'altra scheda, che non riesce a salvare, non è stata ricaricata: la sua modifica è ancora lì, con la striscia
    await pausa(500);
    assert.deepEqual(await q.evaluate(() => [document.querySelector('#avvio .mono').textContent, D.imp.tema, document.querySelectorAll('#striscia p').length]), ['versione ' + vecchia, altro, 1]);
    await q.close();
    await p.click('#aiuti');

    // stessa versione, contenuto cambiato (pubblicazione senza cambiare numero): l'app se ne accorge lo stesso
    const ritocco = 'ritocco di prova ' + nuova;
    pubblica({ ritocco });
    await primoPiano(p);
    await finche(p, () => document.querySelectorAll('.avviso.con-azione').length === 1, null, 15000);
    assert.equal(await p.evaluate(r => document.documentElement.innerHTML.includes(r), ritocco), false);
    await p.click('.avviso.con-azione button');
    await finche(p, r => document.documentElement.innerHTML.includes(r) && document.getElementById('versione'), ritocco, 15000);
    await contesto.setOffline(true);   // e senza rete si apre la pagina nuova
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, r => document.documentElement.innerHTML.includes(r) && document.getElementById('versione'), ritocco);
    await contesto.setOffline(false);
  });
});
