'use client';

import React, { useState } from 'react';
import { useToast } from '@/context/ToastContext';
import { MOCK_FEEDBACK } from '@/mock-data';
import { Textarea, Select, Button } from '@/components/forms/FormControls';
import { Star, MessageSquare, Send } from 'lucide-react';

export default function FeedbackPage() {
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Speed of Resolution');
  const [message, setMessage] = useState('');
  const [feedbackList, setFeedbackList] = useState(MOCK_FEEDBACK);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newItem = {
      id: `fb-${Date.now()}`,
      citizenName: 'Alex Johnson',
      rating,
      category,
      feedbackText: message.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };

    setFeedbackList([newItem, ...feedbackList]);
    showToast('Thank you! Your feedback has been submitted.', 'success');
    setMessage('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Community Voice</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Platform Feedback & Ratings</h1>
        <p className="text-sm text-slate-600">Share your thoughts on resolution speed, department responsiveness, and app usability.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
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

        <Button type="submit" variant="secondary" icon={<Send className="w-4 h-4" />}>
          Submit Feedback
        </Button>
      </form>

      {/* Community Ratings List */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">Recent Community Ratings</h3>
        <div className="space-y-3">
          {feedbackList.map((fb) => (
            <div key={fb.id} className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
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
              <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md inline-block">
                {fb.category}
              </span>
              <p className="text-xs text-slate-600">{fb.feedbackText}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
