// SEDUTA GUIDATA: un esercizio per volta, le serie, il recupero, il cardio, il riassunto. E la lettura di una seduta del diario.
// La seduta in corso sta in D.sedutaInCorso, fuori dal diario: finché non finisce non conta per proposte, settimana e giorni di allenamento.
//   { id, data, iniziata, seduta, esercizi: [...], serie: [...], cardioMinuti, posto, recuperoFino, saltati }
//   posto: l'esercizio che si sta guardando; uguale al numero degli esercizi = la pagina finale
// Quando non c'è vale null (non si toglie il campo: così l'unione con una copia vecchia non la riporta in vita).

function palInCorso() {
  const c = D.sedutaInCorso;
  return c && Array.isArray(c.esercizi) && Array.isArray(c.serie) && !D.allenamenti.some(a => a.id === c.id) ? c : null;
}
// Durante la seduta la barra bassa lascia il posto ai comandi: così tutta la serie sta in una schermata (90-avvio.js)
function palSenzaBarra(chiave) { return chiave === 'seduta' && !!palInCorso(); }

// In barra, durante la seduta: "Termina" è sempre a un tocco, da qualunque esercizio. Nella pagina finale c'è già il suo pulsante
function palAzioneBarra(chiave) {
  const c = chiave === 'seduta' && palInCorso();
  return c && c.posto < c.esercizi.length ? el('button.btn', { type: 'button', id: 'pal-chiudi', testo: 'Termina', 'aria-label': 'Termina la seduta', 'aria-haspopup': 'dialog', onclick: palFoglioTermina }) : null;
}
// La conferma dice che cosa va nel diario e che cosa resta fuori
function palFoglioTermina() {
  const c = palInCorso();
  if (!c) return;
  const fatti = c.esercizi.map(e => [e, palSerieDi(c, e.esercizio).length]).filter(([, n]) => n), fuori = c.esercizi.filter(e => !palSerieDi(c, e.esercizio).length), qualcosa = c.serie.length > 0;
  const cardio = palContatore({ id: 'pal-chiudi-cardio', etichetta: 'Cardio', sotto: 'minuti', valore: c.cardioMinuti, passo: 5 });
  const f = finestra({ titolo: 'Termina la seduta', riprendi: false, invia: () => {
    const minuti = palMinuti(cardio, qualcosa);
    if (minuti !== null) chiudiFoglio(f, () => palTermina(c, minuti));
  }, azioni: [pulsante('Abbandona', 'errore', { id: 'pal-chiudi-abbandona', onclick: () => chiudiFoglio(f, palAbbandona) }), el('button.btn.principale', { type: 'submit', id: 'pal-chiudi-si' }, icona('fatto'), el('span', { testo: 'Termina e salva' }))] },
  el('p', { id: 'pal-chiudi-che', testo: qualcosa ? `Nel diario ${c.serie.length === 1 ? 'va' : 'vanno'} ${conta(c.serie.length, 'serie', 'serie')}: ${fatti.map(([e, n]) => palNome(e.esercizio) + ' ' + n + ' di ' + Math.max(n, e.serie)).join(', ')}.` : 'Nessuna serie segnata: nel diario vanno solo i minuti di cardio, se ci sono.' }),
  qualcosa && fuori.length > 0 && el('p.tenue', { testo: 'Non fatti: ' + fuori.map(e => palNome(e.esercizio)).join(', ') + '.' }),
  cardio.nodo, el('p.tenue', { testo: '"Abbandona" chiude senza salvare nulla.' }));
}
// i minuti di cardio, o null dopo aver scritto che cosa non va
function palMinuti(cardio, qualcosa) {
  const minuti = palLeggi(cardio, { min: 0, max: 999, intero: true, motivo: 'Scrivi i minuti, 0 se non ne hai fatti' });
  if (minuti === null) return null;
  if (!qualcosa && !minuti) { cardio.errore.textContent = 'Non c\'è nulla da registrare: segna una serie o i minuti'; return null; }
  return minuti;
}

function palInizia(idSeduta, leggera) {
  if (!palInCorso()) {
    const fase = faseProgramma(D.percorso.inizio, giorno()), modello = palModelli(fase.settimana || 1).find(s => s.id === idSeduta);
    const esercizi = modello.esercizi.map(e => leggera ? { ...e, serie: fase.serieLeggere } : e);
    D.sedutaInCorso = { id: 'a' + Date.now().toString(36), data: giorno(), iniziata: Date.now(), seduta: idSeduta, esercizi, serie: [], cardioMinuti: 0, posto: 0, recuperoFino: null, saltati: [] };
    salva();
  }
  vaiA('palestra/seduta');
}

// ---------- recupero ----------
// Si ricorda il momento in cui finisce, non i secondi che mancano: così resta giusto anche dopo una ricarica o con l'app in secondo piano.
let palOrologio = 0;
function palArmaRecupero() {
  clearTimeout(palOrologio);
  const c = palInCorso(), manca = c && c.recuperoFino ? c.recuperoFino - Date.now() : 0;
  if (manca > 0) palOrologio = setTimeout(palFineRecupero, manca);
}
function palFineRecupero() {
  const c = palInCorso();
  if (!c || !c.recuperoFino || c.recuperoFino > Date.now()) { palArmaRecupero(); return; }
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([250, 120, 250]);
  const barra = document.getElementById('pal-recupero');
  if (barra) palMostraRecupero(barra, true);
  else avviso('Recupero finito', { azione: { testo: 'Torna', fai: () => vaiA('palestra/seduta') } });
}
function palMostraRecupero(barra, appenaFinito) {
  const c = palInCorso(), manca = c && c.recuperoFino ? Math.ceil((c.recuperoFino - Date.now()) / 1000) : 0;
  const finito = manca <= 0;
  if (finito && barra.dataset.stato === 'finito') return;
  if (barra.dataset.stato !== (finito ? 'finito' : 'corre')) {
    barra.dataset.stato = finito ? 'finito' : 'corre';
    barra.replaceChildren(...finito ? [el('span.pal-finito', { role: 'status' }, icona('fatto'), 'Recupero finito')]
      : [icona('timer'), el('span.pal-recupero-nome', { testo: 'Recupero' }), el('span.mono.pal-conto', { id: 'pal-conto' }), palSpiega(info('palRecupero'), null, 'recupero'),
        pulsante('Salta', null, { id: 'pal-salta-recupero', onclick: () => { palInCorso().recuperoFino = null; palArmaRecupero(); salva(); disegna(); } })]);
    if (appenaFinito) barra.classList.add('pal-lampo');
  }
  if (!finito) barra.querySelector('#pal-conto').textContent = Math.floor(manca / 60) + ':' + due(manca % 60);
}
function palRecupero(c) {
  if (!c.recuperoFino) return null;
  const barra = el('div.pal-recupero', { id: 'pal-recupero', role: 'group', 'aria-label': 'Recupero' });
  palMostraRecupero(barra);
  const battito = setInterval(() => { if (barra.isConnected) palMostraRecupero(barra); else clearInterval(battito); }, 250);
  return barra;
}

// ---------- contatori: meno, campo scrivibile, più ----------
// I campi hanno un id legato a seduta, esercizio e serie: "disegna" conserva ciò che si stava scrivendo e lo rimette nella serie giusta.
// "sotto": che cosa si conta, in piccolo sotto il nome (kg per manubrio, per lato). "partenza": da dove partono più e meno se il campo è vuoto
function palContatore({ id, etichetta, sotto = '', valore, passo, min = 0, partenza = 0, decimali = false }) {
  const casella = el('input.casella.pal-casella', { id, inputmode: decimali ? 'decimal' : 'numeric', autocomplete: 'off', placeholder: '-', value: Number.isFinite(valore) ? palCifra(valore) : '', onfocus: e => e.target.select() });
  const sposta = verso => {
    const adesso = leggiNumero(casella.value), n = partenza && !Number.isFinite(adesso) ? partenza : Math.max(min, arrotonda((Number.isFinite(adesso) ? adesso : 0) + verso * passo));
    casella.value = palCifra(n);
    casella.dispatchEvent(new Event('input'));
  };
  const errore = el('p.errore', { id: id + '-errore', role: 'alert' });
  casella.addEventListener('input', () => { casella.removeAttribute('aria-invalid'); errore.textContent = ''; });
  return { casella, errore, nodo: el('div.pal-contatore', {}, el('label', { for: id }, etichetta, sotto && el('span.pal-sotto', { testo: sotto })),
    el('div.pal-tasti', {}, el('button.btn.pal-tasto', { type: 'button', 'aria-label': 'Meno: ' + etichetta, onclick: () => sposta(-1) }, icona('meno')), casella,
    el('button.btn.pal-tasto', { type: 'button', 'aria-label': 'Più: ' + etichetta, onclick: () => sposta(1) }, icona('aggiungi'))), errore) };
}
// legge un contatore; se il valore non va lo dice accanto al campo e restituisce null
function palLeggi(contatore, { min, max, intero, motivo }) {
  const n = leggiNumero(contatore.casella.value);
  if (Number.isFinite(n) && n >= min && n <= max && (!intero || Number.isInteger(n))) return n;
  contatore.casella.setAttribute('aria-invalid', 'true');
  contatore.casella.setAttribute('aria-describedby', contatore.errore.id);
  contatore.errore.textContent = motivo;
  contatore.casella.focus();
  return null;
}

// ---------- la pagina ----------

let palRiserva = null;     // { campo, valore }: la riserva scelta per la serie che si sta segnando
let palInPiu = null;       // l'esercizio per cui si è chiesta una serie oltre quelle previste
const palSerieDi = (c, id) => c.serie.filter(s => s.esercizio === id);
const palCompleto = (c, e) => palSerieDi(c, e.esercizio).length >= e.serie;
// resta qualcosa da fare? Un esercizio saltato non conta: dopo l'ultima serie il recupero non serve
const palResta = c => c.esercizi.some(e => !palCompleto(c, e) && !(c.saltati || []).includes(e.esercizio));
// Schermo stretto per i caratteri che ci sono: la figura lascia il posto ai campi, e "Fatta" sta sotto di loro invece che sopra
const palStretto = () => document.documentElement.clientWidth / parseFloat(getComputedStyle(document.documentElement).fontSize) < 18;

function palVai(posto) {
  const c = palInCorso();
  c.posto = Math.max(0, Math.min(c.esercizi.length, posto));
  palInPiu = null;
  salva();
  disegna();
  scrollTo(0, 0);
}

function palVistaSeduta() {
  const c = palInCorso();
  if (!c) {   // da Oggi si arriva qui anche senza una seduta in corso: si può iniziare, o rivedere quella di oggi
    palSmontaFigura();
    const oggi = giorno(), piano = pianoSettimana(D, oggi), fatta = piano.voci.find(v => v.stato === 'svolta' && v.data === oggi);
    return [fatta && palVuoto('La seduta di oggi è nel diario.', 'Rivedi la seduta', '#palestra/svolta-' + encodeURIComponent(fatta.allenamento)), palRisposta(oggi, faseProgramma(D.percorso.inizio, oggi), piano)];
  }
  const quanti = c.esercizi.length, posto = Math.min(c.posto, quanti), e = c.esercizi[posto];
  if (!e || !palFigura || palFigura.id !== e.esercizio) palSmontaFigura();
  if (e) document.getElementById('titolo').textContent = `${palStretto() ? '' : 'Esercizio '}${posto + 1} di ${quanti}`;
  const testa = el('nav.pal-guida', { 'aria-label': 'Esercizi della seduta' },
    el('button.bi', { type: 'button', id: 'pal-prima', 'aria-label': 'Esercizio precedente', disabled: posto === 0, onclick: () => palVai(posto - 1) }, icona('precedente')),
    el('div.pal-avanzamento', {}, el('h2', { testo: e ? palNome(e.esercizio) : 'Fine seduta' }),
      el('div.pal-tacche', { 'aria-hidden': 'true' }, c.esercizi.map((x, i) => el('i' + (palCompleto(c, x) ? '.pal-piena' : palSerieDi(c, x.esercizio).length ? '.pal-mezza' : c.saltati.includes(x.esercizio) ? '.pal-saltata' : '') + (i === posto ? '.pal-qui' : ''))))),
    el('button.bi', { type: 'button', id: 'pal-dopo', 'aria-label': posto === quanti - 1 ? 'Fine seduta' : 'Esercizio successivo', disabled: posto === quanti, onclick: () => palVai(posto + 1) }, icona('salta')));
  return [testa, ...(e ? palPaginaEsercizio(c, e, posto) : palPaginaFine(c))];
}

function palPaginaEsercizio(c, e, posto) {
  const id = e.esercizio, tenuta = eTenuta(id), stretto = palStretto(), pronto = !!ESERCIZI[id] && ESERCIZI[id].pronto, conFigura = pronto && !stretto, libero = senzaCarico(id);
  const fatte = palSerieDi(c, id), n = fatte.length + 1, finito = fatte.length >= e.serie && palInPiu !== id, ultimo = posto === c.esercizi.length - 1;
  const { proposta, ultimo: ultimaVolta, prossimo } = palCarichi(id, undefined, e, true), unita = tenuta ? ' s' : '', prima = fatte.at(-1);

  if (stretto) palSmontaFigura();
  if (conFigura && !palFigura) {
    const nodo = el('button.pal-mini', { type: 'button', 'aria-label': 'Ferma o avvia la figura', onclick: () => { const f = palFigura.comandi, s = f.stato(); if (s) s.inMoto ? f.pausa() : f.avvia(); } });
    palFigura = { id, nodo, comandi: montaFigura(nodo, id) };
  }
  const obiettivo = el('div.pal-obiettivo', {},
    el('p.pal-serie', { testo: `${conta(e.serie, 'serie', 'serie')} da ${palIntervallo(e.ripMin, e.ripMax)}${unita}${palLato(id) && ' ' + palLato(id)}` }),
    el('p.tenue', { testo: (tenuta ? '' : `Riserva ${e.riserva}, `) + `${tenuta ? 'R' : 'r'}ecupero ${e.recupero}\u00a0s` }),
    el('div.pal-proposta', { id: 'pal-proposta' }, el('span', {}, ultimaVolta ? el('span.tenue', { id: 'pal-ultima-volta', testo: 'Ultimo ' + ultimaVolta }) : el('span.tenue', { testo: libero ? 'Proposta' : 'Carico proposto' }), el('b', { testo: (stretto && !libero ? 'Carico: ' : '') + prossimo })),
      palPerche(id, () => proposta)));

  const pezzi = [
    el('section.scheda.pal-insieme' + (conFigura ? '' : '.pal-sola') + (stretto ? '.pal-stretta' : ''), {}, conFigura && palFigura.nodo, obiettivo)
  ];
  // sotto la serie da segnare: le serie fatte e le vie d'uscita
  const scheda = pronto && el('a.btn.piatto', { id: 'pal-scheda', href: '#palestra/' + id }, icona('leggi'), 'Scheda'), sotto = [
    fatte.length > 0 && el('ul.elenco.pal-elenco.scheda.pal-fatte', { 'aria-label': 'Serie fatte' }, fatte.map(s => el('li', {}, el('div.pal-voce', {},
      el('span.pal-stato.pal-ok', {}, icona('fatto'), 'Serie ' + s.n), el('span.cresce.pal-valori', { testo: palTestoSerie(s) }),
      el('button.bi', { type: 'button', 'aria-label': 'Elimina la serie ' + s.n, onclick: () => palTogliSerie(s) }, icona('cestino'))))))
  ];

  let azione;
  if (finito) {
    const dopo = c.esercizi[posto + 1];
    azione = el('button.btn.principale.pal-grande-tasto', { type: 'button', id: 'pal-avanti', testo: ultimo ? 'Vai alla fine' : 'Avanti: ' + palNome(dopo.esercizio), onclick: () => palVai(posto + 1) });
    pezzi.push(...sotto, el('div.azioni.pal-uscite', {}, el('button.btn.piatto', { type: 'button', id: 'pal-altra-serie', onclick: () => { palInPiu = id; disegna(); } }, icona('aggiungi'), 'Un\'altra serie'), scheda));
  } else {
    const radice = `pal-${c.id}-${id}-${n}`;
    const carico = libero ? null : palContatore({ id: radice + '-carico', etichetta: 'Carico', sotto: palUnita(id), valore: prima ? prima.carico : proposta.carico, passo: passoAttrezzo(id), partenza: caricoPartenza(id), decimali: true });
    const rip = palContatore({ id: radice + '-rip', etichetta: tenuta ? 'Secondi' : 'Ripetizioni', sotto: [libero && palUnita(id), palLato(id)].filter(Boolean).join(', '), valore: prima ? prima.rip : palPartenza(e, proposta), passo: tenuta ? 5 : 1, min: 1 });
    // la riserva parte da quella della serie prima, o da quella chiesta dalla fase: si tocca solo se è andata diversamente
    if (!palRiserva || palRiserva.campo !== radice) palRiserva = { campo: radice, valore: prima ? prima.riserva : Math.min(5, e.riserva) };
    pezzi.push(el('section.scheda.pal-modulo', {}, el('div.pal-modulo-testa', {}, el('h3', { testo: n > e.serie ? `Serie ${n}, in più` : `Serie ${n} di ${e.serie}` }), prima && el('span.pal-prima', { testo: 'prima: ' + palTestoSerie(prima, true) })), carico && carico.nodo, rip.nodo,
      tenuta && palCronometro(rip),
      !tenuta && campo('Riserva', info('palRiserva'), segmenti('pal-riserva', 'Riserva', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5+']], palRiserva.valore, v => { palRiserva.valore = palRiserva.valore === v ? null : v; disegna(); }))));
    azione = pulsante('Fatta', 'fatto', { id: 'pal-fatta', onclick: () => {
      const kg = carico ? palLeggi(carico, PAL_LIMITI.carico) : null;
      if (carico && kg === null) return;
      const quante = palLeggi(rip, tenuta ? PAL_LIMITI.secondi : PAL_LIMITI.rip);
      if (quante === null) return;
      c.serie.push({ esercizio: id, n, carico: kg, rip: quante, riserva: tenuta ? null : palRiserva.valore });
      c.saltati = c.saltati.filter(x => x !== id);
      c.recuperoFino = !palResta(c) ? null : Date.now() + e.recupero * 1000;
      palInPiu = null;
      palScordaBozze(`pal-${c.id}-${id}-${n + 1}`);   // la serie dopo riparte dai numeri di questa
      palArmaRecupero();
      salva();
      disegna();
      scrollTo(0, 0);   // la serie dopo sta tutta nella prima schermata
    } }, '.principale.pal-grande-tasto');
    pezzi.push(...sotto, el('div.azioni.pal-uscite', {},
      !fatte.length && el('button.btn.piatto', { type: 'button', id: 'pal-salta', onclick: () => { if (!c.saltati.includes(id)) c.saltati.push(id); palVai(posto + 1); } }, icona('salta'), 'Salta l\'esercizio'),
      fatte.length > 0 && el('button.btn.piatto', { type: 'button', id: 'pal-passa', testo: ultimo ? 'Vai alla fine' : 'Passa al prossimo', onclick: () => palVai(posto + 1) }), scheda));
  }
  pezzi.push(el('div.pal-azione' + (stretto ? '.pal-sotto-ai-campi' : ''), {}, palRecupero(c), azione));
  return pezzi;
}
// Il cronometro delle tenute: conta in su dentro il campo dei secondi, fermandolo resta il numero
function palCronometro({ casella }) {
  let battito = 0;
  const scrivi = da => { casella.value = String(Math.max(1, Math.round((Date.now() - da) / 1000))); casella.dispatchEvent(new Event('input')); };
  const b = pulsante('Avvia il cronometro', 'timer', { id: 'pal-cronometro', onclick: () => {
    const parte = !battito;
    clearInterval(battito); battito = 0;
    if (parte) { const da = Date.now(); casella.value = '0'; battito = setInterval(() => { if (casella.isConnected) scrivi(da); else clearInterval(battito); }, 250); }
    b.querySelector('span').textContent = parte ? 'Ferma' : 'Avvia il cronometro';
  } });
  return b;
}

function palScordaBozze(radice) { for (const id of Object.keys(bozze)) if (id.startsWith(radice + '-')) delete bozze[id]; }

// le serie dell'ultima volta con questo esercizio, al carico più alto, per partire da numeri veri
function palUltimaVolta(id) { const u = ultimoCarico(D, id); return u ? u.serie.filter(s => (s.carico || 0) === (u.carico || 0)) : []; }

// Da quante ripetizioni si parte: quelle della volta scorsa, ma dentro l'intervallo. Se il carico cambia si riparte dal minimo.
// Fa eccezione chi deve prima aggiungere ripetizioni o secondi: lì si parte da dove era arrivato.
function palPartenza(e, proposta) {
  const scorsa = palUltimaVolta(e.esercizio).find(s => Number.isFinite(s.rip));
  if (!scorsa || proposta.azione === 'aumenta' || proposta.azione === 'riduci') return e.ripMin;
  return Math.max(e.ripMin, proposta.azione === 'ripetizioni' ? scorsa.rip : Math.min(e.ripMax, scorsa.rip));
}

// palTestoSerie(serie) -> "12,5 kg x 12, riserva 3"; breve senza la riserva
function palTestoSerie(s, breve) {
  if (eTenuta(s.esercizio)) return palForse(s.rip) + ' s' + (s.carico ? ', ' + palKg(s.carico) : '');
  return (s.carico ? palKg(s.carico) + ' x ' + palForse(s.rip) : conta(s.rip, 'ripetizione', 'ripetizioni')) + (breve ? '' : ', riserva ' + (s.riserva === 5 ? '5+' : palForse(s.riserva)));
}

function palTogliSerie(serie) {
  const c = palInCorso(), prima = c.serie, id = serie.esercizio;
  let n = 0;
  c.serie = prima.filter(s => s !== serie).map(s => s.esercizio === id ? { ...s, n: ++n } : s);
  palScordaBozze(`pal-${c.id}-${id}-${n + 2}`);
  salva();
  disegna();
  avviso('Serie eliminata', { azione: { testo: 'Annulla', fai: () => {
    const adesso = palInCorso();
    if (!adesso || adesso.id !== c.id) return;
    // rimette la serie al suo posto senza toccare quelle segnate nel frattempo
    const sue = palSerieDi(adesso, id);
    sue.splice(serie.n - 1, 0, serie);
    adesso.serie = [...adesso.serie.filter(s => s.esercizio !== id), ...sue.map((s, i) => ({ ...s, n: i + 1 }))];
    salva();
    disegna();
  } } });
}

// ---------- fine seduta ----------

function palPaginaFine(c) {
  const mancano = c.esercizi.map((e, i) => ({ e, i, fatte: palSerieDi(c, e.esercizio).length })).filter(x => x.fatte < x.e.serie), qualcosa = c.serie.length > 0;
  const cardio = palContatore({ id: `pal-${c.id}-cardio`, etichetta: 'Cardio', sotto: 'minuti', valore: c.cardioMinuti, passo: 5 });
  return [
    el('p.risposta', { id: 'pal-fine', testo: !mancano.length ? 'Tutte le serie sono fatte' : qualcosa ? conta(c.serie.length, 'serie fatta', 'serie fatte') : 'Nessuna serie segnata' }),
    mancano.length > 0 && el('ul.elenco.pal-elenco.scheda.pal-fatte', { 'aria-label': 'Esercizi non completi' }, mancano.map(({ e, i, fatte }) => el('li', {}, el('button.pal-voce', { type: 'button', onclick: () => palVai(i) },
      el('span.cresce', { testo: palNome(e.esercizio) }), el('span.pal-stato', { testo: fatte ? `${fatte} di ${e.serie}` : c.saltati.includes(e.esercizio) ? 'saltato' : 'da fare' }), icona('avanti'))))),
    el('section.scheda.pal-modulo', {}, cardio.nodo),
    el('div.azioni', {}, el('button.btn.piatto', { type: 'button', id: 'pal-abbandona', testo: 'Abbandona la seduta', onclick: palAbbandona })),
    el('div.pal-azione', {}, palRecupero(c), pulsante('Termina', 'fatto', { id: 'pal-termina', onclick: () => {
      const minuti = palMinuti(cardio, qualcosa);
      if (minuti !== null) palTermina(c, minuti);
    } }, '.principale.pal-grande-tasto'))
  ];
}

// Al posto della pagina della seduta, nella cronologia, va quella indicata: "Indietro" non torna su una seduta chiusa.
function palSostituisci(indirizzo) { palSmontaFigura(); sostituisci(indirizzo.slice(1)); }

function palAbbandona() {
  const c = palInCorso();
  D.sedutaInCorso = null;
  palArmaRecupero();
  salva();
  palSostituisci('#palestra');
  avviso('Seduta abbandonata', { azione: { testo: 'Annulla', fai: () => {
    if (palInCorso()) { avviso('C\'è già un\'altra seduta in corso'); return; }
    D.sedutaInCorso = c;
    salva();
    vaiA('palestra/seduta');
  } } });
}

// Segna il giorno di allenamento (true) o lo lascia di nuovo al calendario (null), senza toccare il resto del giorno
function palSegnaGiorno(data, si) { D.giorni[data] = { pasti: {}, peso: null, vita: null, ...D.giorni[data], allenamento: si, modificato: Date.now() }; }

function palTermina(c, cardioMinuti) {
  const conPesi = c.serie.length > 0, giaSegnato = (D.giorni[c.data] || {}).allenamento === true;
  // "previste" e "segnaGiorno" si aggiungono alla forma del contratto: la prima serve al riassunto, la seconda a chi elimina la seduta
  D.allenamenti.push({ id: c.id, data: c.data, seduta: conPesi ? c.seduta : null, serie: c.serie, cardioMinuti,
    previste: conPesi ? c.esercizi.map(({ esercizio, serie }) => ({ esercizio, serie })) : [], segnaGiorno: conPesi && !giaSegnato, modificato: Date.now() });
  if (conPesi && !giaSegnato) palSegnaGiorno(c.data, true);
  D.sedutaInCorso = null;
  palArmaRecupero();
  salva();
  // dalla schermata Palestra si va avanti; dalla seduta, che non c'è più, la si sostituisce
  if (percorso()[1] === 'seduta') palSostituisci('#palestra/svolta-' + c.id); else vaiA('palestra/svolta-' + c.id);
}

// ---------- una seduta del diario ----------

function palVistaSvolta(id) {
  const a = vivi(D.allenamenti).find(x => x.id === id);
  if (!a) return [palVuoto('Questa seduta non è nel diario.', 'Vai alla Palestra', '#palestra')];
  const r = riassuntoSeduta(a, a.previste && a.previste.length ? { esercizi: a.previste } : null), pesi = conSerie(a);
  const numeri = [r.volume > 0 && [numero(r.volume, 0) + ' kg', 'sollevati'], r.secondiTenuta > 0 && [r.secondiTenuta + ' s', 'di tenuta'], r.cardioMinuti > 0 && [r.cardioMinuti + ' min', 'di cardio']].filter(Boolean);
  return [
    el('section.scheda.blocco', {},
      el('h2.risposta', { id: 'pal-esito', testo: !pesi ? 'Solo cardio' : palNomeSeduta(a.seduta) + (r.quota === null ? '' : r.quota === 1 ? ' completa' : ' svolta in parte') }),
      el('div.marca', {}, el('p', {}, el('span.pal-riga', { testo: palMaiuscola(palData(a.data)) }), pesi && el('span.pal-riga', { testo: conta(r.serie, 'serie', 'serie') + (r.seriePreviste ? ', ' + conta(r.seriePreviste, 'prevista', 'previste') : '') })), r.volume > 0 && info('palRiassunto')),
      numeri.length > 0 && el('div.pal-numeri', {}, numeri.map(([valore, che]) => el('div', {}, el('span.mono', { testo: valore }), el('span.tenue', { testo: che }))))),
    pesi && el('ul.elenco.scheda.pal-svolti', {}, r.esercizi.map(e => el('li', {}, el('h3', { testo: palNome(e.esercizio) }),
      a.rapida ? el('ul.elenco.pal-elenco', {}, a.serie.filter(s => s.esercizio === e.esercizio).map(s => el('li', {}, el('div.pal-voce', {}, el('span.cresce', { testo: palTestoSerie(s, s.riserva === null) }),
        el('button.bi', { type: 'button', 'aria-label': `Elimina la serie ${s.n}: ${palNome(e.esercizio)}`, onclick: () => palTogliRapida(a.id, s) }, icona('cestino'))))))
        : palRaggruppa(a.serie.filter(s => s.esercizio === e.esercizio)).map(frase => el('p', { testo: frase })), palConfronto(a, e)))),
    a.rapida && pesi && el('section.scheda.blocco', {}, campo('Vale come', info('palLibera'), segmenti('pal-vale', 'Vale come', [[SEDUTA_LIBERA, 'Libera'], ...COMPOSIZIONE_SEDUTE.map(s => [s.id, s.nome])], a.seduta, v => v !== a.seduta && palValeCome(a.id, v)))),
    pesi && r.saltati.length > 0 && el('p.tenue', { testo: 'Non fatti: ' + r.saltati.map(palNome).join(', ') + '.' }),
    el('div.azioni', {}, el('a.btn', { href: '#palestra', testo: 'Vai alla Palestra' }), pulsante('Elimina', 'cestino', { id: 'pal-elimina', onclick: () => palElimina(a) }, '.piatto'))
  ];
}

// Le serie uguali di seguito stanno su una riga: "2 serie: 12 kg x 12, riserva 3"
function palRaggruppa(serie) {
  const gruppi = [];
  for (const s of serie) { const frase = palTestoSerie(s, s.breve), ultimo = gruppi.at(-1); if (ultimo && ultimo.frase === frase) ultimo.n++; else gruppi.push({ frase, n: 1 }); }
  return gruppi.map(g => g.n > 1 ? g.n + ' serie: ' + g.frase : g.frase);
}
// Rispetto alla volta prima con lo stesso esercizio: solo il carico, che si confronta senza ambiguità
function palConfronto(a, e) {
  const prima = diarioAllenamenti(D).filter(x => x.id !== a.id && (x.data < a.data || x.data === a.data && (x.modificato || 0) < (a.modificato || 0)) && x.serie.some(s => s.esercizio === e.esercizio)).at(-1);
  if (!prima || !e.caricoMax) return null;
  const allora = Math.max(0, ...prima.serie.filter(s => s.esercizio === e.esercizio).map(s => s.carico || 0)), diff = arrotonda(e.caricoMax - allora);
  return allora ? el('p.tenue', { testo: (diff ? (diff > 0 ? '+' : '-') + palKg(Math.abs(diff)) + ' rispetto al ' : 'Stesso carico del ') + palData(prima.data, true) }) : null;
}

function palElimina(a) {
  const cambia = eliminato => {
    const r = D.allenamenti.find(x => x.id === a.id);
    if (!r) return;
    if (eliminato) r.eliminato = true; else delete r.eliminato;
    r.modificato = Date.now();
    // il giorno segnato da questa seduta torna libero, se quel giorno non ce n'è un'altra
    if (r.segnaGiorno && (!eliminato || !diarioAllenamenti(D).some(x => x.data === r.data && delProgramma(x)))) palSegnaGiorno(r.data, eliminato ? null : true);
    salva();
  };
  cambia(true);
  palSostituisci('#palestra');
  avviso('Seduta eliminata', { azione: { testo: 'Annulla', fai: () => { cambia(false); disegna(); } } });
}
