'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_ISSUES } from '@/mock-data';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { IssueStatus } from '@/types';
import { Camera, CheckCircle2, Eye, MapPin } from 'lucide-react';

export default function WorkerTasksPage() {
  const [statusFilter, setStatusFilter] = useState<IssueStatus | ''>('');

  const tasks = MOCK_ISSUES.filter((t) => !statusFilter || t.status === statusFilter);

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Issue Title', accessorKey: 'title' as const },
    { header: 'Location', accessorKey: 'address' as const },
    {
      header: 'Status',
      cell: (row: typeof MOCK_ISSUES[0]) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: typeof MOCK_ISSUES[0]) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Actions',
      cell: (row: typeof MOCK_ISSUES[0]) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/worker/task-details?id=${row.id}`}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            title="View Task Details"
          >
            <Eye className="w-4 h-4" />
          </Link>
          <Link
            href={`/worker/update-progress?id=${row.id}`}
            className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700"
          >
            Update
          </Link>
          <Link
            href={`/worker/upload-evidence?id=${row.id}`}
            className="px-2.5 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" /> Proof
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Field Operations</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">My Assigned Tasks</h1>
          <p className="text-sm text-slate-600">Task list assigned to your field worker crew.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as IssueStatus | '')}
          className="h-11 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="">All Task Statuses</option>
          <option value="Assigned">Assigned</option>
          <option value="InProgress">In Progress</option>
          <option value="Resolved">Completed</option>
        </select>
      </div>

      <DataTable columns={columns} data={tasks} keyExtractor={(t) => t.id} />
    </div>
  );
}
