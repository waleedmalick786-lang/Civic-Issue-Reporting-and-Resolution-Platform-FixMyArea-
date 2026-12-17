'use client';

import React, { useState } from 'react';
import { MOCK_ISSUES, MOCK_FIELD_WORKERS } from '@/mock-data';
import { FieldWorker, Issue } from '@/types';
import { Button, Select, Input } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { UserPlus, HardHat, CheckCircle2, Clock } from 'lucide-react';

export default function AssignWorkerPage() {
  const { showToast } = useToast();
  const [selectedIssueId, setSelectedIssueId] = useState(MOCK_ISSUES[0].id);
  const [selectedWorkerId, setSelectedWorkerId] = useState(MOCK_FIELD_WORKERS[0].id);
  const [targetDeadline, setTargetDeadline] = useState('2026-03-05');

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    const issue = MOCK_ISSUES.find((i) => i.id === selectedIssueId);
    const worker = MOCK_FIELD_WORKERS.find((w) => w.id === selectedWorkerId);

    showToast(`Task ${issue?.trackingNumber} assigned to ${worker?.name} with SLA deadline ${targetDeadline}.`, 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Dispatch Hub</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Assign Worker to Complaint</h1>
        <p className="text-sm text-slate-600">Dispatch field workers based on current task load and location availability.</p>
      </div>

      <form onSubmit={handleDispatch} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <Select
          label="Select Target Complaint *"
          value={selectedIssueId}
          onChange={(e) => setSelectedIssueId(e.target.value)}
          options={MOCK_ISSUES.map((i) => ({
            value: i.id,
            label: `${i.trackingNumber} — ${i.title} (${i.status})`,
          }))}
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
                    selected ? 'border-teal-600 bg-teal-50/50' : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <img src={worker.avatar} alt={worker.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{worker.name}</h4>
                      <span className="text-[10px] font-bold text-teal-700">{worker.status}</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex justify-between">
                    <span>Tasks: {worker.activeTasksCount}</span>
                    <span className="text-emerald-700 font-bold">{worker.completedTasksCount} Done</span>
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

        <Button type="submit" variant="secondary" className="w-full h-12 text-base font-bold" icon={<UserPlus className="w-5 h-5" />}>
          Dispatch Task to Field Worker
        </Button>
      </form>
    </div>
  );
}
