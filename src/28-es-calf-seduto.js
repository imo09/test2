// CALF DA SEDUTO alla macchina, visto di lato; di fronte per le punte. Solo dati: il formato è in docs/figura.md.
// Sul supporto poggia solo l'avampiede: i talloni partono sotto il livello delle punte. Il cuscino preme sulle cosce, vicino alle ginocchia.
registraEsercizio('calf-seduto', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 58 }, piedi: { x: 40, y: 14, largo: 12, punte: 4, punta: true },
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [
    { tipo: 'blocco', x: -16, y: 49, lungo: 30, alto: 7, largo: 18 }, { tipo: 'telaio', punti: [[-2, 42], [-2, 2], [94, 2], [94, 80]] }, { tipo: 'gradino', x: 48, alto: 14, lungo: 20, largo: 26 },
    { tipo: 'leva', x: 94, y: 80, braccio: 60, segue: 'coscia', parte: 'davanti', rullo: 5, dove: 0.8 }
  ],
  vincoli: [
    { tipo: 'busto-fermo', entro: 1 }, { tipo: 'contatto', parte: 'bacino', entro: 1 },      // si muovono solo le caviglie
    { tipo: 'angolo', nome: 'ginocchio', min: 78, max: 102 },                                // ginocchia ad angolo retto
    { tipo: 'quota', punto: 'talloneD', max: 9, fase: 'discesa' }, { tipo: 'quota', punto: 'talloneD', min: 19, fase: 'salita' }   // dal basso a sopra le punte (14)
  ],
  passi: { piedi: { vista: 'fronte', fase: 'salita' } },
  comune: { maniX: 34, maniZ: 14, gomiti: 20 },
  pose: { giu: { tallone: -16, maniY: 77 }, su: { tallone: 24, maniY: 84 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita',
  errori: [
    { chiave: 'punte-girate', etichetta: 'punte girate apposta', fase: 'discesa', vista: 'fronte', evidenza: ['piede'], ammette: ['assetto', 'appoggi'], trascina: ['gamba', 'coscia'],
      comune: { punte: 22 } },
    { chiave: 'busto-oscilla', etichetta: 'busto che dondola', fase: 'salita', evidenza: ['tronco'], ammette: ['assetto'], trascina: ['braccio', 'avambraccio', 'testa'],
      mostra: [{ tipo: 'angolo', nome: 'tronco', max: -14 }],
      pose: { su: { tronco: -17 }, giu: { tronco: -3 } } }
  ],
  nonAnimati: [{ chiave: 'slancio', animato: false, motivo: 'È una questione di velocità: le posizioni sono le stesse del gesto giusto.' }]
});
