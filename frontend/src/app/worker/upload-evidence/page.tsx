'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { workerService } from '@/services/workerService';
import { issueService } from '@/services/issueService';
import { Textarea, Button } from '@/components/forms/FormControls';
import { ImageFilePicker } from '@/components/forms/ImageFilePicker';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Issue } from '@/types';
import Link from 'next/link';

function UploadEvidenceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskId = searchParams?.get('id');

  const { showToast } = useToast();

  const [task, setTask] = useState<Issue | null>(null);
  const [loadingTask, setLoadingTask] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [beforeImages, setBeforeImages] = useState<string[]>([]);
  const [beforeFiles, setBeforeFiles] = useState<File[]>([]);

  const [afterImages, setAfterImages] = useState<string[]>([]);
  const [afterFiles, setAfterFiles] = useState<File[]>([]);

  const [notes, setNotes] = useState('Re-asphalted section, compacted surface, and cleared debris.');
  const [loading, setLoading] = useState(false);

  const loadTask = useCallback(async () => {
    try {
      setLoadingTask(true);
      setLoadError(null);
      if (taskId) {
        const data = await issueService.getIssueById(taskId);
        if (data) {
          setTask(data as any);
          const realImages = (data.images || []).filter((img) => !img.includes('unsplash.com'));
          if (realImages.length > 0) {
            setBeforeImages([realImages[0]]);
          }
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
    if (!beforeImages.length && !afterImages.length) {
      showToast('Please provide at least one photo proof (before or after repair).', 'warning');
      return;
    }

    if (!notes.trim()) {
      showToast('Completion notes are required.', 'warning');
      return;
    }

    if (!task) return;

    setLoading(true);

    try {
      await workerService.submitEvidence(task.id, {
        beforeImageFile: beforeFiles[0],
        afterImageFile: afterFiles[0],
        beforeBase64: beforeImages[0],
        afterBase64: afterImages[0],
        notes: notes.trim(),
      });

      showToast(`Completion evidence submitted for ${task.trackingNumber}! Task marked as Resolved.`, 'success');
      router.push('/worker/history');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to submit completion evidence.';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loadingTask) {
    return <LoadingSpinner label="Loading Evidence Form..." />;
  }

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 space-y-4">
        <Link href="/worker/tasks" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Back to My Tasks
        </Link>
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadTask}
            className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 text-center">
        <p className="text-sm text-slate-500 mb-4">Task not found or task ID is missing.</p>
        <Link href="/worker/tasks" className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs">
          Back to Tasks
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/worker/tasks"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Tasks
      </Link>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Verification Proof</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Upload Completion Evidence</h1>
        <p className="text-sm text-slate-600">Attach before-and-after photo proof for task {task.trackingNumber}.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <ImageFilePicker
              label="Before Work Photo *"
              images={beforeImages}
              onChange={(imgs, files) => {
                setBeforeImages(imgs);
                if (files) setBeforeFiles(files);
              }}
              maxFiles={1}
              multiple={false}
            />
          </div>

          <div>
            <ImageFilePicker
              label="After Repair Photo *"
              images={afterImages}
              onChange={(imgs, files) => {
                setAfterImages(imgs);
                if (files) setAfterFiles(files);
              }}
              maxFiles={1}
              multiple={false}
            />
          </div>
        </div>

        <Textarea
          label="Field Work Resolution Summary *"
          rows={3}
          placeholder="Describe repairs completed and materials used..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          required
        />

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={loading} icon={<ShieldCheck className="w-5 h-5" />}>
          Submit Evidence & Mark Completed
        </Button>
      </form>
    </div>
  );
}

export default function UploadEvidencePage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Evidence Form..." />}>
      <UploadEvidenceInner />
    </Suspense>
  );
}
