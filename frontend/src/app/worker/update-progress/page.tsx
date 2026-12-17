'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useIssues } from '@/context/IssueContext';
import { useToast } from '@/context/ToastContext';
import { Select, Textarea, Button } from '@/components/forms/FormControls';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { IssueStatus } from '@/types';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function UpdateProgressInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskId = searchParams?.get('id');
  const { showToast } = useToast();
  const { issues, updateWorkerProgress } = useIssues();

  const task = issues.find((i) => i.id === taskId || i.trackingNumber === taskId) || issues[0];

  const [status, setStatus] = useState<IssueStatus>(task.status);
  const [notes, setNotes] = useState('Crew arrived at site with repair equipment.');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      showToast('Please enter field operation notes.', 'warning');
      return;
    }

    setLoading(true);

    // Call IssueContext mutation directly
    updateWorkerProgress(task.id, status, notes.trim());

    showToast(`Task ${task.trackingNumber} status updated to ${status}!`, 'success');
    setLoading(false);
    router.push('/worker/tasks');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/worker/tasks"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Tasks
      </Link>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Site Operation</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Update Task Progress</h1>
        <p className="text-sm text-slate-600">Update current state for task {task.trackingNumber}.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Selected Task Title</span>
          <h4 className="font-bold text-slate-900 text-sm">{task.title}</h4>
          <p className="text-xs text-slate-500">{task.address}</p>
        </div>

        <Select
          label="New Work Progress Status *"
          value={status}
          onChange={(e) => setStatus(e.target.value as IssueStatus)}
          options={[
            { value: 'Assigned', label: 'Assigned (Pending Start)' },
            { value: 'InProgress', label: 'In Progress (Crew On Site)' },
            { value: 'Resolved', label: 'Resolved (Work Completed)' },
          ]}
        />

        <Textarea
          label="Field Operation Notes *"
          rows={4}
          placeholder="Enter crew notes, equipment used, or material status..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          required
        />

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={loading} icon={<Save className="w-4 h-4" />}>
          Save Progress Update
        </Button>
      </form>
    </div>
  );
}

export default function UpdateProgressPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Progress Form..." />}>
      <UpdateProgressInner />
    </Suspense>
  );
}
