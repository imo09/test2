// AIUTO della schermata Oggi
Object.assign(AIUTO, {
  'oggi-conto': {
    titolo: 'Il conto del giorno',
    breve: 'Le kcal registrate rispetto all\'obiettivo di oggi. Nei giorni con una seduta l\'obiettivo sale.',
    serve: 'Sapere in pochi secondi quanto resta da mangiare.',
    come: 'L\'obiettivo viene da profilo e percorso, ed è lo stesso in Oggi, in Cibo e in Percorso. È una sola quota per giorno: ciò che è avanzato o mancato nei giorni scorsi non la cambia. "Fino a domenica" comprende oggi finché la giornata è aperta. Nella barra la parte piena è ciò che hai segnato, quella chiara il resto del piano, la tacca l\'obiettivo.',
    attenzione: 'Un giorno sopra l\'obiettivo non si recupera digiunando: l\'app non propone mai giorni sotto la soglia minima. Ogni conto può sbagliare, tanto di più quante più kcal vengono da valori non letti su un\'etichetta o in una tabella. I giorni passati senza tutti e cinque i pasti segnati non entrano nel conto della settimana.'
  },
  'oggi-settimana': {
    titolo: 'I sette giorni',
    breve: 'Il bilancio si legge sulla settimana. Tocca un giorno per vederlo o per segnare ciò che manca.',
    come: 'Sotto ogni data c\'è il suo stato: la spunta è un giorno completo, in linea con l\'obiettivo o mangiato tutto come da piano; la freccia su è sopra, la freccia giù è sotto. Un numero come 3/5 dice quanti pasti sono segnati, il trattino che non ce n\'è nessuno. Le frecce ai lati cambiano settimana.',
    attenzione: 'I giorni futuri mostrano il piano e non si possono segnare: toccando un pasto si va al suo giorno in Cibo. I giorni prima della partenza non hanno un obiettivo da rispettare.'
  },
  'oggi-pasti': {
    titolo: 'Segnare un pasto',
    breve: 'Il cerchio segna il pasto come da piano. Tocca il nome per leggere gli ingredienti o dire che hai mangiato altro.',
    opzioni: 'Come da piano: la combo della settimana tipo. Un\'altra combo: in testa ci sono le ultime usate in quel pasto, con "Altre" si aprono tutte e si cerca. A modo mio: parti dagli ingredienti e correggi i grammi, togli o aggiungi alimenti. Stima a occhio: un nome e le kcal, per quando non si può pesare. Saltato: il pasto conta zero e il giorno può essere completo.',
    come: 'Ogni scelta si salva subito. Toccando di nuovo il cerchio il segno si toglie. Quando un segno si toglie o si cambia, l\'avviso in basso offre Annulla. Il pasto segnato conserva nome e valori di quel momento: cambiare dopo la combo o un alimento non lo tocca.',
    attenzione: 'Una voce stimata porta solo le kcal: proteine e altri valori di quel giorno restano parziali.'
  },
  'oggi-allenamento': {
    titolo: 'Giorno di allenamento',
    breve: 'Acceso, l\'obiettivo del giorno comprende le kcal in più per la seduta. Finché non lo tocchi decide il calendario.',
    come: 'Se salti la seduta, spegnilo: l\'obiettivo scende. Se ti alleni in un giorno di riposo, accendilo. La seduta proposta è quella dopo l\'ultima che hai svolto. Quando registri una seduta in Palestra il giorno conta da solo come allenamento e l\'interruttore non serve.',
    attenzione: 'Un allenamento di solo cardio non aggiunge kcal da solo.'
  },
  'oggi-misure': {
    titolo: 'Peso e vita',
    breve: 'Bastano poche misure a settimana, nelle stesse condizioni: per esempio al mattino, prima di colazione.',
    serve: 'Il percorso guarda la tendenza di più settimane, non la singola pesata.',
    opzioni: 'Si può scrivere con la virgola o con il punto. Un campo lasciato vuoto toglie la misura di quel giorno.'
  },
  'oggi-soglie': {
    titolo: 'Soglie',
    breve: 'Proteine, carboidrati, grassi, fibre e sale rispetto agli intervalli per il tuo peso.',
    come: 'Finché la giornata non è completa ciò che manca è "in corso". A giornata completa compare "in linea", "sotto" o "sopra"; "quasi" vuol dire fuori dall\'intervallo di pochissimo. Nella barra la fascia chiara è l\'intervallo, la parte piena è ciò che hai registrato.',
attenzione: 'Se a un pasto mancano dei valori il numero è solo una parte, e si legge "almeno". Il giudizio compare lo stesso quando è già certo. Con una malattia dei reni la quantità di proteine si decide con il medico.'
  }
});
