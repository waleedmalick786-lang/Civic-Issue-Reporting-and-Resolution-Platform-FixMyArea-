'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { feedbackService } from '@/services/feedbackService';
import { issueService } from '@/services/issueService';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Textarea, Select, Button } from '@/components/forms/FormControls';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Star, Send } from 'lucide-react';
import { CitizenFeedback, Issue } from '@/types';

export default function FeedbackPage() {
  const { showToast } = useToast();
  const { role, isInitialized } = useAuth();

  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Speed of Resolution');
  const [message, setMessage] = useState('');
  const [selectedIssueId, setSelectedIssueId] = useState('');
  const [eligibleIssues, setEligibleIssues] = useState<Issue[]>([]);
  const [totalResolvedCount, setTotalResolvedCount] = useState(0);
  const [feedbackList, setFeedbackList] = useState<CitizenFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!isInitialized) return;

    try {
      setLoading(true);
      setError(null);

      if (role === 'Citizen') {
        const myIssues = await issueService.getMyIssues();
        const resolved = myIssues.filter(
          (i) => i.status === 'Resolved' || (i.status as string) === 'Closed'
        );
        const pendingFeedback = resolved.filter((i) => i.feedbackRating == null);
        setTotalResolvedCount(resolved.length);
        setEligibleIssues(pendingFeedback);
        setSelectedIssueId(pendingFeedback.length > 0 ? pendingFeedback[0].id : '');
      } else if (role === 'SuperAdmin') {
        const adminFeedbacks = await feedbackService.getAllFeedback();
        setFeedbackList(adminFeedbacks);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Unable to load feedback data.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [isInitialized, role, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      showToast('Please enter feedback message.', 'warning');
      return;
    }

    if (!selectedIssueId) {
      showToast('Please select a resolved complaint to review.', 'warning');
      return;
    }

    setSubmitting(true);

    try {
      const created = await feedbackService.submitFeedback(selectedIssueId, {
        rating,
        category,
        feedbackText: message.trim(),
      });

      const remaining = eligibleIssues.filter((i) => i.id !== selectedIssueId);
      setEligibleIssues(remaining);
      setSelectedIssueId(remaining.length > 0 ? remaining[0].id : '');
      setFeedbackList((prev) => [created, ...prev]);
      showToast('Thank you! Resolution feedback submitted successfully.', 'success');
      setMessage('');
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || 'Failed to submit feedback. Feedback may have already been submitted.';
      showToast(errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isInitialized || loading) {
    return <LoadingSpinner label="Loading Feedback Data..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Community Voice</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Platform Feedback & Ratings</h1>
        <p className="text-sm text-slate-600">
          Share your thoughts on resolution speed, department responsiveness, and work quality.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <Button type="button" variant="outline" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {/* Citizen Feedback Form */}
      {!error && role === 'Citizen' && (
        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
          {eligibleIssues.length === 0 ? (
            <EmptyState
              title={totalResolvedCount > 0 ? 'All Resolved Complaints Reviewed' : 'No Resolved Complaints Yet'}
              description={
                totalResolvedCount > 0
                  ? 'You have already submitted feedback for all of your resolved complaints.'
                  : 'You do not have any resolved or closed complaints eligible for feedback yet.'
              }
            />
          ) : (
            <>
              <Select
                label="Select Resolved Complaint *"
                value={selectedIssueId}
                onChange={(e) => setSelectedIssueId(e.target.value)}
                options={eligibleIssues.map((i) => ({
                  value: i.id,
                  label: `${i.trackingNumber} — ${i.title}`,
                }))}
              />

              {/* Star Rating */}
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-2">Overall Rating *</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 rounded-lg text-slate-300 hover:text-amber-400 transition-colors"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <Select
                label="Feedback Category *"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'Speed of Resolution', label: 'Speed of Resolution' },
                  { value: 'User Interface', label: 'User Interface & Usability' },
                  { value: 'Department Response', label: 'Department Officer Responsiveness' },
                  { value: 'Field Work Quality', label: 'Field Worker Work Quality' },
                  { value: 'Other Suggestions', label: 'Other Suggestions' },
                ]}
              />

              <Textarea
                label="Detailed Feedback *"
                rows={4}
                placeholder="Tell us what worked well or what we can improve..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />

              <Button type="submit" variant="primary" icon={<Send className="w-4 h-4" />} isLoading={submitting}>
                Submit Feedback
              </Button>
            </>
          )}
        </form>
      )}

      {/* SuperAdmin Feedback List */}
      {!error && role === 'SuperAdmin' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-lg">System Feedback Submissions</h3>
          {feedbackList.length === 0 ? (
            <EmptyState
              title="No Feedback Submitted"
              description="No citizen feedback records currently exist in the database."
            />
          ) : (
            <div className="space-y-3">
              {feedbackList.map((fb) => (
                <div key={fb.id} className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{fb.citizenName}</span>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < fb.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md inline-block">
                    {fb.category}
                  </span>
                  <p className="text-xs text-slate-600">{fb.feedbackText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
