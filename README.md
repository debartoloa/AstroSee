<div align="center">

<img src="assets/icons/icon.svg" alt="AstroSee Logo" width="110" height="110" />

# 🔭 AstroSee — Seeing & Meteo Astronomico

**Progressive Web App (PWA) Mobile-First per il monitoraggio del Seeing Astronomico, Trasparenza Atmosferica, Scala Bortle, Fasi Lunari offline e Previsioni 7Timer! con AI Observing Advisor.**

🌐 **Live Web App (Cloudflare Workers):** [https://astrosee.debartoloa.workers.dev](https://astrosee.debartoloa.workers.dev)

[![Version](https://img.shields.io/badge/Version-v1.1.2-38bdf8?style=for-the-badge)](CHANGELOG.md)
[![PWA Ready](https://img.shields.io/badge/PWA-Store%20%26%20Offline%20Ready-34d399?style=for-the-badge&logo=pwa&logoColor=white)](#architettura-offline--pwa)
[![7Timer Astro API](https://img.shields.io/badge/Engine-7Timer!%20Astro%20%2B%20GFS-818cf8?style=for-the-badge)](#integrazione-7timer--motore-dati)
[![Leaflet Maps](https://img.shields.io/badge/Map-Leaflet.js%20%2B%20OSM-fbbf24?style=for-the-badge&logo=leaflet&logoColor=white)](#funzionalit%C3%A0-principali)
[![License: MIT](https://img.shields.io/badge/License-MIT-c084fc?style=for-the-badge)](#licenza)

</div>

---

## ✨ Panoramica

**AstroSee** è una Web App progettata per astrofili, astrofotografi e osservatori visuali che necessitano di valutare rapidamente la qualità della colonna d'aria prima e durante una sessione osservativa.

L'interfaccia adotta un design **Deep Space Glassmorphism** nativamente scuro per non affaticare la vista e integra una **Modalità Visione Notturna Rossa** (`Red Night-Vision Mode`) che abbatte le lunghezze d'onda blu/verdi, preservando l'adattamento scotopico della pupilla sotto cieli bui.

---

## 🚀 Funzionalità Principali

### 📍 1. Triplo Sistema di Input della Posizione
* **Geolocalizzazione GPS Nativa:** Acquisizione immediata delle coordinate tramite `navigator.geolocation` ad alta precisione.
* **Mappa Interattiva Dark-Mode (Leaflet.js):** Selezione libera del sito osservativo toccando la mappa o trascinando il pin luminoso, con *reverse-geocoding* automatico della località (ideale per passi alpini o zone remote).
* **Ricerca Geocoding (Nominatim / OpenStreetMap):** Barra di ricerca con menu a tendina autocomplete per città, montagne e osservatori, affiancata da *chip rapidi* preconfigurati (*Osservatorio di Asiago*, *Campo Imperatore - Gran Sasso*, *Monte Etna*, *Roque de los Muchachos - La Palma*).
* **Scala Bortle (1–9) & SQM Stimato:** Calcolo automatico della classe Bortle del sito selezionato (con altitudine in metri e stima in `mag/arcsec²`) tramite analisi congiunta di elevazione e urbanizzazione circostante.

### ⏱️ 2. Finestra Temporale Flessibile
* **Filtri Rapidi:** *Stasera / Notte (18:00–06:00)*, *Prossime 24h*, *48 Ore*, *72 Ore (3 giorni)*.
* **Slider Orizzonte Continuo:** Regolazione granulare da `+6h` a `+72h` a step di 3 ore.
* **Filtro "Solo Fasce Notturne":** Esclude automaticamente le ore diurne per concentrare l'analisi e i grafici sulle sole ore crepuscolari e notturne.

### 🌙 3. Fasi Lunari ed Effemeridi (100% Offline)
* **Calcolo Client-Side Puro (`js/moon.js`):** Percentuale di illuminazione (0%–100%), età del ciclo sinodico (~29.53 giorni), nome della fase con grafica SVG dinamica, conto alla rovescia alla prossima Luna Nuova e orari locali di sorgere e tramonto della Luna.
* **Flag Dinamico "Sensibile alla Luna":** Toggle persistente in `localStorage` per penalizzare il punteggio orario in base alla luce lunare quando la Luna è sopra l'orizzonte (ideale per Deep-Sky), oppure ignorarla completamente (ideale per Luna e Pianeti).

### 🤖 4. AI Observing Advisor
Un motore di sintesi intelligente analizza i blocchi previsionali nell'intervallo selezionato ed elabora:
* **La Finestra Osservativa Migliore:** Individua i blocchi contigui con il miglior compromesso tra assenza di nubi, seeing laminare, buio lunare e trasparenza.
* **Target Astronomici Consigliati:** Suggerisce automaticamente cosa osservare/fotografare in base a Seeing, Trasparenza, Bortle e presenza della Luna.
* **Avvisi e Criticità:** Segnala tramonto/sorgere della Luna durante la notte, raffiche di vento al suolo, velature, instabilità convettiva e rischio condensa (>80% UR).

### 📊 5. Telemetria, Semafori e Grafico Interattivo
* **Indice di Qualità Osservativa (0–100):** Algoritmo composito che pesa copertura nuvolosa, seeing, trasparenza, vento e stabilità termodinamica, restituendo un badge semaforico immediato (**Verde = Ottimo**, **Giallo = Discreto**, **Rosso = Critico**).
* **Curva di Qualità Interattiva:** Grafico a barre colorate cliccabili per scorrere istantaneamente alla card di dettaglio dello slot orario desiderato.

---

## 📡 Integrazione 7Timer! & Motore Dati

L'applicazione decodifica tutti i parametri scientifici del prodotto **`astro`** di **7Timer!**:

| Parametro | Scala 7Timer! | Decodifica & Soglie Semaforiche in AstroSee |
| :--- | :---: | :--- |
| **`seeing`** | `1` – `8` | Turbolenza in secondi d'arco: **1–3 Ottimo/Buono** (`<0.5"` – `1.0"`), **4–5 Discreto** (`1.0"` – `1.5"`), **6–8 Scarso/Pessimo** (`>1.5"`). |
| **`transparency`** | `1` – `8` | Estinzione atmosferica zenitale (mag/airmass): **1–3 Cristallina/Buona** (`<0.5`), **4–5 Discreta/Foschia** (`0.5–0.7`), **6–8 Velata/Opaca** (`>0.7`). |
| **`cloudcover`** | `1` – `9` | Copertura nuvolosa: **1–2 Sereno** (`0–19%`), **3–5 Poco/Parz. Nuvoloso** (`19–56%`), **6–9 Molto Nuvoloso/Coperto** (`56–100%`). |
| **`lifted_index`** | `-10` a `+15` | Stabilità termodinamica: **`>= +2` Stabile** (aria stratificata), **`-1` Neutro**, **`<= -4` Instabile** (moti convettivi/turbolenza). |
| **`wind10m`** | `1` – `8` + Dir | Velocità del vento a 10m: **1–2 Calma/Brezza** (`<3.4 m/s`), **3 Moderato** (`3.4–8.0 m/s`), **4–8 Sostenuto/Forte** (`>8.0 m/s`). |

### Architettura di Fetch Resiliente (Anti-CORS & Offline)
Poiché i server pubblici di `7timer.info` non espongono sempre l'header `Access-Control-Allow-Origin: *` per le richieste dirette dal browser, **AstroSee** implementa una strategia a cascata a 4 livelli:
1. **Proxy Locale (`/api/7timer`)**: se avviata tramite `node server.js`, interroga direttamente 7Timer! lato server aggirando ogni blocco CORS.
2. **Chiamata Diretta 7Timer!**: tentativo diretto verso `https://www.7timer.info/bin/api.pl`.
3. **Telemetria Live GFS/IFS (CORS-friendly)**: se aperta come pagina statica (es. GitHub Pages) e il browser blocca 7Timer! per CORS, interroga in tempo reale le API meteorologiche GFS/IFS per le coordinate scelte e converte i parametri fisici nelle esatte classi `1–8` / `1–9` di 7Timer!.
4. **Cache Offline (`Service Worker` + `localStorage`)**: in assenza totale di rete (es. siti montani senza copertura cellulare), ripristina automaticamente l'ultima previsione scaricata.

---

## 🛠️ Stack Tecnologico & Struttura del Progetto

Nessun framework pesante o step di build richiesto: puro **HTML5**, **CSS3 Custom Properties** e **Vanilla JavaScript (ES6+)**.

```text
AstroSee/
├── index.html                   # Entry point principale (meta iOS Standalone & Base64 icon)
├── manifest.json                # Web App Manifest store-ready (PWABuilder / Android TWA)
├── sw.js                        # Service Worker Network-First + fallback cache offline
├── server.js                    # Server HTTP Node.js opzionale con proxy CORS nativo per 7Timer!
├── icon-192.png                 # Icona PNG opaca 192x192 (any + maskable)
├── icon-512.png                 # Icona PNG opaca 512x512 (any + maskable)
├── .well-known/
│   └── assetlinks.json          # Digital Asset Links per Android TWA (Google Play Store)
├── css/
│   └── style.css                # Design System Deep Space Glassmorphism + Red Night-Vision Mode
├── js/
│   ├── app.js                   # Logica principale, mappa Leaflet, AI Advisor e controllo UI
│   ├── api.js                   # Chiamate fetch / gestione dati esterni (7Timer!, Open-Meteo, Nominatim)
│   ├── moon.js                  # Motore effemeridi lunari offline (fasi, sorgere/tramonto, penalità buio)
│   └── storage.js               # Gestione LocalStorage (cache offline, posizione, tema, flag luna)
├── assets/
│   ├── icons/
│   │   ├── apple-touch-icon.png # Icona iOS 180x180 opaca
│   │   └── icon.svg             # Icona vettoriale PWA
│   └── img/                     # Screenshot store (narrow/wide), immagini e video spot UAI
├── tests/
│   ├── README.md                # Istruzioni test CLI
│   ├── run_all.sh               # Runner automatico test PWA e sintassi
│   └── verify_pwa.mjs           # Suite di test Node.js (integrità PWA & effemeridi)
├── docs/
│   ├── architecture.md          # Documentazione tecnica dell'architettura
│   └── promo_uai.html           # Generatore video promozionale UAI
├── start.bat                    # Avvio rapido Windows (con apertura browser opzionale)
├── start.sh                     # Avvio rapido Linux/macOS (con apertura browser opzionale)
├── README.md
├── CHANGELOG.md
└── .gitignore
```

---

## ⚡ Installazione e Avvio Rapido

### Opzione 1: Avvio Rapido con Launcher Cross-Platform + Proxy 7Timer! (Consigliato in locale)
Se hai [Node.js](https://nodejs.org/) installato (zero dipendenze `npm` richieste):

```bash
git clone https://github.com/debartoloa/AstroSee.git
cd AstroSee
```

* **Windows:** esegui `start.bat` (oppure `node server.js`)
* **Linux / macOS:** esegui `./start.sh` (oppure `node server.js`)

Gli script avviano il server locale su **`http://localhost:8080`** e chiedono se aprire automaticamente il browser predefinito.

### Opzione 2: Server Statico, GitHub Pages o Cloudflare Workers
Puoi servire la cartella con qualsiasi web server statico (`python -m http.server 8080`, `npx serve .`), oppure pubblicarla su **GitHub Pages** / **Cloudflare Workers** (come su [astrosee.debartoloa.workers.dev](https://astrosee.debartoloa.workers.dev)).

---

## 🧪 Test CLI Automatici

La cartella `tests/` verifica integrità PWA, dimensioni di icone e screenshot, validità di `manifest.json` / `.well-known/assetlinks.json`, meta tag iOS Standalone, sintassi JS e calcoli astronomici lunari offline:

```bash
# Linux / macOS / Git Bash
./tests/run_all.sh

# Oppure direttamente con Node.js (Windows PowerShell / CMD)
node tests/verify_pwa.mjs
```

---

## 📲 Installazione PWA & Pubblicazione Store (iOS / Android TWA)
1. **Pulsante In-App "Installa App" (Chrome / Edge / Android / iOS):** nell'header dell'app è presente il pulsante **"Installa App"** con gestione nativa di `beforeinstallprompt` / `appinstalled`, nascondimento automatico in modalità `standalone` e guida contestuale per Safari iOS (*Condividi → Aggiungi alla schermata Home*) e altri browser.
2. **Smartphone (iOS Safari / Android Chrome):** apri [https://astrosee.debartoloa.workers.dev](https://astrosee.debartoloa.workers.dev) e installa l'app sulla schermata Home. Su iOS la PWA è ottimizzata per la modalità `standalone` (status bar nera, `mobile-web-app-capable`, supporto Notch/Dynamic Island con `viewport-fit=cover`, icona `180×180` inline Base64 e prevenzione auto-zoom sugli input).
3. **Android App Bundle (PWABuilder / Google Play Store):** il manifest, le icone `192×192` / `512×512` opache (`any` e `maskable`), gli screenshot `narrow`/`wide` e `.well-known/assetlinks.json` sono predisposti per la validazione su PWABuilder senza avvisi.

---

## 📄 Licenza

Distribuito sotto licenza **MIT**. Sentiti libero di usare, modificare e condividere questo progetto. *Cieli sereni!* ✨
