'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { MOCK_ISSUES, MOCK_FIELD_WORKERS } from '@/mock-data';
import { StatCard } from '@/components/common/StatCard';
import { IssueCard } from '@/components/issues/IssueCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { Inbox, UserPlus, Activity, CheckCircle2, Building2, ArrowRight } from 'lucide-react';

export default function DepartmentDashboardPage() {
  const { currentUser } = useAuth();
  const deptIssues = MOCK_ISSUES; // Filtered to department's scope

  const incomingCount = deptIssues.filter((i) => i.status === 'Pending').length;
  const assignedCount = deptIssues.filter((i) => i.status === 'Assigned' || i.status === 'InProgress').length;
  const resolvedCount = deptIssues.filter((i) => i.status === 'Resolved').length;

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    {
      header: 'Status',
      cell: (row: typeof MOCK_ISSUES[0]) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: typeof MOCK_ISSUES[0]) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Action',
      cell: (row: typeof MOCK_ISSUES[0]) => (
        <Link
          href={`/department/review?id=${row.id}`}
          className="text-xs font-bold text-teal-600 hover:underline px-3 py-1 rounded-lg bg-teal-50 border border-teal-200 inline-block"
        >
          Review & Assign
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Department Officer Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5" /> Roads & Infrastructure Department
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Officer Portal — {currentUser?.name || 'Marcus Reed'}
          </h1>
          <p className="text-sm text-slate-300">
            Review incoming complaints, set priorities, and dispatch field workers.
          </p>
        </div>
        <Link
          href="/department/incoming-complaints"
          className="h-12 px-6 rounded-2xl bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold text-sm flex items-center gap-2 shadow-md transition-colors shrink-0"
        >
          <Inbox className="w-4 h-4" />
          Incoming Queue ({incomingCount})
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard title="Incoming Complaints" value={incomingCount} icon={Inbox} colorTheme="amber" />
        <StatCard title="Active In Field" value={assignedCount} icon={Activity} colorTheme="teal" />
        <StatCard title="Department Resolved" value={resolvedCount} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Incoming Complaints Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">Incoming Complaint Queue</h3>
          <Link href="/department/incoming-complaints" className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1">
            View All Incoming <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <DataTable columns={columns} data={deptIssues} keyExtractor={(i) => i.id} />
      </div>
    </div>
  );
}
