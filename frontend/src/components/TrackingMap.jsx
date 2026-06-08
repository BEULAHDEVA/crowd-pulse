import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Icon fixes for modern leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const redIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png', iconSize: [25, 41], iconAnchor: [12, 41] });
const blueIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png', iconSize: [25, 41], iconAnchor: [12, 41] });

export default function TrackingMap({ state }) {
  const emergencies = Object.entries(state.emergencies || {});
  const responders = Object.entries(state.responders || {});

  return (
    <MapContainer center={[12.9716, 77.5946]} zoom={12} className="w-full h-full z-0 absolute inset-0">
      <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
      
      {emergencies.map(([id, e]) => e.lat && e.lng && (
        <Marker key={id} position={[e.lat, e.lng]} icon={redIcon}>
          <Popup><strong className="text-black">{id}</strong></Popup>
        </Marker>
      ))}

      {responders.map(([id, r]) => r.lat && r.lng && (
        <Marker key={id} position={[r.lat, r.lng]} icon={blueIcon}>
          <Popup><strong className="text-black">{id.toUpperCase()}</strong><br/>{r.status}</Popup>
        </Marker>
      ))}
      
      {/* Route Interpolation for Assigned Responders */}
      {responders.map(([id, r]) => {
         if(r.status === 'assigned' && r.current_task && state.emergencies[r.current_task]) {
            const t = state.emergencies[r.current_task];
            if(r.lat && r.lng && t.lat && t.lng) {
               return <Polyline key={`poly-${id}`} positions={[[r.lat, r.lng], [t.lat, t.lng]]} color="#8A2BE2" dashArray="5,10" weight={3} />
            }
         }
         return null;
      })}
    </MapContainer>
  );
}
