'use client';

import React, { useState, useEffect } from 'react';
import { issueService, IssueDto } from '@/services/issueService';
import { departmentService } from '@/services/departmentService';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/tables/DataTable';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { IssuePriority } from '@/types';

export default function PriorityManagementPage() {
  const { showToast } = useToast();
  const [issues, setIssues] = useState<IssueDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadIssues() {
      try {
        setLoading(true);
        const data = await issueService.getIssues();
        setIssues(data);
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Unable to load complaints.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadIssues();
  }, [showToast]);

  const handlePriorityChange = async (issue: IssueDto, newPriority: IssuePriority) => {
    try {
      const updated = await departmentService.approveIssue(issue.id, { priority: newPriority });
      setIssues((prev) => prev.map((i) => (i.id === issue.id ? updated : i)));
      showToast(`Priority updated to ${newPriority} for ${issue.trackingNumber}.`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Only Pending/UnderReview issues can have priority updated via approval.', 'error');
    }
  };

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Status',
      cell: (row: IssueDto) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Current Priority',
      cell: (row: IssueDto) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    {
      header: 'Adjust Priority Level',
      cell: (row: IssueDto) => (
        <select
          value={row.priority}
          disabled={row.status === 'Resolved' || row.status === 'Rejected'}
          onChange={(e) => handlePriorityChange(row, e.target.value as IssuePriority)}
          className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white disabled:opacity-50"
        >
          <option value="Low">Low SLA (7 Days)</option>
          <option value="Medium">Medium SLA (3 Days)</option>
          <option value="High">High SLA (24 Hours)</option>
          <option value="Critical">Critical Emergency (4 Hours)</option>
        </select>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Priority & SLA Registry..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700">SLA Governance</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Priority & SLA Management</h1>
        <p className="text-sm text-slate-600 font-normal">Escalate urgency level and target resolution times for complaints.</p>
      </div>

      {/* SLA Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {issues.length === 0 ? (
        <EmptyState title="No Complaints Available" description="Submitted complaints will appear here for SLA priority management." />
      ) : (
        <DataTable columns={columns} data={issues} keyExtractor={(i) => i.id} />
      )}
    </div>
  );
}
