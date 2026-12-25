// PALESTRA: la schermata con la seduta che tocca, la settimana e il diario; le schede degli esercizi con la figura animata.
// Carichi e registro rapido in 64-palestra-carichi.js, catalogo in 64-palestra-catalogo.js, seduta guidata e riassunto in 65-palestra-seduta.js,
// le due sedute e le loro modifiche in 65-palestra-modelli.js. Tutti i nomi iniziano con "pal".
//   #palestra                  la schermata
//   #palestra/<idEsercizio>    la scheda di un esercizio
//   #palestra/seduta           la seduta guidata
//   #palestra/svolta-<id>      una seduta del diario, in sola lettura

function vistaPalestra(chiave) {
  palArmaRecupero();   // se c'è un recupero in corso, il segnale di fine arriva anche dopo una ricarica
  if (chiave === 'seduta') return palVistaSeduta();   // tiene da sé la figura, se l'esercizio non cambia
  palSmontaFigura();
  if (!chiave) return palVistaElenco();
  if (chiave.startsWith('svolta-')) return palVistaSvolta(decodeURIComponent(chiave.slice(7)));
  const esercizio = Object.hasOwn(ESERCIZI, chiave) ? ESERCIZI[chiave] : null;
  if (esercizio && esercizio.pronto) return palVistaScheda(esercizio);
  return [palVuoto('Questo esercizio non c\'è.', 'Tutti gli esercizi', '#palestra')];
}

// ---------- pezzi comuni ----------

// palCifra(12.5) -> "12,5": solo i decimali che servono, al massimo due
const palCifra = n => numero(n, Number.isInteger(n) ? 0 : Number.isInteger(arrotonda(n * 10)) ? 1 : 2);
const palKg = n => palCifra(n) + ' kg';
const palForse = n => Number.isFinite(n) ? String(n) : '-';
const palNome = id => (ESERCIZI[id] || { nome: id }).nome;
const palNomeSeduta = id => (COMPOSIZIONE_SEDUTE.find(s => s.id === id) || { nome: id === SEDUTA_LIBERA ? 'Seduta libera' : 'Solo cardio' }).nome;
const palMaiuscola = t => t[0].toUpperCase() + t.slice(1);
const palIntervallo = (min, max) => min === max ? String(min) : min + '-' + max;
// palData('2026-12-24') -> "giovedì 24 dicembre"; con breve "gio 24 dic"
function palData(data, breve) {
  const [a, m, g] = data.split('-').map(Number), quanto = breve ? 'short' : 'long';
  return new Date(a, m - 1, g).toLocaleDateString('it-IT', { weekday: quanto, day: 'numeric', month: quanto });
}
function palQuando(data) { return data === giorno() ? 'oggi' : data === piuGiorni(giorno(), 1) ? 'domani' : giorniFra(giorno(), data) < 7 ? palData(data).split(' ')[0] : palData(data); }
function palVuoto(frase, azione, dove) { return el('section.scheda.vuoto.pal-vuoto', {}, el('p', { testo: frase }), el('a.btn', { href: dove, testo: azione })); }
function palCapoversi(testo) { return String(testo || '').split('\n').filter(t => t.trim()).map(t => el('p', { testo: t })); }

// La "i" che legge il caso (S11): in cima una frase calcolata, in fondo la fonte dei numeri. La usa anche Percorso.
//   palSpiega(info('palCarico'), 'Resta a 12 kg finché...', 'aumentoCarico')     le ultime voci sono nomi di parametri, o { fonte: 'testo' }; la frase può essere null o una funzione
function palSpiega(pulsante, frase, ...parametri) {
  pulsante.addEventListener('click', () => {
    if (!infoAperta || infoAperta.pulsante !== pulsante) return;
    const { riquadro } = infoAperta, detta = typeof frase === 'function' ? frase() : frase;
    if (detta) riquadro.querySelector('h3').after(el('p.riquadro-valore', { testo: detta }));
    if (parametri.length) riquadro.querySelector('.rimando').before(el('p.pal-fonte', { testo: parametri[0].fonte ? 'Fonte: ' + parametri[0].fonte + '.' : spiegaFonte(...parametri) }));
    mettiInfo();
    // allungato, potrebbe uscire dal fondo: la pagina scorre quanto basta e il riquadro la segue
    const fuori = riquadro.getBoundingClientRect().bottom - innerHeight + 8;
    if (fuori > 0 && !pulsante.closest('dialog, .pal-azione')) scrollBy(0, fuori);
  });
  return pulsante;
}
// La riga sui limiti, in vista dove si comincia: non sta solo dietro una "i", che si può spegnere
function palCautela(frase) { return el('p.tenue.pal-cautela', {}, frase + ' ', el('a', { href: '#guida/percLimiti', testo: 'Limiti dell\'app' })); }

// La figura a schermo: una sola alla volta. Si smonta quando si lascia la pagina o si passa a un altro esercizio.
let palFigura = null;   // { id, nodo, comandi }
function palSmontaFigura() { if (palFigura) palFigura.comandi.smonta(); palFigura = null; }
addEventListener('hashchange', palSmontaFigura);

// ---------- #palestra ----------

sezioniAperte.add('pal-settimana');
let palTutte = false;   // il diario mostra tutte le sedute
const PAL_PRIME = 3;

function palVistaElenco() {
  const oggi = giorno(), fase = faseProgramma(D.percorso.inizio, oggi), piano = pianoSettimana(D, oggi);
  return [palRisposta(oggi, fase, piano), palSettimana(oggi, fase, piano), palCatalogo(), palDiario()];
}

function palRisposta(oggi, fase, piano) {
  const inCorso = palInCorso(), { prossima } = piano, nome = palNomeSeduta(prossima.seduta), fatta = piano.voci.find(v => v.stato === 'svolta' && v.data === oggi);
  const frase = inCorso ? palNomeSeduta(inCorso.seduta) + ' in corso'
    : fatta ? 'Per oggi hai fatto. Poi ' + nome + ', ' + palQuando(prossima.data)
    : prossima.data === oggi ? 'Oggi tocca la ' + nome : 'La prossima è la ' + nome + ', ' + palQuando(prossima.data);
  const f = fase.fase, dove = fase.stato === 'in corso' ? `Settimana ${fase.settimana} di ${fase.totale}, ${f.nome.toLowerCase()}`
    : fase.stato === 'finito' ? 'Programma concluso: restano i numeri dell\'ultima fase' : fase.stato === 'non iniziato' ? 'Il programma inizia ' + palData(D.percorso.inizio) : 'Prima fase, ' + f.nome.toLowerCase();
  const numeri = `${conta(f.serie, 'serie', 'serie')} da ${palIntervallo(f.ripMin, f.ripMax)}, riserva ${f.riserva}`;
  return el('section.scheda.blocco.pal-risposta', {},
    el('h2.risposta', { id: 'pal-risposta', testo: frase }),
    inCorso ? el('p.tenue', { testo: `${conta(inCorso.serie.length, 'serie fatta', 'serie fatte')}, iniziata ${inCorso.data === oggi ? 'oggi' : palData(inCorso.data)} alle ${ora(inCorso.iniziata)}` })
      : el('div.marca', {}, el('p', {}, el('span.pal-riga', { testo: dove }), el('span.pal-riga', { testo: numeri })), palSpiega(info('palFase'), null, f.chiave)),
    !inCorso && fase.leggera && el('p', { testo: `Settimana leggera: ${conta(fase.serieLeggere, 'serie', 'serie')} invece di ${f.serie} per esercizio.` }),
    el('div.azioni.pal-azioni', {}, inCorso
      ? [el('a.btn.principale', { id: 'pal-riprendi', href: '#palestra/seduta' }, icona('avvia'), 'Riprendi'), pulsante('Termina la seduta', 'fatto', { id: 'pal-chiudi-qui', 'aria-haspopup': 'dialog', onclick: palFoglioTermina })]
      : [el('button.btn' + (fatta ? '' : '.principale'), { type: 'button', id: 'pal-inizia', onclick: () => palInizia(prossima.seduta, fase.leggera) }, icona('avvia'), fase.leggera ? 'Inizia leggera' : 'Inizia la ' + nome),
        fase.leggera && el('button.btn', { type: 'button', id: 'pal-inizia-intera', testo: 'Inizia intera', onclick: () => palInizia(prossima.seduta, false) }),
        pulsante('Le sedute', 'registro', { id: 'pal-scegli', onclick: () => palScegli() })]),
    !inCorso && !diarioAllenamenti(D).length && palCautela('Dolore al petto, affanno, capogiri o una malattia: prima parlane con un medico.'));
}

function palSettimana(oggi, fase, piano) {
  const s = settimanaAllenamento(D, oggi), quante = D.percorso.sedute, STATI = { svolta: 'Svolta', oggi: 'Oggi', 'da fare': 'Da fare' };
  return sezione('pal-settimana', 'Questa settimana', palSvolte(s),
    el('ul.elenco.pal-elenco', {},
      piano.voci.map(v => el('li', {}, v.allenamento
        ? el('a.pal-voce', { href: '#palestra/svolta-' + encodeURIComponent(v.allenamento) }, el('span.cresce', { testo: palNomeSeduta(v.seduta) }), el('span.pal-stato.pal-ok', {}, icona('fatto'), palData(v.data, true)), icona('avanti'))
        : el('button.pal-voce', { type: 'button', id: 'pal-prevista-' + v.data, 'aria-haspopup': 'dialog', onclick: () => palScegli(v.seduta) }, el('span.cresce', { testo: palNomeSeduta(v.seduta) }), el('span.pal-stato', { testo: v.stato === 'oggi' ? STATI.oggi : palData(v.data, true) }), icona('avanti')))),
      !piano.voci.length && el('li', {}, el('div.pal-voce', { testo: 'Nessuna seduta nei giorni che restano: si riprende ' + palData(piano.prossima.data) + '.' })),
      el('li', {}, el('div.pal-voce', {}, el('span.cresce.con-segno', {}, icona('cardio'), 'Cardio'), el('span.pal-stato', { testo: `${s.cardio.minuti} min${s.cardio.max ? ' su' : ','} ${s.cardio.testo}` }))),
      piano.avviso && el('li', { id: 'pal-avviso' }, el('div.pal-voce.pal-attesa', { testo: piano.avviso + '.' })),
      el('li', {}, el('button.pal-voce', { type: 'button', id: 'pal-sedute', 'aria-haspopup': 'dialog', onclick: palFoglioSedute }, el('span.cresce.con-segno', {}, icona('calendario'), 'Sedute a settimana'), el('span.pal-stato', { testo: String(quante) }), icona('avanti')))));
}
// "1 di 3": quante svolte di quante in calendario. Nella settimana della partenza può non essercene nessuna
const palSvolte = ({ svolte, previste }) => previste ? svolte + ' di ' + previste : svolte ? conta(svolte, 'svolta', 'svolte') : 'nessuna in calendario';
// Quante sedute a settimana si sceglie anche da qui, senza andare in Percorso: è lo stesso valore della Taratura, con lo stesso storico
function palFoglioSedute() {
  const { avviso: frase } = calendarioSedute(D.percorso.sedute, palSettimanaOra());
  const f = finestra({ titolo: 'Sedute a settimana', aiuto: palSpiega(info('palSedute'), frase, 'sedutePerSettimana'), riprendi: false },
    segmenti('pal-quante', 'Sedute a settimana', [2, 3, 4].map(n => [n, String(n)]), D.percorso.sedute, n => { f.close(); percCambia({ sedute: n }, 'Sedute cambiate'); }), frase && el('p', { testo: frase + '.' }));
}

function palDiario() {
  const svolte = diarioAllenamenti(D).reverse(), viste = palTutte ? svolte : svolte.slice(0, PAL_PRIME), altre = svolte.length - viste.length;
  if (!svolte.length) return el('section.scheda.vuoto', { id: 'pal-diario-vuoto' }, el('p', { testo: 'Vuoto. La prima seduta si inizia qui sopra.' }));
  return sezione('pal-diario', 'Ultime sedute', conta(svolte.length, 'seduta', 'sedute'),
    el('ul.elenco.pal-elenco', {}, viste.map(a => el('li', {}, el('a.pal-voce', { href: '#palestra/svolta-' + encodeURIComponent(a.id) },
      el('span.cresce', { testo: conSerie(a) ? palNomeSeduta(a.seduta) : 'Solo cardio' }), el('span.pal-stato', { testo: palData(a.data, true) }), icona('avanti'))))),
    altre > 0 && el('button.btn.piatto', { type: 'button', id: 'pal-altre', testo: altre === 1 ? 'Altra 1' : 'Altre ' + altre, onclick: () => { palTutte = true; disegna(); } }));
}

// ---------- scheda di un esercizio ----------

const PAL_ETICHETTE = { corretto: ['Corretto', 'fatto', 'pal-ok'], errore: ['Errore', 'errore', 'pal-no'] };   // una foto neutra non ha etichetta
function palEtichetta(nome) { if (!PAL_ETICHETTE[nome]) return null; const [parola, segno, classe] = PAL_ETICHETTE[nome]; return el('span.pal-etichetta.' + classe, {}, icona(segno), parola); }

function palVistaScheda(e) {
  const scheda = SCHEDE[e.id], anim = ANIMAZIONI[e.id], { principali, secondari } = scheda.muscoli, carichi = palCarichi(e.id);
  const posto = el('div.pal-figura');
  const muovi = el('button.btn.pal-moto', { type: 'button', id: 'pal-moto' });
  const premi = (gruppo, chiave) => gruppo.forEach((b, k) => b.setAttribute('aria-pressed', String(k === chiave)));
  // i pulsanti seguono la figura: è lei a dire quale variante e quale fase si vedono e se è in moto
  const varianti = new Map([['corretto', el('button.pal-variante.pal-ok', { type: 'button', id: 'pal-corretto', onclick: () => figura.corretto() }, icona('fatto'), 'Corretto')],
    ...scheda.errori.filter(x => (anim.errori || []).some(a => a.chiave === x.chiave)).map(x =>
      [x.chiave, el('button.pal-variante.pal-no', { type: 'button', id: 'pal-errore-' + x.chiave, 'aria-label': 'Errore: ' + x.titolo, onclick: () => figura.errore(x.chiave) }, icona('errore'), el('span', {}, el('span.pal-errore-nome', { testo: 'Errore' }), x.titolo))])]);
  const fasi = new Map(anim.fasi.map(f => [f.chiave, el('button', { type: 'button', id: 'pal-fase-' + f.chiave, testo: f.etichetta, onclick: () => figura.vai(f.chiave) })]));
  const segui = ({ variante, fase, inMoto }) => {
    premi(varianti, variante);
    premi(fasi, fase);
    muovi.replaceChildren(icona(inMoto ? 'pausa' : 'avvia'), inMoto ? 'Pausa' : 'Avvia');
  };
  muovi.addEventListener('click', () => { figura.stato() && figura.stato().inMoto ? figura.pausa() : figura.avvia(); });
  const figura = montaFigura(posto, e.id, { quandoCambia: segui });
  palFigura = { id: e.id, nodo: posto, comandi: figura };
  if (figura.stato()) segui(figura.stato());

  const riquadro = el('section.scheda.pal-riquadro', { id: 'pal-riquadro', 'aria-label': 'Figura animata' }, posto,
    el('div.pal-fasi', { role: 'group', 'aria-label': 'Fasi del movimento' }, [...fasi.values()]),
    el('div.pal-varianti', { role: 'group', 'aria-label': 'Corretto, errori e movimento' }, varianti.get('corretto'), muovi, [...varianti.values()].slice(1)));
  // "Vedi" porta alla figura: da lì un tocco riporta al passo da cui si era partiti
  const ritorno = el('button.btn.pal-ritorno', { type: 'button', id: 'pal-ritorno', hidden: true });
  const dolce = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  riquadro.append(ritorno);
  const mostra = (fai, n, passo) => {
    ritorno.replaceChildren(icona('sotto'), 'Torna al passo ' + n);
    ritorno.onclick = () => { ritorno.hidden = true; document.getElementById('pal-passo-' + passo).scrollIntoView({ block: 'center', behavior: dolce() }); };
    ritorno.hidden = false;
    figura.pausa(); fai(); riquadro.scrollIntoView({ block: 'start', behavior: dolce() });
  };
  // un passo di assetto può avere una vista sua (anim.passi); altrimenti si vede nella posizione di partenza, cioè alla fine del giro
  const fasePasso = p => fasi.has(p.chiave) || (anim.passi || {})[p.chiave] ? p.chiave : anim.fasi.at(-1).chiave;

  const extra = {};   // chiave del passo -> dove vanno "Dettagli e foto"
  const passi = scheda.passi.map((p, i) => el('li.pal-passo', { id: 'pal-passo-' + p.chiave },
    el('div.pal-passo-testa', {}, el('span.pal-numero', { testo: i + 1 }),
      el('div', {}, el('span.pal-tipo', { testo: p.tipo === 'assetto' ? 'Assetto' : 'Movimento' }), el('h3', { testo: p.titolo })),
      el('button.btn', { type: 'button', 'aria-label': 'Vedi nella figura: ' + p.titolo, testo: 'Vedi', onclick: () => mostra(() => { figura.corretto(); figura.vai(fasePasso(p)); if (!fasi.has(p.chiave)) premi(fasi, null); }, i + 1, p.chiave) })),
    el('p', { testo: p.testo }),
    scheda.errori.filter(x => x.passo === p.chiave).map(x => {
      const dentro = [icona('errore'), el('span', {}, el('b', { testo: 'Errore: ' + x.titolo.charAt(0).toLowerCase() + x.titolo.slice(1) }), el('span.pal-errore-testo', { testo: x.testo }))];
      return varianti.has(x.chiave) ? el('button.pal-errore', { type: 'button', id: 'pal-vedi-' + x.chiave, onclick: () => mostra(() => figura.errore(x.chiave), i + 1, p.chiave) }, dentro) : el('div.pal-errore', {}, dentro);
    }),
    extra[p.chiave] = el('div')));
  const fondo = el('div.pal-fondo');
  palApprofondisci(e.id, extra, fondo);

  return [
    el('header.pal-testa', {}, el('h2.con-segno', {}, ICONE[e.gruppo] && icona(e.gruppo), el('span', { testo: palMaiuscola(principali.join(', ')) })),   // il nome dell'esercizio è già il titolo della pagina
      el('p.tenue', { testo: (secondari.length ? 'Anche ' + secondari.join(', ') + ' - attrezzo: ' : 'Attrezzo: ') + e.attrezzo }),
      scheda.avvertenza && el('p.pal-avvertenza', { id: 'pal-avvertenza' }, icona('info'), el('span', { testo: scheda.avvertenza }))),
    palRiquadroCarico(e.id, carichi), riquadro, el('ol.pal-passi.scheda', {}, passi), palStorico(e.id, carichi.storico), fondo];
}

// Gli approfondimenti arrivano dal magazzino dopo il primo disegno: la scheda è già completa senza.
async function palApprofondisci(id, extra, fondo) {
  const [scheda, pacchetto, disponibile] = await Promise.all([magazzinoScheda(id), magazzinoStato(), magazzinoDisponibile()]);
  if (!scheda) {
    fondo.append(!disponibile ? el('p.tenue', { id: 'pal-senza', testo: 'Questo browser non concede lo spazio per approfondimenti e foto.' })
      : pacchetto ? el('p.tenue', { id: 'pal-senza', testo: 'Nel tuo pacchetto non ci sono approfondimenti per questo esercizio.' })
      : el('div.pal-senza', { id: 'pal-senza' }, el('span.tenue', { testo: 'Approfondimenti e foto' }), info('pacchetto'), el('a.btn.piatto', { href: '#impostazioni', testo: 'Importa il pacchetto' })));
    return;
  }
  for (const [passo, posto] of Object.entries(extra)) {
    const dettagli = scheda.dettagli.filter(d => d.passo === passo), foto = scheda.foto.filter(f => f.passo === passo);
    if (dettagli.length || foto.length) posto.replaceWith(palRichiudibile('pal-dettagli-' + passo, [dettagli.length > 0 && (dettagli.every(d => d.soloIndicazione) ? 'In breve' : 'Perché'), foto.length > 0 && 'foto'].filter(Boolean).join(' e ').replace(/^f/, 'F'), foto,
      dettagli.map(d => [palCapoversi(d.perche), d.riferimenti && el('p.tenue', { testo: d.riferimenti })])));
  }
  const altre = scheda.foto.filter(f => !Object.hasOwn(extra, f.passo));   // foto generali, o legate a un passo che qui non c'è
  if (!scheda.teoria.length && !altre.length) return;
  fondo.append(el('section.scheda.pal-teoria', { id: 'pal-teoria' }, el('h3', { testo: 'Approfondimenti' }),
    scheda.teoria.map((t, i) => palRichiudibile('pal-teoria-' + i, t.titolo, [], [t.sintesi && el('p', {}, el('b', { testo: t.sintesi })), palCapoversi(t.testo), t.riferimenti && el('p.tenue', { testo: t.riferimenti })])),
    altre.length > 0 && palRichiudibile('pal-altre-foto', 'Altre foto', altre, [])));
}

// Una parte richiudibile dentro la scheda. Le foto si leggono dal magazzino solo quando si apre.
function palRichiudibile(id, titolo, foto, contenuto) {
  const griglia = foto.length > 0 && el('div.pal-foto');
  return el('details.pal-richiudibile', { id, ontoggle: e => {
    if (!e.target.open || !griglia || griglia.children.length) return;
    griglia.append(...foto.map(palFoto));
  } }, el('summary', {}, el('span.cresce', { testo: titolo }), foto.length > 0 && el('span.tenue', { testo: conta(foto.length, 'foto', 'foto') }), icona('freccia')),
    el('div.pal-dentro', {}, contenuto.flat(Infinity), griglia));
}

function palFoto(f) {
  const immagine = el('img', { alt: '' }), tocco = el('button.pal-scatto', { type: 'button', 'aria-label': 'Ingrandisci: ' + [(PAL_ETICHETTE[f.etichetta] || [])[0], f.didascalia || 'foto'].filter(Boolean).join(', ') },
    immagine, palEtichetta(f.etichetta), el('span', { testo: f.didascalia || '' }));
  magazzinoImmagine(f.id).then(indirizzo => {
    if (!indirizzo) { immagine.replaceWith(el('span.tenue', { testo: 'Foto non disponibile' })); tocco.disabled = true; return; }
    immagine.src = indirizzo;
    tocco.addEventListener('click', () => {
      finestra(f.didascalia || 'Foto', el('img.pal-grande', { src: indirizzo, alt: f.didascalia || '' }), palEtichetta(f.etichetta),
        f.riferimenti && el('p.tenue', { testo: f.riferimenti }));
    });
  });
  return tocco;
}
