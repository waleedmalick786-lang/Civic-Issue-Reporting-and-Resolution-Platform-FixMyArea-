'use client';

import React, { useState, useEffect } from 'react';
import { workerService } from '@/services/workerService';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Star } from 'lucide-react';
import { Issue } from '@/types';

export default function WorkerHistoryPage() {
  const { showToast } = useToast();
  const [history, setHistory] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      try {
        setLoading(true);
        setError(null);
        const data = await workerService.getWorkerHistory();
        if (active) setHistory(data as any);
      } catch (err: any) {
        if (!active) return;
        const msg = err?.response?.data?.message || 'Unable to load completion history.';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      active = false;
    };
  }, [showToast]);

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Resolved Date',
      cell: (row: Issue) => (
        <span className="text-xs text-slate-600">
          {row.resolvedAt ? new Date(row.resolvedAt).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row: Issue) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Rating',
      cell: (row: Issue) =>
        row.feedbackRating != null ? (
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="text-xs font-bold text-slate-900">{row.feedbackRating.toFixed(1)}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-500">No Rating</span>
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
      ) : error ? (
        <EmptyState title="Unable to Load Completion History" description={error} />
      ) : history.length === 0 ? (
        <EmptyState title="No Completed Tasks Yet" description="You have not completed any field tasks yet." />
      ) : (
        <DataTable columns={columns} data={history} keyExtractor={(h) => h.id} />
      )}
    </div>
  );
}
