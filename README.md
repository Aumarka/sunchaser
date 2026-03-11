# Sun Chaser — Sunset Predictor

Predict sunset colours, timing, and quality for any location on Earth.

## Features

- **Interactive map** — click to place a pin, or search by address
- **Live weather** — fetches real-time data from Open-Meteo API
- **Solar calculations** — NOAA algorithm for accurate sunrise/sunset times
- **Sunset azimuth** — calculates the compass bearing where the sun sets
- **Canvas visualiser** — renders a photorealistic sunset scene based on atmospheric conditions
- **Colour prediction** — predicts sky palette and quality score (1-10)
- **Geolocation** — use your current position with one click

## Project Structure

```
sun-chaser/
├── index.html                  # Entry HTML
├── vite.config.js              # Vite configuration
├── package.json                # Dependencies
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Root component (state, layout)
    ├── App.module.css
    ├── components/
    │   ├── AddressSearch.jsx   # Nominatim geocoding search bar
    │   ├── AddressSearch.module.css
    │   ├── Map.jsx             # Leaflet map with react-leaflet
    │   ├── Map.module.css
    │   ├── Results.jsx         # Rating, palette, times, atmosphere
    │   ├── Results.module.css
    │   ├── SunsetCanvas.jsx    # Canvas-based sunset visualiser
    │   └── SunsetCanvas.module.css
    ├── services/
    │   ├── weather.js          # Open-Meteo API + simulated fallback
    │   ├── geocoding.js        # Nominatim address search
    │   └── prediction.js       # Sunset colour prediction engine
    ├── utils/
    │   ├── solar.js            # NOAA sun calculations, azimuth, formatting
    │   └── color.js            # Hex-to-RGBA, seeded RNG
    └── styles/
        └── global.css          # CSS variables, base styles, Leaflet overrides
```

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## APIs Used

- **[Open-Meteo](https://open-meteo.com/)** — free weather forecast API (no key required)
- **[Nominatim](https://nominatim.openstreetmap.org/)** — OpenStreetMap geocoding (no key required)
- **[OpenStreetMap](https://www.openstreetmap.org/)** — map tiles via Leaflet

## Tech Stack

- React 18 + Vite
- Leaflet + react-leaflet
- CSS Modules
- Canvas API (sunset visualiser)
