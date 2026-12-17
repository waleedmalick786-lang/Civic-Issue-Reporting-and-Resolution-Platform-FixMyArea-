'use client';

import React from 'react';
import Link from 'next/link';
import { MOCK_ISSUES } from '@/mock-data';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { MapPin, Calendar, Camera, CheckCircle2, ArrowLeft, Navigation } from 'lucide-react';

export default function WorkerTaskDetailsPage() {
  const task = MOCK_ISSUES[0];

  return (
    <div className="space-y-8">
      <Link
        href="/worker/tasks"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-navy-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Task List
      </Link>

      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-teal-600">{task.trackingNumber}</span>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{task.title}</h1>
          <p className="text-xs text-slate-500">Assigned Department: {task.departmentName}</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/worker/update-progress?id=${task.id}`}
            className="h-11 px-5 rounded-xl bg-teal-600 text-white font-bold text-xs flex items-center gap-2 hover:bg-teal-700"
          >
            Update Progress
          </Link>
          <Link
            href={`/worker/upload-evidence?id=${task.id}`}
            className="h-11 px-5 rounded-xl bg-navy-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-navy-800"
          >
            <Camera className="w-4 h-4" /> Upload Evidence
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Site Photos & Description</h3>
            <div className="grid grid-cols-2 gap-4">
              {task.images.map((img, idx) => (
                <div key={idx} className="h-48 rounded-2xl overflow-hidden border border-slate-200">
                  <img src={img} alt="Task" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed pt-2">{task.description}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Location Navigation</h3>
            <LeafletMap issues={[task]} height="250px" zoom={15} />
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
