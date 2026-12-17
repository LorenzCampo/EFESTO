# EFESTO – mappe mentali

Sito statico (HTML + CSS + JavaScript, nessuna dipendenza, nessuna build, nessuna risorsa remota).
© 2026 Lorenzo Camporesi. Tutti i diritti riservati sul codice e sul nome del sito.

## Struttura
```
efesto/
├── index.html        pagina e struttura dell'interfaccia
├── css/
│   ├── style.css     aspetto (tema chiaro/scuro automatico)
│   └── fonts.css     font accessibili (Lexend, Atkinson Hyperlegible, OpenDyslexic)
├── fonts/            file dei font e testi delle licenze (SIL OFL 1.1)
└── js/
    ├── core.js       stato, utilità, costanti, validazione delle mappe
    ├── render.js     misure dei riquadri e disegno della mappa
    ├── storage.js    salvataggio nel browser, annulla/ripeti, elenco mappe
    ├── actions.js    aggiungi/elimina/duplica rami, colori, testo, immagini
    ├── export.js     PDF (anche poster multi-pagina), PNG, SVG, JSON, stampa
    └── main.js       eventi (mouse, touch, tastiera) e avvio
```
I file JS vanno caricati in questo ordine (già impostato in `index.html`).

## Provarlo in locale
```
cd efesto
python3 -m http.server 8000
```
poi apri http://localhost:8000 (funziona anche aprendo `index.html` con doppio clic).

## Pubblicarlo online
Carica l'intera cartella su Netlify (trascina la cartella), Cloudflare Pages, Vercel o GitHub Pages: è tutto statico.

## Privacy e licenze
- Le mappe si salvano nel `localStorage` del browser (per dispositivo): nessun account, nessun cookie, nessun tracciamento, nessun invio a server da parte del sito. Per backup o spostamenti usa «Esporta › JSON».
- L'hosting (es. GitHub Pages) può registrare dati tecnici di connessione secondo le proprie regole.
- I font Lexend, Atkinson Hyperlegible e OpenDyslexic sono distribuiti con licenza SIL Open Font License 1.1; i testi completi sono in `fonts/LICENSE-*.txt` e i crediti sono visibili nel sito (pannello Mappe › «Crediti, privacy e licenze»).
- Per avere account e mappe sincronizzate tra dispositivi serve aggiungere un backend (es. Supabase o Firebase): il punto da modificare è `storage.js`.

## Uso rapido
- Doppio clic / doppio tocco su un riquadro: modifica il testo. Invio conferma, **Maiusc+Invio** va a capo, Esc annulla. L'incolla è sempre in testo semplice, con spazi e a capo intatti; la bozza viene salvata mentre scrivi.
- `+` accanto al riquadro (compare passandoci sopra o selezionandolo): aggiunge un ramo lì. Il pulsante tondo in basso a destra aggiunge un ramo sotto quello selezionato.
- Tasto destro su un ramo: menu con Modifica, Aggiungi, Duplica, Copia/Incolla, Testo sul collegamento, Sposta collegamento, Elimina.
- Doppio clic su un collegamento (o pulsante dedicato nella barra del ramo): scrive una parola sul collegamento, per esempio «causa» o «esempio». Lasciando vuoto, l'etichetta sparisce. Compare anche negli export.
- Quadratino in basso a destra del riquadro selezionato: lo allarga/restringe (pulsante dimensione automatica nella barra per tornare automatico).
- Spostare il collegamento: trascina un ramo sopra un altro (si evidenzia tratteggiato) oppure seleziona il ramo, premi il pulsante collegamento e tocca il nuovo ramo (Esc annulla).
- Eliminare un ramo con rami sotto chiede conferma con il conteggio; dopo l'eliminazione puoi annullare dal messaggio o con Ctrl+Z. Anche l'eliminazione di una mappa si può annullare subito dopo.
- L'indirizzo contiene `#map=<id>`: Indietro/Avanti del browser navigano tra le mappe aperte.

## Scorciatoie da tastiera
- `Tab` nuovo ramo sotto · `Invio` nuovo ramo allo stesso livello · `F2`/`Spazio` modifica testo
- `←` padre · `→` primo figlio · `↑`/`↓` fratelli
- `Canc` elimina ramo · `Esc` annulla l'azione in corso o deseleziona
- `Ctrl+Z` annulla · `Ctrl+Y` (o `Ctrl+Maiusc+Z`) ripeti — la cronologia sopravvive alla ricarica
- `Ctrl+D` duplica ramo · `Ctrl+C`/`Ctrl+V` copia e incolla un ramo · `Ctrl+S` salva subito
- `Ctrl+B` / `Ctrl+I` / `Ctrl+U`: grassetto, corsivo, sottolineato

## Esportazione
Il pulsante in alto a destra apre il foglio «Esporta», con anteprima e opzioni (il foglio resta aperto dopo il download, per esportare più formati di seguito):
- **PDF**: foglio A4/A3/Letter, orientamento (auto/orizzontale/verticale), margini, titolo sul foglio (spento di default), **poster su più pagine** per mappe grandi. L'anteprima stima la dimensione del testo più piccolo e avvisa se rischia di essere illeggibile. Contiene la mappa come immagine ad alta risoluzione (300 dpi); il titolo del documento PDF è il nome della mappa.
- **PNG**: risoluzione 1×–4×, sfondo bianco o trasparente, pulsante «Copia» negli appunti.
- **SVG**: vettoriale con testo vero, sfondo bianco o trasparente.
- **JSON**: file di backup, riapribile con «Importa mappa» nel pannello Mappe. L'importazione valida il file: se è malformato, la mappa aperta non viene toccata.
- **Stampa**: usa le stesse impostazioni di foglio, orientamento e margini del PDF (una pagina).
Le scelte vengono ricordate al prossimo utilizzo.

## Stampa e condivisione
- La stampa usa pagina senza margini e li disegna dentro il foglio: così il browser non aggiunge titolo, indirizzo, data o numero di pagina. Se salvi come PDF, il nome del file proposto è quello della mappa.
- «Condividi» (dove il dispositivo lo permette, es. iPhone, iPad, Android, Mac con Safari) apre il menu di condivisione di sistema con il file scelto (PDF, PNG, SVG o JSON).
- Nelle esportazioni (PNG/SVG/PDF) i font accessibili vengono inclusi solo se il sito è servito via web (http/https), non aprendo il file con doppio clic.
