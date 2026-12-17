'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useIssues } from '@/context/IssueContext';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { IssueTimeline } from '@/components/issues/IssueTimeline';
import { IssueCommentSection } from '@/components/issues/IssueCommentSection';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { MapPin, ThumbsUp, Calendar, User, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function IssueDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const issueId = params?.id as string;
  const { showToast } = useToast();
  const { issues, toggleUpvote, addComment } = useIssues();

  const issue = issues.find((i) => i.id === issueId || i.trackingNumber === issueId) || issues[0];

  const handleUpvote = () => {
    toggleUpvote(issue.id);
    showToast(issue.hasUpvoted ? 'Upvote removed' : 'Thank you for upvoting this issue!', 'success');
  };

  const handleAddComment = (commentText: string) => {
    addComment(issue.id, commentText, 'Community Resident', 'Citizen');
    showToast('Comment posted successfully!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-navy-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Issues
      </button>

      {/* Header Banner */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 font-mono">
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
          className={`px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all shrink-0 ${
            issue.hasUpvoted
              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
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
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Reported Images</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {issue.images.map((img, idx) => (
                <div key={idx} className="h-56 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img src={img} alt={`Issue image ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-lg">Issue Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{issue.description}</p>
            {issue.landmark && (
              <p className="text-xs text-slate-500 font-medium pt-2 border-t border-slate-100">
                Landmark / Reference: <span className="text-slate-800">{issue.landmark}</span>
              </p>
            )}
          </div>

          {issue.evidence && (
            <div className="bg-emerald-50/70 border border-emerald-200 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Verified Work Resolution Evidence
              </div>
              <p className="text-xs text-emerald-900">{issue.evidence.notes}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Before Work</span>
                  <div className="h-40 rounded-xl overflow-hidden border border-emerald-200">
                    <img src={issue.evidence.beforeImageUrl} alt="Before" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block mb-1">After Repair</span>
                  <div className="h-40 rounded-xl overflow-hidden border border-emerald-300">
                    <img src={issue.evidence.afterImageUrl} alt="After" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <IssueCommentSection comments={issue.comments} onAddComment={handleAddComment} />
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Map Location</h3>
            <LeafletMap issues={[issue]} height="220px" zoom={14} />
            <p className="text-xs text-slate-600 font-medium">{issue.address}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Responsible Department</h3>
            <p className="text-sm font-semibold text-teal-700">{issue.departmentName || 'Department Allocation Pending'}</p>
            {issue.assignedWorkerName && (
              <p className="text-xs text-slate-500">
                Assigned Worker: <strong className="text-slate-800">{issue.assignedWorkerName}</strong>
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Resolution Timeline</h3>
            <IssueTimeline events={issue.timeline} />
          </div>
        </div>
      </div>
    </div>
  );
}
