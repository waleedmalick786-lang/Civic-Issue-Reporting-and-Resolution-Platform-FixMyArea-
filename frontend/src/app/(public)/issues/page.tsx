'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { issueService } from '@/services/issueService';
import { categoryService } from '@/services/categoryService';
import { IssueCard } from '@/components/issues/IssueCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Search, Map, Grid } from 'lucide-react';
import { Issue, IssueStatus, IssueCategory } from '@/types';

function PublicIssuesInner() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams?.get('category') || '';

  const [issuesList, setIssuesList] = useState<Issue[]>([]);
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | ''>('');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  useEffect(() => {
    categoryService
      .getCategories()
      .then(setCategories)
      .catch(() => {
        // Keep category filter optional if categories fail to load
      });
  }, []);

  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await issueService.getIssues({
        category: selectedCategory || undefined,
        status: selectedStatus || undefined,
        search: search || undefined,
      });
      setIssuesList(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load public issues.');
      setIssuesList([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedStatus, search]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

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
            {categories.map((c) => (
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

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchIssues}
            className="px-3 py-1.5 rounded-lg bg-rose-600 border border-rose-600 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Content View */}
      {loading ? (
        <LoadingSpinner label="Loading Public Issues Registry..." />
      ) : !error && issuesList.length === 0 ? (
        <EmptyState title="No Issues Found" description="No reported issues match your current filter or search query." />
      ) : !error && viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {issuesList.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      ) : !error ? (
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <LeafletMap issues={issuesList} height="600px" />
        </div>
      ) : null}
    </div>
  );
}

export default function PublicIssuesPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Public Issues Registry..." />}>
      <PublicIssuesInner />
    </Suspense>
  );
}
