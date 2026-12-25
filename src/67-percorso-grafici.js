// PERCORSO, i disegni: la strada a tappe e i grafici di peso e vita. SVG scritto a mano, testi in HTML sopra il disegno, così restano nitidi e misurabili.

function percSvg(testo) {
  const stampo = document.createElement('template');
  stampo.innerHTML = testo;
  return stampo.content.firstChild;
}

// ---------- la strada ----------
// Quattro tappe per riga, avanti e indietro come una strada che sale: ogni riga è una fase del programma, la pausa chiude la seconda.
// Misure nella griglia del disegno, larga 280: il resto segue in proporzione.
const PERC_LARGO = 280, PERC_PASSO = 104, PERC_CIMA = 50, PERC_COLONNE = [41, 107, 173, 239], PERC_ONDA = [3, -4, 4, -3], PERC_PER_RIGA = 4;
function percPosto(i) {
  const riga = Math.floor(i / PERC_PER_RIGA), n = i % PERC_PER_RIGA, colonna = riga % 2 ? PERC_PER_RIGA - 1 - n : n;
  return { x: PERC_COLONNE[colonna], y: PERC_CIMA + riga * PERC_PASSO + PERC_ONDA[colonna], verso: riga % 2 ? -1 : 1 };
}
function percTratto(i) {   // dalla tappa i alla successiva
  const a = percPosto(i), b = percPosto(i + 1), gira = a.verso !== b.verso, tiro = a.verso * (gira ? 42 : 33);
  return `M${a.x} ${a.y}C${a.x + tiro} ${a.y} ${gira ? b.x + tiro : b.x - tiro} ${b.y} ${b.x} ${b.y}`;
}

// "ridotta": solo la riga in corso, quando sopra c'è una proposta da decidere
function percStrada(oggi, tappa, ridotta) {
  if (tappa.stato === 'senza data') return null;
  const adesso = tappa.settimana || 1, riga = Math.floor((adesso - 1) / PERC_PER_RIGA), tutta = percAperti.has('perc-strada');
  const corta = ridotta && !tutta, prima = corta ? riga : tutta || riga <= 2 ? 0 : riga - 1, quante = corta ? PERC_PER_RIGA : (Math.max(riga + (riga > 2 ? 1 : 0), 2) - prima + 1) * PERC_PER_RIGA;
  const tappe = Array.from({ length: quante }, (_, i) => riassuntoTappa(D, prima * PERC_PER_RIGA + i + 1, oggi));
  const alto = PERC_CIMA + (quante / PERC_PER_RIGA - 1) * PERC_PASSO + 46, tratti = Array.from({ length: quante - 1 }, (_, i) => i);
  const fatti = tratti.filter(i => tappe[i + 1].quando !== 'futura').map(percTratto).join(''), tutti = tratti.map(percTratto).join('');
  const metti = (nodo, x, y) => { nodo.style.left = x / PERC_LARGO * 100 + '%'; nodo.style.top = y / alto * 100 + '%'; return nodo; };
  const fase = i => tappe[i].programmaFinito ? 'Dopo il programma' : tappe[i].fase.nome;   // il cartello c'è solo dove la fase cambia
  const cartelli = tappe.map((_, i) => i).filter(i => i % PERC_PER_RIGA === 0 && (i === 0 || fase(i) !== fase(i - 1)))
    .map(i => metti(el('span.perc-fase', { testo: fase(i) }), PERC_LARGO / 2, PERC_CIMA - 42 + i / PERC_PER_RIGA * PERC_PASSO));
  const nodi = tappe.map((t, i) => { const { x, y } = percPosto(i); return metti(percNodo(t), x, y); });
  return el('section.scheda.blocco', { id: 'perc-strada' },
    el('div.campo-testa', {}, el('h2.etichetta', { testo: 'La strada' }), palSpiega(info('percStrada'), null, 'settimaneDeficit')),
    el('div.perc-strada', {},
      percSvg(`<svg viewBox="0 0 ${PERC_LARGO} ${alto}" aria-hidden="true"><path class="perc-bordo" d="${tutti}"/><path class="perc-asfalto" d="${tutti}"/><path class="perc-mezzeria" d="${tutti}"/><path class="perc-fatta" d="${fatti}"/></svg>`),
      cartelli, nodi),
    (corta || prima > 0 || (tutta && (ridotta || riga > 2))) && el('button.btn.piatto.perc-sinistra', { type: 'button', id: 'perc-tutta', testo: tutta ? 'Mostra meno' : corta ? 'Tutta la strada' : 'Altre ' + prima * PERC_PER_RIGA + ' tappe', onclick: () => { tutta ? percAperti.delete('perc-strada') : percAperti.add('perc-strada'); disegna(); } }));
}
// percEsitoTappa(t) -> [parola, segno]     Le prime tappe non hanno ancora un verdetto sul peso: si dice che cosa si è fatto.
function percEsitoTappa(t) {
  const [parola, segno] = percEsito(t.verifica.verdetto), { svolte, previste } = t.sedute, { completi } = t.registro;
  if (t.verifica.verdetto !== 'dati insufficienti' || t.quando !== 'passata' || !(svolte || completi)) return [parola, segno];
  if (svolte >= previste && completi >= parametro('giorniCompleti')) return ['Settimana piena', 'fatto'];
  return [[svolte && conta(svolte, 'seduta', 'sedute'), completi && conta(completi, 'giorno completo', 'giorni completi')].filter(Boolean).join(', '), 'inCorso'];
}
const percDiPausa = t => t.periodo === 'pausa' && !t.mantenimento;
function percParola(t) { return t.quando === 'futura' ? 'da fare' : percEsitoTappa(t)[0].toLowerCase(); }
function percNodo(t) {
  const pausa = percDiPausa(t), oggi = t.quando === 'oggi';
  return el('button.perc-tappa.perc-' + t.quando + (pausa ? '.perc-sosta' : ''), { type: 'button', id: 'perc-tappa-' + t.settimana, 'aria-current': oggi && 'step',
    'aria-label': `Tappa ${t.settimana}, dal ${percData(t.dal, true)}, ${pausa ? 'pausa' : oggi ? 'in corso' : percParola(t)}`, onclick: () => percFoglioTappa(t.settimana) },
    el('span.perc-nodo', { testo: t.settimana }),
    t.quando === 'passata' && !pausa && el('span.perc-segno', {}, icona(percEsitoTappa(t)[1])),
    el('span.perc-sotto', { testo: oggi ? 'oggi' : pausa ? 'pausa' : percData(t.dal) }));
}

// Il dettaglio di una tappa: per quelle passate che cosa è successo, per quelle future che cosa prevede il piano.
function percFoglioTappa(settimana) {
  const t = riassuntoTappa(D, settimana, giorno()), r = t.registro, futura = t.quando === 'futura', f = t.fase, [parola, segno] = futura ? [] : percEsitoTappa(t);
  const riga = (nome, valore, sotto) => el('li', {}, el('span.cresce', {}, nome, sotto && el('span.tenue.perc-nota', { testo: sotto })), el('span.importo', { testo: valore }));
  finestra('Tappa ' + settimana,
    el('p.tenue', { testo: `Dal ${percData(t.dal)} al ${percData(t.domenica, true)}, ${t.mantenimento ? 'mantenimento' : percDiPausa(t) ? 'pausa' : 'deficit'}` }),
    !futura && el('p.perc-verdetto' + (segno === 'fatto' ? '.perc-bene' : ''), {}, icona(segno), el('b', { testo: parola + (t.quando === 'oggi' ? ', finora' : '') })),
    el('ul.elenco', { id: 'perc-dettaglio' },
      !futura && riga('Peso medio', percKg(t.peso)),
      !futura && t.vita !== null && riga('Vita', percCm(t.vita)),
      !futura && riga('Kcal medie registrate', percKcal(r.media), r.completi ? `${r.completi} giorni completi su ${r.giorni}, ${oggiScarto(r.media, r.mediaObiettivo, r.media * r.margine)}` : 'nessun giorno completo'),
      riga(t.mantenimento || t.periodo === 'pausa' ? 'Obiettivo, al fabbisogno' : 'Obiettivo', percKcal(t.obiettivo), 'senza le kcal dell\'allenamento'),
      riga(futura ? 'Sedute previste' : 'Sedute svolte', futura ? String(t.sedute.previste) : palSvolte(t.sedute)),
      riga('Palestra', t.programmaFinito ? 'programma finito' : f.nome, t.programmaFinito ? null : `${f.serie} serie da ${f.ripMin}-${f.ripMax}` + (t.leggera ? ', settimana leggera' : ''))));
}

// ---------- grafici di peso e vita ----------
// percGrafico('peso', 'Peso', percKg, 2, oggi): un puntino per misura e la linea della media. Null se non c'è nessuna misura.
// Mostra le ultime 12 settimane; se lì non c'è nulla, tutto. "minimo" è la scala più stretta: piccole oscillazioni non devono sembrare grandi.
// Il disegno si allarga con lo schermo: i tratti hanno spessore fisso, i puntini sono tratti lunghi zero con le estremità tonde.
function percGrafico(misura, nome, scrivi, minimo, oggi) {
  const recenti = mediaMobile(D, misura, piuGiorni(oggi, 1 - 7 * parametro('settimaneProgramma')), oggi), punti = recenti.length ? recenti : mediaMobile(D, misura, '0000-01-01', oggi);
  if (!punti.length) return null;
  const inizio = punti[0], fine = punti.at(-1), giorni = giorniFra(inizio.data, fine.data), valori = punti.flatMap(p => [p.valore, p.media]);
  const basso = Math.min(...valori), alto = Math.max(...valori), centro = (basso + alto) / 2, mezza = Math.max((alto - basso) * 0.6, minimo / 2);
  const x = p => arrotonda(giorni ? 3 + giorniFra(inizio.data, p.data) / giorni * 94 : 50), y = v => arrotonda(50 - (v - centro) / mezza * 50);
  const linea = punti.length > 1 ? punti.map((p, i) => (i ? 'L' : 'M') + x(p) + ' ' + y(p.media)).join('') : '';
  const diff = fine.valore - inizio.valore, cambio = giorni ? (Math.abs(diff) < 0.05 ? 'come il ' : (diff > 0 ? '+' : '-') + scrivi(Math.abs(diff)) + ' dal ') + percData(inizio.data) : 'prima misura';
  return el('li.perc-grafico', { id: 'perc-grafico-' + misura },
    el('div.perc-testa', {}, el('b', { testo: nome + ' ' + scrivi(fine.valore) }), el('span.tenue', { testo: cambio })),
    el('div.perc-quadro', {},
      el('span.perc-scala.tenue', {}, el('span', { testo: numero(centro + mezza, 1) }), el('span', { testo: numero(centro - mezza, 1) })),
      percSvg(`<svg class="perc-disegno" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${nome}: ${punti.length === 1 ? 'una misura' : punti.length + ' misure'}, ultima ${scrivi(fine.valore)}">` +
        `<path class="perc-griglia" d="M0 0H100M0 50H100M0 100H100"/><path class="perc-media" d="${linea}"/><path class="perc-punti" d="${punti.map(p => `M${x(p)} ${y(p.valore)}h0`).join('')}"/></svg>`)),
    el('div.perc-date.tenue', {}, el('span', { testo: percData(inizio.data) }), punti.length > 1 && el('span.perc-legenda', {}, el('span.perc-tratto'), 'media di 14 giorni'), giorni > 0 && el('span', { testo: percData(fine.data) })));
}
