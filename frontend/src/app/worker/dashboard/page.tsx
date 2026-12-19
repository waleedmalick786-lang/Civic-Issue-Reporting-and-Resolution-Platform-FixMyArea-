'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { dashboardService, WorkerDashboardData } from '@/services/dashboardService';
import { workerService } from '@/services/workerService';
import { StatCard } from '@/components/common/StatCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Issue } from '@/types';
import { HardHat, ClipboardList, CheckCircle2, MapPin, ArrowRight, Camera } from 'lucide-react';

export default function WorkerDashboardPage() {
  const { currentUser } = useAuth();

  const [dashboardData, setDashboardData] = useState<WorkerDashboardData | null>(null);
  const [mapTasks, setMapTasks] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, myTasks] = await Promise.all([
        dashboardService.getWorkerDashboard(),
        workerService.getMyTasks(),
      ]);
      setDashboardData(data);
      setMapTasks((myTasks as any) || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load field worker dashboard.');
      setDashboardData(null);
      setMapTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading Field Worker Dashboard Metrics..." />;
  }

  if (error || !dashboardData) {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error || 'Unable to load dashboard data.'}</span>
          <button
            type="button"
            onClick={loadDashboard}
            className="px-3 py-1.5 rounded-lg bg-rose-600 border border-rose-600 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
            <HardHat className="w-3.5 h-3.5 text-slate-300" /> On-Field Operation Crew
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Worker Portal — {currentUser?.name || 'Field Worker'}
          </h1>
          <p className="text-sm text-slate-300">
            View assigned repair tasks, update site progress, and upload completion proof photos.
          </p>
        </div>

        <Link
          href="/worker/tasks"
          className="h-12 px-6 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm flex items-center gap-2 shadow-md transition-colors shrink-0"
        >
          <ClipboardList className="w-4 h-4 text-slate-900" />
          My Tasks ({dashboardData?.totalAssignedTasks ?? 0})
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard title="Assigned Tasks" value={dashboardData?.pendingTasks ?? 0} icon={ClipboardList} colorTheme="amber" />
        <StatCard title="Work In Progress" value={dashboardData?.inProgressTasks ?? 0} icon={HardHat} colorTheme="teal" />
        <StatCard title="Completed History" value={dashboardData?.completedTasks ?? 0} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Today's Tasks & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-lg">My Active Field Tasks</h3>
            <Link href="/worker/tasks" className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1">
              All Tasks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!dashboardData?.recentAssignedTasks || dashboardData.recentAssignedTasks.length === 0 ? (
            <EmptyState title="No Active Tasks Assigned" description="You have no pending field tasks assigned at this moment." />
          ) : (
            <div className="space-y-4">
              {dashboardData.recentAssignedTasks.map((task) => (
                <div key={task.id} className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-900">{task.trackingNumber}</span>
                      <StatusBadge status={task.status} size="sm" />
                      <PriorityBadge priority={task.priority} size="sm" />
                    </div>
                    <span className="text-xs text-slate-400">{task.category}</span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-base">{task.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-700" /> {task.address}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/worker/update-progress?id=${task.id}`}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800"
                      >
                        Update Status
                      </Link>
                      <Link
                        href={`/worker/upload-evidence?id=${task.id}`}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 flex items-center gap-1"
                      >
                        <Camera className="w-3.5 h-3.5" /> Evidence
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Route Map</h3>
          <LeafletMap issues={mapTasks} height="320px" />
        </div>
      </div>
    </div>
  );
}
