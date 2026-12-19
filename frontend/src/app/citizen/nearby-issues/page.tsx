'use client';

import React, { useState, useEffect } from 'react';
import { issueService, IssueDto } from '@/services/issueService';
import { ISSUE_CATEGORIES } from '@/constants';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { IssueCard } from '@/components/issues/IssueCard';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { IssueStatus } from '@/types';
import { Filter } from 'lucide-react';

export default function NearbyIssuesPage() {
  const [issues, setIssues] = useState<IssueDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<IssueStatus | ''>('');

  useEffect(() => {
    async function loadIssues() {
      try {
        setLoading(true);
        setError(null);
        const data = await issueService.getIssues();
        setIssues(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Unable to load community issues.');
      } finally {
        setLoading(false);
      }
    }
    loadIssues();
  }, []);

  const filtered = issues.filter((issue) => {
    const matchesCat = !category || issue.category === category;
    const matchesStatus = !status || issue.status === status;
    return matchesCat && matchesStatus;
  });

  if (loading) {
    return <LoadingSpinner label="Loading Nearby Issues Map..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Geo-Location Hub</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Nearby Community Issues Map</h1>
        <p className="text-sm text-slate-600">Discover active issues near your location and support community upvotes.</p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Filter className="w-4 h-4 text-teal-700" /> Filter Map Pins:
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="">All Categories</option>
          {ISSUE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as IssueStatus | '')}
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="UnderReview">Under Review</option>
          <option value="Assigned">Assigned</option>
          <option value="InProgress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Main Map */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <LeafletMap issues={filtered as any} height="500px" zoom={13} />
      </div>

      {/* List below map */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">Reported Issues ({filtered.length})</h3>
        {filtered.length === 0 ? (
          <EmptyState title="No Matching Issues" description="Try adjusting the category or status filter." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((issue) => (
              <IssueCard key={issue.id} issue={issue as any} detailHref={`/citizen/my-reports/${issue.id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
