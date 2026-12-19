'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { dashboardService, AdminDashboardData } from '@/services/dashboardService';
import { issueService } from '@/services/issueService';
import { StatCard } from '@/components/common/StatCard';
import { DashboardAreaChart, DashboardBarChart, DashboardPieChart } from '@/components/charts/DashboardCharts';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Issue } from '@/types';
import { Users, FileText, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AdminDashboardPage() {
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [recentIssues, setRecentIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashResult, issuesResult] = await Promise.allSettled([
        dashboardService.getAdminDashboard(),
        issueService.getIssues(),
      ]);

      if (dashResult.status === 'fulfilled') {
        setDashboardData(dashResult.value);
        setRecentIssues(issuesResult.status === 'fulfilled' ? issuesResult.value.slice(0, 10) : []);
      } else {
        throw dashResult.reason;
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load SuperAdmin dashboard metrics.');
      setDashboardData(null);
      setRecentIssues([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Status',
      cell: (row: Issue) => <StatusBadge status={row.status} size="sm" />,
    },
    { header: 'Citizen', accessorKey: 'citizenName' as const },
    {
      header: 'Date',
      cell: (row: Issue) => (
        <span className="text-xs text-slate-600">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—'}
        </span>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Executive System Dashboard..." />;
  }

  if (error || !dashboardData) {
    return (
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Executive Control</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Super Admin System Dashboard</h1>
        </div>
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error || 'Unable to load dashboard data.'}</span>
          <button
            type="button"
            onClick={loadDashboard}
            className="px-3 py-1.5 rounded-lg bg-rose-600 border border-rose-600 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Executive Control</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Super Admin System Dashboard</h1>
        <p className="text-sm text-slate-600">System-wide platform overview, metrics, and departmental governance.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Citizens" value={(dashboardData?.totalCitizens ?? 0).toLocaleString()} icon={Users} colorTheme="navy" />
        <StatCard title="Total Complaints" value={(dashboardData?.totalIssues ?? 0).toLocaleString()} icon={FileText} colorTheme="teal" />
        <StatCard title="Pending Review" value={dashboardData?.pendingIssues ?? 0} icon={Clock} colorTheme="amber" />
        <StatCard title="Resolved Issues" value={(dashboardData?.resolvedIssues ?? 0).toLocaleString()} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* System User Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-bold uppercase">Active Departments</span>
          <p className="text-2xl font-bold text-slate-900">{dashboardData?.totalDepartments ?? 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-bold uppercase">Department Officers</span>
          <p className="text-2xl font-bold text-slate-900">{dashboardData?.totalDepartmentOfficers ?? 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-bold uppercase">Field Workers</span>
          <p className="text-2xl font-bold text-slate-900">{dashboardData?.totalFieldWorkers ?? 0}</p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-lg">System Complaint Resolution Trends</h3>
            <span className="text-xs font-semibold text-slate-500">12-Month Performance</span>
          </div>
          <DashboardAreaChart data={dashboardData?.monthlyIssueTrends} />
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-lg">Status Distribution</h3>
          <DashboardPieChart data={dashboardData?.statusDistribution} />
        </div>
      </div>

      {/* Category Breakdown Chart */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">Category Complaint Breakdown</h3>
        <DashboardBarChart data={dashboardData?.categoryBreakdown} />
      </div>

      {/* Recent Complaints Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">Recent System Complaints</h3>
          <Link href="/admin/complaints" className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1">
            View All Complaints <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {recentIssues.length === 0 ? (
          <EmptyState title="No Complaints Yet" description="System complaints will appear here once citizens submit reports." />
        ) : (
          <DataTable columns={columns} data={recentIssues} keyExtractor={(r) => r.id} />
        )}
      </div>
    </div>
  );
}
