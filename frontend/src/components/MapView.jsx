import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const EMERGENCY_ICON = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const AMBULANCE_ICON = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const HOSPITAL_ICON = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const coords = {
    "Bengaluru East": [12.98, 77.65],
    "Bengaluru North": [13.04, 77.59],
    "Bengaluru West": [12.94, 77.53],
    "Bengaluru South": [12.87, 77.58],
    "Bengaluru Central": [12.97, 77.59],
    "Marathahalli": [12.96, 77.70],
    "Whitefield": [12.97, 77.75],
    "Indiranagar": [12.98, 77.64],
    "Jayanagar": [12.93, 77.58],
    "HSR Layout": [12.91, 77.64]
};

const hospitals = [
    { name: "Fortis Hospital", loc: [12.89, 77.60] },
    { name: "Apollo Hospital", loc: [12.92, 77.59] },
    { name: "Manipal Hospital", loc: [12.96, 77.64] },
    { name: "Victoria Hospital", loc: [12.96, 77.57] }
];

const MapController = ({ focusId, responders, emergencies }) => {
    const map = useMap();
    useEffect(() => {
        if (focusId && (responders[focusId] || emergencies[focusId])) {
            const loc = responders[focusId] ? coords[responders[focusId].location] : coords[emergencies[focusId].location];
            if (loc) map.setView(loc, 14, { animate: true });
        }
    }, [focusId, responders, emergencies, map]);
    return null;
};

const MapView = ({ emergencies = {}, responders = {}, focusId = null }) => {
  return (
    <div className="h-full w-full">
      <MapContainer 
        center={[12.9716, 77.5946]} 
        zoom={12} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController focusId={focusId} responders={responders} emergencies={emergencies} />

        {/* Emergencies */}
        {Object.entries(emergencies).map(([id, req]) => (
          coords[req.location] && (
            <Marker key={id} position={coords[req.location]} icon={EMERGENCY_ICON}>
              <Popup>
                <div className="text-xs font-bold uppercase tracking-widest text-[#FF2E2E]">Emergency {id}</div>
                <div className="text-[10px] mt-1 font-medium">{req.description}</div>
              </Popup>
            </Marker>
          )
        ))}

        {/* Responders */}
        {Object.entries(responders).map(([id, res]) => (
          coords[res.location] && (
            <Marker key={id} position={coords[res.location]} icon={AMBULANCE_ICON}>
              <Popup>
                <div className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">Unit {id}</div>
                <div className="text-[10px] mt-1 font-medium">{res.type} - {res.status}</div>
              </Popup>
            </Marker>
          )
        ))}

        {/* Hospitals */}
        {hospitals.map(h => (
            <Marker key={h.name} position={h.loc} icon={HOSPITAL_ICON}>
                <Popup>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#00C3FF]">{h.name}</div>
                    <div className="text-[10px] mt-1 font-medium">Secondary Medical Node</div>
                </Popup>
            </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
