'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { Issue } from '@/types';

const LeafletMapInner = dynamic(() => import('./LeafletMapInner').then((mod) => mod.LeafletMapInner), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 rounded-2xl bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 font-medium text-sm">
      Loading Interactive Map...
    </div>
  ),
});

interface LeafletMapProps {
  issues?: Issue[];
  selectedLocation?: { lat: number; lng: number };
  onSelectLocation?: (lat: number, lng: number) => void;
  userLocation?: { lat: number; lng: number } | null;
  radiusKm?: number;
  issueDetailBasePath?: string;
  height?: string;
  zoom?: number;
}

export const LeafletMap: React.FC<LeafletMapProps> = (props) => {
  return <LeafletMapInner {...props} />;
};
