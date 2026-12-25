// AIUTO delle settimane salvate e dell'archivio, nel gruppo Cibo della Guida (vedi 40-aiuto.js).
Object.assign(AIUTO, {
  ciboSettimane: {
    titolo: 'Settimane salvate',
    breve: 'Puoi tenere quante settimane tipo vuoi e metterne in uso una alla volta. Cambiare settimana non cancella mai quella di prima.',
    serve: 'Alternare periodi diversi, provare un piano nuovo, tornare a quello vecchio quando vuoi.',
    come: 'Quella in uso è la settimana tipo che leggono Oggi e Percorso. Se l\'hai ritoccata e ne metti in uso un\'altra, l\'app prima la salva da sola. Un tocco sul nome apre i pasti, con Confronta, Rinomina, Duplica e Archivia.',
    esempio: 'Per ricombinare un piano: duplicalo, metti in uso la copia e cambia i pasti che vuoi. L\'originale resta. La copia tiene l\'origine, quindi quella del piano di un professionista resta sua: si cambia da Rinomina.',
    attenzione: 'I giorni già segnati non cambiano. Se due dispositivi hanno ritoccato la stessa settimana vale la modifica più recente, e l\'ultima versione sostituita sta in Archivio. Se una settimana ha giorni sotto il minimo di kcal, si legge prima di metterla in uso.'
  },
  ciboOrigine: {
    titolo: 'Da dove viene',
    breve: 'Dice chi ha composto la settimana: tu, un assistente, un professionista, o un file importato.',
    opzioni: 'Mia: composta da te. Assistente: proposta da un assistente. Professionista: scritta da un nutrizionista o da un medico. Importata: arrivata con un pacchetto.',
    attenzione: 'Con la settimana di un professionista in uso l\'app non propone di togliere kcal: per ogni ritocco senti chi ha scritto il piano.'
  },
  ciboArchivio: {
    titolo: 'Archivio',
    breve: 'Alimenti, combo e settimane eliminati finiscono qui, con tutti i loro valori. Ripristina li riporta negli elenchi.',
    come: 'Una combo in archivio non viene più proposta, ma si legge ancora nelle settimane salvate e nei giorni che la usano. Se nel frattempo il suo nome è stato preso, torna con la data in coda. Ci vanno anche le versioni sostituite da un\'unione o dalla sincronizzazione: una "versione precedente" ripristinata torna come voce a sé: quella che l\'ha sostituita resta.',
    opzioni: 'Svuota l\'archivio: toglie per sempre ciò che nessuno usa più. Quello che serve ancora a una settimana, a una combo o a un giorno segnato resta.',
    attenzione: 'Svuotare è l\'unico gesto che cancella davvero. L\'avviso in basso offre Annulla per 6 secondi.'
  }
});
// Da quando un'importazione non sovrascrive nulla, queste due voci lo dicono.
AIUTO.ciboImporta.come = 'Ogni voce si controlla da sola: quelle con un errore restano fuori, con il motivo, le altre entrano. Se hai già un alimento o una combo con quel nome ma con altri valori, il tuo resta e quello nuovo entra con la data nel nome. Una settimana intera entra fra le salvate e va in uso; se il file nomina solo qualche pasto, cambiano solo quelli.';
AIUTO.pacchetto.come = 'Importa mostra prima che cosa contiene il file e che cosa cambierebbe. Se confermi, i dati si uniscono ai tuoi: un alimento o una combo con altri valori entra come voce nuova, con la data nel nome, e la tua resta. Schede e foto prendono il posto di quelle del pacchetto di prima.';
