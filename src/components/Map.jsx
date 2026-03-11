import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './Map.module.css';

// Custom sunset pin icon
const pinIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:28px;height:28px;border-radius:50%;
    background:radial-gradient(circle at 40% 35%,#ffa726,#ff6b35);
    border:3px solid #fff;
    box-shadow:0 0 20px rgba(255,107,53,0.5),0 2px 8px rgba(0,0,0,0.4);
    position:relative;top:-14px;left:-14px;
  "><div style="
    width:10px;height:10px;border-radius:50%;background:#fff;
    position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
  "></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

/** Handles click-to-place-pin on the map */
function ClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick(+e.latlng.lat.toFixed(4), +e.latlng.lng.toFixed(4));
    },
  });
  return null;
}

/** Flies map to new coordinates when they change externally */
function FlyTo({ lat, lng, zoom }) {
  const map = useMap();
  const prevRef = useRef(null);

  useEffect(() => {
    if (lat == null || lng == null) return;
    const key = `${lat},${lng}`;
    if (key !== prevRef.current) {
      prevRef.current = key;
      map.flyTo([lat, lng], zoom || Math.max(map.getZoom(), 8), { duration: 0.8 });
    }
  }, [lat, lng, zoom, map]);

  return null;
}

export default function Map({ lat, lng, flyToZoom, onSelect }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.hint}>Click to place pin</div>
      {lat != null && lng != null && (
        <div className={styles.coords}>
          {lat.toFixed(4)}°, {lng.toFixed(4)}°
        </div>
      )}

      <MapContainer
        center={[-32.93, 151.78]}
        zoom={5}
        className={styles.map}
        zoomControl={true}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={18} />
        <ClickHandler onClick={(la, ln) => onSelect(la, ln, null)} />
        <FlyTo lat={lat} lng={lng} zoom={flyToZoom} />
        {lat != null && lng != null && (
          <Marker position={[lat, lng]} icon={pinIcon} />
        )}
      </MapContainer>
    </div>
  );
}
