'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEFAULT_MAP_CENTER } from '@/constants';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { Input, Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { MapPin, CheckCircle, Navigation } from 'lucide-react';

export default function SelectLocationPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [lat, setLat] = useState(DEFAULT_MAP_CENTER.lat);
  const [lng, setLng] = useState(DEFAULT_MAP_CENTER.lng);
  const [address, setAddress] = useState('Sector 4, Central Ward, Main Avenue');

  const handleSelect = (selectedLat: number, selectedLng: number) => {
    setLat(selectedLat);
    setLng(selectedLng);
    setAddress(`Selected Location Pin: (${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)})`);
    showToast('Map pin moved to selected position.', 'info');
  };

  const handleConfirm = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(
        'fixmyarea_selected_location',
        JSON.stringify({ lat, lng, address: address.trim() })
      );
    }
    showToast('Location saved! Opening complaint form...', 'success');
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      address: address.trim(),
    });
    router.push(`/citizen/report-issue?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Location Picker</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Select Map Location</h1>
          <p className="text-sm text-slate-600">Click anywhere on the map to set exact coordinates.</p>
        </div>

        <Button onClick={handleConfirm} variant="secondary" icon={<CheckCircle className="w-4 h-4" />}>
          Confirm & Use Location
        </Button>
      </div>

      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            icon={<MapPin className="w-4 h-4 text-teal-600" />}
            className="flex-1"
          />
          <div className="flex items-center gap-2 bg-slate-100 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono shrink-0">
            <Navigation className="w-4 h-4 text-teal-600" />
            <span>
              {lat.toFixed(4)}, {lng.toFixed(4)}
            </span>
          </div>
        </div>

        <LeafletMap selectedLocation={{ lat, lng }} onSelectLocation={handleSelect} height="520px" zoom={14} />
      </div>
    </div>
  );
}
