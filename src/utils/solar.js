/**
 * Solar position calculations using the NOAA algorithm.
 * Computes sunrise, sunset, golden hour times (UTC) and sunset azimuth.
 */

const toRad = (d) => d * Math.PI / 180;
const toDeg = (r) => r * 180 / Math.PI;

/**
 * Calculate sun times for a given location and date.
 * @param {number} lat - Latitude (-90 to 90)
 * @param {number} lng - Longitude (-180 to 180)
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {Object} Sun timing data including UTC times and sunset azimuth
 */
export function calcSunTimesUTC(lat, lng, dateStr) {
  const d = new Date(dateStr);
  const start = new Date(d.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((d - start) / 86400000);

  const zenith = 90.833;
  const lngHour = lng / 15;
  const t = dayOfYear + ((18 - lngHour) / 24);
  const M = (0.9856 * t) - 3.289;

  let L = M + (1.916 * Math.sin(toRad(M))) + (0.020 * Math.sin(toRad(2 * M))) + 282.634;
  L = ((L % 360) + 360) % 360;

  let RA = toDeg(Math.atan(0.91764 * Math.tan(toRad(L))));
  RA = ((RA % 360) + 360) % 360;
  RA = (RA + (Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90)) / 15;

  const sinDec = 0.39782 * Math.sin(toRad(L));
  const cosDec = Math.cos(Math.asin(sinDec));
  const decRad = Math.asin(sinDec);

  const cosH = (
    Math.cos(toRad(zenith)) - sinDec * Math.sin(toRad(lat))
  ) / (cosDec * Math.cos(toRad(lat)));

  // Polar edge cases
  if (cosH > 1) {
    return { msg: 'No sunrise — polar night at this location and date' };
  }
  if (cosH < -1) {
    return { msg: 'No sunset — midnight sun at this location and date' };
  }

  // Sunset azimuth (compass bearing from north, clockwise)
  const cosAz = (
    Math.sin(decRad) - Math.sin(toRad(lat)) * Math.cos(toRad(zenith))
  ) / (Math.cos(toRad(lat)) * Math.sin(toRad(zenith)));
  const sunsetAzimuth = 360 - toDeg(Math.acos(Math.max(-1, Math.min(1, cosAz))));

  const H_set = toDeg(Math.acos(cosH)) / 15;
  const H_rise = (360 - toDeg(Math.acos(cosH))) / 15;

  const tRise = dayOfYear + ((6 - lngHour) / 24);
  const UT_set = ((H_set + RA - 0.06571 * t - 6.622 - lngHour) % 24 + 24) % 24;
  const UT_rise = ((H_rise + RA - 0.06571 * tRise - 6.622 - lngHour) % 24 + 24) % 24;
  const UT_golden = ((UT_set - 1) + 24) % 24;

  return {
    UT_rise,
    UT_set,
    UT_golden,
    sunsetAzimuth: Math.round(sunsetAzimuth * 10) / 10,
    msg: null,
  };
}

/**
 * Convert decimal UTC hours to local time string using IANA timezone.
 */
export function utcToLocal(utDecimal, dateStr, timezone) {
  try {
    const d = new Date(dateStr + 'T00:00:00Z');
    const ms = d.getTime() + utDecimal * 3600000;
    const dt = new Date(ms);
    return dt.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
      hour12: false,
    });
  } catch {
    return null;
  }
}

/**
 * Fallback: estimate local time from UTC using longitude.
 */
export function utcToLocalEstimate(utDecimal, lng) {
  const off = Math.round(lng / 15);
  const local = ((utDecimal + off) % 24 + 24) % 24;
  const h = Math.floor(local);
  const m = Math.round((local - h) * 60);
  return `~${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Format decimal UTC hours as HH:MM string.
 */
export function fmtUTC(ut) {
  const h = Math.floor(ut);
  const m = Math.round((ut - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Convert azimuth degrees to 16-point compass direction.
 */
export function azimuthToCompass(az) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  const idx = Math.round(((az % 360 + 360) % 360) / 22.5) % 16;
  return dirs[idx];
}
