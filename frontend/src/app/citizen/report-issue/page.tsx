'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ISSUE_CATEGORIES, DEFAULT_MAP_CENTER } from '@/constants';
import { Input, Textarea, Select, Button } from '@/components/forms/FormControls';
import { ImageFilePicker } from '@/components/forms/ImageFilePicker';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { useIssues } from '@/context/IssueContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { MapPin } from 'lucide-react';

export default function ReportIssuePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { addIssue } = useIssues();
  const { currentUser } = useAuth();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(ISSUE_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('42 Main Avenue, Sector 4, Central City');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState(DEFAULT_MAP_CENTER.lat);
  const [lng, setLng] = useState(DEFAULT_MAP_CENTER.lng);
  const [images, setImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600',
  ]);
  const [loading, setLoading] = useState(false);

  const handleLocationSelect = (selectedLat: number, selectedLng: number) => {
    setLat(selectedLat);
    setLng(selectedLng);
    setAddress(`Lat: ${selectedLat.toFixed(4)}, Lng: ${selectedLng.toFixed(4)} (Sector 4, Central Ward)`);
    showToast('Location coordinates updated!', 'info');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    if (images.length === 0) {
      showToast('Please select at least one photo evidence.', 'warning');
      return;
    }

    setLoading(true);
    const categoryObj = ISSUE_CATEGORIES.find((c) => c.id === categoryId);
    const category = categoryObj?.name || 'General';

    try {
      const created = addIssue({
        title,
        description,
        category,
        categoryId,
        latitude: lat,
        longitude: lng,
        address,
        landmark,
        images,
        citizenId: currentUser?.id || 'citizen-user-1',
        citizenName: currentUser?.name || 'Alex Johnson',
        citizenEmail: currentUser?.email || 'citizen@fixmyarea.com',
      });

      showToast(`Complaint ${created.trackingNumber} submitted successfully!`, 'success');
      router.push(`/citizen/my-reports/${created.id}`);
    } catch {
      showToast('Failed to submit complaint.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Complaint Filing</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Report New Civic Issue</h1>
        <p className="text-sm text-slate-600">Provide photos, description, and precise map coordinates.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
        <Input
          label="Issue Title *"
          placeholder="e.g., Deep pothole on Main Avenue"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Select
            label="Category *"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={ISSUE_CATEGORIES.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            label="Landmark / Reference Point (Optional)"
            placeholder="e.g., Near Gate 2 Metro Station"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
          />
        </div>

        <Textarea
          label="Detailed Description *"
          rows={4}
          placeholder="Describe the issue size, severity, and any hazards..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        {/* Real File Input with Preview */}
        <ImageFilePicker
          label="Photo Evidence *"
          images={images}
          onChange={(updatedImages) => setImages(updatedImages)}
          maxFiles={4}
        />

        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Click Map to Select Location *</label>
            <span className="text-xs font-mono text-slate-700 font-bold">
              Lat: {lat.toFixed(4)}, Lng: {lng.toFixed(4)}
            </span>
          </div>

          <LeafletMap selectedLocation={{ lat, lng }} onSelectLocation={handleLocationSelect} height="320px" />

          <Input
            label="Location Address *"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            icon={<MapPin className="w-4 h-4 text-slate-600" />}
            required
          />
        </div>

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={loading}>
          Submit Complaint Report
        </Button>
      </form>
    </div>
  );
}
