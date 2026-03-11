/**
 * Sunset colour prediction engine.
 * Determines expected sky colours, quality rating, and description
 * based on atmospheric conditions.
 */

/**
 * Predict sunset colours and quality from atmospheric data.
 * @param {Object} atmo - Atmospheric conditions
 * @returns {Object} { rating, colors, gradient, desc }
 */
export function predictSunset(atmo) {
  const { humidity, cloudCover, aerosols, dustLevel } = atmo;
  const scatter = Math.min(1, (aerosols + dustLevel * 0.5) / 0.3);
  const moist = humidity / 100;

  let rating, colors, gradient, desc;

  if (cloudCover >= 20 && cloudCover <= 55 && humidity < 70 && aerosols > 0.04) {
    // Ideal conditions — scattered clouds catching light
    rating = 8 + scatter * 2;
    colors = ['Deep Crimson', 'Burnt Orange', 'Gold', 'Magenta'];
    gradient = ['#1a0a2e', '#4a0e4e', '#c62368', '#ff6b35', '#ffa726', '#ffd54f'];
    desc = `Spectacular sunset expected. Scattered clouds at ${cloudCover}% coverage will catch vivid oranges and deep reds. Aerosol particles enhance Rayleigh scattering for an extended golden hour with dramatic colour gradients across the sky.`;

  } else if (cloudCover < 20 && humidity < 50 && aerosols < 0.1) {
    // Clear sky — gentle pastels
    rating = 6 + (1 - cloudCover / 100);
    colors = ['Pale Orange', 'Soft Yellow', 'Light Pink', 'Dusty Blue'];
    gradient = ['#1a1a3e', '#3d3472', '#8b6ea8', '#e8a87c', '#f4c587', '#fff3cd'];
    desc = `A clean, gentle sunset. Clear skies with only ${cloudCover}% cloud cover will produce soft pastels — a subtle orange-to-yellow gradient near the horizon fading to dusky blue overhead.`;

  } else if (cloudCover > 55 && cloudCover < 85) {
    // Heavy clouds — moody, mixed
    rating = 5 + scatter * 2;
    colors = ['Muted Rose', 'Dusty Orange', 'Grey-Purple', 'Slate'];
    gradient = ['#1a1a2e', '#2d2d44', '#6b4c6e', '#c97b84', '#d4956a', '#8e8e8e'];
    desc = `Mixed conditions with ${cloudCover}% cloud cover. Heavy clouds may block direct sunlight, but breaks could create dramatic light shafts and moody purple-grey tones with occasional orange bursts.`;

  } else if (cloudCover >= 85) {
    // Overcast — minimal colour
    rating = 2 + Math.random() * 0.5;
    colors = ['Grey', 'Dim Orange', 'Slate'];
    gradient = ['#1a1a22', '#2a2a35', '#3d3d4a', '#5a5a65', '#7a7a82', '#8a8a90'];
    desc = `Overcast at ${cloudCover}% — the sunset will likely be obscured. Expect mostly grey skies with perhaps a faint warm glow along the horizon if thin spots appear in the cloud layer.`;

  } else if (dustLevel > 0.5) {
    // Dusty — intense reds
    rating = 7 + dustLevel;
    colors = ['Blood Red', 'Amber', 'Deep Orange'];
    gradient = ['#0d0d1a', '#2a0a0a', '#6b1a1a', '#c0392b', '#e67e22', '#d4a017'];
    desc = `Dusty atmospheric conditions (dust index ${(dustLevel * 100).toFixed(0)}%) will produce an intensely red sunset. Heavy scattering of shorter wavelengths leaves deep reds and ambers dominating — expect a dramatic, almost apocalyptic display.`;

  } else {
    // Default — warm, diffused
    rating = 5 + moist * 2;
    colors = ['Warm Pink', 'Peach', 'Lavender', 'Coral'];
    gradient = ['#1a1a3e', '#3e2a5e', '#8e6a9e', '#e8a0b0', '#f0c0a0', '#f5deb3'];
    desc = `Moderate humidity at ${humidity}% will soften the sunset colours. Expect warm pinks and peach tones with lavender overhead, creating a dreamy, diffused atmosphere.`;
  }

  rating = Math.max(1, Math.min(10, Math.round(rating * 10) / 10));

  return { rating, colors, gradient, desc };
}
