import React from 'react';
import Link from 'next/link';
import { Issue } from '@/types';
import { StatusBadge, PriorityBadge } from '../common/StatusBadge';
import { MapPin, ThumbsUp, ArrowRight, MessageCircle } from 'lucide-react';
import { useIssues } from '@/context/IssueContext';
import { useToast } from '@/context/ToastContext';

interface IssueCardProps {
  issue: Issue;
  detailHref?: string;
  onUpvoteToggle?: () => void;
}

export const IssueCard: React.FC<IssueCardProps> = ({ issue, detailHref, onUpvoteToggle }) => {
  const { showToast } = useToast();
  const { toggleUpvote } = useIssues();
  const href = detailHref || `/issues/${issue.id}`;

  const handleUpvote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleUpvote(issue.id);
    showToast(issue.hasUpvoted ? 'Upvote removed' : 'Issue upvoted!', 'success');
    if (onUpvoteToggle) onUpvoteToggle();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col group">
      {/* Card Image */}
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
        <img
          src={issue.images[0] || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600'}
          alt={issue.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <StatusBadge status={issue.status} size="sm" />
          <PriorityBadge priority={issue.priority} size="sm" />
        </div>
        <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-xs text-white text-[11px] font-mono px-2.5 py-1 rounded-lg border border-slate-700">
          {issue.trackingNumber}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{issue.category}</span>
          <h3 className="font-bold text-slate-900 text-base mt-1 line-clamp-1 group-hover:text-slate-600 transition-colors">
            {issue.title}
          </h3>
          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">{issue.description}</p>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3">
          <div className="flex items-center text-xs text-slate-500 gap-1.5 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{issue.address}</span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <button
                onClick={handleUpvote}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
                  issue.hasUpvoted
                    ? 'bg-slate-900 border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${issue.hasUpvoted ? 'fill-white' : ''}`} />
                <span>{issue.upvotesCount}</span>
              </button>
              <div className="flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>{issue.comments.length}</span>
              </div>
            </div>

            <Link
              href={href}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 hover:text-slate-600"
            >
              Details
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
