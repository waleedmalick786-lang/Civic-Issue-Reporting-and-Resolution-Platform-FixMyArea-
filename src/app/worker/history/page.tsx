'use client';

import React from 'react';
import { MOCK_ISSUES } from '@/mock-data';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CheckCircle2, ShieldCheck, Star } from 'lucide-react';

export default function WorkerHistoryPage() {
  const completedHistory = MOCK_ISSUES.filter((i) => i.status === 'Resolved');

  const columns = [
    { header: 'Task #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    { header: 'Resolved Date', accessorKey: 'resolvedAt' as const },
    {
      header: 'Status',
      cell: (row: typeof MOCK_ISSUES[0]) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Rating',
      cell: () => (
        <div className="flex items-center gap-1 text-amber-400">
          <Star className="w-3.5 h-3.5 fill-amber-400" />
          <span className="text-xs font-bold text-slate-900">5.0</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Work Records</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Completion History</h1>
        <p className="text-sm text-slate-600">Archive of resolved tasks and verified proof of work.</p>
      </div>

      <DataTable columns={columns} data={completedHistory} keyExtractor={(h) => h.id} />
    </div>
  );
}
