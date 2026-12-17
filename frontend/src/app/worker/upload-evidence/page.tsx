'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_ISSUES } from '@/mock-data';
import { Textarea, Button } from '@/components/forms/FormControls';
import { ImageFilePicker } from '@/components/forms/ImageFilePicker';
import { useIssues } from '@/context/IssueContext';
import { useToast } from '@/context/ToastContext';
import { ShieldCheck } from 'lucide-react';

export default function UploadEvidencePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { issues, submitWorkerEvidence } = useIssues();
  const task = issues[0] || MOCK_ISSUES[0];

  const [beforeImages, setBeforeImages] = useState<string[]>([
    task.images[0] || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600',
  ]);
  const [afterImages, setAfterImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1578991624414-276ef23a534f?w=600',
  ]);
  const [notes, setNotes] = useState('Re-asphalted 4sqm section, compacted surface, and cleared debris.');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beforeImages.length || !afterImages.length) {
      showToast('Please provide both before and after photo proof.', 'warning');
      return;
    }

    setLoading(true);

    submitWorkerEvidence(task.id, {
      beforeImageUrl: beforeImages[0],
      afterImageUrl: afterImages[0],
      notes,
      uploadedAt: new Date().toLocaleString(),
      uploadedBy: task.assignedWorkerName || 'Field Worker',
    });

    showToast('Completion evidence submitted! Complaint marked as Resolved.', 'success');
    router.push('/worker/history');
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Verification Proof</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Upload Completion Evidence</h1>
        <p className="text-sm text-slate-600">Attach before-and-after photo proof for task {task.trackingNumber}.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <ImageFilePicker
              label="Before Work Photo *"
              images={beforeImages}
              onChange={(imgs) => setBeforeImages(imgs)}
              maxFiles={1}
              multiple={false}
            />
          </div>

          <div>
            <ImageFilePicker
              label="After Repair Photo *"
              images={afterImages}
              onChange={(imgs) => setAfterImages(imgs)}
              maxFiles={1}
              multiple={false}
            />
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

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={loading} icon={<ShieldCheck className="w-5 h-5" />}>
          Submit Evidence & Mark Completed
        </Button>
      </form>
    </div>
  );
}
