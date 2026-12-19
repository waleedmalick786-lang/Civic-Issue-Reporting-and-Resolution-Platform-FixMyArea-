'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { workerService } from '@/services/workerService';
import { issueService } from '@/services/issueService';
import { useToast } from '@/context/ToastContext';
import { Select, Textarea, Button } from '@/components/forms/FormControls';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { IssueStatus, Issue } from '@/types';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function UpdateProgressInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskId = searchParams?.get('id');

  const { showToast } = useToast();

  const [task, setTask] = useState<Issue | null>(null);
  const [loadingTask, setLoadingTask] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<IssueStatus>('InProgress');
  const [notes, setNotes] = useState('Crew arrived at site with repair equipment.');
  const [loading, setLoading] = useState(false);

  const loadTask = useCallback(async () => {
    try {
      setLoadingTask(true);
      setLoadError(null);
      if (taskId) {
        const data = await issueService.getIssueById(taskId);
        if (data) {
          setTask(data as any);
          setStatus(data.status === 'Assigned' ? 'InProgress' : data.status);
        } else {
          setTask(null);
        }
      } else {
        setTask(null);
      }
    } catch (err: any) {
      setLoadError(err?.response?.data?.message || 'Unable to load task details.');
      setTask(null);
    } finally {
      setLoadingTask(false);
    }
  }, [taskId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      showToast('Please enter field operation notes.', 'warning');
      return;
    }

    if (!task) return;

    if (status === 'Resolved') {
      showToast('To mark an issue as Resolved, required photo evidence must be uploaded.', 'warning');
      router.push(`/worker/upload-evidence?id=${task.id}`);
      return;
    }

    setLoading(true);

    try {
      await workerService.updateProgress(task.id, {
        status,
        notes: notes.trim(),
      });
      showToast(`Task ${task.trackingNumber} status updated to ${status}!`, 'success');
      router.push('/worker/tasks');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to update task progress.';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loadingTask) {
    return <LoadingSpinner label="Loading Task Progress Form..." />;
  }

  if (loadError) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4 space-y-4">
        <Link href="/worker/tasks" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Back to My Tasks
        </Link>
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadTask}
            className="px-3 py-1.5 rounded-lg bg-rose-600 border border-rose-600 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <p className="text-sm text-slate-500 mb-4">Task not found or task ID is missing.</p>
        <Link href="/worker/tasks" className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs">
          Back to Tasks
        </Link>
      </div>
    );
  }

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
