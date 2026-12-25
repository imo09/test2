// ALLENAMENTO: modelli di seduta, programma di 12 settimane, progressione, riassunti. Funzioni pure, non toccano la pagina.
// Le tenute (plank, side-plank) usano gli stessi campi delle ripetizioni, ma ripMin, ripMax e rip sono SECONDI.
const COMPOSIZIONE_SEDUTE = [
  { id: 'seduta-a', nome: 'Seduta A', esercizi: ['squat-manubrio', 'panca-manubri', 'lat-machine', 'hip-thrust', 'alzate-laterali', 'curl-manubri', 'plank'] },
  { id: 'seduta-b', nome: 'Seduta B', esercizi: ['affondo', 'rematore-manubrio', 'lento-avanti-manubri', 'pulley-basso', 'extrarotazioni', 'push-down', 'side-plank'] }
];
const ESERCIZI_A_TENUTA = ['plank', 'side-plank'];
function eTenuta(esercizio) { return ESERCIZI_A_TENUTA.includes(esercizio); }

// ---------- programma ----------
// numeroSettimana('2026-12-30', '2027-01-04') -> 2     Settimane di calendario: la prima è quella che contiene la data d'inizio.
function numeroSettimana(inizio, data) { return giorniFra(lunediDi(inizio), lunediDi(data)) / 7 + 1; }

// numeriFase(6) -> { chiave, nome, da, a, serie, ripMin, ripMax, riserva, recupero, sedute, cardio: { min, max }, fonte }     Oltre la 12 resta l'ultima fase.
function numeriFase(settimana) {
  const n = Math.min(Math.max(1, settimana), parametro('settimaneProgramma'));
  const chiave = FASI_PROGRAMMA.find(k => n >= parametro(k).da && n <= parametro(k).a);
  return { chiave, ...parametro(chiave), recupero: parametro('recupero'), fonte: fonteParametro(chiave) };
}

// faseProgramma(percorso.inizio, data) -> { stato, settimana, totale, fase, leggera, serieLeggere }
// stato: 'senza data' | 'non iniziato' | 'in corso' | 'finito'
// leggera: settimana in cui si propone di fare meno serie (serieLeggere). È una proposta: fase.serie non cambia.
function faseProgramma(inizio, data) {
  const totale = parametro('settimaneProgramma');
  const vuota = stato => ({ stato, settimana: null, totale, fase: numeriFase(1), leggera: false, serieLeggere: null });
  if (!dataValida(inizio) || !dataValida(data)) return vuota('senza data');
  if (giorniFra(inizio, data) < 0) return vuota('non iniziato');
  const settimana = numeroSettimana(inizio, data), fase = numeriFase(settimana), leggera = settimana === parametro('settimanaLeggera');
  return { stato: settimana > totale ? 'finito' : 'in corso', settimana, totale, fase, leggera, serieLeggere: leggera ? Math.ceil(fase.serie * parametro('quotaLeggera')) : null };
}

// modelliSeduta(1) -> [seduta A, seduta B] nella forma di dati.sedute, con i numeri della fase di quella settimana
// Con dati.sedute gli esercizi sono quelli scelti da chi usa l'app; i numeri vengono sempre dalla fase.
function modelliSeduta(settimana = 1, sedute = []) {
  return COMPOSIZIONE_SEDUTE.map(s => ({ id: s.id, nome: s.nome, modificato: 1, esercizi: eserciziSeduta(sedute, s.id).map(id => modelloEsercizio(id, settimana)) }));
}
// modelloEsercizio('plank', 1) -> { esercizio, serie, ripMin, ripMax, riserva, recupero }: che cosa chiede la fase a un esercizio qualsiasi
function modelloEsercizio(esercizio, settimana = 1) {
  const f = numeriFase(settimana), t = parametro('tenuta'), tenuta = eTenuta(esercizio);
  return { esercizio, serie: f.serie, ripMin: tenuta ? t.min : f.ripMin, ripMax: tenuta ? t.max : f.ripMax, riserva: f.riserva, recupero: f.recupero };
}

// ---------- sedute modificate ----------
// Il record di una seduta in dati.sedute: { id, nome, esercizi, versioni: [{ data, esercizi: [id, ...] }], modificato }. Vale quando modificato > 1:
// a 1 è ancora quella di partenza. Cambiandola, la composizione di prima entra fra le versioni: niente si perde.
const partenzaSeduta = id => (COMPOSIZIONE_SEDUTE.find(s => s.id === id) || { esercizi: [] }).esercizi;
const conosciuto = id => typeof ESERCIZI === 'undefined' || Object.hasOwn(ESERCIZI, id);
const idEsercizi = elenco => (elenco || []).map(e => typeof e === 'string' ? e : e && e.esercizio).filter((id, i, tutti) => typeof id === 'string' && tutti.indexOf(id) === i);
// eserciziSeduta(dati.sedute, 'seduta-a') -> gli id, nell'ordine in cui si fanno. Un esercizio che il catalogo non ha si salta; se non ne resta nessuno vale la partenza.
function eserciziSeduta(sedute, id) {
  const r = (sedute || []).find(s => s.id === id && !s.eliminato), suoi = r && r.modificato > 1 ? idEsercizi(r.esercizi).filter(conosciuto) : [];
  return suoi.length ? suoi : [...partenzaSeduta(id)];
}
function sedutaCambiata(sedute, id) { return eserciziSeduta(sedute, id).join() !== partenzaSeduta(id).join(); }
// cambiaSeduta(dati.sedute, 'seduta-a', ['plank', ...], data) -> l'elenco nuovo delle sedute. Rimettere la partenza è un cambio come gli altri.
function cambiaSeduta(sedute, id, esercizi, data, adesso = Date.now()) {
  const ora = eserciziSeduta(sedute, id), nuovi = idEsercizi(esercizi), r = (sedute || []).find(s => s.id === id) || {};
  if (!nuovi.length || nuovi.join() === ora.join()) return sedute;
  const versioni = unisciVersioni(id, nuovi, r.versioni, [{ data, esercizi: ora }]);
  const record = { ...r, id, nome: r.nome || (COMPOSIZIONE_SEDUTE.find(s => s.id === id) || { nome: id }).nome, esercizi: nuovi.map(e => modelloEsercizio(e)), versioni, modificato: Math.max(adesso, (r.modificato || 0) + 1) };
  delete record.eliminato;
  return [...(sedute || []).filter(s => s.id !== id), record].sort((a, b) => a.id < b.id ? -1 : 1);
}
// Le versioni di prima, senza doppioni, senza la partenza (c'è sempre) e senza quella in uso; dalla più recente. Lo stesso insieme dà sempre lo stesso
// elenco, su qualunque dispositivo.
function unisciVersioni(id, inUso, ...elenchi) {
  const viste = new Map();
  for (const v of elenchi.flat()) {
    if (!v || !dataValida(v.data)) continue;
    const esercizi = idEsercizi(v.esercizi), chiave = esercizi.join();
    if (!chiave || chiave === partenzaSeduta(id).join() || chiave === inUso.join()) continue;
    if (!viste.has(chiave) || viste.get(chiave).data < v.data) viste.set(chiave, { data: v.data, esercizi });
  }
  return [...viste.values()].sort((a, b) => a.data !== b.data ? (a.data < b.data ? 1 : -1) : a.esercizi.join() < b.esercizi.join() ? -1 : 1);
}
// unisciSedute(insieme, miei, altri): dopo l'unione vale la seduta più recente; quella dell'altro dispositivo, se diversa, resta fra le versioni.
function unisciSedute(insieme, miei, altri) {
  return insieme.map(s => {
    const lati = [miei, altri].map(l => (l || []).find(x => x.id === s.id)).filter(x => x && x.modificato > 1);
    if (!lati.length) return s;
    const versioni = unisciVersioni(s.id, idEsercizi(s.esercizi), ...lati.map(l => l.versioni || []), lati.map(l => ({ data: giorno(l.modificato), esercizi: l.esercizi })));
    return versioni.length || s.versioni ? { ...s, versioni } : s;
  });
}

// calendarioSedute(3, 1) -> { giorni: [{ giorno: 'lun', seduta: 'seduta-a' }, ...], avviso }
// Con 3 sedute si alternano A-B-A e B-A-B, con 2 e 4 ogni settimana A-B oppure A-B-A-B. Fuori da 2-4 si prende il valore più vicino.
// Mai più sedute di quante ne prevede la fase: la quarta entra dalla nona settimana. Fino ad allora chi ne ha scelte 4 ne trova 3, e l'avviso lo dice.
function calendarioSedute(sedute, settimana = 1) {
  const limiti = parametro('sedutePerSettimana'), diFase = numeriFase(settimana).sedute;
  const scelte = Math.min(limiti.max, Math.max(limiti.min, Math.round(sedute) || parametro('faseRiadattamento1').sedute)), n = Math.min(scelte, diFase);
  const partenza = (Math.max(1, settimana) - 1) * n;
  const giorni = parametro('giorniSedute')[n].map((g, i) => ({ giorno: g, seduta: COMPOSIZIONE_SEDUTE[(partenza + i) % COMPOSIZIONE_SEDUTE.length].id }));
  const da = FASI_PROGRAMMA.map(parametro).find(f => f.sedute >= scelte);
  return { giorni, avviso: scelte > n ? 'Per ora il programma ne prevede ' + n + ' a settimana: la quarta entra dalla settimana ' + da.da : '' };
}

// ---------- diario ----------
function diarioAllenamenti(dati) { return (dati.allenamenti || []).filter(a => !a.eliminato && dataValida(a.data)).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : (a.modificato || 0) - (b.modificato || 0)); }
const conSerie = a => (a.serie || []).length > 0;
// La seduta libera raccoglie le serie segnate una alla volta, fuori dal programma: sta nel diario e conta per i carichi, non per la settimana,
// per la seduta che tocca e per le kcal del giorno. Se chi usa l'app dice che vale come A o B, diventa una seduta come le altre.
const SEDUTA_LIBERA = 'libera';
const delProgramma = a => conSerie(a) && a.seduta !== SEDUTA_LIBERA;

// prossimaSeduta(dati) -> 'seduta-b'     Quella dopo l'ultima svolta; la prima volta la A.
function prossimaSeduta(dati) {
  const ultima = diarioAllenamenti(dati).filter(delProgramma).at(-1), sedute = COMPOSIZIONE_SEDUTE.map(s => s.id);
  return sedute[(sedute.indexOf(ultima && ultima.seduta) + 1) % sedute.length];
}

// giornoAllenamento(dati, data): vero se quel giorno ci si è allenati davvero, cioè se è segnato o se nel diario c'è una seduta con serie.
// Per l'obiettivo serve allenamentoDelGiorno, che conosce anche il calendario.
function giornoAllenamento(dati, data) {
  return ((dati.giorni || {})[data] || {}).allenamento === true || diarioAllenamenti(dati).some(a => a.data === data && delProgramma(a));
}

// allenamentoDelGiorno(dati, data) -> { allenamento, origine: 'registro' | 'calendario' }     Decide se l'obiettivo del giorno comprende le kcal in più.
// Se nel giorno è scritto vero o falso vale quello; altrimenti decide pianoSettimana: seduta svolta quel giorno, oppure in calendario.
// Un giorno di cui non si è detto nulla ha allenamento null o assente, non false.
function allenamentoDelGiorno(dati, data) {
  const scritto = ((dati.giorni || {})[data] || {}).allenamento;
  if (typeof scritto === 'boolean') return { allenamento: scritto, origine: 'registro' };
  return { allenamento: pianoSettimana(dati, data).voci.some(v => v.data === data), origine: 'calendario' };
}

// ---------- carichi ----------
// storiciEsercizi(dati) -> Map: id -> i giorni in cui lo si è fatto, dal più vecchio. Una lettura sola del diario per tutto il catalogo.
// Un giorno: { data, serie, carico, rip, ripMax, volume, allenamenti }     carico: il più alto del giorno, null senza peso
// rip: le ripetizioni (o i secondi) dell'ultima serie a quel carico     ripMax: le più alte a quel carico     allenamenti: gli id nel diario
function storiciEsercizi(dati, solo = null) {
  const tutti = new Map();
  for (const a of diarioAllenamenti(dati)) for (const s of a.serie || []) {
    if (solo && s.esercizio !== solo || !eNumero(s.rip)) continue;
    if (!tutti.has(s.esercizio)) tutti.set(s.esercizio, []);
    const giorni = tutti.get(s.esercizio);
    if (!giorni.length || giorni.at(-1).data !== a.data) giorni.push({ data: a.data, serie: [], allenamenti: [] });
    giorni.at(-1).serie.push(s);
    if (!giorni.at(-1).allenamenti.includes(a.id)) giorni.at(-1).allenamenti.push(a.id);
  }
  for (const giorni of tutti.values()) for (const g of giorni) {
    const kg = s => eNumero(s.carico) ? s.carico : 0, alto = Math.max(0, ...g.serie.map(kg)), sue = g.serie.filter(s => kg(s) === alto);
    Object.assign(g, { carico: alto || null, rip: sue.at(-1).rip, ripMax: Math.max(...sue.map(s => s.rip)), volume: g.serie.reduce((n, s) => n + kg(s) * s.rip, 0) });
  }
  return tutti;
}
function storicoEsercizio(dati, esercizio) { return storiciEsercizi(dati, esercizio).get(esercizio) || []; }
// ultimoCarico(dati, 'squat-manubrio') -> l'ultimo di quei giorni: { data, carico, rip, ... }, null se non lo si è mai fatto
function ultimoCarico(dati, esercizio) { return storicoEsercizio(dati, esercizio).at(-1) || null; }
// serieInCorso(dati, id) -> le serie di quell'esercizio nella seduta aperta, che nel diario non c'è ancora
function serieInCorso(dati, esercizio) {
  const c = dati.sedutaInCorso;
  return c && Array.isArray(c.serie) && !(dati.allenamenti || []).some(a => a.id === c.id) ? c.serie.filter(s => s.esercizio === esercizio && eNumero(s.rip)) : [];
}
// ultimoSegnato(dati, id, storico) -> { data, serie, carico, rip, inCorso }: ciò che si è segnato per ultimo, anche nella seduta aperta; null se mai.
// Le proposte guardano invece solo il diario: una seduta a metà non fa testo.
function ultimoSegnato(dati, esercizio, storico = storicoEsercizio(dati, esercizio)) {
  const serie = serieInCorso(dati, esercizio), u = storico.at(-1);
  if (!serie.length) return u ? { ...u, inCorso: false } : null;
  const alto = Math.max(0, ...serie.map(s => s.carico || 0));
  return { data: dati.sedutaInCorso.data, serie, carico: alto || null, rip: serie.filter(s => (s.carico || 0) === alto).at(-1).rip, inCorso: true };
}
// primatoCarico(storico) -> { data, carico, rip }: il carico più alto, a pari carico le più ripetizioni; la prima volta che è successo. Senza peso contano
// ripetizioni o secondi. null senza storico
function primatoCarico(storico) {
  let meglio = null;
  for (const g of storico) if (!meglio || (g.carico || 0) > (meglio.carico || 0) || (g.carico || 0) === (meglio.carico || 0) && g.ripMax > meglio.rip) meglio = { data: g.data, carico: g.carico, rip: g.ripMax };
  return meglio;
}
// senzaCarico('plank') -> true: non c'è un peso da scrivere     passoAttrezzo('lat-machine') -> 5: di quanto si muovono più e meno, e la proposta
// caricoPartenza('lat-machine') -> 20: da dove partono più e meno quando non si è mai scritto un carico
function senzaCarico(esercizio) { return typeof ESERCIZI !== 'undefined' && famigliaAttrezzo(esercizio) === 'corpo libero'; }
function caricoPartenza(esercizio) { return parametro('caricoPartenza')[famigliaAttrezzo(esercizio)] || 0; }
function passoAttrezzo(esercizio) { return typeof ESERCIZI !== 'undefined' && parametro('passoAttrezzo')[famigliaAttrezzo(esercizio)] || parametro('passoCarico'); }

// propostaCarico(dati, { esercizio, serie, ripMin, ripMax, riserva }, { passo: 2 }) -> { azione, carico, da, testo, fonte, data }
// azione: 'aumenta' | 'mantieni' | 'ripetizioni' | 'riduci' | 'dati insufficienti'     carico: quello proposto, null se non c'è
// passo: il più piccolo aumento possibile, in kg; se non si dice, quello dell'attrezzo     storico: quello dell'esercizio, se lo si ha già
// Si guarda l'ultimo giorno con quell'esercizio e le sole serie al carico più alto: quelle di avvicinamento non contano.
function propostaCarico(dati, modello, { passo = passoAttrezzo(modello.esercizio), storico = storicoEsercizio(dati, modello.esercizio) } = {}) {
  const fonte = fonteParametro('aumentoCarico'), serveSerie = parametro('serieOltre');
  const ultimo = storico.at(-1);
  const esito = (azione, carico, da, testo) => ({ azione, carico, da, testo, fonte, data: ultimo ? ultimo.data : null });
  if (!ultimo) return esito('dati insufficienti', null, null, 'Prima volta: scegli un carico leggero e lascia ' + conta(modello.riserva, 'ripetizione', 'ripetizioni') + ' in riserva');
  const da = ultimo.carico || 0, serie = ultimo.serie.filter(s => (s.carico || 0) === da);   // le sole serie al carico più alto
  if (serie.length < serveSerie) return esito('dati insufficienti', da || null, da || null, 'Servono almeno ' + serveSerie + ' serie allo stesso carico');
  const riservaTenuta = s => !eNumero(s.riserva) || !eNumero(modello.riserva) || s.riserva >= modello.riserva;
  const oltre = serie.filter(s => s.rip >= modello.ripMax + parametro('ripetizioniOltre') && riservaTenuta(s)).length;
  const sotto = serie.filter(s => s.rip < modello.ripMin).length;
  const tenuta = eTenuta(modello.esercizio), q = parametro('aumentoCarico');
  if (tenuta || !da) {
    if (oltre >= serveSerie) return esito('ripetizioni', da || null, da || null, tenuta ? 'Tenuta superata: passa a una variante più impegnativa o allunga di poco' : 'Limite superato senza carico: aggiungi un peso leggero o ripetizioni');
    return esito('mantieni', da || null, da || null, tenuta ? 'Resta sulla stessa durata' : 'Resta così e cura il movimento');
  }
  const kg = n => numero(n, n % 1 ? 1 : 0) + ' kg';
  if (oltre >= serveSerie) {
    const nuovo = arrotonda(Math.ceil(da * (1 + q.min) / passo - 1e-9) * passo);
    if (nuovo <= da * (1 + q.max) + 1e-9) return esito('aumenta', nuovo, da, 'Hai superato il limite alto in ' + oltre + ' serie: prova ' + kg(nuovo));
    return esito('ripetizioni', da, da, 'Il passo successivo, ' + kg(nuovo) + ', è un aumento oltre il ' + numero(q.max * 100, 0) + '%: prima aggiungi ripetizioni');
  }
  if (sotto >= serveSerie) {
    const nuovo = arrotonda(Math.floor(da * (1 - q.min) / passo + 1e-9) * passo);
    if (nuovo > 0) return { ...esito('riduci', nuovo, da, 'Sotto il limite basso in ' + sotto + ' serie: prova ' + kg(nuovo)), fonte: 'scelta dell\'app, provvisoria' };
  }
  return esito('mantieni', da, da, 'Resta a ' + kg(da) + ' finché superi il limite alto in ' + serveSerie + ' serie');
}

// riassuntoSeduta(allenamento, modello) -> { data, serie, seriePreviste, quota, volume, ripetizioni, secondiTenuta, cardioMinuti, esercizi, saltati }
// volume: somma di carico per ripetizioni, in kg, con il carico così come è scritto nel diario; le tenute contano a parte
// Senza modello mancano le previsioni: seriePreviste e quota sono null.
function riassuntoSeduta(allenamento, modello = null) {
  const serie = allenamento.serie || [], previsti = modello ? modello.esercizi : [];
  const esercizi = [...new Set(serie.map(s => s.esercizio))].map(esercizio => {
    const sue = serie.filter(s => s.esercizio === esercizio), tenuta = eTenuta(esercizio), prev = previsti.find(p => p.esercizio === esercizio);
    const rip = sue.reduce((n, s) => n + (s.rip || 0), 0);
    return {
      esercizio, serie: sue.length, seriePreviste: prev ? prev.serie : null,
      caricoMax: Math.max(0, ...sue.map(s => s.carico || 0)) || null,
      ripetizioni: tenuta ? 0 : rip, secondiTenuta: tenuta ? rip : 0,
      volume: tenuta ? 0 : sue.reduce((n, s) => n + (s.carico || 0) * (s.rip || 0), 0)
    };
  });
  const somma = k => esercizi.reduce((n, e) => n + e[k], 0);
  const seriePreviste = modello ? previsti.reduce((n, p) => n + p.serie, 0) : null;
  const fatte = previsti.reduce((n, p) => n + Math.min(p.serie, serie.filter(s => s.esercizio === p.esercizio).length), 0);
  return {
    data: allenamento.data, serie: serie.length, seriePreviste, quota: seriePreviste ? fatte / seriePreviste : null,
    volume: somma('volume'), ripetizioni: somma('ripetizioni'), secondiTenuta: somma('secondiTenuta'),
    cardioMinuti: allenamento.cardioMinuti || 0, esercizi, saltati: previsti.map(p => p.esercizio).filter(id => !serie.some(s => s.esercizio === id))
  };
}

// settimanaAllenamento(dati, data) -> { lunedi, svolte, previste, cardio: { minuti, min, max, testo, stato, salute } }
// previste: nella settimana della partenza contano solo i giorni di seduta dalla partenza in poi
// Un giorno di solo cardio è un allenamento con serie vuote e cardioMinuti. stato: 'sotto' | 'dentro'; salute: raggiunti i minuti OMS.
// Il massimo della fase è indicativo, null se non c'è: farne di più va bene e non è mai "sopra". testo: '90-120 min' oppure 'almeno 200 min'.
function settimanaAllenamento(dati, data) {
  const lunedi = lunediDi(data), p = dati.percorso || {}, programma = faseProgramma(p.inizio, data);
  const sue = diarioAllenamenti(dati).filter(a => lunediDi(a.data) === lunedi), { min, max } = programma.fase.cardio;
  const calendario = calendarioSedute(p.sedute, programma.settimana || 1).giorni, inizio = dataValida(p.inizio) && lunediDi(p.inizio) === lunedi ? p.inizio : lunedi;
  const minuti = sue.reduce((n, a) => n + (a.cardioMinuti || 0), 0);
  return {
    lunedi, svolte: sue.filter(delProgramma).length, previste: calendario.filter(g => piuGiorni(lunedi, GIORNI_SETTIMANA.indexOf(g.giorno)) >= inizio).length,
    cardio: { minuti, min, max, testo: (max ? min + '-' + max : 'almeno ' + min) + ' min', stato: minuti < min ? 'sotto' : 'dentro', salute: minuti >= parametro('cardioSalute').min }
  };
}

// pianoSettimana(dati, data) -> { voci: [{ giorno, data, seduta, stato, allenamento }], prossima: { data, seduta }, avviso }
// Le sedute della settimana come stanno davvero: prima quelle svolte, nel loro giorno, poi quelle che restano, nei giorni del calendario da oggi in poi.
// stato: 'svolta' | 'oggi' | 'da fare'     allenamento: l'id nel diario, null se non è ancora svolta
// Le sedute che restano seguono prossimaSeduta, non l'alternanza del calendario: così chi salta un giorno riprende da dove era.
// prossima: la prima che resta; se la settimana è completa, la prima della settimana dopo.
function pianoSettimana(dati, data) {
  const p = dati.percorso || {}, inizio = dataValida(p.inizio) ? p.inizio : data, da = inizio > data ? inizio : data, lunedi = lunediDi(data);
  const { giorni, avviso } = calendarioSedute(p.sedute, faseProgramma(p.inizio, data).settimana || 1);
  const nelCalendario = lun => giorni.map(g => ({ giorno: g.giorno, data: piuGiorni(lun, GIORNI_SETTIMANA.indexOf(g.giorno)) })).filter(g => g.data >= da);
  const svolte = diarioAllenamenti(dati).filter(a => delProgramma(a) && lunediDi(a.data) === lunedi)
    .map(a => ({ giorno: giornoSettimana(a.data), data: a.data, seduta: a.seduta, stato: 'svolta', allenamento: a.id }));
  const mancano = Math.max(0, giorni.length - svolte.length), liberi = nelCalendario(lunedi).filter(g => !svolte.some(s => s.data === g.data));
  const ids = COMPOSIZIONE_SEDUTE.map(s => s.id), prima = ids.indexOf(prossimaSeduta(dati));
  const restano = (mancano ? liberi.slice(-mancano) : []).map((g, i) => ({ ...g, seduta: ids[(prima + i) % ids.length], stato: g.data === data ? 'oggi' : 'da fare', allenamento: null }));
  let dopo = restano[0];
  for (let lun = piuGiorni(lunediDi(da), da === data ? 7 : 0); !dopo; lun = piuGiorni(lun, 7)) dopo = nelCalendario(lun)[0];
  return { voci: [...svolte, ...restano], prossima: { data: dopo.data, seduta: ids[prima] }, avviso };
}
