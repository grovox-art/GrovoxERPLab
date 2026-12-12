# GROVOX ERP LAB
## Manuale utente degli studenti

Versione 0.2.0-alpha.3

## 1. Introduzione

Il simulatore rappresenta un'azienda virtuale che produce
e commercializza dispositivi elettronici.

Gli studenti possono assumere differenti ruoli aziendali
e sperimentare l'integrazione dei processi gestionali.

## 2. Utenti disponibili

| Utente | Reparto | Livello |
|---|---|---|
| Mario Rossi | Vendite | Operativo |
| Laura Bianchi | Magazzino | Operativo |
| Luca Verdi | Produzione | Operativo |
| Anna Ferrari | Contabilita | Operativo |
| Paolo Moretti | Acquisti | Operativo |
| Marco Costa | Direzione operativa | Tattico |
| Elena Romano | Direzione generale | Strategico |

## 3. Autorizzazioni

I moduli possono essere disponibili in tre modalita:

- G: gestione dei dati e delle operazioni.
- L: consultazione in sola lettura.
- X: accesso non autorizzato.

## 4. Moduli aziendali

### Vendite

Registrazione degli ordini clienti, prenotazione delle
quantita disponibili e controllo della copertura.

### Magazzino

Consultazione giacenze, carichi, scarichi, ricezioni
fornitori e assegnazione automatica FIFO.

### Acquisti

Analisi dei fabbisogni, consultazione dei fornitori ed
emissione degli ordini di approvvigionamento.

### Produzione

Pianificazione degli ordini di produzione e registrazione
delle quantita completate.

### Distribuzione

Registrazione delle spedizioni utilizzando la merce
riservata agli ordini clienti.

### Contabilita

Emissione fatture attive, registrazione fatture passive,
incassi e pagamenti.

### Controllo di gestione

Analisi di ricavi, costi, margini, budget e scostamenti.

### Personale

Consultazione dei dipendenti e registrazione presenze.

### Progetti

Aggiornamento avanzamento e costi dei progetti.

### Asset aziendali

Consultazione cespiti e registrazione manutenzioni.

### CRM

Registrazione dei contatti con i clienti.

### SCM

Consultazione della catena di approvvigionamento.

### SFA

Registrazione delle opportunita commerciali.

### EAI

Simulazione dei messaggi scambiati tra applicazioni.

## 5. Business Intelligence

### Data Warehouse

Acquisizione e consultazione degli snapshot storici
degli indicatori aziendali.

### OLAP

Analisi aggregata delle spedizioni per prodotto e cliente.

### DSS

Simulazione economica del punto di pareggio.

## 6. Database

Il database condiviso permette di osservare le modifiche
prodotte dalle operazioni dei diversi reparti.

## 7. Flussi informativi

Il registro degli eventi permette di osservare:

- Flussi orizzontali.
- Flussi ascendenti.
- Eventuali flussi discendenti registrati dal sistema.

## 8. Ripristino

Per ripetere una esercitazione utilizzare la funzione
Ripristina database.

ATTENZIONE: il ripristino elimina le transazioni simulate
e ripristina le condizioni iniziali.

## 9. Memorizzazione

I dati vengono memorizzati nel browser.

Browser e dispositivi differenti possono contenere
scenari indipendenti.

Non inserire dati personali reali.




## 10. SFA - Sales Force Automation

Il modulo SFA supporta le attivita della rete commerciale.

### Organizzazione commerciale

Mario Rossi coordina quattro venditori:

- Giulia Ferrero: Nord-Ovest.
- Alessandro Conti: Nord-Est.
- Sara Ricci: Centro.
- Davide Esposito: Sud e Isole.

### Obiettivi mensili

| Venditore | Obiettivo |
|---|---:|
| Giulia Ferrero | 30000 EUR |
| Alessandro Conti | 25000 EUR |
| Sara Ricci | 22000 EUR |
| Davide Esposito | 23000 EUR |

### Ciclo commerciale

1. Selezionare un venditore.
2. Aprire il modulo SFA.
3. Creare una opportunita commerciale.
4. Selezionare cliente, prodotto e quantita.
5. Aggiornare lo stato della trattativa.
6. Portare la trattativa allo stato Offerta.
7. Convertire l'offerta in ordine cliente.
8. Consultare il modulo Vendite.
9. Verificare la disponibilita in Magazzino.
10. Consultare le performance commerciali.

### Probabilita di acquisizione

| Stato | Probabilita |
|---|---:|
| Contatto | 20% |
| Trattativa | 50% |
| Offerta | 75% |
| Acquisita | 100% |
| Persa | 0% |

Il valore ponderato si ottiene moltiplicando
il valore della opportunita per la probabilita.

### Performance commerciale

Percentuale raggiungimento obiettivo:

Valore ordini acquisiti / Obiettivo mensile x 100.

Gli ordini acquisiti non rappresentano necessariamente
fatturato o incassi gia realizzati.

Il responsabile commerciale puo consultare tutte
le opportunita, mentre ogni venditore visualizza
nel modulo SFA le proprie opportunita.




