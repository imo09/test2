// I CARICHI A COLPO D'OCCHIO: l'ultimo usato e il prossimo proposto ovunque compaia un esercizio, il registro rapido, lo storico nella scheda.
// I conti stanno in 23-allenamento.js. Le serie segnate da qui entrano nel diario, in una "seduta libera" al giorno:
//   { id, data, seduta: 'libera', rapida: true, serie, cardioMinuti: 0, previste: [], segnaGiorno: false, modificato }
// Se quell'esercizio fa parte della seduta guidata in corso, la serie va lì.

const palSettimanaOra = () => faseProgramma(D.percorso.inizio, giorno()).settimana || 1;
const palModelli = (settimana = palSettimanaOra()) => modelliSeduta(settimana, D.sedute);
// palFa('2026-12-21') -> "oggi", "ieri", "lunedì", poi "12 dic", con l'anno se non è questo
function palFa(data) {
  const giorni = giorniFra(data, giorno());
  if (giorni === 0) return 'oggi';
  if (giorni === 1) return 'ieri';
  if (giorni > 1 && giorni < 7) return palData(data).split(' ')[0];
  const [a, m, g] = data.split('-').map(Number);
  return new Date(a, m - 1, g).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', ...(a !== new Date().getFullYear() && { year: 'numeric' }) });
}
// palPeso('plank', null, 40) -> "40 s"     "12,5 kg x 12"     "15 ripetizioni"
function palPeso(id, carico, rip) { return eTenuta(id) ? palCifra(rip) + ' s' : carico ? palKg(carico) + ' x ' + palCifra(rip) : conta(rip, 'ripetizione', 'ripetizioni'); }

// Che cosa si scrive nei due campi: "kg per manubrio", "per lato"; e le due cose insieme, per la scheda
const palUnita = id => dettiEsercizio(id).unita;
const palLato = id => dettiEsercizio(id).perLato ? 'per lato' : '';
const palConta = id => palMaiuscola([palUnita(id), palLato(id) && (eTenuta(id) ? 'secondi' : 'ripetizioni') + ' per lato'].filter(Boolean).join(', '));

// palCarichi('squat-manubrio') -> { segnato, ultimo, prossimo, proposta, storico }: le due frasi pronte. Vuote se non lo si è mai segnato.
// "ultimo" conta anche la seduta in corso; con "prima" (la seduta stessa) solo le volte precedenti. La proposta guarda sempre il solo diario.
function palCarichi(id, storico = storicoEsercizio(D, id), modello = modelloEsercizio(id, palSettimanaOra()), prima = false) {
  const u = storico.at(-1), segnato = prima ? u : ultimoSegnato(D, id, storico);
  let proposta = propostaCarico(D, modello, { storico });
  // a metà dell'allenamento di oggi una serie sola non basta per un giudizio: resta la proposta con cui si è cominciato
  if (proposta.azione === 'dati insufficienti' && storico.length > 1 && u.data === giorno()) proposta = propostaCarico(D, modello, { storico: storico.slice(0, -1) });
  return { storico, segnato, proposta, ultimo: segnato ? palPeso(id, segnato.carico, segnato.rip) + ', ' + (segnato.inCorso ? conta(segnato.serie.length, 'serie', 'serie') + ' ' : '') + palFa(segnato.data) : '', prossimo: palProssimo(id, proposta) };
}
function palProssimo(id, { azione, carico, da }) {
  const parole = { aumenta: 'sale', riduci: 'scende', mantieni: 'come prima', ripetizioni: eTenuta(id) ? 'allunga un poco' : 'più ripetizioni', 'dati insufficienti': 'scegli tu' }[azione];
  return carico === null ? parole : palKg(carico) + ', ' + (da === carico && azione !== 'ripetizioni' ? 'come prima' : parole);
}
// Le due righe compatte sotto il nome di un esercizio
function palRigheCarico({ ultimo, prossimo }) {
  return ultimo && el('span.pal-carichi', {}, el('span', {}, el('span.tenue', { testo: 'Ultimo ' }), ultimo), el('span', {}, el('span.tenue', { testo: 'Prossimo ' }), prossimo));
}
const palPerche = (id, proposta) => palSpiega(info('palCarico'), () => proposta().testo + '.', ...(senzaCarico(id) ? [] : ['aumentoCarico', 'passoAttrezzo']));

// ---------- registro rapido ----------
// Un foglio minimo: ciò che si è usato l'ultima volta è già scritto, "Segna" lo ripete. Due tocchi.
function palRapido(id) {
  const tenuta = eTenuta(id), c = palCarichi(id), u = c.segnato, modello = modelloEsercizio(id, palSettimanaOra()), nuovo = c.proposta.carico;
  const carico = senzaCarico(id) ? null : palContatore({ id: 'pal-rapido-carico', etichetta: 'Carico', sotto: palUnita(id), valore: u ? u.carico || 0 : null, passo: passoAttrezzo(id), partenza: caricoPartenza(id), decimali: true });
  const rip = palContatore({ id: 'pal-rapido-rip', etichetta: tenuta ? 'Secondi' : 'Ripetizioni', sotto: [!carico && palUnita(id), palLato(id)].filter(Boolean).join(', '), valore: u ? u.rip : modello.ripMin, passo: tenuta ? 5 : 1, min: 1 });
  const metti = (contatore, n) => { contatore.casella.value = palCifra(n); contatore.casella.dispatchEvent(new Event('input', { bubbles: true })); };
  const oggi = u && u.data === giorno() ? u.serie : [];
  const invia = () => {
    const kg = carico ? palLeggi(carico, PAL_LIMITI.carico) : null;
    if (carico && kg === null) return;
    const quante = palLeggi(rip, tenuta ? PAL_LIMITI.secondi : PAL_LIMITI.rip);
    if (quante === null) return;
    f.close();
    palSegnaSerie(id, kg, quante);
  };
  const f = finestra({ titolo: palNome(id), aiuto: info('palRapido'), invia, azioni: [el('button.btn.principale.pal-grande-tasto', { type: 'submit', id: 'pal-rapido-segna' }, icona('fatto'), el('span', { testo: 'Segna' }))] },
    el('ul.elenco.pal-elenco.pal-rapido', {},
      el('li', {}, el('div.pal-voce', {}, el('span.tenue.pal-chiave', { testo: 'Ultimo' }), el('b.cresce', { id: 'pal-rapido-ultimo', testo: c.ultimo || 'mai segnato' }))),
      el('li', {}, el('div.pal-voce', {}, el('span.tenue.pal-chiave', { testo: 'Prossimo' }), el('b.cresce', { id: 'pal-rapido-prossimo', testo: c.prossimo }), palPerche(id, () => c.proposta),
        carico && nuovo && u && nuovo !== u.carico && el('button.btn', { type: 'button', id: 'pal-rapido-usa', testo: 'Usa ' + palKg(nuovo), onclick: () => { metti(carico, nuovo); metti(rip, modello.ripMin); } }))),
      oggi.length > 0 && el('li', {}, el('div.pal-voce', {}, el('span.tenue.pal-chiave', { testo: 'Oggi' }), el('span.cresce', { testo: palRaggruppa(oggi.map(s => ({ ...s, breve: true }))).join(', ') })))),
    el('div.pal-modulo.pal-rapidi', {}, carico && carico.nodo, rip.nodo));
  return f;
}
const PAL_LIMITI = {
  carico: { min: 0, max: 999, motivo: 'Scrivi il carico in kg, 0 se non c\'è' },
  rip: { min: 1, max: 999, intero: true, motivo: 'Scrivi le ripetizioni, da 1 in su' },
  secondi: { min: 1, max: 999, intero: true, motivo: 'Scrivi i secondi, da 1 in su' }
};

const palRapidaDi = data => vivi(D.allenamenti).find(a => a.rapida && a.data === data) || null;
function palSegnaSerie(id, carico, rip) {
  const prima = D, oggi = giorno(), corso = palInCorso(), previsto = corso && corso.esercizi.find(e => e.esercizio === id);
  const nuova = serie => [...serie, { esercizio: id, n: serie.filter(s => s.esercizio === id).length + 1, carico, rip, riserva: null }];
  if (previsto) {
    const c = { ...corso, serie: nuova(corso.serie), saltati: (corso.saltati || []).filter(x => x !== id) };
    c.recuperoFino = !palResta(c) ? null : Date.now() + previsto.recupero * 1000;
    D = { ...D, sedutaInCorso: c };
    palArmaRecupero();
  } else {
    const r = palRapidaDi(oggi) || { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), data: oggi, seduta: SEDUTA_LIBERA, rapida: true, serie: [], cardioMinuti: 0, previste: [], segnaGiorno: false };
    D = { ...D, allenamenti: [...D.allenamenti.filter(a => a.id !== r.id), { ...r, serie: nuova(r.serie), modificato: Date.now() }] };
  }
  const riuscito = salva();
  disegna();
  offriAnnulla((riuscito ? 'Segnata: ' : 'Non salvata: ') + palPeso(id, carico, rip), prima, 'Non più annullabile');
}

// ---------- nella scheda dell'esercizio ----------

// Se l'esercizio è nella seduta aperta la serie si segna lì, con la sua riserva: da qui ci si torna
function palRiquadroCarico(id, c) {
  const corso = palInCorso(), inSeduta = !!corso && corso.esercizi.some(e => e.esercizio === id);
  return el('section.scheda.pal-carico', { id: 'pal-carico', 'aria-label': 'Carico' },
    el('div.pal-carico-testi', {}, c.ultimo ? [
      el('p', {}, el('span.tenue', { testo: senzaCarico(id) ? 'Ultima volta' : 'Ultimo carico' }), el('b', { id: 'pal-ultimo', testo: c.ultimo })),
      c.storico.length > 0 && el('div', {}, el('div.campo-testa', {}, el('span.tenue', { testo: 'Prossimo' }), palPerche(id, () => c.proposta)), el('b', { id: 'pal-prossimo', testo: c.prossimo }))
    ] : el('div.campo-testa', {}, el('b', { id: 'pal-ultimo', testo: 'Mai segnato' }), palPerche(id, () => c.proposta)),
    el('p.tenue.pal-unita', { id: 'pal-unita', testo: palConta(id) })),
    inSeduta ? el('a.btn.principale', { href: '#palestra/seduta', id: 'pal-torna-seduta' }, icona('avvia'), 'Torna alla seduta') : pulsante('Segna', 'aggiungi', { id: 'pal-segna', 'aria-label': 'Segna una serie', 'aria-haspopup': 'dialog', onclick: () => palRapido(id) }, '.principale'));
}

const palStorici = new Set();   // gli esercizi di cui si vede tutto lo storico
function palStorico(id, storico) {
  if (!storico.length) return null;
  const meglio = primatoCarico(storico), girato = [...storico].reverse(), tutte = palStorici.has(id), resto = girato.length - PAL_PRIME, viste = tutte || resto <= 1 ? girato : girato.slice(0, PAL_PRIME);
  return sezione('pal-storico', 'Storico', conta(storico.length, 'giorno', 'giorni'),
    el('ul.elenco.pal-elenco', {},
      palGrafico(id, storico, meglio),
      el('li', {}, el('div.pal-voce', { id: 'pal-primato' }, el('span.tenue.con-segno', {}, icona('bersaglio'), senzaCarico(id) ? 'Il massimo' : 'Il più alto'), el('span.cresce.pal-destra', { testo: palPeso(id, meglio.carico, meglio.rip) + ', ' + palFa(meglio.data) }))),
      viste.map(g => el('li', {}, el('a.pal-voce', { href: '#palestra/svolta-' + encodeURIComponent(g.allenamenti.at(-1)) },
        el('span.cresce', { testo: palRaggruppa(g.serie.map(s => ({ ...s, breve: true }))).join(', ') }), el('span.pal-stato', { testo: palFa(g.data) }), icona('avanti'))))),
    resto > 1 && el('button.btn.piatto', { type: 'button', id: 'pal-storico-altri', testo: tutte ? 'Mostra solo gli ultimi' : 'Altri ' + resto, onclick: () => { if (tutte) palStorici.delete(id); else palStorici.add(id); disegna(); } }));
}

// Il carico nel tempo: un punto per giorno, il più alto cerchiato. Senza peso, ripetizioni o secondi. Da due giorni in su.
// Stesso disegno dei grafici di Percorso (67-percorso-grafici.js): il tratto ha spessore fisso, le cifre sono testo.
function palGrafico(id, storico, meglio) {
  const punti = storico.slice(-30), senza = !punti.some(g => g.carico), valore = g => senza ? g.ripMax : g.carico || 0;
  if (punti.length < 2) return null;
  const scrivi = n => senza ? palCifra(n) + (eTenuta(id) ? ' s' : ' rip.') : palKg(n), valori = punti.map(valore), basso = Math.min(...valori), alto = Math.max(...valori);
  const mezza = Math.max((alto - basso) * .6, senza ? 5 : passoAttrezzo(id) * 2), centro = (basso + alto) / 2, giorni = giorniFra(punti[0].data, punti.at(-1).data);
  const x = g => arrotonda(3 + giorniFra(punti[0].data, g.data) / giorni * 94), y = g => arrotonda(50 - (valore(g) - centro) / mezza * 50), cima = punti.find(g => g.data === meglio.data);
  return el('li.pal-grafico', { id: 'pal-grafico' }, el('div.perc-quadro', {},
    el('span.perc-scala.tenue', {}, el('span', { testo: scrivi(centro + mezza) }), el('span', { testo: scrivi(Math.max(0, centro - mezza)) })),
    percSvg(`<svg class="perc-disegno" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${punti.length} giorni, da ${scrivi(valore(punti[0]))} a ${scrivi(valore(punti.at(-1)))}">` +
      `<path class="perc-griglia" d="M0 0H100M0 50H100M0 100H100"/><path class="perc-media" d="${punti.map((g, i) => (i ? 'L' : 'M') + x(g) + ' ' + y(g)).join('')}"/>${cima ? `<path class="pal-cima" d="M${x(cima)} ${y(cima)}h0"/>` : ''}<path class="perc-punti" d="${punti.map(g => `M${x(g)} ${y(g)}h0`).join('')}"/></svg>`)),
    el('div.perc-date.tenue', {}, el('span', { testo: palFa(punti[0].data) }), el('span', { testo: palFa(punti.at(-1).data) })));
}

// ---------- la seduta libera nel diario ----------

// Vale come una seduta del programma se chi usa l'app lo dice: allora conta nella settimana e il giorno diventa di allenamento
function palValeCome(id, seduta) {
  const prima = D, a = D.allenamenti.find(x => x.id === id), segnato = (D.giorni[a.data] || {}).allenamento === true, nuova = { ...a, seduta, modificato: Date.now() };
  D = { ...D, giorni: { ...D.giorni } };
  if (seduta !== SEDUTA_LIBERA && !segnato) { nuova.segnaGiorno = true; palSegnaGiorno(a.data, true); }
  if (seduta === SEDUTA_LIBERA && a.segnaGiorno) { nuova.segnaGiorno = false; if (!D.allenamenti.some(x => x.id !== id && !x.eliminato && x.data === a.data && delProgramma(x))) palSegnaGiorno(a.data, null); }
  D.allenamenti = D.allenamenti.map(x => x.id === id ? nuova : x);
  const riuscito = salva();
  disegna();
  offriAnnulla(!riuscito ? 'Cambiata, non salvata' : seduta === SEDUTA_LIBERA ? 'Torna seduta libera' : 'Vale come ' + palNomeSeduta(seduta), prima, 'Non più annullabile');
}
function palTogliRapida(id, serie) {
  const a = D.allenamenti.find(x => x.id === id);
  if (a.serie.length === 1) { palElimina(a); return; }   // senza serie non resta una seduta vuota
  const prima = D, conto = {};
  const resto = a.serie.filter(s => s !== serie).map(s => ({ ...s, n: conto[s.esercizio] = (conto[s.esercizio] || 0) + 1 }));
  D = { ...D, allenamenti: D.allenamenti.map(x => x.id === id ? { ...a, serie: resto, modificato: Date.now() } : x) };
  const riuscito = salva();
  disegna();
  offriAnnulla(riuscito ? 'Serie eliminata' : 'Eliminata, non salvata', prima, 'Non più annullabile');
}
