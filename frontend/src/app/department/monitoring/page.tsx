'use client';

import React, { useEffect, useState } from 'react';
import { departmentService } from '@/services/departmentService';
import { IssueDto } from '@/services/issueService';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';

export default function WorkMonitoringPage() {
  const [issues, setIssues] = useState<IssueDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true);
        setError(null);
        const data = await departmentService.getIncomingDepartmentIssues();
        setIssues(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Unable to load department work monitoring data.');
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, []);

  const activeTasks = issues.filter((i) => i.assignedWorkerName || i.status === 'Assigned' || i.status === 'InProgress');

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    {
      header: 'Assigned Worker',
      cell: (row: IssueDto) => <span className="font-medium text-slate-800">{row.assignedWorkerName || 'Unassigned'}</span>,
    },
    {
      header: 'Status',
      cell: (row: IssueDto) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: IssueDto) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Updated',
      cell: (row: IssueDto) => (
        <span className="text-xs text-slate-600 font-medium">
          {row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : '—'}
        </span>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Work Monitoring..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700">SLA Oversight</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Field Work Monitoring</h1>
        <p className="text-sm text-slate-600">Monitor active field worker assignments and department progress live.</p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      {activeTasks.length === 0 ? (
        <EmptyState
          title="No Active Field Assignments"
          description="Issues assigned to field workers will appear here for live progress monitoring."
        />
      ) : (
        <DataTable columns={columns} data={activeTasks} keyExtractor={(t) => t.id} />
      )}
    </div>
  );
}
