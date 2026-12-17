'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { departmentService } from '@/services/departmentService';
import { workerService } from '@/services/workerService';
import { issueService } from '@/services/issueService';
import { useIssues } from '@/context/IssueContext';
import { useToast } from '@/context/ToastContext';
import { Button, Select, Input } from '@/components/forms/FormControls';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { IssuePriority, FieldWorker, Issue } from '@/types';
import Link from 'next/link';

function AssignWorkerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryIssueId = searchParams?.get('issueId');

  const { issues: contextIssues, assignWorkerToIssue: assignContextWorker } = useIssues();
  const { showToast } = useToast();

  const [issuesList, setIssuesList] = useState<Issue[]>([]);
  const [workersList, setWorkersList] = useState<FieldWorker[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedIssueId, setSelectedIssueId] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [priority, setPriority] = useState<IssuePriority>('High');
  const [targetDeadline, setTargetDeadline] = useState('2026-03-05');
  const [dispatching, setDispatching] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [issuesData, workersData] = await Promise.all([
          issueService.getIssues(),
          workerService.getWorkers(),
        ]);

        setIssuesList(issuesData);
        setWorkersList(workersData);

        const initialIssueId = queryIssueId || (issuesData[0]?.id ?? '');
        setSelectedIssueId(initialIssueId);
        if (workersData.length > 0) {
          setSelectedWorkerId(workersData[0].id);
        }
      } catch {
        setIssuesList(contextIssues);
        if (contextIssues.length > 0) {
          setSelectedIssueId(queryIssueId || contextIssues[0].id);
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [queryIssueId, contextIssues]);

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
    } catch {
      assignContextWorker(selectedIssueId, selectedWorkerId, targetWorker?.name || 'Worker', priority);
      showToast(`Task assigned to ${targetWorker?.name || 'Worker'}.`, 'success');
      router.push('/department/incoming-complaints');
    } finally {
      setDispatching(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Dispatch Data..." />;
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
                      selected ? 'border-slate-900 bg-slate-100/80 font-bold' : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <img src={worker.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'} alt={worker.name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{worker.name}</h4>
                        <span className="text-[10px] font-bold text-slate-700">{worker.status}</span>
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

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={dispatching} icon={<UserPlus className="w-5 h-5" />}>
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
