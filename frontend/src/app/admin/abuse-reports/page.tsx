'use client';

import React, { useState } from 'react';
import { MOCK_ABUSE_REPORTS } from '@/mock-data';
import { AbuseReport } from '@/types';
import { DataTable } from '@/components/tables/DataTable';
import { Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { ShieldAlert, CheckCircle, Trash2, AlertOctagon } from 'lucide-react';

export default function AbuseReportsPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<AbuseReport[]>(MOCK_ABUSE_REPORTS);

  const handleAction = (id: string, action: 'Dismissed' | 'ActionTaken') => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: action } : r)));
    showToast(`Abuse report status changed to ${action}.`, action === 'ActionTaken' ? 'warning' : 'info');
  };

  const columns = [
    { header: 'Report ID', accessorKey: 'id' as const },
    { header: 'Target Issue Title', accessorKey: 'issueTitle' as const },
    { header: 'Flagged By', accessorKey: 'reportedBy' as const },
    { header: 'Reason', accessorKey: 'reason' as const },
    {
      header: 'Status',
      cell: (row: AbuseReport) => (
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-md ${
            row.status === 'Pending'
              ? 'bg-amber-100 text-amber-800'
              : row.status === 'ActionTaken'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row: AbuseReport) => (
        <div className="flex items-center gap-2">
          {row.status === 'Pending' && (
            <>
              <button
                onClick={() => handleAction(row.id, 'ActionTaken')}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
              >
                Remove Issue
              </button>
              <button
                onClick={() => handleAction(row.id, 'Dismissed')}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100"
              >
                Dismiss
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Content Integrity</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Abuse & Spam Moderation</h1>
        <p className="text-sm text-slate-600">Review flagged complaints, false reports, and inappropriate image uploads.</p>
      </div>

      <DataTable columns={columns} data={reports} keyExtractor={(r) => r.id} />
    </div>
  );
}
