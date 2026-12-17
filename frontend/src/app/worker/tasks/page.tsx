'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { workerService } from '@/services/workerService';
import { useIssues } from '@/context/IssueContext';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { IssueStatus, Issue } from '@/types';
import { Camera, Eye } from 'lucide-react';

export default function WorkerTasksPage() {
  const { issues: contextIssues } = useIssues();
  const [tasks, setTasks] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<IssueStatus | ''>('');

  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true);
        const data = await workerService.getMyTasks();
        setTasks(data as any);
      } catch {
        setTasks(contextIssues as any);
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, [contextIssues]);

  const filtered = tasks.filter((t) => !statusFilter || t.status === statusFilter);

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Issue Title', accessorKey: 'title' as const },
    { header: 'Location', accessorKey: 'address' as const },
    {
      header: 'Status',
      cell: (row: Issue) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: Issue) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Actions',
      cell: (row: Issue) => (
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
            className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
          >
            Update
          </Link>
          <Link
            href={`/worker/upload-evidence?id=${row.id}`}
            className="px-2.5 py-1 rounded-lg bg-slate-800 text-white text-xs font-bold hover:bg-slate-700 flex items-center gap-1"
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
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Field Operations</span>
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

      {loading ? (
        <LoadingSpinner label="Loading Field Worker Tasks..." />
      ) : filtered.length === 0 ? (
        <EmptyState title="No Assigned Tasks" description="You have no tasks matching your current status filter." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={(t) => t.id} />
      )}
    </div>
  );
}
