'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_ISSUES } from '@/mock-data';
import { Select, Textarea, Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { IssueStatus } from '@/types';
import { CheckCircle2, HardHat, Save } from 'lucide-react';

export default function UpdateProgressPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const task = MOCK_ISSUES[0];

  const [status, setStatus] = useState<IssueStatus>(task.status);
  const [notes, setNotes] = useState('Crew arrived at site with asphalt patch equipment.');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      showToast(`Task status updated to ${status}.`, 'success');
      router.push('/worker/tasks');
    }, 500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Site Operation</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Update Task Progress</h1>
        <p className="text-sm text-slate-600">Update current state for task {task.trackingNumber}.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Current Task Title</span>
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

        <Button type="submit" variant="secondary" className="w-full h-12 text-base font-bold" isLoading={loading} icon={<Save className="w-4 h-4" />}>
          Save Progress Update
        </Button>
      </form>
    </div>
  );
}
