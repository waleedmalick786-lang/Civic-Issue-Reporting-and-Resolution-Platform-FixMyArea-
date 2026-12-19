'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { departmentService } from '@/services/departmentService';
import { workerService } from '@/services/workerService';
import { useToast } from '@/context/ToastContext';
import { Button, Select, Input } from '@/components/forms/FormControls';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { IssuePriority, FieldWorker, Issue } from '@/types';

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() || '')
      .join('') || 'FW'
  );
}

function AssignWorkerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryIssueId = searchParams?.get('issueId') || searchParams?.get('id');

  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [issuesList, setIssuesList] = useState<Issue[]>([]);
  const [workersList, setWorkersList] = useState<FieldWorker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedIssueId, setSelectedIssueId] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [priority, setPriority] = useState<IssuePriority>('High');
  const [targetDeadline, setTargetDeadline] = useState('2026-12-31');
  const [dispatching, setDispatching] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const [issuesData, workersData] = await Promise.all([
          departmentService.getIncomingDepartmentIssues(),
          workerService.getWorkers(currentUser?.departmentId),
        ]);

        if (!active) return;

        setIssuesList(issuesData);
        setWorkersList(workersData);

        const matchedIssue = queryIssueId
          ? issuesData.find((i) => i.id === queryIssueId || i.trackingNumber === queryIssueId)
          : issuesData[0];

        if (matchedIssue) {
          setSelectedIssueId(matchedIssue.id);
          setPriority(matchedIssue.priority);
        } else if (issuesData.length > 0) {
          setSelectedIssueId(issuesData[0].id);
          setPriority(issuesData[0].priority);
        }

        if (workersData.length > 0) {
          setSelectedWorkerId(workersData[0].id);
        }
      } catch (err: any) {
        if (!active) return;
        const msg = err?.response?.data?.message || 'Unable to load department complaints or field workers.';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [queryIssueId, currentUser?.departmentId, showToast]);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssueId || !selectedWorkerId) {
      showToast('Please select a valid complaint and field worker.', 'warning');
      return;
    }

    const targetIssue = issuesList.find((i) => i.id === selectedIssueId || i.trackingNumber === selectedIssueId);
    const targetWorker = workersList.find((w) => w.id === selectedWorkerId);

    setDispatching(true);

    try {
      await departmentService.assignWorker(selectedIssueId, {
        workerId: selectedWorkerId,
        priority,
        targetDeadline,
        notes: `Dispatched to ${targetWorker?.name || 'Field Worker'}.`,
      });

      showToast(`Task ${targetIssue?.trackingNumber || selectedIssueId} assigned to ${targetWorker?.name || 'Worker'}!`, 'success');
      router.push('/department/incoming-complaints');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to dispatch task to field worker.', 'error');
    } finally {
      setDispatching(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Dispatch Data..." />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/department/incoming-complaints"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Queue
        </Link>
        <EmptyState title="Unable to Load Dispatch Data" description={error} />
      </div>
    );
  }

  if (issuesList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/department/incoming-complaints"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Queue
        </Link>
        <EmptyState
          title="No Department Complaints Available"
          description="There are currently no complaints assigned to your department."
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/department/incoming-complaints"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Queue
      </Link>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Dispatch Hub</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Assign Worker to Complaint</h1>
        <p className="text-sm text-slate-600">Dispatch field workers based on current task load and location availability.</p>
      </div>

      <form onSubmit={handleDispatch} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
        <Select
          label="Select Target Complaint *"
          value={selectedIssueId}
          onChange={(e) => setSelectedIssueId(e.target.value)}
          options={issuesList.map((i) => ({
            value: i.id,
            label: `${i.trackingNumber} — ${i.title} (${i.status})`,
          }))}
        />

        <Select
          label="Set Urgency SLA Priority *"
          value={priority}
          onChange={(e) => setPriority(e.target.value as IssuePriority)}
          options={[
            { value: 'Low', label: 'Low (7 Days SLA)' },
            { value: 'Medium', label: 'Medium (3 Days SLA)' },
            { value: 'High', label: 'High (24 Hours SLA)' },
            { value: 'Critical', label: 'Critical (4 Hours SLA)' },
          ]}
        />

        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 block">Select Field Worker *</label>
          {workersList.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No available field workers found in this department.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {workersList.map((worker) => {
                const selected = worker.id === selectedWorkerId;
                return (
                  <div
                    key={worker.id}
                    onClick={() => setSelectedWorkerId(worker.id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selected ? 'border-[#D98A3C] bg-slate-100/80 font-bold' : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {worker.avatar ? (
                        <img src={worker.avatar} alt={worker.name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#202328] text-[#D98A3C] border border-[#2E323A] flex items-center justify-center text-xs font-bold shrink-0">
                          {getInitials(worker.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{worker.name}</h4>
                        <span className="text-[10px] font-bold text-slate-500">{worker.status}</span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex justify-between">
                      <span>Tasks: {worker.activeTasksCount}</span>
                      <span className="text-slate-900 font-bold">{worker.completedTasksCount} Done</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Input
          label="Target Resolution SLA Deadline *"
          type="date"
          value={targetDeadline}
          onChange={(e) => setTargetDeadline(e.target.value)}
          required
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full h-12 text-base font-bold"
          isLoading={dispatching}
          disabled={workersList.length === 0 || !selectedWorkerId}
          icon={<UserPlus className="w-5 h-5" />}
        >
          Dispatch Task to Field Worker
        </Button>
      </form>
    </div>
  );
}

export default function AssignWorkerPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Dispatch Form..." />}>
      <AssignWorkerInner />
    </Suspense>
  );
}
