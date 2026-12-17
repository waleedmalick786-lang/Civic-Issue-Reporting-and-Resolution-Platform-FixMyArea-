'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_ISSUES } from '@/mock-data';
import { IssueCard } from '@/components/issues/IssueCard';
import { PlusCircle, Search, Filter } from 'lucide-react';
import { IssueStatus } from '@/types';

export default function MyReportsPage() {
  const [statusFilter, setStatusFilter] = useState<IssueStatus | ''>('');
  const [search, setSearch] = useState('');

  const myIssues = MOCK_ISSUES.filter((issue) => {
    const matchesStatus = !statusFilter || issue.status === statusFilter;
    const matchesSearch =
      issue.title.toLowerCase().includes(search.toLowerCase()) ||
      issue.trackingNumber.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Citizen Portal</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">My Submitted Reports</h1>
          <p className="text-sm text-slate-600">Track and manage complaints filed from your account.</p>
        </div>

        <Link
          href="/citizen/report-issue"
          className="h-11 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report New Issue
        </Link>
      </div>

      {/* Search & Filter bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or complaint ID..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as IssueStatus | '')}
          className="h-11 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white w-full sm:w-auto"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="InProgress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myIssues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} detailHref={`/citizen/my-reports/${issue.id}`} />
        ))}
      </div>
    </div>
  );
}
