'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { workerService } from '@/services/workerService';
import { issueService, IssueDto, formatImageUrl } from '@/services/issueService';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Camera, ArrowLeft } from 'lucide-react';

function WorkerTaskDetailsInner() {
  const searchParams = useSearchParams();
  const taskId = searchParams?.get('id');

  const [task, setTask] = useState<IssueDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTask() {
      try {
        setLoading(true);
        setError(null);
        if (taskId) {
          const data = await issueService.getIssueById(taskId);
          setTask(data ?? null);
        } else {
          const tasks = await workerService.getMyTasks();
          setTask(tasks[0] ?? null);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Unable to load task details.');
      } finally {
        setLoading(false);
      }
    }
    loadTask();
  }, [taskId]);

  if (loading) {
    return <LoadingSpinner label="Loading Task Details..." />;
  }

  if (error || !task) {
    return (
      <div className="space-y-4">
        <Link
          href="/worker/tasks"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Task List
        </Link>
        <EmptyState
          title={error ? 'Unable to Load Task' : 'No Assigned Task Found'}
          description={error || 'Select an assigned task from My Tasks to view its details.'}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        href="/worker/tasks"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Task List
      </Link>

      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-teal-700">{task.trackingNumber}</span>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{task.title}</h1>
          <p className="text-xs text-slate-500">Assigned Department: {task.departmentName || 'Department'}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/worker/update-progress?id=${task.id}`}
            className="h-11 px-5 rounded-xl bg-teal-700 text-white font-bold text-xs flex items-center gap-2 hover:bg-teal-800 transition-colors"
          >
            Update Progress
          </Link>
          <Link
            href={`/worker/upload-evidence?id=${task.id}`}
            className="h-11 px-5 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-slate-800 transition-colors"
          >
            <Camera className="w-4 h-4" /> Upload Evidence
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Site Photos & Description</h3>
            {task.images && task.images.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {task.images.map((img, idx) => (
                  <div key={idx} className="h-48 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={formatImageUrl(img)} alt="Task" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No site photos attached.</p>
            )}
            <p className="text-sm text-slate-700 leading-relaxed pt-2">{task.description}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Location Navigation</h3>
            <LeafletMap issues={[task as any]} height="250px" zoom={15} />
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-900">{task.address}</p>
              <p className="text-slate-500">Landmark: {task.landmark || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkerTaskDetailsPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Task Details..." />}>
      <WorkerTaskDetailsInner />
    </Suspense>
  );
}
