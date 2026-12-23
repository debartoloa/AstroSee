# AstroSee — Test CLI Automatici

Suite di verifica automatica da riga di comando per validare l'integrità PWA, la conformità iOS Standalone / PWABuilder, la sintassi dei moduli ES6 e i calcoli astronomici offline (`js/moon.js`).

## Esecuzione

```bash
./tests/run_all.sh
```

Su Windows (Git Bash / WSL) o con Node.js direttamente:

```bash
node tests/verify_pwa.mjs
```

Gli eventuali output temporanei vengono salvati in `tests/output/` (esclusa da Git).
