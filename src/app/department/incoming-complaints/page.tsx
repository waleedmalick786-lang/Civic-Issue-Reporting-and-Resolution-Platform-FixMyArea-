'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useIssues } from '@/context/IssueContext';
import { Issue } from '@/types';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/tables/DataTable';
import { Modal } from '@/components/common/Modal';
import { Textarea, Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { CheckCircle2, XCircle, UserPlus } from 'lucide-react';

export default function IncomingComplaintsPage() {
  const { showToast } = useToast();
  const { issues, updateIssueStatus } = useIssues();
  const [rejectingIssue, setRejectingIssue] = useState<Issue | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleAccept = (issue: Issue) => {
    updateIssueStatus(issue.id, 'UnderReview');
    showToast(`Complaint ${issue.trackingNumber} accepted for department processing.`, 'success');
  };

  const handleRejectConfirm = () => {
    if (rejectingIssue && rejectionReason.trim()) {
      updateIssueStatus(rejectingIssue.id, 'Rejected', rejectionReason.trim());
      showToast(`Complaint ${rejectingIssue.trackingNumber} rejected.`, 'warning');
      setRejectingIssue(null);
      setRejectionReason('');
    }
  };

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
          {row.status === 'Pending' && (
            <>
              <button
                onClick={() => handleAccept(row)}
                className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Accept
              </button>
              <button
                onClick={() => setRejectingIssue(row)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
            </>
          )}

          <Link
            href={`/department/assign-worker?issueId=${row.id}`}
            className="px-2.5 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 flex items-center gap-1"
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
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Officer Operations</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Incoming Complaints Queue</h1>
        <p className="text-sm text-slate-600">Review newly reported complaints, accept or reject with reason, and dispatch workers.</p>
      </div>

      <DataTable columns={columns} data={issues} keyExtractor={(i) => i.id} />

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
