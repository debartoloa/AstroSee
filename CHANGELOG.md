# Changelog

Tutte le modifiche rilevanti a **AstroSee** sono documentate in questo file secondo lo standard [Keep a Changelog](https://keepachangelog.com/it/1.0.0/) e il [Semantic Versioning](https://semver.org/lang/it/).

---

## [1.1.2] - 2026-12-24

### Added
- **Pulsante In-App "Installa App":** Nuovo pulsante nell'header (`#btn-install-app`) con gestione completa di `beforeinstallprompt`, `appinstalled`, nascondimento automatico in modalità `standalone` e istruzioni fallback contestuali per iOS Safari e altri browser.
- **Meta Tag Installabilità:** Aggiunto `<meta name="mobile-web-app-capable" content="yes" />` in `index.html`.

### Changed
- **Registrazione Service Worker:** Esplicitato `{ scope: './' }` in `navigator.serviceWorker.register('./sw.js', { scope: './' })` con logging diagnostico `console.warn('SW registration failed:', err)`.
- **Allineamento Versione (`v1.1.2`):** Aggiornata `APP_VERSION`, badge UI, query string `?v=1.1.2` su CSS/JS, `STATIC_CACHE_NAME` in `sw.js` (`astrosee-v1.1.2`), `tests/verify_pwa.mjs` e `tests/run_all.sh`.

## [1.1.1] - 2026-12-23

### Added
- **Badge Versione Visibile (`APP_VERSION`):** Esposta la versione `v1.1.1` nell'header dell'app, sincronizzata con `sw.js` (`astrosee-v1.1.1`) e query string cache-busting su CSS/JS.
- **Icona Apple Touch Inline Base64 (`180×180`):** Generata `assets/icons/apple-touch-icon.png` opaca e incorporata inline come `data:image/png;base64,...` in `index.html` per evitare blocchi TLS locali su iOS.
- **Suite Test CLI (`tests/`):** Aggiunti `tests/run_all.sh`, `tests/verify_pwa.mjs` e `tests/README.md` per la verifica automatica di integrità PWA, dimensioni icone/screenshot, sintassi e calcoli lunari.
- **Script di Avvio Cross-Platform:** Aggiunti `start.bat` (Windows) e `start.sh` (Linux/macOS) con prompt di apertura browser.

### Fixed
- **iOS Standalone & Safe Area:** Sostituito `black-translucent` con `content="black"`, aggiunto `viewport-fit=cover`, meta tag anti-cache HTML, `padding-top: env(safe-area-inset-top)` sull'header sticky, rimosso `100dvh` dal `body` e impostato `font-size: 16px` sull'input di ricerca per prevenire l'auto-zoom su iOS Safari.
- **Graceful Degradation `isSecureContext`:** Controllo preventivo `window.isSecureContext` prima della registrazione Service Worker e acquisizione GPS.

## [1.1.0] - 2026-12-23

### Added
- **Modulo Fasi Lunari ed Effemeridi 100% Offline (`js/moon.js`):** Calcolo astronomico client-side puro (senza API esterne) di percentuale di illuminazione, età del ciclo sinodico (~29.53 giorni), nome della fase, conto alla rovescia alla prossima Luna Nuova e orari locali di sorgere/tramonto (inclusa gestione casi estremi senza sorgere/tramonto).
- **Card Lunare Glassmorphism:** Nuova card con icona SVG dinamica della fase reale, sorgere/tramonto della Luna, stato del buio astronomico e badge semantico dinamico.
- **Flag Dinamico "Sensibile alla Luna":** Switch touch-friendly persistente in `localStorage` (`js/storage.js`) per penalizzare il punteggio orario in proporzione all'illuminazione quando la Luna è sopra l'orizzonte (o ignorarla in modalità Pianeti/Luna).
- **AI Observing Advisor Moon-Aware:** L'Advisor segnala automaticamente eventuali finestre di buio dopo il tramonto lunare (o prima del sorgere) e suggerisce di disattivare il flag lunare quando il seeing è ottimo con Luna luminosa in cielo.

### Changed
- **Service Worker (`sw.js`):** Aggiornato a `astrosee-static-v8` con pre-caching di `/js/moon.js` e `css/style.css?v=8`.

## [1.0.1] - 2026-11-14

### Changed
- **Modularizzazione ES6:** Separata la logica JavaScript in moduli nativi `js/app.js` (UI e Advisor), `js/api.js` (chiamate 7Timer!, Open-Meteo, Nominatim e Bortle) e `js/storage.js` (persistenza `localStorage`).
- **Struttura Standard Completa:** Aggiunte le cartelle `assets/img/` e `docs/` (`docs/architecture.md`) e aggiornato `sw.js` (`astrosee-static-v6`) per includere tutti i moduli nella cache PWA.

## [1.0.0] - 2026-11-14

### Added
- **PWA Mobile-First & Offline-Ready:** Struttura completa con `manifest.json`, icona vettoriale SVG (`assets/icons/icon.svg`) e Service Worker (`sw.js`) con strategia *Network-First* per l'App Shell e fallback su cache/LocalStorage per l'ultima previsione scaricata.
- **Design System Deep Space Glassmorphism:** Interfaccia dark-mode nativa con pannelli in vetro smerigliato (`backdrop-filter`), gradienti cosmici e **Modalità Visione Notturna Rossa** (`Red Night-Vision Mode`) per preservare l'adattamento scotopico della pupilla sul campo.
- **Triplo Sistema di Input Posizione:**
  - Acquisizione coordinate tramite **GPS nativo** (`navigator.geolocation`).
  - **Mappa interattiva Leaflet.js** in tema scuro con selezione tramite click/pin trascinabile e *reverse-geocoding* automatico.
  - **Ricerca Geocoding (Nominatim / OpenStreetMap)** con menu autocomplete e preset rapidi (*Asiago*, *Gran Sasso*, *Monte Etna*, *La Palma*).
- **Classificazione Scala Bortle (1–9) & SQM:** Calcolo automatico della qualità del buio del cielo e dell'altitudine (via Open-Meteo Elevation + Nominatim) con badge colorato e stima in `mag/arcsec²`.
- **Motore Previsionale 7Timer! (`product=astro`) & Fallback Live GFS:**
  - Decodifica completa di `seeing` (classi 1–8 in secondi d'arco), `transparency` (classi 1–8 in mag/airmass), `cloudcover` (1–9), `wind10m` e `lifted_index`.
  - Architettura resiliente a 4 livelli (Proxy locale Node `server.js` -> Chiamata diretta 7Timer! -> Telemetria Live GFS/IFS CORS-friendly -> Cache Offline).
- **Finestra Temporale Flessibile:** Filtri rapidi (*Stasera / Notte*, *24h*, *48h*, *72h*), slider orizzonte da `+6h` a `+72h` e toggle *Solo fasce notturne*.
- **AI Observing Advisor:** Analisi automatica della finestra osservativa migliore, indice composito 0–100 con semafori, target astronomici consigliati (in base a Seeing, Trasparenza e Bortle) e avvisi su vento, nubi, instabilità atmosferica e rischio condensa (>80% UR).
- **Grafico Interattivo & Card 3-Ore:** Curva di qualità osservativa con barre cliccabili per navigare rapidamente agli slot orari dettagliati.
- **Documentazione & Versioning:** Aggiunti `README.md`, `CHANGELOG.md` e `.gitignore` conformi agli standard di repository.
