/**
 * AstroSee — Automated PWA Integrity & Lunar Ephemeris CLI Tests
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getMoonPosition,
  getMoonIllumination,
  getNextNewMoon,
  getMoonTimes,
  computeLunarPenalty,
  renderMoonPhaseSvg
} from '../js/moon.js';

const root = process.cwd();

function readUtf8(relPath) {
  const full = path.join(root, relPath);
  assert.ok(fs.existsSync(full), `File mancante: ${relPath}`);
  return fs.readFileSync(full, 'utf8');
}

function readPngDimensions(relPath) {
  const full = path.join(root, relPath);
  assert.ok(fs.existsSync(full), `PNG mancante: ${relPath}`);
  const buf = fs.readFileSync(full);
  assert.equal(buf.subarray(1, 4).toString('ascii'), 'PNG', `${relPath} non è un PNG valido`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// 1. HTML & iOS Standalone checks
const html = readUtf8('index.html');
assert.ok(html.includes('viewport-fit=cover'), 'Manca viewport-fit=cover in index.html');
assert.ok(
  html.includes('<meta name="mobile-web-app-capable" content="yes" />'),
  'Manca mobile-web-app-capable in index.html'
);
assert.ok(
  html.includes('<meta name="apple-mobile-web-app-status-bar-style" content="black" />'),
  'apple-mobile-web-app-status-bar-style deve essere "black"'
);
assert.ok(!html.includes('black-translucent'), 'Vietato black-translucent in index.html');
assert.ok(
  html.includes('href="data:image/png;base64,'),
  'Manca apple-touch-icon inline Base64 in index.html'
);
assert.ok(html.includes('http-equiv="Cache-Control"'), 'Mancano meta tag anti-cache in index.html');
assert.ok(html.includes('id="app-version-badge"'), 'Manca il badge versione visibile in UI');
assert.ok(html.includes('id="btn-install-app"'), 'Manca il pulsante in-app Installa App');
assert.ok(html.includes('css/style.css?v='), 'Manca ?v= su style.css');
assert.ok(html.includes('js/app.js?v='), 'Manca ?v= su app.js');

// 2. Manifest & PWABuilder checks
const manifest = JSON.parse(readUtf8('manifest.json'));
assert.equal(manifest.id, '/');
assert.equal(manifest.start_url, '/');
assert.equal(manifest.scope, '/');
assert.equal(manifest.display, 'standalone');
assert.ok(manifest.short_name.length <= 12, 'short_name deve essere <= 12 caratteri');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4);
for (const icon of manifest.icons) {
  assert.notEqual(icon.type, 'image/svg+xml', 'Vietato SVG dentro manifest.json');
  assert.ok(
    icon.purpose === 'any' || icon.purpose === 'maskable',
    `Purpose icona deve essere separato (any o maskable), trovato: ${icon.purpose}`
  );
}
assert.ok(
  Array.isArray(manifest.screenshots) &&
    manifest.screenshots.some((s) => s.form_factor === 'narrow') &&
    manifest.screenshots.some((s) => s.form_factor === 'wide'),
  'Servono screenshot sia narrow che wide in manifest.json'
);

// 3. Icons & Screenshots exact dimensions
assert.deepEqual(readPngDimensions('icon-192.png'), { width: 192, height: 192 });
assert.deepEqual(readPngDimensions('icon-512.png'), { width: 512, height: 512 });
assert.deepEqual(readPngDimensions('assets/icons/apple-touch-icon.png'), { width: 180, height: 180 });
assert.deepEqual(readPngDimensions('assets/img/screenshot-mobile.png'), { width: 1080, height: 1920 });
assert.deepEqual(readPngDimensions('assets/img/screenshot-desktop.png'), { width: 1280, height: 720 });

// 4. Digital Asset Links, Service Worker & Version Sync
JSON.parse(readUtf8('.well-known/assetlinks.json'));
const sw = readUtf8('sw.js');
const appJs = readUtf8('js/app.js');
const verMatch = appJs.match(/const APP_VERSION = '([^']+)'/);
assert.ok(verMatch, 'Costante APP_VERSION mancante in js/app.js');
const appVersion = verMatch[1];
assert.ok(sw.includes(`astrosee-${appVersion}`), `sw.js CACHE_NAME non allineato a ${appVersion}`);
assert.ok(html.includes(`style.css?v=${appVersion.replace(/^v/, '')}`), 'Versione style.css non allineata');
assert.ok(html.includes(`app.js?v=${appVersion.replace(/^v/, '')}`), 'Versione app.js non allineata');
assert.ok(sw.includes("request.method !== 'GET'"), 'sw.js deve filtrare le richieste non-GET');
assert.ok(sw.includes('/icon-192.png') && sw.includes('/icon-512.png'), 'sw.js deve fare precache delle PNG');
assert.ok(appJs.includes("register('./sw.js', { scope: './' })"), 'Registrazione SW deve usare scope "./"');
assert.ok(appJs.includes("console.warn('SW registration failed:'"), 'Registrazione SW deve loggare errori');
assert.ok(appJs.includes('beforeinstallprompt') && appJs.includes('appinstalled'), 'Gestione installabilità in-app mancante');

// 5. Offline Lunar Ephemeris calculations
const testDate = new Date('2026-12-23T20:30:00Z');
const illum = getMoonIllumination(testDate);
assert.ok(illum.illuminationPct >= 0 && illum.illuminationPct <= 100);
assert.ok(illum.ageDays >= 0 && illum.ageDays <= 29.6);
assert.ok(illum.phaseName.length > 0);

const pos = getMoonPosition(testDate, 45.8665, 11.5268);
assert.equal(typeof pos.altitudeDeg, 'number');
assert.equal(typeof pos.isAboveHorizon, 'boolean');

const times = getMoonTimes(testDate, 45.8665, 11.5268);
assert.ok(times.rise instanceof Date || times.set instanceof Date || times.alwaysUp || times.alwaysDown);

const polar = getMoonTimes(testDate, 78.22, 15.65);
assert.ok(polar.alwaysUp || polar.alwaysDown || polar.rise !== null || polar.set !== null);

const nextNew = getNextNewMoon(testDate);
assert.ok(nextNew.date > testDate && nextNew.daysWhole >= 1);

const pen = computeLunarPenalty(testDate, 45.8665, 11.5268);
assert.ok(pen.penalty >= 0 && pen.penalty <= 38);

const svg = renderMoonPhaseSvg(illum.phase, illum.illuminationPct);
assert.ok(svg.includes('<svg') && svg.includes('</svg>'));

console.log('OK: All PWA integrity, iOS layout, manifest, and lunar ephemeris tests passed.');
