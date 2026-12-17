'use client';

import React, { useState } from 'react';
import { MOCK_ISSUES } from '@/mock-data';
import { PriorityBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/tables/DataTable';
import { useToast } from '@/context/ToastContext';
import { AlertOctagon, ShieldAlert, Clock } from 'lucide-react';
import { IssuePriority, Issue } from '@/types';

export default function PriorityManagementPage() {
  const { showToast } = useToast();
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);

  const handlePriorityChange = (issueId: string, newPriority: IssuePriority) => {
    setIssues((prev) => prev.map((i) => (i.id === issueId ? { ...i, priority: newPriority } : i)));
    showToast(`Priority updated to ${newPriority} for complaint.`, 'success');
  };

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Current Priority',
      cell: (row: Issue) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Adjust Priority Level',
      cell: (row: Issue) => (
        <select
          value={row.priority}
          onChange={(e) => handlePriorityChange(row.id, e.target.value as IssuePriority)}
          className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
        >
          <option value="Low">Low SLA (7 Days)</option>
          <option value="Medium">Medium SLA (3 Days)</option>
          <option value="High">High SLA (24 Hours)</option>
          <option value="Critical">Critical Emergency (4 Hours)</option>
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">SLA Governance</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Priority & SLA Management</h1>
        <p className="text-sm text-slate-600 font-normal">Escalate urgency level and target resolution times for complaints.</p>
      </div>

      {/* SLA Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider block">Critical</span>
          <p className="text-lg font-bold">4 Hours SLA</p>
          <p className="text-[11px] text-rose-700">Water bursts, major hazards</p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider block">High</span>
          <p className="text-lg font-bold">24 Hours SLA</p>
          <p className="text-[11px] text-amber-700">Deep potholes, dark spots</p>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider block">Medium</span>
          <p className="text-lg font-bold">3 Days SLA</p>
          <p className="text-[11px] text-blue-700">Garbage, minor damage</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-slate-900 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider block">Low</span>
          <p className="text-lg font-bold">7 Days SLA</p>
          <p className="text-[11px] text-slate-600">General beautification</p>
        </div>
      </div>

      <DataTable columns={columns} data={issues} keyExtractor={(i) => i.id} />
    </div>
  );
}
