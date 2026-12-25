// SINCRONIZZAZIONE: la sezione delle Impostazioni e i momenti in cui i dati si allineano con Dropbox. Il motore è in 38-dropbox.js.
// Quando: all'apertura, poco dopo un salvataggio, quando l'app torna in primo piano o torna la rete, e con "Sincronizza ora".
// Un guasto non interrompe mai chi usa l'app: si legge qui, nella sezione.

const SINC_RITARDO = 8000;     // dopo l'ultimo salvataggio: più modifiche di fila fanno un giro solo
let sincOrologio = 0;          // il giro in programma, 0 se non ce n'è
let sincInCorso = null;        // la promessa del giro in corso: ce n'è al massimo uno
let sincRifai = null;          // qualcosa è cambiato durante il giro: { chiesto }, e alla fine se ne fa un altro
let sincGuasto = null;         // il tipo dell'ultimo guasto (SINC_PAROLE), null se è andata bene
let sincNovita = '';           // che cosa ha portato l'ultima unione, a parole
let sincApplico = false;       // il salvataggio in corso è quello della sincronizzazione: non ne chiede un'altra

// ---------- quando ----------

function sincProgramma(tra = SINC_RITARDO) {
  clearTimeout(sincOrologio);
  sincOrologio = setTimeout(() => { sincOrologio = 0; sincronizza(); }, tra);
}
// la chiama salva() quando ha scritto (55-stato.js)
function sincDopoSalvataggio() { if (!sincApplico && sincVoce().approvato) sincProgramma(); }

// sincFerma(): in pausa, e il giro già in programma non parte. Si riprende con "Sincronizza ora".
function sincFerma() { clearTimeout(sincOrologio); sincOrologio = 0; sincSospendi(); }

// sincronizza(): un giro, se c'è qualcosa da fare. chiesto = lo ha voluto chi usa l'app, e allora la prima unione può chiedere conferma.
function sincronizza(chiesto = false) {
  const { rinnovo, approvato } = sincVoce();
  if (!D || !sincConChiave() || !rinnovo || !chiesto && !approvato) return Promise.resolve();
  if (sincInCorso) { sincRifai = { chiesto: chiesto || !!sincRifai && sincRifai.chiesto }; return sincInCorso; }
  if (!chiesto && document.querySelector('dialog[open]')) { sincProgramma(5000); return Promise.resolve(); }   // sotto un foglio aperto i dati non cambiano
  clearTimeout(sincOrologio);
  sincOrologio = 0;
  sincInCorso = sincUnGiro(chiesto).finally(() => {
    const ancora = sincRifai;
    sincInCorso = sincRifai = null;
    sincRidisegna();
    if (ancora) sincronizza(ancora.chiesto);
  });
  sincRidisegna();
  return sincInCorso;
}

async function sincUnGiro(chiesto) {
  try {
    if (navigator.onLine === false) throw sincErrore('rete');
    const { esito, novita, daParte } = await sincGiro({ leggi: () => D, applica: sincApplica });
    sincGuasto = null;
    if (esito === 'conferma') { if (chiesto) sincConferma(novita); return; }
    if (daParte) avviso('File illeggibile messo da parte', { durata: 6 });
    else if (chiesto && !document.querySelector('.avviso.con-azione')) avviso('Dati allineati con Dropbox');
  } catch (e) {
    if (!SINC_PAROLE[e.tipo]) console.error(e);
    sincGuasto = SINC_PAROLE[e.tipo] ? e.tipo : 'server';
    if (sincGuasto === 'occupato') sincProgramma(Math.max(5, e.attesa || 0) * 1000);
  }
}

// Mette i dati uniti al posto di quelli di adesso. "Annulla" li rimette com'erano e ferma la sincronizzazione finché non la si chiede:
// altrimenti il giro dopo riporterebbe le stesse novità.
function sincApplica(uniti, novita) {
  if (document.querySelector('dialog[open]')) return false;
  const prima = D;
  D = uniti;
  sincApplico = true;
  const riuscito = salva();
  sincApplico = false;
  disegna();
  if (novita) {
    sincNovita = novita;
    offriAnnulla(riuscito ? 'Novità da Dropbox' : 'Novità non salvate', prima, 'Non più annullabile', () => { sincSospendi(); sincNovita = ''; sincRidisegna(); });
  }
  return true;
}

// La prima unione su questo dispositivo: si vede che cosa entra, e prima si esporta una copia (le stesse garanzie di "Importa")
function sincConferma(novita) {
  const f = finestra({ titolo: 'Unire i dati di Dropbox?', riprendi: false, azioni: [el('button.btn.principale', { type: 'button', id: 'sinc-unisci', testo: 'Unisci', onclick: () => {
    f.close();
    esporta('{{NOME}}-prima-di-sincronizzare-' + giorno() + '.json');
    sincApprova();
    sincronizza(true);
  } })] },
  el('p', { testo: `Su Dropbox ci sono già dei dati. Qui entrano: ${novita}. Il resto non cambia.` }),
  el('p', { testo: 'Prima si esporta una copia dei dati di adesso. Poi i dispositivi collegati si allineano da soli.' }));
}

// ---------- collegare e scollegare ----------

// Dropbox rimanda all'indirizzo dell'app: ci vuole un indirizzo vero e protetto, non un file aperto dal dispositivo
const sincPubblicata = () => (location.protocol === 'https:' || location.protocol === 'http:' && location.hostname === 'localhost') && !!(window.crypto && crypto.subtle);
const sincRitorno = () => location.origin + location.pathname.replace(/index\.html$/, '');

function sincVai(indirizzo) { location.assign(indirizzo); }   // le prove la sostituiscono: la pagina di Dropbox non si apre davvero
async function sincCollega() {
  try { sincVai(await sincChiediConsenso(sincRitorno())); }
  catch (e) { sincGuasto = SINC_PAROLE[e.tipo] ? e.tipo : 'ritorno'; sincRidisegna(); }
}

function sincChiediScollega() {
  const f = finestra({ titolo: 'Scollegare Dropbox?', riprendi: false, azioni: [el('button.btn.principale', { type: 'button', id: 'sinc-scollega-si', testo: 'Scollega', onclick: async () => {
    f.close();
    clearTimeout(sincOrologio);
    sincOrologio = 0;
    sincGuasto = null;
    sincNovita = '';
    const fatto = sincScollega();   // i gettoni spariscono da qui subito; Dropbox risponde dopo
    sincRidisegna();
    avviso(await fatto ? 'Dropbox scollegato' : 'Scollegato solo da qui', { durata: 6 });
  } })] },
  el('p', { testo: 'I dati restano su questo dispositivo e su Dropbox. Da qui in poi le modifiche non passano più dall\'uno all\'altro.' }));
}

async function sincPrendiPacchetto() {
  avviso('Cerco il pacchetto su Dropbox');
  let testo;
  try { testo = await sincCercaPacchetto(); }
  catch (e) { sincGuasto = SINC_PAROLE[e.tipo] ? e.tipo : 'server'; sincRidisegna(); avviso('Pacchetto non scaricato', { durata: 6 }); return; }
  if (testo === null) { avviso('Nessun pacchetto su Dropbox', { durata: 6 }); return; }
  let pacco;
  try { pacco = apriPacchettoPersonale(testo); } catch (e) { avviso(e.message, { durata: 6 }); return; }   // il messaggio dice che cosa non va
  anteprimaPacchetto(pacco);
}

// ---------- sezione ----------

function sincQuando(ultima) { return (giorno(ultima) === giorno() ? 'oggi' : giorno(ultima).split('-').reverse().slice(0, 2).join('/')) + ' alle ' + ora(ultima); }

// sincDetto() -> [riassunto per la testata, frase per la sezione]
function sincDetto() {
  const v = sincVoce();
  if (!sincConChiave()) return ['Non attiva', 'Non ancora attiva in questa versione'];
  if (!v.rinnovo) {
    if (!sincPubblicata()) return ['Non disponibile', 'Serve l\'app aperta dal suo indirizzo https'];
    return v.scaduto ? ['Da ricollegare', SINC_PAROLE.scaduto] : ['Non collegata', sincGuasto ? SINC_PAROLE[sincGuasto] : 'Dropbox non è collegato'];
  }
  if (sincInCorso) return ['In corso', 'Sincronizzazione in corso'];
  if (sincGuasto) return [{ rete: 'Attesa di rete', occupato: 'In attesa' }[sincGuasto] || 'Da vedere', SINC_PAROLE[sincGuasto]];
  if (v.sospeso) return ['In pausa', 'In pausa: riparte con Sincronizza ora'];
  if (!v.approvato) return ['Da confermare', 'Prima unione da confermare'];
  return v.ultima ? [sincQuando(v.ultima), 'Ultima sincronizzazione: ' + sincQuando(v.ultima)] : ['In attesa', 'In attesa del primo giro'];
}

// sincSezione() -> la sezione per le Impostazioni (contratto, punto 58)
function sincSezione() {
  const [riassunto, frase] = sincDetto(), collegato = sincCollegato(), attiva = sincConChiave();
  const nuvola = typeof ICONE === 'object' && ICONE.nuvola ? icona('nuvola') : null;
  const spiega = () => {
    const { ultima } = sincVoce();
    return [frase + '.', ultima && !frase.startsWith('Ultima') && 'Ultima sincronizzazione: ' + sincQuando(ultima) + '.', sincNovita && 'Novità arrivate: ' + sincNovita + '.'].filter(Boolean).join(' ');
  };
  return sezione('sincronizza', 'Dropbox', riassunto,
    attiva && !collegato && sincPubblicata() && indirizzoDaDire() ? avvisoIndirizzo('sinc', 'i dati e il collegamento a Dropbox') : campo(frase, info('sincDropbox', spiega), attiva && (collegato || sincPubblicata()) && el('div.azioni', {}, collegato
      ? [el('button.btn', { type: 'button', id: 'sinc-ora', onclick: () => sincronizza(true) }, nuvola, 'Sincronizza ora'),
        pulsante('Scollega', 'errore', { id: 'sinc-scollega', onclick: sincChiediScollega })]
      : el('button.btn', { type: 'button', id: 'sinc-collega', onclick: sincCollega }, nuvola, 'Collega Dropbox'))),
    attiva && collegato && campo('Pacchetto personale', info('sincPacchetto'), el('div.azioni', {},
      pulsante('Prendi il pacchetto da Dropbox', 'pacchetto', { id: 'sinc-pacchetto', onclick: sincPrendiPacchetto }))));
}

// Lo stato cambia da solo: se la sezione è a schermo si rifà, senza perdere il fuoco e senza chiudere una "i" aperta
function sincRidisegna() {
  const vecchia = document.getElementById('sincronizza');
  if (!vecchia || infoAperta && vecchia.contains(infoAperta.pulsante)) return;
  const fuoco = vecchia.contains(document.activeElement) && document.activeElement.id;
  vecchia.replaceWith(sincSezione());
  if (fuoco && document.getElementById(fuoco)) document.getElementById(fuoco).focus();
}

// ---------- partenza ----------

async function sincAvvia() {
  const q = new URLSearchParams(location.search), state = q.get('state');
  if (sincConChiave() && state && (q.has('code') || q.has('error'))) {   // si torna dal consenso: il codice non resta nell'indirizzo
    history.replaceState(history.state, '', location.pathname + location.hash);
    try { await sincChiudiConsenso({ code: q.get('code'), state, error: q.get('error') }); }
    catch (e) { sincGuasto = SINC_PAROLE[e.tipo] ? e.tipo : 'ritorno'; avviso('Dropbox non collegato', { durata: 6 }); }
    sezioniAperte.add('sincronizza');
    if (location.hash === '#impostazioni') disegna(); else vaiA('impostazioni');
    if (sincCollegato()) await sincronizza(true);
    return;
  }
  await sincronizza();
}
addEventListener('DOMContentLoaded', sincAvvia);   // dopo l'avvio dell'app, che ha già letto i dati
addEventListener('online', () => sincronizza());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' || sincOrologio) sincronizza();   // lasciando l'app, ciò che era in programma parte subito
});
addEventListener('storage', e => { if (e.key === SINC_VOCE) sincRidisegna(); });
