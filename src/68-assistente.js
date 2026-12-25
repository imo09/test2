// ASSISTENTE, I FOGLI: la sezione per le Impostazioni e il foglio che porta da una foto o da un testo a un pasto, un alimento o una settimana.
// Un foglio solo, che cambia pagina: materiale, attesa, anteprima. Finché non si conferma, nei dati non cambia nulla.
// Le altre schermate usano tre funzioni: assAttivo() (36-assistente.js), assApri({ scopo, data, pasto }), assSezione().

// I disegni che servono qui, se il corredo delle icone non li ha già
for (const [nome, disegno] of Object.entries({
  assistente: 'M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9ZM18.5 15.5v5M16 18h5',
  fotocamera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4ZM12 10a3.3 3.3 0 1 0 0 6.6a3.3 3.3 0 0 0 0-6.6Z',
  assGalleria: 'M4 5h16v14H4ZM4 16l4.5-4.5l4 4l2.5-2.5l5 5M15.5 8.5v.1',
  assFile: 'M6.5 3.5h7l4 4v13h-11ZM13.5 3.5v4h4M9.5 12h5M9.5 15.5h5'
})) if (!ICONE[nome]) ICONE[nome] = disegno;
const assIcona = nome => typeof icona === 'function' ? icona(nome) : null;

// ---------- Impostazioni ----------

function assSezione() {
  const s = assStato(), errore = el('p.errore', { id: 'ass-chiave-errore', role: 'alert' });
  return sezione('assistente', 'Assistente (Claude)', s.chiave ? 'Acceso' : 'Spento',
    s.chiave ? assChiaveSalvata(s, errore) : indirizzoDaDire() ? avvisoIndirizzo('ass', 'la chiave') : assChiaveNuova(errore),
    s.chiave && campo('Modello', info('assModello'), assSceltaModello(s)),
    (s.chiave || s.richieste > 0) && campo('Uso da questo dispositivo', info('assUso', () => s.richieste ? 'Finora ' + conta(s.richieste, 'richiesta', 'richieste') + ', in media ' + numero((s.entrati + s.usciti) / s.richieste, 0) + ' gettoni l\'una.' : 'Nessuna richiesta finora.'), el('ul.ass-uso', { id: 'ass-uso' },
      el('li', { testo: conta(s.richieste, 'richiesta', 'richieste') + ': ' + numero(s.entrati, 0) + ' gettoni letti, ' + numero(s.usciti, 0) + ' scritti' }))),
    campo('Costo e dati', info('assInvio'), el('ul.ass-uso', { id: 'ass-patti' }, el('li', { testo: 'Ogni richiesta si paga a consumo, sul conto della tua chiave.' }),
      el('li', { testo: 'Escono foto e testi che aggiungi e i nomi dei tuoi alimenti, solo quando tocchi Invia. Mai profilo, peso e registro.' }))),
    el('div.ass-guide', {}, el('a.btn.piatto', { href: '#guida/assChiave', id: 'ass-guida' }, icona('leggi'), 'Come avere la chiave'),
      el('a.btn.piatto', { href: 'https://platform.claude.com', target: '_blank', rel: 'noopener noreferrer', id: 'ass-console' }, icona('avanti'), 'Apri la Console')));
}
// Il campo della chiave non ha un id: i testi dei campi con un id finiscono fra le bozze, che si salvano alla ricarica (90-avvio.js).
function assChiaveNuova(errore) {
  const casella = el('input.casella', { type: 'password', 'data-campo': 'ass-chiave', 'aria-label': 'Chiave dell\'assistente', 'aria-describedby': 'ass-chiave-errore', placeholder: 'Incolla qui la chiave', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    oninput: () => { errore.textContent = ''; casella.setAttribute('aria-invalid', 'false'); }, onkeydown: e => { if (e.key === 'Enter') metti(); } });
  const metti = () => {
    const chiave = casella.value.trim();
    if (!assChiaveBuona(chiave)) errore.textContent = chiave ? 'Non è una chiave: è una parola sola, senza spazi.' : 'Incolla la chiave.';
    else if (!assCambia({ chiave })) errore.textContent = 'Il browser non lascia salvare la chiave.';
    else { casella.value = ''; disegna(); avviso('Chiave salvata'); return; }
    casella.setAttribute('aria-invalid', 'true');
    casella.focus();
  };
  return campo('Chiave', info('assChiave'), el('div', {}, casella, errore, el('div.azioni.ass-stacca', {}, pulsante('Salva la chiave', 'fatto', { id: 'ass-salva-chiave', onclick: metti }))));
}
function assChiaveSalvata(s, errore) {
  const coda = s.chiave.length >= 20 ? ', finisce con ' + s.chiave.slice(-4) : '';
  const dici = testo => { prova.querySelector('span').textContent = testo; };
  const prova = pulsante('Prova', 'avvia', { id: 'ass-prova', onclick: async () => {
    errore.textContent = '';
    prova.disabled = true; dici('Provo...');
    try { await assProva(); disegnaSe(); avviso('La chiave funziona'); }
    catch (e) { prova.disabled = false; dici('Prova'); errore.textContent = e.message; }
  } });
  const disegnaSe = () => { if (percorso()[0] === 'impostazioni') disegna(); };
  const togli = () => {
    const riuscito = assCambia({ chiave: '' });
    disegna();
    if (!riuscito) { avviso('Chiave non tolta: riprova', { durata: 6 }); return; }
    avviso('Chiave tolta', { azione: { testo: 'Annulla', fai: () => { assCambia({ chiave: s.chiave }); disegnaSe(); } } });
  };
  return campo('Chiave', info('assChiave'), el('div', {}, el('span.etichetta.cibo-minuto', { id: 'ass-chiave-coda', testo: 'Salvata' + coda }), el('div.azioni.ass-stacca', {}, prova, pulsante('Togli', 'cestino', { id: 'ass-togli', onclick: togli })), errore));
}
function assSceltaModello(s) {
  const noto = ASS_MODELLI.some(([v]) => v === s.modello), errore = el('p.errore', { id: 'ass-modello-errore', role: 'alert' });
  const altro = el('input.casella', { 'data-campo': 'ass-modello', 'aria-label': 'Nome del modello', 'aria-describedby': 'ass-modello-errore', placeholder: 'Nome del modello', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: noto ? '' : s.modello, hidden: noto, onchange: () => {
    const nome = altro.value.trim();
    if (!assModelloBuono(nome)) { errore.textContent = 'Scrivi il nome come compare nella Console.'; return; }
    errore.textContent = '';
    avviso(assCambia({ modello: nome }) ? 'Modello scelto' : 'Il browser non lascia salvare');
  } });
  const scelta = el('select.casella.ass-modello', { id: 'ass-modello', 'aria-label': 'Modello', onchange: () => {
    altro.hidden = scelta.value !== '';
    errore.textContent = '';
    if (scelta.value) { if (!assCambia({ modello: scelta.value })) avviso('Il browser non lascia salvare'); } else altro.focus();
  } }, [...ASS_MODELLI, ['', 'Altro']].map(([v, testo]) => el('option', { value: v, testo, selected: v === (noto ? s.modello : '') })));
  return el('div.cibo-gruppo', {}, scelta, altro, errore);
}

// ---------- foto e documenti ----------

const assBase64 = blob => new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result.slice(l.result.indexOf(',') + 1)); l.onerror = () => no(l.error); l.readAsDataURL(blob); });
// assRiduci(file) -> base64 di un JPEG con il lato lungo entro il limite. Ridisegnandola la foto perde luogo e data dello scatto.
async function assRiduci(file) {
  const foto = await createImageBitmap(file, { imageOrientation: 'from-image' }), quota = Math.min(1, ASS_LIMITI.lato / Math.max(foto.width, foto.height));
  const tela = el('canvas', { width: Math.max(1, Math.round(foto.width * quota)), height: Math.max(1, Math.round(foto.height * quota)) }), penna = tela.getContext('2d');
  penna.fillStyle = 'white';   // dietro le immagini trasparenti: il JPEG non ha trasparenza
  penna.fillRect(0, 0, tela.width, tela.height);
  penna.drawImage(foto, 0, 0, tela.width, tela.height);
  foto.close();
  const blob = await new Promise(ok => tela.toBlob(ok, 'image/jpeg', .85));
  if (!blob) throw new Error('foto');
  return assBase64(blob);
}
// assAccogli(materiale, file) aggiunge foto e PDF; restituisce che cosa non è andato, a parole, oppure ''
async function assAccogli(m, scelti) {
  let guaio = '';
  for (const file of scelti) {
    if (file.type === 'application/pdf') {
      if (file.size > ASS_LIMITI.pdf) { guaio = 'Il PDF è troppo grande: al massimo 10 MB.'; continue; }
      try { m.pdf = await assBase64(file); m.nomePdf = file.name; } catch (e) { guaio = 'Questo PDF non si legge.'; }
    } else if (m.foto.length >= ASS_LIMITI.foto) guaio = 'Al massimo ' + ASS_LIMITI.foto + ' foto per volta.';
    else try { m.foto.push(await assRiduci(file)); } catch (e) { guaio = 'Questa foto non si legge: prova con un JPEG.'; }
  }
  return guaio;
}

// ---------- il foglio ----------

const ASS_SCOPI = {
  pasto: { titolo: (data, pasto) => CIBO_NOMI_PASTI[pasto] + ', stima', parole: 'Che cosa sai già', esempio: 'Circa 100 g di pasta, poco olio', invia: 'Stima il pasto', attesa: 'Sto stimando il pasto', manca: 'Aggiungi una foto o scrivi che cosa hai mangiato.' },
  etichetta: { titolo: () => 'Etichetta', parole: 'Da aggiungere, se serve', esempio: 'Marca, peso di un vasetto', invia: 'Leggi l\'etichetta', attesa: 'Sto leggendo l\'etichetta', manca: 'Aggiungi la foto della tabella nutrizionale.', conFoto: true },
  settimana: { titolo: () => 'Leggi un piano', parole: 'Testo del piano', esempio: 'Incolla qui il piano', invia: 'Leggi il piano', attesa: 'Sto leggendo il piano: può servire qualche minuto', manca: 'Incolla il piano, oppure aggiungi le foto o il PDF.', pdf: true }
};

// assApri({ scopo: 'pasto' | 'etichetta' | 'settimana', data, pasto }): data e pasto servono solo al pasto. Senza chiave dice dove si accende.
function assApri({ scopo, data = giorno(), pasto = 'pranzo' }) {
  if (!assAttivo()) { avviso('Assistente spento', { azione: { testo: 'Impostazioni', fai: () => vaiA('impostazioni') } }); return; }
  if (data > giorno()) data = giorno();   // i giorni futuri non si segnano
  const cosa = ASS_SCOPI[scopo], titolo = cosa.titolo(data, pasto), m = { testo: '', foto: [], pdf: null, nomePdf: '' };
  let f = null, comando = null;
  const mostra = (opzioni, corpo) => {
    opzioni = { titolo, aiuto: info('assInvio'), ...opzioni };
    if (f) f.cambia(opzioni, ...corpo);
    else { f = ciboFoglio(opzioni.titolo, corpo, opzioni.azioni, opzioni); f.addEventListener('close', () => { if (comando) comando.abort(); }); }
  };

  // prima pagina: foto, parole, invio
  function materiale(guaio = '') {
    const errore = el('p.errore', { id: 'ass-errore', role: 'alert', testo: guaio }), elenco = el('ul.ass-foto', { id: 'ass-foto' });
    const mostraFoto = () => elenco.replaceChildren(
      ...m.foto.map((dati, i) => el('li', {}, el('img', { src: 'data:image/jpeg;base64,' + dati, alt: 'Foto ' + (i + 1) }), via('Togli la foto ' + (i + 1), () => m.foto.splice(i, 1)))),
      ...(m.pdf ? [el('li', {}, el('span', { testo: m.nomePdf }), via('Togli il PDF', () => { m.pdf = null; }))] : []));
    const via = (nome, togli) => el('button.bi', { type: 'button', 'aria-label': nome, onclick: () => { togli(); f.cambiato = true; mostraFoto(); f.querySelector('h2').focus(); } }, icona('cestino'));
    const scelta = (id, testo, disegno, attributi) => {
      const file = el('input', { type: 'file', hidden: true, 'data-scelta': id, ...attributi, onchange: async () => {
        const scelti = [...file.files];
        file.value = '';   // così la stessa foto si può scegliere di nuovo
        errore.textContent = await assAccogli(m, scelti);
        mostraFoto();
      } });
      return [el('button.btn', { type: 'button', id, onclick: () => file.click() }, assIcona(disegno), testo), file];
    };
    const parole = el('textarea.casella.ass-testo', { id: 'ass-parole', rows: scopo === 'settimana' ? '8' : '3', placeholder: cosa.esempio, testo: m.testo, oninput: () => { m.testo = parole.value; errore.textContent = ''; } });
    mostraFoto();
    mostra({ azioni: [el('button.btn.principale', { type: 'button', id: 'ass-invia', testo: cosa.invia, onclick: () => {
      if (!m.foto.length && !m.pdf && (cosa.conFoto || !m.testo.trim())) { errore.textContent = cosa.manca; return; }
      chiedi({}, materiale);
    } })] }, [
      el('div.ass-scelte', {}, scelta('ass-scatta', 'Scatta', 'fotocamera', { accept: 'image/*', capture: 'environment' }),
        cosa.pdf ? scelta('ass-scegli', 'Foto o PDF', 'assFile', { accept: 'image/*,application/pdf', multiple: true }) : scelta('ass-scegli', 'Scegli foto', 'assGalleria', { accept: 'image/*', multiple: true })),
      elenco,
      el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'ass-parole', testo: cosa.parole }), scopo === 'pasto' && info('assStima'), scopo === 'settimana' && info('assPiano')), parole),
      errore
    ]);
  }

  // l'attesa. Se va male si torna alla pagina di partenza, con il motivo: ciò che si era messo resta
  async function chiedi(altro, torna) {
    comando = new AbortController();
    mostra({ azioni: [el('button.btn', { type: 'button', id: 'ass-interrompi', testo: 'Interrompi', onclick: () => comando.abort() })] }, [el('p.ass-attesa', { role: 'status' }, assIcona('assistente'), cosa.attesa + '...')]);
    let esito;
    try { esito = await assChiedi(scopo, { ...m, ...altro }, D, comando.signal); }
    catch (e) {
      comando = null;
      if (!e.codice) console.error(e);
      torna(e.codice ? e.message : ASS_ERRORI.illeggibile);
      return;
    }
    comando = null;
    f.cambiato = true;   // la risposta è costata: chiudendo per sbaglio si può riprendere
    ({ pasto: stima, etichetta, settimana })[scopo](esito);
  }

  // ---------- pasto: le voci si correggono qui, o a parole ----------
  function stima(e) {
    if (!e.voci.length) { materiale(['Nessuna voce da registrare.', e.come, e.scartate.map(assScarto).join(' ')].filter(Boolean).join(' ')); return; }
    const stato = { ...e, combo: false, nomeCombo: e.nome || CIBO_NOMI_PASTI[pasto], correzione: '' };
    anteprimaPasto(stato);
  }
  function anteprimaPasto(s, guaio = '') {
    const errore = el('p.errore', { id: 'ass-errore', role: 'alert', testo: guaio }), somma = el('p.ass-somma', { id: 'ass-somma', 'aria-live': 'polite' }), elenco = el('ul.ass-voci', { id: 'ass-voci' });
    const conto = () => {
      const t = totaleVoci(s.voci.filter(v => v.grammi > 0).map(assVoce), []);
      somma.replaceChildren(el('b', { testo: ciboKcal(t) }), el('span.tenue', { testo: ciboMacro(t) }), el('span.tenue', { testo: ciboSbaglio(assMargine(t, s.margine)) && 'Il conto ' + ciboSbaglio(assMargine(t, s.margine)) }));
    };
    const riga = v => {
      const sotto = el('span.cibo-minuto'), dire = () => { sotto.textContent = (v.grammi > 0 ? numero(v.per100.kcal * v.grammi / 100, 0) + ' kcal' : '-') + (v.alimento ? ', dal tuo archivio' : '') + v.avvisi.map(a => '. Attenzione: ' + a.charAt(0).toLowerCase() + a.slice(1)).join(''); };
      const grammi = el('input.casella', { inputmode: 'decimal', autocomplete: 'off', 'aria-label': v.nome + ', grammi', value: ciboScrivi(v.grammi), onfocus: x => x.target.select(), oninput: () => {
        const n = ciboLeggi(grammi.value);
        v.grammi = n > 0 && n <= 5000 ? n : 0;
        grammi.setAttribute('aria-invalid', String(!v.grammi));
        errore.textContent = ''; dire(); conto();
      } });
      dire();
      return el('li', {}, el('span.cibo-riga-testo', {}, el('b', { testo: v.nome }), sotto), el('span.ass-dose', {}, grammi, el('span', { testo: 'g' }),
        el('button.bi', { type: 'button', 'aria-label': 'Togli ' + v.nome, onclick: () => { s.voci.splice(s.voci.indexOf(v), 1); f.cambiato = true; righe(); f.querySelector('h2').focus(); } }, icona('cestino'))));
    };
    const righe = () => { elenco.replaceChildren(...s.voci.map(riga)); conto(); };
    const correzione = el('textarea.casella.ass-testo', { id: 'ass-correzione', rows: '2', placeholder: 'La porzione era più grande', testo: s.correzione, oninput: () => { s.correzione = correzione.value; errore.textContent = ''; } });
    const rifai = () => {
      if (!s.correzione.trim()) { errore.textContent = 'Scrivi che cosa non torna.'; correzione.focus(); return; }
      chiedi({ correzione: s.correzione, precedente: s.voci.map(({ nome, grammi, alimento }) => ({ nome, grammi, alimento: alimento || '' })) }, guaio => anteprimaPasto(s, guaio));
    };
    const nomeCombo = el('input.casella', { id: 'ass-nome-combo', 'aria-label': 'Nome della combo', autocomplete: 'off', value: s.nomeCombo, hidden: !s.combo, oninput: () => { s.nomeCombo = nomeCombo.value; } });
    const conCombo = interruttore('ass-combo', 'Salva anche come combo', s.combo, () => { s.combo = !s.combo; f.cambiato = true; conCombo.setAttribute('aria-checked', String(s.combo)); nomeCombo.hidden = !s.combo; });
    righe();
    mostra({ aiuto: info('assStima'), azioni: [el('div.ass-fondo', {}, errore, somma), el('button.btn.principale', { type: 'button', id: 'ass-registra', testo: 'Registra', onclick: () => registra(s, errore) })] }, [
      s.come && el('p', { id: 'ass-come', testo: s.come }), elenco,
      s.scartate.length > 0 && el('ul.cibo-elenco', { id: 'ass-scartate' }, s.scartate.map(x => el('li.cibo-minuto.cibo-scarto', { testo: assScarto(x) }))),
      el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'ass-correzione', testo: 'Correggi a parole' })), correzione, el('div.azioni.ass-stacca', {}, pulsante('Rifai la stima', 'ripristina', { id: 'ass-rifai', onclick: rifai }))),
      el('div', {}, el('div.riga', {}, el('span.etichetta', { testo: 'Salva anche come combo' }), el('span.cresce'), conCombo), nomeCombo)
    ]);
  }
  function registra(s, errore) {
    if (!s.voci.length) { errore.textContent = 'Non resta nessuna voce: rifai la stima o chiudi.'; return; }
    if (s.voci.some(v => !(v.grammi > 0))) { errore.textContent = 'Servono i grammi di ogni voce, fino a 5.000.'; return; }
    const prima = D, cera = oggiSegno(data, pasto);
    f.close();
    if (s.combo) D = { ...D, combo: [...D.combo, assCombo(D, pasto, s.nomeCombo.trim(), s.voci)] };
    oggiCambia(data, g => { g.pasti[pasto] = assPasto(D, data, pasto, s.voci, s.margine); });
    offriAnnulla(nonSalvato ? 'Registrato, non salvato' : s.combo ? 'Pasto e combo salvati' : cera ? 'Pasto cambiato' : 'Pasto registrato', prima, 'Non più annullabile');
  }

  // ---------- etichetta: l'anteprima dell'importazione, oppure il modulo se manca un valore che serve ----------
  function etichetta(e) {
    if (!e.arrivo.alimenti.length) { materiale([e.uguali ? 'C\'è già in archivio, con gli stessi valori.' : 'Non ho trovato una tabella nutrizionale.', e.note].filter(Boolean).join(' ')); return; }
    if (!e.incompleto) { ciboAnteprima(e.arrivo); if (e.note) f.corpo.prepend(el('p', { id: 'ass-note', testo: e.note })); return; }
    const a = e.incompleto, ha = eOggetto(a.unita) && ciboPulito(a.unita.nome) && a.unita.grammi > 0;
    ciboFoglioAlimento(ciboBozzaAlimento({ id: null, nome: ciboPulito(a.nome), marca: ciboPulito(a.marca), per100: ciboValori(eOggetto(a.per100) ? a.per100 : {}), porzione: a.porzione > 0 ? a.porzione : 100,
      unita: ha ? { nome: ciboPulito(a.unita.nome, 20), grammi: a.unita.grammi } : null, reparto: REPARTI.includes(a.reparto) ? a.reparto : 'altro', fonte: 'etichetta', tag: Array.isArray(a.tag) ? a.tag.map(t => ciboPulito(t, 30).toLowerCase()).filter(Boolean) : [] }));
    f.corpo.prepend(el('p', { id: 'ass-note', testo: [e.note, 'I campi vuoti non si leggono: scrivili tu.'].filter(Boolean).join(' ') }));
  }

  // ---------- settimana: anteprima, salvataggio come settimana nuova, poi la scelta di usarla ----------
  function settimana(r) {
    const { esito: e, giorni, dopo } = assPreparaSettimana(r.arrivo, D);
    const gruppo = (nome, voci, riga, open = false) => voci.length > 0 && el('details.cibo-altro', { open }, el('summary', {}, el('span.etichetta', { testo: nome }), el('span.cibo-minuto', { testo: String(voci.length) }), icona('freccia')), el('ul.cibo-elenco.cibo-voci', {}, voci.map(riga)));
    if (!e.posti.length) { materiale(['Nel piano non ho trovato pasti da mettere nella settimana.', r.nota, e.scartati.slice(0, 3).map(assScarto).join(' ')].filter(Boolean).join(' ')); return; }
    const t = settimanaTipo({ ...dopo, settimana: giorni }, giorno()), bassi = pianiBassi(dopo, giorni, giorno(), true), errore = el('p.errore', { id: 'ass-errore', role: 'alert' });
    const nome = el('input.casella', { id: 'ass-nome', autocomplete: 'off', value: r.nome || 'Piano del professionista', oninput: () => { errore.textContent = ''; } });
    const voce = v => el('li', {}, el('span', { testo: v.nome }), el('span.cibo-minuto', { testo: v.genere + ', ' + v.dettaglio }), v.avvisi.map(a => el('span.cibo-minuto', { testo: 'Attenzione: ' + a.charAt(0).toLowerCase() + a.slice(1) })));
    mostra({ aiuto: info('assPiano'), azioni: [el('button.btn.principale', { type: 'button', id: 'ass-salva-settimana', testo: 'Salva la settimana', onclick: () => {
      if (!nome.value.trim()) { errore.textContent = 'Serve un nome.'; nome.focus(); return; }
      salvaPiano({ ...r, nome: ciboPulito(nome.value, 60) });
    } })] }, [
      el('p', { id: 'ass-esito', testo: conta(e.posti.length, 'pasto', 'pasti') + ' su 35' + (t.media === null ? '.' : `, in media ${numero(t.media, 0)} kcal al giorno` + (t.giorniPieni < 7 ? ' nei giorni completi.' : '.')) }),
      el('p', { id: 'ass-bassi', testo: bassi, hidden: !bassi }),
      r.nota && el('p', { id: 'ass-note', testo: r.nota }),
      el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'ass-nome', testo: 'Nome della settimana' })), nome, errore),
      gruppo('Restano fuori', e.scartati, x => el('li.cibo-minuto.cibo-scarto', { testo: assScarto(x) }), true),
      ...GIORNI_SETTIMANA.map(g => gruppo(CIBO_NOMI_GIORNI[g], e.posti.filter(p => p.giorno === g), p => el('li', {}, el('span.cibo-minuto', { testo: CIBO_NOMI_PASTI[p.pasto] }), el('span', { testo: p.nome })))),
      gruppo('Combo nuove', e.nuovi.filter(v => v.genere === 'combo'), voce), gruppo('Alimenti nuovi', e.nuovi.filter(v => v.genere === 'alimento'), voce)
    ]);
  }
  function salvaPiano(r) {
    const prima = D, { giorni, dopo } = assPreparaSettimana(r.arrivo, D), nuovi = copiaDi(dopo);   // i conti si rifanno: intanto i dati possono essere cambiati
    const id = nuovaSettimana(nuovi, { nome: r.nome, origine: 'professionista', giorni, nota: r.nota });
    D = nuovi;
    let esito = salva() ? 'Settimana salvata' : 'Non salvata sul dispositivo', ritorno = prima;
    disegna();
    f.cambiato = false;
    f.addEventListener('close', () => offriAnnulla(esito, ritorno, 'Non più annullabile'), { once: true });
    mostra({ titolo: 'Settimana salvata', aiuto: info('assPiano'), azioni: [el('button.btn.principale', { type: 'button', id: 'ass-usa', testo: 'Mettila in uso', onclick: () => {
      ritorno = D;
      const copia = copiaDi(D), altra = usaSettimana(copia, id);
      D = eOggetto(altra) && altra.settimana ? altra : copia;
      esito = salva() ? 'Settimana in uso' : 'In uso, non salvata';
      disegna();
      f.close();
    } })] }, [el('p', { testo: `"${r.nome}" è fra le tue settimane. Vuoi usarla da adesso? Quella che usi ora resta salvata.` })]);
  }

  materiale();
}
const assScarto = ({ nome, motivi }) => nome + ': ' + motivi.map(t => t.charAt(0).toLowerCase() + t.slice(1)).join('; ') + '.';
