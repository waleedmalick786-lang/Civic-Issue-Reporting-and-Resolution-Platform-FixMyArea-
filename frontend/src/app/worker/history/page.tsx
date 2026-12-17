'use client';

import React, { useState, useEffect } from 'react';
import { workerService } from '@/services/workerService';
import { useIssues } from '@/context/IssueContext';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Star } from 'lucide-react';
import { Issue } from '@/types';

export default function WorkerHistoryPage() {
  const { issues: contextIssues } = useIssues();
  const [history, setHistory] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        setLoading(true);
        const data = await workerService.getWorkerHistory();
        setHistory(data as any);
      } catch {
        setHistory(contextIssues.filter((i) => i.status === 'Resolved') as any);
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [contextIssues]);

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    { header: 'Resolved Date', accessorKey: 'resolvedAt' as const },
    {
      header: 'Status',
      cell: (row: Issue) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Rating',
      cell: () => (
        <div className="flex items-center gap-1 text-amber-500">
          <Star className="w-3.5 h-3.5 fill-amber-400" />
          <span className="text-xs font-bold text-slate-900">5.0</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Work Records</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Completion History</h1>
        <p className="text-sm text-slate-600">Archive of resolved tasks and verified proof of work.</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading Completion History..." />
      ) : history.length === 0 ? (
        <EmptyState title="No Completed Tasks Yet" description="You have not completed any field tasks yet." />
      ) : (
        <DataTable columns={columns} data={history} keyExtractor={(h) => h.id} />
      )}
    </div>
  );
}
