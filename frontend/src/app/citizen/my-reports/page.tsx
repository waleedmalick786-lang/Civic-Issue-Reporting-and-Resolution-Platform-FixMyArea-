'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { issueService } from '@/services/issueService';
import { IssueCard } from '@/components/issues/IssueCard';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { PlusCircle, Search } from 'lucide-react';
import { Issue, IssueStatus } from '@/types';
import { useIssues } from '@/context/IssueContext';

export default function MyReportsPage() {
  const { issues: contextIssues } = useIssues();
  const [reports, setReports] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<IssueStatus | ''>('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadMyReports() {
      try {
        setLoading(true);
        const data = await issueService.getMyIssues();
        setReports(data);
      } catch {
        // Fallback to local IssueContext if API is offline
        setReports(contextIssues);
      } finally {
        setLoading(false);
      }
    }

    loadMyReports();
  }, [contextIssues]);

  const filtered = reports.filter((issue) => {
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
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Citizen Portal</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">My Submitted Reports</h1>
          <p className="text-sm text-slate-600">Track and manage complaints filed from your account.</p>
        </div>

        <Link
          href="/citizen/report-issue"
          className="h-11 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report New Issue
        </Link>
      </div>

      {/* Search & Filter bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or complaint ID (e.g. FMA-2026-0001)..."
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
          <option value="UnderReview">Under Review</option>
          <option value="Assigned">Worker Assigned</option>
          <option value="InProgress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <LoadingSpinner label="Loading Your Reports..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Complaint Reports Found"
          description="You have no submitted reports matching your search query or filter."
          actionButton={
            <Link
              href="/citizen/report-issue"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs inline-flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Report New Issue
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((issue) => (
            <IssueCard key={issue.id} issue={issue} detailHref={`/citizen/my-reports/${issue.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
