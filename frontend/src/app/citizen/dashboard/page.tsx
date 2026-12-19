'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { dashboardService, CitizenDashboardData } from '@/services/dashboardService';
import { issueService } from '@/services/issueService';
import { StatCard } from '@/components/common/StatCard';
import { IssueCard } from '@/components/issues/IssueCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Issue } from '@/types';
import { FileText, Clock, CheckCircle2, AlertCircle, PlusCircle, MapPin, ArrowRight } from 'lucide-react';

export default function CitizenDashboardPage() {
  const { currentUser } = useAuth();

  const [dashboardData, setDashboardData] = useState<CitizenDashboardData | null>(null);
  const [mapIssues, setMapIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, publicIssues] = await Promise.all([
        dashboardService.getCitizenDashboard(),
        issueService.getIssues().catch(() => [] as Issue[]),
      ]);
      setDashboardData(data);
      const activeNearby = publicIssues.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected');
      setMapIssues(activeNearby.length > 0 ? activeNearby : ((data.recentIssues as any) || []));
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load citizen dashboard metrics.');
      setDashboardData(null);
      setMapIssues([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading Citizen Dashboard Metrics..." />;
  }

  if (error || !dashboardData) {
    return (
      <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
        <span>{error || 'Unable to load citizen dashboard metrics.'}</span>
        <button
          type="button"
          onClick={loadDashboard}
          className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-xs font-bold text-rose-800 hover:bg-rose-100"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser?.name || 'Citizen'}! 👋
          </h1>
          <p className="text-sm text-slate-300">
            Track your submitted reports or submit new neighborhood issues.
          </p>
        </div>
        <Link
          href="/citizen/report-issue"
          className="h-12 px-6 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm flex items-center gap-2 transition-all shadow-md shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-slate-900" />
          Report New Issue
        </Link>
      </div>

      {/* Dynamic Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total My Reports" value={dashboardData?.totalReports ?? 0} icon={FileText} colorTheme="navy" />
        <StatCard title="Pending Review" value={dashboardData?.pendingReports ?? 0} icon={Clock} colorTheme="amber" />
        <StatCard title="In Progress" value={dashboardData?.inProgressReports ?? 0} icon={AlertCircle} colorTheme="teal" />
        <StatCard title="Resolved Issues" value={dashboardData?.resolvedReports ?? 0} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Map & Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">My Recent Reports</h2>
            <Link href="/citizen/my-reports" className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1">
              View All Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!dashboardData?.recentIssues || dashboardData.recentIssues.length === 0 ? (
            <EmptyState
              title="No Reports Filed Yet"
              description="Spotted a problem in your neighborhood? Click below to submit your first report."
              actionButton={
                <Link
                  href="/citizen/report-issue"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" /> Report Issue
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {dashboardData.recentIssues.map((issue) => (
                <IssueCard key={issue.id} issue={issue as any} detailHref={`/citizen/my-reports/${issue.id}`} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Nearby Map</h2>
            <Link href="/citizen/nearby-issues" className="text-xs font-bold text-slate-900 hover:underline">
              Full Map →
            </Link>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <LeafletMap issues={mapIssues} height="280px" />
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1 font-semibold text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-slate-700" /> {mapIssues.length} Active Community Reports
              </span>
              <span>Updated live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
