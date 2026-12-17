'use client';

import React, { useState } from 'react';
import { IssueComment } from '@/types';
import { Send, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface IssueCommentSectionProps {
  comments: IssueComment[];
  onAddComment?: (text: string) => void;
}

export const IssueCommentSection: React.FC<IssueCommentSectionProps> = ({ comments, onAddComment }) => {
  const [newComment, setNewComment] = useState('');
  const { currentUser, role } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (onAddComment) {
      onAddComment(newComment.trim());
    }
    showToast('Comment posted successfully (Demo Mode)', 'success');
    setNewComment('');
  };

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-slate-900 text-lg">Discussion & Updates ({comments.length})</h3>

      {/* Comment List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No comments yet. Be the first to leave a comment.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-navy-900/10 text-navy-900 flex items-center justify-center font-bold text-xs shrink-0">
                {c.authorName[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{c.authorName}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-teal-100 text-teal-800">
                      {c.authorRole}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{c.createdAt}</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{c.comment}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={`Add a public comment as ${currentUser?.name || 'Citizen'}...`}
          className="flex-1 h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-teal-500 bg-white"
        />
        <button
          type="submit"
          disabled={!newComment.trim()}
          className="h-11 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>Post</span>
        </button>
      </form>
    </div>
  );
};
