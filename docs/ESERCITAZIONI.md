# GROVOX ERP LAB
## Esercitazioni didattiche con soluzioni

Ripristinare il database prima di ogni esercitazione
indipendente.

## Esercizio 1 - Disponibilita di magazzino

SmartAir Sensor:

- Giacenza: 70 pezzi.
- Riservati: 20 pezzi.

Calcolare la disponibilita.

Soluzione:

70 - 20 = 50 pezzi.

## Esercizio 2 - Ordine cliente

Registrare un ordine di 65 SmartAir Sensor.

Soluzione:

- Quantita prenotabile: 50.
- Quantita mancante: 15.
- Valore ordine: 65 x 120 = 7800 euro.
- Copertura: 50 / 65 x 100 = 76,92%.

## Esercizio 3 - Fabbisogno netto

Dopo l'esercizio precedente, calcolare la quantita
da acquistare considerando una soglia di 30 pezzi.

Soluzione:

15 + 30 - 0 - 0 = 45 pezzi.

## Esercizio 4 - Ordine fornitore

Ordinare 45 SmartAir Sensor al costo di 65 euro.

Soluzione:

45 x 65 = 2925 euro.

L'ordine non modifica immediatamente le giacenze
e non genera un pagamento.

## Esercizio 5 - Ricezione parziale

Ricevere 15 dei 45 pezzi acquistati.

Soluzione:

- Giacenza: 85.
- Riservati: 85.
- Disponibili: 0.
- Residuo ordine fornitore: 30.
- Copertura ordine cliente SO004: 100%.

## Esercizio 6 - Ricezione completa

Ricevere i 30 pezzi residui.

Soluzione:

- Giacenza: 115.
- Riservati: 85.
- Disponibili: 30.
- Residuo ordine fornitore: 0.

## Esercizio 7 - Spedizione

Spedire i 65 pezzi dell'ordine SO004.

Soluzione:

- Giacenza residua: 50.
- Riservati residui: 20.
- Disponibili: 30.
- Valore spedizione: 7800 euro.
- Stato ordine: Spedito.

## Esercizio 8 - Fatturazione

Emettere la fattura relativa alla spedizione.

Soluzione:

- Ricavi: 7800 euro.
- Crediti verso clienti: 7800 euro.
- Liquidita invariata: 78500 euro.

## Esercizio 9 - Incasso e pagamento

Incassare la fattura cliente e pagare quella del fornitore.

Soluzione:

78500 + 7800 - 2925 = 83375 euro.

## Esercizio 10 - Margine lordo

Calcolare il margine della vendita dei 65 SmartAir.

Soluzione:

Ricavi = 65 x 120 = 7800 euro.
Costo del venduto = 65 x 65 = 4225 euro.
Margine = 7800 - 4225 = 3575 euro.
Margine percentuale = 45,83%.

## Esercizio 11 - Produzione

Ripristinare il database.
Creare un ordine cliente di 65 SmartAir.
Pianificare la produzione di 15 pezzi.

Soluzione:

Il fabbisogno netto si riduce da 45 a 30 pezzi.
Completando la produzione si copre la carenza cliente.

## Esercizio 12 - Budget di progetto

Il progetto PR001 presenta:

- Budget: 25000 euro.
- Costi sostenuti: 15000 euro.

Registrare un costo aggiuntivo di 1000 euro.

Soluzione:

Costo aggiornato = 16000 euro.
Budget residuo = 9000 euro.

## Esercizio 13 - OLAP

Eseguire il ciclo attivo degli esercizi precedenti.
Analizzare le spedizioni per prodotto.

Soluzione:

SmartAir Sensor:

- Quantita: 65.
- Ricavi delle spedizioni: 7800 euro.
- Costi: 4225 euro.
- Margine: 3575 euro.

## Esercizio 14 - Data Warehouse

Accedere come Marco Costa e acquisire uno snapshot
dopo il completamento del ciclo attivo.

Soluzione:

Lo snapshot deve memorizzare gli indicatori correnti,
compreso il fatturato di 7800 euro.

## Esercizio 15 - Break Even Point

SmartAir Sensor:

- Costi fissi: 5000 euro.
- Prezzo unitario: 120 euro.
- Costo variabile unitario: 65 euro.

Calcolare il punto di pareggio.

Soluzione:

Margine di contribuzione unitario = 55 euro.

BEP = 5000 / 55 = 90,91.

Quantita minima intera per non essere in perdita:
91 pezzi.

## Esercizio 16 - Risultato economico previsto

Prevedere la vendita di 150 SmartAir Sensor
utilizzando i dati dell'esercizio precedente.

Soluzione:

Ricavi = 150 x 120 = 18000 euro.
Costi variabili = 150 x 65 = 9750 euro.
Costi totali = 14750 euro.
Utile previsto = 3250 euro.



## Esercizio 17 - Valore opportunita commerciale

Giulia Ferrero propone 100 SmartAir Sensor
al prezzo unitario di 120 euro.

Soluzione:

100 x 120 = 12000 euro.

## Esercizio 18 - Previsione ponderata

Una opportunita da 12000 euro si trova
nella fase Trattativa.

Probabilita: 50%.

Soluzione:

12000 x 0,50 = 6000 euro.

## Esercizio 19 - Pipeline commerciale

Un venditore presenta tre opportunita:

- Contatto: 10000 euro.
- Trattativa: 20000 euro.
- Offerta: 8000 euro.

Calcolare il valore totale e ponderato.

Soluzione:

Pipeline = 10000 + 20000 + 8000
         = 38000 euro.

Previsione = 10000 x 0,20
           + 20000 x 0,50
           + 8000 x 0,75
           = 18000 euro.

## Esercizio 20 - Raggiungimento obiettivo

Giulia Ferrero acquisisce un ordine
di 12000 euro.

Obiettivo mensile: 30000 euro.

Soluzione:

12000 / 30000 x 100 = 40%.

Valore residuo: 18000 euro.

## Esercizio 21 - Integrazione SFA ed ERP

Partendo dal database iniziale,
convertire una offerta di 100 SmartAir
Sensor in un ordine cliente.

Soluzione:

- Valore ordine: 12000 euro.
- Disponibilita iniziale: 50 pezzi.
- Quantita riservata: 50 pezzi.
- Carenza: 50 pezzi.
- Copertura ordine: 50%.
- Fabbisogno netto: 80 pezzi.

Il modulo SFA genera un ordine ERP
che coinvolge Vendite, Magazzino
e Approvvigionamenti.

## Esercizio 22 - Confronto venditori

Giulia acquisisce ordini per 12000 euro.
Alessandro acquisisce ordini per 12500 euro.

Obiettivi rispettivi: 30000 e 25000 euro.

Soluzione:

Giulia: 12000 / 30000 x 100 = 40%.

Alessandro: 12500 / 25000 x 100 = 50%.

Alessandro ha raggiunto una percentuale
maggiore del proprio obiettivo commerciale.




