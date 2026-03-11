import { useState, useCallback } from 'react';
import AddressSearch from './components/AddressSearch';
import Map from './components/Map';
import Results from './components/Results';
import { calcSunTimesUTC } from './utils/solar';
import { getWeather } from './services/weather';
import { predictSunset } from './services/prediction';
import styles from './App.module.css';

const today = new Date().toISOString().split('T')[0];

export default function App() {
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [placeName, setPlaceName] = useState(null);
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [date, setDate] = useState(today);
  const [flyToZoom, setFlyToZoom] = useState(null);
  const [loading, setLoading] = useState(false);

  // Prediction results
  const [sun, setSun] = useState(null);
  const [atmo, setAtmo] = useState(null);
  const [prediction, setPrediction] = useState(null);

  const setPin = useCallback((newLat, newLng, name) => {
    setLat(newLat);
    setLng(newLng);
    setLatInput(String(newLat));
    setLngInput(String(newLng));
    if (name !== undefined) setPlaceName(name);
  }, []);

  const handleAddressSelect = useCallback((newLat, newLng, name) => {
    setPin(newLat, newLng, name);
    setFlyToZoom(12);
  }, [setPin]);

  const handleMapSelect = useCallback((newLat, newLng) => {
    setPin(newLat, newLng, null);
    setFlyToZoom(null);
  }, [setPin]);

  const handleCoordsBlur = useCallback(() => {
    const la = parseFloat(latInput);
    const ln = parseFloat(lngInput);
    if (!isNaN(la) && !isNaN(ln) && la >= -90 && la <= 90 && ln >= -180 && ln <= 180) {
      setLat(la);
      setLng(ln);
      setFlyToZoom(8);
    }
  }, [latInput, lngInput]);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const la = +pos.coords.latitude.toFixed(4);
      const ln = +pos.coords.longitude.toFixed(4);
      setPin(la, ln, 'My Location');
      setFlyToZoom(12);
    });
  }, [setPin]);

  const handlePredict = useCallback(async () => {
    if (lat == null || lng == null) return;

    setLoading(true);

    try {
      const weatherData = await getWeather(lat, lng, date);
      const sunData = calcSunTimesUTC(lat, lng, date);
      const pred = predictSunset(weatherData);

      setAtmo(weatherData);
      setSun(sunData);
      setPrediction(pred);
    } catch (err) {
      console.error('Prediction failed:', err);
    } finally {
      setLoading(false);
    }
  }, [lat, lng, date]);

  const hasPin = lat != null && lng != null;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.eyebrow}>Atmospheric Light Predictor</div>
        <h1 className={styles.title}>Sun Chaser</h1>
        <p className={styles.subtitle}>
          Search any place on Earth, pick a date, and discover when the sun
          sets — and what colours it will paint across the sky.
        </p>
      </header>

      {/* Address search */}
      <AddressSearch onSelect={handleAddressSelect} />

      {/* Map */}
      <Map
        lat={lat}
        lng={lng}
        flyToZoom={flyToZoom}
        onSelect={handleMapSelect}
      />

      {/* Controls */}
      <div className={styles.controls}>
        <div>
          <label className={styles.label}>Latitude</label>
          <input
            type="text"
            className={styles.input}
            value={latInput}
            onChange={(e) => setLatInput(e.target.value)}
            onBlur={handleCoordsBlur}
            onKeyDown={(e) => e.key === 'Enter' && handleCoordsBlur()}
            placeholder="-32.9283"
          />
        </div>
        <div>
          <label className={styles.label}>Longitude</label>
          <input
            type="text"
            className={styles.input}
            value={lngInput}
            onChange={(e) => setLngInput(e.target.value)}
            onBlur={handleCoordsBlur}
            onKeyDown={(e) => e.key === 'Enter' && handleCoordsBlur()}
            placeholder="151.7817"
          />
        </div>
        <div>
          <label className={styles.label}>&nbsp;</label>
          <button className={styles.locateBtn} onClick={handleLocate} title="Use my location">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
              <circle cx="12" cy="12" r="8" strokeDasharray="2 2" />
            </svg>
            My location
          </button>
        </div>
      </div>

      <div className={styles.controls2}>
        <div>
          <label className={styles.label}>Date</label>
          <input
            type="date"
            id="dateInput"
            className={styles.input}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className={styles.label}>&nbsp;</label>
          <button
            className={styles.predictBtn}
            onClick={handlePredict}
            disabled={!hasPin || loading}
          >
            {loading ? (
              <><span className={styles.spinner} />Fetching weather…</>
            ) : (
              'Predict Sunset'
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {prediction && (
        <Results
          sun={sun}
          atmo={atmo}
          prediction={prediction}
          placeName={placeName}
          lat={lat}
          lng={lng}
        />
      )}
    </div>
  );
}
