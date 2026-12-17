'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { MOCK_FIELD_WORKERS } from '@/mock-data';
import { useIssues } from '@/context/IssueContext';
import { useToast } from '@/context/ToastContext';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { Select, Button, Textarea } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { UserPlus, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { IssuePriority } from '@/types';

function ComplaintReviewInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const issueId = searchParams?.get('id');

  const { issues, assignWorkerToIssue, updateIssueStatus } = useIssues();
  const { showToast } = useToast();

  const issue = issues.find((i) => i.id === issueId || i.trackingNumber === issueId) || issues[0];

  const [priority, setPriority] = useState<IssuePriority>(issue.priority);
  const [selectedWorkerId, setSelectedWorkerId] = useState(MOCK_FIELD_WORKERS[0].id);
  const [rejecting, setRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleAccept = () => {
    updateIssueStatus(issue.id, 'UnderReview');
    showToast(`Complaint ${issue.trackingNumber} accepted for department review.`, 'success');
  };

  const handleRejectConfirm = () => {
    if (!rejectionReason.trim()) return;
    updateIssueStatus(issue.id, 'Rejected', rejectionReason.trim());
    showToast(`Complaint ${issue.trackingNumber} rejected.`, 'warning');
    setRejecting(false);
    router.push('/department/incoming-complaints');
  };

  const handleAssign = () => {
    const worker = MOCK_FIELD_WORKERS.find((w) => w.id === selectedWorkerId);
    if (!worker) return;

    assignWorkerToIssue(issue.id, worker.id, worker.name, priority);
    showToast(`Field worker ${worker.name} assigned to ${issue.trackingNumber}!`, 'success');
    router.push('/department/incoming-complaints');
  };

  return (
    <div className="space-y-8">
      <Link
        href="/department/incoming-complaints"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Queue
      </Link>

      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-700 font-mono">{issue.trackingNumber}</span>
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={priority} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{issue.title}</h1>
          <p className="text-xs text-slate-500">Reported by {issue.citizenName} on {issue.createdAt}</p>
        </div>

        <div className="flex items-center gap-2">
          {issue.status === 'Pending' && (
            <>
              <Button onClick={handleAccept} variant="outline" size="sm" icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}>
                Accept
              </Button>
              <Button onClick={() => setRejecting(true)} variant="danger" size="sm" icon={<XCircle className="w-4 h-4" />}>
                Reject
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Photos & Location</h3>
            <div className="grid grid-cols-2 gap-4">
              {issue.images.map((img, idx) => (
                <div key={idx} className="h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <LeafletMap issues={[issue]} height="250px" />
            <p className="text-xs text-slate-600 font-medium">{issue.address}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
            <h3 className="font-bold text-slate-900 text-base">Description</h3>
            <p className="text-sm text-slate-700">{issue.description}</p>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
          <h3 className="font-bold text-slate-900 text-lg">Officer Review & Dispatch</h3>

          <Select
            label="Adjust Urgency Priority SLA *"
            value={priority}
            onChange={(e) => setPriority(e.target.value as IssuePriority)}
            options={[
              { value: 'Low', label: 'Low (7 Days SLA)' },
              { value: 'Medium', label: 'Medium (3 Days SLA)' },
              { value: 'High', label: 'High (24 Hours SLA)' },
              { value: 'Critical', label: 'Critical (4 Hours SLA)' },
            ]}
          />

          <Select
            label="Assign Available Field Worker *"
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(e.target.value)}
            options={MOCK_FIELD_WORKERS.map((w) => ({
              value: w.id,
              label: `${w.name} (${w.status} - ${w.activeTasksCount} Active Tasks)`,
            }))}
          />

          <Button onClick={handleAssign} variant="primary" className="w-full h-12 text-sm font-bold" icon={<UserPlus className="w-4 h-4" />}>
            Assign & Dispatch Worker
          </Button>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal isOpen={rejecting} onClose={() => setRejecting(false)} title="Reject Complaint">
        <div className="space-y-4">
          <Textarea
            label="Rejection Reason *"
            placeholder="Specify reason for rejection..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRejecting(false)}>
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

export default function ComplaintReviewPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Review Workspace..." />}>
      <ComplaintReviewInner />
    </Suspense>
  );
}
