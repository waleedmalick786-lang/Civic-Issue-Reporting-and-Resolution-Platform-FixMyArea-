'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { issueService, formatImageUrl } from '@/services/issueService';
import { Issue } from '@/types';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { IssueTimeline } from '@/components/issues/IssueTimeline';
import { IssueCommentSection } from '@/components/issues/IssueCommentSection';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { MapPin, Calendar, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function MyReportDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const issueId = params?.id as string;

  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIssue = useCallback(async () => {
    if (!issueId) return;
    try {
      setLoading(true);
      setError(null);
      const fetched = await issueService.getIssueById(issueId);
      setIssue(fetched ?? null);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setIssue(null);
      } else {
        setError(err?.response?.data?.message || 'Unable to load complaint details.');
      }
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  if (loading && !issue) {
    return <LoadingSpinner label="Loading Report Details..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Reports
        </button>
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadIssue}
            className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Reports
        </button>
        <EmptyState title="Report Not Found" description="The requested issue report could not be located." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Reports
      </button>

      {/* Top Banner */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 font-mono">
              {issue.trackingNumber}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-semibold text-slate-500">{issue.category}</span>
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={issue.priority} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">{issue.title}</h1>

          <div className="flex flex-wrap items-center text-xs text-slate-500 gap-4">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              {issue.address}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              Reported on {issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Reported Images</h3>
            {issue.images && issue.images.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {issue.images.map((img, idx) => (
                  <div key={idx} className="h-56 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img src={formatImageUrl(img)} alt={`Issue image ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No photos were attached to this report.</p>
            )}
            <p className="text-sm text-slate-700 leading-relaxed pt-2">{issue.description}</p>
          </div>

          {issue.evidence && (
            <div className="bg-[#202328] border border-emerald-500/30 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
                <ShieldCheck className="w-5 h-5" />
                <span>Resolution Evidence & Proof</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {issue.evidence.beforeImageUrl && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-400">Before</span>
                    <img src={formatImageUrl(issue.evidence.beforeImageUrl)} alt="Before" className="w-full h-44 object-cover rounded-xl border border-slate-200" />
                  </div>
                )}
                {issue.evidence.afterImageUrl && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-emerald-400">After (Resolved)</span>
                    <img src={formatImageUrl(issue.evidence.afterImageUrl)} alt="After" className="w-full h-44 object-cover rounded-xl border border-emerald-500/40" />
                  </div>
                )}
              </div>
              {issue.evidence.notes && <p className="text-sm text-slate-600">{issue.evidence.notes}</p>}
            </div>
          )}

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Progress Timeline</h3>
            <IssueTimeline events={issue.timeline || []} />
          </div>

          <IssueCommentSection
            issueId={issue.id}
            comments={issue.comments || []}
          />
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Location Map</h3>
            <LeafletMap issues={[issue]} height="260px" zoom={15} />
            <p className="text-xs text-slate-600">{issue.address}</p>
            {issue.landmark && <p className="text-xs text-slate-500">Landmark: {issue.landmark}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
