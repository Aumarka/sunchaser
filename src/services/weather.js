/**
 * Weather data service.
 * Fetches live data from Open-Meteo API with simulated fallback.
 */

/**
 * Fetch live weather data from Open-Meteo.
 * Returns null if the API is unreachable or has no data.
 */
export async function fetchWeather(lat, lng, dateStr) {
  try {
    const params = [
      `latitude=${lat}`,
      `longitude=${lng}`,
      `daily=cloud_cover_mean,relative_humidity_2m_mean,visibility_mean,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,surface_pressure_mean`,
      `timezone=auto`,
      `start_date=${dateStr}`,
      `end_date=${dateStr}`,
    ].join('&');

    const url = `https://api.open-meteo.com/v1/forecast?${params}`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(6000) });

    if (!resp.ok) throw new Error('API error');

    const data = await resp.json();
    const d = data.daily;

    if (!d || !d.cloud_cover_mean || d.cloud_cover_mean[0] === null) {
      throw new Error('No data');
    }

    const cloud = d.cloud_cover_mean[0];
    const humidity = d.relative_humidity_2m_mean?.[0] ?? 50;
    const vis = d.visibility_mean ? Math.round(d.visibility_mean[0] / 1000) : 20;
    const tempMax = d.temperature_2m_max?.[0] ?? 20;
    const tempMin = d.temperature_2m_min?.[0] ?? 10;
    const wind = d.wind_speed_10m_max?.[0] ?? 10;
    const pressure = d.surface_pressure_mean ? Math.round(d.surface_pressure_mean[0]) : 1013;

    const aerosols = Math.max(0.02, Math.min(0.4, (50 - Math.min(vis, 50)) / 120));
    const dustLevel = Math.max(0, Math.min(1, (20 - Math.min(vis, 20)) / 30));

    const cloudType = cloud > 75 ? 'Overcast / Stratus'
      : cloud > 50 ? 'Broken Altocumulus'
      : cloud > 25 ? 'Scattered Cirrus'
      : cloud > 10 ? 'Thin Cirrus'
      : 'Clear sky';

    return {
      live: true,
      cloudCover: Math.round(cloud),
      cloudType,
      humidity: Math.round(humidity),
      visibility: vis,
      temperature: Math.round((tempMax + tempMin) / 2),
      tempMax: Math.round(tempMax),
      tempMin: Math.round(tempMin),
      windSpeed: Math.round(wind),
      pressure,
      aerosols: +aerosols.toFixed(3),
      dustLevel: +dustLevel.toFixed(2),
      timezone: data.timezone || null,
    };
  } catch {
    return null;
  }
}

/**
 * Generate simulated weather using climate-zone heuristics.
 * Deterministic based on location + date.
 */
export function simulateWeather(lat, lng, dateStr) {
  const d = new Date(dateStr);
  let s = Math.abs(Math.round(lat * 1000 + lng * 777 + d.getTime() / 86400000)) || 1;
  const rng = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  const absLat = Math.abs(lat);
  const isTropical = absLat < 23.5;
  const isDesert = absLat > 15 && absLat < 35 && ((lng > -20 && lng < 60) || (lng > 100 && lng < 150));
  const month = d.getMonth();
  const isWinter = lat > 0 ? (month >= 10 || month <= 2) : (month >= 4 && month <= 8);

  let humidity = 40 + rng() * 40;
  let cloud = rng() * 60;
  let aerosols = 0.05 + rng() * 0.15;
  let dustLevel = rng() * 0.3;
  let visibility = 15 + rng() * 25;

  if (isTropical) { humidity += 25; cloud += 15; aerosols += 0.05; }
  if (isDesert) { humidity -= 30; cloud -= 20; dustLevel += 0.4; aerosols += 0.1; visibility -= 8; }
  if (isWinter) { humidity += 5; cloud += 10; }

  humidity = Math.max(10, Math.min(98, humidity));
  cloud = Math.max(0, Math.min(100, cloud));

  const temp = isTropical ? 28 + rng() * 8 - 4
    : isDesert ? 22 + rng() * 20 - 5
    : 10 + rng() * 20 - absLat * 0.3;

  return {
    live: false,
    cloudCover: Math.round(cloud),
    cloudType: cloud > 60 ? 'Overcast / Stratus'
      : cloud > 35 ? 'Scattered Altocumulus'
      : cloud > 15 ? 'Thin Cirrus'
      : 'Clear sky',
    humidity: Math.round(humidity),
    visibility: Math.round(Math.max(3, Math.min(50, visibility))),
    temperature: Math.round(temp),
    windSpeed: Math.round(5 + rng() * 25),
    pressure: Math.round(1013 + (rng() - 0.5) * 30),
    aerosols: +Math.max(0.01, Math.min(0.5, aerosols)).toFixed(3),
    dustLevel: +Math.max(0, Math.min(1, dustLevel)).toFixed(2),
    timezone: null,
  };
}

/**
 * Get weather data — tries live API first, falls back to simulation.
 */
export async function getWeather(lat, lng, dateStr) {
  const live = await fetchWeather(lat, lng, dateStr);
  if (live) return live;
  return simulateWeather(lat, lng, dateStr);
}
