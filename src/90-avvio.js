// AVVIO: percorsi fra le schermate, disegno, partenza dell'app.

// ---------- percorsi ----------
// L'indirizzo dopo il # dice quale schermata mostrare: niente = Oggi, #cibo, #palestra, #percorso, #impostazioni, #guida.
// Dopo una barra può esserci una chiave, che arriva alla schermata: #guida/tema, #palestra/squat-manubrio.
// Così il tasto Indietro del telefono torna alla schermata precedente senza uscire dall'app (errore E2).
// barra e icona: la voce nella barra bassa, che compare solo in queste schermate. titolo: un testo, oppure una funzione della chiave;
// una schermata che lo sa solo mentre si disegna può scriverlo da sé in #titolo. senzaBarra: quando la barra bassa lascia il posto alla schermata.
// azione: un pulsante in barra al posto dell'ingranaggio, sempre a portata (la seduta in corso ci mette "Termina").
// daCapo: che cosa rimettere com'era quando si tocca la voce della schermata già aperta (Oggi torna al giorno di oggi).
const VISTE = {
  '': { titolo: '{{NOME}}', barra: 'Oggi', icona: 'oggi', daCapo: () => { oggiScelto = null; }, vista: chiave => vistaOggi(chiave) },
  cibo: { titolo: 'Cibo', barra: 'Cibo', icona: 'cibo', vista: chiave => vistaCibo(chiave) },
  palestra: { titolo: chiave => ESERCIZI[chiave] ? ESERCIZI[chiave].nome : 'Palestra', senzaBarra: chiave => typeof palSenzaBarra === 'function' && palSenzaBarra(chiave), azione: chiave => typeof palAzioneBarra === 'function' && palAzioneBarra(chiave), barra: 'Palestra', icona: 'palestra', vista: chiave => vistaPalestra(chiave) },
  percorso: { titolo: 'Percorso', barra: 'Percorso', icona: 'percorso', vista: chiave => vistaPercorso(chiave) },
  impostazioni: { titolo: 'Impostazioni', vista: () => vistaImpostazioni() },
  guida: { titolo: 'Guida', vista: chiave => vistaGuida(chiave) }
};
let senzaIndirizzo = null;   // la schermata chiesta, dove l'indirizzo non si può cambiare (certi visualizzatori di file); altrimenti null
const percorso = () => { const [nome, chiave] = (senzaIndirizzo ?? location.hash.slice(1)).split('/'); return Object.hasOwn(VISTE, nome) ? [nome, chiave] : ['', undefined]; };

// vaiA('cibo'), vaiA('palestra/plank'), vaiA(''): porta sempre a quella schermata, qualunque sia l'indirizzo di adesso.
// Il solo collegamento non basta: se l'indirizzo è già quello il browser non fa nulla, anche quando a schermo c'è altro
// (un giorno passato in Oggi), e in certi visualizzatori l'indirizzo non cambia affatto.
let mostrata = null;   // la schermata disegnata, scritta come dopo il #
function vaiA(dove) {
  const [nome] = dove.split('/'), prima = location.hash.slice(1);
  if (VISTE[nome] && VISTE[nome].daCapo) VISTE[nome].daCapo();
  const era = senzaIndirizzo;
  senzaIndirizzo = null;
  if (prima !== dove) try { location.hash = '#' + dove; } catch (e) { /* si va avanti senza indirizzo */ }
  if (location.hash.slice(1) !== dove) senzaIndirizzo = dove;
  if (senzaIndirizzo !== null || era !== null || prima === dove) { rotta(); return; }   // nessun hashchange in arrivo: si disegna subito
  setTimeout(() => { if (location.hash.slice(1) === dove && mostrata !== dove) { segnaPasso(); rotta(); } }, 250);   // hashchange non arrivato
}
// Tutti i collegamenti interni passano da qui, non solo la barra
document.addEventListener('click', evento => {
  const legame = evento.target.closest && evento.target.closest('a[href^="#"]');
  if (!legame || evento.defaultPrevented || evento.button || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  evento.preventDefault();
  vaiA(legame.getAttribute('href').slice(1));
});

// La barra bassa: una voce per ogni schermata principale. Toccare la voce già aperta riporta dalla sotto-pagina alla sua schermata.
function disegnaBarraBassa(nome, chiave) {
  const barra = document.getElementById('barra-bassa');
  if (!barra.children.length) barra.append(...Object.entries(VISTE).filter(([, v]) => v.barra).map(([n, v]) => el('a', { href: '#' + n, id: 'vai-' + (n || 'oggi') }, icona(v.icona), el('span', { testo: v.barra }))));
  const { barra: voceBarra, senzaBarra } = VISTE[nome];
  barra.hidden = !voceBarra || !!senzaBarra && senzaBarra(chiave);
  for (const voce of barra.children) if (voce.getAttribute('href') === '#' + nome) voce.setAttribute('aria-current', 'page'); else voce.removeAttribute('aria-current');
}

// disegna(): ricostruisce la schermata dai dati. Si chiama dopo ogni modifica.
// Ciò che si stava scrivendo nei campi non si perde: resta anche passando da un'altra schermata, finché il modulo non lo usa.
// Il fuoco torna sul controllo che lo aveva.
const bozze = {};   // testo dei campi, per id
const CAMPI_BOZZA = 'input[id]:not([type="file"]), textarea[id]';
// Si tiene solo ciò che è stato scritto davvero: un campo lasciato com'era segue i dati.
function raccogliBozze() { for (const c of document.querySelectorAll('#vista ' + CAMPI_BOZZA.replace(', ', ', #vista '))) if (c.value !== c.defaultValue) bozze[c.id] = c.value; else delete bozze[c.id]; }

// Se la pagina si ricarica (versione nuova, gesto del telefono, memoria che manca) i testi scritti si ritrovano: quelli della schermata
// tornano al loro posto; quelli di un foglio quando lo si riapre, se intanto i suoi campi non sono cambiati. Un avviso dice quale.
let bozzaFoglio = null;   // { titolo, partenza: { id: com'era }, scritti: { id: testo } }
try {
  const tenute = JSON.parse(sessionStorage.getItem('{{NOME}}-bozze'));
  sessionStorage.removeItem('{{NOME}}-bozze');
  if (tenute) { Object.assign(bozze, tenute.campi); bozzaFoglio = tenute.foglio; }
} catch (e) { /* senza memoria di sessione si riparte dai dati salvati */ }
addEventListener('pagehide', () => {
  raccogliBozze();
  const f = fogliAperti.at(-1);
  if (f) {
    const campi = [...f.querySelectorAll(CAMPI_BOZZA)].filter(c => c.id in f.partenza), scritti = campi.filter(c => c.value !== f.partenza[c.id]);
    bozzaFoglio = scritti.length ? { titolo: f.titolo, partenza: f.partenza, scritti: Object.fromEntries(scritti.map(c => [c.id, c.value])) } : null;
  }
  try { if (Object.keys(bozze).length || bozzaFoglio) sessionStorage.setItem('{{NOME}}-bozze', JSON.stringify({ campi: bozze, foglio: bozzaFoglio })); } catch (e) { /* come sopra */ }
});
// Il foglio appena aperto riprende i suoi testi. Lo fa dopo che chi lo ha aperto ha finito, e ogni campo avvisa come se si scrivesse a mano.
function riprendiBozza(f) {
  const b = bozzaFoglio;
  if (!b || b.titolo !== f.titolo) return;
  queueMicrotask(() => {
    const campi = Object.keys(b.scritti).map(id => f.querySelector('#' + CSS.escape(id)));
    if (!campi.every(c => c && c.value === b.partenza[c.id])) return;
    bozzaFoglio = null;
    for (const c of campi) { c.value = b.scritti[c.id]; c.dispatchEvent(new Event('input', { bubbles: true })); }
  });
}
function disegna() {
  const [nome, chiave] = percorso(), { titolo: scritto, vista, barra, azione } = VISTE[nome], comando = azione && azione(chiave);
  const titolo = typeof scritto === 'function' ? scritto(chiave) : scritto;
  const pagina = document.getElementById('vista'), fuoco = document.activeElement && document.activeElement.id;
  chiudiInfo();
  raccogliBozze();
  const t = document.getElementById('titolo');
  t.textContent = titolo;
  t.classList.toggle('nome-app', nome === '');
  document.getElementById('marchio').toggleAttribute('hidden', nome !== '');
  document.title = nome === '' ? titolo : titolo + ' - {{NOME}}';
  document.getElementById('indietro').hidden = !!barra && !chiave;   // le schermate della barra bassa non ne hanno bisogno, le loro sotto-pagine sì
  ambienteMetti(nome, chiave);
  disegnaBarraBassa(nome, chiave);
  segnaIngranaggio();
  document.getElementById('azione').replaceChildren(...[comando].filter(Boolean));
  document.getElementById('ingranaggio').hidden = !!comando || nome === 'impostazioni' || nome === 'guida';   // dove non porterebbe altrove non c'è
  let pezzi;
  try { pezzi = vista(chiave).filter(Boolean); }
  catch (errore) { console.error(errore); pezzi = [guasto()]; }   // un dato rotto ferma una schermata, non l'app
  pagina.replaceChildren(...pezzi);
  mostrata = nome + (chiave ? '/' + chiave : '');
  for (const casella of pagina.querySelectorAll('input[id], textarea[id]')) if (bozze[casella.id]) casella.value = bozze[casella.id];
  if (fuoco && document.getElementById(fuoco)) document.getElementById(fuoco).focus();
}

// Il promemoria della copia di sicurezza (B23, S50): un punto sull'ingranaggio, detto anche a parole nell'etichetta
function segnaIngranaggio() {
  const ingranaggio = document.getElementById('ingranaggio'), vecchia = copiaVecchia(D);
  ingranaggio.classList.toggle('da-copiare', vecchia);
  ingranaggio.setAttribute('aria-label', vecchia ? 'Impostazioni, copia di sicurezza da fare' : 'Impostazioni');
}

function guasto() {
  return el('section.scheda.recupero', { role: 'alert' }, el('h2', { testo: 'Questa schermata non si apre' }),
    el('p', { testo: 'Un dato non è come dovrebbe. Non è stato cancellato nulla: esporta una copia, poi dalle Impostazioni puoi importarne una buona.' }),
    el('div.azioni', {}, el('button.btn.principale', { type: 'button', testo: 'Esporta', onclick: () => esporta() }), el('a.btn', { href: '#impostazioni', testo: 'Apri le Impostazioni' })));
}

// cambio di schermata: disegna e porta in cima, oppure sulla voce della Guida richiesta. Tornando indietro si ritrova il punto in cui si era.
const posizioni = {};   // schermata -> scorrimento, com'era lasciandola
let poiRotta = null;
// dopoRotta(fai): che cosa fare quando la prossima schermata è disegnata, per esempio portare a vista una riga
function dopoRotta(fai) { poiRotta = fai; }
function rotta(tornando = false) {
  if (mostrata !== null) posizioni[mostrata] = scrollY;
  disegna();
  const [nome, chiave] = percorso(), fai = poiRotta;
  const voce = nome === 'guida' && chiave && document.getElementById('guida-' + chiave);
  if (voce) voce.scrollIntoView(); else scrollTo(0, tornando && posizioni[mostrata] || 0);
  poiRotta = null;
  if (fai) fai();
}

// Ogni passo dentro l'app porta il suo numero: "Indietro" in barra torna di un passo solo se quel passo esiste,
// altrimenti porta alla schermata di cui questa è una sotto-pagina, o a Oggi. Mai fuori dall'app.
let passo = 0;
function segnaPasso() {
  if (!history.state) history.replaceState({ passo: passo + 1 }, '');
  passo = history.state.passo;
}
function indietro(evento) {
  evento.preventDefault();
  if (passo > 0 && senzaIndirizzo === null) { history.back(); return; }
  const [nome, chiave] = percorso();
  sostituisci(VISTE[nome].barra && chiave ? nome : '', { passo: 0 }, true);
}
// Mostra un'altra schermata al posto di questa, senza un passo in più nella cronologia
function sostituisci(dove, stato = history.state, tornando = false) {
  if (senzaIndirizzo === null) try { history.replaceState(stato, '', '#' + dove); } catch (e) { /* si va avanti senza indirizzo */ }
  senzaIndirizzo = location.hash.slice(1) === dove ? null : dove;
  rotta(tornando);
}

// ---------- partenza ----------
function parti() {
  applicaPreferenze();
  passo = history.state.passo;
  try { history.scrollRestoration = 'manual'; } catch (e) { /* dove non si può, ci pensa il browser */ }   // lo scorrimento lo rimette rotta()
  addEventListener('hashchange', () => { const era = passo; senzaIndirizzo = null; segnaPasso(); rotta(passo < era); });
  document.getElementById('indietro').addEventListener('click', indietro);
  rotta();
  if (bozzaFoglio) avviso('Testi tenuti: riapri "' + bozzaFoglio.titolo + '"', { durata: 6 });
  chiediProtezione();
}

// Dati salvati che non si leggono (Regola R10): l'app non riparte vuota. Dice che cosa è successo davvero e lascia scegliere.
// "Ricomincia" scrive sopra i dati vecchi: lo fa subito solo se una copia esiste (messa da parte, o scaricata adesso);
// altrimenti chiede un sì esplicito.
function recupero({ grezzo, daParte, pieni, piuNuovi }) {
  let scaricati = false;
  const scaricaGrezzi = () => { scaricaDaParte(grezzo); scaricati = true; };
  const riparti = () => {
    const adesso = leggiArchivio();   // un'altra scheda può aver già ricominciato: allora si prende ciò che c'è, senza sovrascrivere
    sbloccaArchivio();
    if (adesso.esito === 'ok') D = adesso.dati; else { D = datiNuovi(false); salva(); }
    parti();
  };
  document.getElementById('ingranaggio').hidden = true;
  document.getElementById('vista').replaceChildren(el('section.scheda.recupero', { role: 'alert' },
    el('h2', { testo: piuNuovi ? 'Dati di una versione più nuova' : 'I dati salvati non si leggono' }),
    el('p', { testo: daParte ? 'Non è stato cancellato nulla: i dati sono stati messi da parte così come sono.'
      : pieni ? 'Non è stato cancellato nulla. Ci sono già due copie messe da parte, che restano: scarica questi dati prima di ricominciare.'
      : 'Non è stato cancellato nulla, ma manca lo spazio per metterne da parte una copia: scaricali prima di ricominciare.' }),
    el('p', { testo: piuNuovi ? 'Li ha scritti una versione più nuova dell\'app: ricarica la pagina con la rete attiva per aggiornarla. Ricominciare serve solo se non basta.'
      : 'Scaricali per conservarli, poi puoi ricominciare con un archivio nuovo.' }),
    el('div.azioni', {},
      el('button.btn.principale', { type: 'button', id: 'scarica-grezzi', testo: 'Scarica i dati', onclick: scaricaGrezzi }),
      el('button.btn', { type: 'button', id: 'ricomincia', testo: 'Ricomincia', onclick: () => {
        if (daParte || scaricati) { riparti(); return; }
        const f = finestra({ titolo: 'Cancellare i dati vecchi?', azioni: [
          el('button.btn', { type: 'button', id: 'cancella', testo: 'Cancella e ricomincia', onclick: () => { f.close(); riparti(); } }),
          el('button.btn.principale', { type: 'button', id: 'scarica-prima', testo: 'Scarica i dati', onclick: () => { scaricaGrezzi(); f.close(); } })] },
        el('p', { testo: 'Non sono stati messi da parte né scaricati: ricominciando non si recuperano più.' }));
      } }))));
}

function avvia() {
  document.getElementById('ingranaggio').append(icona('ingranaggio'));
  document.getElementById('indietro').append(icona('indietro'));
  if (!history.state) history.replaceState({ passo: 0 }, '');   // il primo passo dentro l'app
  if (history.state.finestra) history.go(-history.state.finestra);   // pagina ricaricata con dei fogli aperti: i loro passi in più si restituiscono
  // parte comunque: se i dati non si leggono, una versione nuova può ancora arrivare. Dove il browser lo nega (visualizzatori di file) si va avanti senza
  try { servizio(); } catch (e) { /* l'app funziona lo stesso */ }
  const letto = leggiArchivio();
  if (letto.esito === 'illeggibile') { recupero(letto); return; }
  D = unisciAvanzo(letto.dati);
  if (letto.esito === 'chiuso') striscia('Archivio negato: nulla resta salvato.',
    [{ testo: 'Esporta', fai: () => esporta() }, { testo: 'Riprova', fai: () => location.reload() }], info('salvataggio'));
  parti();
}
avvia();
