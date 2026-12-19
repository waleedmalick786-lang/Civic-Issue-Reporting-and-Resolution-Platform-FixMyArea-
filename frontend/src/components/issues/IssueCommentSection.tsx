'use client';

import React, { useState, useEffect } from 'react';
import { IssueComment } from '@/types';
import { Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { commentService } from '@/services/commentService';

interface IssueCommentSectionProps {
  issueId: string;
  comments?: IssueComment[];
  initialComments?: IssueComment[];
  onAddComment?: (text: string) => void;
}

export const IssueCommentSection: React.FC<IssueCommentSectionProps> = ({
  issueId,
  comments: propComments,
  initialComments = [],
  onAddComment,
}) => {
  const [comments, setComments] = useState<IssueComment[]>(propComments || initialComments);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function loadComments() {
      if (!issueId) return;
      try {
        setLoadingComments(true);
        setLoadError(null);
        const data = await commentService.getComments(issueId);
        if (active) {
          setComments(data || []);
        }
      } catch (err: any) {
        if (active) {
          setLoadError(err?.response?.data?.message || 'Unable to load comments.');
        }
      } finally {
        if (active) setLoadingComments(false);
      }
    }

    loadComments();
    return () => {
      active = false;
    };
  }, [issueId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    if (!isAuthenticated) {
      showToast('Please log in to post comments.', 'warning');
      return;
    }

    setSubmitting(true);

    try {
      const text = newComment.trim();
      const created = await commentService.addComment(issueId, text);
      setComments((prev) => [created, ...prev]);
      showToast('Comment posted successfully!', 'success');
      setNewComment('');
      if (onAddComment) onAddComment(text);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to post comment.';
      showToast(errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-slate-900 text-lg">Discussion & Updates ({comments.length})</h3>

      {loadError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {loadError}
        </div>
      )}

      {/* Comment List */}
      <div className="space-y-4">
        {loadingComments ? (
          <p className="text-sm text-slate-500">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No comments yet. Be the first to leave a comment.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {(c.authorName || 'U')[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{c.authorName}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-200 text-slate-800">
                      {c.authorRole}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{c.comment || (c as any).commentText}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Comment Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={`Add a public comment as ${currentUser?.name || 'Citizen'}...`}
            className="flex-1 h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-slate-800 bg-white"
          />
          <button
            type="submit"
            disabled={!newComment.trim() || submitting}
            className="h-11 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Post</span>
          </button>
        </form>
      ) : (
        <div className="p-4 rounded-xl bg-slate-100 text-xs text-slate-600">
          Please <a href="/login" className="font-bold text-slate-900 underline">Sign In</a> to participate in complaint discussions.
        </div>
      )}
    </div>
  );
};
