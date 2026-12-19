'use client';

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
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

const defaultIcon = createCustomIcon('#D98A3C');
const selectedIcon = createCustomIcon('#DC2626');
const userLocationIcon = createCustomIcon('#2563EB');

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

const MapRecenter: React.FC<{ lat: number; lng: number; zoom: number }> = ({ lat, lng, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], zoom, { animate: true });
  }, [map, lat, lng, zoom]);
  return null;
};

interface LeafletMapInnerProps {
  issues?: Issue[];
  selectedLocation?: { lat: number; lng: number };
  onSelectLocation?: (lat: number, lng: number) => void;
  userLocation?: { lat: number; lng: number } | null;
  radiusKm?: number;
  issueDetailBasePath?: string;
  height?: string;
  zoom?: number;
}

export const LeafletMapInner: React.FC<LeafletMapInnerProps> = ({
  issues = [],
  selectedLocation,
  onSelectLocation,
  userLocation,
  radiusKm,
  issueDetailBasePath = '/issues',
  height = '450px',
  zoom = DEFAULT_MAP_CENTER.zoom,
}) => {
  const centerLat =
    selectedLocation?.lat ??
    userLocation?.lat ??
    (issues.length > 0 ? issues[0].latitude : DEFAULT_MAP_CENTER.lat);
  const centerLng =
    selectedLocation?.lng ??
    userLocation?.lng ??
    (issues.length > 0 ? issues[0].longitude : DEFAULT_MAP_CENTER.lng);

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

        <MapRecenter lat={centerLat} lng={centerLng} zoom={zoom} />
        {onSelectLocation && <LocationPickerEvents onSelectLocation={onSelectLocation} />}

        {/* Citizen Current Location & Radius Circle */}
        {userLocation && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
              <Popup>
                <div className="p-1 text-xs font-semibold" style={{ color: '#0F172A' }}>
                  Your Current Location
                </div>
              </Popup>
            </Marker>
            {radiusKm && radiusKm > 0 && (
              <Circle
                center={[userLocation.lat, userLocation.lng]}
                radius={radiusKm * 1000}
                pathOptions={{ color: '#D98A3C', fillColor: '#D98A3C', fillOpacity: 0.08, weight: 2 }}
              />
            )}
          </>
        )}

        {/* Selected Picked Location Marker */}
        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={selectedIcon}>
            <Popup>
              <div className="p-1 text-xs font-semibold" style={{ color: '#0F172A' }}>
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
              <div className="p-2 max-w-xs space-y-2" style={{ color: '#0F172A' }}>
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#475569' }}>
                  {issue.category}
                </span>
                <h4 className="font-bold text-sm leading-snug" style={{ color: '#0F172A' }}>
                  {issue.title}
                </h4>
                <p className="text-xs line-clamp-2" style={{ color: '#475569' }}>
                  {issue.address}
                </p>
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
                  <span className="text-xs font-bold" style={{ color: '#334155' }}>
                    {issue.status}
                  </span>
                  <Link
                    href={`${issueDetailBasePath}/${issue.id}`}
                    className="text-xs font-bold hover:underline"
                    style={{ color: '#0F766E' }}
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
