'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_ISSUES } from '@/mock-data';
import { Textarea, Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { Camera, CheckCircle2, Upload, ShieldCheck } from 'lucide-react';

export default function UploadEvidencePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const task = MOCK_ISSUES[0];

  const [beforeImg, setBeforeImg] = useState('https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600');
  const [afterImg, setAfterImg] = useState('https://images.unsplash.com/photo-1578991624414-276ef23a534f?w=600');
  const [notes, setNotes] = useState('Re-asphalted 4sqm section, compacted surface, and cleared debris.');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      showToast('Completion evidence submitted! Complaint marked as Resolved.', 'success');
      router.push('/worker/history');
    }, 600);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Verification Proof</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Upload Completion Evidence</h1>
        <p className="text-sm text-slate-600">Attach before-and-after photo proof for task {task.trackingNumber}.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500 block">Before Work Photo *</label>
            <div className="h-44 rounded-2xl border border-slate-200 overflow-hidden relative group bg-slate-50">
              <img src={beforeImg} alt="Before" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  <Upload className="w-4 h-4" /> Replace Photo
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-teal-700 block">After Repair Photo *</label>
            <div className="h-44 rounded-2xl border-2 border-teal-500 overflow-hidden relative group bg-teal-50">
              <img src={afterImg} alt="After" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-teal-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  <Upload className="w-4 h-4" /> Replace Photo
                </span>
              </div>
            </div>
          </div>
        </div>

        <Textarea
          label="Field Work Resolution Summary *"
          rows={3}
          placeholder="Describe repairs completed and materials used..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          required
        />

        <Button type="submit" variant="secondary" className="w-full h-12 text-base font-bold" isLoading={loading} icon={<ShieldCheck className="w-5 h-5" />}>
          Submit Evidence & Mark Completed
        </Button>
      </form>
    </div>
  );
}
