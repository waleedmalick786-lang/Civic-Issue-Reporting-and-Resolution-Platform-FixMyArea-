'use client';

import React from 'react';
import { MOCK_ISSUES, MOCK_FIELD_WORKERS } from '@/mock-data';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { Activity, Clock, ShieldCheck, AlertCircle } from 'lucide-react';

export default function WorkMonitoringPage() {
  const activeTasks = MOCK_ISSUES.filter((i) => i.assignedWorkerName);

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Assigned Worker', accessorKey: 'assignedWorkerName' as const },
    {
      header: 'Status',
      cell: (row: typeof MOCK_ISSUES[0]) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: typeof MOCK_ISSUES[0]) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'SLA Status',
      cell: (row: typeof MOCK_ISSUES[0]) => (
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
          On Track (20h remaining)
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">SLA Oversight</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Field Work Monitoring</h1>
        <p className="text-sm text-slate-600">Monitor active field worker assignments and SLA compliance live.</p>
      </div>

      <DataTable columns={columns} data={activeTasks} keyExtractor={(t) => t.id} />
    </div>
  );
}
