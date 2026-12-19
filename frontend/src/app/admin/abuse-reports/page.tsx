'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { abuseReportService, AbuseReportItem } from '@/services/abuseReportService';
import { DataTable } from '@/components/tables/DataTable';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';

export default function AbuseReportsPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<AbuseReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await abuseReportService.getAllReports();
      setReports(data);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Unable to load abuse reports.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleRemoveIssue = async (report: AbuseReportItem) => {
    setProcessingId(report.id);
    try {
      await abuseReportService.removeIssue(report.id);
      showToast(`Complaint ${report.issueTrackingNumber || ''} rejected and report marked ActionTaken.`, 'warning');
      await loadReports();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to remove reported issue.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDismiss = async (report: AbuseReportItem) => {
    setProcessingId(report.id);
    try {
      await abuseReportService.dismissReport(report.id);
      showToast('Abuse report dismissed.', 'info');
      await loadReports();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to dismiss abuse report.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const columns = [
    {
      header: 'Tracking #',
      cell: (row: AbuseReportItem) => (
        <span className="font-mono text-xs font-bold text-[#D98A3C]">
          {row.issueTrackingNumber || row.id.slice(0, 8)}
        </span>
      ),
    },
    { header: 'Target Issue Title', accessorKey: 'issueTitle' as const },
    { header: 'Flagged By', accessorKey: 'reportedBy' as const },
    { header: 'Reason', accessorKey: 'reason' as const },
    {
      header: 'Status',
      cell: (row: AbuseReportItem) => (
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
      cell: (row: AbuseReportItem) => (
        <div className="flex items-center gap-2">
          {row.status === 'Pending' ? (
            <>
              <button
                onClick={() => handleRemoveIssue(row)}
                disabled={processingId === row.id}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50 transition-colors"
              >
                {processingId === row.id ? 'Processing...' : 'Remove Issue'}
              </button>
              <button
                onClick={() => handleDismiss(row)}
                disabled={processingId === row.id}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 disabled:opacity-50 transition-colors"
              >
                Dismiss
              </button>
            </>
          ) : (
            <span className="text-xs text-slate-500 italic">Processed</span>
          )}
        </div>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Abuse & Spam Reports..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Content Integrity</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Abuse & Spam Moderation</h1>
        <p className="text-sm text-slate-600">Review flagged complaints, false reports, and inappropriate image uploads.</p>
      </div>

      {error ? (
        <EmptyState title="Unable to Load Abuse Reports" description={error} />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No Abuse Reports"
          description="No citizen abuse or spam reports have been submitted."
        />
      ) : (
        <DataTable columns={columns} data={reports} keyExtractor={(r) => r.id} />
      )}
    </div>
  );
}
