// OGGI: la prima schermata. In alto la risposta (quanto resta oggi), poi i sette giorni, i cinque pasti, l'allenamento e le misure, le soglie.
// Il foglio che segna un pasto sta in 61-oggi-pasto.js; le righe delle combo, i nomi dei pasti e il foglio dal basso sono quelli di Cibo (62 e 63).
// Qui non c'è nessun calcolo nutrizionale: i numeri vengono dai motori 22, 23 e 24.

let oggiScelto = null;      // il giorno guardato; null = oggi, così a mezzanotte la schermata non resta sul giorno prima
let oggiDisegnato = null;   // il "giorno di oggi" dell'ultimo disegno
const oggiGuardato = () => oggiScelto || giorno();
function oggiVai(data) { oggiScelto = data === giorno() ? null : data; disegna(); }
// Tornando da un'altra schermata si riparte da oggi. App riaperta dopo mezzanotte: si ridisegna sul giorno nuovo.
addEventListener('hashchange', () => { oggiScelto = null; });
document.addEventListener('visibilitychange', () => { if (D && !document.hidden && percorso()[0] === '' && oggiDisegnato && oggiDisegnato !== giorno()) disegna(); });

// ---------- parole e numeri ----------
const oggiNumero = n => numero(n, 0);
const oggiMaiuscola = s => s[0].toUpperCase() + s.slice(1);
function oggiData(data, opzioni) { const [a, m, g] = data.split('-').map(Number); return new Date(a, m - 1, g).toLocaleDateString('it-IT', opzioni); }
const oggiLunga = data => oggiData(data, { weekday: 'long', day: 'numeric', month: 'long' });
const oggiBreve = data => oggiMaiuscola(oggiData(data, { weekday: 'long', day: 'numeric' }));
// Il giudizio sulle kcal, con le stesse parole in Oggi, Cibo e Percorso: la fascia è quella di giudizioKcal (22-nutrizione.js).
// Lo scarto non è mai più fine di quanto il conto può sbagliare: oggiQuanto(-257, 500) -> "circa 250"
const oggiQuanto = (scarto, margine) => { const n = Math.abs(scarto), passo = margine > n ? 50 : 10; return (margine > n ? 'circa ' : '') + oggiNumero(Math.max(passo, Math.round(n / passo) * passo)); };
function oggiScarto(kcal, obiettivo, margine = 0) {
  const stato = giudizioKcal(kcal, obiettivo);
  return stato === 'dentro' ? 'in linea con l\'obiettivo' : oggiQuanto(kcal - obiettivo, margine) + ' ' + stato + ' l\'obiettivo';
}
const oggiFascia = () => { const { sotto, sopra } = parametro('fasciaObiettivo'); return `In linea vuol dire fra il ${oggiNumero(sotto * 100)}% sotto e il ${oggiNumero(sopra * 100)}% sopra l'obiettivo.`; };
// Cinque pasti come da piano: chi ha seguito il piano non ha sbagliato, anche se quel giorno il piano è scarso. Che cosa cambiare lo dice Cibo; se il piano è sotto la
// soglia minima si legge anche qui.
const oggiComeDaPiano = (t, o) => PASTI_GIORNO.every(p => t.pasti[p].stato === 'piano') && giudizioKcal(t.kcal, o.kcal) === 'sotto';
const oggiGiudizio = (t, o) => o.prima ? 'prima della partenza' : oggiComeDaPiano(t, o) ? 'come da piano' + (t.kcal < o.sogliaMinima ? ', sotto il minimo' : '') : oggiScarto(t.kcal, o.kcal, t.margineKcal);

// Il giudizio su un valore, con le stesse parole in Oggi e in Cibo: oggiStato(e) con e = una voce di confrontaSoglie.
// "quasi": fuori dall'intervallo scritto accanto, ma entro la piccola tolleranza che i motori ammettono.
const OGGI_STATI = { sotto: ['sotto', 'sotto'], dentro: ['fatto', 'in linea'], quasi: ['fatto', 'quasi'], avviso: ['sopra', 'un po\' alto'], sopra: ['sopra', 'sopra'], incompleto: ['manca', 'parziale'], 'in corso': ['inCorso', 'in corso'] };
function oggiStato({ stato, valore, min = null, max = null }, tondo = 0) {
  const n = x => arrotonda(x, tondo);
  if (stato === 'incompleto' && min !== null && max === null && valore >= min) stato = 'dentro';   // è solo una parte, ma basta già
  if (stato === 'dentro' && (min !== null && n(valore) < n(min) || max !== null && n(valore) > n(max))) stato = 'quasi';
  const [segno, parola] = OGGI_STATI[stato];
  return el('span.oggi-stato', { 'data-stato': stato }, icona(segno), parola);
}

// La "i" di un numero calcolato: in cima le righe sul caso di adesso, in fondo le fonti. oggiSpiega(info('oggi-conto'), () => ({ righe: ['...'], fonti: ['deficit'] }))
function oggiSpiega(pulsante, conto) {
  pulsante.addEventListener('click', () => {
    if (!infoAperta || infoAperta.pulsante !== pulsante) return;
    const { righe = [], fonti = [] } = conto(), { riquadro } = infoAperta;
    riquadro.classList.add('oggi-spiega');
    riquadro.querySelector('h3').after(...righe.filter(Boolean).map((testo, i) => el(i ? 'p' : 'p.riquadro-valore', { testo })));
    if (fonti.length) riquadro.querySelector('.rimando').before(el('p.oggi-fonti', { testo: spiegaFonte(...fonti) }));
    // mai oltre lo schermo: al massimo lo spazio più grande fra sopra e sotto la "i", poi scorre dentro
    const { top, bottom } = pulsante.getBoundingClientRect(), testata = pulsante.closest('dialog') ? 0 : document.querySelector('.testata').getBoundingClientRect().bottom;
    riquadro.style.maxHeight = Math.max(160, top - testata - 8, innerHeight - bottom - 14) + 'px';
    mettiInfo();
  });
  return pulsante;
}
const oggiSpiegaSoglie = () => oggiSpiega(info('oggi-soglie'), () => ({ fonti: ['proteine', 'carboidrati', 'grassi', 'fibre', 'sale', 'saleMolto', 'tolleranzaMacro'] }));

// ---------- salvataggio: ogni gesto scrive subito ----------
// oggiCambia(data, g => { ... }, esito) modifica una copia del giorno, lo crea se manca, salva e ridisegna. I giorni futuri non si segnano.
// Con "esito" compare l'avviso con Annulla: serve ogni volta che si toglie o si sostituisce qualcosa di già scritto.
function oggiCambia(data, modifica, esito) {
  if (data > giorno()) return;
  const prima = D, g = { pasti: {}, allenamento: null, peso: null, vita: null, ...D.giorni[data] };
  g.pasti = { ...g.pasti };
  modifica(g);
  g.modificato = Date.now();
  D = { ...D, giorni: { ...D.giorni, [data]: g } };
  const riuscito = salva();
  disegna();
  if (esito) offriAnnulla(riuscito ? esito : 'Cambiato, non salvato', prima, 'Non più annullabile');
}
const oggiSegno = (data, pasto) => ((D.giorni[data] || {}).pasti || {})[pasto] || null;
// Segnare un pasto è fotografarlo: nome e valori restano quelli di adesso, anche se poi la combo o i suoi alimenti cambiano. Senza segno: lo toglie.
function oggiSegna(data, pasto, segno) {
  const prima = oggiSegno(data, pasto);
  oggiCambia(data, g => { if (segno) g.pasti[pasto] = fotografaPasto(D, data, pasto, segno); else delete g.pasti[pasto]; }, !prima ? '' : segno ? 'Pasto cambiato' : 'Segno tolto');
}
// La combo prevista dalla settimana tipo. Una in archivio resta prevista, come nei conti di Cibo; si esclude solo una voce svuotata, di cui non resta nulla
function oggiPrevista(data, pasto) { const c = trovaRecord(D.combo, comboPrevista(D, data, pasto)); return c && !c.svuotato ? c : null; }
const oggiArchiviata = c => c && c.eliminato ? ' (in archivio)' : '';

// Una barra disegnata a tratti: [['classe', da, a], ...] in quote da 0 a 1. Le misure passano dal codice perché la regola CSP non ammette stili nella pagina.
function oggiBarra(tratti) {
  return el('div.oggi-barra', { 'aria-hidden': 'true' }, tratti.map(([classe, da, a]) => {
    const t = el('span.' + classe), q = n => Math.min(1, Math.max(0, n)) * 100;
    t.style.left = q(da) + '%';
    if (a !== null) t.style.width = q(a) - q(da) + '%';
    return t;
  }));
}

// ---------- la risposta ----------
// Ciò che la schermata legge dai motori, una volta sola per disegno. piano e resto: le kcal previste nel giorno, tutte o solo dei pasti non segnati.
function oggiLeggi(data) {
  const t = totaleGiorno(D, data), tempo = data > giorno() ? 'futuro' : data < giorno() ? 'passato' : 'oggi';
  const restano = PASTI_GIORNO.filter(p => !t.pasti[p].segnato).map(p => oggiPrevista(data, p)).filter(Boolean);
  return { data, tempo, t, o: obiettivoGiorno(D, data), settimana: tempo === 'oggi' ? restoSettimana(D, data) : null, piano: previstoGiorno(D, data), resto: sommaTotali(restano.map(c => totaleCombo(c, D.alimenti))) };
}
function oggiFrase({ data, t, o, piano, tempo }) {
  const quando = oggiBreve(data) + ': ';
  if (tempo === 'futuro') return quando + (piano.previsti ? 'il piano prevede ' + ciboKcal(piano) + '.' : 'nessuna combo nel piano.');
  if (!o) return 'Completa il profilo per sapere quanto resta da mangiare.';
  const parziale = t.incompleti.includes('kcal') ? ' Il conto è parziale: a un pasto mancano le kcal.' : '';
  if (tempo === 'passato') {
    if (!t.segnati) return quando + 'nessun pasto segnato.';
    if (t.segnati < 5) return quando + (t.segnati === 4 ? 'manca un pasto' : 'mancano ' + (5 - t.segnati) + ' pasti') + ' da segnare.' + parziale;
    return quando + (parziale ? 'cinque pasti segnati.' + parziale : oggiNumero(t.kcal) + ' kcal, ' + oggiGiudizio(t, o) + '.');
  }
  if (t.completo) return 'Giornata chiusa a ' + oggiNumero(t.kcal) + ' kcal, ' + oggiGiudizio(t, o) + '.';
  if (t.kcal > o.kcal) return 'Oggi ' + oggiNumero(t.kcal - o.kcal) + ' kcal oltre l\'obiettivo.';
  return 'Restano ' + oggiNumero(o.kcal - t.kcal) + ' kcal.';
}
// Sotto la barra una frase sola: a giornata aperta dove porta il piano. Una quota sola per giorno, quella in alto: della settimana si parla qui solo quando
// il margine è finito, il resto sta nella "i"
function oggiSotto({ t, settimana, resto, tempo }) {
  const aperta = tempo === 'oggi' && t.segnati > 0 && t.segnati < 5 && resto.kcal > 0;
  return [tempo === 'oggi' && t.incompleti.includes('kcal') && 'Conto parziale: a un pasto mancano le kcal.', settimana && settimana.sottoSoglia ? 'La settimana resta sopra, e va bene così: non si recupera digiunando.' : settimana && !settimana.giorni ? settimana.testo : aperta && 'Con il resto del piano: ' + oggiNumero(t.kcal + resto.kcal) + ' kcal.'].filter(Boolean).join(' ');
}
// Quando il tetto del deficit ferma l'obiettivo, la "i" dice perché. Vale anche in Percorso.
const oggiSpiegaTetto = (o, data) => o.limite === 'tetto' ? ' Si ferma qui perché l\'obiettivo non scende oltre il ' + tettoDetto(D, data) + ' sotto il fabbisogno calcolato, ' + oggiNumero(fabbisogno(D, data).calcolato || o.fabbisogno) + ' kcal.' : '';
const oggiCome = o => [o.prima && 'prima della partenza', o.periodo === 'pausa' && 'in pausa', o.extra > 0 && 'con la seduta'].filter(Boolean).map(x => ', ' + x).join('');
function oggiSpiegaConto({ data, t, o, settimana, piano, tempo }) {
  if (!o) return {};
  const valore = tempo === 'futuro' ? piano : t, n = oggiNumero, senza = o.senzaExtra - o.fabbisogno;
  return { righe: [
    o.prima ? 'Il percorso parte il ' + oggiLunga(D.percorso.inizio) + ': fino ad allora vale il fabbisogno, senza deficit.' : '',
    'Obiettivo ' + n(o.kcal) + ' kcal: fabbisogno ' + n(o.fabbisogno) + (Math.round(senza) < 0 ? ', meno ' + n(-senza) + ' di deficit' : '') + (o.extra ? ', più ' + n(o.extra) + ' per la seduta' + (o.origine === 'calendario' ? ' in calendario' : '') : '') + '.' + oggiSpiegaTetto(o, data),
    t.completo && oggiComeDaPiano(t, o) && 'Il piano di questo giorno sta ' + oggiScarto(t.kcal, o.kcal, t.margineKcal) + ': si sistema in Cibo.',
    settimana && (settimana.sottoSoglia || t.segnati > 0) && (settimana.sottoSoglia || !settimana.giorni ? settimana.testo : 'Fino a domenica ne restano ' + n(settimana.kcal) + ' in tutto: l\'obiettivo di oggi non cambia.'),
    valore.kcal > 0 && ciboMargine(valore.quotaStimata, valore.margineKcal)
  ], fonti: [o.deficit > 0 && 'deficit', o.extra > 0 && 'extraAllenamento', 'sogliaMinimaKcal', t.kcalStimate > 0 && 'margineStima'].filter(Boolean) };
}
function oggiRisposta(c) {
  const { t, o, piano, resto, tempo } = c, futuro = tempo === 'futuro', fuori = o && o.prima && tempo === 'passato', valore = futuro ? piano : t, sotto = oggiSotto(c);
  const pieno = o && Math.max(o.kcal, valore.kcal + (tempo === 'oggi' ? resto.kcal : 0)) * 1.04;
  return el('section.scheda.oggi-risposta', { 'aria-label': 'Conto del giorno' },
    el('p.risposta', { id: 'oggi-frase', testo: oggiFrase(c) }),
    oggiProfiloEsempio(c),
    !o && !futuro && el('a.btn.principale', { href: '#percorso', id: 'oggi-profilo', testo: 'Completa il profilo' }),
    el('div.oggi-conto', {}, el('p', { id: 'oggi-numeri' }, el('b.oggi-cifra', { testo: valore.kcal || !valore.incompleti.length ? oggiNumero(valore.kcal) : '-' }),
      el('span.oggi-su', { testo: fuori ? ' kcal, prima della partenza' : ' su ' + (o ? oggiNumero(o.kcal) + ' kcal' + oggiCome(o) : '- kcal') })), oggiSpiega(info('oggi-conto'), () => oggiSpiegaConto(c))),
    pieno && !fuori && oggiBarra([!futuro && ['oggi-fatto', 0, t.kcal / pieno], tempo !== 'passato' && ['oggi-resto', futuro ? 0 : t.kcal / pieno, ((futuro ? 0 : t.kcal) + resto.kcal) / pieno], ['oggi-meta', o.kcal / pieno, null]].filter(Boolean)),
    sotto && el('p.tenue', { id: 'oggi-sotto', testo: sotto }));
}
// Avvisi dei motori: il peso rispetto all'altezza, i giorni molto sotto il minimo. Quelli che riguardano la salute stanno sopra i pasti.
function oggiAvvisi({ o, tempo }, urgenti) {
  const bassi = tempo === 'oggi' ? avvisoGiorniBassi(D, giorno()) : null, peso = tempo === 'oggi' && o ? o.avviso : '';
  const quali = urgenti ? [o && o.classe === 'sottopeso' && peso, bassi && bassi.testo] : [o && o.classe !== 'sottopeso' && peso];
  return quali.filter(Boolean).map(testo => el('p.scheda.oggi-avviso', { role: 'note', testo }));
}

// Dati di esempio. Se è finto il profilo, è finto anche il numero in alto: lo si dice subito sotto, con il passo da fare. Le sole combo, sotto i pasti.
const oggiFinto = o => !!o && !D.modificati.profilo;
function oggiProfiloEsempio({ o }) {
  return oggiFinto(o) && el('p.oggi-nota', { id: 'oggi-esempi' }, el('span', { testo: 'Il profilo è di esempio.' }), el('a.rimando', { href: '#percorso', testo: 'Metti i tuoi dati' }));
}
function oggiEsempi({ data, o }) {
  if (oggiFinto(o) || !PASTI_GIORNO.some(p => { const c = oggiPrevista(data, p); return c && c.esempio; })) return null;
  return el('p.oggi-nota', { id: 'oggi-esempi' }, el('span', { testo: 'Le combo sono di esempio.' }), el('a.rimando', { href: '#cibo', testo: 'Metti le tue' }));
}

// ---------- i sette giorni ----------
function oggiStatoGiorno(data) {
  if (data > giorno()) return { testo: 'da venire' };
  const t = totaleGiorno(D, data), o = obiettivoGiorno(D, data);
  if (!t.completo || !o) return t.segnati ? { segno: t.segnati + '/5', testo: t.segnati + ' pasti segnati su 5' } : { segno: '-', testo: 'non segnato' };
  if (o.prima || oggiComeDaPiano(t, o)) return { icona: !o.prima && t.kcal < o.sogliaMinima ? 'minimo' : 'fatto', testo: 'completo, ' + oggiGiudizio(t, o) };
  const stato = giudizioKcal(t.kcal, o.kcal);
  return { icona: stato === 'dentro' ? 'fatto' : stato, testo: 'completo, ' + (stato === 'dentro' ? 'in linea' : stato + ' l\'obiettivo') };
}
function oggiSettimana(data) {
  const oggi = giorno(), lunedi = lunediDi(data), corrente = lunedi === lunediDi(oggi), dopo = piuGiorni(data, 7);
  const nome = data === oggi ? 'Oggi, ' + oggiLunga(data) : data === piuGiorni(oggi, -1) ? 'Ieri, ' + oggiLunga(data) : oggiMaiuscola(oggiLunga(data));
  return el('section.oggi-settimana', { 'aria-label': 'Settimana' },
    el('div.oggi-testa', {},
      el('button.bi', { type: 'button', id: 'oggi-prima', 'aria-label': 'Settimana precedente', onclick: () => oggiVai(piuGiorni(data, -7)) }, icona('indietro')),
      el('h2', { id: 'oggi-giorno', testo: nome }),
      oggiSpiega(info('oggi-settimana'), () => ({ righe: [oggiFascia()], fonti: ['fasciaObiettivo'] })), el('span.cresce'),
      data !== oggi && el('button.btn.piatto', { type: 'button', id: 'oggi-torna', testo: 'Oggi', 'aria-label': 'Torna a oggi', onclick: () => oggiVai(oggi) }),
      !corrente && el('button.bi', { type: 'button', id: 'oggi-dopo', 'aria-label': 'Settimana successiva', onclick: () => oggiVai(dopo > oggi ? oggi : dopo) }, icona('avanti'))),
    el('div.oggi-striscia', {}, GIORNI_SETTIMANA.map((g, i) => {
      const d = piuGiorni(lunedi, i), s = oggiStatoGiorno(d);
      return el('button.oggi-g' + (d === oggi ? '.oggi-adesso' : ''), { type: 'button', id: 'oggi-g-' + g, 'aria-pressed': String(d === data), 'aria-label': (d === oggi ? 'Oggi, ' : '') + oggiLunga(d) + ': ' + s.testo, onclick: () => oggiVai(d) },
        el('span.oggi-data', {}, g[0].toUpperCase() + ' ', el('b', { testo: String(Number(d.slice(8))) })), s.icona ? icona(s.icona) : el('span.oggi-segno', { testo: s.segno || '' }));
    })));
}

// ---------- i cinque pasti ----------
const oggiAStima = segno => !!segno && segno.stato === 'voci' && segno.voci.every(v => !v.alimento);   // tutto a occhio, nessun alimento pesato
const oggiModo = segno => segno.stato === 'saltato' ? 'saltato' : segno.stato === 'combo' ? 'altra combo' : segno.stato === 'voci' ? (oggiAStima(segno) ? 'stima a occhio' : 'a modo mio') : '';
// Righe basse: sopra quale pasto e quanto, sotto che cosa, per tutta la larghezza. Gli ingredienti si leggono nel foglio, e qui solo se lo schermo è alto e il pasto è ancora da segnare.
function oggiRigaPasto(data, pasto, t) {
  const futuro = data > giorno(), prevista = oggiPrevista(data, pasto), nomePasto = CIBO_NOMI_PASTI[pasto], aStima = t.segnato && oggiAStima(oggiSegno(data, pasto));
  const titolo = t.stato === 'saltato' ? 'Saltato' : t.segnato ? t.nome || 'Combo non trovata' : prevista ? prevista.nome + oggiArchiviata(prevista) : futuro ? 'Nessuna combo prevista' : 'Scegli che cosa hai mangiato';
  const kcal = t.segnato ? ciboKcal(t) : prevista ? ciboKcal(totaleCombo(prevista, D.alimenti)) : '-';
  const corpo = [icona(pasto), el('span.cibo-riga-testo', {}, el('span.due', {}, el('span.cibo-minuto', { testo: nomePasto + (aStima ? ' - stima' : '') }), el('span.cibo-valore', { testo: kcal })), el('b' + (t.stato === 'voci' ? '.oggi-una' : ''), { testo: titolo }), !t.segnato && prevista && el('span.cibo-minuto.oggi-ingredienti', { testo: ciboIngredienti(prevista) }))];
  if (futuro) return el('li.oggi-pasto', { id: 'oggi-riga-' + pasto }, el('a.oggi-apri', { href: '#cibo', onclick: () => ciboMostraGiorno(giornoSettimana(data)) }, corpo, icona('avanti')));
  const segna = () => t.segnato ? oggiSegna(data, pasto, null) : prevista ? oggiSegna(data, pasto, { stato: 'piano', combo: prevista.id }) : oggiFoglioPasto(data, pasto);
  return el('li.oggi-pasto', { id: 'oggi-riga-' + pasto },
    el('button.oggi-apri', { type: 'button', id: 'oggi-apri-' + pasto, 'aria-haspopup': 'dialog', onclick: () => oggiFoglioPasto(data, pasto) }, corpo),
    el('button.oggi-tondo', { type: 'button', id: 'oggi-segna-' + pasto, 'aria-pressed': String(t.segnato), 'aria-label': nomePasto + ': ' + (t.segnato ? 'togli il segno' : prevista ? 'mangiato come da piano' : 'scegli cosa hai mangiato'), onclick: segna },
      el('span', {}, t.segnato && icona(t.stato === 'saltato' ? 'saltato' : 'fatto'))));
}
function oggiPasti({ data, t }) {
  return el('section.scheda', { id: 'oggi-pasti', 'aria-label': 'Pasti, ' + t.segnati + ' su 5 segnati' }, el('ul.oggi-elenco', {}, PASTI_GIORNO.map(p => oggiRigaPasto(data, p, t.pasti[p]))));
}

// ---------- allenamento e misure ----------
// Le stesse parole di Palestra. L'interruttore dice se l'obiettivo comprende la seduta: finché non lo si tocca decide il calendario.
function oggiAllenamento({ data, o, tempo }) {
  const modelli = palModelli(faseProgramma(D.percorso.inizio, data).settimana || 1), modello = id => modelli.find(s => s.id === id) || modelli[0];
  const inCorso = tempo === 'oggi' ? palInCorso() : null, fatta = diarioAllenamenti(D).filter(a => a.data === data && delProgramma(a)).at(-1);
  const { allenamento, origine } = o || allenamentoDelGiorno(D, data), piano = pianoSettimana(D, tempo === 'futuro' ? giorno() : data), prevista = piano.voci.find(v => v.data === data && v.stato !== 'svolta');
  const nomeProssima = modello(piano.prossima.seduta).nome, esercizi = id => conta(modello(id).esercizi.length, 'esercizio', 'esercizi');
  const [nome, stato] = inCorso ? [modello(inCorso.seduta).nome + ' in corso', conta(inCorso.serie.length, 'serie fatta', 'serie fatte') + ', iniziata alle ' + ora(inCorso.iniziata)]
    : fatta ? [modello(fatta.seduta).nome, 'fatta, ' + conta(fatta.serie.length, 'serie', 'serie')]
    : tempo === 'passato' ? ['Allenamento', (allenamento ? origine === 'registro' ? 'giorno di allenamento, ' : 'in calendario, ' : '') + 'nessuna seduta registrata']
    : prevista ? [modello(prevista.seduta).nome, 'in calendario, ' + esercizi(prevista.seduta)]
    : allenamento ? [nomeProssima, 'fuori calendario, ' + esercizi(piano.prossima.seduta)]
    : ['Riposo', tempo === 'oggi' ? 'poi ' + nomeProssima + ', ' + oggiData(piano.prossima.data, { weekday: 'long', day: 'numeric' }) : 'nessuna seduta in calendario'];
  return el('section.scheda', { id: 'oggi-allenamento', 'aria-label': 'Allenamento' },
    el('div.oggi-titolo', {}, el('div.oggi-due', {}, el('div.oggi-nome', {}, icona(nome === 'Riposo' ? 'pausa' : 'palestra'), el('h2', { testo: nome }), oggiSpiega(info('oggi-allenamento'), () => ({ righe: ['Kcal in più con la seduta: ' + oggiNumero(D.percorso.extraAllenamento ?? parametro('extraAllenamento')) + '.'], fonti: ['extraAllenamento'] }))), el('span.tenue', { testo: stato })),
      !inCorso && !fatta && tempo !== 'futuro' && interruttore('oggi-interruttore', 'Giorno di allenamento', allenamento, si => oggiCambia(data, g => { g.allenamento = si; }))),
    tempo === 'oggi' && el('a.btn.oggi-seduta' + (inCorso || allenamento && !fatta ? '.principale' : ''), { href: '#palestra/seduta', id: 'oggi-seduta' }, icona(fatta && !inCorso ? 'leggi' : 'avvia'), inCorso ? 'Riprendi' : fatta ? 'Rivedi la seduta' : 'Apri la seduta'));
}

const oggiMisura = (n, unita) => n > 0 ? numero(n, 1) + ' ' + unita : '-';
function oggiMisure({ data }) {
  const g = D.giorni[data] || {};
  return el('section.scheda.oggi-titolo', { id: 'oggi-misure', 'aria-label': 'Misure' },
    el('div.oggi-due', {}, el('div.oggi-nome', {}, icona('peso'), el('h2', { testo: 'Misure' }), oggiSpiega(info('oggi-misure'), () => ({ fonti: ['giorniPesata'] }))), el('span.tenue', { testo: 'Peso ' + oggiMisura(g.peso, 'kg') + ', vita ' + oggiMisura(g.vita, 'cm') })),
    pulsante(g.peso > 0 || g.vita > 0 ? 'Cambia' : 'Segna', g.peso > 0 || g.vita > 0 ? 'modifica' : 'aggiungi', { id: 'oggi-misura', 'aria-label': 'Segna peso e vita', onclick: () => oggiFoglioMisure(data) }));
}
const OGGI_MISURE = [['peso', 'Peso', 'kg'], ['vita', 'Vita', 'cm']];
function oggiFoglioMisure(data) {
  const g = D.giorni[data] || {}, errore = el('p.errore', { id: 'oggi-errore', role: 'alert' });
  const caselle = OGGI_MISURE.map(([nome], i) => el('input.casella', { id: 'oggi-' + nome, inputmode: 'decimal', autocomplete: 'off', enterkeyhint: i ? 'done' : 'next', value: g[nome] > 0 ? numero(g[nome], 1) : '', onfocus: e => e.target.select() }));
  const invia = () => {
    const nuove = {};
    for (const [i, [nome, titolo, unita]] of OGGI_MISURE.entries()) {
      const { min, max } = parametro('limitiCampi')[nome], testo = caselle[i].value.trim(), n = arrotonda(leggiNumero(testo), 1), giusto = !testo || n >= min && n <= max;
      caselle[i].setAttribute('aria-invalid', String(!giusto));
      if (!giusto) { errore.textContent = titolo + ': serve un numero fra ' + min + ' e ' + max + ' ' + unita + '.'; caselle[i].focus(); return; }
      nuove[nome] = testo ? n : null;
    }
    ciboChiudi();
    const sostituisce = OGGI_MISURE.some(([k]) => g[k] > 0 && g[k] !== nuove[k]);
    oggiCambia(data, x => Object.assign(x, nuove), sostituisce && 'Misure cambiate');
  };
  ciboFoglio('Misure, ' + oggiLunga(data), [
    el('div.oggi-coppia', {}, OGGI_MISURE.map(([nome, titolo, unita], i) => el('div', {}, el('label.etichetta', { for: 'oggi-' + nome, testo: titolo + ', ' + unita }), caselle[i]))), errore],
  el('button.btn.principale', { type: 'submit', id: 'oggi-salva-misure', testo: 'Salva' }), { invia });
  caselle[0].focus();
}

// ---------- soglie ----------
// Un pasto senza tutti i valori non spegne il resto: una riga dice che cosa manca, il giudizio resta dove è già certo.
function oggiSoglie({ data, t, o, tempo }) {
  const soglie = soglieDelGiorno(D, data);
  if (!soglie || tempo === 'futuro') return null;
  const e = confrontaSoglie(t, soglie, { obiettivo: o && o.kcal, parziale: !t.completo });
  const voci = [['p', 'Proteine'], ['c', 'Carboidrati'], ['g', 'Grassi'], ['fibre', 'Fibre'], ['sale', 'Sale']];
  const g = (k, n) => numero(n, k === 'sale' ? 1 : 0), almeno = k => t.incompleti.includes(k) ? 'almeno ' : '', quante = stati => voci.filter(([k]) => stati.includes(e[k].stato)).length;
  const sopra = quante(['sopra', 'avviso']), sotto = quante(['sotto']), riassunto = sopra || sotto ? [sopra && sopra + ' sopra', sotto && sotto + ' sotto'].filter(Boolean).join(', ')
    : quante(['dentro']) === 5 ? 'tutte in linea' : 'proteine ' + almeno('p') + g('p', t.p) + ' g su ' + g('p', soglie.p.min);
  const mancano = PASTI_GIORNO.filter(p => voci.some(([k]) => t.pasti[p].incompleti.includes(k)));
  const manca = mancano.map(p => CIBO_NOMI_PASTI[p].toLowerCase() + ' (' + ciboKcal(t.pasti[p]) + ')').join(', ');
  return sezione('oggi-soglie', 'Soglie', riassunto,
    el('ul.oggi-soglie', {}, el('li.oggi-soglie-testa', { id: 'oggi-soglie-manca' }, el('span.tenue', { testo: manca ? 'Senza tutti i valori: ' + manca + '.' : 'Gli intervalli per il tuo peso' }), oggiSpiegaSoglie()), voci.map(([k, nome]) => {
      const { valore, min, max } = e[k], limite = min === null ? 'al massimo ' + g(k, max) : 'ne servono ' + (max === null ? 'almeno ' + g(k, min) : g(k, min) + '-' + g(k, max));
      const scala = Math.max((max || min) * 1.25, valore), stato = oggiStato(e[k], k === 'sale' ? 1 : 0);
      return el('li', { id: 'oggi-soglia-' + k }, el('div.oggi-soglia-testa', {}, el('b', { testo: nome }), el('span.tenue', { testo: almeno(k) + g(k, valore) + ' g, ' + limite }), stato.dataset.stato !== 'incompleto' && stato),
        oggiBarra([['oggi-fascia', (min || 0) / scala, max === null ? 1 : max / scala], ['oggi-fatto', 0, valore / scala]]));
    })));
}

function vistaOggi() {
  oggiDisegnato = giorno();
  const c = oggiLeggi(oggiGuardato());
  return [oggiRisposta(c), ...oggiAvvisi(c, true), oggiSettimana(c.data), oggiPasti(c), ...oggiAvvisi(c, false), oggiEsempi(c), oggiAllenamento(c), c.tempo !== 'futuro' && oggiMisure(c), oggiSoglie(c)];
}
