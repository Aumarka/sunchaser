import { azimuthToCompass, fmtUTC, utcToLocal, utcToLocalEstimate } from '../utils/solar';
import SunsetCanvas from './SunsetCanvas';
import styles from './Results.module.css';

export default function Results({ sun, atmo, prediction, placeName, lat, lng }) {
  if (!sun || !atmo || !prediction) return null;

  const azimuth = sun.msg ? 270 : sun.sunsetAzimuth;
  const timezone = atmo.timezone;

  return (
    <div className={styles.results}>
      {/* Sunset visualisation */}
      <SunsetCanvas
        gradient={prediction.gradient}
        atmo={atmo}
        placeName={placeName}
        azimuth={azimuth}
      />

      {/* Quality score */}
      <div className={styles.card}>
        <div className={styles.sectionLabel}>Sunset Quality Score</div>
        <WeatherBadge live={atmo.live} timezone={timezone} />
        <StarRating value={prediction.rating} />
        <p className={styles.ratingDesc}>{prediction.desc}</p>
      </div>

      {/* Sky palette */}
      <div className={styles.card}>
        <div className={styles.sectionLabel}>Expected Sky Palette</div>
        <div className={styles.paletteRow}>
          {prediction.gradient.map((c, i) => (
            <div key={i} className={styles.swatch}>
              <div
                className={styles.swatchColor}
                style={{ background: c, boxShadow: `0 4px 20px ${c}44` }}
              />
              <div className={styles.swatchLabel}>{c}</div>
            </div>
          ))}
        </div>
        <div className={styles.colorTags}>
          {prediction.colors.map((c, i) => (
            <span key={i} className={styles.colorTag}>{c}</span>
          ))}
        </div>
      </div>

      {/* Times */}
      <TimeCards sun={sun} timezone={timezone} lng={lng} />

      {/* Atmosphere */}
      <div className={styles.card}>
        <div className={styles.sectionLabel}>Atmospheric Conditions</div>
        <AtmoGrid atmo={atmo} />
      </div>

      <div className={styles.disclaimer}>
        ⓘ Sun position uses the NOAA solar calculator algorithm. Weather data
        is fetched live from Open-Meteo when available. Local times use the
        IANA timezone for the selected location. Address search powered by
        OpenStreetMap Nominatim.
      </div>
    </div>
  );
}

function WeatherBadge({ live, timezone }) {
  if (live) {
    return (
      <div className={`${styles.badge} ${styles.badgeLive}`}>
        <span className={styles.badgeDot} />
        Live weather from Open-Meteo{timezone ? ` · ${timezone.replace(/_/g, ' ')}` : ''}
      </div>
    );
  }
  return (
    <div className={`${styles.badge} ${styles.badgeSim}`}>
      <span className={styles.badgeDot} />
      Simulated conditions (API unavailable)
    </div>
  );
}

function StarRating({ value }) {
  const full = Math.floor(value);
  const partial = value - full;

  return (
    <div className={styles.ratingRow}>
      {[...Array(10)].map((_, i) => {
        const fill = i < full ? 1 : i === full ? partial : 0;
        return (
          <svg key={i} viewBox="0 0 20 20" width="18" height="18" style={{ flexShrink: 0 }}>
            <polygon
              points="10,1 12.5,7 19,7.5 14,12 15.5,19 10,15.5 4.5,19 6,12 1,7.5 7.5,7"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,200,100,0.15)"
              strokeWidth="0.5"
            />
            <defs>
              <clipPath id={`star-${i}`}>
                <rect x="0" y="0" width={20 * fill} height="20" />
              </clipPath>
            </defs>
            <polygon
              points="10,1 12.5,7 19,7.5 14,12 15.5,19 10,15.5 4.5,19 6,12 1,7.5 7.5,7"
              fill="#ffa726"
              clipPath={`url(#star-${i})`}
            />
          </svg>
        );
      })}
      <span className={styles.ratingNumber}>{value.toFixed(1)}</span>
    </div>
  );
}

function TimeCards({ sun, timezone, lng }) {
  if (sun.msg) {
    return (
      <div className={styles.timeGrid}>
        <div className={`${styles.card} ${styles.timeMsg}`}>{sun.msg}</div>
      </div>
    );
  }

  // Resolve local times
  let sunriseLocal, goldenLocal, sunsetLocal, tzLabel;

  if (timezone) {
    const dateStr = document.getElementById('dateInput')?.value || new Date().toISOString().split('T')[0];
    sunriseLocal = utcToLocal(sun.UT_rise, dateStr, timezone) || utcToLocalEstimate(sun.UT_rise, lng);
    goldenLocal = utcToLocal(sun.UT_golden, dateStr, timezone) || utcToLocalEstimate(sun.UT_golden, lng);
    sunsetLocal = utcToLocal(sun.UT_set, dateStr, timezone) || utcToLocalEstimate(sun.UT_set, lng);
    tzLabel = timezone.replace(/_/g, ' ');
  } else {
    sunriseLocal = utcToLocalEstimate(sun.UT_rise, lng);
    goldenLocal = utcToLocalEstimate(sun.UT_golden, lng);
    sunsetLocal = utcToLocalEstimate(sun.UT_set, lng);
    const off = Math.round(lng / 15);
    tzLabel = `UTC${off >= 0 ? '+' : ''}${off} (est.)`;
  }

  const bearingStr = azimuthToCompass(sun.sunsetAzimuth);

  const times = [
    { label: 'Sunrise', local: sunriseLocal, utc: fmtUTC(sun.UT_rise) + ' UTC', icon: '☀' },
    { label: 'Golden Hour', local: goldenLocal, utc: fmtUTC(sun.UT_golden) + ' UTC', icon: '✦' },
    { label: 'Sunset', local: sunsetLocal, utc: fmtUTC(sun.UT_set) + ' UTC', icon: '◐' },
  ];

  return (
    <div className={styles.timeGrid}>
      {times.map((t) => (
        <div key={t.label} className={styles.timeCard}>
          <div className={styles.timeIcon}>{t.icon}</div>
          <div className={styles.timeLabel}>{t.label}</div>
          <div className={styles.timeValue}>{t.local}</div>
          <div className={styles.timeSub}>{t.utc}</div>
          <div className={styles.timeTz}>{tzLabel}</div>
        </div>
      ))}
      <div className={`${styles.timeCard} ${styles.bearingCard}`}>
        <div className={styles.timeIcon}>🧭</div>
        <div className={styles.timeLabel}>Sunset Bearing</div>
        <div className={styles.timeValue}>{bearingStr} · {sun.sunsetAzimuth}°</div>
        <div className={styles.timeSub}>
          {sun.sunsetAzimuth > 270 ? 'North of due west' : sun.sunsetAzimuth < 270 ? 'South of due west' : 'Due west'}
        </div>
      </div>
    </div>
  );
}

function AtmoGrid({ atmo }) {
  const items = [
    { label: 'Cloud Cover', value: `${atmo.cloudCover}%`, sub: atmo.cloudType },
    { label: 'Humidity', value: `${atmo.humidity}%`, sub: atmo.humidity > 70 ? 'High — may diffuse colours' : 'Favourable' },
    { label: 'Visibility', value: `${atmo.visibility} km`, sub: atmo.visibility > 20 ? 'Clear' : atmo.visibility > 10 ? 'Moderate' : 'Hazy' },
    { label: 'Aerosol Index', value: atmo.aerosols.toFixed(3), sub: atmo.aerosols > 0.15 ? 'Enhanced scattering' : 'Low particle count' },
    { label: 'Dust Level', value: `${(atmo.dustLevel * 100).toFixed(0)}%`, sub: atmo.dustLevel > 0.3 ? 'May intensify reds' : 'Normal' },
    { label: 'Temperature', value: `${atmo.temperature}°C`, sub: `${atmo.pressure} hPa · ${atmo.windSpeed} km/h wind` },
  ];

  return (
    <div className={styles.atmoGrid}>
      {items.map((a) => (
        <div key={a.label}>
          <div className={styles.atmoLabel}>{a.label}</div>
          <div className={styles.atmoValue}>{a.value}</div>
          <div className={styles.atmoSub}>{a.sub}</div>
        </div>
      ))}
    </div>
  );
}
