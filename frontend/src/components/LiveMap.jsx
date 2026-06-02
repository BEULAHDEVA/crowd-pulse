// =============================================================
// Live Map Component (Leaflet)
// =============================================================

import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';
import { EMERGENCY_TYPES } from '../data/mockData';
import './LiveMap.css';

// Fix Leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom marker icons
function createIcon(color, emoji) {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="marker-pin" style="background:${color}; box-shadow: 0 0 12px ${color}50;">
        <span>${emoji}</span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

const emergencyIcon = createIcon('#ff3b5c', '🆘');
const ambulanceIcon = createIcon('#3b82f6', '🚑');
const hospitalIcon = createIcon('#00d68f', '🏥');

function MapBounds({ emergencies, ambulances, hospitals }) {
  const map = useMap();

  useEffect(() => {
    const allPoints = [
      ...emergencies.map((e) => [e.lat, e.lng]),
      ...ambulances.filter((a) => a.status !== 'maintenance').map((a) => [a.lat, a.lng]),
      ...hospitals.map((h) => [h.lat, h.lng]),
    ];
    if (allPoints.length > 0) {
      const bounds = L.latLngBounds(allPoints);
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
    }
  }, []);

  return null;
}

export default function LiveMap({ emergencies = [], ambulances = [], hospitals = [] }) {
  const center = [28.6139, 77.2090];

  return (
    <MapContainer
      center={center}
      zoom={13}
      scrollWheelZoom
      style={{ height: '100%', width: '100%', borderRadius: 'var(--radius-md)' }}
      className="crowdpulse-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      <MapBounds
        emergencies={emergencies}
        ambulances={ambulances}
        hospitals={hospitals}
      />

      {/* Emergency markers */}
      {emergencies.map((em) => {
        const typeInfo = EMERGENCY_TYPES.find((t) => t.id === em.type);
        return (
          <Marker key={em.id} position={[em.lat, em.lng]} icon={emergencyIcon}>
            <Popup>
              <div className="map-popup">
                <div className="popup-header">
                  <span className="popup-icon">{typeInfo?.icon}</span>
                  <strong>{em.id}</strong>
                  <span className={`popup-severity ${em.severity}`}>{em.severity}</span>
                </div>
                <p className="popup-type">{typeInfo?.label}</p>
                <p className="popup-desc">{em.description?.slice(0, 100)}</p>
                <div className="popup-meta">
                  <span>Status: {em.status}</span>
                  {em.eta && <span>ETA: {em.eta}</span>}
                </div>
              </div>
            </Popup>
            {em.severity === 'critical' && (
              <Circle
                center={[em.lat, em.lng]}
                radius={300}
                pathOptions={{
                  color: '#ff3b5c',
                  fillColor: '#ff3b5c',
                  fillOpacity: 0.08,
                  weight: 1,
                }}
              />
            )}
          </Marker>
        );
      })}

      {/* Ambulance markers */}
      {ambulances
        .filter((a) => a.status !== 'maintenance')
        .map((amb) => (
          <Marker key={amb.id} position={[amb.lat, amb.lng]} icon={ambulanceIcon}>
            <Popup>
              <div className="map-popup">
                <div className="popup-header">
                  <span className="popup-icon">🚑</span>
                  <strong>{amb.vehicleNumber}</strong>
                  <span className={`popup-severity ${amb.status === 'available' ? 'available' : 'en-route'}`}>
                    {amb.status}
                  </span>
                </div>
                <p className="popup-type">{amb.driverName} • {amb.type}</p>
                <p className="popup-desc">Fuel: {amb.fuelLevel}%</p>
              </div>
            </Popup>
          </Marker>
        ))}

      {/* Hospital markers */}
      {hospitals.map((hosp) => (
        <Marker key={hosp.id} position={[hosp.lat, hosp.lng]} icon={hospitalIcon}>
          <Popup>
            <div className="map-popup">
              <div className="popup-header">
                <span className="popup-icon">🏥</span>
                <strong>{hosp.name}</strong>
              </div>
              <p className="popup-type">Beds: {hosp.availableBeds}/{hosp.totalBeds}</p>
              <p className="popup-desc">ICU: {hosp.icuAvailable}/{hosp.icuBeds} • Rating: {hosp.rating}⭐</p>
              <div className="popup-specialties">
                {hosp.specialties.map((s) => (
                  <span key={s} className="popup-tag">{s}</span>
                ))}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
