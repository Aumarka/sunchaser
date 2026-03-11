/**
 * Geocoding service using OpenStreetMap Nominatim.
 */

/**
 * Search for places by address string.
 * @param {string} query - Search text
 * @returns {Array} Array of { name, detail, lat, lng } results
 */
export async function searchAddress(query) {
  if (!query || query.length < 2) return [];

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=6&addressdetails=1`;

  const resp = await fetch(url, {
    headers: { 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(5000),
  });

  const results = await resp.json();

  return results.map((r) => ({
    name: r.display_name.split(',')[0],
    detail: r.display_name.split(',').slice(1, 4).join(',').trim(),
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
  }));
}
