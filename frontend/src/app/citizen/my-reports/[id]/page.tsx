'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useIssues } from '@/context/IssueContext';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { IssueTimeline } from '@/components/issues/IssueTimeline';
import { IssueCommentSection } from '@/components/issues/IssueCommentSection';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { MapPin, Calendar, ArrowLeft, ShieldCheck, RotateCcw } from 'lucide-react';

export default function MyReportDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const issueId = params?.id as string;
  const { showToast } = useToast();
  const { issues, updateIssueStatus, addComment } = useIssues();

  const issue = issues.find((i) => i.id === issueId || i.trackingNumber === issueId) || issues[0];

  const handleReopen = () => {
    updateIssueStatus(issue.id, 'Pending', 'Reopened by citizen.');
    showToast('Complaint reopened for department review.', 'warning');
  };

  const handleAddComment = (commentText: string) => {
    addComment(issue.id, commentText, issue.citizenName, 'Citizen');
    showToast('Comment posted.', 'success');
  };

  return (
    <div className="space-y-8">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-navy-900 transition-colors"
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
          </div>
        </div>

        {issue.status === 'Resolved' && (
          <Button onClick={handleReopen} variant="outline" icon={<RotateCcw className="w-4 h-4 text-rose-500" />}>
            Reopen Complaint
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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

          {issue.evidence && (
            <div className="bg-emerald-50/80 border border-emerald-200 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Field Worker Completion Evidence
              </div>
              <p className="text-xs text-emerald-900">{issue.evidence.notes}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Before Work</span>
                  <div className="h-36 rounded-xl overflow-hidden border border-emerald-200">
                    <img src={issue.evidence.beforeImageUrl} alt="Before" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block mb-1">After Work</span>
                  <div className="h-36 rounded-xl overflow-hidden border border-emerald-300">
                    <img src={issue.evidence.afterImageUrl} alt="After" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-lg">Issue Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{issue.description}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <IssueCommentSection issueId={issue.id} comments={issue.comments} onAddComment={handleAddComment} />
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-base">Map Location</h3>
            <LeafletMap issues={[issue]} height="220px" zoom={14} />
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Progress Timeline</h3>
            <IssueTimeline events={issue.timeline} />
          </div>
        </div>
      </div>
    </div>
  );
}
