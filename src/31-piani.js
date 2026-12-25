// PIANI: le settimane salvate e l'archivio (docs/contratti.md, punti 53-56). Motore: non tocca la pagina.
// dati.settimana è la settimana tipo in uso, quella che leggono motori e schermate. dati.settimane è l'elenco di quelle salvate:
// { id, nome, origine, giorni, nota, modificato, eliminato? }. dati.settimanaInUso dice da quale viene quella in uso.
//
// A differenza degli altri motori, le funzioni che cambiano qualcosa scrivono dentro "dati", perché molte restituiscono un id. Cambiano però
// solo i campi in cima, mai gli elenchi o i record che c'erano: per offrire Annulla basta una copia in superficie.
//   const prima = D; D = { ...D }; usaSettimana(D, id); salva(); disegna(); offriAnnulla('Settimana in uso', prima, 'Non più annullabile');
// Le parti che servono anche all'unione e alle importazioni (improntaSettimana, nomeLibero, conservaSettimana...) stanno in 30-archivio.js.

const pianiTrova = (dati, id) => (dati.settimane || []).find(s => s.id === id && !s.svuotato) || null;
const pianiOrigine = (dati, origine) => ORIGINI_SETTIMANA.includes(origine) ? origine : origineDa(pianiTrova(dati, dati.settimanaInUso));
// solo i sette giorni e i posti con una combo
const pianiGiorni = giorni => Object.fromEntries(CHIAVI_GIORNI.map(g => [g, Object.fromEntries(Object.entries((giorni || {})[g] || {}).filter(([, id]) => typeof id === 'string' && id))]));

// ---------- salvare, usare ----------

// nuovaSettimana(dati, { nome, origine, giorni, nota }) -> id. La aggiunge alle salvate senza metterla in uso.
// Se ce n'è già una con gli stessi posti e la stessa origine non la raddoppia: restituisce il suo id. Un nome già preso prende la data in coda.
function nuovaSettimana(dati, { nome, origine = 'mia', giorni, nota = '' } = {}, adesso = Date.now()) {
  const settimane = dati.settimane || [], suoi = pianiGiorni(giorni), impronta = improntaSettimana(suoi), sua = ORIGINI_SETTIMANA.includes(origine) ? origine : 'mia';
  const gia = vivi(settimane).find(s => s.origine === sua && improntaSettimana(s.giorni) === impronta);
  if (gia) return gia.id;
  let id;
  do id = 'se-' + adesso.toString(36) + Math.random().toString(36).slice(2, 7); while (settimane.some(s => s.id === id));
  dati.settimane = [...settimane, { id, nome: nomeLibero(vivi(settimane), String(nome || '').trim() || 'La mia settimana', giorno(adesso)), origine: sua, giorni: suoi, nota: String(nota || ''), modificato: adesso }];
  return id;
}

// salvaSettimana(dati, { nome, origine, nota }) -> id. Salva quella in uso. Senza origine vale quella della settimana da cui viene:
// un piano di un professionista ritoccato resta suo finché non si dice altro. Se è già salvata restituisce quella.
function salvaSettimana(dati, { nome, origine, nota } = {}, adesso = Date.now()) {
  const impronta = improntaSettimana(dati.settimana), madre = pianiTrova(dati, dati.settimanaInUso);
  const uguali = vivi(dati.settimane || []).filter(s => improntaSettimana(s.giorni) === impronta && (!origine || s.origine === origine));
  const id = uguali.length ? (uguali.find(s => s === madre) || uguali[0]).id
    : nuovaSettimana(dati, { nome: nome || (madre && madre.nome), origine: pianiOrigine(dati, origine), giorni: dati.settimana, nota }, adesso);
  if (id !== dati.settimanaInUso) { dati.settimanaInUso = id; dati.modificati = { ...dati.modificati, settimana: adesso }; }
  return id;
}

// usaSettimana(dati, id) -> dati. Prima salva quella di adesso, se nessuna salvata ha gli stessi posti. I giorni già segnati non cambiano.
// Un id che non c'è, o una settimana in archivio, non cambia nulla.
function usaSettimana(dati, id, adesso = Date.now()) {
  const scelta = pianiTrova(dati, id);
  if (!scelta || scelta.eliminato) return dati;
  const settimana = pianiGiorni(scelta.giorni);
  dati.settimane = conservaSettimana(dati, adesso);
  dati.giorni = fissaPiano(dati, settimana);
  dati.modificati = { ...dati.modificati, settimana: Math.max(adesso, ((dati.modificati || {}).settimana || 0) + 1) };
  return Object.assign(dati, { settimana, settimanaInUso: id });
}

// pianiStato(dati) -> { vuota, inUso, salvata, cambiata }     inUso: il record da cui viene la settimana in uso, o null
// salvata: una settimana salvata ha gli stessi posti     cambiata: viene da una salvata, ma da allora è stata ritoccata
function pianiStato(dati) {
  const inUso = pianiTrova(dati, dati.settimanaInUso), impronta = improntaSettimana(dati.settimana), vuota = settimanaVuota(dati.settimana);
  return { vuota, inUso, salvata: vivi(dati.settimane || []).some(s => improntaSettimana(s.giorni) === impronta), cambiata: !!inUso && improntaSettimana(inUso.giorni) !== impronta };
}

// pianoDelProfessionista(dati) -> vero se la settimana in uso viene dal piano di un professionista, anche se ritoccata (contratto 55)
function pianoDelProfessionista(dati) { return !settimanaVuota(dati.settimana) && (pianiTrova(dati, dati.settimanaInUso) || {}).origine === 'professionista'; }

// ---------- ritoccare le salvate ----------

// pianiRinomina(dati, id, { nome, origine, nota }) -> dati. Cambia solo ciò che si dice; i posti non si toccano mai.
function pianiRinomina(dati, id, { nome, origine, nota }, adesso = Date.now()) {
  dati.settimane = (dati.settimane || []).map(s => {
    if (s.id !== id || s.svuotato) return s;
    const { esempio: _e, ...resto } = s, altre = vivi(dati.settimane).filter(x => x.id !== id);   // toccata da chi usa l'app, non è più di esempio
    return { ...resto, nome: nome && nome.trim() ? nomeLibero(altre, nome.trim(), giorno(adesso)) : s.nome, origine: ORIGINI_SETTIMANA.includes(origine) ? origine : s.origine,
      nota: nota === undefined ? s.nota : nota.trim(), modificato: Math.max(adesso, s.modificato + 1) };
  });
  return dati;
}

// pianiDuplica(dati, id, nome) -> l'id della copia, o null. La copia tiene l'origine, così il piano di un professionista resta suo; si cambia con
// pianiRinomina. La copia di un esempio è di chi usa l'app. È l'unico caso in cui due settimane salvate possono essere uguali.
function pianiDuplica(dati, id, nome, adesso = Date.now()) {
  const s = pianiTrova(dati, id);
  if (!s) return null;
  const { esempio: _e, eliminato: _x, ...resto } = s, prova = { settimane: [] }, nuovo = nuovaSettimana(prova, { nome: s.nome, origine: origineDa(s), giorni: s.giorni }, adesso);
  dati.settimane = [...dati.settimane, { ...resto, ...prova.settimane[0], nota: s.nota, nome: nomeLibero(vivi(dati.settimane), (nome || '').trim() || s.nome + ' (copia)', giorno(adesso)) }];
  return nuovo;
}

// ---------- confrontare ----------

// pianiConti(dati, giorni, data) -> i conti di settimanaTipo per quei posti: media, giorniPieni, pastiVuoti, obiettivo, stato...
function pianiConti(dati, giorni, data) { return settimanaTipo({ ...dati, settimana: pianiGiorni(giorni) }, data); }

// pianiSottoMinimo(dati, giorni, data) -> { quanti, vuoti, soglia }     quanti: i giorni con dei pasti e kcal note che stanno sotto la soglia minima
// vuoti: quanti di questi hanno anche pasti vuoti     soglia: null se manca il profilo, e allora non si conta nulla
function pianiSottoMinimo(dati, giorni, data) {
  if (!fabbisogno(dati, data)) return { quanti: 0, vuoti: 0, soglia: null };
  const soglia = sogliaMinima(dati, data), bassi = pianiConti(dati, giorni, data).giorni.filter(({ previsto: p }) => p.previsti > 0 && !p.incompleti.includes('kcal') && p.kcal < soglia - 0.5);
  return { quanti: bassi.length, vuoti: bassi.filter(g => g.previsto.previsti < PASTI_GIORNO.length).length, soglia };
}
// pianiBassi(dati, giorni, data, professionista) -> la frase da mostrare, '' se nessun giorno è sotto. Per il piano di un professionista è sola informazione.
function pianiBassi(dati, giorni, data, professionista = false) {
  const { quanti, vuoti, soglia } = pianiSottoMinimo(dati, giorni, data);
  if (!quanti) return '';
  return conta(quanti, 'giorno', 'giorni') + ' sotto il minimo di ' + numero(soglia, 0) + ' kcal' + (vuoti ? ', ' + vuoti + ' con pasti vuoti' : '') + (professionista ? ': ne decide chi ha scritto il piano.' : '.');
}

// pianiConfronta(dati, a, b, data) -> { a, b, differenza, uguali, pasti }     a, b: gli id di due settimane; null = quella in uso adesso
//   a, b: { nome, media, giorniPieni }     differenza: media di b meno media di a, null se una delle due manca     uguali: quanti posti coincidono
//   pasti: solo i posti diversi, [{ giorno, pasto, a, b, differenza }], con a e b { id, nome, kcal, archiviata } o null se il posto è vuoto
function pianiConfronta(dati, a, b, quando) {
  const data = settimanaPiena(dati, quando);   // due settimane si confrontano su sette giorni, anche se il percorso è partito a metà di questa
  const lato = id => {
    const s = id === null ? { nome: 'In uso adesso', giorni: dati.settimana } : pianiTrova(dati, id);
    if (!s) return null;
    const { media, giorniPieni } = pianiConti(dati, s.giorni, data);
    return { nome: s.nome, media, giorniPieni, giorni: s.giorni };
  };
  const uno = lato(a), due = lato(b);
  if (!uno || !due) return null;
  const pasti = [];
  let uguali = 0;
  for (const g of GIORNI_SETTIMANA) for (const pasto of PASTI_GIORNO) {
    const [x, y] = [uno, due].map(l => pianiPosto(dati, l.giorni, g, pasto));
    if ((x && x.id) === (y && y.id)) { if (x) uguali++; continue; }
    pasti.push({ giorno: g, pasto, a: x, b: y, differenza: x && y && x.kcal !== null && y.kcal !== null ? y.kcal - x.kcal : null });
  }
  const senza = ({ giorni: _g, ...l }) => l;
  return { a: senza(uno), b: senza(due), differenza: uno.media === null || due.media === null ? null : due.media - uno.media, uguali, pasti };
}
// pianiPosto(dati, giorni, 'lun', 'pranzo') -> { id, nome, kcal, archiviata } o null se vuoto. Una combo che non si trova si nomina, non sparisce.
function pianiPosto(dati, giorni, g, pasto) {
  const id = ((giorni || {})[g] || {})[pasto];
  if (!id) return null;
  const c = trovaRecord(dati.combo, id), t = c && !c.svuotato ? totaleCombo(c, dati.alimenti) : null;
  return { id, nome: t ? c.nome : 'Combo non trovata', kcal: t && !t.incompleti.includes('kcal') ? t.kcal : null, archiviata: !!t && !!c.eliminato };
}

// pianiOrfani(dati) -> { combo, alimenti }: ciò che nessuna settimana (in uso o salvata) usa. Solo da sapere: non toglie nulla.
function pianiOrfani(dati) {
  const usate = new Set([dati.settimana, ...vivi(dati.settimane || []).map(s => s.giorni)].flatMap(s => Object.values(s || {}).flatMap(g => Object.values(g || {}))));
  const dentro = new Set(dati.combo.filter(c => usate.has(c.id)).flatMap(c => c.ingredienti.map(i => i.alimento)));
  return { combo: vivi(dati.combo).filter(c => !usate.has(c.id)), alimenti: vivi(dati.alimenti).filter(a => !dentro.has(a.id)) };
}

// ---------- archivio ----------
// Archiviare non toglie un elemento da dove è usato: una combo in archivio resta nella settimana in uso, nelle salvate e nei giorni segnati.

const PIANI_ELENCHI = ['settimane', 'combo', 'alimenti'];
function pianiCambia(dati, elenco, id, fai) {
  if (PIANI_ELENCHI.includes(elenco)) dati[elenco] = (dati[elenco] || []).map(r => r.id === id && !r.svuotato ? fai(r) : r);
  return dati;
}
// archivia(dati, 'combo', id) -> dati     ripristina(dati, 'combo', id) -> dati
function archivia(dati, elenco, id, adesso = Date.now()) {
  return pianiCambia(dati, elenco, id, r => r.eliminato ? r : { ...r, eliminato: true, modificato: Math.max(adesso, r.modificato + 1) });
}
// Una combo eliminata da Cibo ricorda i posti che ha lasciato nella settimana in uso ("tolta": { settimana, posti: [['lun', 'pranzo']] }): tornando li riprende,
// se la settimana in uso è ancora quella e il posto è rimasto vuoto.
// Chi torna riprende il suo nome; se intanto è stato preso, ha la data in coda. Un esempio ripristinato diventa di chi usa l'app.
function ripristina(dati, elenco, id, adesso = Date.now()) {
  const tornano = pianiPostiLiberi(dati, elenco, id);
  if (tornano.length) {
    const settimana = { ...dati.settimana };
    for (const [g, pasto] of tornano) settimana[g] = { ...settimana[g], [pasto]: id };
    Object.assign(dati, { giorni: fissaPiano(dati, settimana), settimana, modificati: { ...dati.modificati, settimana: Math.max(adesso, ((dati.modificati || {}).settimana || 0) + 1) } });
  }
  return pianiCambia(dati, elenco, id, r => {
    if (!r.eliminato) return r;
    const { eliminato: _x, esempio: _e, tolta: _t, ...resto } = r;
    return { ...resto, nome: nomeLibero(omonimi(elenco, dati[elenco], r), r.nome, giorno(adesso)), modificato: Math.max(adesso, r.modificato + 1) };
  });
}
// pianiPostiLiberi(dati, 'combo', id) -> [['lun', 'pranzo']]: i posti che una combo in archivio riprenderebbe tornando
function pianiPostiLiberi(dati, elenco, id) {
  const r = elenco === 'combo' && trovaRecord(dati.combo, id), t = r && r.eliminato && !r.svuotato && r.tolta;
  if (!eOggetto(t) || !Array.isArray(t.posti) || (t.settimana || null) !== (dati.settimanaInUso || null)) return [];
  return t.posti.filter(([g, pasto]) => CHIAVI_GIORNI.includes(g) && PASTI_GIORNO.includes(pasto) && !(dati.settimana[g] || {})[pasto]);
}
// archiviati(dati, 'combo') -> i record in archivio, dall'ultimo; gli esempi in fondo
function archiviati(dati, elenco) {
  return (dati[elenco] || []).filter(r => r.eliminato && !r.svuotato && r.nome).sort((a, b) => !!a.esempio - !!b.esempio || b.modificato - a.modificato || a.nome.localeCompare(b.nome, 'it'));
}

// pianiSvuota(dati) -> { tolti, restano }: toglie per sempre ciò che è in archivio. Resta ciò che è ancora nominato da una settimana salvata,
// dal registro o da una combo che resta. La settimana da cui viene quella in uso resta anche lei.
function pianiSvuota(dati, adesso = Date.now()) {
  let tolti = 0, restano = 0;
  const svuota = (elenco, usati) => {
    dati[elenco] = (dati[elenco] || []).map(r => {
      if (!r.eliminato || r.svuotato) return r;
      if (usati.has(r.id)) { restano++; return r; }
      tolti++;
      return controllaRecord(elenco, { id: r.id, eliminato: true, svuotato: true, modificato: Math.max(adesso, r.modificato + 1) });
    });
  };
  svuota('settimane', new Set([dati.settimanaInUso]));
  svuota('combo', usatiNeiDati(dati).combo);
  svuota('alimenti', usatiNeiDati(dati).alimenti);
  return { tolti, restano };
}
