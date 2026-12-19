'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { departmentService } from '@/services/departmentService';
import { workerService } from '@/services/workerService';
import { issueService, IssueDto, formatImageUrl } from '@/services/issueService';
import { useToast } from '@/context/ToastContext';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { Select, Button, Textarea } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { UserPlus, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { IssuePriority, FieldWorker } from '@/types';

function ComplaintReviewInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const issueId = searchParams?.get('id');

  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [issue, setIssue] = useState<IssueDto | null>(null);
  const [workers, setWorkers] = useState<FieldWorker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [priority, setPriority] = useState<IssuePriority>('Medium');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    let active = true;
    async function loadReviewData() {
      try {
        setLoading(true);
        setError(null);
        const [incoming, workerList] = await Promise.all([
          departmentService.getIncomingDepartmentIssues(),
          workerService.getWorkers(currentUser?.departmentId),
        ]);

        if (!active) return;

        let target: IssueDto | undefined = incoming.find(
          (i) => i.id === issueId || i.trackingNumber === issueId
        );

        if (!target && issueId) {
          target = await issueService.getIssueById(issueId);
        } else if (!target && incoming.length > 0) {
          target = incoming[0];
        }

        if (!active) return;

        if (target) {
          setIssue(target);
          setPriority(target.priority);
        } else {
          setIssue(null);
        }

        setWorkers(workerList);
        if (workerList.length > 0) {
          setSelectedWorkerId(workerList[0].id);
        }
      } catch (err: any) {
        if (!active) return;
        const msg = err?.response?.data?.message || 'Unable to load complaint review data.';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReviewData();
    return () => {
      active = false;
    };
  }, [issueId, currentUser?.departmentId, showToast]);

  const handleAccept = async () => {
    if (!issue) return;
    setSubmitting(true);
    try {
      const updated = await departmentService.approveIssue(issue.id, { priority });
      setIssue(updated);
      showToast(`Complaint ${issue.trackingNumber} approved for dispatch.`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to approve complaint.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!issue || !rejectionReason.trim()) return;
    setSubmitting(true);
    try {
      await departmentService.rejectIssue(issue.id, { rejectionReason: rejectionReason.trim() });
      showToast(`Complaint ${issue.trackingNumber} rejected.`, 'warning');
      setRejecting(false);
      router.push('/department/incoming-complaints');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to reject complaint.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async () => {
    if (!issue || !selectedWorkerId) return;
    const worker = workers.find((w) => w.id === selectedWorkerId);
    if (!worker) return;

    setSubmitting(true);
    try {
      await departmentService.assignWorker(issue.id, {
        workerId: worker.id,
        priority,
      });
      showToast(`Field worker ${worker.name} assigned to ${issue.trackingNumber}!`, 'success');
      router.push('/department/incoming-complaints');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to assign worker.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Review Workspace..." />;
  }

  if (error || !issue) {
    return (
      <div className="space-y-4">
        <Link
          href="/department/incoming-complaints"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Queue
        </Link>
        <EmptyState
          title={error ? 'Unable to Load Complaint' : 'No Complaint Selected'}
          description={error || 'Select a complaint from Incoming Complaints to review and assign a field worker.'}
        />
      </div>
    );
  }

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
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase text-teal-700 font-mono">{issue.trackingNumber}</span>
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={priority} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{issue.title}</h1>
          <p className="text-xs text-slate-500">
            Reported by {issue.citizenName} on {new Date(issue.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {issue.status === 'Pending' && (
            <>
              <Button
                onClick={handleAccept}
                disabled={submitting}
                variant="outline"
                size="sm"
                icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              >
                Approve
              </Button>
              <Button
                onClick={() => setRejecting(true)}
                disabled={submitting}
                variant="danger"
                size="sm"
                icon={<XCircle className="w-4 h-4" />}
              >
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
            {issue.images && issue.images.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {issue.images.map((img, idx) => (
                  <div key={idx} className="h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={formatImageUrl(img)} alt="Evidence" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No photos uploaded by citizen.</p>
            )}
            <LeafletMap issues={[issue as any]} height="250px" />
            <p className="text-xs text-slate-600 font-medium">{issue.address}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
            <h3 className="font-bold text-slate-900 text-base">Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{issue.description}</p>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-6 h-fit">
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
            options={
              workers.length > 0
                ? workers.map((w) => ({
                    value: w.id,
                    label: `${w.name} (${w.status})`,
                  }))
                : [{ value: '', label: 'No field workers available' }]
            }
          />

          <Button
            onClick={handleAssign}
            isLoading={submitting}
            disabled={!selectedWorkerId || workers.length === 0 || issue.status === 'Rejected' || issue.status === 'Resolved'}
            variant="primary"
            className="w-full h-12 text-sm font-bold"
            icon={<UserPlus className="w-4 h-4" />}
          >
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
            <Button
              variant="danger"
              onClick={handleRejectConfirm}
              isLoading={submitting}
              disabled={!rejectionReason.trim()}
            >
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
