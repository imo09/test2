// LE SEDUTE E COME SI CAMBIANO: il foglio con la A e la B, gli esercizi con l'ultimo carico, e la pagina per sostituire, aggiungere, togliere e riordinare.
// Le regole (record, versioni, ritorno alla partenza) stanno in 23-allenamento.js, "sedute modificate". Un cambio vale dalla prossima seduta iniziata.

const PAL_VICINI = { glutei: ['gambe'], polpacci: ['gambe'] };   // gruppi con un esercizio solo: al suo posto si propongono anche questi

// palScegli('seduta-b'): con un id quella seduta viene per prima. I nomi degli esercizi aprono la loro scheda
function palScegli(prima) {
  const fase = faseProgramma(D.percorso.inizio, giorno()), storici = storiciEsercizi(D);
  const f = finestra({ titolo: 'Le sedute', aiuto: info('palModifica') }, ...palModelli().sort((a, b) => (b.id === prima) - (a.id === prima)).map(s => el('section.pal-modello', {},
    el('h3.con-segno', {}, icona('registro'), el('span', { testo: s.nome + (sedutaCambiata(D.sedute, s.id) ? ', modificata' : '') })),
    el('ul.elenco.pal-elenco', {}, s.esercizi.map(e => el('li', {}, el('button.pal-voce', { type: 'button', 'data-esercizio': e.esercizio, onclick: () => chiudiFoglio(f, () => vaiA('palestra/' + e.esercizio)) }, el('span.cresce', {}, el('span.pal-nome', { testo: palNome(e.esercizio) }), palRigheCarico(palCarichi(e.esercizio, storici.get(e.esercizio) || [], e))), icona('avanti'))))),
    el('div.azioni', {},
      el('button.btn', { type: 'button', id: 'pal-inizia-' + s.id, onclick: () => chiudiFoglio(f, () => palInizia(s.id, fase.leggera)) }, icona('avvia'), el('span', { testo: 'Inizia la ' + s.nome })),
      pulsante('Modifica', 'modifica', { id: 'pal-modifica-' + s.id, 'aria-label': 'Modifica la ' + s.nome, onclick: () => palModificaSeduta(f, s.id) })))));
  return f;
}

function palModificaSeduta(f, id) {
  const nome = palNomeSeduta(id), partenza = partenzaSeduta(id), versioni = (D.sedute.find(s => s.id === id) || {}).versioni || [];
  let scelti = eserciziSeduta(D.sedute, id);
  const errore = el('p.errore', { role: 'alert' }), nomi = ids => ids.map(palNome).join(', ');
  const metti = (nuovi, fuoco) => { scelti = nuovi; f.cambiato = true; pagina(true); const b = fuoco && document.getElementById(fuoco); if (b) (b.disabled ? f.querySelector('h2') : b).focus(); };
  const sposta = (i, verso) => { const n = [...scelti]; [n[i], n[i + verso]] = [n[i + verso], n[i]]; metti(n, `pal-mod-${verso < 0 ? 'su' : 'giu'}-${n[i + verso]}`); };

  function riga(e, i) {
    const chi = palNome(e), tasto = (cosa, segno, etichetta, fai, spento) => el('button.bi', { type: 'button', id: `pal-mod-${cosa}-${e}`, 'aria-label': etichetta + ': ' + chi, disabled: spento, onclick: fai }, icona(segno));
    return el('li.pal-mod', {}, el('span.pal-nome.con-segno', {}, icona(ESERCIZI[e].gruppo), el('span', { testo: chi })), el('div.pal-mod-tasti', {},
      tasto('su', 'sopra', 'Sposta prima', () => sposta(i, -1), i === 0), tasto('giu', 'sotto', 'Sposta dopo', () => sposta(i, 1), i === scelti.length - 1),
      pulsante('Cambia', 'modifica', { id: 'pal-mod-cambia-' + e, 'aria-label': 'Cambia: ' + chi, onclick: () => sostituisci(i) }),
      tasto('togli', 'cestino', 'Togli', () => { if (scelti.length === 1) { errore.textContent = 'Serve almeno un esercizio.'; return; } metti(scelti.filter(x => x !== e)); })));
  }
  function pagina(resta) {
    errore.textContent = '';
    const prima = [{ nome: 'Di partenza', esercizi: partenza }, ...versioni.map(v => ({ nome: palMaiuscola(palFa(v.data)), esercizi: v.esercizi.filter(conosciuto) }))].filter(v => v.esercizi.length && v.esercizi.join() !== scelti.join());
    f.cambia({ titolo: nome, aiuto: info('palModifica'), resta, azioni: [pulsante('Salva', 'fatto', { id: 'pal-mod-salva', onclick: salvaSeduta }, '.principale')] },
      el('ul.elenco.pal-elenco', { id: 'pal-mod-elenco' }, scelti.map(riga)), errore,
      pulsante('Aggiungi un esercizio', 'aggiungi', { id: 'pal-mod-aggiungi', onclick: aggiungi }),
      prima.length > 0 && el('h3.con-segno', {}, icona('storico'), 'Rimetti una versione'),
      prima.length > 0 && el('ul.elenco.pal-elenco', { id: 'pal-mod-versioni' }, prima.map(v => el('li', {}, el('button.pal-voce', { type: 'button', onclick: () => metti([...v.esercizi]) },
        el('span.cresce', {}, el('span.pal-nome', { testo: v.nome }), el('span.pal-stato', { testo: nomi(v.esercizi) })), icona('ripristina'))))));
  }
  const torna = pulsante('Torna alla seduta', 'indietro', { id: 'pal-mod-torna', onclick: () => pagina() });
  const voce = scegli => e => { const c = palCarichi(e.id); return el('li', {}, el('button.pal-voce', { type: 'button', 'data-esercizio': e.id, onclick: () => scegli(e.id) }, icona(e.gruppo, palMaiuscola(e.gruppo)),
    el('span.cresce', {}, el('span.pal-nome', { testo: e.nome }), palRigheCarico(c) || el('span.pal-stato', { testo: e.attrezzo })))); };

  function sostituisci(i) {
    const via = scelti[i], { gruppo } = ESERCIZI[via], liberi = palOrdina(palPronti(), storiciEsercizi(D)).filter(e => !scelti.includes(e.id));
    const stessi = liberi.filter(e => e.gruppo === gruppo), vicini = stessi.length ? [] : liberi.filter(e => (PAL_VICINI[gruppo] || []).includes(e.gruppo));
    const scegli = nuovo => metti(scelti.map(x => x === via ? nuovo : x), 'pal-mod-cambia-' + nuovo);
    f.cambia({ titolo: 'Al posto di ' + palNome(via), azioni: [torna] },
      !stessi.length && el('p', { testo: `Per ${gruppo} non ci sono altri esercizi.` + (vicini.length ? ' Questi lavorano vicino.' : '') }),
      el('ul.elenco.pal-elenco', { id: 'pal-mod-scelte' }, [...stessi, ...vicini].map(voce(scegli))));
  }
  function aggiungi() {
    f.cambia({ titolo: 'Aggiungi un esercizio', azioni: [torna] }, el('div.pal-ricerca', {}, palRicerca('pal-agg', { testo: '', gruppo: '', attrezzo: '', tutti: false, attrezzi: false },
      palOrdina(palPronti(), storiciEsercizi(D)).filter(e => !scelti.includes(e.id)), voce(nuovo => metti([...scelti, nuovo], 'pal-mod-cambia-' + nuovo)))));
  }
  function salvaSeduta() {
    const prima = D, sedute = cambiaSeduta(D.sedute, id, scelti, giorno());
    f.close();
    if (sedute === D.sedute) return;
    D = { ...D, sedute };
    const riuscito = salva();
    disegna();
    offriAnnulla(riuscito ? nome + ' salvata' : 'Cambiata, non salvata', prima, 'Non più annullabile');
  }
  pagina();
}
