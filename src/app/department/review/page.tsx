'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_ISSUES, MOCK_FIELD_WORKERS } from '@/mock-data';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { Select, Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { CheckCircle2, UserPlus, MapPin, Calendar, ArrowLeft } from 'lucide-react';
import { IssuePriority, Issue } from '@/types';

export default function ComplaintReviewPage() {
  const { showToast } = useToast();
  const [issue, setIssue] = useState<Issue>(MOCK_ISSUES[0]);
  const [priority, setPriority] = useState<IssuePriority>(issue.priority);
  const [selectedWorkerId, setSelectedWorkerId] = useState(MOCK_FIELD_WORKERS[0].id);

  const handleAssign = () => {
    const worker = MOCK_FIELD_WORKERS.find((w) => w.id === selectedWorkerId);
    setIssue((prev) => ({
      ...prev,
      priority,
      status: 'Assigned',
      assignedWorkerId: selectedWorkerId,
      assignedWorkerName: worker?.name,
    }));
    showToast(`Worker ${worker?.name} assigned to ${issue.trackingNumber}!`, 'success');
  };

  return (
    <div className="space-y-8">
      <Link
        href="/department/incoming-complaints"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-navy-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Queue
      </Link>

      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-teal-600 font-mono">{issue.trackingNumber}</span>
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={priority} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{issue.title}</h1>
          <p className="text-xs text-slate-500">Reported by {issue.citizenName} on {issue.createdAt}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Photos & Location</h3>
            <div className="grid grid-cols-2 gap-4">
              {issue.images.map((img, idx) => (
                <div key={idx} className="h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <LeafletMap issues={[issue]} height="250px" />
            <p className="text-xs text-slate-600 font-medium">{issue.address}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <h3 className="font-bold text-slate-900 text-base">Description</h3>
            <p className="text-sm text-slate-700">{issue.description}</p>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <h3 className="font-bold text-slate-900 text-lg">Officer Review & Dispatch</h3>

          <Select
            label="Adjust Urgency Priority SLA *"
            value={priority}
            onChange={(e) => setPriority(e.target.value as IssuePriority)}
            options={[
              { value: 'Low', label: 'Low (7 Days SLA)' },
              { value: 'Medium', label: 'Medium (3 Days SLA)' },
              { value: 'High', label: 'High (24 Hours SLA)' },
              { value: 'Critical', label: 'Critical (4 Hours SLA)' },
            ]}
          />

          <Select
            label="Assign Available Field Worker *"
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(e.target.value)}
            options={MOCK_FIELD_WORKERS.map((w) => ({
              value: w.id,
              label: `${w.name} (${w.status} - ${w.activeTasksCount} Active Tasks)`,
            }))}
          />

          <Button onClick={handleAssign} variant="secondary" className="w-full h-12 text-sm font-bold" icon={<UserPlus className="w-4 h-4" />}>
            Assign & Dispatch Worker
          </Button>
        </div>
      </div>
    </div>
  );
}
