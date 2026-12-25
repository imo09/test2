// DROPBOX: il motore della sincronizzazione (docs/sincronizzazione.md). Non tocca la pagina: la sezione e i momenti stanno in 72-sincronizza.js.
// Un solo file, dati.json, nella cartella dell'app sul Dropbox di chi la usa. È una copia di sicurezza normale: si legge anche fuori dall'app
// e si può importare. Ogni giro scarica, unisce record per record (unisciDati) e carica solo se il file era ancora quello scaricato.
// I gettoni stanno in una voce propria di localStorage, mai dentro i dati (contratto, punto 52), e non compaiono mai negli errori.

let sincChiave = '{{DROPBOX}}';                    // la chiave pubblica dell'app su Dropbox: si scrive in versione.json
const SINC_VOCE = '{{NOME}}-dropbox';
const SINC_FILE = '/dati.json';
const SINC_API = 'https://api.dropboxapi.com', SINC_CONTENUTI = 'https://content.dropboxapi.com', SINC_CONSENSO = 'https://www.dropbox.com/oauth2/authorize?';
const SINC_TENTATIVI = 5;                          // quante volte si riparte se intanto scrive un altro dispositivo

// Ogni guasto ha un tipo, e ogni tipo le sue parole da mostrare a schermo.
const SINC_PAROLE = {
  rete: 'In attesa di rete',
  occupato: 'In attesa: si riprova fra poco',
  chiesto: 'Consenso non dato: Dropbox non è collegato',
  ritorno: 'Collegamento non riuscito: riprova',
  scaduto: 'Collegamento scaduto o revocato: collega di nuovo',
  spazio: 'Spazio finito su Dropbox: le modifiche restano qui',
  nuova: 'Su Dropbox ci sono dati di una versione più nuova: aggiorna l\'app',
  permessi: 'All\'app mancano dei permessi su Dropbox',
  archivio: 'Il browser non conserva il collegamento',
  scollegato: 'Dropbox non è collegato',
  server: 'Dropbox non risponde come dovrebbe: si riprova più tardi'
};
function sincErrore(tipo, attesa) { return Object.assign(new Error(SINC_PAROLE[tipo]), { tipo, attesa }); }

// ---------- la voce con il collegamento ----------
// { attesa: { verifica, stato } }                                    si aspetta il ritorno dal consenso
// { rinnovo, accesso, scade, approvato, sospeso, rev, impronta, ultima }   collegato
// { scaduto: true }                                                  il collegamento non vale più
// approvato: la prima unione su questo dispositivo è stata vista e accettata; torna falso con "Annulla" e con "Sostituisci", e allora si aspetta un sì (sospeso).
// rev e impronta: il file e i dati dell'ultimo giro. Se sono ancora quelli tutti e due, non c'è nulla da fare.
function sincVoce() { try { return JSON.parse(localStorage.getItem(SINC_VOCE)) || {}; } catch (e) { return {}; } }
function sincMetti(voce) { try { localStorage.setItem(SINC_VOCE, JSON.stringify(voce)); return true; } catch (e) { return false; } }
// aggiunge qualcosa al collegamento, solo se intanto non è stato sciolto o rifatto
function sincSegna(rinnovo, altro) { const v = sincVoce(); return !!rinnovo && v.rinnovo === rinnovo && sincMetti({ ...v, ...altro }); }
function sincDimentica() { try { localStorage.removeItem(SINC_VOCE); } catch (e) { /* non c'era */ } }
const sincCollegato = () => !!sincVoce().rinnovo;
const sincConChiave = () => /^[a-z0-9]+$/i.test(sincChiave);

// ---------- consenso: OAuth 2 con PKCE, senza segreti ----------
const sincBase64 = byte => btoa(String.fromCharCode(...new Uint8Array(byte))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sincCaso = n => sincBase64(crypto.getRandomValues(new Uint8Array(n)));
const sincSha = testo => crypto.subtle.digest('SHA-256', new TextEncoder().encode(testo));

// sincChiediConsenso(ritorno) -> l'indirizzo di Dropbox a cui andare. "ritorno" è quello dell'app, uguale a quello registrato su Dropbox.
async function sincChiediConsenso(ritorno) {
  const verifica = sincCaso(48), stato = sincCaso(18), sfida = sincBase64(await sincSha(verifica));
  if (!sincMetti({ attesa: { verifica, stato, ritorno } })) throw sincErrore('archivio');
  return SINC_CONSENSO + new URLSearchParams({ client_id: sincChiave, response_type: 'code', code_challenge: sfida, code_challenge_method: 'S256', token_access_type: 'offline', redirect_uri: ritorno, state: stato });
}

// sincChiudiConsenso({ code, state, error }): al ritorno, con ciò che Dropbox ha messo nell'indirizzo. Un collegamento già attivo non si tocca
// se il ritorno non è quello che si aspettava.
async function sincChiudiConsenso({ code, state, error }) {
  const { attesa } = sincVoce();
  if (!attesa || attesa.stato !== state) throw sincErrore('ritorno');
  sincDimentica();
  if (error) throw sincErrore(error === 'access_denied' ? 'chiesto' : 'ritorno');
  const g = await sincChiediGettone({ grant_type: 'authorization_code', code, code_verifier: attesa.verifica, redirect_uri: attesa.ritorno })
    .catch(e => { throw sincErrore(e.tipo === 'rete' ? 'ritorno' : e.tipo); });
  if (!g.refresh_token) throw sincErrore('ritorno');
  if (!sincMetti({ rinnovo: g.refresh_token, accesso: g.access_token, scade: sincScadenza(g), approvato: false })) throw sincErrore('archivio');
}
const sincScadenza = g => Date.now() + (Number(g.expires_in) || 14400) * 1000;

async function sincChiediGettone(campi) {
  let r;
  try { r = await fetch(SINC_API + '/oauth2/token', { method: 'POST', body: new URLSearchParams({ client_id: sincChiave, ...campi }) }); }
  catch (e) { throw sincErrore('rete'); }
  const g = await r.json().catch(() => ({}));
  if (r.ok && g.access_token) return g;
  if (g.error === 'invalid_grant') throw sincErrore(campi.code ? 'ritorno' : 'scaduto');
  throw sincErrore('server');
}

// il gettone di accesso, rinnovato se è scaduto (o se Dropbox lo ha appena rifiutato)
async function sincGettone(rinnova) {
  const v = sincVoce();
  if (!v.rinnovo) throw sincErrore('scollegato');
  if (!rinnova && v.accesso && v.scade > Date.now() + 60000) return v.accesso;
  try {
    const g = await sincChiediGettone({ grant_type: 'refresh_token', refresh_token: v.rinnovo });
    if (!sincSegna(v.rinnovo, { accesso: g.access_token, scade: sincScadenza(g) }) && !sincCollegato()) throw sincErrore('scollegato');
    return g.access_token;
  } catch (e) {
    if (e.tipo === 'scaduto') sincScaduto(v.rinnovo);
    throw e;
  }
}

// il collegamento non vale più: i gettoni si tolgono, resta scritto il perché
function sincScaduto(rinnovo) { if (sincVoce().rinnovo === rinnovo) sincMetti({ scaduto: true }); }

// sincScollega(): prima toglie i gettoni da qui, poi chiede a Dropbox di annullarli. Senza rete la seconda parte non riesce -> false.
async function sincScollega() {
  const v = sincVoce();
  sincDimentica();
  if (!v.rinnovo) return true;
  try {
    const { access_token } = await sincChiediGettone({ grant_type: 'refresh_token', refresh_token: v.rinnovo });
    return (await fetch(SINC_API + '/2/auth/token/revoke', { method: 'POST', headers: { Authorization: 'Bearer ' + access_token } })).ok;
  } catch (e) { return e.tipo === 'scaduto'; }   // era già stato annullato
}

// ---------- chiamate ----------
// sincChiama(indirizzo, opzioni) -> la risposta buona. Gli altri casi sono errori con il loro tipo.
async function sincChiama(indirizzo, { headers, body }) {
  const { rinnovo } = sincVoce();
  for (let rinnova = false; ; rinnova = true) {
    const gettone = await sincGettone(rinnova);
    let r;
    try { r = await fetch(indirizzo, { method: 'POST', headers: { ...headers, Authorization: 'Bearer ' + gettone }, body }); }
    catch (e) { throw sincErrore('rete'); }
    if (r.ok) return r;
    const perche = String((await r.json().catch(() => null) || {}).error_summary || '');
    if (/missing_scope/.test(perche)) throw sincErrore('permessi');
    if (r.status === 401 && !rinnova) continue;
    if (r.status === 401) { sincScaduto(rinnovo); throw sincErrore('scaduto'); }
    if (r.status === 429 || r.status === 503) throw sincErrore('occupato', Number(r.headers.get('Retry-After')) || 0);
    if (/insufficient_space/.test(perche)) throw sincErrore('spazio');
    if (/conflict/.test(perche)) throw sincErrore('conflitto');
    if (/not_found/.test(perche)) throw sincErrore('assente');
    throw sincErrore('server');
  }
}
const sincChiedi = async (cosa, dati) => (await sincChiama(SINC_API + '/2/files/' + cosa, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dati) })).json();
const sincSeManca = e => { if (e.tipo === 'assente') return null; throw e; };

// lo stato del file (con la sua revisione), oppure null se non c'è
const sincFile = () => sincChiedi('get_metadata', { path: SINC_FILE }).catch(sincSeManca);
// il contenuto di un file (un Blob), oppure null se non c'è. Un download interrotto a metà è un guasto di rete, non un file rotto
async function sincScarica(file) {
  const r = await sincChiama(SINC_CONTENUTI + '/2/files/download', { headers: { 'Dropbox-API-Arg': JSON.stringify({ path: file }) } }).catch(sincSeManca);
  try { return r && await r.blob(); } catch (e) { throw sincErrore('rete'); }
}
// sincCarica(contenuto, rev): scrive solo se il file è ancora alla revisione "rev", o se non c'è (rev null). Altrimenti errore "conflitto".
async function sincCarica(contenuto, rev, file = SINC_FILE, altroNome = false) {
  const come = { path: file, mode: rev ? { '.tag': 'update', update: rev } : { '.tag': 'add' }, autorename: altroNome, mute: true, strict_conflict: !altroNome };
  return (await sincChiama(SINC_CONTENUTI + '/2/files/upload', { headers: { 'Content-Type': 'application/octet-stream', 'Dropbox-API-Arg': JSON.stringify(come) }, body: contenuto })).json();
}

// ---------- che cosa viaggia, e che cosa cambia ----------

// I dati senza ciò che appartiene a un solo dispositivo: le preferenze e la seduta aperta (che entra nel diario con "Termina", e allora viaggia).
function sincViaggio(dati) { const { imp, sedutaInCorso, ...resto } = dati; return resto; }
// Lo stesso testo per gli stessi dati, in qualunque ordine siano scritti i campi
const sincTesto = dati => JSON.stringify(sincViaggio(dati), (k, v) => eOggetto(v) ? Object.fromEntries(Object.keys(v).sort().map(c => [c, v[c]])) : v);
const sincImpronta = async dati => sincBase64(await sincSha(sincTesto(dati)));

// sincApri(testo) -> i dati del file. Errore "nuova" se li ha scritti una versione più nuova dell'app, "illeggibile" se non si capiscono.
function sincApri(testo) {
  let p = null;
  try { p = JSON.parse(testo); } catch (e) { /* lo dice apriPacchetto */ }
  if (eOggetto(p) && eOggetto(p.dati) && p.dati.schema > SCHEMA) throw sincErrore('nuova');
  try { return apriPacchetto(testo); } catch (e) { throw sincErrore('illeggibile'); }
}

// sincConfronta(miei, loro) -> { uniti, cambia, novita, daCaricare }
//   uniti       i miei dati con dentro le modifiche più recenti degli altri; cambia dice se sono diversi da prima, novita lo dice a parole
//   daCaricare  ciò che deve contenere il file, oppure null se ha già tutto. A parità di momento lì resta ciò che c'era:
//               così due dispositivi non si rimandano all'infinito la stessa cosa
function sincConfronta(miei, loro) {
  if (!loro) return { uniti: miei, cambia: false, novita: '', daCaricare: sincViaggio(miei) };
  const altri = sincViaggio(loro), uniti = unisciDati(miei, altri), nelFile = unisciDati(altri, sincViaggio(miei));
  return { uniti, cambia: sincTesto(uniti) !== sincTesto(miei), novita: novitaUnione(miei, altri), daCaricare: sincTesto(nelFile) === sincTesto(altri) ? null : nelFile };
}

// ---------- un giro ----------
// sincGiro({ leggi, applica }) -> { esito: 'fatto', daParte } oppure { esito: 'conferma', novita }
//   leggi()                  i dati di adesso
//   applica(uniti, novita)   li mette al posto di quelli di adesso; falso se in quel momento non si può
// Fra la lettura dei dati e il loro cambio non si aspetta nulla: una modifica fatta durante il giro non si perde.
// 'conferma': è la prima unione su questo dispositivo e porterebbe qualcosa. Non si è toccato nulla; dopo il sì, sincApprova() e un altro giro.
async function sincGiro({ leggi, applica }) {
  const { rinnovo } = sincVoce();
  let daParte = false;
  for (let volta = 0; volta < SINC_TENTATIVI; volta++) {
    const file = await sincFile(), voce = sincVoce();
    if (file && voce.approvato && file.rev === voce.rev && await sincImpronta(leggi()) === voce.impronta) { sincSegna(rinnovo, { ultima: Date.now() }); return { esito: 'fatto', daParte }; }
    let loro = null;
    if (file) {
      const corpo = await sincScarica(SINC_FILE);
      if (!corpo) continue;   // cancellato in questo momento
      try { loro = sincApri(await corpo.text()); }
      catch (e) {
        if (e.tipo !== 'illeggibile') throw e;
        // non si legge: il suo contenuto si mette da parte così com'è, prima di scrivere un file buono al suo posto
        if (!daParte) await sincCarica(corpo, null, '/dati-illeggibili-' + giorno() + '.json', true);
        daParte = true;
      }
    }
    if (sincVoce().rinnovo !== rinnovo) throw sincErrore('scollegato');   // sciolto o rifatto mentre si aspettava
    const c = sincConfronta(leggi(), loro);
    if (!sincVoce().approvato) {
      if (c.novita) return { esito: 'conferma', novita: c.novita };
      sincSegna(rinnovo, { approvato: true, sospeso: false });
    }
    if (c.cambia && !applica(c.uniti, c.novita)) throw sincErrore('occupato');
    let rev = file && file.rev;
    if (c.daCaricare) {
      try { ({ rev } = await sincCarica(pacchetto(c.daCaricare), rev)); }
      catch (e) { if (e.tipo === 'conflitto' || e.tipo === 'assente') continue; throw e; }   // intanto ha scritto un altro dispositivo: si riparte da ciò che ha scritto
    }
    sincSegna(rinnovo, { rev, impronta: await sincImpronta(c.uniti), ultima: Date.now() });
    return { esito: 'fatto', daParte };
  }
  throw sincErrore('occupato');
}
const sincApprova = () => sincSegna(sincVoce().rinnovo, { approvato: true, sospeso: false });
const sincSospendi = () => sincSegna(sincVoce().rinnovo, { approvato: false, sospeso: true });

// ---------- pacchetto personale ----------
// sincCercaPacchetto() -> il testo del file di pacchetto più recente nella cartella dell'app (un .json con "pacchetto" nel nome), oppure null
async function sincCercaPacchetto() {
  const file = [];
  let pagina = await sincChiedi('list_folder', { path: '', limit: 2000 });
  for (;;) {
    file.push(...pagina.entries.filter(f => f['.tag'] === 'file' && /pacchetto.*\.json$/i.test(f.name)));
    if (!pagina.has_more) break;
    pagina = await sincChiedi('list_folder/continue', { cursor: pagina.cursor });
  }
  file.sort((a, b) => a.server_modified < b.server_modified ? 1 : -1);
  const scelto = file.length ? await sincScarica(file[0].id) : null;
  return scelto && scelto.text();
}
