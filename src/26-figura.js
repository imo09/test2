// FIGURA: il motore della figura animata. Un esercizio è solo dati (src/28-es-<id>.js); qui stanno scheletro, vincoli, disegno e controlli.
// Come si scrive un esercizio: docs/figura.md. Prove: prove/figura.test.mjs e prove/fogli-figura.mjs.
//
// Misure in centimetri, angoli in gradi, tempi in secondi. Lo scheletro è nello spazio: x in avanti, y in alto, z verso destra della persona.
// La figura guarda sempre a destra (vista "lato") o verso chi legge ("fronte"); "alto" la mostra da sopra. Il disegno è la sua ombra
// su un piano: un braccio che viene verso chi guarda si accorcia da solo, senza cambiare lunghezza.

// ---------- PARAMETRI: proporzioni, limiti, tolleranze. Si cambiano solo qui ----------
const FIGURA = {
  statura: 175,   // figura neutra di riferimento

  // Frazioni della statura: Drillis e Contini (1966), come riportate da Winter, "Biomechanics and Motor Control of Human Movement".
  // Riscontrate in rete una per una (mezza larghezza delle spalle = 0,259 / 2). Anche le masse degli arti (Dempster, in Winter) sono riscontrate.
  // Non riscontrate, restano a memoria: masse di tronco e testa (la somma del corpo fa comunque 1) e baricentri, tranne quello della coscia.
  lunghezze: { caviglia: 0.039, gamba: 0.246, coscia: 0.245, tronco: 0.288, spalle: 0.129, braccio: 0.186, avambraccio: 0.146, mano: 0.108, piede: 0.152 },
  masse: { piede: 0.0145, gamba: 0.0465, coscia: 0.1, tronco: 0.497, testa: 0.081, braccio: 0.028, avambraccio: 0.016, mano: 0.006 },
  baricentri: { gamba: 0.433, coscia: 0.433, braccio: 0.436, avambraccio: 0.43 },   // quota della lunghezza, dal capo vicino al tronco
  peso: 75,       // kg della figura neutra, serve solo a pesare il carico nel baricentro

  // Ripartizioni che la tabella non dà: stime nostre, scelte per il disegno.
  stime: {
    bacino: 0.22, lombare: 0.33, toracica: 0.45,   // quote del tronco
    anche: 0.055,                                  // mezza distanza fra le anche
    tallone: 0.045, avampiede: 0.07,               // dalla caviglia indietro al tallone, avanti alla piega delle dita
    collo: 0.112, raggioTesta: 0.063,              // dalle spalle al centro della testa
    presa: 0.5,                                    // il centro della presa sta a metà della mano
    dorso: 0.052                                   // dal centro del tronco alla pelle della schiena
  },

  // Raggi degli arti (stime): capo vicino e capo lontano
  raggi: { coscia: [0.043, 0.030], gamba: [0.029, 0.019], braccio: [0.028, 0.022], avambraccio: [0.022, 0.0155], collo: [0.026, 0.024], mano: 0.021, piede: [0.02, 0.013] },

  // Limiti articolari. Base: valori normali AAOS (American Academy of Orthopaedic Surgeons), riscontrati in rete in due elenchi secondari.
  // Allargamenti dichiarati: caviglia sotto carico a ginocchio piegato (AAOS 20 da sdraiati; nel test di affondo 39 +/- 5), ginocchio e anca
  // in accosciata (AAOS 135 e 120; qui 145 e 130: stime). Stime nostre: ginocchia, tallone, scapole, protrazione, piano, divisione della colonna.
  limiti: {
    caviglia: [-50, 38], ginocchio: [0, 145], anca: [-20, 130], ginocchia: [-30, 45], tallone: [0, 80],
    lombare: [-30, 45], toracica: [-20, 35], collo: [-60, 50],
    piega: [-35, 35], torsione: [-45, 45], bacinoPiega: [-30, 30], bacinoGira: [-60, 60], colloPiega: [-40, 40], colloGira: [-70, 70], apre: [-25, 45],
    scapole: [-15, 30], protrazione: [-20, 30], spalla: [-60, 180], piano: [-30, 130], rotazione: [-70, 90], gomito: [0, 150], avambraccio: [-80, 80], polso: [-70, 80]
  },

  // Limiti diversi solo quando quella parte regge il peso, stime: il polso sotto il palmo appoggiato (chi fa i piegamenti va oltre i 70 AAOS)
  // e il tallone che scende sotto il bordo di un gradino, con il solo avampiede in appoggio.
  limitiAppoggio: { polso: [-95, 80], tallone: [-30, 80] },

  // Limiti più larghi solo dentro un errore, perché l'errore è proprio quello: il ginocchio spinto oltre la linea dritta (stima).
  limitiErrore: { ginocchio: [-8, 145] },

  campioni: 36,   // istanti controllati per ogni fase
  tolleranze: {
    lunghezza: 0.05,        // cm: i segmenti non si allungano
    appoggio: 0.3,          // cm: un appoggio non scivola
    presa: 0.3,             // cm: la mano resta sull'attrezzo
    impugna: 30,            // gradi fra il pollice e l'asta impugnata: il resto lo fa il polso (stima)
    pavimento: 0.5,         // cm sotto il pavimento
    panca: 2,               // cm dentro un appoggio (l'imbottitura cede)
    base: 1,                // cm: margine del baricentro dal bordo della base d'appoggio
    mesopiede: 9,           // cm: distanza orizzontale del carico dal centro del piede
    corsa: 1.6,             // strada fatta dal carico divisa per la distanza in linea retta, per fase (mezzo cerchio = 1,57)
    velocita: 260,          // gradi al secondo, per segmento
    accelerazione: 1600,    // gradi al secondo quadrato, per segmento
    simmetria: 0.1,         // cm fra destra e sinistra
    attraversa: 1,          // cm: un attrezzo dentro il corpo (la pelle cede)
    corpo: 2,               // cm: avambraccio e mano dentro testa, busto o gambe
    cavo: 0.5,              // cm: il cavo si allunga quando si tira e si accorcia quando si torna
    scala: 1.25,            // rapporto massimo di grandezza fra due viste dello stesso esercizio
    differenza: 3,          // cm: un errore deve vedersi, nella sua vista e nella parte che accende
    diverso: 1,             // cm: oltre questo scarto una parte non è più quella giusta (si accende e il tratteggio compare)
    diversoGradi: 3,        // gradi, per la testa; per la curva lombare il doppio
    trascina: 5,            // cm: una parte che cambia di suo più di così va accesa, oppure dichiarata in "trascina"
    ferma: 1,               // cm: in una tenuta nessun punto si muove di più (il respiro ci sta)
    appeso: 3,              // cm: appesi o sulle parallele, il baricentro sta sulla verticale della presa
    leva: 3,                // cm: il rullo di una leva non scorre lungo la gamba
    spalla: 2               // cm: lo snodo della spalla sta almeno di tanto dentro la sagoma del busto
  }
};

const Figura = (() => {
  const H = FIGURA.statura, L = {}, S = {};
  for (const k in FIGURA.lunghezze) L[k] = FIGURA.lunghezze[k] * H;
  for (const k in FIGURA.stime) S[k] = ['bacino', 'lombare', 'toracica'].includes(k) ? FIGURA.stime[k] * L.tronco : k === 'presa' ? FIGURA.stime[k] : FIGURA.stime[k] * H;
  const PRESA = L.mano * S.presa;
  const VISTE_FIGURA = ['lato', 'fronte', 'alto', 'retro'];
  const ANCORE = ['piedi', 'bacino', 'schiena', 'avambracci', 'mani', 'libero', 'ginocchia', 'fianco'];
  const VINCOLI = ['polsi-sopra', 'carico-appeso', 'gomiti-fermi', 'busto-fermo', 'linea', 'tibie-verticali', 'ginocchia-in-linea', 'contatto', 'angolo', 'quota', 'avanti', 'largo', 'carico-su-anca', 'inclina', 'braccio-appeso'];
  const MODI = { gambe: ['piedi', 'libere'], braccia: ['mani', 'appoggio', 'angoli'] }, RIFERIMENTI = ['mondo', 'spalle', 'torace', 'bacino', 'testa'];
  const NON_ANGOLI = ['tronco', 'gomiti', 'gomitiAvanti', 'maniX', 'maniY', 'maniZ', 'dorso', 'bacinoX', 'bacinoY', 'bacinoZ', 'piediX', 'piediY', 'pianta', 'punte', 'dita', 'leva', 'carrello'];
  const CHIAVI_POSA = [...Object.keys(FIGURA.limiti), ...NON_ANGOLI];
  const GOMITI_AVANTI = -12;   // gradi, se la posa non lo dice
  // Una parte doppia si può limitare a un lato ("cosciaD"), una panca a un pezzo ("schienale", "seduta").
  const DOPPIE = ['coscia', 'gamba', 'piede', 'braccio', 'avambraccio', 'mano'], PEZZI = ['schienale', 'seduta'];
  const EVIDENZE = [...DOPPIE, ...DOPPIE.flatMap(k => [k + 'D', k + 'S']), 'tronco', 'lombare', 'dorso', 'testa', 'attrezzo', ...PEZZI];
  const parteDi = k => (DOPPIE.includes(k.slice(0, -1)) ? [k.slice(0, -1), k.slice(-1)] : [k, '']);   // "cosciaD" -> coscia, D
  const SI_AMMETTE = ['appoggi', 'baricentro', 'carico', 'traiettoria', 'gravita', 'assetto', 'contatto', 'tenuta'];

  // ---------- piccola geometria ----------
  const RAD = Math.PI / 180;
  const sen = g => Math.sin(g * RAD), cos = g => Math.cos(g * RAD);
  const gradi = (a, b) => Math.atan2(a, b) / RAD;
  const giro = g => { while (g > 180) g -= 360; while (g <= -180) g += 360; return g; };
  const stringi = (v, a, b) => Math.min(b, Math.max(a, v));
  const piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const per = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const lungo = a => Math.hypot(a[0], a[1], a[2]);
  const unita = a => per(a, 1 / (lungo(a) || 1));
  const dista = (a, b) => lungo(meno(a, b));
  const fra = (a, b, k) => piu(a, meno(b, a), k);
  const angoloFra = (a, b) => gradi(lungo([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]), punto(a, b));
  const su = t => [sen(t), cos(t), 0];         // direzione "verso l'alto" di un segmento inclinato in avanti di t gradi
  const avanti = t => [cos(t), -sen(t), 0];    // il davanti di quel segmento
  // Due segmenti lunghi a e b fra p e q, piegati verso "polo". Restituisce lo snodo di mezzo e quanto manca se non ci arrivano.
  function dueSegmenti(p, q, a, b, polo) {
    const v = meno(q, p), d0 = lungo(v), d = stringi(d0, Math.abs(a - b) + 1e-6, a + b - 1e-6), asse = unita(v);
    const l = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - l * l));
    return { mezzo: piu(piu(p, asse, l), unita(piu(polo, asse, -punto(polo, asse))), h), manca: Math.abs(d0 - d) };
  }

  // ---------- linea del tempo ----------
  // Ogni fase porta la figura dalla posa precedente alla sua. Gli angoli passano da una posa all'altra senza strappi: dove il
  // movimento si ferma o si inverte la velocità è zero, dove prosegue nella fase dopo non si interrompe (curva monotona di Fritsch e Butland:
  // non supera mai le pose, quindi non può uscire dai limiti fra una posa e l'altra).
  // "vista" mostra l'esecuzione corretta da un altro punto (i passi dichiarati in dati.passi).
  // Un errore può cambiare anche l'assetto: { ancora, piedi, prese, attrezzi: { id: { campo: valore } } }, solo ciò che è diverso.
  function ritocca(dati, e) {
    if (!e.ancora && !e.piedi && !e.prese && !e.attrezzi) return dati;
    const nuovo = { ...dati, ritoccati: Object.keys(e.attrezzi || {}) };
    if (e.ancora) nuovo.ancora = { ...dati.ancora, ...e.ancora };
    if (e.piedi) nuovo.piedi = { ...dati.piedi, ...e.piedi, ...(e.piedi.sinistra ? { sinistra: { ...(dati.piedi || {}).sinistra, ...e.piedi.sinistra } } : {}) };
    if (e.prese) nuovo.prese = e.prese;
    if (e.attrezzi) nuovo.attrezzi = dati.attrezzi.map(a => { const k = Object.keys(e.attrezzi).find(k => trovaAttrezzo(dati, k) === a); return k ? { ...a, ...e.attrezzi[k] } : a; });
    return nuovo;
  }
  function variante(dati, chiave, vista) {
    if (!chiave || chiave === 'corretto') return { dati, chiave: 'corretto', vista: vista || dati.vista, pose: dati.pose, comune: dati.comune || {}, fasi: dati.fasi, evidenza: [], ammette: [], segni: dati.segni || [] };
    const e = (dati.errori || []).find(x => x.chiave === chiave);
    if (!e) throw new Error('Errore sconosciuto: ' + chiave);
    const pose = {};
    for (const [nome, posa] of Object.entries(dati.pose)) pose[nome] = { ...posa };
    const unisci = (a, b) => ({ ...a, ...b, ...(a.sinistra || b.sinistra ? { sinistra: { ...a.sinistra, ...b.sinistra } } : {}) });
    for (const [nome, posa] of Object.entries(e.pose || {})) pose[nome] = unisci(pose[nome] || {}, posa);
    return { dati: ritocca(dati, e), chiave, errore: e, vista: e.vista || dati.vista, pose, comune: unisci(dati.comune || {}, e.comune || {}),
      fasi: dati.fasi.map(f => ({ ...f, ...(e.fasi || {})[f.chiave] })), evidenza: e.evidenza || [], ammette: e.ammette || [], segni: e.segni || dati.segni || [] };
  }
  // Una prima fase di tipo "entrata" si vede una volta sola: porta dalla posa "da" alla tenuta, poi il giro ricomincia da "ritorno".
  function lineaConEntrata(v) {
    const [e, ...altre] = v.fasi, resto = linea({ ...v, fasi: altre }), d = e.durata, durata = d + resto.durata;
    const da = { ...v.comune, ...v.pose[e.da] }, a = resto.posa(0), chiavi = [...new Set([...Object.keys(da), ...Object.keys(a)])].filter(k => k !== 'sinistra');
    const base = k => (k === 'gomitiAvanti' ? GOMITI_AVANTI : 0), nel = t => (t < durata ? Math.max(0, t) : d + (t - d) % resto.durata);
    const fasi = [{ ...e, inizio: 0, fine: d }, ...resto.fasi.map(f => ({ ...f, inizio: f.inizio + d, fine: f.fine + d }))];
    return { v, fasi, durata, ritorno: d,
      posa: t => { const x = nel(t); if (x >= d) return resto.posa(x - d); const s = x / d, q = s * s * (3 - 2 * s), esito = {}; for (const k of chiavi) esito[k] = (da[k] ?? base(k)) * (1 - q) + (a[k] ?? base(k)) * q; return esito; },
      fase: t => { const x = nel(t); return fasi.find(f => x < f.fine - 1e-9) || fasi[fasi.length - 1]; } };
  }
  // tutte le viste in cui l'esercizio si mostra: la sua, quelle dei passi e quelle degli errori
  const viste = dati => [...new Set([dati.vista, ...Object.values(dati.passi || {}).map(x => x.vista || dati.vista), ...(dati.errori || []).map(e => e.vista || dati.vista)])];
  function linea(v) {
    if (v.fasi[0].tipo === 'entrata') return lineaConEntrata(v);
    const nodi = [];
    let t = 0;
    const completa = nome => { if (!v.pose[nome]) throw new Error('Posa sconosciuta: ' + nome); return { ...v.comune, ...v.pose[nome], sinistra: { ...(v.comune.sinistra || {}), ...(v.pose[nome].sinistra || {}) } }; };
    const fasi = v.fasi.map(f => {
      for (const p of f.passa || []) nodi.push({ t: t + p.quando * f.durata, posa: completa(p.posa) });
      const inizio = t;
      t += f.durata;
      nodi.push({ t, posa: completa(f.posa) });
      return { ...f, inizio, fine: t };
    });
    const durata = t, n = nodi.length;
    // i valori del solo braccio sinistro diventano chiavi a parte ("sinistra.gomito"); dove mancano valgono quelli comuni
    const sole = [...new Set(nodi.flatMap(x => Object.keys(x.posa.sinistra)))];
    for (const x of nodi) { const { sinistra, ...resto } = x.posa; for (const k of sole) resto['sinistra.' + k] = sinistra[k] ?? resto[k] ?? 0; x.posa = resto; }
    const chiavi = [...new Set(nodi.flatMap(x => Object.keys(x.posa)))];
    const passo = i => (n === 1 ? durata : (nodi[(i + 1) % n].t - nodi[i].t + durata) % durata || durata);
    const curve = {};
    for (const k of chiavi) {
      const y = nodi.map(x => x.posa[k] ?? (k.endsWith('gomitiAvanti') ? GOMITI_AVANTI : 0));
      const pend = y.map((_, i) => (y[(i + 1) % n] - y[i]) / passo(i));
      curve[k] = { y, m: y.map((_, i) => {
        const p = (i + n - 1) % n, a = pend[p], b = pend[i], ha = passo(p), hb = passo(i);
        return a * b <= 0 ? 0 : 3 * (ha + hb) / ((2 * hb + ha) / a + (hb + 2 * ha) / b);
      }) };
    }
    const posa = istante => {
      const x = ((istante % durata) + durata) % durata;
      let i = nodi.findIndex(q => q.t > x + 1e-9);
      i = i < 0 ? n - 1 : (i + n - 1) % n;   // nodo da cui si parte
      let d = ((x - nodi[i].t) % durata + durata) % durata;
      if (d > durata - 1e-6) d = 0;   // un arrotondamento non deve far ricominciare il giro
      const h = passo(i), s = Math.min(1, d / h), j = (i + 1) % n, esito = {};
      for (const k of chiavi) {
        const { y, m } = curve[k];
        esito[k] = y[i] * (2 * s ** 3 - 3 * s * s + 1) + m[i] * h * (s ** 3 - 2 * s * s + s) + y[j] * (3 * s * s - 2 * s ** 3) + m[j] * h * (s ** 3 - s * s);
      }
      if (sole.length) { esito.sinistra = {}; for (const k of sole) { esito.sinistra[k] = esito['sinistra.' + k]; delete esito['sinistra.' + k]; } }
      return esito;
    };
    const fase = istante => { const x = ((istante % durata) + durata) % durata; return fasi.find(f => x < f.fine - 1e-9) || fasi[fasi.length - 1]; };
    return { v, fasi, durata, ritorno: 0, posa, fase };
  }
  // L'istante dell'esecuzione corretta che corrisponde a un istante dell'errore: stessa fase, stesso punto. Le durate possono essere diverse.
  function corrisponde(li, istante, giusta) {
    const f = li.fase(istante), g = giusta.fasi.find(x => x.chiave === f.chiave);
    if (g.tipo === 'entrata') return g.fine;   // l'entrata si vede una volta: l'errore si confronta con la posa che ne esce
    const x = istante < li.durata ? istante : li.ritorno + (istante - li.ritorno) % (li.durata - li.ritorno);
    return g.inizio + (g.fine - g.inizio) * stringi((x - f.inizio) / (f.fine - f.inizio), 0, 1 - 1e-7);
  }

  // ---------- dallo scheletro alla posizione ----------
  // Un telaio è un terno di direzioni: u verso l'alto del segmento, f il suo davanti, z la destra della persona.
  const telaio = t => ({ u: su(t), f: avanti(t), z: [0, 0, 1] });
  // chino: in avanti; piega: di lato, verso destra; gira: attorno al proprio asse, verso destra
  function girato(T, chino = 0, piega = 0, gira = 0) {
    let { u, f, z } = T;
    if (chino) [u, f] = [piu(per(u, cos(chino)), f, sen(chino)), piu(per(f, cos(chino)), u, -sen(chino))];
    if (piega) [u, z] = [piu(per(u, cos(piega)), z, sen(piega)), piu(per(z, cos(piega)), u, -sen(piega))];
    if (gira) [f, z] = [piu(per(f, cos(gira)), z, sen(gira)), piu(per(z, cos(gira)), f, -sen(gira))];
    return { u, f, z };
  }
  const medio = (A, B) => ({ u: unita(piu(A.u, B.u)), f: unita(piu(A.f, B.f)), z: unita(piu(A.z, B.z)) });
  const perLato = (x, l) => (x && typeof x === 'object' ? x[l] : x);
  // il piede di un lato: i valori comuni e, per il sinistro, quelli di piedi.sinistra
  const piedeDi = (dati, l) => { const { sinistra, ...resto } = dati.piedi || {}; return { x: 0, y: 0, largo: S.anche, punte: 0, pianta: 0, ...resto, ...(l === 'S' ? sinistra : {}) }; };
  // come sta la gamba: 'piedi' (il piede ha il suo posto, il resto si calcola), 'libere' (contano gli angoli), 'ginocchio' (in ginocchio, la decide l'ancora)
  function modoGamba(dati, l) {
    const a = dati.ancora || {};
    if (a.tipo === 'fianco') return 'libere';
    if (a.tipo === 'ginocchia' && (!a.lato || a.lato === l)) return 'ginocchio';
    return perLato(dati.gambe, l) || 'piedi';
  }
  const presaDi = (dati, l) => perLato(dati.prese, l);
  // come sta il braccio: 'mani' (la mano va a un punto), 'appoggio' (palmo piatto su una superficie), 'angoli'
  const modoBraccio = (dati, l) => (presaDi(dati, l) ? 'mani' : perLato(dati.braccia, l) || 'angoli');
  const trovaAttrezzo = (dati, k) => (dati.attrezzi || []).find(a => a.id === k) || (dati.attrezzi || []).find(a => a.tipo === k);

  // risolvi(dati, posa) -> { p: punti, dir: direzioni utili, tel: telai del tronco, ang: angoli articolari, mec: leve e carrelli, guasti: [] }
  // Gli appoggi sono risolti qui: ciò che è appoggiato non può muoversi, e gli angoli che ne derivano passano dagli stessi limiti.
  function risolvi(dati, posa) {
    const a = dati.ancora || {};
    if (a.tipo !== 'mani') return figuraDa(dati, posa, 0, 0);
    // appeso o in appoggio sulle sole mani: il corpo si dispone da sé con il baricentro sulla verticale della presa.
    // Se la posa dice quanto è piegato il gomito, anche l'altezza del corpo viene da lì.
    let x = 0, y = 0, f;
    for (let i = 0; i < 8; i++) {
      f = figuraDa(dati, posa, x, y);
      if (i === 7) break;
      const { manoD, manoS, spallaD } = f.p, meta = f.meta.D;
      if ('gomito' in posa) { const r = portata(posa.gomito), o = Math.hypot(spallaD[0] - meta[0], spallaD[2] - meta[2]); y += meta[1] + (a.sopra ? 1 : -1) * Math.sqrt(Math.max(1, r * r - o * o)) + (posa.bacinoY ?? 0) - spallaD[1]; }
      if (a.equilibrio !== false) x += fra(manoD, manoS, 0.5)[0] - (baricentro(dati, f)[0] - (posa.bacinoX ?? 0));
    }
    return f;
  }
  // distanza fra la spalla e la mano (o il polso, se il palmo è appoggiato) con il gomito piegato di g gradi
  const portata = (g, palmo) => { const b = L.avambraccio + (palmo ? 0 : PRESA); return Math.sqrt(L.braccio ** 2 + b * b + 2 * L.braccio * b * cos(g)); };
  function figuraDa(dati, posa, scarto, alza) {
    const metaMani = {};
    const q = k => posa[k] ?? 0, p = {}, dir = {}, ang = {}, guasti = [], modi = { gamba: {}, braccio: {}, punta: {} };
    const sin = posa.sinistra || {}, ql = (l, k) => (l === 'S' && k in sin ? sin[k] : posa[k]) ?? 0, detto = (l, k) => (l === 'S' && k in sin) || k in posa;
    const ancora = dati.ancora || { tipo: 'piedi' }, piedi = { D: piedeDi(dati, 'D'), S: piedeDi(dati, 'S') };
    const portante = ancora.portante === 'S' ? 'S' : 'D', segno = { D: 1, S: -1 };
    for (const l of ['D', 'S']) { modi.gamba[l] = modoGamba(dati, l); modi.braccio[l] = modoBraccio(dati, l); modi.punta[l] = modi.gamba[l] === 'piedi' && !!piedi[l].punta; }
    // carrello: quanto è scorso, in cm lungo la sua guida. Chi ci sta sopra ("su") si sposta con lui
    const mec = { leva: q('leva'), carrello: q('carrello'), leve: {} };
    const corsa = id => { const c = id && trovaAttrezzo(dati, id); return c ? [mec.carrello * cos(c.gradi ?? 0), mec.carrello * sen(c.gradi ?? 0), 0] : [0, 0, 0]; };
    // tronco: posizioni rispetto al bacino, date le inclinazioni
    const storto = ancora.tipo === 'fianco' || ['piega', 'torsione', 'bacinoPiega', 'bacinoGira', 'colloPiega', 'colloGira'].some(k => q(k));
    const colonna = (tilt, base) => {
      const lom = tilt + q('lombare'), tor = lom + q('toracica'), c = tor + q('collo');
      const B = storto ? girato(base || telaio(0), tilt, q('bacinoPiega'), q('bacinoGira')) : telaio(tilt);
      const Lo = storto ? girato(B, q('lombare'), q('piega') * 0.6, q('torsione') * 0.3) : telaio(lom);
      const To = storto ? girato(Lo, q('toracica'), q('piega') * 0.4, q('torsione') * 0.7) : telaio(tor);
      const Te = storto ? girato(To, q('collo'), q('colloPiega'), q('colloGira')) : telaio(c);
      const l5 = per(B.u, S.bacino), d12 = piu(l5, Lo.u, S.lombare), collo = piu(d12, To.u, S.toracica);
      return { tilt, lom, tor, c, B, Lo, To, Te, l5, d12, collo, testa: piu(collo, Te.u, S.collo) };
    };
    const inclinazione = () => ('dorso' in posa ? q('dorso') - q('lombare') - q('toracica') : q('tronco'));   // "dorso": si dà la schiena alta e si ricava il bacino
    // Un punto del piede, dal suo sistema (lungo la suola, sopra la suola): il piede piegato sulle dita tiene a terra la piega e le dita, la caviglia sale.
    const pianta = (l, m) => {
      const x = piedi[l], i = x.pianta + ql(l, 'pianta') + (m || 0), v = corsa(x.su), d = [cos(i), sen(i)], n = [-sen(i), cos(i)];
      const o = [x.x + ql(l, 'piediX') + v[0], x.y + ql(l, 'piediY') + v[1]], via = x.tacco ? S.tallone : 0;
      if (x.dorso) { o[0] -= S.avampiede * (1 + d[0]); o[1] += DITA - S.avampiede * d[1]; }   // il dorso delle dita sull'appoggio, suola in su: la piega resta lì e il piede le gira attorno
      const apre = Math.tan((x.punte + ql(l, 'punte')) * RAD);
      return { i, n: [...n, 0], in: (a, b, z = a) => [o[0] + d[0] * (a + via) + n[0] * b, o[1] + d[1] * (a + via) + n[1] * b, segno[l] * (x.largo + z * apre)] };
    };
    const caviglia = (l, eps, m) => { const a = S.avampiede, h = L.caviglia, c = pianta(l, m).in(a - a * cos(eps) + h * sen(eps), a * sen(eps) + h * cos(eps), 0); return c; };
    const bz = q('bacinoZ'), eps = { D: ql('D', 'tallone'), S: ql('S', 'tallone') };
    let bacino, tr, gambaT, cosciaT;

    if (ancora.tipo === 'piedi' || ancora.tipo === 'avambracci') {
      const l0 = ancora.tipo === 'piedi' ? portante : 'D', inclina = piedi[l0].pianta + ql(l0, 'pianta');
      const catena = stinco => {
        const e = ancora.tipo === 'piedi' ? eps[l0] : stinco - ql(l0, 'caviglia');
        const [ax, ay] = caviglia(l0, e), g = stinco - ql(l0, 'ginocchio');
        // le gambe divaricate stanno su un piano inclinato: quanto, lo dice la larghezza dei piedi
        const alto = L.gamba * cos(stinco) + L.coscia * cos(g), apre = Math.asin(stringi((piedi[l0].largo - S.anche - segno[l0] * bz) / Math.max(1, alto), -0.6, 0.6));
        const b = [ax + L.gamba * sen(stinco) + L.coscia * sen(g), ay + alto * Math.cos(apre), bz];
        return { e, g, b, t: colonna(g + ql(l0, 'anca')) };
      };
      if (ancora.tipo === 'piedi' && piedi[l0].punta && !detto(l0, 'tallone') && 'gomito' in posa && modi.braccio.D === 'appoggio') {   // sulle punte e sulle mani: quanto il corpo è basso lo dice il gomito
        const polso = [q('maniX') - PRESA * cos(q('dita')) * cos(18), q('maniY') + ALTO_MANO + PRESA * sen(18), q('maniZ') - PRESA * sen(q('dita')) * cos(18)];
        const manca = e => { eps[l0] = e; const k = catena(e - inclina + ql(l0, 'caviglia')), T = k.t.To; return dista(piu(piu(piu(piu(k.b, k.t.collo), T.z, L.spalle * cos(q('protrazione'))), T.f, L.spalle * sen(q('protrazione'))), T.u, L.spalle * sen(q('scapole'))), polso) - portata(posa.gomito, true); };
        let a = 20, b = 80;
        for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (manca(m) > 0) a = m; else b = m; }
        eps.D = eps.S = (a + b) / 2;
      }
      let stinco = eps[l0] - inclina + ql(l0, 'caviglia'), c = catena(stinco);
      if (ancora.tipo === 'avambracci') {   // la spalla deve stare a un braccio dal gomito, che è fermo a terra: si cerca l'inclinazione
        const gomito = [ancora.x, FIGURA.raggi.avambraccio[0] * H, 0];
        const pr = q('protrazione'), sc = q('scapole'), via = L.spalle * cos(pr) - (ancora.largo ?? L.spalle);
        const scarto = s => { const k = catena(s), sp = piu(piu(piu(k.b, k.t.collo), avanti(k.t.tor), L.spalle * sen(pr)), su(k.t.tor), L.spalle * sen(sc)); return dista([sp[0], sp[1], via], gomito) - L.braccio; };
        let a = 100, b = 98;   // si parte dal corpo più basso e si sale: è sempre la stessa delle due soluzioni
        const verso = Math.sign(scarto(a)) || 1;
        while (b > 40 && Math.sign(scarto(b)) === verso) { a = b; b -= 2; }
        if (b <= 40) guasti.push('appoggi: i gomiti non arrivano a terra');
        for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (Math.sign(scarto(m)) === verso) a = m; else b = m; }
        stinco = (a + b) / 2; c = catena(stinco);
        eps.D = eps.S = c.e;
      }
      bacino = c.b; tr = c.t; gambaT = stinco; cosciaT = c.g;
    } else if (ancora.tipo === 'ginocchia') {   // il ginocchio resta dov'è, la coscia e il busto gli girano attorno
      const l0 = ancora.lato || 'D', r = FIGURA.raggi.gamba[0] * H, t = (ancora.stinco ?? STINCO) - ql(l0, 'ginocchio'), apre = Math.asin(stringi(((ancora.largo ?? S.anche) - S.anche - segno[l0] * bz) / L.coscia, -0.6, 0.6));
      const k = [ancora.x ?? 0, (ancora.y ?? 0) + r, 0], g = L.coscia * Math.cos(apre);
      bacino = [k[0] + g * sen(t), k[1] + g * cos(t), bz]; tr = colonna(t + ql(l0, 'anca')); cosciaT = t; gambaT = ancora.stinco ?? STINCO;
    } else if (ancora.tipo === 'fianco') {   // sul fianco sinistro, il davanti verso chi guarda di lato: piede e avambraccio a terra, si cerca quanto sale il busto
      const pieno = t => ({ u: [cos(t), sen(t), 0], f: [0, 0, 1], z: [-sen(t), cos(t), 0] }), g = [ancora.gomito, FIGURA.raggi.avambraccio[0] * H, 0];
      const prova = t => { const c = colonna(q('tronco'), pieno(t)), cav = gambaLibera(c.B, 'S', per(c.B.z, -S.anche)).caviglia, b = [ancora.x - cav[0], FIGURA.raggi.piede[0] * H * 1.2 - cav[1], -cav[2]], sp = piu(piu(piu(piu(b, c.collo), c.To.z, -L.spalle * cos(ql('S', 'protrazione'))), c.To.f, L.spalle * sen(ql('S', 'protrazione'))), c.To.u, L.spalle * sen(ql('S', 'scapole'))); return { c, b, d: dista(sp, g) - L.braccio }; };
      let a = -20, b;
      while (a < 60 && prova(a + 1).d < prova(a).d) a++;   // la spalla più vicina al gomito: da lì in su c'è una sola altezza giusta
      b = a; while (b < 60 && prova(b).d < 0) { a = b; b += 2; }
      if (b >= 60 || a === b) guasti.push('appoggi: il gomito non arriva a terra');
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (prova(m).d < 0) a = m; else b = m; }
      const r = prova(b); bacino = r.b; tr = r.c;
    } else {
      tr = colonna(inclinazione());
      const v = corsa(ancora.su);
      if (ancora.tipo === 'schiena') {   // schiena appoggiata a uno spigolo o a terra: il punto di contatto resta fermo e il busto gli gira attorno
        const c = piu(piu(tr.d12, tr.To.u, S.toracica * (ancora.quota ?? 0.5)), tr.To.f, -S.dorso);
        bacino = piu(piu([ancora.x, ancora.y, 0], v), c, -1);
      } else bacino = [(ancora.x ?? 0) + q('bacinoX') + v[0] + scarto, (ancora.y ?? 0) + q('bacinoY') + v[1] + alza, bz];
      // sul carrello la posa può dire quanto è piegato il ginocchio: il carrello va dove serve (vale sul valore "carrello" scritto)
      const spinge = !!piedi.D.su !== !!ancora.su && trovaAttrezzo(dati, piedi.D.su || ancora.su);
      if (spinge && 'ginocchio' in posa && modi.gamba.D === 'piedi' && !piedi.D.punta && !piedi.D.tacco && !piedi.D.dorso) {
        const g = q('ginocchio'), u = [cos(spinge.gradi ?? 0), sen(spinge.gradi ?? 0), 0], verso = ancora.su ? -1 : 1, a = meno(caviglia('D', eps.D), piu(bacino, tr.B.z, S.anche));
        const k = verso * punto(a, u), c = punto(a, a) - (L.coscia ** 2 + L.gamba ** 2 + 2 * L.coscia * L.gamba * cos(g)) * (1 - 1e-9), prima = mec.carrello;
        mec.carrello += Math.sqrt(Math.max(0, k * k - c)) - k;
        if (ancora.su) bacino = piu(bacino, u, mec.carrello - prima);
      }
    }
    const mondo = v => piu(bacino, v);
    p.bacino = bacino; p.l5 = mondo(tr.l5); p.d12 = mondo(tr.d12); p.collo = mondo(tr.collo); p.testa = mondo(tr.testa);
    Object.assign(dir, { tilt: tr.tilt, lom: tr.lom, tor: tr.tor, testa: tr.c });
    const tel = { bacino: tr.B, lombare: tr.Lo, torace: tr.To, testa: tr.Te };
    if (ancora.tipo === 'schiena') p.schiena = piu(piu(p.d12, tr.To.u, S.toracica * (ancora.quota ?? 0.5)), tr.To.f, -S.dorso);
    for (const k of ['lombare', 'toracica', 'collo', 'piega', 'torsione', 'bacinoPiega', 'bacinoGira', 'colloPiega', 'colloGira']) ang[k] = q(k);
    for (const k of ['scapole', 'protrazione', 'ginocchia', 'apre']) { ang[k] = q(k); if (k in sin) ang[k + 'S'] = sin[k]; }

    // gamba nell'aria: contano gli angoli, nel telaio del bacino
    function gambaLibera(B, l, anca) {
      const s = segno[l], a = ql(l, 'anca'), k = ql(l, 'ginocchio'), ab = ql(l, 'apre');
      const giu = piu(per(B.u, -cos(a)), B.f, sen(a)), e = piu(per(B.f, cos(a)), B.u, sen(a)), d = piu(per(giu, cos(ab)), B.z, s * sen(ab));
      const t = piu(per(d, cos(k)), e, -sen(k)), e1 = piu(per(e, cos(k)), d, sen(k)), g = piu(anca, d, L.coscia);
      return { ginocchio: g, caviglia: piu(g, t, L.gamba), t, e1 };
    }
    // piede che pende dalla caviglia: t la tibia verso il basso, e1 il suo davanti
    function piedeLibero(l, cav, t, e1, c) {
      const n = piu(per(t, -cos(c)), e1, -sen(c)), g = piedi[l].punte + ql(l, 'punte'), dita = unita(piu(per(piu(per(e1, cos(c)), t, -sen(c)), cos(g)), tr.B.z, segno[l] * sen(g))), o = piu(cav, n, -L.caviglia);
      p['tallone' + l] = piu(o, dita, -S.tallone); p['avampiede' + l] = piu(o, dita, S.avampiede); p['punta' + l] = piu(o, dita, L.piede - S.tallone);
      dir['suola' + l] = n; ang['tallone' + l] = 0;
    }
    for (const [lato, s] of [['D', 1], ['S', -1]]) {
      // gamba
      const anca = piu(bacino, tr.B.z, s * S.anche), modo = modi.gamba[lato];
      p['anca' + lato] = anca;
      if (modo === 'libere') {
        const g = gambaLibera(tr.B, lato, anca);
        p['ginocchio' + lato] = g.ginocchio; p['caviglia' + lato] = g.caviglia;
        for (const k of ['caviglia', 'ginocchio', 'anca']) ang[k + lato] = ql(lato, k);
        piedeLibero(lato, g.caviglia, g.t, g.e1, ql(lato, 'caviglia'));
      } else if (modo === 'ginocchio') {
        const t = ancora.stinco ?? STINCO, g = [ancora.x ?? 0, (ancora.y ?? 0) + FIGURA.raggi.gamba[0] * H, s * (ancora.largo ?? S.anche)], cav = piu(g, su(t), -L.gamba), c = detto(lato, 'caviglia') ? ql(lato, 'caviglia') : -38;
        p['ginocchio' + lato] = g; p['caviglia' + lato] = cav;
        ang['caviglia' + lato] = c; ang['ginocchio' + lato] = ql(lato, 'ginocchio'); ang['anca' + lato] = ql(lato, 'anca');
        piedeLibero(lato, cav, per(su(t), -1), avanti(t), c);
      } else {
        const x = piedi[lato], data = ancora.tipo === 'avambracci' || (ancora.tipo === 'piedi' && (lato === portante || !dati.asimmetrico));
        const rovescio = ql(lato, 'ginocchio') < 0 && (data || !!x.su !== !!ancora.su);   // oltre la linea dritta il ginocchio sta dietro
        const posto = (e, m) => {
          const cav = caviglia(lato, e, m), asse = meno(cav, anca);
          let piega = [-asse[1], asse[0], 0];   // davanti al ginocchio, sul piano della gamba: da quella parte il ginocchio si piega nel verso giusto
          if (storto) piega = piu(per(tr.B.f, -punto(asse, tr.B.u)), tr.B.u, punto(asse, tr.B.f));   // la stessa regola, nel telaio di un bacino girato
          if (rovescio) piega = per(piega, -1);
          const g = dueSegmenti(anca, cav, L.coscia, L.gamba, piega);
          return { cav, asse, g, gt: x.dorso ? gradi(g.mezzo[0] - cav[0], g.mezzo[1] - cav[1]) : gradi(g.mezzo[0] - cav[0], Math.hypot(g.mezzo[1] - cav[1], g.mezzo[2] - cav[2]) * Math.sign(g.mezzo[1] - cav[1] || 1)) };
        };
        // piede sulle punte o sul tallone senza un angolo scritto: si inclina da sé, quanto serve alla caviglia per restare comoda
        let inclina = 0;
        if (ancora.tipo === 'piedi' && lato !== portante && !dati.asimmetrico) eps[lato] = eps[portante];
        else if (x.punta && !detto(lato, 'tallone') && !(ancora.tipo === 'piedi' && lato === portante) && ancora.tipo !== 'avambracci') {
          let a = 0, b = 80;
          for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (posto(m).gt - m + x.pianta > (x.flessione ?? 24)) a = m; else b = m; }
          eps[lato] = (a + b) / 2;
        }
        if (x.tacco && !detto(lato, 'pianta')) { let a = -30, b = 130; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (giro(posto(eps[lato], m).gt + x.pianta + m) > (x.flessione ?? -12)) b = m; else a = m; } inclina = (a + b) / 2; }
        if (x.dorso && !detto(lato, 'pianta')) {   // il tallone si alza quanto chiede la caviglia, mai così poco da farla entrare nell'appoggio
          let a = 180 + DORSO[0], b = 180 + DORSO[1];
          for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (giro(posto(0, m - x.pianta).gt + m) > (x.flessione ?? -42)) b = m; else a = m; }
          inclina = (a + b) / 2 - x.pianta;
        }
        const { cav, asse, g, gt } = posto(eps[lato], inclina), pie = pianta(lato, inclina);
        if (g.manca > 0.01) guasti.push(`appoggi: il piede${x.su || x.y ? ' non arriva al suo appoggio' : ' non arriva a terra'}, mancano ${g.manca.toFixed(1)} cm`);
        let ginocchio = g.mezzo;
        if (ql(lato, 'ginocchia')) {   // il ginocchio gira attorno alla linea anca-caviglia: in fuori con il più, in dentro con il meno
          const u = unita(asse), piede = piu(anca, u, punto(meno(ginocchio, anca), u)), r = meno(ginocchio, piede);
          const fuori = unita(piu([0, 0, s], u, -u[2] * s));
          ginocchio = piu(piu(piede, r, cos(ql(lato, 'ginocchia'))), fuori, lungo(r) * sen(ql(lato, 'ginocchia')));
        }
        p['caviglia' + lato] = cav; p['ginocchio' + lato] = ginocchio;
        p['avampiede' + lato] = pie.in(S.avampiede, 0);
        p['punta' + lato] = pie.in(L.piede - S.tallone, 0);
        p['tallone' + lato] = pie.in(S.avampiede - (S.avampiede + S.tallone) * cos(eps[lato]), (S.avampiede + S.tallone) * sen(eps[lato]), -S.tallone);
        dir['suola' + lato] = pie.n;
        if (x.dorso) { const v = p['avampiede' + lato], z = p['punta' + lato][2]; p['punta' + lato] = [v[0] - (L.piede - S.tallone - S.avampiede), v[1], z]; dir['dita' + lato] = [0, -1, 0]; }
        let gT = gambaT, cT = cosciaT;
        if (!data) {
          gT = gt;
          cT = gradi(anca[0] - g.mezzo[0], anca[1] - g.mezzo[1]);
        }
        ang['caviglia' + lato] = giro(gT - eps[lato] + pie.i);
        ang['ginocchio' + lato] = storto && !data ? angoloFra(meno(anca, g.mezzo), meno(g.mezzo, cav)) * (rovescio ? -1 : 1) : giro(gT - cT);
        const e = meno(anca, g.mezzo);
        ang['anca' + lato] = storto && !data ? -gradi(punto(e, tr.B.f), punto(e, tr.B.u)) : giro(tr.tilt - cT);
        ang['tallone' + lato] = eps[lato];
      }

      // braccio
      const { u: U, f: F } = tr.To, Z = per(tr.To.z, s), giu = per(U, -1);
      const b = s < 0 && posa.sinistra ? { ...posa, ...posa.sinistra } : posa, w = k => b[k] ?? 0, maniera = modi.braccio[lato];
      const spalla = piu(piu(piu(p.collo, Z, L.spalle * cos(w('protrazione'))), F, L.spalle * sen(w('protrazione'))), U, L.spalle * sen(w('scapole')));
      // base del braccio: elevazione el nel piano pi (0 di lato, 30 scapolare, 90 in avanti); e = verso cui si piega il gomito a rotazione zero
      const base = (el, pi) => {
        const h = piu(per(Z, cos(pi)), F, sen(pi)), k = piu(per(Z, -sen(pi)), F, cos(pi));
        const h1 = piu(per(h, cos(el)), U, sen(el));   // dove finisce h quando il braccio sale
        return { d: piu(per(giu, cos(el)), h, sen(el)), e: piu(per(h1, sen(pi)), k, cos(pi)), l: piu(per(h1, cos(pi)), k, -sen(pi)) };
      };
      let d, f, gomito, polso, e, l, el, pi, ro, be, asse = null, dita = null;
      const aTerra = ancora.tipo === 'avambracci' || (ancora.tipo === 'fianco' && s < 0);
      if (maniera !== 'angoli' || aTerra) {
        let meta;
        if (aTerra) {
          gomito = ancora.tipo === 'fianco' ? [ancora.gomito, FIGURA.raggi.avambraccio[0] * H, 0] : [ancora.x, FIGURA.raggi.avambraccio[0] * H, s * (ancora.largo ?? L.spalle)];
          d = unita(meno(gomito, spalla)); gomito = piu(spalla, d, L.braccio); f = ancora.tipo === 'fianco' ? [0, 0, 1] : [1, 0, 0];
        } else {
          const polo = piu(piu(per(giu, cos(w('gomiti'))), Z, sen(w('gomiti'))), F, Math.tan(stringi(b.gomitiAvanti ?? GOMITI_AVANTI, -80, 80) * RAD)), m = [w('maniX'), w('maniY'), s * w('maniZ')];
          if (maniera === 'appoggio') {   // palmo piatto: il polso sta appena sopra la superficie, le dita ci scendono
            const g = w('dita'), scende = 18;
            dita = [cos(g) * cos(scende), -sen(scende), s * sen(g) * cos(scende)];
            meta = piu(m, dita, -PRESA); meta[1] = m[1] + ALTO_MANO + PRESA * sen(scende);
          } else {
            const rif = perLato(dati.maniRif, lato) || 'mondo', id = presaDi(dati, lato), a = id && trovaAttrezzo(dati, id);
            if (id && !(a && ATTREZZI[a.tipo].prese)) throw new Error('Presa su un attrezzo che non c\'è: ' + id);
            if (id) { const k = ATTREZZI[a.tipo].prese(a, { mec, corsa }, s, w); asse = k.asse; meta = k.punto; }
            else {
              const nel = (o, T) => piu(piu(piu(o, T.f, m[0]), T.u, m[1]), T.z, m[2]);
              if (rif === 'mondo' && !('maniX' in b) && 'gomito' in b) m[0] = spalla[0] + Math.sqrt(Math.max(0, portata(b.gomito) ** 2 - (spalla[1] - m[1]) ** 2 - (spalla[2] - m[2]) ** 2));   // "quanto avanti" dal gomito
              if (rif === 'mondo' && 'maniX' in b && !('maniY' in b) && 'gomito' in b) m[1] = spalla[1] - Math.sqrt(Math.max(0, portata(b.gomito) ** 2 - (spalla[0] - m[0]) ** 2 - (spalla[2] - m[2]) ** 2));   // "quanto in basso", per un carico appeso alle braccia
              meta = rif === 'mondo' ? m : rif === 'spalle' ? piu(p.collo, m) : rif === 'torace' ? nel(p.collo, tr.To) : rif === 'testa' ? nel(p.testa, tr.Te) : nel(bacino, tr.B);
            }
          }
          metaMani[lato] = meta;
          let verso = polo;
          if ('rotazione' in b && !('gomiti' in b)) {   // il gomito dove lo porta la rotazione della spalla scritta nella posa: l'angolo giusto si cerca attorno alla linea spalla-mano
            const v = unita(meno(meta, spalla)), n1 = unita(piu(Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], v, -punto(Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], v)));
            const n2 = [v[1] * n1[2] - v[2] * n1[1], v[2] * n1[0] - v[0] * n1[2], v[0] * n1[1] - v[1] * n1[0]], polare = g => piu(per(n1, cos(g)), n2, sen(g));
            const scarto = g => {
              const m = dueSegmenti(spalla, meta, L.braccio, L.avambraccio + (dita ? 0 : PRESA), polare(g)).mezzo, d = unita(meno(m, spalla)), f = unita(meno(meta, m)), el = angoloFra(d, giu), k = base(el, el < 1 ? 90 : gradi(punto(d, F), punto(d, Z)));
              return giro(gradi(punto(f, k.l), punto(f, k.e)) - w('rotazione'));
            };
            let g0 = 0, s0 = Infinity;
            for (let g = 0; g < 360; g += 15) { const x = Math.abs(scarto(g)); if (x < s0) { s0 = x; g0 = g; } }
            for (let passo = 7.5; passo > 0.02; passo /= 2) for (const g of [g0 - passo, g0 + passo]) { const x = Math.abs(scarto(g)); if (x < s0) { s0 = x; g0 = g; } }
            verso = polare(g0);
          }
          const r = dueSegmenti(spalla, meta, L.braccio, L.avambraccio + (dita ? 0 : PRESA), verso);
          if (r.manca > 0.01) guasti.push(`appoggi: la mano non arriva ${dita ? 'al suo appoggio' : 'all\'attrezzo'}, mancano ${r.manca.toFixed(1)} cm`);
          gomito = r.mezzo; d = unita(meno(gomito, spalla)); f = unita(meno(meta, gomito));
        }
        el = angoloFra(d, giu); pi = el < 1 ? 90 : gradi(punto(d, F), punto(d, Z));
        if (el <= 60 && (pi < -30 || pi > 150)) { el = -el; pi = giro(pi + 180); }   // braccio basso portato dietro: si legge come estensione
        be = angoloFra(d, f);
        ({ e, l } = base(el, pi));
        ro = be < 3 ? 0 : gradi(punto(f, l), punto(f, e));
      } else {
        el = w('spalla'); pi = w('piano'); ro = w('rotazione'); be = w('gomito');
        ({ d, e, l } = base(el, pi));
      }
      const er = piu(per(e, cos(ro)), l, sen(ro)), lr = piu(per(l, cos(ro)), e, -sen(ro));
      if (!f) f = piu(per(d, cos(be)), er, sen(be));
      if (!gomito) gomito = piu(spalla, d, L.braccio);
      polso = piu(gomito, f, L.avambraccio);
      const lato0 = piu(per(er, cos(be)), d, -sen(be));
      let pr = w('avambraccio');
      // su un'asta il pollice le sta parallelo: la rotazione dell'avambraccio si ricava, dei gradi scritti conta solo il segno (più = palmi in avanti)
      if (!asse && maniera === 'mani' && (dati.attrezzi || []).some(a => (ATTREZZI[a.tipo] || {}).asta && lati(a.dove).includes(lato))) asse = [0, 0, 1];
      const verso = asse && asse[2] ? per(asse, s * (pr < 0 ? 1 : -1)) : asse ? per(asse, pr < 0 ? -1 : 1) : dita && [sen(w('dita')), 0, -s * cos(w('dita'))];   // palmo a terra: il pollice sta verso l'altra mano
      if (verso) pr = stringi(gradi(-punto(lr, verso), punto(lato0, verso)), ...FIGURA.limiti.avambraccio);
      let pollice = piu(per(lato0, cos(pr)), lr, -sen(pr)), palmo = piu(per(lr, -cos(pr)), lato0, -sen(pr));
      const m = maniera !== 'angoli' ? 0 : w('polso');
      p['spalla' + lato] = spalla; p['gomito' + lato] = gomito; p['polso' + lato] = polso;
      p['mano' + lato] = piu(polso, dita || piu(per(f, cos(m)), palmo, sen(m)), PRESA);
      if (dita) { palmo = unita(piu([0, -1, 0], dita, dita[1])); pollice = verso; }
      dir['pollice' + lato] = pollice; dir['palmo' + lato] = palmo;
      Object.assign(ang, { ['spalla' + lato]: el, ['piano' + lato]: pi, ['rotazione' + lato]: ro, ['gomito' + lato]: be, ['avambraccio' + lato]: pr, ['polso' + lato]: dita ? -angoloFra(f, dita) : m });
    }
    ang.tallone = ang.talloneD;
    const esito = { dati, meta: metaMani, p, dir, tel, ang, mec, modi, corsa, guasti: [...new Set(guasti)] };
    // una leva che segue il corpo prende l'angolo che le dà la parte che la spinge
    (dati.attrezzi || []).forEach((a, i) => { if (a.tipo === 'leva' && a.segue) mec.leve[i] = levaSegue(a, esito); });
    return esito;
  }
  const DITA = 2 * FIGURA.raggi.piede[1] * H;   // quanto sono spesse le dita: con il piede sul dorso la suola sta più in alto di tanto
  const DORSO = [24, 85];   // gradi fra il piede e il piano, con le dita appoggiate sul dorso
  const STINCO = 100;   // in ginocchio: la tibia quasi stesa, con la punta del piede che tocca terra
  const ALTO_MANO = FIGURA.raggi.mano * H * 0.6;   // centro della mano aperta sopra la superficie a cui si appoggia
  // Il rullo di una leva resta a contatto con la gamba o con la coscia: dove tocca (cm dal ginocchio o dall'anca) e con che angolo della leva.
  // 0 gradi: la leva pende dal perno; con il più va in avanti.
  function levaSegue(a, f) {
    const l = a.lato || 'D', [n1, n2, r] = a.segue === 'coscia' ? ['anca', 'ginocchio', FIGURA.raggi.coscia] : ['ginocchio', 'caviglia', FIGURA.raggi.gamba];
    const A = f.p[n1 + l], v = meno(f.p[n2 + l], A), len = Math.hypot(v[0], v[1]), w = [v[0] / len, v[1] / len], m = a.parte === 'dietro' ? [w[1], -w[0]] : [-w[1], w[0]];   // m: il davanti di gamba e coscia
    const rag = t => ((r[0] + (r[1] - r[0]) * t / len) * H + (a.rullo ?? 6)), C = t => [A[0] + w[0] * t + m[0] * rag(t), A[1] + w[1] * t + m[1] * rag(t)], d = t => Math.hypot(C(t)[0] - a.x, C(t)[1] - a.y) - a.braccio;
    const hint = (a.dove ?? 0.8) * len;
    let scelto = null;
    for (let i = 0; i < 80; i++) { const [x, y] = [len * 1.1 * i / 80, len * 1.1 * (i + 1) / 80]; if (d(x) * d(y) <= 0 && (!scelto || Math.abs(x - hint) < Math.abs(scelto[0] - hint))) scelto = [x, y]; }
    let [x, y] = scelto || [hint, hint];
    if (scelto) for (let i = 0; i < 40; i++) { const k = (x + y) / 2; if (d(x) * d(k) <= 0) y = k; else x = k; }
    const c = C(x);
    return { gradi: gradi(c[0] - a.x, a.y - c[1]), dove: x, centro: [c[0], c[1], 0], tocca: !!scelto };
  }

  // Una posa fuori dai limiti è un errore: qui l'elenco, vuoto se va bene.
  // "errore": la posa è di una variante sbagliata, dove il ginocchio può andare poco oltre la linea dritta.
  function fuoriLimite(f, errore = false) {
    const esito = [];
    for (const [k, v] of Object.entries(f.ang)) {
      const nome = k.replace(/[DS]$/, ''), carico = FIGURA.limitiAppoggio[nome], l = k.slice(-1);
      const [a, b] = carico && (nome === 'polso' ? f.modi.braccio[l] === 'appoggio' : f.modi.punta[k === 'tallone' ? 'D' : l]) ? carico : (errore && FIGURA.limitiErrore[nome]) || FIGURA.limiti[nome];
      if (nome === 'piano' && Math.abs(sen(f.ang[k.replace('piano', 'spalla')])) < 0.35) continue;   // a braccio lungo il fianco o dritto sopra la testa (entro 20 gradi) il piano non conta
      if (nome === 'rotazione' && Math.abs(f.ang[k.replace('rotazione', 'gomito')]) < 5) continue;
      if (v < a - 0.01 || v > b + 0.01) esito.push(`${k} a ${Math.round(v)} gradi, ammessi da ${a} a ${b}`);
    }
    return esito;
  }

  // ---------- attrezzi ----------
  // Il registro: ogni tipo dice quali campi accetta, dove si afferra, che cosa è solido, come si disegna. Si aggiunge con registraAttrezzo (docs/figura.md, sezione D).
  const ATTREZZI = {};
  const lati = dove => (dove === 'manoD' ? ['D'] : dove === 'manoS' ? ['S'] : dove === 'mani' || dove === 'insieme' ? ['D', 'S'] : []);
  // Restituisce, per ogni attrezzo che la figura muove, centro, asse, massa e le mani che lo reggono.
  function attrezziMossi(dati, f) {
    const { p, dir, tel } = f, esito = [];
    (dati.attrezzi || []).forEach((a, indice) => {
      const t = ATTREZZI[a.tipo] || {};
      const metti = (centro, asse, kg, l = []) => esito.push({ a, indice, centro, asse, kg: kg || 0, lati: l });
      if (!t.inMano) return;
      if (a.dove === 'torace' || a.dove === 'bacino') {
        const [c, T] = a.dove === 'torace' ? [p.collo, tel.torace] : [p.bacino, tel.bacino];
        metti(piu(piu(c, T.f, a.x || 0), T.u, a.y || 0), a.tipo === 'manubrio' ? T.u : [0, 0, 1], a.kg, a.dove === 'bacino' ? ['D', 'S'] : []);
      } else if (a.dove === 'insieme') metti(piu(fra(p.manoD, p.manoS, 0.5), [0, -(a.sotto ?? 0), 0]), [0, 1, 0], a.kg, ['D', 'S']);   // appeso a due mani: sta a piombo
      else if (t.unoPerMano || lati(a.dove).length === 1) for (const l of lati(a.dove)) metti(p['mano' + l], dir['pollice' + l], a.kg, [l]);
      else metti(fra(p.manoD, p.manoS, 0.5), [0, 0, 1], a.kg, ['D', 'S']);
    });
    return esito;
  }
  // Dove il cavo c arriva all'attrezzo m: all'asta, all'anello della maniglia o al nodo della corda, che si dispone sulla linea della carrucola.
  const caviDi = (dati, m) => (dati.attrezzi || []).filter(c => c.tipo === 'cavo' && !['manubrio', 'bilanciere', 'ruota'].includes(m.a.tipo) && (!c.a || (m.lati.length === 1 && m.lati[0] === c.a)));
  function attacco(c, m, f) {
    const capo = [c.x, c.y, c.z || 0], v = meno(capo, m.centro), l = lungo(v), k = m.a.tipo === 'corda' ? Math.sqrt(Math.max(0, (m.a.lunga ?? 28) ** 2 - (dista(f.p.manoD, f.p.manoS) / 2) ** 2)) : m.a.tipo === 'maniglia' ? 11 : 0;
    return { capo, fine: k ? piu(m.centro, v, k / (l || 1)) : m.centro };
  }
  // Rettangoli pieni (panca, seduta, blocco): origine, direzione del piano, lunghezza, spessore, mezza larghezza, centro di lato.
  // Con f ciò che sta su un carrello o su una leva è dove la figura lo ha portato.
  function appoggiSolidi(dati, f) {
    return (dati.attrezzi || []).flatMap((a, indice) => {
      const c = a.z || 0;
      if (a.tipo === 'blocco') return [{ o: [a.x, a.y], i: 0, l: a.lungo, s: a.alto, z: a.largo ?? 60, c, indice }];
      if (a.tipo !== 'panca') { const t = ATTREZZI[a.tipo]; return t && t.solidi ? t.solidi(a, f || { mec: { leva: 0, carrello: 0, leve: {} } }).map(x => ({ z: 60, c, indice, ...x })) : []; }
      const s = 7, z = (a.largo ?? 28) / 2, esito = [];
      if (!a.inclinazione) return [{ o: [a.x - (a.schienale || 0), a.altezza], i: 0, l: (a.schienale || 0) + (a.seduta || 0), s, z, c, indice }];   // piana: un pezzo solo
      const destra = a.verso === 'destra';   // lo schienale sale verso sinistra, oppure verso destra per chi ci sta sopra a pancia in giù
      if (a.seduta) esito.push({ pezzo: 'seduta', o: [destra ? a.x - a.seduta : a.x, a.altezza], i: 0, l: a.seduta, s, z, c, indice });
      if (a.schienale) esito.push({ pezzo: 'schienale', o: [a.x, a.altezza], i: destra ? a.inclinazione : 180 - (a.inclinazione || 0), l: a.schienale, s, z, c, indice });
      return esito;
    });
  }
  // Profondità di un punto dentro un appoggio (positiva = dentro), per un segmento di raggio r
  function dentro(b, x, r) {
    if (Math.abs(x[2] - (b.c || 0)) > b.z) return -Infinity;
    const u = [cos(b.i), sen(b.i)], n = [-u[1] * (u[0] < 0 ? -1 : 1), u[0] * (u[0] < 0 ? -1 : 1)];   // n: verso l'alto
    const dx = x[0] - b.o[0], dy = x[1] - b.o[1], a = dx * u[0] + dy * u[1], h = dx * n[0] + dy * n[1];
    return Math.min(a, b.l - a, r - h, h + b.s + r);
  }
  // Quanto un punto è lontano dalla superficie più vicina (pavimento o appoggio): 0 la tocca, meno è dentro
  const vuotoSotto = (solidi, x, r) => Math.min(x[1] - r, ...solidi.map(s => -dentro(s, x, r)));

  // Stazioni del busto lungo la colonna: centro, inclinazione, quanto sporge dietro, davanti e ai fianchi. Quote della statura, stimate.
  // La parte alta segue le spalle: con le scapole in su o in avanti la sagoma le accompagna, fino a dove una scapola può scivolare.
  // Ogni stazione: centro, telaio, quanto sporge dietro, davanti e ai fianchi.
  function stazioniBusto(f, vista) {
    const { p, tel } = f, { bacino: B, lombare: Lo, torace: To } = tel, q = (a, b, k) => fra(p[a], p[b], k), sotto = (k, T, l) => piu(p[k], T.u, l * H);
    const F = To.f, U = To.u, v = meno(fra(p.spallaD, p.spallaS, 0.5), p.collo);
    const df = stringi(punto(v, F), -6, 7), sale = punto(v, U), du = stringi(sale, -4, 6), segui = (c, kf, ku) => piu(piu(c, F, df * kf), U, du * ku);
    // con le spalle indietro il petto resta aperto e la schiena non esce dal suo piano
    const alta = (c, kf, ku, die, dav, fia) => { const x = df * kf / H; return [segui(c, kf, ku), To, Math.min(die, 0.052 + x), Math.max(dav, dav * 0.9 - x), fia]; };
    // da supini, con le scapole vicine il petto sale: la sbarra lo tocca
    const petto = 3 / H * stringi(F[1], 0, 1) * stringi(-df / 5, 0, 1);
    // una schiena molto arrotolata (oltre 45 gradi) spinge in fuori la pancia: il davanti resta una curva sola, senza pieghe
    const pancia = 2.6 / H * stringi((angoloFra(B.u, To.u) - 45) / 20, 0, 1) * (punto(To.u, B.f) > 0 ? 1 : 0);
    const base = [
      [sotto('bacino', B, -0.036), B, 0.040, 0.022, 0.052],
      [sotto('bacino', B, -0.004), B, 0.064, 0.044, 0.086],
      [p.l5, medio(B, Lo), 0.050, 0.050 + pancia * 0.7, 0.080],
      [q('l5', 'd12', 0.55), Lo, 0.038 + pancia * 0.5, 0.050 + pancia, 0.077],
      [p.d12, medio(Lo, To), 0.044, 0.053 + petto * 0.7 + pancia * 0.8, 0.079],
      [q('d12', 'collo', 0.5), To, 0.055, 0.059 + petto, 0.097]
    ];
    if (vista === 'fronte') return [...base, [segui(q('d12', 'collo', 0.84), 0, 0.6), To, 0.052, 0.045, 0.112], [segui(sotto('collo', To, 0.006), 0, 0.9), To, 0.028, 0.018, 0.122],
      // di fronte la linea fra collo e spalla (il trapezio) sale con le spalle: di più in fuori, di meno vicino al collo
      [sotto('collo', To, 0.026 + sale * 0.95 / H), To, 0, 0, 0.085], [sotto('collo', To, 0.042 + sale * 0.6 / H), To, 0, 0, 0.026]];
    return [...base, alta(q('d12', 'collo', 0.8), 0.5, 0.4, 0.054, 0.052 + petto * 0.6, 0.112), alta(sotto('collo', To, -0.004), 0.95, 0.9, 0.043, 0.041, 0.122), alta(sotto('collo', To, 0.026), 0.9, 1, 0.025, 0.021, 0.085)];
  }
  // Quanto lo snodo della spalla sta dentro la sagoma di lato (negativo = fuori): il braccio nasce dal busto, non dal collo.
  function spallaDentro(f) {
    return Math.min(...['D', 'S'].map(l => spallaDentroLato(f, l)));
  }
  function spallaDentroLato(f, l) {   // misurata nel piano che taglia in due il torace: vale anche per un busto girato
    const T = f.tel.torace, piano = v => { const x = meno(v, f.p.d12); return [punto(x, T.f), punto(x, T.u)]; };
    const st = stazioniBusto(f, 'lato'), q = piano(f.p['spalla' + l]), giro = [...st.map(([c, t, a]) => piu(c, t.f, -a * H)), ...st.map(([c, t, , b]) => piu(c, t.f, b * H)).reverse()].map(piano);
    let in_ = false, vicino = Infinity;
    giro.forEach((a, i) => {
      const b = giro[(i + 1) % giro.length], v = [b[0] - a[0], b[1] - a[1]], w = [q[0] - a[0], q[1] - a[1]], t = stringi((v[0] * w[0] + v[1] * w[1]) / (v[0] ** 2 + v[1] ** 2 || 1), 0, 1);
      vicino = Math.min(vicino, Math.hypot(w[0] - v[0] * t, w[1] - v[1] * t));
      if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < a[0] + v[0] * (q[1] - a[1]) / v[1]) in_ = !in_;
    });
    return in_ ? vicino : -vicino;
  }
  // Quanto ogni parte si scosta dalla posa giusta, in cm. È la misura che decide che cosa si accende e che cosa resta tratteggiato.
  const PARTI = { coscia: ['anca', 'ginocchio'], gamba: ['ginocchio', 'caviglia'], piede: ['tallone', 'punta'], braccio: ['spalla', 'gomito'], avambraccio: ['gomito', 'mano'], mano: ['polso', 'mano'], tronco: ['bacino', 'collo'], testa: ['testa'], dorso: ['spalla', 'collo'], lombare: ['l5', 'd12'] };
  function scostamento(k, f, g, dati) {
    if (k === 'attrezzo' || PEZZI.includes(k)) { const a = attrezziMossi(dati, f), b = attrezziMossi(dati, g); return Math.max(0, ...a.map((m, i) => Math.max(dista(m.centro, b[i].centro), m.a.tipo === 'manubrio' ? dista(m.asse, b[i].asse) * 8 : 0))); }
    let d = 0;
    for (const n of PARTI[k]) for (const l of f.p[n] ? [''] : ['D', 'S']) d = Math.max(d, dista(f.p[n + l], g.p[n + l]));
    return d;
  }
  // Quanto una parte cambia di suo, tolto ciò che le arriva dalla parte a cui è attaccata: un braccio portato avanti dal busto non ha fatto nulla.
  function scartoProprio(k, f, g, solo) {
    if (k === 'attrezzo') return 0;   // va dove vanno le mani
    const nodi = { tronco: ['bacino', 'collo'], testa: ['collo', 'testa'] }[k];
    return Math.max(...(nodi ? [''] : solo ? [solo] : ['D', 'S']).map(l => { const [a, b] = (nodi || PARTI[k]).map(n => n + l); return dista(meno(f.p[b], f.p[a]), meno(g.p[b], g.p[a])); }));
  }
  // Una parte è davvero diversa? Testa e bassa schiena si giudicano dalla loro piega, non da dove le porta il resto del corpo.
  function diversa(nome, f, g, dati) {
    const [k, solo] = parteDi(nome);
    if (solo) return k === 'mano' ? dista(f.dir['pollice' + solo], g.dir['pollice' + solo]) > 0.2 : diversoLato(k, solo, f, g);
    const T = FIGURA.tolleranze, scarto = nomi => Math.max(...nomi.map(n => Math.abs((f.ang[n] || 0) - (g.ang[n] || 0)))), pollice = Math.max(...['D', 'S'].map(l => dista(f.dir['pollice' + l], g.dir['pollice' + l])));
    if (k === 'testa') return scarto(['collo', 'colloPiega', 'colloGira']) > T.diversoGradi;
    if (k === 'lombare') return scarto(['lombare', 'piega', 'torsione']) > T.diversoGradi * 2;
    if (k === 'mano') return pollice > 0.2;   // conta come è girata, non dove sta
    if (k === 'avambraccio' && pollice > 0.2) return true;
    if (PEZZI.includes(k)) return ritoccate(f.dati).length > 0;
    if (k === 'attrezzo' && (f.dati.ritoccati || []).length) return true;   // un attrezzo messo male lo è sempre
    if (k === 'tronco' && dista(f.tel.torace.z, g.tel.torace.z) > 0.12) return true;   // girato sul posto
    return scostamento(k, f, g, dati) > T.diverso;
  }
  const ritoccate = dati => (dati.ritoccati || []).map(k => trovaAttrezzo(dati, k)).filter(a => a && a.tipo === 'panca');   // le panche regolate male
  // Se destra e sinistra fanno cose diverse, si accende solo il lato che sbaglia.
  const diversoLato = (k, l, f, g) => (k === 'mano' || k === 'avambraccio') && dista(f.dir['pollice' + l], g.dir['pollice' + l]) > 0.2 || PARTI[k].some(n => dista(f.p[n + l], g.p[n + l]) > FIGURA.tolleranze.diverso);
  const RAGGI = FIGURA.raggi, r1 = k => [RAGGI[k][0] * H, RAGGI[k][1] * H];
  const ARTI = { coscia: ['anca', 'ginocchio', ...r1('coscia')], gamba: ['ginocchio', 'caviglia', ...r1('gamba')], piede: ['tallone', 'punta', 0.02 * H, 0.013 * H],
    braccio: ['spalla', 'gomito', ...r1('braccio')], avambraccio: ['gomito', 'polso', ...r1('avambraccio')], mano: ['polso', 'mano', RAGGI.avambraccio[1] * H, RAGGI.mano * H] };
  // Quanto un punto sta dentro il corpo, parte per parte: { parte: cm }, solo se positivo. "salta": parti da non guardare (la mano che impugna).
  function dentroCorpo(f, x, salta = [], r = 0) {
    const { p } = f, esito = {}, segna = (k, v) => { v += r; if (v > 0) esito[k] = Math.max(esito[k] || 0, v); };
    const arti = f.arti = f.arti || Object.keys(ARTI).flatMap(k => ['D', 'S'].map(l => { const [a, b, ra, rb] = ARTI[k], A = p[a + l], v = meno(p[b + l], A); return { k, chi: k + l, A, v, vv: punto(v, v), ra, rb }; }));
    for (const { k, chi, A, v, vv, ra, rb } of arti) {   // conti distesi: è il pezzo che gira di più
      const dx = x[0] - A[0], dy = x[1] - A[1], dz = x[2] - A[2], t = Math.min(1, Math.max(0, (dx * v[0] + dy * v[1] + dz * v[2]) / vv));
      const ex = dx - v[0] * t, ey = dy - v[1] * t, ez = dz - v[2] * t, raggio = ra + (rb - ra) * t, q = ex * ex + ey * ey + ez * ez;
      if (q < (raggio + r) ** 2 && !salta.includes(chi)) segna(k, raggio - Math.sqrt(q));
    }
    segna('testa', S.raggioTesta - dista(x, p.testa));
    const st = f.stazioni = f.stazioni || stazioniBusto(f, 'lato');
    for (let i = 0; i + 1 < st.length; i++) {
      const A = st[i], B = st[i + 1], a = A[0], b = B[0], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = ((x[0] - a[0]) * v[0] + (x[1] - a[1]) * v[1] + (x[2] - a[2]) * v[2]) / (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
      if (t < 0 || t > 1) continue;
      const m = j => A[j] + (B[j] - A[j]) * t, c = piu(A[0], v, t), T = medio(A[1], B[1]), d = punto(meno(x, c), T.f), dd = (d < 0 ? m(2) : m(3)) * H, ff = m(4) * H;
      segna('busto', (1 - Math.hypot(d / dd, punto(meno(x, c), T.z) / ff)) * Math.min(dd, ff));
    }
    return esito;
  }
  // Punti sulla superficie di un attrezzo: le due teste e l'impugnatura del manubrio, l'asta della sbarra e del bilanciere.
  function puntiAttrezzo(m) {
    const { a, centro, asse } = m, esito = [];
    if (ATTREZZI[a.tipo].puntiMosso) return ATTREZZI[a.tipo].puntiMosso(m);
    if (a.tipo === 'maniglia' || a.tipo === 'corda' || ATTREZZI[a.tipo].disegnaMosso) return [centro];
    if (a.tipo === 'ruota') { for (let g = 0; g < 360; g += 30) esito.push(piu(centro, [(a.raggio ?? 9) * cos(g), (a.raggio ?? 9) * sen(g), 0])); return esito; }
    if (a.tipo !== 'manubrio') {
      const mezza = a.mezza ?? (a.tipo === 'bilanciere' ? 100 : 55);
      for (let z = -mezza; z <= mezza; z += 4) for (const [i, j] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) esito.push(piu(centro, [i, j, z]));
      if (a.tipo === 'bilanciere') for (const s of [-1, 1]) for (let g = 0; g < 360; g += 30) esito.push(piu(centro, [(a.disco ?? 22) * cos(g), (a.disco ?? 22) * sen(g), s * (mezza - 12)]));
      return esito;
    }
    const r = a.raggio ?? 6, mezzo = a.mezzo ?? 12, sp = a.spessore ?? 7, u = unita(Math.abs(asse[1]) < 0.9 ? [asse[2], 0, -asse[0]] : [1, 0, 0]);
    const n1 = unita(piu(u, asse, -punto(u, asse))), n2 = [asse[1] * n1[2] - asse[2] * n1[1], asse[2] * n1[0] - asse[0] * n1[2], asse[0] * n1[1] - asse[1] * n1[0]];
    for (const s of [-1, 1]) for (const q of [mezzo - sp, mezzo - sp / 2, mezzo]) for (const k of [0, 0.5, 1]) for (let g = 0; g < (k ? 360 : 1); g += 45)
      esito.push(piu(piu(piu(centro, asse, s * q), n1, r * k * cos(g)), n2, r * k * sen(g)));
    return esito;
  }

  function baricentro(dati, f) {
    const M = FIGURA.masse, B = FIGURA.baricentri, { p } = f, voci = [[fra(p.bacino, p.collo, 0.5), M.tronco], [p.testa, M.testa]];
    for (const l of ['D', 'S']) voci.push([fra(p['anca' + l], p['ginocchio' + l], B.coscia), M.coscia], [fra(p['ginocchio' + l], p['caviglia' + l], B.gamba), M.gamba],
      [fra(p['tallone' + l], p['punta' + l], 0.5), M.piede], [fra(p['spalla' + l], p['gomito' + l], B.braccio), M.braccio],
      [fra(p['gomito' + l], p['polso' + l], B.avambraccio), M.avambraccio], [p['mano' + l], M.mano]);
    for (const m of attrezziMossi(dati, f)) if (m.kg) voci.push([m.centro, m.kg / FIGURA.peso]);
    const tot = voci.reduce((s, v) => s + v[1], 0);
    return per(voci.reduce((s, v) => piu(s, v[0], v[1]), [0, 0, 0]), 1 / tot);
  }
  // Dove il peso preme a terra: il baricentro, spostato da ciò che tirano i cavi con un peso dichiarato (kg). Restituisce [x, z].
  function pressione(dati, f) {
    const g = baricentro(dati, f), mossi = attrezziMossi(dati, f), massa = FIGURA.peso + mossi.reduce((s, m) => s + m.kg, 0);
    let [mx, mz, su] = [massa * g[0], massa * g[2], 0];
    for (const m of mossi) for (const c of caviDi(dati, m)) if (c.kg) {
      const { capo, fine } = attacco(c, m, f), t = per(unita(meno(capo, fine)), c.kg), h = m.centro;
      mx += h[1] * t[0] - h[0] * t[1]; mz += h[1] * t[2] - h[2] * t[1]; su += t[1];
    }
    return [mx / (massa - su), mz / (massa - su)];
  }
  // Quanto un punto [x, z] sta dentro l'area racchiusa dagli appoggi, in cm (negativo = fuori).
  function dentroBase(punti, x) {
    const ord = [...punti].sort((a, b) => a[0] - b[0] || a[1] - b[1]), giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const meta = l => { const h = []; for (const q of l) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop(); h.push(q); } h.pop(); return h; };
    const orlo = [...meta(ord), ...meta(ord.reverse())];
    let in_ = orlo.length > 2, vicino = Infinity;
    orlo.forEach((a, i) => {
      const b = orlo[(i + 1) % orlo.length], v = [b[0] - a[0], b[1] - a[1]], w = [x[0] - a[0], x[1] - a[1]], t = stringi((v[0] * w[0] + v[1] * w[1]) / (v[0] ** 2 + v[1] ** 2 || 1), 0, 1);
      vicino = Math.min(vicino, Math.hypot(w[0] - v[0] * t, w[1] - v[1] * t));
      if (giro(a, b, x) < 0) in_ = false;
    });
    return in_ ? vicino : -vicino;
  }
  // Quanto sono corsi il cavo, la leva o il carrello: serve al pacco pesi.
  function corsaDi(f, che) {
    if (che === 'carrello') return f.mec.carrello;
    if (che === 'leva') { const l = Object.values(f.mec.leve)[0]; return l ? l.gradi : f.mec.leva; }
    for (const m of attrezziMossi(f.dati, f)) for (const c of caviDi(f.dati, m)) { const { capo, fine } = attacco(c, m, f); return dista(capo, fine); }
    return 0;
  }
  return { H, L, S, PRESA, VISTE_FIGURA, ANCORE, CHIAVI_POSA, EVIDENZE, SI_AMMETTE, sen, cos, gradi, piu, meno, per, punto, lungo, unita, dista, fra, angoloFra, su, avanti,
    variante, linea, risolvi, fuoriLimite, attrezziMossi, appoggiSolidi, dentro, baricentro, stazioniBusto, dentroCorpo, puntiAttrezzo, VINCOLI, ARTI, PARTI, corrisponde, viste, scostamento, scartoProprio, diversa, spallaDentro,
    ATTREZZI, MODI, RIFERIMENTI, trovaAttrezzo, presaDi, modoGamba, modoBraccio, piedeDi, perLato, attacco, caviDi, vuotoSotto, pressione, dentroBase, corsaDi, diversoLato, parteDi, PEZZI, ritoccate, ALTO_MANO, DITA };
})();

// ---------- CONTROLLI DI REALISMO ----------
// controllaEsercizio('squat-manubrio') -> elenco dei difetti { variante, fase, regola, dettaglio }, vuoto se è tutto a posto.
// Accetta anche direttamente i dati di un esercizio. Controlla l'esecuzione corretta e ogni errore: un errore è un gesto sbagliato
// ma possibile, quindi può violare solo le regole che dichiara in "ammette" (l'elenco è in SI_AMMETTE).
function controllaEsercizio(id) {
  const F = Figura, T = FIGURA.tolleranze, dati = typeof id === 'string' ? ANIMAZIONI[id] : id;
  if (!dati) return [{ variante: '-', fase: '-', regola: 'dati', dettaglio: 'nessuna animazione per ' + id }];
  const difetti = [], visti = new Map(), misura = t => Math.max(0, ...(t.match(/\d+(\.\d+)?/g) || []).slice(0, 1).map(Number));
  // un difetto che dura molti istanti si dice una volta sola, con la misura peggiore
  const segnala = (variante, fase, regola, dettaglio) => {
    const chiave = [variante, fase, regola, dettaglio.replace(/[-\d.]+/g, '#')].join('|'), prima = visti.get(chiave);
    if (!prima) { const d = { variante, fase, regola, dettaglio }; visti.set(chiave, d); difetti.push(d); }
    else if (misura(dettaglio) > misura(prima.dettaglio)) prima.dettaglio = dettaglio;
  };

  // --- forma dei dati ---
  const dato = (ok, testo) => { if (!ok) segnala('-', '-', 'dati', testo); return ok; };
  const tipoAncora = (dati.ancora || { tipo: 'piedi' }).tipo;
  dato(F.VISTE_FIGURA.includes(dati.vista), 'vista sconosciuta: ' + dati.vista);
  dato(F.ANCORE.includes(tipoAncora), 'ancora sconosciuta: ' + tipoAncora);
  const misurato = x => ['min', 'max', 'almeno'].some(k => Number.isFinite(x[k])) || x.entro > 0, punti = new Set(Object.keys(F.risolvi({}, {}).p)), noto = n => n === undefined || Number.isFinite(n) || punti.has(n) || (n === 'schiena' && tipoAncora === 'schiena');
  const vincoloValido = x => F.VINCOLI.includes(x.tipo) && misurato(x) && noto(x.punto) && noto(x.rispetto) && (!['quota', 'avanti', 'largo'].includes(x.tipo) || x.punto) && (x.tipo !== 'angolo' || x.nome in FIGURA.limiti || ['tronco', 'dorso'].includes(x.nome)) && (!x.lato || ['D', 'S'].includes(x.lato)) && (x.tipo !== 'inclina' || ['coscia', 'gamba', 'braccio', 'avambraccio', 'piede'].includes(x.parte)) && (!x.fase || dati.fasi.some(f => f.chiave === x.fase));
  // attrezzi, appoggi e modi: un nome scritto male si scopre qui, non a schermo
  for (const a of dati.attrezzi || []) {
    const t = F.ATTREZZI[a.tipo];
    if (!dato(t, 'attrezzo sconosciuto: ' + a.tipo)) continue;
    for (const k of Object.keys(a)) dato(['tipo', 'id'].includes(k) || t.campi.includes(k), `attrezzo ${a.tipo}: campo sconosciuto "${k}"`);
    if (t.inMano) dato(['mani', 'insieme', 'manoD', 'manoS', 'torace', 'bacino'].includes(a.dove), `attrezzo ${a.tipo}: "dove" mancante o sconosciuto`);
  }
  for (const l of ['D', 'S']) {
    const g = F.perLato(dati.gambe, l), b = F.perLato(dati.braccia, l), r = F.perLato(dati.maniRif, l), id = F.presaDi(dati, l), a = id && F.trovaAttrezzo(dati, id);
    dato(!g || F.MODI.gambe.includes(g), 'modo delle gambe sconosciuto: ' + g);
    dato(!b || F.MODI.braccia.includes(b), 'modo delle braccia sconosciuto: ' + b);
    dato(!r || F.RIFERIMENTI.includes(r), 'riferimento delle mani sconosciuto: ' + r);
    dato(!id || (a && (F.ATTREZZI[a.tipo] || {}).prese), 'presa su un attrezzo che non c\'è o non si afferra: ' + id);
  }
  for (const id of [(dati.ancora || {}).su, (dati.piedi || {}).su, ((dati.piedi || {}).sinistra || {}).su]) dato(!id || (F.trovaAttrezzo(dati, id) || {}).tipo === 'carrello', '"su" indica un carrello che non c\'è: ' + id);
  const diverso = [dati.prese, dati.gambe, dati.braccia, dati.maniRif].some(x => x && typeof x === 'object' && x.D !== x.S) || !!(dati.piedi || {}).sinistra || tipoAncora === 'fianco' || !!(dati.ancora || {}).lato || (dati.attrezzi || []).some(a => ['manoD', 'manoS'].includes(a.dove));
  dato(!diverso || dati.asimmetrico, 'destra e sinistra fanno cose diverse: serve asimmetrico: true');
  if (difetti.length) return difetti;
  for (const e of dati.errori || []) for (const k of Object.keys(e.attrezzi || {})) dato(F.trovaAttrezzo(dati, k), `errore ${e.chiave}: attrezzo sconosciuto "${k}"`);
  dato(new Set(dati.fasi.map(f => f.chiave)).size === dati.fasi.length, 'due fasi con la stessa chiave');
  const pose = [['comune', dati.comune || {}], ...Object.entries(dati.pose)];
  for (const e of dati.errori || []) {
    pose.push(['errore ' + e.chiave, e.comune || {}], ...Object.entries(e.pose || {}).map(([n, p]) => [e.chiave + '/' + n, p]));
    dato(e.fase && dati.fasi.some(f => f.chiave === e.fase), `errore ${e.chiave}: fase sconosciuta`);
    dato(e.quando === undefined || (e.quando > 0 && e.quando <= 1), `errore ${e.chiave}: "quando" sta fra 0 e 1`);
    dato((e.evidenza || []).length > 0 && e.evidenza.every(x => F.EVIDENZE.includes(x)), `errore ${e.chiave}: evidenza mancante o sconosciuta`);
    dato((e.ammette || []).every(x => F.SI_AMMETTE.includes(x)), `errore ${e.chiave}: "ammette" contiene una regola che non si può sospendere`);
    const nomi = [...(e.evidenza || []), ...(e.trascina || [])];
    dato(dati.asimmetrico || !nomi.some(x => F.parteDi(x)[1]), `errore ${e.chiave}: una parte con il lato (cosciaD) serve solo se destra e sinistra sono diverse: asimmetrico: true`);
    dato(!nomi.some(x => F.PEZZI.includes(x)) || F.ritoccate(F.variante(dati, e.chiave).dati).length, `errore ${e.chiave}: "schienale" e "seduta" servono quando l'errore cambia una panca in "attrezzi"`);
    dato((e.trascina || []).every(x => F.EVIDENZE.includes(x)), `errore ${e.chiave}: "trascina" contiene una parte sconosciuta`);
    for (const x of e.mostra || []) dato(vincoloValido(x), `errore ${e.chiave}: "mostra" incompleto: ${x.tipo}`);
  }
  for (const [nome, posa] of pose) for (const [k, v] of [...Object.entries(posa).filter(x => x[0] !== 'sinistra'), ...Object.entries(posa.sinistra || {})]) dato(F.CHIAVI_POSA.includes(k) && Number.isFinite(v), `posa ${nome}: "${k}" non è un angolo conosciuto`);
  for (const x of dati.vincoli || []) dato(vincoloValido(x), 'vincolo sconosciuto o incompleto: ' + x.tipo);
  for (const e of dati.nonAnimati || []) dato(e.chiave && e.animato === false && e.motivo, 'errore non animato senza motivo: ' + e.chiave);
  dati.fasi.forEach((f, i) => dato(f.durata > 0 && (['eccentrica', 'concentrica', 'tenuta'].includes(f.tipo) || (f.tipo === 'entrata' && i === 0 && dati.fasi.length > 1 && dati.pose[f.da])), `fase ${f.chiave}: durata o tipo mancante`));
  for (const [k, x] of Object.entries(dati.passi || {})) dato(F.VISTE_FIGURA.includes(x.vista || dati.vista) && dati.fasi.some(f => f.chiave === x.fase), `passo ${k}: vista o fase sconosciuta`);
  if (difetti.length) return difetti;

  // --- tempi: la discesa del carico non è più veloce della salita ---
  const tempo = tipo => dati.fasi.filter(f => f.tipo === tipo).reduce((s, f) => s + f.durata, 0);
  if (tempo('eccentrica') && tempo('eccentrica') < tempo('concentrica')) segnala('corretto', '-', 'tempi', 'la fase eccentrica è più veloce della concentrica');

  // --- la persona ha la stessa grandezza in tutte le viste dell'esercizio ---
  const viste = F.viste(dati).map(v => FiguraDisegno.riquadro(dati, v)[2]);
  if (Math.max(...viste) / Math.min(...viste) > T.scala) segnala('-', '-', 'proporzioni', `una vista ingrandisce la persona di ${(Math.max(...viste) / Math.min(...viste)).toFixed(2)} volte`);

  const SEGMENTI = [['anca', 'ginocchio', 'coscia'], ['ginocchio', 'caviglia', 'gamba'], ['spalla', 'gomito', 'braccio'], ['gomito', 'polso', 'avambraccio'], ['polso', 'mano', 'presa']];
  const raggio = k => FIGURA.raggi[k][1] * FIGURA.statura * 0.8;
  const giusta = F.linea(F.variante(dati)), giusti = dati;
  for (const nome of ['corretto', ...(dati.errori || []).map(e => e.chiave)]) {
    const v = F.variante(giusti, nome), dati = v.dati, li = F.linea(v), ammessa = r => v.ammette.includes(r), tipoAncora = (dati.ancora || { tipo: 'piedi' }).tipo;
    const piede = { D: F.piedeDi(dati, 'D'), S: F.piedeDi(dati, 'S') }, giri = {};
    let primo = null, visibile = 0;
    const acceso = {}, spinte = {};
    const storia = [];
    for (const fase of li.fasi) {
      const corse = {}, tesi = {};
      let avvio = null;   // la posa all'inizio della fase: in una tenuta non deve cambiare
      for (let i = 0; i <= FIGURA.campioni; i++) {
        const t = fase.inizio + (fase.fine - fase.inizio) * Math.min(i / FIGURA.campioni, 1 - 1e-7), f = F.risolvi(dati, li.posa(t)), { p } = f, solidi = F.appoggiSolidi(dati, f);
        const di = (regola, testo) => { if (!ammessa(regola)) segnala(nome, fase.chiave, regola, testo); };
        for (const g of f.guasti) di('appoggi', g.replace('appoggi: ', ''));
        for (const g of F.fuoriLimite(f, !!v.errore)) segnala(nome, fase.chiave, 'limiti', g);

        // una tenuta è ferma davvero
        avvio = avvio || f;
        if (fase.tipo === 'tenuta') for (const k in p) { const d = F.dista(p[k], avvio.p[k]); if (d > T.ferma) di('tenuta', `nella tenuta ${k} si muove di ${d.toFixed(1)} cm`); }

        // il braccio nasce dal busto
        const dentroBusto = F.spallaDentro(f);
        if (dentroBusto < T.spalla) segnala(nome, fase.chiave, 'spalla', `lo snodo della spalla è a ${(T.spalla - dentroBusto).toFixed(1)} cm da dove il braccio si attacca al busto`);

        // lunghezze
        for (const l of ['D', 'S']) for (const [a, b, k] of SEGMENTI) {
          const attesa = k === 'presa' ? F.PRESA : F.L[k], d = F.dista(p[a + l], p[b + l]);
          if (Math.abs(d - attesa) > T.lunghezza) segnala(nome, fase.chiave, 'lunghezze', `${k}: ${d.toFixed(1)} cm invece di ${attesa.toFixed(1)}`);
        }

        // appoggi: fermi rispetto al primo istante
        primo = primo || f;
        // ciò che sta su un carrello è fermo rispetto al carrello
        const fermo = (k, su, rif, testo) => { const a = f.corsa(su), b = rif.corsa(su); if (F.dista(F.piu(p[k], a, -1), F.piu(rif.p[k], b, -1)) > T.appoggio) di(su ? 'carrello' : 'appoggi', testo || k + (su ? ' si sposta rispetto al carrello' : ' si sposta')); };
        for (const l of ['D', 'S']) {
          if (f.modi.gamba[l] !== 'piedi') continue;
          const x = piede[l], mobile = x.mobile === true || (Array.isArray(x.mobile) && x.mobile.includes(fase.chiave));   // un piede che in questa fase si sposta per davvero
          if (mobile) continue;
          const rif = Array.isArray(x.mobile) ? avvio : primo, tallone = tipoAncora !== 'avambracci' && !x.punta && !x.dorso;
          if (!x.tacco) for (const k of ['avampiede', 'punta']) fermo(k + l, x.su, rif);
          if (tallone) fermo('tallone' + l, x.su, rif);
          // e poggia davvero su qualcosa: il pavimento, un gradino, una pedana
          for (const k of x.dorso ? [] : x.tacco ? ['tallone'] : tallone ? ['tallone', 'avampiede'] : tipoAncora === 'avambracci' ? [] : ['avampiede'])
            if (Math.abs(F.vuotoSotto(solidi, p[k + l], 0)) > T.appoggio) di('appoggi', k + l + ' staccato da terra');
          if (x.dorso && Math.abs(F.vuotoSotto(solidi, p['avampiede' + l], F.DITA)) > T.appoggio) di('appoggi', `il dorso del piede ${l} non poggia su nulla`);
        }
        for (const l of ['D', 'S']) {
          if (tipoAncora === 'avambracci' || (tipoAncora === 'fianco' && l === 'S')) { fermo('gomito' + l, null, primo); fermo('mano' + l, null, primo); }
          if (f.modi.braccio[l] === 'appoggio') {   // palmo fermo, su una superficie
            fermo('mano' + l, null, primo); fermo('polso' + l, null, primo);
            const d = F.vuotoSotto(solidi, p['mano' + l], F.ALTO_MANO); if (Math.abs(d) > T.appoggio) di('appoggi', `mano${l} a ${Math.abs(d).toFixed(1)} cm dalla superficie`);
          }
          if (f.modi.gamba[l] === 'ginocchio') { const d = F.vuotoSotto(solidi, p['ginocchio' + l], FIGURA.raggi.gamba[0] * F.H); if (Math.abs(d) > T.appoggio) di('appoggi', `ginocchio${l} a ${Math.abs(d).toFixed(1)} cm dal suo appoggio`); }
          // chi si tiene a un attrezzo ha la mano sul punto di presa, girata come vuole l'impugnatura
          const id = F.presaDi(dati, l);
          if (id) {
            const a = F.trovaAttrezzo(dati, id), k = F.ATTREZZI[a.tipo].prese(a, f, l === 'D' ? 1 : -1, n => (l === 'S' ? (li.posa(t).sinistra || {})[n] : undefined) ?? li.posa(t)[n] ?? 0), d = F.dista(p['mano' + l], k.punto), g = F.angoloFra(f.dir['pollice' + l], k.asse);
            if (d > T.presa) segnala(nome, fase.chiave, 'presa', `mano${l} a ${d.toFixed(1)} cm dalla presa`);
            if (Math.min(g, 180 - g) > T.impugna) segnala(nome, fase.chiave, 'presa', `mano${l} storta di ${Math.min(g, 180 - g).toFixed(0)} gradi rispetto all'impugnatura`);
          }
        }
        if (tipoAncora === 'schiena') fermo('schiena', dati.ancora.su, primo);
        if (tipoAncora === 'bacino') fermo('bacino', dati.ancora.su, primo);
        if (dati.braccia === 'mani' && dati.maniRif === 'mondo' && (dati.attrezzi || []).some(a => a.tipo === 'bilanciere' && a.dove === 'mani') && Math.abs(p.manoD[1] - p.manoS[1]) > T.presa) di('appoggi', 'bilanciere storto');

        // niente sotto il pavimento o dentro un appoggio
        const parti = [['bacino', 'l5', F.S.dorso], ['l5', 'd12', F.S.dorso * 0.8], ['d12', 'collo', F.S.dorso]];
        for (const l of ['D', 'S']) parti.push(...SEGMENTI.slice(0, 4).map(([a, b, k]) => [a + l, b + l, raggio(k)]));
        for (const [a, b, r] of parti) for (let k = 0; k <= 6; k++) {
          const x = F.fra(p[a], p[b], k / 6), quota = x[1] - r;
          if (quota < -T.pavimento) segnala(nome, fase.chiave, 'pavimento', `${a}-${b} sotto il pavimento di ${(-quota).toFixed(1)} cm`);
          for (const s of solidi) { const d = F.dentro(s, x, r); if (d > T.panca) segnala(nome, fase.chiave, 'panca', `${a}-${b} dentro l'appoggio di ${d.toFixed(1)} cm`); }
        }
        for (const l of ['D', 'S']) for (const k of ['tallone', 'avampiede', 'punta']) for (const s of solidi) { const d = F.dentro(s, p[k + l], 0); if (d > T.panca) segnala(nome, fase.chiave, 'panca', `${k}${l} dentro l'appoggio di ${d.toFixed(1)} cm`); }
        const testa = p.testa[1] - F.S.raggioTesta;
        for (const l of ['D', 'S']) for (const [k, r] of [['tallone', 0], ['punta', 0], ['mano', F.ALTO_MANO]]) if (p[k + l][1] - r < -T.pavimento) segnala(nome, fase.chiave, 'pavimento', `${k}${l} sotto il pavimento di ${(r - p[k + l][1]).toFixed(1)} cm`);
        if (testa < -T.pavimento) segnala(nome, fase.chiave, 'pavimento', 'testa sotto il pavimento');
        for (const s of solidi) if (F.dentro(s, p.testa, F.S.raggioTesta) > T.panca) segnala(nome, fase.chiave, 'panca', 'testa dentro l\'appoggio');

        // baricentro e carico
        if (tipoAncora === 'mani') {   // appeso, o sulle parallele: il peso sta sulla verticale delle mani
          const d = Math.abs(F.baricentro(dati, f)[0] - F.fra(p.manoD, p.manoS, 0.5)[0]);
          if (d > T.appeso) di('baricentro', `baricentro a ${d.toFixed(1)} cm dalla verticale della presa`);
        }
        if (['piedi', 'libero', 'ginocchia', 'fianco'].includes(tipoAncora)) {   // l'area d'appoggio è fatta da tutto ciò che tocca: piedi, ginocchia, mani, avambraccio
          const base = [], tocca = (k, r) => { if (Math.abs(F.vuotoSotto(solidi, p[k], r)) <= T.appoggio + 0.01) base.push([p[k][0], p[k][2]]); };
          for (const l of ['D', 'S']) {
            if (f.modi.gamba[l] === 'ginocchio') { base.push([p['ginocchio' + l][0], p['ginocchio' + l][2]], [p['caviglia' + l][0], p['caviglia' + l][2]]); }
            else if (piede[l].dorso && f.modi.gamba[l] === 'piedi') tocca('avampiede' + l, F.DITA);
            else if (tipoAncora !== 'fianco') for (const k of ['tallone', 'avampiede', 'punta']) { const prima = base.length; tocca(k + l, 0); if (base.length > prima) { const [x, z] = base.pop(); base.push([x, z - 4], [x, z + 4]); } }   // la pianta è larga 8 cm
            if (f.modi.braccio[l] === 'appoggio') base.push([p['mano' + l][0], p['mano' + l][2]], [p['polso' + l][0], p['polso' + l][2]]);
            else if (F.presaDi(dati, l) && !(F.trovaAttrezzo(dati, F.presaDi(dati, l)).tipo === 'leva')) base.push([p['mano' + l][0], p['mano' + l][2]]);
          }
          if ((dati.attrezzi || []).some(a => a.tipo === 'ruota')) base.push([p.manoD[0], p.manoD[2]], [p.manoS[0], p.manoS[2]]);
          const passo = ['D', 'S'].some(l => piede[l].mobile === true || (Array.isArray(piede[l].mobile) && piede[l].mobile.includes(fase.chiave)));
          if (passo && fase.tipo !== 'tenuta' && i > 0 && i < FIGURA.campioni) base.length = 0;   // mentre un piede fa il passo il corpo è in movimento: l'equilibrio si giudica a passo finito
          const g = F.pressione(dati, f);
          if (tipoAncora === 'fianco') { const [a, b] = [p.cavigliaS[0], p.gomitoS[0]]; if (g[0] < a || g[0] > b) di('baricentro', 'baricentro fuori dall\'appoggio'); }
          else if (!passo || fase.tipo === 'tenuta' || i === 0 || i === FIGURA.campioni) {
            const d = base.length ? T.base - F.dentroBase(base, g) : Infinity;
            if (d > 0) di('baricentro', `baricentro fuori ${base.length ? (tipoAncora === 'piedi' ? 'dai piedi' : 'dagli appoggi') + ` di ${d.toFixed(1)} cm` : 'da ogni appoggio: nulla tocca terra'}`);
          }
        }
        const mossi = F.attrezziMossi(dati, f), meso = (F.L.piede / 2 - F.S.tallone) + ((dati.piedi || {}).x || 0);
        mossi.forEach((m, k) => {
          const punti = F.puntiAttrezzo(m), lato = m.lati.length ? m.lati : ['D', 'S'];
          const sotto = -Math.min(...punti.map(x => x[1]));
          if (sotto > T.pavimento) segnala(nome, fase.chiave, 'pavimento', `attrezzo sotto il pavimento di ${sotto.toFixed(1)} cm`);
          // l'attrezzo non passa dentro il corpo (la mano che impugna non conta), dentro un appoggio o dentro l'altro manubrio
          const salta = m.a.dove === 'torace' ? [] : lato.flatMap(l => ['mano' + l, 'avambraccio' + l]), peggio = {};
          for (const x of punti) {
            for (const [k, d] of Object.entries(F.dentroCorpo(f, x, salta))) peggio[k] = Math.max(peggio[k] || 0, d);
            for (const s of solidi) peggio.appoggio = Math.max(peggio.appoggio || 0, F.dentro(s, x, 0));
            if (lato.length === 1) peggio['altro manubrio'] = Math.max(peggio['altro manubrio'] || 0, lato[0] === 'D' ? -x[2] : x[2]);
          }
          for (const [k, d] of Object.entries(peggio)) if (d > T.attraversa) segnala(nome, fase.chiave, 'attraversa', `${m.a.tipo} dentro ${k} di ${d.toFixed(1)} cm`);
          // le mani restano sull'attrezzo: su un'asta entrambe sul suo asse, su un manubrio unito al suo capo
          if (m.a.tipo === 'corda' && F.dista(p.manoD, p.manoS) > 1.96 * (m.a.lunga ?? 28)) segnala(nome, fase.chiave, 'presa', 'le mani sono più lontane di quanto la corda permetta');
          if (lato.length === 2 && m.a.dove !== 'torace' && (m.a.tipo === 'manubrio' || F.ATTREZZI[m.a.tipo].asta)) for (const l of lato) {
            const h = F.meno(p['mano' + l], m.centro), lungo = Math.abs(F.punto(h, m.asse)), via = F.lungo(F.piu(h, m.asse, -F.punto(h, m.asse)));
            if (m.a.tipo === 'manubrio' ? lungo > (m.a.mezzo ?? 12) + 1 || via > (m.a.raggio ?? 6) + 1 : m.a.tipo === 'ruota' ? via > T.presa || lungo > (m.a.mezza ?? 16) : via > T.presa || lungo > (m.a.mezza ?? (m.a.tipo === 'bilanciere' ? 100 : 55)))
              segnala(nome, fase.chiave, 'presa', `la mano è a ${via.toFixed(1)} cm dall'attrezzo`);
            const storta = F.angoloFra(f.dir['pollice' + l], [0, 0, Math.sign(f.dir['pollice' + l][2])]);
            if (m.a.tipo !== 'manubrio' && storta > T.impugna) segnala(nome, fase.chiave, 'presa', `la mano è storta di ${storta.toFixed(0)} gradi rispetto all'asta`);
          }
          if (m.a.mesopiede && Math.abs(m.centro[0] - meso) > T.mesopiede) di('carico', `carico a ${Math.abs(m.centro[0] - meso).toFixed(1)} cm dal centro del piede`);
          const c = corse[k] = corse[k] || { da: m.centro, prima: m.centro, strada: 0 };
          c.strada += F.dista(c.prima, m.centro); c.prima = m.centro;
        });

        // cavo: teso e dritto dalla carrucola all'attrezzo, senza passare dentro il corpo; si allunga tirando, si accorcia tornando
        for (const m of mossi) for (const c of F.caviDi(dati, m)) {
          const { capo, fine } = F.attacco(c, m, f), l = F.dista(capo, m.centro), k = dati.attrezzi.indexOf(c) + '-' + m.lati.join(''), prima = tesi[k] ?? l;
          tesi[k] = l;
          if (l < 10) segnala(nome, fase.chiave, 'cavo', 'l\'attrezzo arriva alla carrucola');
          if ((fase.tipo === 'concentrica' && l < prima - T.cavo / 10) || (fase.tipo === 'eccentrica' && l > prima + T.cavo / 10)) segnala(nome, fase.chiave, 'cavo', 'il cavo si allenta: il carico va al contrario');
          for (let k = 0; k <= 20; k++) for (const [parte, d] of Object.entries(F.dentroCorpo(f, F.fra(capo, fine, k / 20), ['manoD', 'manoS', 'avambraccioD', 'avambraccioS'])))
            if (d > T.attraversa) segnala(nome, fase.chiave, 'cavo', `il cavo passa dentro ${parte} di ${d.toFixed(1)} cm`);
        }

        // attrezzi fissi e macchine: niente dentro il corpo (a parte chi li impugna) e ognuno si muove nel suo solo modo
        (dati.attrezzi || []).forEach((a, k) => {
          const tipo = F.ATTREZZI[a.tipo];
          if (tipo.punti && !tipo.inMano) {
            const peggio = {};
            for (const x of tipo.punti(a, f)) for (const [parte, d] of Object.entries(F.dentroCorpo(f, x, ['manoD', 'manoS', 'avambraccioD', 'avambraccioS']))) peggio[parte] = Math.max(peggio[parte] || 0, d);
            for (const [parte, d] of Object.entries(peggio)) if (d > T.attraversa) segnala(nome, fase.chiave, 'attraversa', `${a.tipo} dentro ${parte} di ${d.toFixed(1)} cm`);
          }
          if (tipo.controlla) for (const [regola, testo] of tipo.controlla(a, f, giri[k] = giri[k] || {}, k)) segnala(nome, fase.chiave, regola, testo);
        });

        // avambracci e mani non entrano nella testa, nel busto o nelle gambe
        for (const l of ['D', 'S']) for (const [a, b] of [['gomito', 'polso'], ['polso', 'mano']]) for (let k = 1; k <= 4; k++) {
          const r = FIGURA.raggi.avambraccio[1] * FIGURA.statura, x = F.fra(p[a + l], p[b + l], k / 4);
          // conta l'incontro fra la superficie dell'avambraccio e quella dell'altra parte
          for (const [parte, d] of Object.entries(F.dentroCorpo(f, x, ['manoD', 'manoS', 'avambraccioD', 'avambraccioS', 'braccioD', 'braccioS'], r))) if (d > T.corpo && !(parte === 'testa' && dati.maniRif === 'testa')) segnala(nome, fase.chiave, 'attraversa', `avambraccio dentro ${parte} di ${d.toFixed(1)} cm`);
        }

        const culmine = v.errore && v.errore.fase === fase.chiave && i === Math.round(FIGURA.campioni * (v.errore.quando ?? 1));   // dove l'errore si vede meglio
        // vincoli della fonte, dichiarati dall'esercizio. Con "fase" valgono alla sua fine, altrimenti sempre (l'entrata in posizione non conta)
        const prova = (x, di) => {
          const giu = [0, -1, 0], pr = primo.p, L1 = x.lato || 'D', due = x.lato ? [x.lato] : ['D', 'S'];
          if (x.tipo === 'polsi-sopra') for (const l of due) { const g = F.angoloFra(F.meno(p['mano' + l], p['gomito' + l]), [0, 1, 0]); if (g > x.entro) di('gravita', `avambraccio inclinato di ${g.toFixed(0)} gradi: il peso non sta sopra il gomito`); }
          if (x.tipo === 'carico-appeso') for (const m of mossi) { const g = F.angoloFra(F.meno(m.centro, F.fra(p.spallaD, p.spallaS, 0.5)), giu); if (g > x.entro) di('gravita', `carico a ${g.toFixed(0)} gradi dalla verticale delle spalle`); }
          if (x.tipo === 'gomiti-fermi') { const [g, q] = ['gomito' + L1, 'spalla' + L1], d = F.dista(F.meno(p[g], p[q]), F.meno(pr[g], pr[q])); if (d > x.entro) di('assetto', `il gomito si sposta di ${d.toFixed(1)} cm`); }
          if (x.tipo === 'busto-fermo') { const g = F.angoloFra(F.meno(p.collo, p.bacino), F.meno(pr.collo, pr.bacino)); if (g > x.entro) di('assetto', `il busto si inclina di ${g.toFixed(0)} gradi`); }
          if (x.tipo === 'linea') { const a = F.fra(p.cavigliaD, p.cavigliaS, 0.5), v = F.unita(F.meno(p.collo, a)), h = F.meno(p.bacino, a), d = F.lungo(F.piu(h, v, -F.punto(h, v))); if (d > x.entro) di('assetto', `bacino a ${d.toFixed(1)} cm dalla linea spalle-caviglie`); }
          if (x.tipo === 'tibie-verticali') { const g = F.angoloFra(F.meno(p.ginocchioD, p.cavigliaD), [0, 1, 0]); if (g > x.entro) di('assetto', `tibie inclinate di ${g.toFixed(0)} gradi`); }
          if (x.tipo === 'ginocchia-in-linea') {   // il ginocchio sta fra la linea anca-caviglia e la direzione del piede
            const b = F.meno(p.puntaD, p.talloneD), [an, gi, ca] = [p.ancaD, p.ginocchioD, p.cavigliaD], k = F.L.gamba / (F.L.gamba + F.L.coscia);
            const conf = [ca[2] + (gi[0] - ca[0]) * b[2] / b[0], ca[2] + (an[2] - ca[2]) * k].sort((m, q) => m - q), d = Math.max(conf[0] - gi[2], gi[2] - conf[1]);
            if (d > x.entro) di('assetto', `ginocchio ${gi[2] < conf[0] ? 'in dentro' : 'in fuori'} di ${d.toFixed(1)} cm rispetto al piede`);
          }
          if (x.tipo === 'contatto') {   // distanza fra la pelle e l'appoggio più vicino
            const mezzo = (a, b, n, k = 0.5) => [F.fra(p[a + L1], p[b + L1], k), (FIGURA.raggi[n][0] * (1 - k) + FIGURA.raggi[n][1] * k) * FIGURA.statura];
            const punti = { lombare: [F.fra(p.l5, p.d12, 0.5), F.S.dorso * 0.8], braccio: mezzo('spalla', 'gomito', 'braccio', x.dove), avambraccio: mezzo('gomito', 'polso', 'avambraccio', x.dove), gamba: mezzo('ginocchio', 'caviglia', 'gamba', x.dove), tallone: [p['tallone' + L1], 0], mano: [p['mano' + L1], F.ALTO_MANO],
              bacino: [p.bacino, F.S.dorso], torace: [F.fra(p.d12, p.collo, 0.7), F.S.dorso], testa: [p.testa, F.S.raggioTesta], schiena: [p.schiena, 0] };
            const [q, r] = punti[x.parte] || [F.fra(p['anca' + L1], p['ginocchio' + L1], x.dove ?? 0.6), (FIGURA.raggi.coscia[0] * 0.4 + FIGURA.raggi.coscia[1] * 0.6) * FIGURA.statura];
            const vuoto = F.vuotoSotto(solidi, q, r);
            if (vuoto > x.entro) di('contatto', `${x.parte} a ${vuoto.toFixed(1)} cm dall'appoggio`);
            if (vuoto < x.almeno) di('contatto', `${x.parte} a soli ${vuoto.toFixed(1)} cm dall'appoggio, ne servono ${x.almeno}`);
          }
          const fuori = v => v < (x.min ?? -Infinity) || v > (x.max ?? Infinity), ammessi = `da ${x.min ?? '...'} a ${x.max ?? '...'}`;
          if (x.tipo === 'angolo') { const g = x.nome === 'tronco' ? f.dir.tilt : x.nome === 'dorso' ? f.dir.tor : f.ang[x.nome + L1] ?? f.ang[x.nome] ?? 0; if (fuori(g)) di('assetto', `${x.nome} a ${g.toFixed(0)} gradi, la fonte chiede ${ammessi}`); }
          if (['avanti', 'quota', 'largo'].includes(x.tipo)) {   // distanza fra due punti in una direzione sola: avanti, in alto, dal centro in fuori
            const asse = { avanti: 0, quota: 1, largo: 2 }[x.tipo], d = p[x.punto][asse] - (Number.isFinite(x.rispetto) ? x.rispetto : x.rispetto ? p[x.rispetto][asse] : 0);
            if (fuori(d)) di('assetto', `${x.punto} ${{ avanti: 'in avanti', quota: 'in alto', largo: 'in fuori' }[x.tipo]} di ${d.toFixed(1)} cm rispetto a ${x.rispetto ?? 'zero'}, ammessi ${ammessi}`);
          }
          if (x.tipo === 'inclina') {   // quanto un osso è inclinato rispetto alla verticale, visto di lato: 0 in piedi, con il più il capo alto va in avanti
            const [a, b] = { coscia: ['ginocchio', 'anca'], gamba: ['caviglia', 'ginocchio'], braccio: ['gomito', 'spalla'], avambraccio: ['mano', 'gomito'], piede: ['tallone', 'avampiede'] }[x.parte], v = F.meno(p[b + L1], p[a + L1]), g = F.gradi(v[0], v[1]);
            if (fuori(g)) di('assetto', `${x.parte}${L1} inclinata di ${g.toFixed(0)} gradi, la fonte chiede ${ammessi}`);
          }
          if (x.tipo === 'braccio-appeso') for (const l of due) { const g = F.angoloFra(F.meno(p['mano' + l], p['spalla' + l]), giu); if (g > x.entro) di('gravita', `il braccio non pende a piombo: ${g.toFixed(0)} gradi`); }
          if (x.tipo === 'carico-su-anca') for (const m of mossi) {   // la piega dell'anca è la bisettrice fra il davanti del busto e quello della coscia
            const c = F.meno(p.bacino, F.fra(p.ginocchioD, p.ginocchioS, 0.5)), u = F.unita(F.piu(F.avanti(f.dir.tilt), F.unita([c[1], -c[0], 0]))), h = F.meno(m.centro, p.bacino), d = Math.abs(h[0] * u[1] - h[1] * u[0]);
            if (d > x.entro) di('assetto', `carico a ${d.toFixed(1)} cm dalla piega dell'anca`);
          }
        };
        for (const x of dati.vincoli || []) if (x.fase ? x.fase === fase.chiave && i === FIGURA.campioni : fase.tipo !== 'entrata') prova(x, di);
        // ciò che un errore deve far vedere, nel suo momento
        if (culmine) for (const x of v.errore.mostra || []) prova(x, (r, testo) => segnala(nome, fase.chiave, 'mostra', testo));

        // simmetria, nelle viste in cui si vedono i due lati
        if (v.vista !== 'lato' && !dati.asimmetrico) for (const k of Object.keys(p)) if (k.endsWith('D') && p[k.slice(0, -1) + 'S']) {
          const s = p[k.slice(0, -1) + 'S'];
          if (F.dista(p[k], [s[0], s[1], -s[2]]) > T.simmetria) segnala(nome, fase.chiave, 'simmetria', k.slice(0, -1) + ' diverso fra destra e sinistra');
        }

        // l'errore: che cosa si scosta dalla posa giusta, quando si accende, quanto si vede nella sua vista
        if (v.errore) {
          const c = F.risolvi(giusti, giusta.posa(F.corrisponde(li, t, giusta))), piatto = q => (v.vista === 'lato' ? [q[0], q[1]] : v.vista === 'alto' ? [q[2], q[0]] : [q[2], q[1]]);
          const salto = (a, b) => { const [x, y] = [piatto(a), piatto(b)]; return Math.hypot(x[0] - y[0], x[1] - y[1]); };
          for (const k of v.evidenza) (acceso[k] = acceso[k] || []).push(F.diversa(k, f, c, dati));
          for (const k of ['coscia', 'gamba', 'piede', 'braccio', 'avambraccio', 'tronco', 'testa']) {
            const detta = x => v.evidenza.includes(x) || (v.errore.trascina || []).includes(x);
            if (detta(k)) continue;
            const libere = ['D', 'S'].filter(l => !detta(k + l));   // un lato solo dichiarato: l'altro deve restare al suo posto
            if (libere.length === 1) spinte[k + libere[0]] = Math.max(spinte[k + libere[0]] || 0, F.scartoProprio(k, f, c, libere[0]));
            else if (libere.length) spinte[k] = Math.max(spinte[k] || 0, F.scartoProprio(k, f, c));
          }
          if (culmine) {
            for (const [k, solo] of v.evidenza.map(F.parteDi)) if (k !== 'mano') for (const n of F.PARTI[k] || []) for (const l of p[n] ? [''] : solo ? [solo] : v.vista !== 'lato' || dati.asimmetrico ? ['D', 'S'] : ['D']) visibile = Math.max(visibile, salto(p[n + l], c.p[n + l]));
            if (v.evidenza.includes('attrezzo')) F.attrezziMossi(giusti, c).forEach((m, k) => { visibile = Math.max(visibile, salto(mossi[k].centro, m.centro), m.a.tipo === 'manubrio' ? salto(mossi[k].asse, m.asse) * 13 : 0); });   // un manubrio girato
            if (['attrezzo', ...F.PEZZI].some(k => v.evidenza.includes(k)) && dati.ritoccati) { const prima = F.appoggiSolidi(giusti, c); solidi.forEach((s, k) => { if (prima[k] && (v.evidenza.includes('attrezzo') || !s.pezzo || v.evidenza.includes(s.pezzo))) for (const m of [0, s.l]) visibile = Math.max(visibile, Math.hypot(s.o[0] + m * F.cos(s.i) - prima[k].o[0] - m * F.cos(prima[k].i), s.o[1] + m * F.sen(s.i) - prima[k].o[1] - m * F.sen(prima[k].i))); }); }   // un appoggio regolato male
            if (v.evidenza.includes('tronco')) visibile = Math.max(visibile, salto(p.spallaD, c.p.spallaD), salto(p.spallaS, c.p.spallaS));   // un busto girato si vede dalle spalle
            if (v.segni.some(g => g.tipo === 'mani')) visibile = Math.max(visibile, F.dista(f.dir.palmoD, c.dir.palmoD) * 5);   // le mani ingrandite nel riquadro
          }
        }
        if (i < FIGURA.campioni) storia.push({ t, fase: fase.chiave, p });
      }
      for (const c of Object.values(corse)) { const d = F.dista(c.da, c.prima); if (d > 5 && c.strada / d > T.corsa && !ammessa('traiettoria')) segnala(nome, fase.chiave, 'traiettoria', 'il carico fa un giro inutile'); }
    }
    // ciò che nei dati si muove deve muovere qualcosa: una leva o un carrello scritti nella posa e non presenti fra gli attrezzi
    for (const k of ['leva', 'carrello']) if (Object.values(v.pose).some(x => x[k]) && !(dati.attrezzi || []).some(a => a.tipo === k)) segnala(nome, '-', 'dati', `la posa muove "${k}" ma fra gli attrezzi non c'è`);
    if (v.errore && visibile < T.differenza) segnala(nome, v.errore.fase, 'visibile', `l'errore si scosta dal corretto solo di ${visibile.toFixed(1)} cm nella sua vista`);
    for (const [k, vv] of Object.entries(acceso)) {   // il rosso si accende una volta per giro, e solo su ciò che è davvero diverso
      const volte = vv.filter((x, i) => x && !vv[(i + vv.length - 1) % vv.length]).length;
      if (!vv.includes(true)) segnala(nome, '-', 'evidenza', `${k} è in evidenza ma non cambia mai rispetto al corretto`);
      else if (volte > 1) segnala(nome, '-', 'evidenza', `${k} si accende ${volte} volte in un giro`);
    }
    for (const [k, d] of Object.entries(spinte)) if (d > T.trascina) segnala(nome, '-', 'errore-puro', `${k} cambia posizione di ${d.toFixed(1)} cm senza essere in evidenza né in "trascina"`);

    // scatti: velocità e accelerazione di ogni segmento, fra istanti vicini (anche fra una fase e l'altra e a fine giro)
    const n = storia.length, capo = storia.findIndex(x => x.t >= li.ritorno - 1e-9), dopo = i => (i + 1 < n ? i + 1 : capo), vicino = (a, b) => (b.t > a.t ? b.t - a.t : li.durata - a.t + b.t - li.ritorno);
    for (const [a, b, k] of [...(dati.asimmetrico ? ['D', 'S'] : ['D']).flatMap(l => SEGMENTI.slice(0, 4).map(([a, b, k]) => [a + l, b + l, k])), ['bacino', 'l5', 'bacino'], ['d12', 'collo', 'tronco'], ['collo', 'testa', 'testa']]) {
      const verso = s => F.unita(F.meno(s.p[b], s.p[a]));
      for (let i = 0; i < n; i++) {
        const A = storia[i], B = storia[dopo(i)], C = storia[dopo(dopo(i))], h1 = vicino(A, B), h2 = vicino(B, C);
        if (!h1 || !h2) continue;
        const va = F.per(F.meno(verso(B), verso(A)), 1 / h1), vb = F.per(F.meno(verso(C), verso(B)), 1 / h2), g = 180 / Math.PI;
        if (F.lungo(va) * g > T.velocita) segnala(nome, A.fase, 'scatti', `${k}: ${Math.round(F.lungo(va) * g)} gradi al secondo`);
        else if (F.lungo(F.meno(vb, va)) * g / ((h1 + h2) / 2) > T.accelerazione) segnala(nome, B.fase, 'scatti', `${k}: cambio di velocità brusco`);
      }
    }
  }
  return difetti;
}

// ---------- DISEGNO ----------
// Ogni fotogramma è il contenuto di un svg, ricostruito per intero: poche decine di forme. I colori sono classi (src/12-stile-figura.css).
const FiguraDisegno = (() => {
  const F = Figura, { H, L, S } = F, R = FIGURA.raggi, n = x => (Math.round(x * 100) / 100 + 0).toString();
  const FIANCO = 0.1 * H;   // cm dal centro: di lato, un cavo che sta tutto più in fuori di così passa davanti al busto e alla gamba vicina
  const PIANO = { lato: v => [v[0], -v[1]], fronte: v => [-v[2], -v[1]], alto: v => [-v[2], v[0]], retro: v => [v[2], -v[1]] };
  const VERSO = { lato: [0, 0, 1], fronte: [1, 0, 0], alto: [0, 1, 0], retro: [-1, 0, 0] };   // dov'è chi guarda
  const cerchio = (c, q, r) => `<circle class="${c}" cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}"/>`;
  const riga = (c, a, b) => `<line class="${c}" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
  const via = (c, d) => `<path class="${c}" d="${d}"/>`;

  // arto affusolato: due cerchi uniti dalle tangenti
  function capsula(classe, a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (d <= Math.abs(ra - rb) + 0.01) return cerchio(classe, ra > rb ? a : b, Math.max(ra, rb));
    const v = Math.atan2(dy, dx), k = Math.acos((ra - rb) / d), su = (c, r, g) => n(c[0] + r * Math.cos(g)) + ' ' + n(c[1] + r * Math.sin(g));
    return via(classe, `M${su(a, ra, v - k)}L${su(b, rb, v - k)}A${n(rb)} ${n(rb)} 0 ${k > Math.PI / 2 ? 1 : 0} 1 ${su(b, rb, v + k)}L${su(a, ra, v + k)}A${n(ra)} ${n(ra)} 0 ${k < Math.PI / 2 ? 1 : 0} 1 ${su(a, ra, v - k)}Z`);
  }
  // curva morbida e chiusa che passa per tutti i punti
  function morbida(punti) {
    const m = punti.length, q = i => punti[(i + m) % m];
    let d = `M${n(q(0)[0])} ${n(q(0)[1])}`;
    for (let i = 0; i < m; i++) {
      const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return d + 'Z';
  }
  // la stessa curva, aperta: un tratto
  function aperta(punti) {
    const m = punti.length, q = i => punti[Math.max(0, Math.min(m - 1, i))];
    let d = `M${n(q(0)[0])} ${n(q(0)[1])}`;
    for (let i = 0; i + 1 < m; i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }
    return d;
  }
  // sagoma del busto dalle stazioni lungo la colonna: profilo di lato, fianchi di fronte (e dall'alto, da sdraiati)
  // Ogni stazione è un'ellisse: se ne disegna l'ombra, quindi un busto girato passa da solo dal profilo ai fianchi.
  function busto(f, vista) {
    const P = PIANO[vista], w = VERSO[vista], T = f.tel.torace, stazioni = F.stazioniBusto(f, 'lato'), di = (lista, v = 1) => {
      const a = [], b = [];
      for (const [c, t, dietro, davanti, fianco] of lista) {
        const m = [t.u[1] * w[2] - t.u[2] * w[1], t.u[2] * w[0] - t.u[0] * w[2], t.u[0] * w[1] - t.u[1] * w[0]], l = F.lungo(m), n1 = l > 0.05 ? F.per(m, 1 / l) : t.z;
        const orlo = s => { const x = s * F.punto(n1, t.f), y = s * F.punto(n1, t.z), d = (x < 0 ? dietro : davanti) * H, k = fianco * H, h = Math.hypot(d * x, k * y); return h < 1e-9 ? c : F.piu(F.piu(c, t.f, d * d * x / h), t.z, k * k * y / h); };
        a.push(P(orlo(-v))); b.unshift(P(orlo(v)));
      }
      return [a, b];
    };
    const largo = Math.sqrt(Math.max(0, 1 - F.punto(T.z, w) ** 2)), k = largo < 0.05 ? 0 : largo > 0.95 ? 1 : (largo - 0.05) / 0.9, q = k * k * (3 - 2 * k);   // quanto il busto è girato verso chi guarda
    const [a, b] = q < 1 ? di([...stazioni, ...(q ? [stazioni[8]] : [])]) : [], fronte = F.stazioniBusto(f, 'fronte');
    if (!q) return { contorno: morbida([...a, ...b]), schiena: a };
    const [c, d] = di(fronte, q === 1 ? -1 : 1);
    if (q === 1) return { contorno: morbida([...c, ...d]), schiena: c, spalle: [c, [...d].reverse()] };
    // a metà strada fra profilo e fronte: dal bacino al petto i punti coincidono già, in alto si passa da una forma all'altra
    const mescola = (x, y) => x.map((v, i) => [v[0] + (y[i][0] - v[0]) * q, v[1] + (y[i][1] - v[1]) * q]), e = mescola(a, c), g = mescola(b, d);
    return { contorno: morbida([...e, ...g]), schiena: e };
  }

  // manubrio: due teste cilindriche e un'impugnatura, viste secondo l'orientamento vero dell'asse
  function manubrio(m, vista, evid) {
    const P = PIANO[vista], c = P(m.centro), t = P(m.asse), corto = Math.hypot(...t), g = Math.atan2(t[1], t[0]) * 180 / Math.PI, fondo = Math.sqrt(Math.max(0, 1 - corto * corto));
    const r = m.a.raggio ?? 6, mezzo = m.a.mezzo ?? 12, sp = m.a.spessore ?? 7, w = sp * corto + 2 * r * fondo, x = (mezzo - sp / 2) * corto, rx = 1.4 + (r - 1.4) * fondo;
    const testa = s => `<rect class="fig-attrezzo${evid}" x="${n(s * x - w / 2)}" y="${n(-r)}" width="${n(w)}" height="${n(2 * r)}" rx="${n(rx)}"/>`;
    const gira = `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(g)})">`;
    return { dietro: `${gira}${testa(-1)}<line class="fig-manico" x1="${n(-x)}" y1="0" x2="${n(x)}" y2="0"/></g>`, davanti: `${gira}${testa(1)}</g>` };
  }

  // solo il profilo esterno, per ciò che un'altra parte copre
  function contornoManubrio(m, vista) {
    const P = PIANO[vista], c = P(m.centro), t = P(m.asse), g = Math.atan2(t[1], t[0]) * 180 / Math.PI, r = m.a.raggio ?? 6, x = m.a.mezzo ?? 12, i = x - (m.a.spessore ?? 7), k = 1.5;
    return `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(g)})"><path d="M${-x} ${-r}H${-i}V${-k}H${i}V${-r}H${x}V${r}H${i}V${k}H${-i}V${r}H${-x}Z"/></g>`;
  }
  // Le mani ingrandite sulla sbarra, viste da chi guarda la persona di fronte: palmo (dita che passano davanti) o dorso (la mano copre la sbarra).
  function manoIngrandita(x, y, palmo, lato, giusta) {
    const w = 48, h = 53, c = giusta ? 'fig-si' : 'fig-no', d = (k, q) => via(k, q), s = palmo ? -lato : lato;   // s: da che parte sta il pollice
    const dita = [-1.5, -0.5, 0.5, 1.5].map(i => i * 5.2);
    let e = `<g transform="translate(${n(x)} ${n(y)})"><rect class="fig-riquadro ${c}" x="0" y="0" width="${w}" height="${h}" rx="4"/>`;
    const barra = `<line class="fig-barra" x1="3" y1="17" x2="${w - 3}" y2="17"/>`, polso = capsula('fig-mano', [w / 2, 27], 8, [w / 2, 35], 5.8);
    if (palmo) {
      e += polso + `<rect class="fig-mano" x="${w / 2 - 11}" y="15" width="22" height="17" rx="6"/>` + cerchio('fig-palmo', [w / 2, 25.5], 5.2) + barra;
      e += dita.map(i => `<rect class="fig-mano" x="${n(w / 2 + i - 2.4)}" y="8.5" width="4.8" height="12.5" rx="2.4"/>`).join('');   // le dita scavalcano la sbarra e vengono avanti
      e += capsula('fig-mano', [w / 2 + s * 9, 26], 2.5, [w / 2 + s * 15, 20.5], 2.2);
    } else {
      e += barra + capsula('fig-mano', [w / 2 + s * 8, 24], 2.6, [w / 2 + s * 15, 17.5], 2.3) + polso + `<rect class="fig-mano" x="${w / 2 - 11}" y="10" width="22" height="22" rx="6"/>`;
      e += dita.map(i => cerchio('fig-nocca', [w / 2 + i, 13.5], 1.3)).join('') + [-1, 0, 1].map(i => riga('fig-nocca-riga', [w / 2 + i * 5.2, 15.5], [w / 2 + i * 5.2, 22])).join('');
    }
    e += giusta ? d('fig-segno-si', `M5 7.5l2 2l4 -4.5`) : d('fig-segno-no', 'M5 5l5 5M10 5l-5 5');
    return e + `<text class="fig-scritta" x="${w / 2}" y="${h - 3.4}">${palmo ? 'palmo' : 'dorso'}</text></g>`;
  }

  // l'asta sagomata: due pieghe a V dove si impugna, sul piano degli avambracci
  function sagoma(c, mezza, m, f, P) {
    const v = F.unita(F.meno(f.p.manoD, f.p.gomitoD)), q = P([v[0], v[1], 0]), z = Math.abs(f.p.manoD[2] - m.centro[2]), giu = 3.2;
    const punti = [[-mezza, 0], [-z - 9, 0], [-z + 5, giu], [-z + 11, giu * 0.4], [0, -giu * 0.5], [z - 11, giu * 0.4], [z - 5, giu], [z + 9, 0], [mezza, 0]].filter((x, i, t) => !i || x[0] > t[i - 1][0]);
    return via('fig-sagoma', punti.map(([x, y], i) => (i ? 'L' : 'M') + n(c[0] + x + q[0] * y) + ' ' + n(c[1] + q[1] * y)).join(''));
  }
  // a che punto del suo viaggio il pacco pesi è fermo in basso: la fine della fase in cui il carico torna giù
  const riposi = new WeakMap();
  function riposo(li, a, k) {
    if (a.tipo !== 'pacco') return 0;
    if (!riposi.has(li)) riposi.set(li, {});
    const gia = riposi.get(li);
    if (!(k in gia)) { const giu = li.fasi.filter(x => x.tipo === 'eccentrica').pop(); gia[k] = F.corsaDi(F.risolvi(li.v.dati, li.posa(giu ? giu.fine - 1e-6 : 0)), a.segue); }
    return gia[k];
  }

  // forme(dati, linea, istante, { fantasma }) -> il contenuto dell'svg
  function forme(li, istante, riquadro, fantasma) {
    const { v } = li, dati = v.dati, vista = v.vista, P = PIANO[vista], f = F.risolvi(dati, li.posa(istante)), { p, dir, tel } = f, fase = li.fase(istante);
    const fuori = F.fuoriLimite(f, !!v.errore);
    if (fuori.length) throw new Error('Posa fuori dai limiti: ' + fuori[0]);
    const giusti = fantasma ? fantasma.v.dati : dati, g0 = fantasma ? F.risolvi(giusti, fantasma.posa(F.corrisponde(li, istante, fantasma))) : null;
    const fianco = (dati.ancora || {}).tipo === 'fianco', davanti = vista === 'fronte' || vista === 'retro', disteso = dati.sdraiato ?? Math.min(Math.abs(tel.torace.u[1]), Math.abs(tel.bacino.u[1])) < 0.5, intero = vista !== 'alto' || disteso;   // dall'alto le gambe si vedono solo se la persona è sdraiata
    const accese = new Set(v.evidenza.filter(k => !g0 || F.diversa(k, f, g0, dati)));   // si accende solo la parte che è davvero diversa
    const accesa = (k, l) => accese.has(k + (l || '')) || (accese.has(k) && !(l && g0 && dati.asimmetrico && !F.diversoLato(k, l, f, g0)));
    const ev = (k, l) => (accesa(k, l) ? ' fig-evid' : ''), pezzi = [], metti = (z, s) => pezzi.push([z, s]);
    const [x0, , larg] = riquadro, fondo = v => F.punto(v, VERSO[vista]), prof = k => fondo(p[k]);
    const mossi = F.attrezziMossi(dati, f), lati = vista === 'lato' && !dati.asimmetrico ? ['D'] : ['S', 'D'], solidi = F.appoggiSolidi(dati, f);
    const male = s => {
      const a = (dati.attrezzi || [])[s.indice], pezzo = a && a.tipo === 'panca' && F.PEZZI.some(k => accese.has(k) && (!s.pezzo || s.pezzo === k));
      return a && (accese.has('attrezzo') || pezzo) && (dati.ritoccati || []).some(k => F.trovaAttrezzo(dati, k) === a) ? ' fig-evid' : '';
    };   // un appoggio regolato male
    let sotto = '', sopra = '';

    // --- ciò che sta fermo ---
    if (vista !== 'alto') sotto += riga('fig-pavimento', [x0, 0], [x0 + larg, 0]);
    if (vista === 'lato') {
      for (const s of solidi) sotto += `<rect class="fig-appoggio${male(s)}" x="0" y="${n(s.i > 90 ? -s.s : 0)}" width="${n(s.l)}" height="${n(s.s)}" rx="${n(Math.min(2.5, s.s / 2))}" transform="translate(${n(s.o[0])} ${n(-s.o[1])}) rotate(${n(-s.i)})"/>`;
      for (const a of dati.attrezzi || []) {
        if (a.tipo === 'panca') for (const x of a.gambe || [a.x - (a.schienale || 0) * 0.75, a.x + (a.seduta || 0) * 0.7]) {
          const s = a.inclinazione ? solidi.find(s => s.indice === dati.attrezzi.indexOf(a) && F.sen(s.i) > 0 && (x - s.o[0]) * F.cos(s.i) > 0) : null;   // sotto uno schienale inclinato la gamba arriva fin lassù
          sotto += riga('fig-struttura', [x, -a.altezza + 9 - (s ? Math.min(s.l * F.sen(s.i), (x - s.o[0]) * F.sen(s.i) / F.cos(s.i)) : 0)], [x, -1.5]);
        }
        if (a.tipo === 'cavo') sotto += cerchio('fig-carrucola', [a.x + (a.ruota ? a.ruota[0] : 5), -a.y - (a.ruota ? a.ruota[1] : 0)], 5);   // il cavo scende dal bordo della ruota
        if (a.tipo === 'telaio') sotto += via('fig-telaio', a.punti.map((q, i) => (i ? 'L' : 'M') + n(q[0]) + ' ' + n(-q[1])).join(''));
      }
    }
    if (davanti) {   // panca, sedili e cuscini visti di punta: stanno davanti o dietro il corpo secondo la loro posizione
      for (const s of solidi) if (s.z < 60) metti((s.o[0] + s.l * F.cos(s.i) / 2) * (vista === 'retro' ? -1 : 1), `<rect class="fig-appoggio${male(s)}" x="${n((vista === 'retro' ? s.c : -s.c) - s.z)}" y="${n(-s.o[1] - Math.max(0, s.l * F.sen(s.i)))}" width="${n(2 * s.z)}" height="${n(s.s + Math.abs(s.l * F.sen(s.i)))}" rx="2.5"/>`);
      for (const a of dati.attrezzi || []) {
        if (a.tipo === 'panca') metti(-100, riga('fig-struttura', [0, -a.altezza + 7], [0, -1.5]));
        if (a.tipo === 'cavo') metti(-100, `<rect class="fig-carrucola" x="${n(P([0, 0, a.z || 0])[0] - 1.5)}" y="${n(-a.y - 5)}" width="3" height="10" rx="1"/>`);
      }
    }
    if (vista === 'alto') for (const a of dati.attrezzi || []) if (a.tipo === 'cavo' && a.z) metti(-1, cerchio('fig-carrucola', P([a.x, 0, a.z]), 3));
    if (vista === 'alto' && disteso) for (const s of solidi) {
      const a = s.o[0], b = a + s.l * F.cos(s.i);
      metti(-1, `<rect class="fig-appoggio${male(s)}" x="${n(-s.c - s.z)}" y="${n(Math.min(a, b))}" width="${n(2 * s.z)}" height="${n(Math.abs(b - a))}" rx="2.5"/>`);
    }
    // una freccia fra due punti: { snodo, da: [x, y], a: [x, y] }, in cm dallo snodo. Di fronte e dall'alto x va in fuori, su entrambi i lati
    const freccia = (a, b, classe) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (x, y) => n(b[0] - u[0] * x - u[1] * y) + ' ' + n(b[1] - u[1] * x + u[0] * y);
      const d = `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}M${q(4, -4)}L${q(0, 0)}L${q(4, 4)}`;
      return via('fig-orlo', d) + via(classe, d);
    };
    for (const g of dati.guide || []) {
      if ((g.vista || dati.vista) !== vista || (g.fasi && !g.fasi.includes(fase.chiave))) continue;
      if (g.tipo === 'orizzontale') { const y = -(p[g.snodo] ? p[g.snodo][1] : g.y); sotto += riga('fig-guida', [x0 + 6, y], [x0 + larg - 6, y]); }
      if (g.tipo === 'verticale') { const x = P(p[g.snodo] || [g.x, 0, 0])[0]; sotto += riga('fig-guida', [x, riquadro[1] + 6], [x, -1]); }
      if (g.tipo === 'raggio') for (const l of lati) { const s = p['spalla' + l]; sotto += riga('fig-guida', P(s), P(F.piu(s, [F.sen(g.gradi), 0, F.cos(g.gradi) * Math.sign(s[2])], g.lungo || 75))); }
    }

    // il resto del corredo si disegna da sé, con ciò che il registro sa di ogni attrezzo
    (dati.attrezzi || []).forEach((a, k) => {
      const t = F.ATTREZZI[a.tipo];
      if (!t.disegna) return;
      const e = accese.has('attrezzo') && (dati.ritoccati || []).some(x => F.trovaAttrezzo(dati, x) === a) ? ' fig-evid' : '';
      const K = { n, riga, cerchio, via, capsula, vista, e, P, H, prof: v => fondo(v), tubo: (c, x, y) => riga(c, P(x), P(y)) };
      for (const [z, forma] of t.disegna(a, K, f, k, riposo(li, a, k))) metti(z, forma);
    });
    if (g0 && dati.ritoccati && vista === 'lato') F.appoggiSolidi(giusti, g0).forEach(s => {   // dov'era l'appoggio giusto
      if (male(s)) sopra += `<rect class="fig-fantasma" x="0" y="${n(s.i > 90 ? -s.s : 0)}" width="${n(s.l)}" height="${n(s.s)}" transform="translate(${n(s.o[0])} ${n(-s.o[1])}) rotate(${n(-s.i)})"/>`;
    });

    // --- la posa giusta, tratteggiata: solo le parti che si scostano. Quelle in evidenza stanno davanti, le altre dietro ---
    if (g0) {
      const c = g0.p, segmenti = k => k.map(x => P(c[x])).map((q, i) => (i ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1])).join('');
      const lontana = nomi => nomi.some(x => { const [m, q] = [P(c[x]), P(p[x])]; return Math.hypot(m[0] - q[0], m[1] - q[1]) > FIGURA.tolleranze.diverso; });
      const traccia = (k, d, l) => { if (l ? accese.has(k) || accese.has(k + l) : accese.has(k)) sopra += via('fig-orlo', d) + via('fig-fantasma', d); else sotto += via('fig-fantasma', d); };
      const arti = { braccio: ['spalla', 'gomito'], avambraccio: ['gomito', 'mano'], ...(intero ? { coscia: ['anca', 'ginocchio'], gamba: ['ginocchio', 'caviglia'], piede: ['tallone', 'avampiede', 'punta'] } : {}) };
      for (const l of lati) for (const [k, nomi] of Object.entries(arti)) if (lontana(nomi.map(x => x + l))) traccia(k, segmenti(nomi.map(x => x + l)), l);
      if (intero && lontana(['bacino', 'd12', 'collo'])) sotto += via('fig-fantasma', busto(g0, vista).contorno);
      if (lontana(['testa'])) { const q = P(c.testa), R = S.raggioTesta; traccia('testa', `M${n(q[0] - R)} ${n(q[1])}a${n(R)} ${n(R)} 0 1 1 ${n(2 * R)} 0a${n(R)} ${n(R)} 0 1 1 ${n(-2 * R)} 0`); }
      if (accese.has('attrezzo')) for (const m of F.attrezziMossi(giusti, g0)) if (!dati.ritoccati && !(vista === 'lato' && m.centro === c.manoS && !dati.asimmetrico)) {   // anche l'attrezzo com'era giusto
        if (m.a.tipo === 'manubrio') { const [a, b] = [-1, 1].map(k => P(F.piu(m.centro, m.asse, k * (m.a.mezzo ?? 12)))); traccia('attrezzo', `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`); }
        else if (vista === 'lato') { const q = P(m.centro); traccia('attrezzo', `M${n(q[0] - 3.4)} ${n(q[1])}a3.4 3.4 0 1 1 6.8 0a3.4 3.4 0 1 1 -6.8 0`); }
      }
    }

    // --- corpo ---
    // un arto in evidenza ha un secondo bordo tutto attorno: si riconosce anche senza colore
    const lontano = l => (vista === 'lato' && l === 'S' && !fianco ? ' fig-lontano' : '');   // di lato, il braccio e la gamba dall'altra parte
    const forma = (k, a, ra, b, rb, l) => (ev(k, l) ? capsula('fig-alone', a, ra + 1.9, b, rb + 1.9) : '') + capsula('fig-arto' + lontano(l) + ev(k, l), a, ra, b, rb);
    const manoK = l => (accese.has('mano') || accese.has('mano' + l) ? 'mano' : 'avambraccio');
    const arto = (k, a, b, l) => forma(k, P(p[a + l]), R[k][0] * H, P(p[b + l]), R[k][1] * H, l);
    // il naso dice dove guarda la persona: si vede di lato e dall'alto
    const testa = () => {
      const q = P(p.testa), t = P(tel.testa.f), k = Math.hypot(...t), R = S.raggioTesta;
      if (k < 0.5) return cerchio('fig-testa' + ev('testa'), q, R);
      const g = Math.atan2(t[1], t[0]), v = (r, a) => n(q[0] + r * Math.cos(g + a)) + ' ' + n(q[1] + r * Math.sin(g + a));
      return via('fig-testa' + ev('testa'), `M${v(R, -0.12)}L${v(R + 3.2, 0.1)}L${v(R, 0.3)}A${n(R)} ${n(R)} 0 1 1 ${v(R, -0.12)}Z`);
    };
    const snodo = q => cerchio('fig-snodo', P(q), 1.7);
    // la schiena alta in evidenza: di lato un tratto della curva, nelle altre viste la linea fra collo e spalla, dal lato che cambia
    const dorsi = vista === 'lato' || !accese.has('dorso') ? [] : ['D', 'S'].filter(l => !g0 || F.dista(F.meno(p['spalla' + l], p.collo), F.meno(g0.p['spalla' + l], g0.p.collo)) > FIGURA.tolleranze.diverso);
    if (!intero) {
      const q = P(p.collo), g = Math.atan2(P(tel.torace.z)[1], -P(tel.torace.z)[0]) * -180 / Math.PI;   // visto da sopra, il busto gira con le spalle
      // quanto ogni spalla è avanti (più) o indietro: il bordo del busto la segue
      const r = g * Math.PI / 180, porta = l => { const b = P(F.meno(p['spalla' + l], p.collo)); return Math.max(-9, Math.min(9, b[1] * Math.cos(r) - b[0] * Math.sin(r))); }, spinta = { D: porta('D'), S: porta('S') };
      const orlo = a => { const x = Math.cos(a), m = 0.118 * H * x, y = 0.06 * H * Math.sin(a) + spinta[x < 0 ? 'D' : 'S'] * x * x; return [q[0] + m * Math.cos(r) - y * Math.sin(r), q[1] + m * Math.sin(r) + y * Math.cos(r)]; };
      const giro = (a, b, m) => Array.from({ length: m }, (_, i) => orlo((a + (b - a) * i / m) * Math.PI / 180));
      if (Math.max(Math.abs(spinta.D), Math.abs(spinta.S)) > 0.5) metti(0, via('fig-busto' + ev('tronco'), morbida(giro(0, 360, 24))));
      else metti(0, `<ellipse class="fig-busto${ev('tronco')}" cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(0.118 * H)}" ry="${n(0.06 * H)}"${Math.abs(g) > 0.1 ? ` transform="rotate(${n(g)} ${n(q[0])} ${n(q[1])})"` : ''}/>`);
      for (const l of dorsi) metti(0.1, via('fig-tratto-evid', aperta(l === 'D' ? giro(172, 235, 8) : giro(8, -55, 8))));   // la spalla e il dietro del busto, da quel lato
    }
    else {
      const b = busto(f, vista);
      let s = capsula('fig-collo', P(p.collo), R.collo[0] * H, P(F.fra(p.collo, p.testa, 0.7)), R.collo[1] * H) + via('fig-busto' + ev('tronco'), b.contorno);
      if (vista === 'lato') for (const [k, i0, i1] of [['lombare', 1, 4], ['dorso', 4, 7]]) if (ev(k)) {   // il tratto basso o alto della schiena, dalla curva del busto
        const c = b.schiena;
        let d = `M${n(c[i0][0])} ${n(c[i0][1])}`;
        for (let i = i0; i < i1; i++) d += `C${n(c[i][0] + (c[i + 1][0] - c[i - 1][0]) / 6)} ${n(c[i][1] + (c[i + 1][1] - c[i - 1][1]) / 6)} ${n(c[i + 1][0] - (c[i + 2][0] - c[i][0]) / 6)} ${n(c[i + 1][1] - (c[i + 2][1] - c[i][1]) / 6)} ${n(c[i + 1][0])} ${n(c[i + 1][1])}`;
        s += via('fig-tratto-evid', d);
      }
      if (b.spalle) for (const l of dorsi) {   // il fianco del contorno più vicino a quella spalla, dalla spalla in su
        const [x, y] = P(p['spalla' + l]), da = b.spalle.map(c => Math.hypot(c[7][0] - x, c[7][1] - y));
        s += via('fig-tratto-evid', aperta(b.spalle[da[0] < da[1] ? 0 : 1].slice(7)));
      }
      metti(vista === 'lato' ? 0 : prof('d12') + 4, s);
      if (vista === 'alto') metti(prof('d12') + 5, snodo(p.ancaD) + snodo(p.ancaS));
    }
    metti(vista === 'lato' ? 1 : (vista === 'retro' ? prof('d12') + 3.5 : Math.max(prof('testa') + (vista === 'alto' ? 0 : 6), intero ? prof('d12') + 4.5 : 50)), testa());

    // di lato, ciò che sta fra le gambe (il manubrio dello squat) è coperto dalla gamba vicina
    const dentroGambe = vista === 'lato' && !fianco && Math.abs(p.manoD[2]) < p.ginocchioD[2] - 4 && dati.attrezzi && dati.attrezzi.some(a => a.dove === 'insieme');
    const zMano = l => (vista === 'lato' ? (fianco ? (l === 'S' ? 4 : 5) : l === 'S' ? -3 : dentroGambe ? 0.6 : 5) : vista === 'alto' ? (disteso ? prof('mano' + l) : p['gomito' + l][1] - p['collo'][1] + 30) : (prof('spalla' + l) + prof('mano' + l)) / 2 + 8);
    // di fronte, con il segno "palmo": il pollice, e il palmo chiaro quando guarda chi legge
    const palmo = v.segni.find(g => g.tipo === 'palmo' && (g.vista || dati.vista) === vista);
    const manoVista = l => (palmo ? capsula('fig-arto' + ev(manoK(l), l), P(p['mano' + l]), 1.5, P(F.piu(p['mano' + l], dir['pollice' + l], 7)), 1.3) : '');
    for (const l of lati) {
      if (intero) {
        // di fronte il piede si vede di punta: una sola forma, allargata verso le dita
        const suolo = r => F.per(dir['suola' + l], r * H), dita = r => F.per(dir['dita' + l] || dir['suola' + l], r * H);
        // il collo del piede, dalla caviglia alla piega delle dita: con il tallone alzato o la punta in giù lega il piede alla gamba
        const collo = () => forma('piede', P(p['caviglia' + l]), R.gamba[1] * H, P(F.piu(p['avampiede' + l], suolo(0.019))), 0.0205 * H, l);
        const largo = k => P(F.piu(F.piu(p['avampiede' + l], suolo(0.012)), tel.bacino.z, k));   // sul fianco la suola si vede di taglio, larga quanto il piede
        const piede = fianco && vista === 'lato' ? collo() + forma('piede', largo(-1.8), 0.0165 * H, largo(1.8), 0.0165 * H, l) : davanti ? forma('piede', P(F.piu(p['avampiede' + l], suolo(0.019))), 0.021 * H, P(F.piu(p['punta' + l], suolo(0.015))), 0.017 * H, l) : forma('piede', P(F.fra(p['tallone' + l], p['caviglia' + l], 0.3)), R.piede[0] * H, P(F.piu(p['avampiede' + l], suolo(R.piede[1]))), R.piede[1] * H, l)
          + forma('piede', P(F.piu(p['avampiede' + l], dita(R.piede[1]))), R.piede[1] * H, P(F.piu(F.fra(p['punta' + l], p['avampiede' + l], 0.25), dita(R.piede[1] * 0.85))), R.piede[1] * H * 0.85, l);
        const gamba = arto('gamba', 'ginocchio', 'caviglia', l), coscia = arto('coscia', 'anca', 'ginocchio', l);
        if (vista === 'lato') metti(l === 'S' ? (fianco ? 2.8 : -2) : 3, piede + gamba + coscia + snodo(p['anca' + l]) + snodo(p['ginocchio' + l]) + snodo(p['caviglia' + l]));
        else if (vista === 'alto') {
          metti(prof('caviglia' + l), piede); metti(prof('caviglia' + l) + 1, gamba); metti(prof('ginocchio' + l) - 2, coscia + snodo(p['ginocchio' + l]));
        } else {
          metti(prof('caviglia' + l) + 0.9, collo()); metti(prof('caviglia' + l) + 1, gamba); metti(prof('caviglia' + l) + 3, piede + snodo(p['caviglia' + l]));
          metti((prof('anca' + l) + prof('ginocchio' + l)) / 2, coscia); metti(prof('ginocchio' + l) + 6, snodo(p['ginocchio' + l]));
        }
      }
      const z = zMano(l), alto = vista === 'alto' && disteso;
      if (alto || (dentroGambe && l === 'D')) {   // braccio e avambraccio a due altezze diverse: dall'alto conta la quota, fra le gambe solo l'avambraccio sta dietro
        metti(alto ? prof('gomito' + l) + 1 : 5, arto('braccio', 'spalla', 'gomito', l) + snodo(p['spalla' + l]) + (alto ? '' : snodo(p['gomito' + l])));
        metti(alto ? prof('gomito' + l) + 2 : z, arto('avambraccio', 'gomito', 'polso', l) + snodo(p['gomito' + l]));
      } else metti(z, arto('avambraccio', 'gomito', 'polso', l) + arto('braccio', 'spalla', 'gomito', l) + snodo(p['spalla' + l]) + snodo(p['gomito' + l]));
      metti(z + 1.5, manoVista(l) + forma(manoK(l), P(p['polso' + l]), R.avambraccio[1] * H, P(p['mano' + l]), R.mano * H, l) + snodo(p['polso' + l]));
      if (palmo) { const v = fondo(dir['palmo' + l]); if (v > 0.3) metti(z + 4, cerchio('fig-palmo', P(p['mano' + l]), 2.6 * v)); }
    }

    // --- attrezzi in movimento ---
    for (const m of mossi) {
      const e = m.a.tipo === 'corda' || (dati.ritoccati && !dati.ritoccati.some(k => F.trovaAttrezzo(dati, k) === m.a)) ? '' : ev('attrezzo'), inMano = m.a.dove !== 'torace' && m.a.dove !== 'bacino', altro = vista === 'lato' && inMano && m.lati.length === 1 && m.lati[0] === 'S';
      if (altro && !dati.asimmetrico) continue;
      const l = m.lati.length === 1 ? m.lati[0] : 'D', cavi = () => {   // il cavo, dritto dalla carrucola a dove si attacca
        for (const k of F.caviDi(dati, m)) { const { capo, fine } = F.attacco(k, m, f); metti(davanti && fondo(fine) > 25 ? 90 : altro ? -4 : vista === 'lato' && Math.min(capo[2], fine[2]) > FIANCO ? 4 : -1, riga('fig-cavo', P(capo), P(fine))); }
      };
      const z = m.a.dove === 'insieme' ? (vista === 'lato' ? (dentroGambe ? 0.2 : 2) : fondo(m.centro) + 12) : inMano ? (vista === 'lato' ? (altro ? -2.5 : 6) : vista === 'alto' && !disteso ? 60 : zMano(l)) : vista === 'lato' ? 2 : vista === 'alto' ? m.centro[1] + 9 : fondo(m.centro) + 2;
      const suo = F.ATTREZZI[m.a.tipo].disegnaMosso;
      if (suo) { metti(z + 1, suo(m, { n, riga, cerchio, via, capsula, vista, e, P, H, tubo: (c, x, y) => riga(c, P(x), P(y)) })); cavi(); continue; }
      if (m.a.tipo === 'maniglia' || m.a.tipo === 'corda') {
        const cavo = F.caviDi(dati, m)[0], c = cavo ? F.attacco(cavo, m, f).fine : m.centro;
        if (m.a.tipo === 'corda') metti(z + 1, ['S', 'D'].map(x => riga('fig-corda', P(c), P(p['mano' + x])) + cerchio('fig-attrezzo' + ev('attrezzo'), P(p['mano' + x]), 2.6)).join(''));
        else {
          const asse = m.lati.length === 1 ? m.asse : f.dir.polliceD, k = 5.5, a = F.piu(m.centro, asse, -k), b = F.piu(m.centro, asse, k);
          metti(z + 0.2, riga('fig-corda', P(c), P(a)) + riga('fig-corda', P(c), P(b))); metti(z + 1.7, riga('fig-barra' + (e && ' fig-barra-no'), P(a), P(b)));
        }
        cavi(); continue;
      }
      if (m.a.tipo === 'ruota') {   // rotola: i raggi girano con la strada fatta
        const r = m.a.raggio ?? 9, c = P(m.centro), g = m.centro[0] / r;
        if (vista === 'lato') metti(7, cerchio('fig-ruota' + e, c, r - 1) + [0, 1, 2].map(k => { const u = [Math.cos(g + k * Math.PI / 3) * (r - 2), Math.sin(g + k * Math.PI / 3) * (r - 2)]; return riga('fig-raggio', [c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]]); }).join('') + cerchio('fig-attrezzo' + e, c, 2.4));
        else { const w = m.a.mezza ?? 16; metti(z, riga('fig-barra', [c[0] - w, c[1]], [c[0] + w, c[1]]) + `<rect class="fig-attrezzo${e}" x="${n(c[0] - 3)}" y="${n(c[1] - r)}" width="6" height="${n(2 * r)}" rx="2.5"/>`); }
        continue;
      }
      if (m.a.tipo === 'manubrio') { const d = manubrio(m, vista, e); const una = inMano && m.a.dove !== 'insieme'; if (dentroGambe && !altro) metti(8, `<g class="fig-nascosto">${contornoManubrio(m, vista)}</g>`);   // ciò che la gamba copre resta leggibile in contorno
        metti(z - 0.5 + (una ? 1 : 0), d.dietro); metti(z + (una ? 2 : 0.1), d.davanti); }
      else {
        const c = P(m.centro);
        if (vista === 'lato') metti(m.a.tipo === 'bilanciere' ? 9 : 7, (m.a.tipo === 'bilanciere' ? cerchio('fig-disco' + e, c, m.a.disco ?? 22) : '') + cerchio('fig-attrezzo' + e, c, 2.6));
        else {
          const mezza = m.a.mezza ?? (m.a.tipo === 'bilanciere' ? 100 : 55), d = m.a.disco ?? 22;
          metti(z, (m.a.sagomato ? sagoma(c, mezza, m, f, P) : riga('fig-barra', [c[0] - mezza, c[1]], [c[0] + mezza, c[1]])) + (m.a.tipo === 'bilanciere' ? [-1, 1].map(s => `<rect class="fig-attrezzo${e}" x="${n(c[0] + s * (mezza - 12) - 3)}" y="${n(c[1] - d)}" width="6" height="${n(2 * d)}" rx="2"/>`).join('') : ''));
        }
        cavi();
      }
    }
    // pollice: una freccia che segue l'orientamento vero della mano, quando si vede di taglio
    const segno = v.segni.find(g => g.tipo === 'pollice' && (g.vista || dati.vista) === vista && (!g.fasi || g.fasi.includes(fase.chiave)));
    if (segno) for (const l of lati) {
      const t = P(dir['pollice' + l]), k = Math.hypot(...t);
      if (k > 0.45) {
        const c = P(p['mano' + l]), u = [t[0] / k, t[1] / k], q = (a, b) => n(c[0] + u[0] * a - u[1] * b) + ' ' + n(c[1] + u[1] * a + u[0] * b);
        const da = (12 + 2) * k + 4;
        sopra += via('fig-freccia' + (v.errore && (accese.has('avambraccio') || accese.has('avambraccio' + l)) ? ' fig-freccia-no' : ''), `M${q(da, 0)}L${q(da + 9, 0)}M${q(da + 5, -4)}L${q(da + 9, 0)}L${q(da + 5, 4)}`);
      } else if (vista === 'lato') {   // il pollice punta verso chi guarda (cerchio con il punto) o dall'altra parte (con la croce): accanto alla mano, oltre le nocche
        const c = P(p['mano' + l]), g = P(p['gomito' + l]), h = Math.hypot(c[0] - g[0], c[1] - g[1]) || 1, x = c[0] + (c[0] - g[0]) / h * 14, y = c[1] + (c[1] - g[1]) / h * 14, o = 4.2;
        const d = `M${n(x - o)} ${n(y)}a${o} ${o} 0 1 1 ${2 * o} 0a${o} ${o} 0 1 1 ${-2 * o} 0` + (fondo(dir['pollice' + l]) > 0 ? `M${n(x - 0.3)} ${n(y)}h.6` : `M${n(x - 1.7)} ${n(y - 1.7)}l3.4 3.4M${n(x + 1.7)} ${n(y - 1.7)}l-3.4 3.4`);
        sopra += via('fig-orlo', d) + via('fig-freccia' + (v.errore && (accese.has('avambraccio') || accese.has('avambraccio' + l)) ? ' fig-freccia-no' : ''), d);
      }
    }
    // frecce dichiarate dall'esercizio o dall'errore; quelle di un errore compaiono con il rosso
    for (const g of v.segni) if (g.tipo === 'freccia' && (g.vista || (v.errore ? v.vista : dati.vista)) === vista && (!g.fasi || g.fasi.includes(fase.chiave)) && (!v.errore || accese.size)) for (const l of p[g.snodo] ? [''] : lati) {
      const q = P(p[g.snodo + l]), m = vista === 'lato' || !l ? 1 : (l === 'D') !== (vista === 'retro') ? -1 : 1;
      sopra += freccia([q[0] + m * g.da[0], q[1] - g.da[1]], [q[0] + m * g.a[0], q[1] - g.a[1]], 'fig-freccia' + (v.errore ? ' fig-freccia-no' : ''));
    }
    // le mani ingrandite: quella che si vede e, se è un errore, quella giusta accanto
    const mani = v.segni.find(g => g.tipo === 'mani' && (g.vista || dati.vista) === vista);
    if (mani) {
      const [rx, ry, rl, ra] = riquadro, y = ry + ra - 5 - 53 - 3, palmoVisto = dir.palmoD[0] > 0;
      sopra += manoIngrandita(rx + 3, y, palmoVisto, -1, !v.errore);
      if (g0) sopra += manoIngrandita(rx + rl - 51, y, g0.dir.palmoD[0] > 0, 1, true);
    }
    pezzi.sort((a, b) => a[0] - b[0]);
    return sotto + pezzi.map(x => x[1]).join('') + sopra;
  }

  // Riquadro che contiene tutto il movimento, uguale per il corretto e per gli errori nella stessa vista: l'immagine non salta.
  // Le viste dello stesso esercizio hanno larghezze vicine, così la persona non cambia grandezza passando dall'una all'altra.
  function riquadro(dati, vista) {
    const q = riquadroVista(dati, vista), altre = F.viste(dati).map(v => riquadroVista(dati, v)[2]);
    const manca = Math.max(...altre) / 1.2 - q[2];
    if (manca > 0) { q[0] -= manca / 2; q[2] += manca; }
    const basso = q[2] / 2.2;
    if (q[3] < basso) { q[1] -= (basso - q[3]) / (vista === 'alto' ? 2 : 1); q[3] = basso; }
    return q;
  }
  function riquadroVista(dati, vista) {
    let [a, b, c, d] = [Infinity, vista === 'alto' ? Infinity : -4, -Infinity, vista === 'alto' ? -Infinity : 0];
    const P = PIANO[vista], conta = (q, r) => { a = Math.min(a, q[0] - r); c = Math.max(c, q[0] + r); b = Math.min(b, q[1] - r); d = Math.max(d, q[1] + r); };
    for (const nome of [undefined, ...(dati.errori || []).map(e => e.chiave)]) {
      const v = F.variante(dati, nome);
      if (v.vista !== vista && nome) continue;
      const li = F.linea(v), suoi = v.dati;
      for (let i = 0; i < 40; i++) {
        const f = F.risolvi(suoi, li.posa(li.durata * i / 40));
        const intero = vista !== 'alto' || (dati.sdraiato ?? Math.min(Math.abs(f.tel.torace.u[1]), Math.abs(f.tel.bacino.u[1])) < 0.5);
        for (const k in f.p) if (intero || !/anca|ginocchio|caviglia|tallone|avampiede|punta|bacino|l5|d12/.test(k)) conta(P(f.p[k]), k === 'testa' ? S.raggioTesta : k === 'collo' || k === 'bacino' ? 12 : 5);
        for (const m of F.attrezziMossi(suoi, f)) conta(P(m.centro), m.a.tipo === 'bilanciere' ? m.a.disco ?? 22 : m.a.tipo === 'manubrio' ? 13 : m.a.tipo === 'maniglia' || m.a.tipo === 'corda' ? 6 : m.a.tipo === 'ruota' ? m.a.raggio ?? 9 : vista === 'lato' ? 4 : m.a.mezza ?? 55);
        (suoi.attrezzi || []).forEach((a, k) => { const t = F.ATTREZZI[a.tipo]; if (t.ingombro) for (const x of t.ingombro(a, f, k)) conta(P(x), 2); });
        if (vista === 'lato' && suoi.attrezzi && (suoi !== dati || suoi.attrezzi.some(a => a.su))) for (const s of F.appoggiSolidi(suoi, f)) { conta([s.o[0], -s.o[1]], 2); conta([s.o[0] + s.l * F.cos(s.i), -s.o[1] - s.l * F.sen(s.i)], 3); }
      }
    }
    if (vista === 'lato') {
      for (const s of F.appoggiSolidi(dati)) { conta([s.o[0], -s.o[1]], 2); conta([s.o[0] + s.l * F.cos(s.i), -s.o[1] - s.l * F.sen(s.i)], 3); }
      for (const k of dati.attrezzi || []) { if (k.tipo === 'cavo') conta([k.x + 5, -k.y], 7); if (k.tipo === 'telaio') for (const q of k.punti) conta([q[0], -q[1]], 2); }
    }
    if (vista === 'fronte' || vista === 'retro') { for (const s of F.appoggiSolidi(dati)) if (s.z < 60) { conta(P([0, s.o[1], s.c - s.z]), 2); conta(P([0, s.o[1], s.c + s.z]), 2); } for (const k of dati.attrezzi || []) if (k.tipo === 'cavo') conta(P([0, k.y, k.z || 0]), 7); }
    if (vista === 'alto') for (const k of dati.attrezzi || []) if (k.tipo === 'cavo' && k.z) conta(P([k.x, 0, k.z]), 4);
    if (vista === 'alto') for (const s of F.appoggiSolidi(dati)) { conta([0, s.o[0]], 1); conta([0, s.o[0] + s.l * F.cos(s.i)], 1); }
    a -= 8; c += 8; b -= 8; d += vista === 'alto' ? 8 : 5;
    const minimo = (d - b) * 0.95;   // mai più stretta che alta: nella pagina avrebbe troppo vuoto attorno
    if (c - a < minimo) { const m = (a + c) / 2; a = m - minimo / 2; c = m + minimo / 2; }
    const basso = (c - a) / 2.2;         // né troppo schiacciata
    if (d - b < basso) { if (vista === 'alto') { const m = (b + d) / 2; b = m - basso / 2; d = m + basso / 2; } else b = d - basso; }
    return [a, b, c - a, d - b];
  }
  return { forme, riquadro, n };
})();

// ---------- CORREDO DI ATTREZZI ----------
// registraAttrezzo('nome', { campi, prese, solidi, punti, ingombro, disegna, controlla, inMano, disegnaMosso, puntiMosso }): un attrezzo nuovo è un oggetto così, anche nel file di un esercizio.
// Come si scrive: docs/figura.md, sezione D. Le forme si danno in centimetri nello spazio (x avanti, y in alto, z a destra): K.P le porta sul disegno.
function registraAttrezzo(tipo, def) {
  if (Figura.ATTREZZI[tipo]) throw new Error('Attrezzo registrato due volte: ' + tipo);
  if (!Array.isArray(def.campi)) throw new Error('Attrezzo senza elenco dei campi: ' + tipo);
  Figura.ATTREZZI[tipo] = def;
}
(() => {
  const F = Figura, sen = F.sen, cos = F.cos, sposta = (f, id) => (id && f.corsa ? f.corsa(id) : [0, 0, 0]);
  const DUE = [-1, 1], fila = (a, b, m) => Array.from({ length: m + 1 }, (_, i) => F.fra(a, b, i / m));

  // --- in mano ---
  registraAttrezzo('manubrio', { inMano: true, unoPerMano: true, campi: ['dove', 'x', 'y', 'kg', 'raggio', 'mezzo', 'spessore', 'sotto', 'mesopiede'] });
  registraAttrezzo('bilanciere', { inMano: true, asta: true, campi: ['dove', 'x', 'y', 'kg', 'disco', 'mezza', 'mesopiede', 'sagomato'] });
  registraAttrezzo('sbarra', { inMano: true, asta: true, campi: ['dove', 'mezza', 'kg'] });
  registraAttrezzo('maniglia', { inMano: true, unoPerMano: true, campi: ['dove', 'kg'] });
  registraAttrezzo('corda', { inMano: true, campi: ['dove', 'lunga', 'kg'] });
  registraAttrezzo('ruota', {
    inMano: true, asta: true, campi: ['dove', 'raggio', 'mezza', 'kg'],
    controlla: (a, f) => { const y = F.fra(f.p.manoD, f.p.manoS, 0.5)[1], r = a.raggio ?? 9; return Math.abs(y - r) > FIGURA.tolleranze.presa ? [['attrezzo', `la ruota è a ${Math.abs(y - r).toFixed(1)} cm dal pavimento`]] : []; }
  });

  // --- ferme, disegnate dal motore ---
  registraAttrezzo('cavo', { campi: ['x', 'y', 'z', 'a', 'kg', 'ruota'] });
  registraAttrezzo('telaio', { campi: ['punti'] });
  registraAttrezzo('panca', { campi: ['x', 'altezza', 'seduta', 'schienale', 'inclinazione', 'largo', 'gambe', 'verso', 'z'] });
  registraAttrezzo('blocco', { campi: ['x', 'y', 'lungo', 'alto', 'largo', 'z'] });

  // --- appoggi ---
  // un cuscino o una pedana con qualunque inclinazione. (x, y) è un capo della superficie, "gradi" dove va l'altro: 0 a destra, 90 in alto
  registraAttrezzo('cuscino', {
    campi: ['x', 'y', 'gradi', 'lungo', 'spesso', 'largo', 'z', 'su', 'faccia'],
    solidi: (a, f) => {
      const v = sposta(f, a.su), i = a.gradi === 90 ? 90.001 : a.gradi ?? 0, s = a.spesso ?? 7, u = [cos(i), sen(i)], m = u[0] < 0 ? -1 : 1, k = a.faccia === 'sotto' ? s : 0;   // con faccia: 'sotto' ci si appoggia da sotto (la pedana della pressa, il cuscino sulle cosce)
      return [{ o: [a.x + v[0] - u[1] * m * k, a.y + v[1] + u[0] * m * k], i, l: a.lungo, s, z: a.largo ?? 17 }];
    }
  });
  registraAttrezzo('gradino', { campi: ['x', 'alto', 'lungo', 'largo', 'z'], solidi: a => [{ o: [a.x, a.alto], i: 0, l: a.lungo ?? 40, s: a.alto, z: a.largo ?? 28 }] });
  // panca Scott: il piano scende in avanti, (x, y) è il suo bordo alto
  registraAttrezzo('scott', {
    campi: ['x', 'y', 'lungo', 'gradi', 'largo'],
    solidi: a => [{ o: [a.x, a.y], i: a.gradi ?? -50, l: a.lungo ?? 40, s: 6, z: a.largo ?? 26 }],
    disegna: (a, K) => { const g = a.gradi ?? -50, l = (a.lungo ?? 40) * 0.6, c = [a.x + l * cos(g), a.y + l * sen(g) - 5, 0]; return K.vista === 'lato' ? [[-5, K.tubo('fig-struttura', c, [c[0], 1.5, 0]) + K.tubo('fig-struttura', [c[0] - 22, 2, 0], [c[0] + 18, 2, 0])]] : []; }
  });

  // --- dove ci si appende o ci si regge ---
  registraAttrezzo('sbarra-trazioni', {
    campi: ['x', 'y', 'mezza', 'palo', 'neutra'],
    prese: (a, f, s, w) => ({ punto: [a.x, a.y, s * (w('maniZ') || 32)], asse: a.neutra ? [1, 0, 0] : [0, 0, 1] }),
    punti: a => fila([a.x, a.y, -(a.mezza ?? 60)], [a.x, a.y, a.mezza ?? 60], 24),
    ingombro: a => [[a.x, a.y + 6, a.mezza ?? 60], [a.x, a.y, -(a.mezza ?? 60)], [a.x + (a.palo ?? 48), 0, 0]],
    disegna: (a, K) => {
      const m = a.mezza ?? 60, x = a.x + (a.palo ?? 48), su = [a.x, a.y, 0];
      if (K.vista === 'lato') return [[-6, K.via('fig-telaio', `M${K.n(x)} -2L${K.n(x)} ${K.n(-a.y - 4)}L${K.n(a.x)} ${K.n(-a.y - 4)}L${K.n(a.x)} ${K.n(-a.y)}`) + K.tubo('fig-struttura', [x - 25, 2, 0], [x + 25, 2, 0])], [7, K.cerchio('fig-attrezzo' + K.e, K.P(su), 2.4)]];
      const barra = K.tubo('fig-barra', [a.x, a.y, -m], [a.x, a.y, m]);
      return K.vista === 'alto' ? [[K.prof(su), barra]] : [[-60, DUE.map(s => K.tubo('fig-struttura', [a.x, a.y, s * m], [a.x, 1.5, s * m])).join('')], [K.prof(su) + 3, barra]];
    }
  });
  registraAttrezzo('parallele', {
    campi: ['x', 'y', 'lungo', 'largo'],
    prese: (a, f, s) => ({ punto: [a.x, a.y, s * (a.largo ?? 27)], asse: [1, 0, 0] }),
    punti: a => DUE.flatMap(s => fila([a.x - (a.lungo ?? 60) / 2, a.y, s * (a.largo ?? 27)], [a.x + (a.lungo ?? 60) / 2, a.y, s * (a.largo ?? 27)], 15)),
    ingombro: a => DUE.flatMap(s => [[a.x - (a.lungo ?? 60) / 2, a.y, s * (a.largo ?? 27)], [a.x + (a.lungo ?? 60) / 2, 0, s * (a.largo ?? 27)]]),
    disegna: (a, K) => {
      const m = (a.lungo ?? 60) / 2, z = a.largo ?? 27, gambe = s => DUE.map(k => K.tubo('fig-struttura', [a.x + k * m * 0.8, a.y, s * z], [a.x + k * m * 0.8, 1.5, s * z])).join('');
      const asta = s => K.tubo('fig-barra', [a.x - m, a.y, s * z], [a.x + m, a.y, s * z]);
      if (K.vista === 'lato') return [[-6, gambe(1)], [4, asta(1)]];
      if (K.vista === 'alto') return [[a.y, asta(1) + asta(-1)]];
      return [[-60, gambe(1) + gambe(-1)], [6, DUE.map(s => K.cerchio('fig-attrezzo' + K.e, K.P([a.x, a.y, s * z]), 2.4)).join('')]];
    }
  });
  // sedia per sollevare le gambe: due cuscini per gli avambracci e due pomelli in fondo. (x, y) è il capo vicino al busto, in alto
  registraAttrezzo('appoggio-gomiti', {
    campi: ['x', 'y', 'lungo', 'largo'],
    prese: (a, f, s) => ({ punto: [a.x + (a.lungo ?? 34), a.y + FIGURA.raggi.avambraccio[0] * F.H + 1, s * (a.largo ?? 24)], asse: [0, 1, 0] }),
    solidi: a => DUE.map(s => ({ o: [a.x, a.y], i: 0, l: (a.lungo ?? 34) - 5, s: 6, z: 5, c: s * (a.largo ?? 24) })),
    ingombro: a => [[a.x + (a.lungo ?? 34) + 4, a.y + 14, (a.largo ?? 24) + 6], [a.x, a.y, -(a.largo ?? 24) - 6]],
    disegna: (a, K) => {
      const x = a.x + (a.lungo ?? 34), z = a.largo ?? 24, pomelli = DUE.map(s => K.tubo('fig-barra', [x, a.y - 3, s * z], [x, a.y + 11, s * z])).join('');
      return [[K.vista === 'lato' ? 4.5 : K.prof([x, a.y, 0]), pomelli], [-6, K.tubo('fig-struttura', [a.x - 8, a.y - 4, 0], [x, a.y - 4, 0])]];
    }
  });

  // --- macchine: pezzi che si muovono in un modo solo ---
  // leva: gira attorno al perno (x, y). La muovono le mani (posa "leva", in gradi) oppure la gamba o la coscia che spinge il rullo ("segue")
  const capoLeva = (a, f, indice) => { const g = a.segue ? (f.mec.leve[indice] || { gradi: 0 }).gradi : f.mec.leva; return [a.x + a.braccio * sen(g), a.y - a.braccio * cos(g), 0]; };
  registraAttrezzo('leva', {
    campi: ['x', 'y', 'braccio', 'segue', 'lato', 'parte', 'dove', 'rullo', 'largo', 'maniglia', 'da', 'a', 'gomito'],
    prese: (a, f, s, w) => ({ punto: F.piu(capoLeva(a, f), [0, 0, 1], s * (a.largo ?? 30)), asse: { orizzontale: [0, 0, 1], verticale: [0, 1, 0], avanti: [1, 0, 0] }[a.maniglia || 'orizzontale'] }),
    punti: (a, f) => (a.segue ? [] : DUE.flatMap(s => { const c = capoLeva(a, f); return fila([a.x, a.y, s * ((a.largo ?? 30) + 8)], [c[0], c[1], s * ((a.largo ?? 30) + 8)], 12); })),
    ingombro: (a, f, i) => { const c = capoLeva(a, f, i), z = (a.largo ?? (a.segue ? 18 : 30)) + 9, r = a.segue ? a.rullo ?? 6 : 4; return [[a.x, a.y, z], [a.x, a.y, -z], [c[0] + r, c[1] + r, z], [c[0] - r, c[1] - r, -z]]; },
    disegna: (a, K, f, i) => {
      const c = capoLeva(a, f, i), z = a.largo ?? (a.segue ? 18 : 30), lato = K.vista === 'lato', esito = [], v = F.meno(c, [a.x, a.y, 0]);
      const m = F.piu(F.piu([a.x, a.y, 0], v, 0.5), [v[1], -v[0], 0], (a.gomito ?? 0) / a.braccio);   // "gomito": quanto il braccio della leva fa pancia, in cm
      const braccio = s => K.via('fig-telaio', 'M' + [[a.x, a.y, 0], m, c].map(q => K.P([q[0], q[1], s])).map(q => K.n(q[0]) + ' ' + K.n(q[1])).join('L'));
      if (a.segue) {
        const r = a.rullo ?? 6;
        if (lato) esito.push([2.5, braccio(0) + K.cerchio('fig-perno', K.P([a.x, a.y, 0]), 3.2)], [3.5, K.cerchio('fig-attrezzo' + K.e, K.P(c), r) + K.cerchio('fig-perno', K.P(c), 1.6)]);
        else { const q = K.P(c); esito.push([K.prof(c) + 9, braccio(z + 3) + `<rect class="fig-attrezzo${K.e}" x="${K.n(q[0] - z)}" y="${K.n(q[1] - r)}" width="${K.n(2 * z)}" height="${K.n(2 * r)}" rx="3"/>`]); }
        return esito;
      }
      const h = 6, asse = { orizzontale: [0, 0, 1], verticale: [0, 1, 0], avanti: [1, 0, 0] }[a.maniglia || 'orizzontale'];
      for (const s of lato ? [1] : DUE) {
        const p = F.piu(c, [0, 0, 1], s * z), k = F.piu(c, [0, 0, 1], s * (z + 8));
        esito.push([lato ? -4 : K.prof(p) - 2, braccio(s * (z + 8)) + K.tubo('fig-telaio', k, p)]);
        esito.push([lato ? 5.5 : K.prof(p) + 6, lato && asse[2] ? K.cerchio('fig-attrezzo' + K.e, K.P(p), 2.4) : K.tubo('fig-barra', F.piu(p, asse, -h), F.piu(p, asse, h))]);
      }
      if (lato) esito.push([-3, K.cerchio('fig-perno', K.P([a.x, a.y, 0]), 3.2)]);
      return esito;
    },
    controlla: (a, f, giro, i) => {
      const e = [], g = a.segue ? f.mec.leve[i] : { gradi: f.mec.leva };
      if ((a.da !== undefined && g.gradi < a.da - 0.5) || (a.a !== undefined && g.gradi > a.a + 0.5)) e.push(['leva', `la leva è a ${g.gradi.toFixed(0)} gradi, oltre la sua corsa`]);
      if (!a.segue) return e;
      if (!g.tocca) return [...e, ['leva', 'il rullo non arriva a toccare la gamba']];
      // se il perno non sta sull'asse dell'articolazione, il rullo scivola lungo la gamba
      giro.min = Math.min(giro.min ?? g.dove, g.dove); giro.max = Math.max(giro.max ?? g.dove, g.dove);
      if (giro.max - giro.min > FIGURA.tolleranze.leva) e.push(['leva', `il rullo scorre di ${(giro.max - giro.min).toFixed(1)} cm sulla gamba: il perno non è in linea con l'articolazione`]);
      return e;
    }
  });
  // carrello: scorre su una guida dritta che parte da (x, y) con inclinazione "gradi". Ci stanno sopra ("su") cuscini, pedane, il bacino o i piedi
  registraAttrezzo('carrello', {
    campi: ['x', 'y', 'gradi', 'da', 'a'],
    ingombro: a => [a.da ?? 0, a.a ?? 60].map(k => [a.x + k * cos(a.gradi ?? 0), a.y + k * sen(a.gradi ?? 0), 0]),
    disegna: (a, K, f) => {
      const q = k => [a.x + k * cos(a.gradi ?? 0), a.y + k * sen(a.gradi ?? 0), 0], c = f.mec.carrello, z = 26;
      if (K.vista === 'lato') return [[-6, K.tubo('fig-guida-carrello', q((a.da ?? 0) - 8), q((a.a ?? 60) + 8)) + K.tubo('fig-telaio', q(c - 7), q(c + 7)) + [-6, 6].map(k => K.cerchio('fig-perno', K.P(q(c + k)), 2.6)).join('')]];
      return [[-60, DUE.map(s => K.tubo('fig-guida-carrello', F.piu(q((a.da ?? 0) - 8), [0, 0, 1], s * z), F.piu(q((a.a ?? 60) + 8), [0, 0, 1], s * z))).join('')]];
    },
    controlla: (a, f) => {
      const c = f.mec.carrello, id = a.id || 'carrello', dati = f.dati, chi = [(dati.ancora || {}).su, (dati.piedi || {}).su, ((dati.piedi || {}).sinistra || {}).su, F.presaDi(dati, 'D'), F.presaDi(dati, 'S')], e = [];
      if (c < (a.da ?? 0) - 0.1 || c > (a.a ?? 60) + 0.1) e.push(['carrello', `il carrello è a ${c.toFixed(1)} cm, oltre la sua guida`]);
      if (!chi.includes(id) && !chi.includes('carrello')) e.push(['carrello', 'nessuna parte del corpo sta sul carrello: si muoverebbe da solo']);
      return e;
    }
  });
  // colonna con il pacco pesi: le piastre salgono quando il cavo si allunga, la leva gira o il carrello scorre
  registraAttrezzo('pacco', {
    campi: ['x', 'alto', 'largo', 'segue', 'corsa', 'z'],
    ingombro: a => [[a.x - (a.largo ?? 9) - 2, a.alto ?? 110, 0], [a.x + (a.largo ?? 9) + 2, 0, 0]],
    disegna: (a, K, f, i, riposo) => {
      if (K.vista !== 'lato') return [];
      const w = a.largo ?? 9, h = a.alto ?? 110, sale = Math.min(h - 62, Math.abs(F.corsaDi(f, a.segue) - riposo) * (a.corsa ?? (a.segue === 'leva' ? 0.6 : 1)));
      const piastre = (da, m) => Array.from({ length: m }, (_, k) => `<rect class="fig-piastra" x="${K.n(a.x - w)}" y="${K.n(-(da + (k + 1) * 6))}" width="${K.n(2 * w)}" height="5.2" rx="1"/>`).join('');
      return [[-7, K.tubo('fig-struttura', [a.x - w - 2, 0, 0], [a.x - w - 2, h, 0]) + K.tubo('fig-struttura', [a.x + w + 2, 0, 0], [a.x + w + 2, h, 0]) + K.tubo('fig-struttura', [a.x - w - 4, h, 0], [a.x + w + 4, h, 0]) + piastre(3, 4) + piastre(27 + sale, 4)]];
    }
  });
})();

// ---------- MONTAGGIO ----------
// montaFigura(elemento, 'squat-manubrio', { quandoCambia, errore, fase, ferma }) -> comandi. Vedi docs/figura.md.
function montaFigura(elemento, id, opzioni = {}) {
  const dati = ANIMAZIONI[id];
  const nuovo = (tag, classe) => { const e = document.createElement(tag); e.className = classe; return e; };
  const radice = nuovo('div', 'figura');
  elemento.replaceChildren(radice);
  const vuoti = { avvia() {}, pausa() {}, vai() {}, errore() {}, corretto() {}, stato: () => null, smonta() { radice.remove(); } };
  const guasto = () => { const t = nuovo('p', 'figura-guasto'); t.textContent = 'Figura non disponibile'; radice.replaceChildren(t); return vuoti; };
  if (!dati || (typeof ESERCIZI !== 'undefined' && !ESERCIZI[id])) return guasto();   // il legame con il catalogo si verifica qui, quando serve

  const esito = nuovo('p', 'figura-esito'), segno = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), parola = nuovo('span', 'figura-parola'), nomeVista = nuovo('span', 'figura-vista'), nomeFase = nuovo('span', 'figura-fase');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  segno.setAttribute('viewBox', '0 0 16 16'); segno.setAttribute('aria-hidden', 'true'); segno.setAttribute('class', 'figura-segno');
  svg.setAttribute('role', 'img'); svg.setAttribute('class', 'figura-svg');
  esito.append(segno, parola, nomeVista);
  radice.append(esito, svg, nomeFase);

  const giusta = Figura.linea(Figura.variante(dati)), riquadri = {}, piuViste = Figura.viste(dati).length > 1;
  let li = giusta, t = 0, inMoto = false, visibile = true, giro = 0, prima = 0, attaccata = false, smontata = false, faseDetta = '';
  const riduci = matchMedia('(prefers-reduced-motion: reduce)');
  const chiave = () => li.v.chiave;
  const stato = () => ({ variante: chiave(), fase: li.fase(t).chiave, inMoto });
  const annuncia = () => { if (opzioni.quandoCambia) opzioni.quandoCambia(stato()); };

  function disegnaFigura() {
    const vista = li.v.vista, q = riquadri[vista] = riquadri[vista] || FiguraDisegno.riquadro(dati, vista);
    svg.innerHTML = FiguraDisegno.forme(li, t, q, li.v.errore ? giusta : null);
    const f = li.fase(t).chiave;
    if (f !== faseDetta) { faseDetta = f; nomeFase.textContent = li.fase(t).etichetta; annuncia(); }
  }
  function intesta() {
    const no = !!li.v.errore, nome = (typeof ESERCIZI !== 'undefined' && ESERCIZI[id] || { nome: id }).nome;
    radice.dataset.esito = no ? 'errore' : 'corretto';
    segno.innerHTML = no ? '<path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"/>' : '<path d="M2.5 8.5L6.5 12.5L13.5 4"/>';
    parola.textContent = no ? 'Errore: ' + li.v.errore.etichetta : 'Corretto';
    nomeVista.textContent = piuViste ? { lato: 'di lato', fronte: 'di fronte', alto: 'dall\'alto', retro: 'da dietro' }[li.v.vista] : '';   // solo dove il punto di vista cambia
    svg.setAttribute('viewBox', (riquadri[li.v.vista] = riquadri[li.v.vista] || FiguraDisegno.riquadro(dati, li.v.vista)).map(FiguraDisegno.n).join(' '));
    svg.setAttribute('aria-label', `${nome}, ${no ? 'errore: ' + li.v.errore.etichetta : 'esecuzione corretta'}`);
    faseDetta = '';
  }
  function passo(ora) {
    giro = 0;
    if (smontata) return;
    if (elemento.isConnected) attaccata = true;
    else if (attaccata) { comandi.smonta(); return; }   // la schermata è stata ricostruita: la figura si spegne da sola
    if (prima) { t += Math.min(0.1, (ora - prima) / 1000); if (t >= li.durata) t = li.ritorno + (t - li.durata) % (li.durata - li.ritorno); }   // dopo una pausa del browser riparte da dove era
    prima = ora;
    disegnaFigura();
    muovi();
  }
  function muovi() {
    if (inMoto && visibile && !document.hidden && !smontata) { if (!giro) giro = requestAnimationFrame(passo); }
    else { if (giro) cancelAnimationFrame(giro); giro = 0; prima = 0; }
  }
  const occhio = 'IntersectionObserver' in window ? new IntersectionObserver(v => { visibile = v[v.length - 1].isIntersecting; muovi(); }) : null;
  const suRiduci = () => { if (riduci.matches) comandi.pausa(); };
  // la posa più utile da guardare fermi: la fine della fase indicata
  const fine = nome => { const f = li.fasi.find(x => x.chiave === nome) || li.fasi.find(x => x.chiave === dati.ferma) || li.fasi[0], e = li.v.errore; return e && e.quando && f.chiave === e.fase ? f.inizio + (f.fine - f.inizio) * e.quando : f.fine - 0.001; };
  const inizio = nome => (li.fasi.find(x => x.chiave === nome) || li.fasi[0]).inizio;
  function cambia(variante, fase) {
    li = variante ? Figura.linea(Figura.variante(dati, variante)) : giusta;
    intesta();
    t = inMoto && !riduci.matches ? inizio(fase) : fine(fase || (li.v.errore && li.v.errore.fase));
    disegnaFigura();
    muovi();
  }
  const comandi = {
    avvia() { if (!inMoto) { inMoto = true; annuncia(); } muovi(); },
    pausa() { if (inMoto) { inMoto = false; annuncia(); } muovi(); },
    // si ferma sulla fine della fase; accetta anche la chiave di un passo dichiarato in dati.passi, che può avere una vista sua
    vai(fase) {
      const passo = !li.v.errore && (dati.passi || {})[fase], vista = passo ? passo.vista || dati.vista : dati.vista;
      inMoto = false;
      if (!li.v.errore && vista !== li.v.vista) { li = vista === dati.vista ? giusta : Figura.linea(Figura.variante(dati, null, vista)); intesta(); }
      t = fine(passo ? passo.fase : fase); faseDetta = ''; disegnaFigura(); muovi();
    },
    errore(nome, fase) { cambia(nome, fase); },                                                       // resta in moto o fermo, com'era
    corretto(fase) { cambia(null, fase); },
    stato,
    smonta() {
      smontata = true; inMoto = false;
      if (giro) cancelAnimationFrame(giro);
      if (occhio) occhio.disconnect();
      document.removeEventListener('visibilitychange', muovi);
      riduci.removeEventListener('change', suRiduci);
      radice.remove();
    }
  };
  try { inMoto = !(opzioni.ferma || riduci.matches); cambia(opzioni.errore || null, opzioni.fase); }
  catch (e) { smontata = true; inMoto = false; return guasto(); }
  document.addEventListener('visibilitychange', muovi);
  riduci.addEventListener('change', suRiduci);
  if (occhio) occhio.observe(radice);
  return comandi;
}
