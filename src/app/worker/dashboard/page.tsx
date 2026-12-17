'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { MOCK_ISSUES } from '@/mock-data';
import { StatCard } from '@/components/common/StatCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { HardHat, ClipboardList, CheckCircle2, MapPin, ArrowRight, Camera } from 'lucide-react';

export default function WorkerDashboardPage() {
  const { currentUser } = useAuth();
  const assignedTasks = MOCK_ISSUES.filter((i) => i.assignedWorkerId === 'worker-1' || true);

  const pendingTasks = assignedTasks.filter((t) => t.status === 'Assigned').length;
  const inProgressTasks = assignedTasks.filter((t) => t.status === 'InProgress').length;
  const completedTasks = assignedTasks.filter((t) => t.status === 'Resolved').length;

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-teal-900 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-semibold">
            <HardHat className="w-3.5 h-3.5 text-amber-400" /> On-Field Operation Crew
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Worker Portal — {currentUser?.name || 'David Miller'}
          </h1>
          <p className="text-sm text-slate-300">
            View assigned repair tasks, update site progress, and upload completion proof photos.
          </p>
        </div>

        <Link
          href="/worker/tasks"
          className="h-12 px-6 rounded-2xl bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold text-sm flex items-center gap-2 shadow-md transition-colors shrink-0"
        >
          <ClipboardList className="w-4 h-4" />
          My Tasks ({assignedTasks.length})
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard title="Assigned Tasks" value={pendingTasks} icon={ClipboardList} colorTheme="amber" />
        <StatCard title="Work In Progress" value={inProgressTasks} icon={HardHat} colorTheme="teal" />
        <StatCard title="Completed History" value={completedTasks} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Today's Tasks & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-lg">My Active Field Tasks</h3>
            <Link href="/worker/tasks" className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1">
              All Tasks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {assignedTasks.slice(0, 3).map((task) => (
              <div key={task.id} className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-teal-600">{task.trackingNumber}</span>
                    <StatusBadge status={task.status} size="sm" />
                    <PriorityBadge priority={task.priority} size="sm" />
                  </div>
                  <span className="text-xs text-slate-400">{task.category}</span>
                </div>

                <h4 className="font-bold text-slate-900 text-base">{task.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" /> {task.address}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/worker/update-progress?id=${task.id}`}
                      className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700"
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
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Route Map</h3>
          <LeafletMap issues={assignedTasks} height="320px" />
        </div>
      </div>
    </div>
  );
}
