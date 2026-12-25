// PERCORSO: fabbisogno, obiettivo del giorno, tappe, andamento del peso e verifica settimanale. Funzioni pure, non toccano la pagina.
// L'app propone e non decide: le funzioni restituiscono proposte, e solo applicaProposta(), chiamata da un tocco di chi usa l'app, le mette nei dati.

const traLimiti = (n, { min, max }) => Math.min(max, Math.max(min, n));
const sessoDi = profilo => (profilo || {}).sesso === 'F' ? 'F' : 'M';

// ---------- peso ----------
// pesoAttuale(dati, data) -> { valore, data, origine: 'pesata' | 'profilo' }     L'ultima pesata fino a quel giorno, poi il profilo. Senza peso: null.
function pesoAttuale(dati, data) {
  const giorni = Object.keys(dati.giorni || {}).filter(g => dataValida(g) && g <= data && dati.giorni[g].peso > 0).sort();
  if (giorni.length) return { valore: dati.giorni[giorni.at(-1)].peso, data: giorni.at(-1), origine: 'pesata' };
  const peso = (dati.profilo || {}).peso;
  return peso > 0 ? { valore: peso, data: null, origine: 'profilo' } : null;
}

// soglieDelGiorno(dati, data) -> le soglie giornaliere per peso, altezza e obiettivo di quel giorno, null senza peso
function soglieDelGiorno(dati, data) {
  const p = pesoAttuale(dati, data), o = obiettivoGiorno(dati, data);
  return p ? soglieGiornaliere(p.valore, { altezza: (dati.profilo || {}).altezza, obiettivo: o && o.senzaExtra }) : null;
}

// rapportoPeso(dati, data) -> { valore, classe: 'sottopeso' | 'normopeso' | 'sovrappeso' | 'obesità' }     L'IMC: peso diviso altezza al quadrato. Null se manca un dato.
function rapportoPeso(dati, data) {
  const peso = pesoAttuale(dati, data), altezza = (dati.profilo || {}).altezza, k = parametro('classiImc');
  if (!peso || !(altezza > 0)) return null;
  const valore = peso.valore / (altezza / 100) ** 2;
  return { valore, classe: valore < k.sottopeso ? 'sottopeso' : valore < k.sovrappeso ? 'normopeso' : valore < k.obesita ? 'sovrappeso' : 'obesità' };
}

// andamento(dati, 'peso', da, a) -> { settimane: [{ lunedi, media, n }], pendenza, prima, ultima }
// Una media per ogni settimana con misure; pendenza in unità a settimana (retta ai minimi quadrati sui giorni veri), null con meno di due settimane.
function andamento(dati, misura, da, a) {
  const punti = Object.keys(dati.giorni || {}).filter(g => dataValida(g) && g >= da && g <= a && dati.giorni[g][misura] > 0).sort()
    .map(g => ({ g, x: giorniFra(da, g) / 7, y: dati.giorni[g][misura] }));
  const media = v => v.reduce((s, n) => s + n, 0) / v.length;
  const settimane = [...new Set(punti.map(p => lunediDi(p.g)))].map(lunedi => {
    const suoi = punti.filter(p => lunediDi(p.g) === lunedi);
    return { lunedi, media: media(suoi.map(p => p.y)), n: suoi.length, x: media(suoi.map(p => p.x)) };
  });
  let pendenza = null;
  if (settimane.length > 1) {
    const mx = media(settimane.map(s => s.x)), my = media(settimane.map(s => s.media));
    pendenza = settimane.reduce((s, p) => s + (p.x - mx) * (p.media - my), 0) / settimane.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  }
  return { settimane: settimane.map(({ x, ...s }) => s), pendenza, prima: punti.length ? punti[0].g : null, ultima: punti.length ? punti.at(-1).g : null };
}

// ---------- fabbisogno ----------
// metabolismoBase({ sesso, eta, altezza }, 80) -> kcal al giorno, null se manca un dato
function metabolismoBase(profilo, peso) {
  const k = parametro('metabolismoBase'), { eta, altezza } = profilo || {};
  return peso > 0 && eta > 0 && altezza > 0 ? k.peso * peso + k.altezza * altezza - k.eta * eta + k[sessoDi(profilo)] : null;
}
// intervalloAltezza(profilo) -> { fabbisogno: { min, max }, dimagrimento: { min, max } }     Un secondo parere, basato solo sull'altezza.
function intervalloAltezza(profilo) {
  if (!((profilo || {}).altezza > 0)) return null;
  const m2 = (profilo.altezza / 100) ** 2, conto = chiave => { const { min, max } = parametro(chiave)[sessoDi(profilo)]; return { min: min * m2, max: max * m2 }; };
  return { fabbisogno: conto('fabbisognoAltezza'), dimagrimento: conto('dimagrimentoAltezza') };
}
// fabbisogno(dati, data) -> { kcal, origine: 'tarato' | 'calcolato', base, calcolato }     Senza i giorni di allenamento, contati a parte. Null se mancano i dati.
function fabbisogno(dati, data) {
  const profilo = dati.profilo || {}, peso = pesoAttuale(dati, data), base = metabolismoBase(profilo, peso && peso.valore);
  const calcolato = base === null ? null : base * (profilo.attivita > 0 ? profilo.attivita : parametro('attivita'));
  if (profilo.fabbisogno > 0) return { kcal: profilo.fabbisogno, origine: 'tarato', base, calcolato };
  return calcolato === null ? null : { kcal: calcolato, origine: 'calcolato', base, calcolato };
}
// Il fabbisogno a cui si misurano soglie e tetto: quello della formula, che i ritocchi non abbassano. Senza formula, quello in uso.
const riferimentoDi = f => f.calcolato || f.kcal;
// confrontoFormule(dati, data) -> { formula, altezza: { min, max }, distanza, lontane }     Formula per peso e fascia per altezza: distanza è la quota
// di cui la formula esce dalla fascia (0 se sta dentro), lontane dice se conviene mostrarlo. Null se mancano i dati.
function confrontoFormule(dati, data) {
  const f = fabbisogno(dati, data), fascia = intervalloAltezza(dati.profilo);
  if (!f || !f.calcolato || !fascia) return null;
  const { min, max } = fascia.fabbisogno, vicino = traLimiti(f.calcolato, { min, max }), distanza = f.calcolato / vicino - 1;
  return { formula: f.calcolato, altezza: { min, max }, distanza, lontane: Math.abs(distanza) > parametro('distanzaFormule') };
}
// sogliaMinima(dati, data) -> kcal sotto cui l'obiettivo non scende mai. Per chi è sottopeso è il fabbisogno intero.
function sogliaMinima(dati, data) {
  const f = fabbisogno(dati, data), minimo = parametro('sogliaMinimaKcal')[sessoDi(dati.profilo)], imc = rapportoPeso(dati, data);
  if (!f) return minimo;
  return Math.max((imc && imc.classe === 'sottopeso' ? 1 : parametro('sogliaMinimaQuota')) * riferimentoDi(f), minimo);
}

// ---------- tappe ----------
// tappaCorrente(dati, data) -> { stato, settimana, lunedi, domenica, ciclo, periodo, settimanaPeriodo, settimanePeriodo, inizioCiclo, allaPausa, allenamento }
// stato: 'senza data' | 'non iniziato' | 'in corso'     periodo: 'deficit' | 'pausa'     allaPausa: settimane che mancano alla pausa, 0 se è in corso
function tappaCorrente(dati, data) {
  const inizio = (dati.percorso || {}).inizio, allenamento = faseProgramma(inizio, data), lunedi = lunediDi(data);
  const comune = { lunedi, domenica: piuGiorni(lunedi, 6), allenamento };
  if (!dataValida(inizio) || giorniFra(inizio, data) < 0) return { stato: allenamento.stato, settimana: null, ciclo: null, periodo: null, settimanaPeriodo: null, settimanePeriodo: null, inizioCiclo: null, allaPausa: null, ...comune };
  const settimana = numeroSettimana(inizio, data), nDeficit = parametro('settimaneDeficit'), nPausa = parametro('settimanePausa');
  const posto = (settimana - 1) % (nDeficit + nPausa), pausa = posto >= nDeficit;
  return {
    stato: 'in corso', settimana, ciclo: Math.floor((settimana - 1) / (nDeficit + nPausa)) + 1, periodo: pausa ? 'pausa' : 'deficit',
    settimanaPeriodo: pausa ? posto - nDeficit + 1 : posto + 1, settimanePeriodo: pausa ? nPausa : nDeficit,
    inizioCiclo: piuGiorni(lunedi, -7 * posto), allaPausa: pausa ? 0 : nDeficit - posto, ...comune
  };
}

// ---------- obiettivo ----------
// limitiDeficit(dati, data) -> { min, max, classe, imc }     Quanto deficit si può scegliere, secondo il rapporto fra peso e altezza:
// sottopeso 0; nella norma da 0 a 10%; da sovrappeso in su 10-20%. Lo 0, cioè il mantenimento, si può scegliere sempre. Senza altezza: 10-20%, classe null.
function limitiDeficit(dati, data) {
  const r = rapportoPeso(dati, data), classe = r && r.classe, comune = { classe, imc: r && r.valore };
  if (classe === 'sottopeso') return { min: 0, max: 0, ...comune };
  return classe === 'normopeso' ? { min: 0, max: parametro('deficitNormopeso'), ...comune } : { ...parametro('deficit'), ...comune };
}
// tettoDetto(dati, data) -> '10%' o '20%': di quanto, al massimo, l'obiettivo può stare sotto il fabbisogno calcolato. È il massimo di limitiDeficit.
const tettoDetto = (dati, data) => quotaDetta(limitiDeficit(dati, data).max);
// deficitScelto(dati, data) -> la quota di deficit che vale davvero, dentro i limiti di quel giorno; 0 = mantenimento. Senza data: con l'ultima pesata.
function deficitScelto(dati, data = '9999-12-31') {
  const d = (dati.percorso || {}).deficit, voluto = eNumero(d) ? d : parametro('deficitPartenza');
  return voluto <= 0 ? 0 : traLimiti(voluto, limitiDeficit(dati, data));
}
// kcalConDeficit(dati, data, 0.15) -> { kcal, voluto, soglia, tetto, limite: null | 'soglia' | 'tetto' }     Il conto dell'obiettivo senza allenamento, uno solo per tutti.
//   soglia: la soglia minima     tetto: sotto queste kcal si supererebbe il deficit massimo (limitiDeficit: 10% nella norma di peso, 20% da sovrappeso in su) contato sul
//   fabbisogno calcolato. Così la quota di deficit e i ritocchi del fabbisogno, sommati, non passano mai quel limite
//   limite: chi dei due ha fermato il deficit     Null se mancano i dati del profilo.
function kcalConDeficit(dati, data, quota) {
  const f = fabbisogno(dati, data);
  if (!f) return null;
  const voluto = f.kcal * (1 - quota), soglia = sogliaMinima(dati, data), tetto = riferimentoDi(f) * (1 - limitiDeficit(dati, data).max), kcal = Math.max(voluto, soglia, tetto);
  return { kcal, voluto, soglia, tetto, limite: kcal <= voluto + 1e-6 ? null : soglia >= tetto ? 'soglia' : 'tetto' };
}
function extraScelto(dati) {
  const e = (dati.percorso || {}).extraAllenamento;
  return eNumero(e) && e >= 0 ? e : parametro('extraAllenamento');
}
// obiettivoGiorno(dati, data) -> { kcal, senzaExtra, fabbisogno, origineFabbisogno, quotaDeficit, deficit, extra, allenamento, origine, sogliaMinima, limitato, limite, periodo, prima, classe, imc, avviso }
// È l'unica fonte dell'obiettivo: tutte le schermate leggono da qui. Null se mancano i dati del profilo.
//   allenamento, origine: vedi allenamentoDelGiorno ('registro' | 'calendario')     origineFabbisogno: 'tarato' | 'calcolato'
//   deficit: kcal tolte davvero al fabbisogno     limitato, limite: 'soglia' (minima) o 'tetto' (il deficit massimo, sul fabbisogno calcolato) hanno fermato il deficit
//   periodo: 'deficit' | 'pausa' | 'mantenimento' (deficit scelto 0, o sottopeso) | null     avviso: una frase da mostrare quando il peso non chiede un deficit, o quando nella norma il tetto ferma l'obiettivo; altrimenti ''
//   prima: vero per i giorni prima della partenza del percorso
// In pausa e prima della data d'inizio si resta al fabbisogno. Senza data d'inizio vale il deficit scelto.
// Per un giorno passato valgono deficit, fabbisogno, extra e sedute di allora (datiAllora).
function obiettivoGiorno(datiAdesso, data) {
  const dati = datiAllora(datiAdesso, data), f = fabbisogno(dati, data);
  if (!f) return null;
  const tappa = tappaCorrente(dati, data), scelto = deficitScelto(dati, data), pieno = tappa.periodo === 'pausa' || tappa.stato === 'non iniziato';
  const quotaDeficit = pieno ? 0 : scelto, conto = kcalConDeficit(dati, data, quotaDeficit), { classe, imc } = limitiDeficit(dati, data);
  const { allenamento, origine } = allenamentoDelGiorno(dati, data), extra = allenamento ? extraScelto(dati) : 0;
  return {
    kcal: conto.kcal + extra, senzaExtra: conto.kcal, fabbisogno: f.kcal, origineFabbisogno: f.origine, quotaDeficit, deficit: Math.max(0, f.kcal - conto.kcal), extra, allenamento, origine,
    sogliaMinima: conto.soglia, limitato: conto.limite !== null, limite: conto.limite, periodo: scelto === 0 ? 'mantenimento' : tappa.periodo, prima: tappa.stato === 'non iniziato', classe, imc, avviso: avvisoPeso(classe, imc, scelto) || (classe === 'normopeso' && conto.limite === 'tetto' ? avvisoTetto(conto, dati, data) : '')
  };
}
function avvisoPeso(classe, imc, scelto) {
  const quanto = numero(imc || 0, 1);
  if (classe === 'sottopeso') return 'Per la tua altezza il peso è basso (IMC ' + quanto + '): niente deficit, l\'obiettivo è il fabbisogno. Parlane con un medico.';
  if (classe === 'normopeso' && scelto > 0) return 'Il tuo peso è nella norma (IMC ' + quanto + '): conviene il mantenimento, e il deficit non supera il ' + quotaDetta(parametro('deficitNormopeso')) + '.';
  return '';
}
const avvisoTetto = (conto, dati, data) => 'Con un peso nella norma l\'obiettivo si ferma a ' + numero(conto.tetto, 0) + ' kcal, il ' + tettoDetto(dati, data) + ' sotto il fabbisogno calcolato, anche se quello in uso è più basso.';
const quotaDetta = q => numero(q * 100, 0) + '%';

// rataSettimana(dati, oggi) -> { obiettivo, registrato, scarto, giorniIncompleti, giorniRestanti, rata, limitata }     Null se mancano i dati del profilo.
//   obiettivo: kcal dei giorni della settimana, dalla partenza del percorso in poi     registrato: kcal dei giorni già passati e completi     scarto: obiettivo meno registrato in quei giorni
//   rata: kcal di oggi se lo scarto si divide fra i giorni che restano, oggi compreso; mai sotto la soglia minima né sopra il fabbisogno. A schermo si chiama "quota del giorno"
//   giorniIncompleti: giorni passati senza registro completo; non entrano nel conto, perché non si sa cosa si è mangiato
function rataSettimana(dati, oggi) {
  const lunedi = lunediDi(oggi), oggiObiettivo = obiettivoGiorno(dati, oggi), { inizio } = dati.percorso || {};
  if (!oggiObiettivo) return null;
  const giorni = GIORNI_SETTIMANA.map((_, i) => piuGiorni(lunedi, i)).filter(g => !(dataValida(inizio) && inizio <= oggi && g < inizio));
  const passati = giorni.filter(g => g < oggi).map(g => ({ registro: totaleGiorno(dati, g), obiettivo: obiettivoGiorno(dati, g) }));
  const completi = passati.filter(p => p.registro.completo && p.obiettivo), somma = v => v.reduce((s, n) => s + n, 0);
  const registrato = somma(completi.map(p => p.registro.kcal)), scarto = somma(completi.map(p => p.obiettivo.kcal)) - registrato;
  const giorniRestanti = giorni.length - passati.length, { extra, sogliaMinima: minimo } = oggiObiettivo;
  const libera = oggiObiettivo.kcal + scarto / giorniRestanti;
  const rata = traLimiti(libera, { min: minimo + extra, max: Math.max(oggiObiettivo.fabbisogno, oggiObiettivo.senzaExtra) + extra });
  return { obiettivo: somma(giorni.map(g => (obiettivoGiorno(dati, g) || oggiObiettivo).kcal)), registrato, scarto, giorniIncompleti: passati.length - completi.length, giorniRestanti, rata, limitata: rata !== libera };
}

// restoSettimana(dati, data) -> { kcal, giorni, perGiorno, sottoSoglia, oltre, testo }     Che cosa resta fino a domenica. Null se mancano i dati del profilo.
//   kcal: ancora da mangiare     giorni: quanti ne restano, compreso oggi se la giornata è aperta (non tutti i pasti segnati, obiettivo non ancora superato)
//   perGiorno: totale medio di ognuno di quei giorni, compreso ciò che oggi si è già mangiato; null se non ne restano
//   sottoSoglia: vero se per tornare in pari servirebbero giorni sotto la soglia minima. Allora non si recupera: kcal e perGiorno si fermano alla soglia, oltre dice di quanto si resta sopra
// Lo scarto conta solo i giorni completi. Chi ha mangiato meno non recupera oltre il fabbisogno.
function restoSettimana(dati, data) {
  const r = rataSettimana(dati, data);
  if (!r) return null;
  const domenica = piuGiorni(lunediDi(data), 6), oggi = totaleGiorno(dati, data), o = obiettivoGiorno(dati, data);
  const chiuso = oggi.completo || oggi.segnati === PASTI_GIORNO.length || oggi.kcal >= o.kcal, mangiato = chiuso ? 0 : oggi.kcal;
  const scarto = r.scarto + (oggi.completo || oggi.kcal > o.kcal ? o.kcal - oggi.kcal : 0), prima = chiuso ? piuGiorni(data, 1) : data;
  const restano = Array.from({ length: Math.max(0, giorniFra(prima, domenica) + 1) }, (_, i) => obiettivoGiorno(dati, piuGiorni(prima, i)));
  const somma = f => restano.reduce((s, g) => s + f(g), 0), minimo = somma(g => g.sogliaMinima + g.extra), massimo = somma(g => Math.max(g.fabbisogno, g.senzaExtra) + g.extra);
  const voluto = somma(g => g.kcal) + scarto, sottoSoglia = restano.length > 0 && voluto < minimo - 1e-6, totale = traLimiti(voluto, { min: minimo, max: massimo });
  const giorni = restano.length, kcal = Math.max(0, totale - mangiato), perGiorno = giorni ? totale / giorni : null, oltre = Math.max(0, giorni ? totale - voluto : -voluto), n = x => numero(x, 0);
  const testo = !giorni ? (oltre > o.kcal * parametro('fasciaObiettivo').sopra ? 'La settimana si chiude ' + n(oltre) + ' kcal sopra: non si recuperano, da lunedì si riparte.' : 'La settimana è finita: da lunedì si riparte.')
    : sottoSoglia ? 'La settimana resta sopra di circa ' + n(oltre) + ' kcal, e va bene così: non si recupera digiunando. Fino a domenica non scendere sotto ' + n(perGiorno) + ' kcal al giorno.'
    : 'Fino a domenica ne restano ' + n(kcal) + ', in media ' + n(perGiorno) + ' al giorno.';
  return { kcal, giorni, perGiorno, sottoSoglia, oltre, testo };
}

// ---------- fabbisogno reale ----------
// Il periodo che si guarda: le ultime settimane, senza uscire dal ciclo in corso (la pausa falserebbe la tendenza) e senza i giorni prima della partenza.
function finestraVerifica(dati, data) {
  const da = piuGiorni(lunediDi(data), -7 * (parametro('settimaneTendenza').max - 1)), { inizioCiclo } = tappaCorrente(dati, data), ciclo = inizioCiclo && dati.percorso.inizio > inizioCiclo ? dati.percorso.inizio : inizioCiclo;
  return { da: ciclo && ciclo > da ? ciclo : da, a: data };
}
// registroFra(dati, da, a) -> { giorni, completi, quota, media, mediaObiettivo, mediaExtra, quotaStimata, margine }     Medie sui soli giorni completi; null se non ce ne sono.
//   mediaExtra: kcal in più dei soli giorni in cui ci si è allenati davvero: una seduta in calendario ma saltata non ha consumato nulla
function registroFra(dati, da, a) {
  const giorni = Array.from({ length: Math.max(0, giorniFra(da, a) + 1) }, (_, i) => piuGiorni(da, i));
  const completi = giorni.map(g => ({ g, totale: totaleGiorno(dati, g) })).filter(g => g.totale.completo);
  const media = f => completi.length ? completi.reduce((s, g) => s + f(g), 0) / completi.length : null, somma = sommaTotali(completi.map(g => g.totale));
  return {
    giorni: giorni.length, completi: completi.length, quota: giorni.length ? completi.length / giorni.length : 0, media: media(x => x.totale.kcal),
    mediaObiettivo: media(x => (obiettivoGiorno(dati, x.g) || { kcal: 0 }).kcal), mediaExtra: media(x => giornoAllenamento(dati, x.g) ? extraScelto(datiAllora(dati, x.g)) : 0),
    quotaStimata: somma.quotaStimata, margine: somma.margine
  };
}
// fabbisognoReale(dati, data) -> { kcal, conAllenamento, media, pendenza, margine, plausibile, mancano: [] }
//   kcal: fabbisogno senza allenamento, confrontabile con quello in uso; null se mancano dati, elencati a parole in "mancano"
//   conAllenamento: kcal al giorno che spiegano l'andamento del peso     margine: quota incerta delle kcal registrate
//   plausibile: falso se si allontana dalla formula più del suo errore dichiarato
function fabbisognoReale(datiAdesso, data) {
  const dati = datiAllora(datiAdesso, data), { da, a } = finestraVerifica(dati, data), peso = andamento(dati, 'peso', da, a), mancano = [], minimo = parametro('settimaneTendenza').min;
  const durata = peso.prima ? giorniFra(peso.prima, peso.ultima) : 0;
  if (peso.settimane.length < minimo) mancano.push('pesate in ' + minimo + ' settimane (ora ' + peso.settimane.length + ')');
  else if (durata < parametro('giorniTendenza')) mancano.push('almeno ' + parametro('giorniTendenza') + ' giorni fra la prima e l\'ultima pesata');
  // il peso dell'ultimo giorno dipende da ciò che si è mangiato fino al giorno prima
  const registro = peso.prima ? registroFra(dati, peso.prima, piuGiorni(peso.ultima, -1)) : registroFra(dati, da, a);
  if (registro.quota < parametro('giorniCompleti') / 7) mancano.push('più giorni completi nel registro (ora ' + registro.completi + ' su ' + registro.giorni + ')');
  const f = fabbisogno(dati, data);
  if (!f) mancano.push('peso, altezza ed età nel profilo');
  const comune = { media: registro.media, pendenza: peso.pendenza, mancano };
  if (mancano.length) return { kcal: null, conAllenamento: null, margine: null, plausibile: false, ...comune };
  const conAllenamento = registro.media - peso.pendenza * parametro('kcalPerKg') / 7, kcal = conAllenamento - registro.mediaExtra;
  return { kcal, conAllenamento, margine: registro.margine, plausibile: Math.abs(kcal / riferimentoDi(f) - 1) <= parametro('erroreFormule').max, ...comune };
}
// ---------- verifica settimanale ----------
// verificaSettimanale(dati, data) -> { verdetto, testo, regola, fonte, proposta, consigli, attesa, attesaPesate, incerta, mancano, promemoria, avviso, numeri }
//   verdetto: 'sottopeso' | 'non iniziato' | 'sotto la soglia' | 'traguardo' | 'pausa' | 'dati insufficienti' | 'troppo veloce' | 'mantenimento' | 'in linea'
//             | 'controlla il registro' (giorni non completi) | 'troppe stime' | 'sopra l\'obiettivo' | 'la vita cala' | 'fermo' | 'in aumento'
//   proposta: null oppure { tipo: 'deficit' | 'fabbisogno' | 'mantenimento' | 'pausa', campo: 'percorso.deficit' | 'profilo.fabbisogno', da, a, testo }
//   consigli: che cosa provare quando non si può togliere altro, frasi brevi     incerta: il verdetto è dato con troppe stime, e il testo lo dice
//   attesa, attesaPesate: giorni e pesate che mancano prima di un altro cambio; diversi da 0 solo quando una proposta è stata trattenuta
//   mancano: che cosa serve per un verdetto     promemoria: frasi brevi (pausa vicina, foto, pesata, settimana leggera)     avviso: vedi avvisoGiorniBassi, null se non serve
//   numeri: { peso, imc, pendenza, pendenzaVita, media, mediaObiettivo, giorni, completi, quotaStimata, margine, reale }
function verificaSettimanale(datiAdesso, data) {
  const dati = datiAllora(datiAdesso, data), tappa = tappaCorrente(dati, data), finestra = finestraVerifica(dati, data);
  const peso = andamento(dati, 'peso', finestra.da, data), vita = andamento(dati, 'vita', finestra.da, data), attuale = pesoAttuale(dati, data), f = fabbisogno(dati, data);
  const { classe, imc, max: deficitMassimo } = limitiDeficit(dati, data), d = deficitScelto(dati, data), scritto = (dati.percorso || {}).deficit ?? null;
  const fine = ultimoGiornoChiuso(dati, data), registro = registroFra(dati, finestra.da, fine), ultimi = registroFra(dati, piuGiorni(fine, -6), fine), reale = fabbisognoReale(dati, data);
  const promemoria = promemoriaTappa(tappa, d, dati, data), avviso = avvisoGiorniBassi(dati, data);
  const numeri = { peso: attuale && attuale.valore, imc, pendenza: peso.pendenza, pendenzaVita: vita.pendenza, media: registro.media, mediaObiettivo: registro.mediaObiettivo,
    giorni: registro.giorni, completi: registro.completi, quotaStimata: registro.quotaStimata, margine: registro.margine, reale: reale.kcal };
  const kcal = n => numero(n, 0) + ' kcal', kg = n => numero(Math.abs(n), 2) + ' kg a settimana', minimoSettimane = parametro('settimaneTendenza').min, tolleranza = parametro('tolleranzaKcal');
  const propone = (tipo, campo, da, a, testo) => ({ tipo, campo, da, a, testo });
  const mantieni = tipo => propone(tipo, 'percorso.deficit', scritto, 0, tipo === 'pausa' ? 'Fai una pausa: mangia quanto consumi' : 'Passa al mantenimento: mangia quanto consumi');
  let incerta = false;
  const esito = (verdetto, testo, regola, chiave, { proposta = null, mancano = [], consigli = [] } = {}) => {
    // Nella norma il percorso propone il mantenimento, al posto di qualsiasi altro ritocco. Non quando si mangia troppo poco o il peso sale: lì c'è altro da dire.
    if (classe === 'normopeso' && d > 0 && !['sotto la soglia', 'in aumento'].includes(verdetto)) { proposta = mantieni('mantenimento'); testo += ' ' + avvisoPeso(classe, imc, d); consigli = []; }
    // Il piano di un professionista non si taglia da qui: decide chi lo ha scritto (contratto 55).
    const menoKcal = proposta && (proposta.tipo === 'deficit' ? proposta.a > d : proposta.tipo === 'fabbisogno' && proposta.a < f.kcal);
    if (menoKcal && typeof pianoDelProfessionista === 'function' && pianoDelProfessionista(datiAdesso)) { proposta = null; consigli = []; testo = testo.replace(' Il registro è completo: si può togliere un poco.', '') + ' Il piano in uso è di un professionista: prima di togliere kcal parlane con chi lo ha scritto.'; }
    const attesa = proposta ? attesaPer(dati, data, proposta, f) : { giorni: 0, pesate: 0 }, trattenuta = attesa.giorni > 0 || attesa.pesate > 0;
    if (trattenuta) {
      const manca = [attesa.giorni && conta(attesa.giorni, 'giorno', 'giorni'), attesa.pesate && conta(attesa.pesate, 'pesata', 'pesate')].filter(Boolean).join(' e ');
      testo += ' Il piano è cambiato da poco: aspetta ancora ' + manca + ' prima di ritoccarlo.';
      consigli = [];
    }
    return { verdetto, testo: testo.replace(/ {2,}/g, ' '), regola, fonte: fonteParametro(chiave), proposta: trattenuta ? null : proposta, consigli, attesa: attesa.giorni, attesaPesate: attesa.pesate, incerta, mancano, promemoria, avviso, numeri };
  };

  if (classe === 'sottopeso') return esito('sottopeso', avvisoPeso(classe, imc, d), 'Con un IMC sotto ' + numero(parametro('classiImc').sottopeso, 1) + ' non si toglie nulla.', 'classiImc', { proposta: scritto === 0 ? null : mantieni('mantenimento') });
  if (tappa.stato === 'non iniziato') return esito('non iniziato', 'Il percorso non è ancora partito.', 'Prima della partenza si resta al fabbisogno.', 'deficit');

  // Mangiare troppo poco viene prima di tutto, anche in pausa e anche se il peso manca.
  const minimo = sogliaMinima(dati, data);
  if (f && ultimi.completi >= parametro('giorniCompleti') && ultimi.media - ultimi.mediaExtra < minimo * (1 - tolleranza))
    return esito('sotto la soglia', 'Negli ultimi giorni hai registrato in media ' + kcal(ultimi.media) + ', meno del minimo. Torna alle kcal del piano: scendere ancora non aiuta.', 'Mai sotto la soglia minima, che per te è ' + kcal(minimo) + ' più l\'allenamento.', 'sogliaMinimaKcal');

  const traguardo = (dati.percorso || {}).traguardo;
  if (traguardo > 0 && attuale && attuale.valore <= traguardo && d > 0) return esito('traguardo', 'Sei arrivato al peso che avevi scelto, ' + numero(traguardo, 1) + ' kg. Ora si tratta di tenerlo.', 'Raggiunto il traguardo si torna al fabbisogno.', 'settimanePercorso', { proposta: mantieni('mantenimento') });

  const cicli = parametro('settimaneDeficit'), pause = parametro('settimanePausa');
  if (tappa.periodo === 'pausa' && d > 0) return esito('pausa', 'Settimana di pausa: si mangia al fabbisogno. Il peso può salire un poco, è soprattutto acqua.', 'Dopo ' + conta(cicli, 'settimana', 'settimane') + ' di deficit, ' + conta(pause, 'settimana', 'settimane') + ' al fabbisogno.', 'settimanePausa');

  const durata = peso.prima ? giorniFra(peso.prima, peso.ultima) : 0, mancano = [];
  if (!f) mancano.push('peso, altezza ed età nel profilo');
  if (peso.settimane.length < minimoSettimane) mancano.push('pesate in ' + minimoSettimane + ' settimane di questo ciclo (ora ' + peso.settimane.length + ')');
  else if (durata < parametro('giorniTendenza')) mancano.push('almeno ' + parametro('giorniTendenza') + ' giorni fra la prima e l\'ultima pesata');
  if (mancano.length) return esito('dati insufficienti', 'Dati insufficienti per un verdetto. Mancano: ' + mancano.join('; ') + '.', 'Il calo va a onde: servono almeno ' + minimoSettimane + ' settimane di pesate.', 'settimaneTendenza', { mancano });

  const calo = -peso.pendenza, caloMinimo = parametro('caloMinimo'), massimo = parametro('caloMassimo') * attuale.valore, taglio = parametro('taglio'), scrittoF = dati.profilo.fabbisogno || null;
  const alza = quanto => propone('fabbisogno', 'profilo.fabbisogno', scrittoF, Math.round(f.kcal + quanto), 'Alza il fabbisogno a ' + kcal(f.kcal + quanto));

  if (calo > massimo) {
    const nuovo = arrotonda(Math.max(limitiDeficit(dati, data).min, d - parametro('passoDeficit')));
    const acqua = tappa.settimanaPeriodo !== null && giorniFra(tappa.inizioCiclo, peso.prima) < 7 * parametro('settimaneAcqua') && giorniFra(tappa.inizioCiclo, data) < 7 * (parametro('settimaneAcqua') + parametro('settimaneTendenza').min - 1);
    return esito('troppo veloce', 'Il peso scende di ' + kg(calo) + ': è più del consigliato e la massa magra potrebbe risentirne.' + (acqua ? ' All\'inizio però una buona parte del calo è acqua: se ti senti bene puoi aspettare la prossima verifica.' : ''),
      'Il calo resta entro l\'' + quotaDetta(parametro('caloMassimo')) + ' del peso a settimana, per te ' + kg(massimo) + '. È un limite prudente: chi ha molto peso da perdere può scendere più in fretta.', 'caloMassimo',
      { proposta: nuovo > 0 && nuovo < d ? propone('deficit', 'percorso.deficit', scritto, nuovo, 'Porta il deficit da ' + quotaDetta(d) + ' a ' + quotaDetta(nuovo)) : alza(taglio.max) });
  }
  if (d === 0 && Math.abs(calo) < caloMinimo) return esito('mantenimento', 'Il peso è stabile: il mantenimento funziona. Non cambiare nulla.', 'Al mantenimento il peso si muove meno di ' + kg(caloMinimo) + '.', 'caloMinimo');
  if (d === 0 && calo > 0) return esito('mantenimento', 'Sei al mantenimento e il peso scende ancora, di ' + kg(calo) + ': il tuo fabbisogno è un poco più alto.', 'Al mantenimento il peso si muove meno di ' + kg(caloMinimo) + '.', 'caloMinimo',
    { proposta: alza(reale.kcal !== null && reale.plausibile ? traLimiti(reale.kcal - f.kcal, taglio) : taglio.min) });
  if (calo >= caloMinimo) return esito('in linea', 'Il peso scende di ' + kg(calo) + '. Il piano funziona: non cambiare nulla.', 'Fra ' + kg(caloMinimo) + ' e l\'' + quotaDetta(parametro('caloMassimo')) + ' del peso si continua così.', 'caloMinimo');

  // Il peso non scende: prima di togliere kcal si guarda il registro, poi la vita, poi il fabbisogno.
  const sale = calo <= -caloMinimo, comeVa = sale ? 'Il peso sale di ' + kg(calo) + '. ' : 'Il peso è quasi fermo. ', giorniSu7 = parametro('giorniCompleti');
  if (registro.quota < giorniSu7 / 7) return esito('controlla il registro', comeVa + 'Ma i giorni completi sono ' + registro.completi + ' su ' + registro.giorni + ': prima completa il registro.', 'Servono almeno ' + giorniSu7 + ' giorni completi su 7.', 'giorniCompleti', { mancano: ['giorni completi nel registro'] });
  if (troppeStime(registro)) {
    const misurata = quotaDetta(parametro('quotaMisurata').min), regola = 'Almeno il ' + misurata + ' delle kcal va misurato. Se non succede per due verifiche di fila si giudica lo stesso, dicendo quanto è incerto.';
    if (!stimeAncheUnaSettimanaFa(dati, data)) return esito('troppe stime', comeVa + 'Ma il ' + quotaDetta(registro.quotaStimata) + ' delle kcal è stimato: scrivi i valori dell\'etichetta o di una tabella per gli alimenti che usi di più. Se non riesci, alla prossima verifica si decide lo stesso.', regola, 'quotaMisurata', { mancano: ['valori da etichetta o da tabella'] });
    incerta = true;
  }
  const dubbio = incerta ? ' Il ' + quotaDetta(registro.quotaStimata) + ' delle kcal è stimato, quindi il giudizio è incerto: circa ' + kcal(registro.media * registro.margine) + ' al giorno in più o in meno.' : '';
  if (giudizioKcal(registro.media, registro.mediaObiettivo) === 'sopra') return esito('sopra l\'obiettivo', comeVa + 'Hai registrato in media ' + kcal(registro.media) + ' contro un obiettivo di ' + kcal(registro.mediaObiettivo) + ': il piano non va cambiato, va seguito.' + dubbio, 'Prima si rispetta l\'obiettivo, poi si giudica.', 'fasciaObiettivo');
  const caloVita = vita.settimane.length >= minimoSettimane ? vita.settimane[0].media - vita.settimane.at(-1).media : 0;
  if (!sale && caloVita >= parametro('caloVita')) return esito('la vita cala', 'Il peso è quasi fermo ma la vita è scesa di ' + numero(caloVita, 1) + ' cm: è probabile che tu stia perdendo grasso. Non cambiare nulla.', 'La sola bilancia non dice quale tessuto cambia.', 'caloVita');

  // Se dopo l'ultimo ritocco il peso ha ripreso a scendere, il ritocco funziona: la media del mese non lo mostra ancora.
  const verdetto = sale ? 'in aumento' : 'fermo', ultimo = ultimoRitocco(dati, data), dopo = ultimo && attesaTaglio(dati, data).pesate === 0 ? andamento(dati, 'peso', ultimo, data).pendenza : null;
  if (dopo !== null && -dopo >= caloMinimo) return esito(verdetto, comeVa + 'Dopo l\'ultimo ritocco però scende di ' + kg(dopo) + ': non togliere altro.' + dubbio, 'Prima di un altro taglio si guarda l\'effetto dell\'ultimo.', 'attesaTaglio');

  const attesa = parametro('attesaTaglio'), regola = 'Se il peso non varia si tolgono ' + taglio.min + '-' + taglio.max + ' kcal al giorno, non prima di ' + attesa.giorni + ' giorni e ' + attesa.pesate + ' pesate dall\'ultimo ritocco.';
  const con = (fabb, quota) => kcalConDeficit({ ...dati, profilo: { ...dati.profilo, fabbisogno: fabb } }, data, quota), adesso = con(scrittoF, d);
  if (reale.kcal !== null && reale.plausibile && reale.kcal < f.kcal * (1 - parametro('scartoFabbisogno'))) {
    // ci si avvicina a gradini: l'obiettivo non scende di più di un taglio per volta, e mai oltre la soglia o il tetto
    const nuovo = Math.ceil(Math.max(reale.kcal, f.kcal - taglio.max / (1 - d), Math.max(adesso.soglia, adesso.tetto) / (1 - d)));
    if (adesso.kcal - con(nuovo, d).kcal >= taglio.min) return esito(verdetto, comeVa + 'Dalle pesate sembra che tu consumi meno del previsto.' + dubbio, 'Il fabbisogno che risulta dalle pesate è circa ' + kcal(reale.kcal) + ', quello in uso ' + kcal(f.kcal) + '. ' + regola, 'taglio', { proposta: propone('fabbisogno', 'profilo.fabbisogno', scrittoF, nuovo, 'Porta il fabbisogno a ' + kcal(nuovo)) });
  }
  const nuovo = d > 0 ? Math.min(deficitMassimo, Math.floor((d + taglio.max / f.kcal) * 100 + 1e-9) / 100) : 0;
  if (adesso.kcal - con(scrittoF, nuovo).kcal >= taglio.min) return esito(verdetto, comeVa + 'Il registro è completo: si può togliere un poco.' + dubbio, regola, 'taglio', { proposta: propone('deficit', 'percorso.deficit', scritto, nuovo, 'Porta il deficit da ' + quotaDetta(d) + ' a ' + quotaDetta(nuovo)) });
  const daPoco = attesaTaglio(dati, data).giorni > 0;
  return esito(verdetto, comeVa + (daPoco ? (d > 0 && !sale ? '' : 'Prima si guarda l\'effetto dell\'ultimo cambio.') : 'Sei già vicino al limite: non togliere altro.') + dubbio, 'L\'obiettivo non scende sotto la soglia minima né oltre il ' + tettoDetto(dati, data) + ' in meno del fabbisogno calcolato.', 'deficit', {
    proposta: d > 0 && !sale ? mantieni('pausa') : null,
    consigli: daPoco ? [] : [d > 0 && 'Una o due settimane al fabbisogno, poi si riparte.', 'Controlla le porzioni: pesa per qualche giorno anche olio, condimenti e assaggi.', 'Muoviti di più: camminate e cardio contano.', 'Se resta così, parlane con un professionista.'].filter(Boolean)
  });
}

// La giornata in corso non pesa contro chi registra: conta solo quando è completa.
function ultimoGiornoChiuso(dati, data) { return totaleGiorno(dati, data).completo ? data : piuGiorni(data, -1); }
const troppeStime = registro => 1 - registro.quotaStimata < parametro('quotaMisurata').min;
// Una settimana fa la verifica aveva già abbastanza pesate e giorni, e si sarebbe fermata per lo stesso motivo?
function stimeAncheUnaSettimanaFa(dati, data) {
  const allora = piuGiorni(data, -7), { da } = finestraVerifica(dati, allora), peso = andamento(dati, 'peso', da, allora), registro = registroFra(dati, da, ultimoGiornoChiuso(dati, allora));
  return peso.settimane.length >= parametro('settimaneTendenza').min && giorniFra(peso.prima, peso.ultima) >= parametro('giorniTendenza') && registro.quota >= parametro('giorniCompleti') / 7 && troppeStime(registro);
}
// Quanto aspettare per una proposta: un taglio vuole giorni e pesate dopo l'ultimo ritocco, un allentamento solo qualche giorno, il ritorno al fabbisogno nulla.
// La pausa per peso fermo aspetta come un taglio: prima si guarda se l'ultimo ha funzionato.
function attesaPer(dati, data, { tipo, campo, da, a }, f) {
  if (tipo === 'mantenimento') return { giorni: 0, pesate: 0 };
  const allenta = campo === 'profilo.fabbisogno' ? a >= f.kcal : tipo === 'deficit' && a < (da ?? parametro('deficitPartenza'));
  if (!allenta) return attesaTaglio(dati, data);
  const ultimo = ultimoRitocco(dati, data);
  return { giorni: ultimo ? Math.max(0, parametro('giorniFraTagli').min - giorniFra(ultimo, data)) : 0, pesate: 0 };
}

// avvisoGiorniBassi(dati, data) -> { giorni: ['2026-12-24'], testo } o null     I giorni completi dell'ultima settimana molto sotto la soglia minima, anche con pasti saltati.
// Il primo dà un avviso gentile, dal secondo si ricorda anche che del rapporto con il cibo si può parlare con qualcuno.
function avvisoGiorniBassi(dati, data) {
  const fine = ultimoGiornoChiuso(dati, data);
  const giorni = Array.from({ length: 7 }, (_, i) => piuGiorni(fine, i - 6)).filter(g => { const t = totaleGiorno(dati, g); return t.completo && t.kcal < sogliaMinima(datiAllora(dati, g), g) * parametro('giornoBasso'); });
  if (!giorni.length || !fabbisogno(dati, data)) return null;
  const testo = giorni.length === 1 ? 'Un giorno di questa settimana è molto sotto il minimo. Se hai mangiato altro, segnalo; se no, non serve compensare: riprendi con i pasti di sempre.'
    : giorni.length + ' giorni di questa settimana sono molto sotto il minimo. Mangiare così poco non aiuta il percorso. Se il cibo o il peso ti danno ansia, parlane con un medico o con un professionista.';
  return { giorni, testo };
}

function promemoriaTappa(tappa, deficit, dati, data) {
  if (tappa.stato !== 'in corso') return [];
  const frasi = [], pesata = Object.keys(dati.giorni || {}).filter(g => dataValida(g) && g <= data && dati.giorni[g].peso > 0).sort().at(-1), { leggera, serieLeggere, fase } = tappa.allenamento;
  if (tappa.periodo === 'deficit' && tappa.allaPausa === 1 && deficit > 0) frasi.push('Dalla prossima settimana c\'è la pausa: si mangia al fabbisogno.');
  if (leggera) frasi.push('Settimana leggera in palestra: puoi fare ' + serieLeggere + ' serie invece di ' + fase.serie + '.');
  if (((tappa.settimana - 1) * 7) % parametro('giorniFoto') === 0) frasi.push('È il momento della foto: stesso posto, stessa luce.');
  if (giorniFra(pesata || dati.percorso.inizio, data) > parametro('giorniPesata')) frasi.push('È passata più di una settimana dall\'ultima pesata.');
  const ritorno = ultimoRitocco(dati, data), attesa = parametro('attesaTaglio').giorni, inSovrappeso = ['sovrappeso', 'obesità'].includes(limitiDeficit(dati, data).classe), { traguardo } = dati.percorso;
  if (deficit > 0 && tappa.settimana > parametro('settimanePercorso').max) frasi.push('Sei in percorso da più di ' + parametro('settimanePercorso').max + ' settimane: valuta un periodo di mantenimento.');
  if (deficit === 0 && inSovrappeso && ritorno && giorniFra(ritorno, data) >= attesa && !(traguardo > 0 && pesoAttuale(dati, data).valore <= traguardo)) frasi.push('Sei al fabbisogno da almeno ' + attesa + ' giorni: quando vuoi, puoi riprendere il deficit dalla Taratura.');
  return frasi;
}

// ---------- cambi e storico ----------
// Ciò che si può cambiare dalla Taratura: parola chiave -> parte dei dati che la contiene. La parola chiave è anche il campo "cosa" dello storico.
const VOCI_PERCORSO = { deficit: 'percorso', fabbisogno: 'profilo', extraAllenamento: 'percorso', sedute: 'percorso', inizio: 'percorso', esclusi: 'percorso', traguardo: 'percorso',
  sesso: 'profilo', eta: 'profilo', altezza: 'profilo', peso: 'profilo', attivita: 'profilo' };
const stessoValore = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// cambiaPercorso(dati, { deficit: 0.12, eta: 41 }, data) -> una copia dei dati con i valori nuovi e una riga per ognuno in percorso.modifiche.
// Se non cambia nulla restituisce i dati di partenza. Due ritocchi della stessa voce nello stesso giorno sono una decisione sola:
// resta la riga con il primo "da" e l'ultimo "a", e sparisce se si è tornati al valore di partenza.
function cambiaPercorso(dati, valori, data) {
  const cambiati = Object.entries(valori).filter(([cosa, a]) => VOCI_PERCORSO[cosa] && !stessoValore((dati[VOCI_PERCORSO[cosa]] || {})[cosa], a));
  if (!cambiati.length) return dati;
  const nuovi = { ...dati, profilo: { ...dati.profilo }, percorso: { ...dati.percorso } };
  let modifiche = [...(nuovi.percorso.modifiche || [])];
  for (const [cosa, a] of cambiati) {
    const ramo = nuovi[VOCI_PERCORSO[cosa]], oggi = modifiche.find(m => m.cosa === cosa && m.data === data), da = oggi ? oggi.da : ramo[cosa] ?? null;
    modifiche = modifiche.filter(m => m !== oggi);
    if (!stessoValore(da, a)) modifiche.push({ data, cosa, da, a });
    ramo[cosa] = a;
  }
  nuovi.percorso.modifiche = modifiche;
  return nuovi;
}

// datiAllora(dati, data) -> i dati con deficit, fabbisogno, extra, sedute e traguardo com'erano quel giorno, ricostruiti dallo storico.
// Così cambiare il piano oggi non riscrive i verdetti e gli obiettivi delle settimane passate.
function datiAllora(dati, data) {
  const dopo = ((dati.percorso || {}).modifiche || []).filter(m => m.data > data).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
  if (!dopo.length) return dati;
  const allora = { ...dati, profilo: { ...dati.profilo }, percorso: { ...dati.percorso, modifiche: dati.percorso.modifiche.filter(m => m.data <= data) } };
  for (const cosa of ['deficit', 'fabbisogno', 'extraAllenamento', 'sedute', 'traguardo']) {
    const prima = dopo.find(m => m.cosa === cosa);
    if (prima) allora[VOCI_PERCORSO[cosa]][cosa] = prima.da;
  }
  return allora;
}

// ultimoRitocco(dati, data) -> la data dell'ultimo cambio di deficit o fabbisogno fino a quel giorno, null se non ce ne sono
function ultimoRitocco(dati, data) {
  return ((dati.percorso || {}).modifiche || []).filter(m => ['deficit', 'fabbisogno'].includes(m.cosa) && m.data <= data).map(m => m.data).sort().at(-1) || null;
}
// attesaTaglio(dati, data) -> { giorni, pesate }     Che cosa manca prima di poter togliere altre kcal: giorni passati dall'ultimo ritocco e pesate fatte dopo. Zero e zero: si può.
function attesaTaglio(dati, data) {
  const ultimo = ultimoRitocco(dati, data), serve = parametro('attesaTaglio');
  if (!ultimo) return { giorni: 0, pesate: 0 };
  const dopo = Object.keys(dati.giorni || {}).filter(g => dataValida(g) && g > ultimo && g <= data && dati.giorni[g].peso > 0).length;
  return { giorni: Math.max(0, serve.giorni - giorniFra(ultimo, data)), pesate: Math.max(0, serve.pesate - dopo) };
}

// applicaProposta(dati, proposta, data) -> una copia dei dati con la proposta dentro; i dati di partenza non cambiano.
// Con la data la registra anche nello storico, con "proposta: true". Si chiama solo quando chi usa l'app tocca il pulsante che la accetta.
function applicaProposta(dati, proposta, data = null) {
  const ammessi = { 'percorso.deficit': ['percorso', 'deficit'], 'profilo.fabbisogno': ['profilo', 'fabbisogno'] }[proposta && proposta.campo];
  if (!ammessi) return dati;
  const [ramo, campo] = ammessi;
  if (data) {
    const nuovi = cambiaPercorso(dati, { [campo]: proposta.a }, data);
    return nuovi === dati ? dati : { ...nuovi, percorso: { ...nuovi.percorso, modifiche: nuovi.percorso.modifiche.map(m => m.data === data && m.cosa === campo ? { ...m, proposta: true } : m) } };
  }
  return { ...dati, [ramo]: { ...dati[ramo], [campo]: proposta.a } };
}

// fabbisognoProposto(dati) -> la data della proposta da cui viene il fabbisogno in uso; null se è calcolato o scritto a mano
function fabbisognoProposto(dati) {
  const ultima = ((dati.percorso || {}).modifiche || []).filter(m => m.cosa === 'fabbisogno').sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0).at(-1);
  return ultima && ultima.proposta && stessoValore(ultima.a, (dati.profilo || {}).fabbisogno) ? ultima.data : null;
}

// effettoDeficit(dati, 0.15, data) -> { kcal, quota, deficit, perdita, limitato, limite, sogliaMinima }     Che cosa comporta quel deficit in una settimana di deficit,
// senza l'allenamento. quota: quella che vale davvero, dentro i limiti di limitiDeficit; 0 = mantenimento. perdita: kg a settimana, stima dalle kcal per kg.
// Null se mancano i dati del profilo.
function effettoDeficit(dati, quota, data) {
  const f = fabbisogno(dati, data);
  if (!f) return null;
  const vera = quota <= 0 ? 0 : traLimiti(quota, limitiDeficit(dati, data)), conto = kcalConDeficit(dati, data, vera), deficit = Math.max(0, f.kcal - conto.kcal);
  return { kcal: conto.kcal, quota: vera, deficit, perdita: deficit * 7 / parametro('kcalPerKg'), limitato: conto.limite !== null, limite: conto.limite, sogliaMinima: conto.soglia };
}

// mediaMobile(dati, 'peso', da, a) -> [{ data, valore, media }], una voce per ogni misura.
// media: di quella misura e di quelle dei giorni prima, su una finestra di due settimane (giorniTendenza): con una pesata a settimana ne unisce due.
function mediaMobile(dati, misura, da, a) {
  const punti = Object.keys(dati.giorni || {}).filter(g => dataValida(g) && g <= a && dati.giorni[g][misura] > 0).sort().map(g => ({ data: g, valore: dati.giorni[g][misura] }));
  return punti.filter(p => p.data >= da).map(p => {
    const vicini = punti.filter(q => q.data <= p.data && giorniFra(q.data, p.data) < parametro('giorniTendenza'));
    return { ...p, media: vicini.reduce((s, q) => s + q.valore, 0) / vicini.length };
  });
}

// riassuntoTappa(dati, settimana, oggi) -> { settimana, lunedi, dal, domenica, quando, periodo, mantenimento, ciclo, fase, leggera, programmaFinito, peso, vita, registro, sedute, cardioMinuti, obiettivo, verifica }
//   dal: il lunedì, o il giorno della partenza nella prima tappa
//   quando: 'passata' | 'oggi' | 'futura'     registro: come registroFra sui giorni già chiusi della tappa     sedute: { svolte, previste }
//   obiettivo: kcal di un giorno senza allenamento, con il peso e il piano di adesso o di allora: lo stesso conto di obiettivoGiorno, soglia compresa
//   periodo: 'deficit' | 'pausa', secondo il ciclo     mantenimento: vero se il deficit scelto è 0, e allora il ciclo non conta
//   verifica: verificaSettimanale alla domenica della tappa, oppure a oggi; null se la tappa è futura. Null tutto se il percorso non ha una data d'inizio.
function riassuntoTappa(dati, settimana, oggi) {
  const inizio = (dati.percorso || {}).inizio;
  if (!dataValida(inizio)) return null;
  const lunedi = piuGiorni(lunediDi(inizio), 7 * (settimana - 1)), domenica = piuGiorni(lunedi, 6), corrente = lunediDi(oggi), dal = inizio > lunedi ? inizio : lunedi;
  const quando = lunedi < corrente ? 'passata' : lunedi > corrente || oggi < inizio ? 'futura' : 'oggi';
  const fine = quando === 'passata' ? domenica : oggi, allora = datiAllora(dati, fine), tappa = tappaCorrente(dati, domenica);
  const media = misura => { const s = andamento(dati, misura, lunedi, fine).settimane[0]; return s ? s.media : null; };
  const chiusi = quando === 'passata' || totaleGiorno(dati, fine).completo ? fine : piuGiorni(fine, -1), palestra = settimanaAllenamento(allora, domenica);
  const scelto = deficitScelto(allora, fine), conto = kcalConDeficit(allora, fine, tappa.periodo === 'pausa' ? 0 : scelto);
  return {
    settimana, lunedi, dal, domenica, quando, periodo: tappa.periodo, mantenimento: scelto === 0, ciclo: tappa.ciclo, fase: tappa.allenamento.fase, leggera: tappa.allenamento.leggera, programmaFinito: tappa.allenamento.stato === 'finito',
    peso: quando === 'futura' ? null : media('peso'), vita: quando === 'futura' ? null : media('vita'),
    registro: quando === 'futura' ? null : registroFra(dati, dal, chiusi),
    sedute: { svolte: palestra.svolte, previste: palestra.previste }, cardioMinuti: palestra.cardio.minuti,
    obiettivo: conto && conto.kcal, verifica: quando === 'futura' ? null : verificaSettimanale(dati, fine)
  };
}
