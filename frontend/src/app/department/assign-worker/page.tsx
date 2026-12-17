'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MOCK_FIELD_WORKERS } from '@/mock-data';
import { useIssues } from '@/context/IssueContext';
import { useToast } from '@/context/ToastContext';
import { Button, Select, Input } from '@/components/forms/FormControls';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { IssuePriority } from '@/types';
import Link from 'next/link';

function AssignWorkerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryIssueId = searchParams?.get('issueId');

  const { issues, assignWorkerToIssue } = useIssues();
  const { showToast } = useToast();

  const [selectedIssueId, setSelectedIssueId] = useState(queryIssueId || (issues[0]?.id ?? ''));
  const [selectedWorkerId, setSelectedWorkerId] = useState(MOCK_FIELD_WORKERS[0].id);
  const [priority, setPriority] = useState<IssuePriority>('High');
  const [targetDeadline, setTargetDeadline] = useState('2026-03-05');

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    const issue = issues.find((i) => i.id === selectedIssueId || i.trackingNumber === selectedIssueId);
    const worker = MOCK_FIELD_WORKERS.find((w) => w.id === selectedWorkerId);

    if (!issue || !worker) {
      showToast('Please select a valid complaint and field worker.', 'warning');
      return;
    }

    // Call IssueContext mutation directly
    assignWorkerToIssue(issue.id, worker.id, worker.name, priority);

    showToast(`Task ${issue.trackingNumber} assigned to ${worker.name} with SLA deadline ${targetDeadline}.`, 'success');
    router.push('/department/incoming-complaints');
  };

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
          options={issues.map((i) => ({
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MOCK_FIELD_WORKERS.map((worker) => {
              const selected = worker.id === selectedWorkerId;
              return (
                <div
                  key={worker.id}
                  onClick={() => setSelectedWorkerId(worker.id)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    selected ? 'border-slate-900 bg-slate-100/80' : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <img src={worker.avatar} alt={worker.name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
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
        </div>

        <Input
          label="Target Resolution SLA Deadline *"
          type="date"
          value={targetDeadline}
          onChange={(e) => setTargetDeadline(e.target.value)}
          required
        />

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" icon={<UserPlus className="w-5 h-5" />}>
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
