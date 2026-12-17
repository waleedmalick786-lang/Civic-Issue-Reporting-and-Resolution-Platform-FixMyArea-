'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { dashboardService, OfficerDashboardData } from '@/services/dashboardService';
import { useIssues } from '@/context/IssueContext';
import { StatCard } from '@/components/common/StatCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Inbox, Activity, CheckCircle2, Building2, ArrowRight, UserCheck } from 'lucide-react';

export default function DepartmentDashboardPage() {
  const { currentUser } = useAuth();
  const { issues } = useIssues();

  const [dashboardData, setDashboardData] = useState<OfficerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const data = await dashboardService.getOfficerDashboard();
        setDashboardData(data);
      } catch {
        // Fallback calculation from local context
        const deptIssues = issues;
        setDashboardData({
          totalDepartmentIssues: deptIssues.length,
          incomingIssues: deptIssues.filter((i) => i.status === 'Pending').length,
          pendingIssues: deptIssues.filter((i) => i.status === 'Pending' || i.status === 'UnderReview').length,
          inProgressIssues: deptIssues.filter((i) => i.status === 'InProgress' || i.status === 'Assigned').length,
          resolvedIssues: deptIssues.filter((i) => i.status === 'Resolved').length,
          assignedTasks: deptIssues.filter((i) => i.status === 'Assigned').length,
          activeWorkers: 18,
          recentDepartmentIssues: deptIssues.slice(0, 5) as any,
        });
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [issues]);

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    {
      header: 'Status',
      cell: (row: any) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: any) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Action',
      cell: (row: any) => (
        <Link
          href={`/department/review?id=${row.id}`}
          className="text-xs font-bold text-slate-900 hover:underline px-3 py-1 rounded-lg bg-slate-100 border border-slate-300 inline-block"
        >
          Review & Assign
        </Link>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Department Dashboard Metrics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Department Officer Welcome Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5" /> Department Operations Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Officer Portal — {currentUser?.name || 'Department Officer'}
          </h1>
          <p className="text-sm text-slate-300">
            Review incoming complaints, set priorities, and dispatch field workers.
          </p>
        </div>
        <Link
          href="/department/incoming-complaints"
          className="h-12 px-6 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm flex items-center gap-2 shadow-md transition-colors shrink-0"
        >
          <Inbox className="w-4 h-4 text-slate-900" />
          Incoming Queue ({dashboardData?.incomingIssues ?? 0})
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard title="Incoming Complaints" value={dashboardData?.incomingIssues ?? 0} icon={Inbox} colorTheme="amber" />
        <StatCard title="Active In Field" value={dashboardData?.inProgressIssues ?? 0} icon={Activity} colorTheme="teal" />
        <StatCard title="Department Resolved" value={dashboardData?.resolvedIssues ?? 0} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Incoming Complaints Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">Incoming Complaint Queue</h3>
          <Link href="/department/incoming-complaints" className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1">
            View All Incoming <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!dashboardData?.recentDepartmentIssues || dashboardData.recentDepartmentIssues.length === 0 ? (
          <EmptyState title="No Incoming Complaints" description="Your department currently has no pending complaints." />
        ) : (
          <DataTable columns={columns} data={dashboardData.recentDepartmentIssues} keyExtractor={(i) => i.id} />
        )}
      </div>
    </div>
  );
}
