'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Issue } from '@/types';
import { DEFAULT_MAP_CENTER } from '@/constants';
import Link from 'next/link';

// Custom Map Marker Icons using Leaflet divIcon to ensure no missing asset image errors
const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); cursor: pointer;"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const defaultIcon = createCustomIcon('#1E293B');
const selectedIcon = createCustomIcon('#DC2626');

interface LocationPickerEventsProps {
  onSelectLocation?: (lat: number, lng: number) => void;
}

const LocationPickerEvents: React.FC<LocationPickerEventsProps> = ({ onSelectLocation }) => {
  useMapEvents({
    click(e) {
      if (onSelectLocation) {
        onSelectLocation(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
};

interface LeafletMapInnerProps {
  issues?: Issue[];
  selectedLocation?: { lat: number; lng: number };
  onSelectLocation?: (lat: number, lng: number) => void;
  height?: string;
  zoom?: number;
}

export const LeafletMapInner: React.FC<LeafletMapInnerProps> = ({
  issues = [],
  selectedLocation,
  onSelectLocation,
  height = '450px',
  zoom = DEFAULT_MAP_CENTER.zoom,
}) => {
  const centerLat = selectedLocation?.lat || (issues.length > 0 ? issues[0].latitude : DEFAULT_MAP_CENTER.lat);
  const centerLng = selectedLocation?.lng || (issues.length > 0 ? issues[0].longitude : DEFAULT_MAP_CENTER.lng);

  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-xs relative z-0 min-h-[220px]">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {onSelectLocation && <LocationPickerEvents onSelectLocation={onSelectLocation} />}

        {/* Selected Picked Location Marker */}
        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={selectedIcon}>
            <Popup>
              <div className="p-1 text-xs font-semibold">
                Selected Location: <br />
                Lat: {selectedLocation.lat.toFixed(4)}, Lng: {selectedLocation.lng.toFixed(4)}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Issues Markers */}
        {issues.map((issue) => (
          <Marker key={issue.id} position={[issue.latitude, issue.longitude]} icon={defaultIcon}>
            <Popup>
              <div className="p-2 max-w-xs space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-600 tracking-wider">{issue.category}</span>
                <h4 className="font-bold text-slate-900 text-sm leading-snug">{issue.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{issue.address}</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">{issue.status}</span>
                  <Link
                    href={`/issues/${issue.id}`}
                    className="text-xs font-bold text-slate-900 hover:underline"
                  >
                    View Issue →
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
