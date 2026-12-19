'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { departmentService } from '@/services/departmentService';
import { Issue } from '@/types';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/tables/DataTable';
import { Modal } from '@/components/common/Modal';
import { Textarea, Button } from '@/components/forms/FormControls';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { CheckCircle2, XCircle, UserPlus, Search } from 'lucide-react';

export default function IncomingComplaintsPage() {
  const { showToast } = useToast();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [rejectingIssue, setRejectingIssue] = useState<Issue | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const loadIncomingIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await departmentService.getIncomingDepartmentIssues();
      setIssues(data as any);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load incoming department complaints.');
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIncomingIssues();
  }, [loadIncomingIssues]);

  const handleAccept = async (issue: Issue) => {
    if (submittingId) return;
    setSubmittingId(issue.id);
    try {
      await departmentService.approveIssue(issue.id, {
        notes: 'Complaint approved for worker dispatch.',
      });
      showToast(`Complaint ${issue.trackingNumber} approved!`, 'success');
      await loadIncomingIssues();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to approve complaint.', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectingIssue || !rejectionReason.trim() || submittingId) return;

    setSubmittingId(rejectingIssue.id);
    try {
      await departmentService.rejectIssue(rejectingIssue.id, {
        rejectionReason: rejectionReason.trim(),
      });
      showToast(`Complaint ${rejectingIssue.trackingNumber} rejected.`, 'info');
      setRejectingIssue(null);
      setRejectionReason('');
      await loadIncomingIssues();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to reject complaint.', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const filtered = issues.filter((i) =>
    i.title.toLowerCase().includes(search.toLowerCase()) ||
    i.trackingNumber.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Status',
      cell: (row: Issue) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: Issue) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Review Actions',
      cell: (row: Issue) => (
        <div className="flex items-center gap-2">
          {(row.status === 'Pending' || row.status === 'UnderReview') && (
            <>
              <button
                onClick={() => handleAccept(row)}
                disabled={submittingId === row.id}
                className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 flex items-center gap-1 disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Accept
              </button>
              <button
                onClick={() => setRejectingIssue(row)}
                disabled={submittingId === row.id}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
            </>
          )}

          <Link
            href={`/department/assign-worker?issueId=${row.id}`}
            className="px-2.5 py-1 rounded-lg bg-slate-800 text-white text-xs font-bold hover:bg-slate-700 flex items-center gap-1"
          >
            <UserPlus className="w-3.5 h-3.5" /> Assign Worker
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Officer Operations</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Incoming Complaints Queue</h1>
        <p className="text-sm text-slate-600">Review newly reported complaints, accept or reject with reason, and dispatch workers.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by complaint title or tracking ID..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <Button type="button" variant="outline" onClick={loadIncomingIssues}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading Department Queue..." />
      ) : !error && filtered.length === 0 ? (
        <EmptyState title="Queue Empty" description="No incoming complaints currently match your search query." />
      ) : !error ? (
        <DataTable columns={columns} data={filtered} keyExtractor={(i) => i.id} />
      ) : null}

      {/* Reject Modal */}
      <Modal isOpen={!!rejectingIssue} onClose={() => setRejectingIssue(null)} title="Reject Complaint Report">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Please provide a clear reason for rejecting complaint <strong className="text-slate-900">{rejectingIssue?.trackingNumber}</strong>.
          </p>
          <Textarea
            label="Rejection Reason *"
            placeholder="e.g., Outside municipal boundary, duplicate report, or invalid location."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRejectingIssue(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRejectConfirm} disabled={!rejectionReason.trim()}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
