'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_ISSUES, MOCK_DEPARTMENTS } from '@/mock-data';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { Input, Select } from '@/components/forms/FormControls';
import { Search, Eye, Filter } from 'lucide-react';
import { IssueStatus, IssuePriority } from '@/types';

export default function AllComplaintsAdminPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<IssueStatus | ''>('');
  const [priority, setPriority] = useState<IssuePriority | ''>('');

  const filtered = MOCK_ISSUES.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.trackingNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !status || i.status === status;
    const matchesPriority = !priority || i.priority === priority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Status',
      cell: (row: typeof MOCK_ISSUES[0]) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Priority',
      cell: (row: typeof MOCK_ISSUES[0]) => <PriorityBadge priority={row.priority} size="sm" />,
    },
    { header: 'Department', accessorKey: 'departmentName' as const },
    {
      header: 'Actions',
      cell: (row: typeof MOCK_ISSUES[0]) => (
        <Link
          href={`/issues/${row.id}`}
          className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-50 transition-colors inline-block"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Master Registry</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">All System Complaints</h1>
        <p className="text-sm text-slate-600">Central complaint overview across all municipal departments.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tracking number or complaint title..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as IssueStatus | '')}
            className="h-11 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="InProgress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as IssuePriority | '')}
            className="h-11 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
      </div>

      <DataTable columns={columns} data={filtered} keyExtractor={(i) => i.id} />
    </div>
  );
}
