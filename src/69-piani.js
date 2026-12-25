// PIANI A SCHERMO: due sezioni pronte da mettere in Cibo. pianiSezione() = "Settimane salvate", pianiArchivio() = "Archivio".
// I conti e i cambiamenti stanno in 31-piani.js; righe ed elenchi sono quelli di 62-cibo.js. Ogni gesto offre Annulla.

Object.assign(ICONE, {
  pianiMia: 'M12 4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 0 0 0-7.2ZM5 20c.6-4 3.2-6 7-6s6.4 2 7 6',
  pianiAssistente: 'M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9ZM18.5 16v4M16.5 18h4',
  pianiProfessionista: 'M6 5h12v15H6ZM9.5 3.5h5v3h-5ZM12 10v6M9 13h6',
  pianiImportata: 'M12 4v10M8 10.5l4 4l4-4M5 16v4h14v-4',
  pianiArchivio: 'M4 5h16v4H4ZM5.5 9v10.5h13V9M10 13h4',
  pianiRipristina: 'M5 5v5h5M5.5 10a7.5 7.5 0 1 1-.6 5',
  pianiCopia: 'M9 9h10.5v10.5H9ZM15 9V4.5H4.5V15H9',
  pianiConfronta: 'M7.5 4v13M4 13.5L7.5 17l3.5-3.5M16.5 20V7M13 10.5L16.5 7l3.5 3.5',
  pianiPenna: 'M5 19l1-4L16 5l3 3L9 18Z',
  pianiSalva: 'M7 4h10v16l-5-4l-5 4Z'
});

const PIANI_ORIGINI = { mia: ['pianiMia', 'Mia'], assistente: ['pianiAssistente', 'Assistente'], professionista: ['pianiProfessionista', 'Professionista'], importata: ['pianiImportata', 'Importata'] };
const pianiSegno = s => { const [segno, parola] = PIANI_ORIGINI[s.origine] || PIANI_ORIGINI.mia; return el('span.piani-origine', {}, icona(segno), s.esempio ? 'Esempio' : parola); };
const pianiMedia = giorni => { const { media } = pianiConti(D, giorni, giorno()); return media === null ? '-' : numero(media, 0) + '\u00a0kcal'; };
const pianiData = r => r.modificato > 1e11 ? giorno(r.modificato).split('-').reverse().join('/') : '';   // un esempio o un pacchetto senza data non ne mostra una finta
const pianiPulsante = (id, testo, segno, onclick, altro = {}) => el('button.btn' + (altro.principale ? '.principale' : ''), { type: 'button', id, 'aria-label': altro.nome, onclick }, segno && icona(segno), el('span', { testo }));

// pianiFai('Settimana in uso', d => usaSettimana(d, id)): cambia una copia dei dati, salva, ridisegna, offre Annulla.
// L'esito può essere una funzione: la si chiama dopo, con ciò che ha restituito il cambiamento.
function pianiFai(esito, cambia) {
  const prima = D;
  D = { ...D };
  const reso = cambia(D), riuscito = salva();
  disegna();
  offriAnnulla(!riuscito ? 'Cambiato, non salvato' : typeof esito === 'function' ? esito(reso) : esito, prima, 'Non più annullabile');
}
// un foglio solo alla volta: se ce n'è uno aperto cambia il suo contenuto
function pianiFoglio(opzioni, ...contenuto) {
  const f = fogliAperti.at(-1);
  if (!f) return finestra(opzioni, ...contenuto);
  f.cambia(opzioni, ...contenuto);
  return f;
}
function pianiChiudi() { if (fogliAperti.length) fogliAperti.at(-1).close(); }

// ---------- settimane salvate ----------
function pianiSezione() {
  const stato = pianiStato(D), salvate = vivi(D.settimane), altre = salvate.filter(s => s !== stato.inUso).sort((a, b) => b.modificato - a.modificato), orfani = pianiOrfani(D);
  const daSalvare = !stato.vuota && !stato.salvata, fuori = orfani.combo.length + orfani.alimenti.length;
  return sezione('piani-settimane', 'Settimane salvate', String(salvate.length),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'In uso' }), info('ciboSettimane', () => pianiSpiega(stato, salvate.length))),
      el('ul.cibo-elenco', {}, el('li.piani-uso', { id: 'piani-in-uso' }, stato.vuota ? el('span', { testo: 'La settimana tipo è vuota: mettine in uso una salvata, o componila qui sopra.' }) : pianiInUso(stato)))),
    el('div.azioni', {},
      daSalvare && pianiPulsante('piani-salva', 'Salva la settimana di adesso', 'pianiSalva', () => pianiFoglioNome(null), { principale: true }),
      stato.cambiata && stato.inUso && !stato.inUso.eliminato && pianiPulsante('piani-torna', 'Torna alla salvata', 'pianiRipristina', () => pianiUsa(stato.inUso.id))),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Le altre' }), info('ciboOrigine')),
      ...(altre.length ? ciboElenco('piani-altre', altre, pianiRiga, 'Altre') : [el('ul.cibo-elenco', {}, el('li.cibo-nulla', { testo: 'Vuoto. Qui vanno le settimane salvate o importate.' }))])),
    fuori > 0 && pianiPulsante('piani-orfani', 'Fuori da ogni settimana: ' + fuori, null, pianiFoglioOrfani));
}
// La "i" delle settimane salvate legge ciò che le sta accanto
function pianiSpiega({ vuota, inUso, cambiata }, quante) {
  const uso = vuota ? 'La settimana in uso è vuota' : 'In uso ' + (inUso ? '"' + inUso.nome + '"' + (cambiata ? ', ritoccata' : '') : 'una settimana senza nome') + ', in media ' + pianiMedia(D.settimana);
  return uso + '. ' + (quante ? conta(quante, 'settimana salvata', 'settimane salvate') : 'Nessuna settimana salvata') + '.' + (vuota ? '' : [pianiBassi(D, D.settimana, giorno())].filter(Boolean).map(f => ' ' + f).join(''));
}
function pianiInUso({ inUso, salvata, cambiata }) {
  const testo = [el('b', { testo: inUso ? inUso.nome : 'Settimana senza nome' }),
    el('span.piani-sotto', {}, inUso && pianiSegno(inUso), el('span', { testo: cambiata ? 'Ritoccata' + (salvata ? '' : ', da salvare') : salvata ? '\u2713 Salvata' : 'Da salvare' })),
    pianoDelProfessionista(D) && el('span.cibo-minuto', { testo: 'Finché è in uso l\'app non propone di togliere kcal: ne decide chi ha scritto il piano.' })];
  const valore = el('span.cibo-valore', { testo: pianiMedia(D.settimana) });
  return inUso ? el('button.cibo-riga', { type: 'button', id: 'piani-apri-' + inUso.id, onclick: () => pianiFoglioSettimana(inUso.id) }, el('span.cibo-riga-testo', {}, testo), valore)
    : el('div.cibo-riga', {}, el('span.cibo-riga-testo', {}, testo), valore);
}
function pianiRiga(s) {
  return el('li.piani-riga', {},
    el('button.cibo-riga', { type: 'button', id: 'piani-apri-' + s.id, onclick: () => pianiFoglioSettimana(s.id) },
      el('span.cibo-riga-testo', {}, el('b', { testo: s.nome }), el('span.piani-sotto', {}, pianiSegno(s), el('span', { testo: pianiMedia(s.giorni) })), pianiRigaBassi(D, s.giorni))),
    pianiPulsante('piani-usa-' + s.id, 'Metti in uso', null, () => pianiUsa(s.id), { nome: 'Metti in uso: ' + s.nome }));
}
function pianiUsa(id) {
  const quante = D.settimane.length;
  pianiFai(d => d.settimane.length > quante ? 'In uso, l\'altra è salvata' : 'Settimana in uso', d => usaSettimana(d, id));
}

// Una riga che dice quanti giorni di una settimana stanno sotto la soglia minima, prima di metterla in uso; null se nessuno
function pianiRigaBassi(dati, giorni, professionista = false, id = null) {
  const testo = pianiBassi(dati, giorni, giorno(), professionista);
  return testo ? el('span.cibo-minuto', { ...(id && { id }), testo }) : null;
}

// ---------- una settimana ----------
const pianiNomePosto = p => p.nome + (p.archiviata ? ' (in archivio)' : '');
function pianiFoglioSettimana(id) {
  const s = pianiTrova(D, id);
  if (!s) return;
  const conti = pianiConti(D, s.giorni, giorno()), stato = pianiStato(D), adesso = stato.inUso === s && !stato.cambiata, sola = stato.vuota && vivi(D.settimane).length < 2;
  const gesto = (nome, testo, segno, fai) => pianiPulsante('piani-' + nome, testo, segno, fai);
  pianiFoglio({ titolo: s.nome, azioni: !adesso && pianiPulsante('piani-metti', 'Metti in uso', null, () => { pianiChiudi(); pianiUsa(id); }, { principale: true }) },
    el('div.piani-testa', {}, el('b', { testo: conti.media === null ? 'Nessun giorno completo' : `In media ${numero(conti.media, 0)} kcal al giorno` }),
      el('span.piani-sotto', {}, pianiSegno(s), el('span', { testo: [adesso ? 'in uso' : '', pianiData(s) && 'salvata il ' + pianiData(s)].filter(Boolean).join(', ') })),
      conti.media !== null && ciboSbaglio(conti.margineKcal) && el('span.cibo-minuto', { testo: 'Il conto ' + ciboSbaglio(conti.margineKcal) }), pianiRigaBassi(D, s.giorni, s.origine === 'professionista', 'piani-bassi'), s.nota && el('p', { testo: s.nota })),
    el('div.cibo-azioni', {}, !sola && gesto('confronta', 'Confronta', 'pianiConfronta', () => pianiFoglioConfronto(id)), gesto('rinomina', 'Rinomina', 'pianiPenna', () => pianiFoglioNome(id)),
      gesto('duplica', 'Duplica', 'pianiCopia', () => { pianiChiudi(); pianiFai('Settimana duplicata', d => pianiDuplica(d, id)); }),
      stato.inUso !== s && gesto('archivia', 'Archivia', 'pianiArchivio', () => { pianiChiudi(); pianiFai('Messa in archivio', d => archivia(d, 'settimane', id)); })),
    el('ul.cibo-elenco', {}, conti.giorni.map(g => {
      const posti = PASTI_GIORNO.map(pasto => [pasto, pianiPosto(D, s.giorni, g.nome, pasto)]).filter(([, p]) => p);
      return el('li.piani-giorno', {}, el('div.piani-giorno-testa', {}, el('b', { testo: CIBO_NOMI_GIORNI[g.nome] }), el('span.cibo-valore', { testo: posti.length ? ciboKcal(g.previsto) : '-' })),
        posti.length ? posti.map(([pasto, p]) => el('span.piani-pasto', {}, el('span.cibo-minuto', { testo: CIBO_NOMI_PASTI[pasto] }), el('span', { testo: pianiNomePosto(p) }))) : el('span.cibo-minuto', { testo: 'Vuoto' }));
    })));
}

// pianiFoglioNome(id): nome, origine e nota di una salvata. Con null salva quella di adesso, sempre come settimana nuova: quella da cui viene resta.
function pianiFoglioNome(id) {
  const s = id && pianiTrova(D, id), madre = pianiStato(D).inUso;
  let origine = s ? s.origine : madre && !madre.esempio ? madre.origine : 'mia', f = null;
  const nome = el('input.casella', { id: 'piani-nome', type: 'text', maxlength: '80', autocomplete: 'off', value: s ? s.nome : madre && !madre.esempio ? nomeLibero(vivi(D.settimane), madre.nome, giorno()) : '' });
  const nota = el('textarea.casella.piani-nota', { id: 'piani-nota', rows: '3', maxlength: '300' });
  nota.value = s ? s.nota : '';
  nota.defaultValue = nota.value;
  const scelte = segmenti('piani-origine', 'Da dove viene', Object.entries(PIANI_ORIGINI).map(([v, [, parola]]) => [v, parola]), origine, v => {
    origine = v;
    f.cambiato = true;
    for (const x of ORIGINI_SETTIMANA) document.getElementById('piani-origine-' + x).setAttribute('aria-pressed', String(x === v));
  });
  scelte.classList.add('piani-origini');
  f = pianiFoglio({ titolo: s ? 'Rinomina' : 'Salva la settimana', azioni: el('button.btn.principale', { type: 'submit', id: 'piani-conferma', testo: 'Salva' }), invia: () => {
    const valori = { nome: nome.value, origine, nota: nota.value.trim() };
    f.close();
    if (s) pianiFai('Settimana aggiornata', d => pianiRinomina(d, id, valori)); else pianiFai('Settimana salvata', d => salvaSettimana(d, valori));
  } },
  el('div.campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'piani-nome', testo: 'Nome' })), nome),
  campo('Da dove viene', info('ciboOrigine'), scelte),
  el('div.campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'piani-nota', testo: 'Nota' })), nota));
}

// ---------- confronto ----------
const pianiPiu = n => (arrotonda(n, 0) > 0 ? '+' : '') + numero(n, 0) + '\u00a0kcal';
function pianiFoglioConfronto(id, con) {
  const stato = pianiStato(D), altre = [...(stato.vuota || stato.inUso && stato.inUso.id === id && !stato.cambiata ? [] : [['', 'In uso adesso']]), ...vivi(D.settimane).filter(s => s.id !== id).map(s => [s.id, s.nome])];
  if (con === undefined) con = altre.length ? altre[0][0] : null;
  if (con === null) return;
  const scelta = el('select.casella', { id: 'piani-con', 'aria-label': 'Confronta con', onchange: () => pianiFoglioConfronto(id, scelta.value) }, altre.map(([v, testo]) => el('option', { value: v, testo, selected: v === con })));
  const c = pianiConfronta(D, con || null, id, giorno()), d = c.differenza === null ? null : arrotonda(c.differenza, 0);
  const frase = d === null ? 'Le medie non si possono confrontare: a una delle due manca un giorno completo.' : !d ? 'In media danno le stesse kcal.' : `In media ${numero(Math.abs(d), 0)} kcal al giorno ${d > 0 ? 'in più' : 'in meno'}.`;
  const posto = p => p ? pianiNomePosto(p) : 'vuoto';
  pianiFoglio({ titolo: pianiTrova(D, id).nome, resta: true, azioni: pianiPulsante('piani-indietro', 'Torna alla settimana', null, () => pianiFoglioSettimana(id)) },
    campo('Rispetto a', null, scelta),
    el('div.piani-testa', { id: 'piani-esito', role: 'status' }, el('b', { testo: frase }), el('span.cibo-minuto', { testo: c.pasti.length ? `${conta(c.pasti.length, 'pasto diverso', 'pasti diversi')}, ${conta(c.uguali, 'uguale', 'uguali')}` : 'Tutti i pasti sono uguali' })),
    c.pasti.length > 0 && el('ul.cibo-elenco', {}, c.pasti.map(p => el('li.piani-diverso', {}, el('span.cibo-riga-testo', {},
      el('span.cibo-minuto', { testo: CIBO_NOMI_GIORNI[p.giorno] + ', ' + CIBO_NOMI_PASTI[p.pasto].toLowerCase() }), el('b', { testo: posto(p.b) }), el('span.cibo-minuto', { testo: 'invece di: ' + posto(p.a) })),
    el('span.cibo-valore', { testo: p.differenza === null ? '-' : pianiPiu(p.differenza) })))));
}

// Combo e alimenti che nessuna settimana usa: si aprono da qui, per usarli o archiviarli. L'app non li toglie da sola.
function pianiFoglioOrfani() {
  const { combo, alimenti } = pianiOrfani(D);
  const gruppo = (nome, voci, riga) => voci.length > 0 && el('section', {}, el('h3', { testo: `${nome}: ${voci.length}` }), el('ul.cibo-elenco', {}, voci.map(riga)));
  finestra('Fuori da ogni settimana', gruppo('Combo', combo, c => ciboRigaCombo(c, { onclick: () => ciboFoglioCombo(ciboBozzaCombo(c)) })),
    gruppo('Alimenti', alimenti, a => ciboRiga({ nome: ciboNomeAlimento(a), sotto: `${ciboFonte(a)}, per 100 g`, valore: ciboKcal(valoriAlimento(a, 100)), onclick: () => ciboFoglioAlimento(ciboBozzaAlimento(a)) })));
}

// ---------- archivio ----------
const PIANI_GRUPPI = [['settimane', 'Settimane', 'Settimana ripristinata'], ['combo', 'Combo', 'Combo ripristinata'], ['alimenti', 'Alimenti', 'Alimento ripristinato']];
function pianiArchivio() {
  const gruppi = PIANI_GRUPPI.map(([elenco, nome, esito]) => [elenco, nome, esito, archiviati(D, elenco)]).filter(g => g[3].length), quanti = gruppi.reduce((n, g) => n + g[3].length, 0);
  const dettaglio = (elenco, r) => [r.esempio && 'esempio', elenco === 'alimenti' ? ciboKcal(valoriAlimento(r, 100)) + ' per 100 g' : elenco === 'combo' ? `${r.tipo}, ${ciboKcal(totaleCombo(r, D.alimenti))}` : pianiMedia(r.giorni) + ' in media',
    r.nome.endsWith(VERSIONE_PRECEDENTE) ? elenco !== 'settimane' && pianiData(r) && 'del ' + pianiData(r) : !r.esempio && pianiData(r) && 'dal ' + pianiData(r)].filter(Boolean).join(', ');
  return sezione('piani-archivio', 'Archivio', quanti ? String(quanti) : 'vuoto',
    ...(quanti ? gruppi.map(([elenco, nome, esito, voci], i) => el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: `${nome}: ${voci.length}` }), i === 0 && info('ciboArchivio')),
      ...ciboElenco('piani-archivio-' + elenco, voci, r => el('li.piani-riga', {}, el('span.cibo-riga-testo', {}, el('b', { testo: elenco === 'alimenti' ? ciboNomeAlimento(r) : r.nome }), el('span.cibo-minuto', { testo: dettaglio(elenco, r) })),
        pianiPulsante('piani-ripristina-' + r.id, 'Ripristina', 'pianiRipristina', () => { const torna = pianiPostiLiberi(D, elenco, r.id).length; pianiFai(torna ? 'Rimessa al suo posto' : esito, d => ripristina(d, elenco, r.id)); }, { nome: 'Ripristina: ' + r.nome })), elenco === 'alimenti' ? 'Altri' : 'Altre')))
      : [el('div.campo', {}, el('ul.cibo-elenco', {}, el('li.piani-vuoto', {}, icona('pianiArchivio'), el('span', { testo: 'Vuoto. Ciò che elimini finisce qui, e da qui torna.' }), info('ciboArchivio'))))]),
    quanti > 0 && pianiPulsante('piani-svuota', 'Svuota l\'archivio', 'cestino', pianiFoglioSvuota));
}
// Svuotare è un gesto a parte: prima dice quanto se ne va e quanto resta, poi offre comunque Annulla.
function pianiFoglioSvuota() {
  const { tolti, restano } = pianiSvuota({ ...D });
  const f = finestra({ titolo: 'Svuota l\'archivio', riprendi: false, azioni: tolti > 0 && pianiPulsante('piani-svuota-si', 'Togli per sempre', 'cestino', () => { f.close(); pianiFai('Archivio svuotato', pianiSvuota); }) },
    el('p', { testo: tolti ? `${tolti === 1 ? 'Se ne va 1 voce' : `Se ne vanno ${tolti} voci`} e non si recupera più, tranne che con Annulla subito dopo.` : 'Non c\'è nulla da togliere.' }),
    restano > 0 && el('p', { testo: `${restano === 1 ? 'Ne resta 1, ancora usata' : `Ne restano ${restano}, ancora usate`} da una settimana, da una combo o dai giorni segnati.` }));
}
