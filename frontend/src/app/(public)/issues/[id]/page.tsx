'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { issueService, formatImageUrl } from '@/services/issueService';
import { voteService } from '@/services/voteService';
import { useAuth } from '@/context/AuthContext';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { IssueTimeline } from '@/components/issues/IssueTimeline';
import { IssueCommentSection } from '@/components/issues/IssueCommentSection';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { MapPin, ThumbsUp, Calendar, User, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { Issue } from '@/types';

export default function IssueDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const issueId = params?.id as string;
  const { showToast } = useToast();
  const { isAuthenticated, role } = useAuth();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);

  const loadIssue = useCallback(async () => {
    if (!issueId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await issueService.getIssueById(issueId);
      setIssue(data || null);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setIssue(null);
      } else {
        setError(err?.response?.data?.message || 'Unable to load issue details.');
      }
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleUpvote = async () => {
    if (!issue || voting) return;
    if (!isAuthenticated) {
      showToast('Please sign in as a citizen to upvote issues.', 'warning');
      return;
    }
    if (role && role !== 'Citizen') {
      showToast('Only citizen accounts can upvote issues.', 'info');
      return;
    }

    setVoting(true);
    try {
      if (issue.hasUpvoted) {
        const res = await voteService.removeVote(issue.id);
        setIssue((prev) =>
          prev
            ? {
                ...prev,
                upvotesCount: res.upvotesCount,
                hasUpvoted: false,
              }
            : null
        );
        showToast('Upvote removed.', 'info');
      } else {
        const res = await voteService.addVote(issue.id);
        setIssue((prev) =>
          prev
            ? {
                ...prev,
                upvotesCount: res.upvotesCount,
                hasUpvoted: true,
              }
            : null
        );
        showToast('Complaint upvoted!', 'success');
      }
    } catch (err: any) {
      if (err?.response?.status === 401) {
        showToast('Please sign in to upvote this issue.', 'warning');
      } else if (err?.response?.status === 403) {
        showToast('Only citizen accounts can upvote issues.', 'info');
      } else {
        showToast(err?.response?.data?.message || 'Failed to update upvote.', 'error');
      }
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Issue Details..." />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-4">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Issues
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
      <div className="max-w-4xl mx-auto py-12 px-4">
        <EmptyState
          title="Issue Not Found"
          description={`No complaint record found matching ID '${issueId}'.`}
          actionButton={
            <button
              onClick={() => router.push('/issues')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Issues
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Issues
      </button>

      {/* Header Banner */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
              {issue.trackingNumber}
            </span>
            <span className="text-slate-300">•</span>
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
              Reported on {issue.createdAt}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-400" />
              By {issue.citizenName}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleUpvote}
          disabled={voting}
          className={`px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all shrink-0 disabled:opacity-60 ${
            issue.hasUpvoted
              ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <ThumbsUp className={`w-4 h-4 ${issue.hasUpvoted ? 'fill-white' : ''}`} />
          <span>{issue.upvotesCount} Community Upvotes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Reported Images</h3>
            {!issue.images || issue.images.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No image evidence attached.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {issue.images.map((img, idx) => (
                  <div key={idx} className="h-56 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img src={formatImageUrl(img)} alt={`Issue image ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-lg">Issue Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{issue.description}</p>
            {issue.landmark && (
              <p className="text-xs text-slate-500 font-medium pt-2 border-t border-slate-100">
                Landmark / Reference: <span className="text-slate-800">{issue.landmark}</span>
              </p>
            )}
          </div>

          {issue.evidence && (
            <div className="bg-slate-50 border border-slate-200 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <ShieldCheck className="w-5 h-5 text-slate-700" />
                Verified Work Resolution Evidence
              </div>
              <p className="text-xs text-slate-700">{issue.evidence.notes}</p>
              <div className="grid grid-cols-2 gap-4">
                {issue.evidence.beforeImageUrl && (
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Before Work</span>
                    <div className="h-40 rounded-xl overflow-hidden border border-slate-200">
                      <img src={formatImageUrl(issue.evidence.beforeImageUrl)} alt="Before" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
                {issue.evidence.afterImageUrl && (
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-800 block mb-1">After Repair</span>
                    <div className="h-40 rounded-xl overflow-hidden border border-slate-300">
                      <img src={formatImageUrl(issue.evidence.afterImageUrl)} alt="After" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
            <IssueCommentSection issueId={issue.id} comments={issue.comments || []} />
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Map Location</h3>
            <LeafletMap issues={[issue]} height="220px" zoom={14} />
            <p className="text-xs text-slate-600 font-medium">{issue.address}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Responsible Department</h3>
            <p className="text-sm font-semibold text-slate-800">{issue.departmentName || 'Department Allocation Pending'}</p>
            {issue.assignedWorkerName && (
              <p className="text-xs text-slate-500">
                Assigned Worker: <strong className="text-slate-800">{issue.assignedWorkerName}</strong>
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Resolution Timeline</h3>
            <IssueTimeline events={issue.timeline || []} />
          </div>
        </div>
      </div>
    </div>
  );
}
