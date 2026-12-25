// PERCORSO: la schermata delle tappe. In alto la risposta, poi la strada, la verifica della settimana, l'andamento, la taratura e lo storico.
// I conti stanno in 24-percorso.js, i disegni in 67-percorso-grafici.js. Qui non si cambia mai il piano senza un tocco.

sezioniAperte.add('perc-andamento');
const PERC_PRIMI = 4;                 // righe a vista negli elenchi, poi "Altre N"
const percAperti = new Set();         // elenchi mostrati per intero, finché l'app è aperta
let percFatto = false;                // dati appena impostati: si mostra il passo dopo
addEventListener('hashchange', () => { percFatto = false; });
let percAvviso = null;                // l'ultimo avviso di questa schermata: un cambio nuovo prende il suo posto

// ---------- parole ----------
const PERC_VITA = [['sedentaria', 'Sedentaria'], ['inPiedi', 'In piedi'], ['inMoto', 'Sempre in movimento']].map(([k, nome]) => [String(parametro('vitaQuotidiana')[k]), nome]);
const PERC_SESSO = [['M', 'Uomo'], ['F', 'Donna']];
const PERC_NOMI = { deficit: 'Deficit', fabbisogno: 'Fabbisogno', extraAllenamento: 'Kcal per l\'allenamento', sedute: 'Sedute a settimana', inizio: 'Data d\'inizio', esclusi: 'Alimenti esclusi', traguardo: 'Peso da raggiungere',
  sesso: 'Sesso', eta: 'Età', altezza: 'Altezza', peso: 'Peso di partenza', attivita: 'Vita quotidiana' };
// verdetto -> parola breve, segno, frase per la risposta in alto
const PERC_ESITI = {
  'in linea': ['In linea', 'fatto', 'il peso scende come previsto.'],
  'la vita cala': ['La vita cala', 'fatto', 'il peso è quasi fermo, ma la vita scende.'],
  'troppo veloce': ['Calo rapido', 'rapido', 'il peso scende più in fretta del consigliato.'],
  'fermo': ['Peso fermo', 'fermo', 'il peso è quasi fermo.'],
  'in aumento': ['Peso in aumento', 'sopra', 'il peso sta salendo.'],
  'controlla il registro': ['Registro da completare', 'registro', 'il peso non scende e nel registro mancano dei giorni.'],
  'troppe stime': ['Troppe stime', 'registro', 'il peso non scende e molte kcal sono stimate a occhio.'],
  'sopra l\'obiettivo': ['Sopra l\'obiettivo', 'registro', 'le kcal registrate superano l\'obiettivo.'],
  'sotto la soglia': ['Sotto il minimo', 'minimo', 'le kcal registrate sono sotto il minimo.'],
  'dati insufficienti': ['Ancora pochi dati', 'inCorso', ''],
  'pausa': ['Pausa', 'pausa', 'questa settimana si mangia al fabbisogno.'],
  'mantenimento': ['Mantenimento', 'fatto', 'il peso è stabile.'],
  'traguardo': ['Peso raggiunto', 'fatto', 'sei al peso che avevi scelto.'],
  'sottopeso': ['Nessun deficit', 'fermo', 'per la tua altezza non c\'è nulla da togliere.'],
  'non iniziato': ['Non ancora partito', 'inCorso', '']
};
const percEsito = verdetto => PERC_ESITI[verdetto] || [verdetto, 'inCorso', ''];   // un verdetto nuovo non ferma la schermata
const PERC_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function percData(data, lunga = false) {
  if (!dataValida(data)) return '-';
  const [a, m, g] = data.split('-').map(Number);
  return g + ' ' + (lunga ? PERC_MESI[m - 1] + ' ' + a : PERC_MESI[m - 1].slice(0, 3));
}
const percKcal = n => n === null || n === undefined ? '-' : numero(n, 0) + ' kcal';
const percKg = n => n === null || n === undefined ? '-' : numero(n, 1) + ' kg';
const percCm = n => n === null || n === undefined ? '-' : numero(n, 1) + ' cm';
const percQuota = q => numero(q * 100, 0) + '%';
function percValore(cosa, v) {
  if (cosa === 'fabbisogno') return v ? percKcal(v) : 'calcolato';
  if (cosa === 'esclusi') return (v || []).join(', ') || 'nessuno';
  if (cosa === 'traguardo') return v ? percKg(v) : 'nessuno';
  if (cosa === 'deficit' && v === 0) return 'mantenimento';
  if (v === null || v === undefined) return '-';
  if (cosa === 'attivita') return (PERC_VITA.find(([n]) => Number(n) === v) || [0, numero(v)])[1].toLowerCase();
  if (cosa === 'sesso') return v === 'F' ? 'donna' : 'uomo';
  const forma = { deficit: percQuota, extraAllenamento: percKcal, inizio: d => percData(d, true), eta: n => n + ' anni', altezza: n => numero(n, 0) + ' cm', peso: percKg }[cosa];
  return forma ? forma(v) : String(v);
}
// Il profilo è ancora quello di partenza, uguale per tutti: nessuno l'ha toccato.
const percNeutro = () => !dataValida(D.percorso.inizio) || (!D.modificati.profilo && Object.entries(PROFILO_NEUTRO).every(([k, v]) => D.profilo[k] === v));

// ---------- schermata ----------
function vistaPercorso() {
  const oggi = giorno(), tappa = tappaCorrente(D, oggi), verifica = verificaSettimanale(D, oggi);
  const aperta = percAperta(oggi, verifica), strada = percStrada(oggi, tappa, aperta), giudizio = percVerifica(oggi, verifica);
  return [
    percRisposta(oggi, tappa, verifica),
    ...(aperta ? [giudizio, strada] : [strada, giudizio]),   // se c'è da decidere, viene prima
    percAndamento(oggi),
    percTaratura(oggi),
    percStorico(),
    el('div.perc-limiti', {}, palCautela('Sono stime: non sostituiscono il medico.'))
  ];
}

// ---------- 1. la risposta ----------
function percFrase(tappa, verifica) {
  if (tappa.stato !== 'in corso') return tappa.stato === 'non iniziato' ? 'Il percorso parte il ' + percData(D.percorso.inizio, true) + '.' : 'Scegli da quando partire.';
  if (percNeutro()) return 'Tappa ' + tappa.settimana + ': mancano ancora i tuoi dati.';
  const oggi = giorno(), fermo = !deficitScelto(D, oggi), capo = 'Tappa ' + tappa.settimana + (fermo ? ', al mantenimento' : tappa.periodo === 'pausa' ? ', di pausa' : ', in deficit');
  const coda = percAperta(oggi, verifica) ? ' C\'è una proposta.' : '';
  if (verifica.verdetto === 'dati insufficienti') return capo + '. ' + percManca(oggi) + coda;
  if (verifica.verdetto === 'mantenimento' && verifica.proposta) return capo + ': il peso scende ancora un poco.' + coda;
  return capo + ': ' + percEsito(verifica.verdetto)[2] + coda;
}
// Che cosa manca per un primo giudizio, detto a chi non conosce né cicli né finestre
function percManca(oggi) {
  if (!fabbisogno(D, oggi)) return 'Mancano peso, altezza o età.';
  const { da, a } = finestraVerifica(D, oggi), pesate = parametro('settimaneTendenza').min - andamento(D, 'peso', da, a).settimane.length;
  return pesate > 0 ? 'Per dire come va ' + (pesate === 1 ? 'manca una pesata' : 'mancano ' + pesate + ' pesate, una a settimana') + '.' : 'Per dire come va manca ancora qualche giorno.';
}
// una proposta da decidere adesso: non rimandata a questa tappa, e con i dati già messi
const percRimandata = oggi => dataValida(D.percorso.rimandata) && lunediDi(D.percorso.rimandata) === lunediDi(oggi);
const percAperta = (oggi, v) => !!v.proposta && !percNeutro() && !percRimandata(oggi);
function percRisposta(oggi, tappa, verifica) {
  const neutro = percNeutro(), obiettivo = obiettivoGiorno(D, oggi), palestra = settimanaAllenamento(D, oggi), peso = pesoAttuale(D, oggi);
  const cifra = (segno, valore, nome) => el('li', {}, icona(segno), el('span.mono', { testo: valore }), el('span.tenue', { testo: nome }));
  return el('section.scheda.blocco.perc-risposta', { id: 'perc-risposta' },
    el('p.risposta', { testo: percFrase(tappa, verifica) }),
    neutro ? el('button.btn.principale', { type: 'button', id: 'perc-imposta', testo: 'Imposta i tuoi dati', onclick: () => percFoglioProfilo(true) })
      : el('ul.perc-cifre', {},
        cifra('peso', percKg(peso && peso.valore), peso && peso.data ? 'peso, ' + percData(peso.data) : 'peso di partenza'),
        cifra('energia', percKcal(obiettivo && obiettivo.kcal), obiettivo && obiettivo.allenamento ? 'oggi, con seduta' : 'obiettivo oggi'),
        cifra('palestra', palestra.previste ? palSvolte(palestra) : palestra.svolte ? String(palestra.svolte) : '-', 'sedute')),
    !neutro && percFatto && el('a.btn.principale', { href: '#', id: 'perc-vai-oggi' }, icona('oggi'), 'Vai a oggi'));
}

// ---------- 3. la verifica della settimana ----------
function percVerifica(oggi, v) {
  const [parola, segno] = percEsito(v.verdetto), neutro = percNeutro(), { avviso: peso = '' } = obiettivoGiorno(D, oggi) || {};
  return el('section.scheda.blocco', { id: 'perc-verifica' },
    el('div.campo-testa', {}, el('h2.etichetta', { testo: 'Verifica della settimana' }), palSpiega(info('percVerifica'), v.regola + (v.proposta && !neutro ? ' La proposta, nei termini del calcolo: ' + v.proposta.testo.charAt(0).toLowerCase() + v.proposta.testo.slice(1) + '.' : ''), { fonte: v.fonte })),
    el('p.perc-verdetto' + (segno === 'fatto' ? '.perc-bene' : ''), {}, icona(segno), el('b', { testo: parola })),
    // che cosa manca lo dice già la risposta in alto: qui basta il perché
    el('p', { testo: v.verdetto === 'dati insufficienti' ? v.regola + (peso && !neutro ? ' ' + peso : '') : v.testo }),
    v.consigli.length > 0 && el('ul.perc-consigli', {}, v.consigli.map(frase => el('li', { testo: frase }))),
    v.avviso && el('p', { id: 'perc-avviso', testo: v.avviso.testo }),
    v.promemoria.map(frase => el('p.tenue', { testo: frase })),
    v.proposta && !neutro && (percRimandata(oggi)
      ? el('button.btn.piatto.perc-sinistra', { type: 'button', id: 'perc-rivedi', testo: 'Rivedi la proposta', onclick: () => percRimanda(null) })
      : percProposta(oggi, v.proposta)));
}
function percProposta(oggi, proposta) {
  const conto = dati => { const e = effettoDeficit(dati, deficitScelto(dati, oggi), oggi); return e && e.kcal; };
  // a parole di tutti i giorni: quanto cambia nel piatto. I termini del calcolo stanno nella "i"
  const [da, a] = [D, applicaProposta(D, proposta)].map(dati => { const k = conto(dati); return k === null ? null : Math.round(k); }), extra = Math.round(extraScelto(D)), n = x => numero(x, 0);
  const titolo = ['deficit', 'fabbisogno'].includes(proposta.tipo) && da !== a ? `Mangia ${Math.abs(a - da) % 10 ? 'circa ' : ''}${n(Math.max(10, Math.round(Math.abs(a - da) / 10) * 10))} kcal in ${a < da ? 'meno' : 'più'} al giorno` : proposta.testo;
  return el('div.perc-proposta', { id: 'perc-proposta' },
    el('p', {}, el('b', { testo: titolo })),
    da !== null && el('p.tenue', { testo: da === a ? `L'obiettivo resta di ${n(a)} kcal senza seduta, ${n(a + extra)} con la seduta.` : `Da ${n(da)} a ${n(a)} kcal senza seduta, da ${n(da + extra)} a ${n(a + extra)} con la seduta.` }),
    el('div.perc-coppia', {},
      el('button.btn', { type: 'button', id: 'perc-non-ora', testo: 'Non ora', onclick: () => percRimanda(oggi) }),
      el('button.btn.principale', { type: 'button', id: 'perc-accetta', testo: 'Accetta', onclick: () => {
        const prima = D;
        percMetti(applicaProposta(D, proposta, oggi), proposta.campo === 'profilo.fabbisogno' ? ['profilo', 'percorso'] : ['percorso'], prima, 'Fatto, piano cambiato');
      } })));
}
function percRimanda(quando) {
  percMetti({ ...D, percorso: { ...D.percorso, rimandata: quando } }, ['percorso'], D, quando ? 'Proposta rimandata' : null);
}

// ---------- cambiare i dati ----------
// Tutti i cambi passano da qui: i dati nuovi prendono il posto dei vecchi, che restano intatti per "Annulla".
function percMetti(nuovi, parti, prima, esito) {
  D = { ...nuovi, modificati: { ...nuovi.modificati } };
  parti.forEach(tocca);
  const riuscito = salva();
  disegna();
  if (percAvviso) percAvviso.remove();   // il suo "Annulla" non vale più
  percAvviso = null;
  if (!esito) return;
  offriAnnulla(riuscito ? esito : esito + ', non salvato', prima, 'Non più annullabile');
  percAvviso = document.getElementById('avvisi').lastElementChild;
}
// percCambia({ deficit: 0.12 }, 'Deficit cambiato'): cambia profilo o percorso e scrive nello storico
// La prima volta i cambi sono "iniziali": nello storico diventano una riga sola, perché non sono ancora decisioni.
function percCambia(valori, esito, iniziali = false, giorni = null) {
  let nuovi = cambiaPercorso(D, valori, giorno());
  if (nuovi === D && !iniziali) return;
  if (iniziali) nuovi = { ...nuovi, percorso: { ...nuovi.percorso, modifiche: (nuovi.percorso.modifiche || []).map(m => m.data === giorno() && m.cosa in valori ? { ...m, iniziale: true } : m) } };
  if (giorni) nuovi = { ...nuovi, giorni };
  percMetti(nuovi, [...new Set(['percorso', ...Object.keys(valori).map(cosa => VOCI_PERCORSO[cosa])])], D, esito);
}

// ---------- fogli ----------
const percChiudi = nodo => nodo.closest('dialog').close();
// un modulo in un foglio: "raccogli" restituisce che cosa fare, oppure null se un campo non va bene
function percModulo(titolo, campi, raccogli, altro) {
  const f = finestra({ titolo, azioni: [altro, el('button.btn.principale', { type: 'submit', id: 'perc-salva', testo: 'Salva' })].filter(Boolean), invia: () => {
    const fai = raccogli();
    if (!fai) { const primo = f.querySelector('[aria-invalid="true"]'); if (primo) primo.focus(); return; }
    f.close();
    fai();
  } }, el('div.perc-modulo', {}, campi));
  return f;
}
// Un campo di testo con il suo errore accanto. leggi() dà il valore, o undefined dopo aver scritto l'errore.
function percCasella(id, etichetta, valore, { min, max, unita = '', data = false, facoltativa = false, intero = false }) {
  const casella = el('input.casella', { id, type: data ? 'date' : 'text', inputmode: data ? null : intero ? 'numeric' : 'decimal', autocomplete: 'off', value: valore ?? '', min: data ? min : null, max: data ? max : null, 'aria-describedby': id + '-errore' });
  const errore = el('p.errore', { id: id + '-errore', role: 'alert' });
  const sbaglia = testo => { errore.textContent = testo; casella.setAttribute('aria-invalid', 'true'); };
  const scritto = n => data ? percData(n, true) : numero(n, 0);
  return { nodo: el('div.campo', {}, el('label.etichetta', { for: id, testo: etichetta + (unita && ', ' + unita) }), casella, errore), sbaglia, leggi() {
    const testo = casella.value.trim();
    errore.textContent = ''; casella.removeAttribute('aria-invalid');
    if (!testo && facoltativa) return null;
    const v = data ? testo : leggiNumero(testo);
    if (data ? !dataValida(v) || v < min || v > max : !(v >= min && v <= max) || (intero && v % 1)) { sbaglia('Da ' + scritto(min) + ' a ' + scritto(max)); return undefined; }
    return v;
  } };
}
// Segmenti dentro un foglio: la scelta resta nel foglio finché non si salva.
function percScelta(nome, etichetta, opzioni, attuale) {
  let scelto = attuale;
  const errore = el('p.errore', { role: 'alert' });
  const gruppo = segmenti(nome, etichetta, opzioni, attuale, v => {
    scelto = v; errore.textContent = '';
    gruppo.closest('dialog').cambiato = true;
    opzioni.forEach(([o], i) => gruppo.children[i].setAttribute('aria-pressed', String(o === v)));
  });
  return { nodo: el('div.campo', {}, el('span.etichetta', { testo: etichetta }), gruppo, errore), leggi() { if (scelto === null) errore.textContent = 'Scegli una voce'; return scelto === null ? undefined : scelto; } };
}

const percAnni = n => { const [a, resto] = [Number(giorno().slice(0, 4)), giorno().slice(5)]; return (a + n) + '-' + (resto === '02-29' ? '02-28' : resto); };
const percCasellaInizio = valore => percCasella('perc-inizio', 'Inizio del percorso', valore, { data: true, min: percAnni(-2), max: percAnni(1) });

// Profilo. La prima volta i campi sono vuoti: i valori neutri dell'app non sono quelli di nessuno.
function percFoglioProfilo(prima = false) {
  const p = prima ? {} : D.profilo, limiti = parametro('limitiCampi'), scritto = (n, d = 0) => n > 0 ? numero(n, n % 1 ? d : 0) : '';
  const campi = {
    sesso: percScelta('perc-sesso', 'Sesso', PERC_SESSO, p.sesso || null),
    eta: percCasella('perc-eta', 'Età', scritto(p.eta), { ...limiti.eta, intero: true }),
    altezza: percCasella('perc-altezza', 'Altezza', scritto(p.altezza, 1), { ...limiti.altezza, unita: 'cm' }),
    peso: percCasella('perc-peso', 'Peso', scritto(p.peso, 1), { ...limiti.peso, unita: 'kg' }),
    attivita: percScelta('perc-vita', 'Vita quotidiana', PERC_VITA, prima ? PERC_VITA[0][0] : String(p.attivita)),
    ...prima && { inizio: percCasellaInizio(dataValida(D.percorso.inizio) ? D.percorso.inizio : giorno()) }
  };
  // la prima volta il peso scritto qui può valere anche come prima pesata, se oggi non ce n'è già una
  const oggi = giorno(), senzaPeso = prima && !((D.giorni[oggi] || {}).peso > 0);
  let pesata = senzaPeso;
  const leva = interruttore('perc-pesata', 'Vale come pesata di oggi', pesata, () => { pesata = !pesata; leva.setAttribute('aria-checked', String(pesata)); leva.closest('dialog').cambiato = true; });
  percModulo(prima ? 'I tuoi dati' : 'Profilo', [campi.sesso.nodo, el('div.perc-terna', {}, campi.eta.nodo, campi.altezza.nodo, campi.peso.nodo), senzaPeso && el('div.riga', {}, el('span.etichetta.cresce', { testo: 'Il peso vale come pesata di oggi' }), leva), campi.attivita.nodo, prima && campi.inizio.nodo,
    prima && el('p.tenue', { testo: 'Con una malattia, una gravidanza o dei farmaci, prima parlane con un medico.' })], () => {
    const valori = Object.fromEntries(Object.entries(campi).map(([k, c]) => [k, c.leggi()]));
    if (Object.values(valori).includes(undefined)) return null;
    return () => {
      percFatto = prima;
      percCambia({ ...valori, attivita: Number(valori.attivita) }, prima ? 'Dati impostati' : 'Profilo cambiato', prima, pesata ? percSegna(D.giorni, oggi, { peso: valori.peso }) : null);
    };
  });
}

function percFoglioFabbisogno(oggi) {
  const f = fabbisogno(D, oggi), reale = fabbisognoReale(D, oggi), fascia = intervalloAltezza(D.profilo), confronto = confrontoFormule(D, oggi);
  const campo = percCasella('perc-fabbisogno', 'Valore a mano', D.profilo.fabbisogno ? numero(D.profilo.fabbisogno, 0) : '', { ...parametro('limitiCampi').fabbisogno, unita: 'kcal', facoltativa: true });
  const voce = (nome, valore, id, usa) => el('li', {}, el('span.cresce', { testo: nome }), el('span.importo', { testo: valore }),
    id && el('button.btn', { type: 'button', id, 'aria-label': 'Usa: ' + nome, testo: 'Usa', onclick: e => { percChiudi(e.target); percCambia({ fabbisogno: usa }, 'Fabbisogno cambiato'); } }));
  percModulo('Fabbisogno', [el('ul.elenco', {},
    voce('Calcolato', percKcal(f && f.calcolato), D.profilo.fabbisogno && f && f.calcolato && 'perc-usa-calcolato', null),
    voce('Dalle pesate', percReale(reale), reale.kcal !== null && reale.plausibile && 'perc-usa-reale', reale.kcal && Math.round(reale.kcal)),
    fascia && voce('Fascia per altezza', numero(fascia.fabbisogno.min, 0) + '-' + percKcal(fascia.fabbisogno.max)),
    confronto && confronto.lontane && el('li', { id: 'perc-lontane' }, el('span.cresce.tenue', { testo: 'Le due formule sono lontane. Quella per altezza è un secondo parere: con molto peso in più conviene guardarla.' }))), campo.nodo], () => {
    const v = campo.leggi();
    return v === undefined ? null : () => percCambia({ fabbisogno: v === null ? null : Math.round(v) }, 'Fabbisogno cambiato');
  });
}
const percReale = r => r.kcal === null ? 'servono più dati' : percKcal(r.kcal) + (r.plausibile ? '' : ', da controllare');

function percFoglioExtra() {
  const campo = percCasella('perc-extra', 'In più nei giorni di allenamento', numero(extraScelto(D), 0), { ...parametro('limitiCampi').extra, unita: 'kcal' });
  percModulo('Kcal per l\'allenamento', [campo.nodo], () => { const v = campo.leggi(); return v === undefined ? null : () => percCambia({ extraAllenamento: Math.round(v) }, 'Kcal cambiate'); });
}
// Il traguardo è facoltativo, e non può portare sotto il peso sano per l'altezza
function percFoglioTraguardo() {
  const { min, max } = parametro('limitiCampi').peso, sano = D.profilo.altezza > 0 ? Math.ceil(parametro('classiImc').sottopeso * (D.profilo.altezza / 100) ** 2) : min;
  const campo = percCasella('perc-traguardo', 'Peso da raggiungere', D.percorso.traguardo ? numero(D.percorso.traguardo, 1) : '', { min: sano, max, unita: 'kg', facoltativa: true });
  percModulo('Peso da raggiungere', [campo.nodo], () => { const v = campo.leggi(); return v === undefined ? null : () => percCambia({ traguardo: v }, v ? 'Peso scelto' : 'Peso tolto'); });
}
function percFoglioInizio() {
  const campo = percCasellaInizio(D.percorso.inizio);
  percModulo('Data d\'inizio', [campo.nodo], () => { const v = campo.leggi(); return v === undefined ? null : () => percCambia({ inizio: v }, 'Data d\'inizio cambiata'); });
}
function percFoglioEsclusi() {
  const scelti = new Set(D.percorso.esclusi), tutti = [...new Set(['pesce', ...D.percorso.esclusi, ...vivi(D.alimenti).flatMap(a => a.tag || [])])].sort((a, b) => a.localeCompare(b, 'it'));
  const riga = tag => {
    const leva = interruttore('perc-escludi-' + tag.replace(/\W+/g, '-'), 'Escludi ' + tag, scelti.has(tag), () => {
      scelti.has(tag) ? scelti.delete(tag) : scelti.add(tag);
      leva.setAttribute('aria-checked', String(scelti.has(tag)));
      leva.closest('dialog').cambiato = true;
    });
    return el('div.riga', {}, el('span.etichetta.cresce', { testo: tag }), leva);
  };
  percModulo('Alimenti esclusi', tutti.map(riga), () => () => percCambia({ esclusi: tutti.filter(t => scelti.has(t)) }, 'Esclusi cambiati'));
}

// ---------- 4. andamento e misure ----------
function percAndamento(oggi) {
  const misure = Object.entries(D.giorni).filter(([data, g]) => dataValida(data) && !g.eliminato && (g.peso > 0 || g.vita > 0)).sort(([a], [b]) => a < b ? 1 : -1);
  const ultima = misure.find(([, g]) => g.peso > 0), grafici = [percGrafico('peso', 'Peso', percKg, 2, oggi), percGrafico('vita', 'Vita', percCm, 4, oggi)].filter(Boolean);
  return sezione('perc-andamento', 'Andamento', ultima ? percKg(ultima[1].peso) + ', ' + percData(ultima[0]) : 'Nessuna pesata',
    el('div.campo-testa', {}, el('span.etichetta', { testo: misure.length ? 'Peso e vita' : 'Nessuna misura ancora' }), palSpiega(info('percAndamento'), null, 'giorniPesata')),
    grafici.length > 0 && el('ul.perc-grafici', {}, grafici),
    ...percElenco('perc-misure', misure, ([data, g]) => el('li', {}, el('button.perc-voce', { type: 'button', id: 'perc-misura-' + data, 'aria-label': 'Correggi la misura del ' + percData(data, true), onclick: () => percFoglioMisura(data) },
      el('span.cresce', { testo: percData(data) }), el('span.mono', { testo: percKg(g.peso) }), el('span.mono.perc-seconda', { testo: percCm(g.vita) })))),
    pulsante('Aggiungi una misura', 'aggiungi', { id: 'perc-aggiungi', onclick: () => percFoglioMisura(null) }));
}
// percElenco(id, voci, disegna): le prime voci e "Altre N"
function percElenco(id, voci, riga) {
  if (!voci.length) return [];
  const tutte = percAperti.has(id), altre = voci.length - PERC_PRIMI;
  return [el('ul.elenco', { id }, (tutte ? voci : voci.slice(0, PERC_PRIMI)).map(riga)),
    altre > 0 && el('button.btn.piatto', { type: 'button', id: id + '-altre', testo: tutte ? 'Mostra meno' : altre === 1 ? 'Altra 1' : 'Altre ' + altre, onclick: () => { tutte ? percAperti.delete(id) : percAperti.add(id); disegna(); } })];
}
function percFoglioMisura(data) {
  const g = data ? D.giorni[data] : {}, scritto = n => n > 0 ? numero(n, 1) : '';
  const quando = percCasella('perc-misura-data', 'Giorno', data || giorno(), { data: true, min: percAnni(-5), max: giorno() });
  const peso = percCasella('perc-misura-peso', 'Peso', scritto(g.peso), { ...parametro('limitiCampi').peso, unita: 'kg', facoltativa: true });
  const vita = percCasella('perc-misura-vita', 'Vita', scritto(g.vita), { ...parametro('limitiCampi').vita, unita: 'cm', facoltativa: true });
  percModulo(data ? 'Correggi la misura' : 'Nuova misura', [quando.nodo, el('div.perc-coppia', {}, peso.nodo, vita.nodo)], () => {
    const [q, p, v] = [quando.leggi(), peso.leggi(), vita.leggi()];
    if ([q, p, v].includes(undefined)) return null;
    if (p === null && v === null) { peso.sbaglia('Scrivi il peso o la vita'); return null; }
    return () => {
      // aggiungendo, un campo vuoto non cancella ciò che quel giorno aveva già; correggendo, sì
      const tolta = data && data !== q ? percSegna(D.giorni, data, { peso: null, vita: null }) : D.giorni, avuto = data === q ? {} : tolta[q] || {};
      percMetti({ ...D, giorni: percSegna(tolta, q, { peso: p ?? avuto.peso ?? null, vita: v ?? avuto.vita ?? null }) }, [], D, data ? 'Misura corretta' : 'Misura aggiunta');
    };
  }, data && pulsante('Togli', 'cestino', { id: 'perc-togli', onclick: e => {
    percChiudi(e.target);
    percMetti({ ...D, giorni: percSegna(D.giorni, data, { peso: null, vita: null }) }, [], D, 'Misura tolta');
  } }));
}
function percSegna(giorni, data, valori) { return { ...giorni, [data]: { pasti: {}, allenamento: null, ...giorni[data], ...valori, modificato: Date.now() } }; }

// ---------- 5. taratura ----------
function percTaratura(oggi) {
  const p = D.profilo, f = fabbisogno(D, oggi), deficit = deficitScelto(D, oggi), limiti = limitiDeficit(D, oggi), o = obiettivoGiorno(D, oggi);
  const voce = (id, segno, nome, valore, apri) => el('li', {}, el('button.perc-voce', { type: 'button', id, onclick: apri }, icona(segno), el('span.due', {}, el('span', { testo: nome }), el('span.perc-valore', { testo: valore }))));
  const effetto = el('ul.elenco', { id: 'perc-effetto', 'aria-live': 'polite' }), etichetta = el('span.perc-quota.mono');
  const mostra = quota => {
    const e = effettoDeficit(D, quota, oggi), riga = (nome, valore) => el('li', {}, el('span.cresce', { testo: nome }), el('span.importo', { testo: valore }));
    etichetta.textContent = percQuota(quota);
    effetto.replaceChildren(...e ? [riga('Giorni senza seduta', percKcal(e.kcal)), riga('Giorni di seduta', percKcal(e.kcal + extraScelto(D))), e.quota > 0 && riga('Perdita stimata', numero(e.perdita) + ' kg/settimana'),
      e.limite === 'soglia' && riga('Fermato dalla soglia minima', percKcal(e.sogliaMinima)), e.limite === 'tetto' && riga('Fermato dal tetto', percQuota(limiti.max) + ' in meno')].filter(Boolean) : [riga('Obiettivo', '-')]);
  };
  // niente id: disegna() rimetterebbe il valore di prima dopo un "Annulla"
  const cursore = el('input.perc-cursore', { type: 'range', min: Math.max(1, limiti.min * 100), max: limiti.max * 100, step: 1, value: Math.round(deficit * 100), 'aria-label': 'Deficit, in percentuale del fabbisogno',
    oninput: () => { mostra(cursore.value / 100); cursore.setAttribute('aria-valuetext', cursore.value + '%'); }, onchange: () => {
      const fuoco = document.activeElement === cursore;
      percCambia({ deficit: cursore.value / 100 }, 'Deficit cambiato');
      if (fuoco) document.querySelector('.perc-cursore').focus();
    } });
  mostra(deficit);
  // deficit o mantenimento; a chi è sottopeso non si propone di togliere nulla
  const basso = limiti.classe === 'sottopeso', scegli = modo => percCambia({ deficit: modo === 'mantenimento' ? 0 : Math.min(parametro('deficitPartenza'), limiti.max) }, modo === 'mantenimento' ? 'Mantenimento scelto' : 'Deficit scelto');
  const spiega = () => o && ('Oggi ' + percKcal(o.kcal) + ': fabbisogno ' + numero(o.fabbisogno, 0) + (o.deficit >= 1 ? ', meno ' + numero(o.deficit, 0) : '') + (o.extra ? ', più ' + numero(o.extra, 0) + ' per la seduta' : '') + '.' + oggiSpiegaTetto(o, oggi));
  return sezione('perc-taratura', 'Taratura', deficit ? 'Deficit ' + percQuota(deficit) : 'Mantenimento',
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Quanto mangiare' }), palSpiega(info('percDeficit'), spiega, 'deficit'), el('span.cresce'), deficit > 0 && el('span.etichetta', {}, etichetta)),
      !basso && segmenti('perc-modo', 'Quanto mangiare', [['deficit', 'Deficit'], ['mantenimento', 'Mantenimento']], deficit ? 'deficit' : 'mantenimento', scegli),
      deficit > 0 && cursore),
    o && o.avviso && el('ul.elenco', {}, el('li', { id: 'perc-peso' }, el('span.cresce', { testo: o.avviso }))),
    effetto,
    el('div.campo-testa', {}, el('span.etichetta', { testo: 'Profilo e fabbisogno' }), palSpiega(info('percFabbisogno'), () => f && 'Adesso ' + percKcal(f.kcal) + (f.origine === 'tarato' ? ', scelto da te o da una proposta.' : ', dalla formula.'), 'metabolismoBase', 'vitaQuotidiana')),
    el('ul.elenco', {},
      voce('perc-apri-profilo', 'profilo', 'Profilo', percNeutro() ? 'da impostare' : [percValore('sesso', p.sesso), percValore('eta', p.eta), percValore('altezza', p.altezza)].join(', '), () => percFoglioProfilo(percNeutro())),
      voce('perc-apri-fabbisogno', 'energia', 'Fabbisogno', f ? percKcal(f.kcal) + (f.origine !== 'tarato' ? ', calcolato' : fabbisognoProposto(D) ? ', dalla proposta del ' + percData(fabbisognoProposto(D)) : ', a mano') : '-', () => percFoglioFabbisogno(oggi)),
      voce('perc-apri-reale', 'peso', 'Dalle pesate', percReale(fabbisognoReale(D, oggi)), () => percFoglioFabbisogno(oggi)),
      voce('perc-apri-extra', 'palestra', 'Giorno di allenamento', '+' + percKcal(extraScelto(D)), percFoglioExtra)),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Sedute a settimana' }), palSpiega(info('palSedute'), calendarioSedute(D.percorso.sedute, tappaCorrente(D, oggi).settimana || 1).avviso, 'sedutePerSettimana')),
      segmenti('perc-sedute', 'Sedute a settimana', [2, 3, 4].map(n => [n, String(n)]), D.percorso.sedute, n => percCambia({ sedute: n }, 'Sedute cambiate'))),
    el('ul.elenco', {},
      !basso && voce('perc-apri-traguardo', 'bersaglio', 'Peso da raggiungere', percValore('traguardo', D.percorso.traguardo), percFoglioTraguardo),
      voce('perc-apri-inizio', 'calendario', 'Data d\'inizio', percData(D.percorso.inizio, true), percFoglioInizio),
      voce('perc-apri-esclusi', 'escluso', 'Alimenti esclusi', percValore('esclusi', D.percorso.esclusi), percFoglioEsclusi)));
}

// ---------- 6. storico ----------
function percStorico() {
  const righe = (D.percorso.modifiche || []).map((m, i) => ({ m, i })).sort((a, b) => a.m.data < b.m.data ? 1 : a.m.data > b.m.data ? -1 : b.i - a.i).map(r => r.m)
    .filter((m, i, tutte) => !m.iniziale || tutte.findIndex(x => x.iniziale && x.data === m.data) === i);
  return sezione('perc-storico', 'Storico delle decisioni', righe.length ? conta(righe.length, 'cambio', 'cambi') : 'Vuoto',
    ...righe.length ? percElenco('perc-decisioni', righe, m => el('li', {}, el('span.tenue.perc-quando', { testo: percData(m.data) }),
      el('span.cresce', { testo: m.iniziale ? 'Dati iniziali' : (PERC_NOMI[m.cosa] || m.cosa) + ': da ' + percValore(m.cosa, m.da) + ' a ' + percValore(m.cosa, m.a) + (m.proposta ? ', da una proposta' : '') })))
      : [el('span.etichetta.perc-niente', { testo: 'Nessun cambio finora' })]);
}
