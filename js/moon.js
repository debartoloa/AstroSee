/**
 * ============================================================================
 * AstroSee — Client-Side Lunar Ephemeris & Phase Engine (js/moon.js)
 * Zero external APIs • 100% Offline • Based on Jean Meeus / SunCalc equations
 * ============================================================================
 */

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const DAY_MS = 86400000;
const J1970 = 2440588;
const J2000 = 2451545;
const OBLIQUITY = RAD * 23.4397;
const SYNODIC_MONTH = 29.530588853;

function toJulian(date) {
  return date.valueOf() / DAY_MS - 0.5 + J1970;
}

function toDays(date) {
  return toJulian(date) - J2000;
}

function rightAscension(l, b) {
  return Math.atan2(
    Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY),
    Math.cos(l)
  );
}

function declination(l, b) {
  return Math.asin(
    Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l)
  );
}

function azimuth(H, phi, dec) {
  return Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi));
}

function altitude(H, phi, dec) {
  return Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
}

function siderealTime(d, lw) {
  return RAD * (280.16 + 360.9856235 * d) - lw;
}

function astroRefraction(h) {
  const safeH = h < 0 ? 0 : h;
  return 0.0002967 / Math.tan(safeH + 0.00312536 / (safeH + 0.08901179));
}

function getSunCoords(d) {
  const M = RAD * (357.5291 + 0.98560028 * d);
  const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const P = RAD * 102.9372;
  const L = M + C + P + Math.PI;
  return {
    dec: declination(L, 0),
    ra: rightAscension(L, 0)
  };
}

function getMoonCoords(d) {
  const L = RAD * (218.316 + 13.176396 * d);
  const M = RAD * (134.963 + 13.064993 * d);
  const F = RAD * (93.272 + 13.229350 * d);

  const l = L + RAD * 6.289 * Math.sin(M);
  const b = RAD * 5.128 * Math.sin(F);
  const dt = 385001 - 20905 * Math.cos(M);

  return {
    ra: rightAscension(l, b),
    dec: declination(l, b),
    dist: dt
  };
}

/**
 * Computes topocentric-refracted Moon altitude and azimuth for given Date & coordinates.
 */
export function getMoonPosition(date, lat, lon) {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const c = getMoonCoords(d);
  const H = siderealTime(d, lw) - c.ra;

  let h = altitude(H, phi, c.dec);
  // Parallax & atmospheric refraction correction
  h = h + astroRefraction(h);

  const az = azimuth(H, phi, c.dec);
  const altDeg = h * DEG;
  const azDeg = ((az * DEG + 180) % 360 + 360) % 360;

  return {
    altitudeRad: h,
    altitudeDeg: Math.round(altDeg * 10) / 10,
    azimuthDeg: Math.round(azDeg),
    distanceKm: Math.round(c.dist),
    isAboveHorizon: altDeg > 0
  };
}

/**
 * Computes Moon illumination fraction (0..1), percentage (0..100),
 * normalized phase (0..1), lunar age (days), and Italian phase name.
 */
export function getMoonIllumination(date) {
  const d = toDays(date);
  const s = getSunCoords(d);
  const m = getMoonCoords(d);
  const sdist = 149598000; // Earth-Sun distance in km

  const phi = Math.acos(
    Math.max(
      -1,
      Math.min(
        1,
        Math.sin(s.dec) * Math.sin(m.dec) +
          Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra)
      )
    )
  );
  const inc = Math.atan2(sdist * Math.sin(phi), m.dist - sdist * Math.cos(phi));
  const angle = Math.atan2(
    Math.cos(s.dec) * Math.sin(s.ra - m.ra),
    Math.sin(s.dec) * Math.cos(m.dec) -
      Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra)
  );

  const fraction = (1 + Math.cos(inc)) / 2;
  const phase = 0.5 + (0.5 * inc * (angle < 0 ? -1 : 1)) / Math.PI;
  const normalizedPhase = ((phase % 1) + 1) % 1;
  const illuminationPct = Math.round(fraction * 100);
  const ageDays = Math.round(normalizedPhase * SYNODIC_MONTH * 10) / 10;

  return {
    fraction,
    illuminationPct,
    phase: normalizedPhase,
    ageDays,
    phaseName: getPhaseNameIt(normalizedPhase, illuminationPct),
    angle
  };
}

function getPhaseNameIt(phase, pct) {
  if (pct <= 2 || phase < 0.025 || phase > 0.975) return 'Luna Nuova';
  if (phase < 0.225) return 'Luna Crescente';
  if (phase < 0.275) return 'Primo Quarto';
  if (phase < 0.475) return 'Gibbosa Crescente';
  if (pct >= 98 || phase < 0.525) return 'Luna Piena';
  if (phase < 0.725) return 'Gibbosa Calante';
  if (phase < 0.775) return 'Ultimo Quarto';
  return 'Luna Calante';
}

/**
 * Finds the next New Moon date and countdown in days from `fromDate`.
 */
export function getNextNewMoon(fromDate) {
  const startMs = fromDate.getTime();
  const illumNow = getMoonIllumination(fromDate);

  // Estimate days ahead until phase reaches 1.0 (next cycle start)
  let approxDays = (1 - illumNow.phase) * SYNODIC_MONTH;
  if (approxDays < 0.5) {
    // Already at New Moon right now; look ~29.5 days ahead if already past exact minimum,
    // or check if minimum is within +/-12 hours
    const minCheck = findPhaseZeroAround(startMs);
    if (minCheck.getTime() > startMs + 3600 * 1000) {
      approxDays = (minCheck.getTime() - startMs) / DAY_MS;
    } else {
      approxDays = SYNODIC_MONTH;
    }
  }

  const targetDate = findPhaseZeroAround(startMs + approxDays * DAY_MS);
  const diffMs = Math.max(0, targetDate.getTime() - startMs);
  const daysRemaining = Math.round((diffMs / DAY_MS) * 10) / 10;

  return {
    date: targetDate,
    daysRemaining,
    daysWhole: Math.ceil(diffMs / DAY_MS)
  };
}

function findPhaseZeroAround(centerMs) {
  // Scan +-2 days at 1-hour steps to find minimum illumination fraction
  let bestMs = centerMs;
  let minFrac = 2;
  for (let h = -48; h <= 48; h += 1) {
    const tMs = centerMs + h * 3600 * 1000;
    const { fraction } = getMoonIllumination(new Date(tMs));
    if (fraction < minFrac) {
      minFrac = fraction;
      bestMs = tMs;
    }
  }
  // Refine to 10-minute precision
  let fineBestMs = bestMs;
  for (let m = -60; m <= 60; m += 10) {
    const tMs = bestMs + m * 60 * 1000;
    const { fraction } = getMoonIllumination(new Date(tMs));
    if (fraction < minFrac) {
      minFrac = fraction;
      fineBestMs = tMs;
    }
  }
  return new Date(fineBestMs);
}

/**
 * Computes local Moonrise and Moonset for the calendar day of `date` at `(lat, lon)`.
 * Properly handles circumpolar cases (`alwaysUp` / `alwaysDown`) or single-event days.
 */
export function getMoonTimes(date, lat, lon) {
  const hc = 0.133 * RAD; // Moon standard horizon correction (+0.133 deg)
  const base = new Date(date);
  base.setHours(0, 0, 0, 0);

  let h0 = getMoonPosition(base, lat, lon).altitudeRad - hc;
  let rise = null;
  let set = null;

  for (let i = 1; i <= 24; i += 2) {
    const t1 = new Date(base.getTime() + i * 3600 * 1000);
    const t2 = new Date(base.getTime() + (i + 1) * 3600 * 1000);
    const h1 = getMoonPosition(t1, lat, lon).altitudeRad - hc;
    const h2 = getMoonPosition(t2, lat, lon).altitudeRad - hc;

    const a = (h0 + h2) / 2 - h1;
    const b = (h2 - h0) / 2;
    const xe = a !== 0 ? -b / (2 * a) : 0;
    const ye = (a * xe + b) * xe + h1;
    const d = b * b - 4 * a * h1;
    let roots = 0;
    let x1 = 0;
    let x2 = 0;

    if (d >= 0) {
      const dx = Math.sqrt(d) / (Math.abs(a) * 2 || 1e-9);
      x1 = xe - dx;
      x2 = xe + dx;
      if (Math.abs(x1) <= 1) roots++;
      if (Math.abs(x2) <= 1) roots++;
      if (x1 < -1) x1 = x2;
    }

    if (roots === 1) {
      const hoursOffset = i + x1;
      if (h0 < 0) {
        if (rise === null) rise = hoursOffset;
      } else {
        if (set === null) set = hoursOffset;
      }
    } else if (roots === 2) {
      const r1 = i + (ye < 0 ? x2 : x1);
      const r2 = i + (ye < 0 ? x1 : x2);
      if (rise === null) rise = r1;
      if (set === null) set = r2;
    }

    if (rise !== null && set !== null) break;
    h0 = h2;
  }

  const result = {
    rise: rise !== null ? new Date(base.getTime() + rise * 3600 * 1000) : null,
    set: set !== null ? new Date(base.getTime() + set * 3600 * 1000) : null,
    alwaysUp: false,
    alwaysDown: false
  };

  if (rise === null && set === null) {
    if (h0 > 0) result.alwaysUp = true;
    else result.alwaysDown = true;
  }

  return result;
}

/**
 * Scans forward `hoursAhead` (default 30h) from `fromDate` to find the upcoming
 * moonrise and moonset events (critical when Moon sets after midnight).
 */
export function getUpcomingMoonEvents(fromDate, lat, lon, hoursAhead = 30) {
  const hc = 0.133 * RAD;
  const startMs = fromDate.getTime();
  let prevAlt = getMoonPosition(fromDate, lat, lon).altitudeRad - hc;
  let nextRise = null;
  let nextSet = null;

  const stepMinutes = 15;
  const totalSteps = Math.round((hoursAhead * 60) / stepMinutes);

  for (let s = 1; s <= totalSteps; s++) {
    const tMs = startMs + s * stepMinutes * 60 * 1000;
    const alt = getMoonPosition(new Date(tMs), lat, lon).altitudeRad - hc;

    if (prevAlt <= 0 && alt > 0 && !nextRise) {
      const frac = Math.abs(prevAlt) / (Math.abs(prevAlt) + Math.abs(alt) || 1);
      nextRise = new Date(tMs - (1 - frac) * stepMinutes * 60 * 1000);
    } else if (prevAlt >= 0 && alt < 0 && !nextSet) {
      const frac = Math.abs(prevAlt) / (Math.abs(prevAlt) + Math.abs(alt) || 1);
      nextSet = new Date(tMs - (1 - frac) * stepMinutes * 60 * 1000);
    }

    if (nextRise && nextSet) break;
    prevAlt = alt;
  }

  return { nextRise, nextSet };
}

/**
 * Computes the lunar penalty (0..38 pts) for a given slot Date when "Sensibile alla Luna" is ON.
 * Zero penalty if Moon is below the horizon!
 */
export function computeLunarPenalty(slotDate, lat, lon) {
  const pos = getMoonPosition(slotDate, lat, lon);
  const illum = getMoonIllumination(slotDate);

  if (!pos.isAboveHorizon || illum.illuminationPct < 5) {
    return {
      penalty: 0,
      isAboveHorizon: pos.isAboveHorizon,
      altitudeDeg: pos.altitudeDeg,
      illuminationPct: illum.illuminationPct,
      phaseName: illum.phaseName
    };
  }

  // Scale penalty proportionally to illumination (up to 38 pts at 100% high altitude)
  // Near horizon (<15 deg) attenuation reduces glare slightly compared to high elevation
  const altFactor = pos.altitudeDeg >= 20 ? 1.0 : 0.65 + (pos.altitudeDeg / 20) * 0.35;
  const penalty = Math.round((illum.illuminationPct / 100) * 38 * altFactor);

  return {
    penalty,
    isAboveHorizon: true,
    altitudeDeg: pos.altitudeDeg,
    illuminationPct: illum.illuminationPct,
    phaseName: illum.phaseName
  };
}

/**
 * Generates an accurate dynamic SVG depicting the current lunar phase (Northern Hemisphere view).
 */
export function renderMoonPhaseSvg(phase, illuminationPct) {
  const r = 42;
  const cx = 50;
  const cy = 50;
  const topY = cy - r;
  const botY = cy + r;
  const rx = Math.max(0.01, Math.abs(Math.cos(phase * 2 * Math.PI)) * r);

  let litPath = '';
  if (illuminationPct > 2 && phase > 0.015 && phase < 0.985) {
    if (phase < 0.5) {
      // Waxing: right limb lit
      const termSweep = phase < 0.25 ? 0 : 1;
      litPath = `M ${cx} ${topY} A ${r} ${r} 0 0 1 ${cx} ${botY} A ${rx.toFixed(2)} ${r} 0 0 ${termSweep} ${cx} ${topY} Z`;
    } else {
      // Waning: left limb lit
      const termSweep = phase < 0.75 ? 0 : 1;
      litPath = `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} A ${rx.toFixed(2)} ${r} 0 0 ${termSweep} ${cx} ${topY} Z`;
    }
  } else if (illuminationPct >= 98) {
    litPath = `M ${cx} ${topY} A ${r} ${r} 0 1 1 ${cx} ${botY} A ${r} ${r} 0 1 1 ${cx} ${topY} Z`;
  }

  return `
    <svg viewBox="0 0 100 100" class="moon-phase-svg" role="img" aria-label="Fase lunare">
      <defs>
        <radialGradient id="moonLitGrad" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#fef9c3" />
          <stop offset="60%" stop-color="#e2e8f0" />
          <stop offset="100%" stop-color="#94a3b8" />
        </radialGradient>
        <radialGradient id="moonDarkGrad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#111936" />
          <stop offset="100%" stop-color="#070b1a" />
        </radialGradient>
      </defs>
      <!-- Dark Moon Disc -->
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#moonDarkGrad)" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.5" />
      <!-- Subtle lunar maria shadow texture -->
      <circle cx="38" cy="40" r="9" fill="rgba(15, 23, 42, 0.25)" />
      <circle cx="62" cy="56" r="11" fill="rgba(15, 23, 42, 0.2)" />
      <circle cx="48" cy="68" r="6" fill="rgba(15, 23, 42, 0.22)" />
      ${litPath ? `<path d="${litPath}" fill="url(#moonLitGrad)" />` : ''}
    </svg>
  `;
}
