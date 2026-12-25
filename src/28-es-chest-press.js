// CHEST PRESS con maniglie orizzontali, vista di lato; di fronte per i gomiti. Solo dati: il formato è in docs/figura.md.
// La macchina spinge come una panca piana: maniglie all'altezza dei capezzoli, schiena appoggiata, scapole vicine.
registraEsercizio('chest-press', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 54 }, piedi: { x: 44, largo: 18, punte: 10 }, prese: 'leva',
  attrezzi: [
    { tipo: 'blocco', x: -14, y: 45, lungo: 30, alto: 7, largo: 18 }, { tipo: 'cuscino', x: -10, y: 50, gradi: 98, lungo: 66, spesso: 7, largo: 16 },
    { tipo: 'telaio', punti: [[4, 38], [4, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [34, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [-44, 184], [26, 184]] },
    { tipo: 'leva', x: 26, y: 184, braccio: 98, largo: 38, maniglia: 'orizzontale', da: -14, a: 24 }, { tipo: 'pacco', x: -62, alto: 130, segue: 'leva' }
  ],
  vincoli: [
    { tipo: 'contatto', parte: 'bacino', entro: 1.5 }, { tipo: 'contatto', parte: 'torace', entro: 2 },
    { tipo: 'angolo', nome: 'scapole', max: -4 }, { tipo: 'angolo', nome: 'protrazione', max: -8 },     // scapole vicine e basse
    { tipo: 'quota', punto: 'manoD', rispetto: 'spallaD', min: -20, max: -10, fase: 'ritorno' },         // maniglie ai capezzoli
    { tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', max: -10, fase: 'ritorno' },                // gomiti sotto la linea delle spalle
    { tipo: 'inclina', parte: 'avambraccio', min: -108, max: -72 },                                     // avambracci nella direzione della spinta
    { tipo: 'angolo', nome: 'gomito', max: 14, fase: 'spinta' }
  ],
  passi: { scapole: { vista: 'fronte', fase: 'ritorno' } },
  comune: { tronco: -8, scapole: -8, protrazione: -10, collo: 2, avambraccio: 80 },
  pose: { chiuso: { leva: -7, gomiti: 52, gomitiAvanti: -20 }, aperto: { leva: 16.6, gomiti: 60 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'aperto', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'chiuso', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'ritorno',
  errori: [
    { chiave: 'sedile-alto', etichetta: 'sedile troppo alto', fase: 'ritorno', evidenza: ['attrezzo'], ammette: ['assetto'], trascina: ['tronco', 'testa', 'braccio', 'avambraccio', 'coscia', 'gamba', 'mano', 'dorso', 'lombare', 'piede'],
      mostra: [{ tipo: 'quota', punto: 'manoD', rispetto: 'spallaD', max: -21 }],
      ancora: { y: 64 }, attrezzi: { blocco: { y: 55 }, cuscino: { y: 60 } }, pose: { chiuso: { gomiti: 58 }, aperto: { leva: 13.5 } } },
    { chiave: 'sedile-basso', etichetta: 'sedile troppo basso', fase: 'ritorno', evidenza: ['attrezzo'], ammette: ['assetto'], trascina: ['tronco', 'testa', 'braccio', 'avambraccio', 'coscia', 'gamba', 'mano', 'dorso', 'lombare', 'piede'],
      mostra: [{ tipo: 'quota', punto: 'manoD', rispetto: 'spallaD', min: -4 }],
      ancora: { y: 41 }, attrezzi: { blocco: { y: 32 }, cuscino: { y: 37 } }, pose: { chiuso: { gomiti: 80 }, aperto: { leva: 16 } } },
    { chiave: 'gomiti-alti', etichetta: 'gomiti all’altezza delle spalle', fase: 'ritorno', vista: 'fronte', evidenza: ['braccio', 'avambraccio'], ammette: ['assetto'], trascina: ['mano'],
      mostra: [{ tipo: 'quota', punto: 'gomitoD', rispetto: 'spallaD', min: -4 }],
      pose: { chiuso: { gomiti: 92, gomitiAvanti: 0 } } },
    { chiave: 'spalle-avanti', etichetta: 'spalle che partono in avanti', fase: 'spinta', evidenza: ['dorso'], ammette: ['contatto', 'assetto'], trascina: ['tronco', 'testa', 'braccio', 'avambraccio', 'mano', 'attrezzo'],
      mostra: [{ tipo: 'contatto', parte: 'torace', almeno: 3 }],
      pose: { aperto: { toracica: 24, protrazione: 18, scapole: -4, collo: -16 } } }
  ]
});
