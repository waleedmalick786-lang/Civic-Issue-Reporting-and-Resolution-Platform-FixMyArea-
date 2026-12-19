'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { issueService, IssueDto } from '@/services/issueService';
import { ISSUE_CATEGORIES } from '@/constants';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { IssueCard } from '@/components/issues/IssueCard';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/forms/FormControls';
import { IssueStatus } from '@/types';
import { Filter, MapPin, LocateFixed, AlertTriangle } from 'lucide-react';

const RADIUS_OPTIONS = [1, 5, 10, 20];

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

type LocationStatus = 'locating' | 'granted' | 'denied' | 'unavailable';

export default function NearbyIssuesPage() {
  const [issues, setIssues] = useState<IssueDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<IssueStatus | ''>('');
  const [radiusKm, setRadiusKm] = useState<number>(5);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('locating');

  const requestUserLocation = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setLocationStatus('unavailable');
      return;
    }

    setLocationStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationStatus('granted');
      },
      () => {
        setLocationStatus('denied');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  useEffect(() => {
    async function loadIssues() {
      try {
        setLoading(true);
        setError(null);
        const data = await issueService.getIssues();
        setIssues(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Unable to load community issues.');
      } finally {
        setLoading(false);
      }
    }
    loadIssues();
  }, []);

  const filtered = useMemo(() => {
    return issues.filter((issue) => {
      const hasValidCoords =
        typeof issue.latitude === 'number' &&
        typeof issue.longitude === 'number' &&
        Number.isFinite(issue.latitude) &&
        Number.isFinite(issue.longitude) &&
        !(issue.latitude === 0 && issue.longitude === 0);

      if (!hasValidCoords) return false;

      const matchesCat = !category || issue.category === category;
      const matchesStatus = !status || issue.status === status;
      if (!matchesCat || !matchesStatus) return false;

      if (userLocation) {
        const distKm = calculateDistanceKm(
          userLocation.lat,
          userLocation.lng,
          issue.latitude,
          issue.longitude
        );
        return distKm <= radiusKm;
      }

      return true;
    });
  }, [issues, category, status, userLocation, radiusKm]);

  const mapZoom = radiusKm <= 1 ? 15 : radiusKm <= 5 ? 13 : radiusKm <= 10 ? 12 : 11;

  if (loading) {
    return <LoadingSpinner label="Loading Nearby Issues Map..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Geo-Location Hub</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Nearby Community Issues Map</h1>
          <p className="text-sm text-slate-600">
            Discover active issues within {radiusKm} km of your location and support community upvotes.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={requestUserLocation}
          icon={<LocateFixed className="w-4 h-4 text-[#D98A3C]" />}
        >
          {locationStatus === 'locating' ? 'Locating...' : 'Refresh My Location'}
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      {(locationStatus === 'denied' || locationStatus === 'unavailable') && (
        <div className="p-4 rounded-2xl bg-[#202328] border border-[#D98A3C]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-200">
          <div className="flex items-start sm:items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D98A3C] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              {locationStatus === 'denied'
                ? 'Location permission was denied. Enable browser location access and retry to filter issues by distance.'
                : 'Browser geolocation is unavailable on this device. Showing all mapped issues.'}
            </span>
          </div>
          <Button type="button" variant="primary" size="sm" onClick={requestUserLocation}>
            Retry Location
          </Button>
        </div>
      )}

      {userLocation && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-[#D98A3C]" />
          <span>
            Centered at your location ({userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}) · Radius: {radiusKm} km
          </span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Filter className="w-4 h-4 text-teal-700" /> Filter Map Pins:
        </div>

        <select
          value={radiusKm}
          onChange={(e) => setRadiusKm(Number(e.target.value))}
          aria-label="Radius filter"
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
        >
          {RADIUS_OPTIONS.map((km) => (
            <option key={km} value={km}>
              Within {km} km
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category filter"
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="">All Categories</option>
          {ISSUE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as IssueStatus | '')}
          aria-label="Status filter"
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="UnderReview">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Assigned">Assigned</option>
          <option value="InProgress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Main Map */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <LeafletMap
          issues={filtered as any}
          userLocation={userLocation}
          radiusKm={userLocation ? radiusKm : undefined}
          issueDetailBasePath="/citizen/my-reports"
          height="500px"
          zoom={mapZoom}
        />
      </div>

      {/* List below map */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">
          {userLocation ? `Nearby Reported Issues within ${radiusKm} km (${filtered.length})` : `Reported Issues (${filtered.length})`}
        </h3>
        {filtered.length === 0 ? (
          <EmptyState
            title="No Issues Found Nearby"
            description={
              userLocation
                ? `No reported issues match your filters within ${radiusKm} km. Try expanding the radius or adjusting filters.`
                : 'Try adjusting the category or status filter.'
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((issue) => (
              <IssueCard key={issue.id} issue={issue as any} detailHref={`/citizen/my-reports/${issue.id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
