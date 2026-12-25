// SCHEDE ESSENZIALI, TRAPEZIO (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['scrollate', 'Scrollate', 'spalle', 'manubri', 'mono'],
  ['scrollate-braccia-alte', 'Scrollate a braccia alte', 'spalle', 'manubri', 'mono']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'scrollate': {
    muscoli: { principali: ['trapezio superiore', 'elevatore della scapola', 'romboidi'], secondari: [] },
    avvertenza: 'Da evitare con il collo rigido o dolente, o con il mal di testa che nasce dal collo.',
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Stai in piedi, braccia lungo i fianchi',
        testo: 'Un manubrio per mano. I gomiti sono distesi e lo restano fino alla fine.' },
      { chiave: 'spalle', tipo: 'assetto', titolo: 'Parti con le spalle basse',
        testo: 'Prima di ogni ripetizione lasciale scendere del tutto.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Alza le spalle più che puoi',
        testo: 'Vanno soltanto in su, dritte verso le orecchie.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riportale in basso',
        testo: 'Accompagna il peso finché le spalle sono di nuovo tutte giù.' }
    ],
    errori: [
      { chiave: 'spalle-ruotate', passo: 'salita', titolo: 'Spalle fatte girare indietro',
        testo: 'Il cerchio non serve: il peso tira verso terra, quindi conta solo la salita.' },
      { chiave: 'gomiti-piegati', passo: 'salita', titolo: 'Gomiti che si piegano',
        testo: 'Le braccia tirano al posto delle spalle. Tienile lunghe.' }
    ]
  },

  'scrollate-braccia-alte': {
    muscoli: { principali: ['trapezio superiore'], secondari: [] },
    avvertenza: 'Da evitare con il collo rigido o dolente, o con il mal di testa che nasce dal collo.',
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Porta le braccia sopra la testa',
        testo: 'Quasi verticali o verticali, con i gomiti distesi e i manubri in mano.' },
      { chiave: 'spalle', tipo: 'assetto', titolo: 'Abbassa le spalle',
        testo: 'Le braccia restano in alto, ma le scapole partono dal basso.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Spingi le spalle verso l\'alto',
        testo: 'I manubri salgono di poco: si muovono le scapole, non i gomiti.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Lascia tornare giù le spalle',
        testo: 'Scendi piano e tieni i manubri sopra la testa.' }
    ],
    errori: [
      { chiave: 'gomiti-piegati', passo: 'salita', titolo: 'Gomiti che cedono',
        testo: 'Se si piegano, il movimento non viene più dalle spalle. Usa un peso minore.' },
      { chiave: 'braccia-scendono', passo: 'discesa', titolo: 'Braccia che calano',
        testo: 'Le mani si abbassano insieme alle spalle. Tienile in alto per tutta la serie.' }
    ]
  }

});
