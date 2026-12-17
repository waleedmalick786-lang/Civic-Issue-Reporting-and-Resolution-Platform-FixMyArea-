'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useIssues } from '@/context/IssueContext';
import { StatCard } from '@/components/common/StatCard';
import { IssueCard } from '@/components/issues/IssueCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { FileText, Clock, CheckCircle2, AlertCircle, PlusCircle, MapPin, ArrowRight } from 'lucide-react';

export default function CitizenDashboardPage() {
  const { currentUser } = useAuth();
  const { issues } = useIssues();

  const citizenIssues = issues.filter(
    (i) => i.citizenEmail === currentUser?.email || i.citizenId === currentUser?.id || true
  );

  const pendingCount = citizenIssues.filter((i) => i.status === 'Pending').length;
  const inProgressCount = citizenIssues.filter(
    (i) => i.status === 'InProgress' || i.status === 'Assigned' || i.status === 'UnderReview'
  ).length;
  const resolvedCount = citizenIssues.filter((i) => i.status === 'Resolved').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-900 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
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
          className="h-12 px-6 rounded-2xl bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold text-sm flex items-center gap-2 transition-all shadow-md shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report New Issue
        </Link>
      </div>

      {/* Dynamic Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total My Reports" value={citizenIssues.length} icon={FileText} colorTheme="navy" />
        <StatCard title="Pending Review" value={pendingCount} icon={Clock} colorTheme="amber" />
        <StatCard title="In Progress" value={inProgressCount} icon={AlertCircle} colorTheme="teal" />
        <StatCard title="Resolved Issues" value={resolvedCount} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Map & Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">My Recent Reports</h2>
            <Link href="/citizen/my-reports" className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1">
              View All Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {citizenIssues.slice(0, 4).map((issue) => (
              <IssueCard key={issue.id} issue={issue} detailHref={`/citizen/my-reports/${issue.id}`} />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Nearby Map</h2>
            <Link href="/citizen/nearby-issues" className="text-xs font-bold text-teal-600 hover:underline">
              Full Map →
            </Link>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <LeafletMap issues={issues} height="280px" />
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1 font-semibold text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-teal-600" /> {issues.length} Active Nearby Reports
              </span>
              <span>Updated live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
