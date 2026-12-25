// IMPOSTAZIONI E GUIDA. Le Impostazioni si aprono solo dall'ingranaggio in barra (Regola R3); la Guida dalle Impostazioni e dalle "i" (R5).

const TEMI = [['auto', 'Automatico'], ['chiaro', 'Chiaro'], ['scuro', 'Scuro']];
const AVVII = [['tempo', 'A tempo'], ['tocco', 'A tocco'], ['no', 'Spenta']];   // le tre scelte della Regola R1
const nomeDi = (elenco, valore) => elenco.find(([v]) => v === valore)[1];

function vistaImpostazioni() {
  const vecchia = copiaVecchia(D);
  return [
    sezione('aspetto', 'Aspetto', 'Tema ' + nomeDi(TEMI, D.imp.tema).toLowerCase(),
      campo('Tema', info('tema'), segmenti('tema', 'Tema', TEMI, D.imp.tema, v => imposta('tema', v))),
      campo('Schermata di avvio', info('avvio'), segmenti('avvio', 'Schermata di avvio', AVVII, D.imp.avvio, v => imposta('avvio', v))),
      campo('Ambienti', info('ambienti'), ambientiScelte())),

    sezione('aiuto', 'Aiuto', D.imp.aiuti ? 'Icone accese' : 'Icone spente',
      el('div.riga', {}, el('span.etichetta', { testo: 'Icone di aiuto' }), info('aiuti'), el('span.cresce'),
        interruttore('aiuti', 'Icone di aiuto', D.imp.aiuti, v => imposta('aiuti', v))),
      // i limiti dell'app si raggiungono sempre da qui, anche con le "i" spente
      el('div.azioni', {}, el('a.btn', { href: '#guida', id: 'apri-guida' }, icona('leggi'), 'Apri la Guida'), el('a.btn', { href: '#guida/percLimiti', id: 'apri-limiti' }, icona('soglie'), 'Non sostituisce il medico'))),

    sezione('dati', 'Dati', riassuntoDati(D) + (vecchia ? ', copia da fare' : salvatoAlle ? ', salvato ' + ora(salvatoAlle) : ''),
      campo('Copia di sicurezza', info('copia'), el('div.azioni', {},
        pulsante('Esporta', 'esporta', { id: 'esporta', onclick: () => esporta() }),
        pulsante('Importa', 'importa', { id: 'importa', onclick: importa }))),
      ...datiDaParte().map(({ posto, grezzo }, i) => campo('Dati messi da parte' + ['', ', seconda copia', ', terza copia', ', quarta copia'][i], null, el('div.azioni', {},
        pulsante('Scarica i dati', 'esporta', { id: 'scarica-da-parte' + (i ? '-' + (i + 1) : ''), onclick: () => scaricaDaParte(grezzo) }),
        pulsante('Togli', 'cestino', { id: 'togli-da-parte' + (i ? '-' + (i + 1) : ''), onclick: () => {
          togliDaParte(posto);
          disegna();
          avviso('Copia da parte tolta', { azione: { testo: 'Annulla', fai: () => { rimettiDaParte(posto, grezzo); disegna(); } } });
        } })))),
      quantiEsempi(D) > 0 && campo('Dati di esempio', info('esempi'), el('div.azioni', {},
        pulsante('Togli i dati di esempio', 'archivio', { id: 'togli-esempi', onclick: togliDatiEsempio })))),

    sezionePacchetto(),
    (sincConChiave() || sincCollegato()) && sincSezione(),   // dove Dropbox non c'è, non se ne parla
    assSezione(),

    // versione e firma in fondo (R2, R7): lo stesso numero della schermata di avvio, perché arriva dalla stessa fonte (R11).
    // Se una versione nuova aspetta, qui resta il pulsante per passarci anche dopo che l'avviso è andato via (R9).
    el('footer.piede', {}, el('span', { testo: '{{NOME}}' }), el('span.mono', { id: 'versione', testo: 'versione {{VERSIONE}}' }), el('b', { testo: 'nautargo' }),
      aggiorna && pulsante('Aggiorna alla versione nuova', 'sincronizza', { id: 'aggiorna', onclick: aggiorna }))
  ];
}

// La Guida mostra per esteso le stesse voci delle "i" (40-aiuto.js). Con una chiave si apre su quella voce:
// lì la frase breve non si ripete, perché chi arriva da "Approfondisci" l'ha appena letta nel riquadro.
function vistaGuida(chiave) {
  const gruppi = GRUPPI_GUIDA.map(([nome]) => [nome, []]);
  for (const [nome, voce] of Object.entries(AIUTO)) gruppi[GRUPPI_GUIDA.findIndex(([, suoi]) => suoi.test(nome))][1].push(
    el('details.sezione.scheda', { id: 'guida-' + nome, open: nome === chiave },
      el('summary', {}, el('span.sezione-titolo.cresce', { testo: voce.titolo }), icona('freccia')),
      el('div.sezione-corpo', {}, nome !== chiave && el('p', { testo: voce.breve }),
        PARAGRAFI.filter(([parte]) => voce[parte]).map(([parte, titolo]) => el('p', {}, el('b', { testo: titolo + '. ' }), voce[parte])))));
  return gruppi.filter(([, voci]) => voci.length).flatMap(([nome, voci]) => [el('h2.guida-gruppo', { testo: nome }), ...voci]);
}

// ---------- indirizzo condiviso ----------
// L'archivio del browser vale per tutto l'indirizzo, non per la cartella: se l'app sta in una cartella, le altre pagine dello stesso indirizzo
// possono leggere chiave e collegamento. Le sezioni di assistente e sincronizzazione lo dicono prima di accettarli, una volta per dispositivo.
const CHIAVE_INDIRIZZO = '{{NOME}}-indirizzo';
let indirizzoCapito = false;   // vale anche dove l'archivio non scrive
const inCartella = ({ protocol, pathname } = location) => /^https?:$/.test(protocol) && pathname.replace(/[^/]*$/, '') !== '/';
function indirizzoDaDire() {
  try { indirizzoCapito = indirizzoCapito || localStorage.getItem(CHIAVE_INDIRIZZO) === '1'; } catch (e) { /* senza archivio lo si dice ogni volta */ }
  return inCartella() && !indirizzoCapito;
}
// avvisoIndirizzo('ass', 'la chiave') -> l'avviso con "Ho capito", che prende il posto dei comandi finché non lo si tocca
function avvisoIndirizzo(prefisso, cosa) {
  return campo('Attenzione: l\'app non ha un indirizzo tutto suo. Le altre pagine dello stesso indirizzo possono leggere ' + cosa + '.', info('indirizzo'), el('div.azioni', {},
    pulsante('Ho capito', 'fatto', { id: prefisso + '-indirizzo', onclick: () => {
      indirizzoCapito = true;
      try { localStorage.setItem(CHIAVE_INDIRIZZO, '1'); } catch (e) { /* vale finché l'app è aperta */ }
      disegna();
    } })));
}

// ---------- copia di sicurezza (Buona prassi B22, versione minima) ----------

function esporta(nomeFile = '{{NOME}}-copia-' + giorno() + '.json') {
  scarica(nomeFile, pacchetto(D));
  segnaCopia();
  if (percorso()[0] === 'impostazioni') disegna(); else segnaIngranaggio();   // il promemoria della copia se ne va subito
  avviso('Copia esportata: ' + nomeFile);
}

function scaricaDaParte(grezzo) { scarica('{{NOME}}-dati-da-parte-' + giorno() + '.txt', grezzo, 'text/plain'); }

// Importa: si sceglie il file, l'app dice che cosa cambierebbe, poi si sceglie fra Unisci e Sostituisci (errore E11).
// In tutti e due i casi prima si esporta una copia dei dati di adesso: è da lì che si torna indietro quando "Annulla" non c'è più.
function importa() {
  scegliFile(apriPacchetto, nuovi => {
    const novita = novitaUnione(D, nuovi);
    const perde = D.sedutaInCorso && JSON.stringify(D.sedutaInCorso) !== JSON.stringify(nuovi.sedutaInCorso || null);
    const f = finestra({ titolo: 'Importa', azioni: [
      el('button.btn', { type: 'button', id: 'sostituisci', testo: 'Sostituisci', onclick: () => { f.close(); applicaImportazione(nuovi, true); } }),
      novita !== '' && el('button.btn.principale', { type: 'button', id: 'unisci', testo: 'Unisci', onclick: () => { f.close(); applicaImportazione(nuovi, false); } })] },
    el('p', { testo: `Nel file: ${riassuntoDati(nuovi)}. Qui: ${riassuntoDati(D)}.` }),
    el('p', { testo: novita ? `Unisci: ${novita}. Il resto non cambia.` : 'Il file non porta nulla di nuovo: non c\'è niente da unire.' }),
    el('p', { testo: 'Sostituisci: resta solo il contenuto del file. Prima, in ogni caso, si esporta una copia dei dati di adesso.' }),
    sincCollegato() && el('p', { id: 'importa-dropbox', testo: 'Dropbox è collegato: dopo Sostituisci la sincronizzazione va in pausa, perché al giro dopo riporterebbe qui ciò che è su Dropbox.' }),
    perde && el('p', { testo: 'Hai una seduta in corso: con Sostituisci si perde. Per tenerla, terminala prima.' }));
  });
}

// scegliFile(apri, poi): fa scegliere un file, lo legge con "apri" e passa il risultato a "poi". Se il file non va bene dice perché.
function scegliFile(apri, poi) {
  if (document.getElementById('scelta-file')) document.getElementById('scelta-file').remove();
  const scelta = el('input', { type: 'file', id: 'scelta-file', hidden: true, accept: '.json,.txt,application/json', onchange: async () => {
    scelta.remove();
    let letto;
    try { letto = apri(await scelta.files[0].text()); }
    catch (errore) { avviso(errore.message, { durata: 6 }); return; }   // il messaggio dice che cosa non va nel file
    poi(letto);
  } });
  document.body.append(scelta);
  scelta.click();
}

// "ancheAnnullando" serve al pacchetto personale: ciò che "Annulla" deve rimettere a posto oltre ai dati
function applicaImportazione(nuovi, sostituisci, ancheAnnullando = () => {}) {
  const prima = D;
  esporta('{{NOME}}-prima-di-importare-' + giorno() + '.json');   // la copia di sicurezza, sempre (B22)
  // con Dropbox collegato il giro dopo disferebbe la sostituzione: ci si ferma prima di salvare, e Annulla fa ripartire
  const ferma = sostituisci && sincCollegato(), girava = ferma && sincVoce().approvato;
  if (ferma) sincFerma();
  D = sostituisci ? nuovi : unisciDati(D, nuovi);
  const rifai = () => { const riuscito = salva(); applicaPreferenze(); disegna(); return riuscito; };
  const esito = rifai() ? (sostituisci ? 'Dati sostituiti' : 'Dati uniti') : (sostituisci ? 'Sostituiti, non salvati' : 'Uniti, non salvati');   // non dice "fatto" se il salvataggio non è riuscito
  offriAnnulla(esito, prima, 'Non più annullabile: c\'è la copia', () => { if (girava) { sincApprova(); sincDopoSalvataggio(); sincRidisegna(); } return ancheAnnullando(); });
}

// "Annulla" rimette i dati di prima, ma solo finché non sono cambiati ancora (qui o in un'altra scheda):
// dopo, tornare alla fotografia cancellerebbe quelle modifiche.
function offriAnnulla(esito, prima, troppoTardi, ancheAnnullando = () => {}) {
  const segno = modifiche;
  avviso(esito, { azione: { testo: 'Annulla', fai: () => {
    if (modifiche !== segno) { avviso(troppoTardi, { durata: 6 }); return; }
    D = prima;
    salva();
    applicaPreferenze();
    disegna();
    ancheAnnullando();
  } } });
}

function togliDatiEsempio() {
  const prima = D;
  D = togliEsempi(D);
  const riuscito = salva();
  disegna();
  offriAnnulla(riuscito ? 'Esempi tolti' : 'Esempi tolti, non salvati', prima, 'Non più annullabile');
}

// ---------- pacchetto personale (docs/contratti.md, sezione F) ----------

// Il magazzino risponde dopo un attimo: la sezione si disegna con l'ultima risposta nota e si rifà da sola se è cambiata.
let magazzinoNoto = null;   // { disponibile, stato }
async function aggiornaPacchetto() {
  const adesso = { disponibile: await magazzinoDisponibile(), stato: await magazzinoStato() };
  if (JSON.stringify(adesso) === JSON.stringify(magazzinoNoto)) return;
  magazzinoNoto = adesso;
  const sezione = document.getElementById('pacchetto');
  if (!sezione) return;
  const fuoco = sezione.contains(document.activeElement) && document.activeElement.id;
  if (infoAperta && sezione.contains(infoAperta.pulsante)) chiudiInfo();
  sezione.replaceWith(disegnaPacchetto());
  if (fuoco && document.getElementById(fuoco)) document.getElementById(fuoco).focus();
}
function sezionePacchetto() { aggiornaPacchetto(); return disegnaPacchetto(); }

function disegnaPacchetto() {
  const { disponibile = true, stato = null } = magazzinoNoto || {};
  const riassunto = !magazzinoNoto ? '' : !disponibile ? 'Non disponibile' : stato ? conta(stato.schede, 'scheda', 'schede') + ', ' + conta(stato.foto, 'foto', 'foto') : 'Nessuno';
  return sezione('pacchetto', 'Pacchetto', riassunto,
    campo('Pacchetto personale', info('pacchetto'), el('div.azioni', {},
      pulsante('Importa il pacchetto', 'importa', { id: 'importa-pacchetto', onclick: importaPacchetto }),
      stato && pulsante('Togli il pacchetto', 'cestino', { id: 'togli-pacchetto', onclick: togliPacchetto }))));
}

function importaPacchetto() { scegliFile(apriPacchettoPersonale, anteprimaPacchetto); }

// Che cosa contiene il pacchetto e che cosa cambierebbe, prima di importarlo. La usa anche "Prendi il pacchetto da Dropbox".
async function anteprimaPacchetto(pacco) {
  const disponibile = await magazzinoDisponibile(), vecchio = await magazzinoTutto(), novita = novitaUnione(D, pacco.dati);
  const conSchede = Object.keys(pacco.schede).length + Object.keys(pacco.immagini).length > 0;
  const dopo = unisciDati(D, pacco.dati), cambiaSettimana = improntaSettimana(dopo.settimana) !== improntaSettimana(D.settimana), bassi = !cambiaSettimana ? '' : pianiBassi(dopo, dopo.settimana, giorno(), pianoDelProfessionista(dopo));
  const nulla = !novita && !(conSchede && disponibile);
  const f = finestra({ titolo: pacco.nome, azioni: !nulla && [el('button.btn.principale', { type: 'button', id: 'conferma-pacchetto', testo: 'Importa',
    onclick: () => { f.close(); applicaPacchetto(pacco, conSchede && disponibile, vecchio); } })] },
  el('p', { testo: `Nel file: ${contenutoPacchetto(pacco)}.` }),
  el('p', { testo: novita ? `Nei tuoi dati entrano: ${novita}. Il resto non cambia.` : 'I tuoi dati non cambiano.' }),
  cambiaSettimana && el('p', { id: 'pacchetto-settimana', testo: 'La settimana in uso diventa quella del pacchetto. Quella di adesso resta fra le settimane salvate, in Cibo.' }),
  bassi && el('p', { id: 'pacchetto-bassi', testo: 'Nella settimana: ' + bassi }),
  conSchede && !disponibile && el('p', { testo: 'Questo browser non concede lo spazio per schede e foto: restano fuori.' }),
  conSchede && disponibile && vecchio && el('p', { testo: 'Schede e foto prendono il posto di quelle del pacchetto di prima.' }),
  !nulla && el('p', { testo: 'Prima si esporta una copia dei dati di adesso.' }));
}

// Prima i dati, con le stesse garanzie di "Unisci" (copia esportata, Annulla); poi schede e foto. "Annulla" rimette anche quelle di prima.
async function applicaPacchetto(pacco, conSchede, vecchio) {
  let messo = Promise.resolve(true);
  applicaImportazione(pacco.dati, false, async () => {
    if (!conSchede || !await messo) return;   // se non è entrato nulla, nel magazzino c'è ancora il pacchetto di prima
    if (!await (vecchio ? magazzinoMetti(vecchio) : magazzinoSvuota())) avviso('Schede e foto non annullate', { durata: 6 });
    aggiornaPacchetto();
  });
  if (!conSchede) return;
  messo = magazzinoMetti(pacco);
  if (!await messo) avviso('Schede e foto non salvate', { durata: 6 });
  aggiornaPacchetto();
}

// Togliere non chiede conferma: "Annulla" rimette schede e foto. I dati dell'app non cambiano.
async function togliPacchetto() {
  const vecchio = await magazzinoTutto();
  if (!vecchio || !await magazzinoSvuota()) { avviso('Pacchetto non tolto: riprova', { durata: 6 }); return; }
  aggiornaPacchetto();
  avviso('Pacchetto tolto', { azione: { testo: 'Annulla', fai: async () => {
    if (!await magazzinoMetti(vecchio)) avviso('Pacchetto non rimesso', { durata: 6 });
    aggiornaPacchetto();
  } } });
}
