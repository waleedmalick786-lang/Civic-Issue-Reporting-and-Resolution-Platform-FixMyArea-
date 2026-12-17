'use client';

import React, { useState } from 'react';
import { MOCK_ISSUES } from '@/mock-data';
import { ISSUE_CATEGORIES } from '@/constants';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { IssueCard } from '@/components/issues/IssueCard';
import { IssueStatus } from '@/types';
import { MapPin, Filter } from 'lucide-react';

export default function NearbyIssuesPage() {
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<IssueStatus | ''>('');

  const filtered = MOCK_ISSUES.filter((issue) => {
    const matchesCat = !category || issue.category === category;
    const matchesStatus = !status || issue.status === status;
    return matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Geo-Location Hub</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Nearby Community Issues Map</h1>
        <p className="text-sm text-slate-600">Discover active issues near your location and support community upvotes.</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Filter className="w-4 h-4 text-teal-600" /> Filter Map Pins:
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
          <option value="InProgress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Main Map */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <LeafletMap issues={filtered} height="500px" zoom={13} />
      </div>

      {/* List below map */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">Reported Issues ({filtered.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </div>
    </div>
  );
}
