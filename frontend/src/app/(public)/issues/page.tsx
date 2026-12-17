'use client';

import React, { useState, useEffect } from 'react';
import { issueService } from '@/services/issueService';
import { ISSUE_CATEGORIES } from '@/constants';
import { IssueCard } from '@/components/issues/IssueCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Search, Map, Grid } from 'lucide-react';
import { Issue, IssueStatus } from '@/types';
import { useIssues } from '@/context/IssueContext';

export default function PublicIssuesPage() {
  const { issues: contextIssues } = useIssues();
  const [issuesList, setIssuesList] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | ''>('');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  useEffect(() => {
    async function fetchIssues() {
      try {
        setLoading(true);
        const data = await issueService.getIssues({
          category: selectedCategory || undefined,
          status: selectedStatus || undefined,
          search: search || undefined,
        });
        setIssuesList(data);
      } catch {
        // Fallback to local IssueContext if API is unreachable
        let filtered = [...contextIssues];
        if (selectedCategory) {
          filtered = filtered.filter((i) => i.category.toLowerCase().includes(selectedCategory.toLowerCase()));
        }
        if (selectedStatus) {
          filtered = filtered.filter((i) => i.status === selectedStatus);
        }
        if (search) {
          const q = search.toLowerCase();
          filtered = filtered.filter((i) => i.title.toLowerCase().includes(q) || i.trackingNumber.toLowerCase().includes(q));
        }
        setIssuesList(filtered);
      } finally {
        setLoading(false);
      }
    }

    fetchIssues();
  }, [selectedCategory, selectedStatus, search, contextIssues]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Community Directory</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Public Issues Registry</h1>
          <p className="text-sm text-slate-600">Browse, upvote, and track reported community infrastructure issues.</p>
        </div>

        {/* Grid vs Map Toggle */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'grid' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid className="w-4 h-4" />
            Grid View
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'map' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-4 h-4" />
            Map View
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, tracking ID (e.g. FMA-2026-0001)..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-11 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="">All Categories</option>
            {ISSUE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as IssueStatus | '')}
            className="h-11 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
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
      </div>

      {/* Content View */}
      {loading ? (
        <LoadingSpinner label="Loading Public Issues Registry..." />
      ) : issuesList.length === 0 ? (
        <EmptyState title="No Issues Found" description="No reported issues match your current filter or search query." />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {issuesList.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      ) : (
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <LeafletMap issues={issuesList} height="600px" />
        </div>
      )}
    </div>
  );
}
