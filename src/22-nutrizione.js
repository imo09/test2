// NUTRIZIONE: calcoli su alimenti, combo, pasti, giorni e settimana. Funzioni pure: leggono i dati, non li cambiano, non toccano la pagina.
// Un "totale" ha sempre questa forma (numeri non arrotondati: li arrotonda chi li mostra):
// { kcal, p, c, g, fibre, sale, kcalStimate, quotaStimata, margineKcal, margine, incompleti: ['sale'], ignoti: ['id'] }
//   quotaStimata: parte delle kcal che viene da alimenti di fonte 'stima', da stime fisse e da voci libere, da 0 a 1. Etichetta e tabella sono dati misurati, con il loro margine.
//   margine: incertezza in più o in meno, da 0 a 1
//   incompleti: valori che sono solo una parte, perché a qualche voce mancano     ignoti: alimenti o combo non trovati
const NUTRIENTI = ['kcal', 'p', 'c', 'g', 'fibre', 'sale'];
const PASTI_GIORNO = ['colazione', 'spuntino1', 'pranzo', 'spuntino2', 'cena'];
const TIPI_COMBO = ['colazione', 'spuntino', 'pranzo', 'cena', 'libero'];
const REPARTI = ['frutta-verdura', 'carne-uova', 'latticini', 'cereali-pane', 'legumi', 'dispensa', 'dolci-frutta-secca', 'altro'];
const FONTI_ALIMENTO = ['etichetta', 'tabella', 'stima'];

const eNumero = n => typeof n === 'number' && Number.isFinite(n);

// ---------- totali ----------
function margineFonte(fonte) {
  return parametro({ etichetta: 'margineEtichetta', tabella: 'margineTabella' }[fonte] || 'margineStima');   // fonte mancante: vale come stima
}
function conQuote(t) {
  t.quotaStimata = t.kcal > 0 ? t.kcalStimate / t.kcal : 0;
  t.margine = t.kcal > 0 ? t.margineKcal / t.kcal : 0;
  return t;
}
function totaleVuoto() { return conQuote({ kcal: 0, p: 0, c: 0, g: 0, fibre: 0, sale: 0, kcalStimate: 0, margineKcal: 0, incompleti: [], ignoti: [] }); }

// Somma prudente: i margini si sommano, come se gli errori andassero tutti dalla stessa parte.
function sommaTotali(elenco) {
  const t = totaleVuoto();
  for (const x of elenco) {
    for (const k of [...NUTRIENTI, 'kcalStimate', 'margineKcal']) t[k] += x[k];
    for (const k of ['incompleti', 'ignoti']) t[k] = [...new Set([...t[k], ...x[k]])];
  }
  return conQuote(t);
}
function totaleDa(valori, fonte, fattore = 1) {
  const t = totaleVuoto();
  for (const k of NUTRIENTI) {
    const v = valori && valori[k];
    if (eNumero(v) && v >= 0 && eNumero(fattore) && fattore >= 0) t[k] = v * fattore; else t.incompleti.push(k);
  }
  t.margineKcal = t.kcal * margineFonte(fonte);
  if (!['etichetta', 'tabella'].includes(fonte)) t.kcalStimate = t.kcal;
  return conQuote(t);
}
function totaleIgnoto(id) { return { ...totaleVuoto(), incompleti: [...NUTRIENTI], ignoti: [id || '?'] }; }

// valoriAlimento(alimento, 150) -> totale per 150 grammi
function valoriAlimento(alimento, grammi) { return totaleDa(alimento.per100, alimento.fonte, eNumero(grammi) ? grammi / 100 : NaN); }

// Un alimento o una combo eliminati si trovano ancora: servono ai giorni già registrati.
function trovaRecord(elenco, id) { return (elenco || []).find(x => x.id === id) || null; }
function valoriDi(alimenti, id, grammi) {
  const a = trovaRecord(alimenti, id);
  return a ? valoriAlimento(a, grammi) : totaleIgnoto(id);
}

// totaleCombo(combo, dati.alimenti)     Se la combo ha una stima fissa vale quella, non gli ingredienti.
function totaleCombo(combo, alimenti) {
  if (combo.stima) return totaleDa(combo.stima, 'stima');
  if (!(combo.ingredienti || []).length) return totaleIgnoto(combo.id);
  return sommaTotali(combo.ingredienti.map(i => valoriDi(alimenti, i.alimento, i.grammi)));
}

function comboPrevista(dati, data, pasto) { return ((dati.settimana || {})[giornoSettimana(data)] || {})[pasto] || null; }

// totaleVoci(voci, dati.alimenti) -> totale di un pasto composto a mano. Una voce libera, senza alimento, è sempre una stima.
function totaleVoci(voci, alimenti) { return sommaTotali((voci || []).map(v => v.alimento ? valoriDi(alimenti, v.alimento, v.grammi) : totaleDa(v, 'stima'))); }

// I conti di un pasto con gli alimenti e le combo di adesso: { totale, nome, combo }
function contoPasto(dati, data, pasto, segno) {
  if (segno.stato === 'voci') {
    const voci = segno.voci || [], nomi = voci.map(v => v.alimento ? (trovaRecord(dati.alimenti, v.alimento) || {}).nome : v.nome).filter(Boolean);
    return { totale: voci.length ? totaleVoci(voci, dati.alimenti) : totaleIgnoto('voci'), nome: nomi.join(', ') || null, combo: null };
  }
  if (segno.stato === 'saltato') return { totale: totaleVuoto(), nome: null, combo: null };
  // 'piano' con dentro anche la combo: vale quella, così cambiare la settimana tipo non riscrive i giorni passati
  const id = segno.combo || (segno.stato === 'piano' ? comboPrevista(dati, data, pasto) : null), combo = trovaRecord(dati.combo, id);
  return { totale: combo ? totaleCombo(combo, dati.alimenti) : totaleIgnoto(id), nome: combo ? combo.nome : null, combo: id };
}

// ---------- la fotografia di un pasto ----------
// fotografaPasto(dati, data, pasto, { stato: 'combo', combo: id }) -> la registrazione completa da salvare, con dentro ciò che si è mangiato in quel momento:
//   { stato, combo, voci, nome, valori: { kcal, p, c, g, fibre, sale, kcalStimate, margineKcal, incompleti } }
// Un valore non dichiarato è null; "incompleti" c'è solo se qualche valore manca o è una somma parziale.
// Dopo, cambiare o eliminare la combo o gli alimenti non tocca più il giorno. Rifarla su un pasto già fotografato vuol dire segnarlo di nuovo, con i valori di adesso.
// 'saltato' non ha fotografia. Una combo che non si trova resta senza: non si fissa un pasto di cui non si sa nulla. Senza registrazione: null.
function fotografaPasto(dati, data, pasto, registrazione) {
  if (!registrazione) return null;
  const { nome: _n, valori: _v, ...segno } = registrazione;
  if (!['piano', 'combo', 'voci'].includes(segno.stato)) return segno;
  const { totale, nome, combo } = contoPasto(dati, data, pasto, segno);
  if (combo) segno.combo = combo;
  if (nome === null && totale.ignoti.length) return segno;
  const valori = Object.fromEntries(NUTRIENTI.map(k => [k, totale.incompleti.includes(k) && !totale[k] ? null : totale[k]]));
  Object.assign(valori, { kcalStimate: totale.kcalStimate, margineKcal: totale.margineKcal }, totale.incompleti.length && { incompleti: [...totale.incompleti] });
  return { ...segno, nome: nome || 'Pasto', valori };
}
const haFotografia = segno => !!segno && !!segno.valori && typeof segno.valori === 'object' && ['piano', 'combo', 'voci'].includes(segno.stato);
function totaleFotografato(valori) {
  const t = totaleVuoto(), buono = k => eNumero(valori[k]) && valori[k] >= 0, parziali = Array.isArray(valori.incompleti) ? valori.incompleti : [];
  for (const k of NUTRIENTI) { if (buono(k)) t[k] = valori[k]; if (!buono(k) || parziali.includes(k)) t.incompleti.push(k); }
  t.kcalStimate = buono('kcalStimate') ? Math.min(valori.kcalStimate, t.kcal) : t.kcal;   // se non è scritto vale la stima, il caso più prudente
  t.margineKcal = buono('margineKcal') ? valori.margineKcal : t.kcal * margineFonte('stima');
  return conQuote(t);
}

// totalePasto(dati, '2026-12-24', 'pranzo') -> totale più { stato, segnato, combo, nome, fotografato }
// stato: 'piano' | 'combo' | 'voci' | 'saltato' | 'assente' (non ancora segnato)     nome: quello di allora, se c'è la fotografia
// Con la fotografia valgono i suoi numeri; un pasto senza (segnato prima che ci fosse) si calcola con combo e alimenti di adesso.
function totalePasto(dati, data, pasto) {
  const segno = (((dati.giorni || {})[data] || {}).pasti || {})[pasto];
  const stato = segno && ['piano', 'combo', 'voci', 'saltato'].includes(segno.stato) ? segno.stato : 'assente';
  if (stato === 'assente') return { ...totaleVuoto(), stato, segnato: false, combo: null, nome: null, fotografato: false };
  if (haFotografia(segno)) return { ...totaleFotografato(segno.valori), stato, segnato: true, combo: segno.combo || null, nome: segno.nome || null, fotografato: true };
  const { totale, nome, combo } = contoPasto(dati, data, pasto, segno);
  return { ...totale, stato, segnato: true, combo, nome, fotografato: false };
}

// totaleGiorno(dati, data) -> totale più { pasti: { colazione: totale, ... }, segnati, completo }
// completo: cinque pasti segnati (anche saltati) e kcal note per tutti. Solo i giorni completi entrano nelle medie.
function totaleGiorno(dati, data) {
  const pasti = Object.fromEntries(PASTI_GIORNO.map(p => [p, totalePasto(dati, data, p)]));
  const t = sommaTotali(Object.values(pasti));
  const segnati = Object.values(pasti).filter(p => p.segnato).length;
  return { ...t, pasti, segnati, completo: segnati === PASTI_GIORNO.length && !t.incompleti.includes('kcal') };
}

// previstoGiorno(dati, data) -> totale di ciò che dice la settimana tipo, più { previsti: quanti pasti hanno una combo }
function previstoGiorno(dati, data) {
  const id = PASTI_GIORNO.map(p => comboPrevista(dati, data, p)).filter(Boolean);
  const t = sommaTotali(id.map(i => { const c = trovaRecord(dati.combo, i); return c ? totaleCombo(c, dati.alimenti) : totaleIgnoto(i); }));
  return { ...t, previsti: id.length };
}

// ---------- soglie ----------
// pesoRiferimento(140, 170) -> 72,25     Il peso su cui si contano i grammi per chilo: quello vero, ma non oltre il limite della norma per l'altezza
// (rapporto 25). Senza questo limite, a chi è in forte sovrappeso le soglie chiederebbero più kcal dell'obiettivo. Senza altezza: il peso.
function pesoRiferimento(peso, altezza) { return altezza > 0 ? Math.min(peso, parametro('classiImc').sovrappeso * (altezza / 100) ** 2) : peso; }
// soglieGiornaliere(80, { altezza: 175, obiettivo: 1733 }) -> { p: { min, max }, c, g, fibre: { min: 25 }, sale: { max: 5, avviso: 8 } }     Senza peso: null.
// Con l'obiettivo, i tre minimi ci stanno sempre dentro: se non bastano le kcal scende il minimo dei carboidrati.
function soglieGiornaliere(peso, { altezza = null, obiettivo = null } = {}) {
  if (!eNumero(peso) || peso <= 0) return null;
  const riferimento = pesoRiferimento(peso, altezza), k = parametro('kcalPerGrammo');
  const perKg = nome => ({ min: parametro(nome).min * riferimento, max: parametro(nome).max * riferimento });
  const p = perKg('proteine'), c = perKg('carboidrati'), g = perKg('grassi'), minimi = parametro('grassiMinimi');
  g.min = Math.max(g.min, minimi); g.max = Math.max(g.max, minimi);
  if (eNumero(obiettivo)) c.min = Math.max(0, Math.min(c.min, (obiettivo - p.min * k.p - g.min * k.g) / k.c));
  return { p, c, g, fibre: { ...parametro('fibre') }, sale: { ...parametro('sale'), avviso: parametro('saleMolto') } };
}

// La fascia attorno all'obiettivo, una sola per giorni, medie, settimana tipo e verifica: chi mangia come previsto non deve leggersi sempre "sotto".
// fasciaKcal(2000) -> { min: 1800, max: 2100 }     giudizioKcal(1850, 2000) -> 'sotto' | 'dentro' | 'sopra'
function fasciaKcal(obiettivo) { const { sotto, sopra } = parametro('fasciaObiettivo'); return { min: obiettivo * (1 - sotto), max: obiettivo * (1 + sopra) }; }
function giudizioKcal(kcal, obiettivo) { const { min, max } = fasciaKcal(obiettivo); return kcal < min ? 'sotto' : kcal > max ? 'sopra' : 'dentro'; }

// confrontaSoglie(totale, soglie, { obiettivo: 1800, parziale: true }) -> { kcal, p, c, g, fibre, sale }, ognuno { valore, min, max, stato }
// stato: 'sotto' | 'dentro' | 'avviso' (solo sale) | 'sopra' | 'incompleto' (manca un dato e non si può dire) | 'in corso' (giornata non finita)
function confrontaSoglie(totale, soglie, { obiettivo = null, parziale = false } = {}) {
  const limiti = { ...soglie };
  if (eNumero(obiettivo)) limiti.kcal = fasciaKcal(obiettivo);
  const esito = {};
  for (const k of NUTRIENTI.filter(n => limiti[n])) {
    const l = limiti[k], v = totale[k];
    const agio = { p: 'tolleranzaMacro', c: 'tolleranzaMacro', g: 'tolleranzaMacro', fibre: 'tolleranzaFibre' }[k];
    const tolleranza = agio ? parametro(agio) : 0;
    let stato = 'dentro';
    if (eNumero(l.avviso) && v > l.avviso) stato = 'sopra';
    else if (eNumero(l.max) && v > l.max + tolleranza) stato = eNumero(l.avviso) ? 'avviso' : 'sopra';
    else if (totale.incompleti.includes(k)) stato = 'incompleto';
    else if (eNumero(l.min) && v < l.min - tolleranza) stato = parziale ? 'in corso' : 'sotto';
    esito[k] = { valore: v, min: l.min ?? null, max: l.max ?? null, stato };
  }
  return esito;
}

// ---------- settimana ----------
// bilancioSettimana(dati, data) -> { lunedi, domenica, giorni: [7], previsto, registrato, giorniCompleti, mediaRegistrata, differenza, misuraSufficiente }
//   previsto: totale dei 7 giorni della settimana tipo     registrato: totale dei soli giorni completi
//   mediaRegistrata: kcal al giorno nei giorni completi, null se non ce ne sono
//   differenza: registrato meno previsto negli stessi giorni completi, null se non ce ne sono
//   misuraSufficiente: la parte non stimata raggiunge la quota minima
function bilancioSettimana(dati, data) {
  const lunedi = lunediDi(data);
  const giorni = GIORNI_SETTIMANA.map((nome, i) => {
    const d = piuGiorni(lunedi, i);
    return { nome, data: d, previsto: previstoGiorno(dati, d), registrato: totaleGiorno(dati, d) };
  }).map(g => ({ ...g, completo: g.registrato.completo, segnati: g.registrato.segnati }));
  const completi = giorni.filter(g => g.completo), registrato = sommaTotali(completi.map(g => g.registrato));
  const n = completi.length;
  return {
    lunedi, domenica: piuGiorni(lunedi, 6), giorni, giorniCompleti: n, registrato,
    previsto: sommaTotali(giorni.map(g => g.previsto)),
    mediaRegistrata: n ? registrato.kcal / n : null,
    differenza: n ? registrato.kcal - sommaTotali(completi.map(g => g.previsto)).kcal : null,
    misuraSufficiente: n > 0 && 1 - registrato.quotaStimata >= parametro('quotaMisurata').min
  };
}

// settimanaTipo(dati, data) -> { giorni: [7], contati, giorniPieni, pastiVuoti, media, obiettivo, differenza, stato, quotaStimata, margineKcal }
// Guarda il piano, non il registro. Ogni giorno: { nome, data, prima, previsto, pieno, allenamento, obiettivo, stati }
//   prima: vero se viene prima della partenza del percorso. Una settimana iniziata a metà conta solo i giorni dalla partenza (contati); se vengono tutti prima, o nessuno
//   dei contati è pieno, contano tutti
//   allenamento e obiettivo: gli stessi di obiettivoGiorno per quella data, così tutte le schermate dicono lo stesso numero
//   pieno: cinque pasti scelti, con kcal note     media, obiettivo, differenza, margineKcal: kcal al giorno nei soli giorni pieni, null se non ce ne sono
//   obiettivo, stati e differenza sono null se il profilo è incompleto     stato: 'sotto' | 'dentro' | 'sopra', con la fascia attorno all'obiettivo
function settimanaTipo(dati, data) {
  const lunedi = lunediDi(data), soglie = soglieDelGiorno(dati, data);
  const giorni = GIORNI_SETTIMANA.map((nome, i) => {
    const d = piuGiorni(lunedi, i), previsto = previstoGiorno(dati, d), o = obiettivoGiorno(dati, d);
    const pieno = previsto.previsti === PASTI_GIORNO.length && !previsto.incompleti.includes('kcal');
    const obiettivo = o && o.kcal, allenamento = o ? o.allenamento : allenamentoDelGiorno(dati, d).allenamento;
    return { nome, data: d, prima: !!o && o.prima, previsto, pieno, allenamento, obiettivo, stati: o && soglie ? confrontaSoglie(previsto, soglie, { obiettivo, parziale: !pieno }) : null };
  });
  const dopo = giorni.filter(g => !g.prima), buoni = dopo.some(g => g.pieno) ? dopo : giorni, pieni = buoni.filter(g => g.pieno), n = pieni.length, t = sommaTotali(pieni.map(g => g.previsto));
  const media = n ? t.kcal / n : null, obiettivo = n && pieni.every(g => g.obiettivo) ? pieni.reduce((s, g) => s + g.obiettivo, 0) / n : null, differenza = obiettivo === null ? null : media - obiettivo;
  return {
    giorni, contati: buoni.length, giorniPieni: n, pastiVuoti: giorni.reduce((s, g) => s + PASTI_GIORNO.length - g.previsto.previsti, 0), media, obiettivo, differenza,
    stato: differenza === null ? null : giudizioKcal(media, obiettivo),
    quotaStimata: t.quotaStimata, margineKcal: n ? t.margineKcal / n : null
  };
}

// settimanaPiena(dati, data) -> la data su cui giudicare una settimana tipo per intero: questa, oppure la prima tutta dentro il percorso
function settimanaPiena(dati, data) {
  const { inizio } = dati.percorso || {}, lunedi = lunediDi(data);
  return !dataValida(inizio) || inizio <= lunedi ? data : lunediDi(inizio) === inizio ? inizio : piuGiorni(lunediDi(inizio), 7);
}

// ---------- proposte ----------
function comboEsclusa(combo, alimenti, esclusi = []) {
  return (combo.ingredienti || []).some(i => ((trovaRecord(alimenti, i.alimento) || {}).tag || []).some(t => esclusi.includes(t)));
}
// comboProponibili(dati, 'spuntino1') -> le combo adatte a quel pasto, senza le eliminate e senza gli alimenti esclusi dal percorso.
// Pranzo e cena accettano anche il tipo 'libero'.
function comboProponibili(dati, pasto) {
  const tipi = { colazione: ['colazione'], spuntino1: ['spuntino'], spuntino2: ['spuntino'], pranzo: ['pranzo', 'libero'], cena: ['cena', 'libero'] }[pasto] || [];
  return (dati.combo || []).filter(c => !c.eliminato && tipi.includes(c.tipo) && !comboEsclusa(c, dati.alimenti, (dati.percorso || {}).esclusi));
}

// ---------- controlli in ingresso ----------
// Ogni controllo restituisce un elenco di problemi { campo, livello, testo }: 'errore' impedisce di salvare, 'avviso' chiede uno sguardo.
function kcalDaMacro(v) {
  const k = parametro('kcalPerGrammo'), n = x => eNumero(x) ? x : 0;
  return n(v.p) * k.p + n(v.c) * k.c + n(v.g) * k.g + n(v.fibre) * parametro('kcalFibre');
}
function kcalVicine(kcal, attese) { return Math.abs(kcal - attese) <= Math.max(attese * parametro('scartoKcal'), parametro('scartoKcalMinimo')); }
function controllaKcal(v, campo) {
  if (!['kcal', 'p', 'c', 'g'].every(k => eNumero(v[k]))) return [];
  const attese = kcalDaMacro(v);
  if (kcalVicine(v.kcal, attese)) return [];
  const kj = kcalVicine(v.kcal * parametro('kcalPerKj'), attese);
  return [{ campo, livello: 'avviso', testo: kj ? 'Sembrano chilojoule: in kcal sarebbero circa ' + numero(v.kcal * parametro('kcalPerKj'), 0)
    : 'Dai macronutrienti risultano circa ' + numero(attese, 0) + ' kcal, qui ce ne sono ' + numero(v.kcal, 0) }];
}
function controllaValori(v, prefisso) {
  const problemi = [], nomi = { kcal: 'le kcal', p: 'le proteine', c: 'i carboidrati', g: 'i grassi', fibre: 'le fibre', sale: 'il sale' };
  for (const k of NUTRIENTI) {
    const x = (v || {})[k], campo = prefisso + k;
    if (x === undefined || x === null || x === '') problemi.push({ campo, livello: ['fibre', 'sale'].includes(k) ? 'avviso' : 'errore', testo: 'Mancano ' + nomi[k] });
    else if (!eNumero(x) || x < 0) problemi.push({ campo, livello: 'errore', testo: 'Serve un numero, zero o più' });
  }
  for (const p of problemi) if (p.testo === 'Mancano il sale') p.testo = 'Manca il sale';
  return problemi;
}
const nomeUguale = (a, b) => [a, b].map(x => String(x || '').trim().toLowerCase().replace(/\s+/g, ' ')).every((x, i, t) => x && x === t[0]);

// controllaAlimento(alimento, dati.alimenti)     Un elemento con lo stesso id è lo stesso alimento, non un doppione.
function controllaAlimento(alimento, esistenti = []) {
  const a = alimento || {}, v = a.per100 || {}, problemi = [];
  const dice = (campo, livello, testo) => problemi.push({ campo, livello, testo });
  if (!String(a.nome || '').trim()) dice('nome', 'errore', 'Manca il nome');
  problemi.push(...controllaValori(v, 'per100.'));
  // Nessun cibo passa le kcal dei grassi puri: oltre, il valore è letto male o è in chilojoule
  const massime = parametro('kcalMassime');
  if (eNumero(v.kcal) && v.kcal > massime) dice('per100.kcal', 'errore', 'Più di ' + numero(massime, 0) + ' kcal per 100 g non è possibile' + (controllaKcal(v, '').some(p => /chilojoule/.test(p.testo)) ? ': sembrano chilojoule, in kcal sarebbero circa ' + numero(v.kcal * parametro('kcalPerKj'), 0) : ''));
  // Alcune tabelle contano le fibre dentro i carboidrati: se così i conti tornano è un avviso, non un errore.
  const somma = nutrienti => nutrienti.reduce((s, k) => s + (eNumero(v[k]) ? v[k] : 0), 0), limite = 100 + parametro('tolleranzaSomma');
  const separate = somma(['p', 'c', 'g', 'fibre', 'sale']), insieme = separate - Math.min(somma(['c']), somma(['fibre']));
  if (insieme > limite) dice('per100', 'errore', 'In 100 grammi ce ne sono ' + numero(insieme, 1) + ': i valori sono forse per porzione');
  else if (separate > limite) dice('per100.c', 'avviso', 'I carboidrati comprendono forse le fibre: in etichetta di solito sono separati');
  else if (!(v.kcal > massime)) problemi.push(...controllaKcal(v, 'per100.kcal'));
  if (!eNumero(a.porzione) || a.porzione <= 0) dice('porzione', 'errore', 'La porzione è in grammi, più di zero');
  if (a.unita && !String(a.unita.nome || '').trim()) dice('unita.nome', 'errore', 'Manca il nome dell\'unità, per esempio fetta');
  if (a.unita && (!eNumero(a.unita.grammi) || a.unita.grammi <= 0)) dice('unita.grammi', 'errore', 'Quanti grammi pesa una unità?');
  if (!FONTI_ALIMENTO.includes(a.fonte)) dice('fonte', 'avviso', 'Fonte non indicata: vale come stima');
  if (!REPARTI.includes(a.reparto)) dice('reparto', 'avviso', 'Reparto non riconosciuto: vale come altro');
  const doppio = esistenti.find(x => !x.eliminato && x.id !== a.id && nomeUguale(x.nome, a.nome) && (String(x.marca || '').trim().toLowerCase() === String(a.marca || '').trim().toLowerCase()));
  if (doppio) dice('nome', 'avviso', 'C\'è già un alimento con questo nome');
  return problemi;
}

const improntaCombo = c => (c.ingredienti || []).map(i => i.alimento + ':' + i.grammi).sort().join('|');
// controllaCombo(combo, dati.alimenti, dati.combo, dati.percorso.esclusi)
function controllaCombo(combo, alimenti = [], esistenti = [], esclusi = []) {
  const c = combo || {}, ing = c.ingredienti || [], problemi = [];
  const dice = (campo, livello, testo) => problemi.push({ campo, livello, testo });
  if (!String(c.nome || '').trim()) dice('nome', 'errore', 'Manca il nome');
  if (!TIPI_COMBO.includes(c.tipo)) dice('tipo', 'errore', 'Scegli il tipo di pasto');
  if (!ing.length && !c.stima) dice('ingredienti', 'errore', 'Serve almeno un ingrediente o una stima');
  if (ing.length && c.stima) dice('stima', 'avviso', 'C\'è una stima fissa: gli ingredienti non contano nel totale');
  if (c.stima) problemi.push(...controllaValori(c.stima, 'stima.'), ...controllaKcal(c.stima, 'stima.kcal'));
  ing.forEach((x, i) => {
    const campo = 'ingredienti.' + i, a = trovaRecord(alimenti, x.alimento);
    // un alimento eliminato resta nelle combo che lo usavano: lì è un avviso, in una combo nuova è un errore
    if (a && a.eliminato && esistenti.some(y => !y.eliminato && (y.ingredienti || []).some(z => z.alimento === x.alimento))) dice(campo, 'avviso', 'Alimento tolto dall\'elenco: i suoi valori restano qui');
    else if (!a || a.eliminato) dice(campo, 'errore', 'Alimento non trovato');
    if (!eNumero(x.grammi) || x.grammi <= 0) dice(campo, 'errore', 'La quantità è in grammi, più di zero');
    if (ing.findIndex(y => y.alimento === x.alimento) < i) dice(campo, 'avviso', 'Alimento ripetuto nella stessa combo');
  });
  if (comboEsclusa(c, alimenti, esclusi)) dice('ingredienti', 'avviso', 'Contiene un alimento escluso dal percorso');
  const altre = esistenti.filter(x => !x.eliminato && x.id !== c.id);
  if (altre.some(x => nomeUguale(x.nome, c.nome))) dice('nome', 'avviso', 'C\'è già una combo con questo nome');
  else if (ing.length && altre.some(x => improntaCombo(x) === improntaCombo(c))) dice('ingredienti', 'avviso', 'C\'è già una combo con gli stessi ingredienti');
  return problemi;
}

// controllaImportazione({ alimenti, combo }, dati) -> { alimenti: [{ id, nome, problemi }], combo: [...], errori, avvisi }
// Restano solo gli elementi con qualcosa da dire. I doppioni si cercano anche dentro il file che arriva.
function controllaImportazione(arrivo, dati = {}) {
  const alimenti = (arrivo.alimenti || []).filter(a => !a.eliminato), combo = (arrivo.combo || []).filter(c => !c.eliminato);
  const insieme = (nuovi, vecchi = []) => [...nuovi, ...vecchi.filter(v => !nuovi.some(n => n.id === v.id))];
  const tuttiAlimenti = insieme(alimenti, dati.alimenti), tutteCombo = insieme(combo, dati.combo);
  const esito = (elenco, prova) => elenco.map(x => {
    const problemi = prova(x);
    if (!x.id) problemi.push({ campo: 'id', livello: 'errore', testo: 'Manca il codice dell\'elemento' });
    else if (elenco.filter(y => y.id === x.id).length > 1) problemi.push({ campo: 'id', livello: 'errore', testo: 'Lo stesso codice compare due volte nel file' });
    return { id: x.id, nome: x.nome, problemi };
  }).filter(x => x.problemi.length);
  const r = {
    alimenti: esito(alimenti, a => controllaAlimento(a, tuttiAlimenti)),
    combo: esito(combo, c => controllaCombo(c, tuttiAlimenti, tutteCombo, (dati.percorso || {}).esclusi))
  };
  const quanti = livello => [...r.alimenti, ...r.combo].reduce((n, x) => n + x.problemi.filter(p => p.livello === livello).length, 0);
  return { ...r, errori: quanti('errore'), avvisi: quanti('avviso') };
}
