'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ISSUE_CATEGORIES, DEFAULT_MAP_CENTER } from '@/constants';
import { Input, Textarea, Select, Button } from '@/components/forms/FormControls';
import { ImageFilePicker } from '@/components/forms/ImageFilePicker';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { issueService } from '@/services/issueService';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { MapPin } from 'lucide-react';
import { useIssues } from '@/context/IssueContext';

export default function ReportIssuePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { addIssue: addContextIssue } = useIssues();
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
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  const handleLocationSelect = (selectedLat: number, selectedLng: number) => {
    setLat(selectedLat);
    setLng(selectedLng);
    setAddress(`Lat: ${selectedLat.toFixed(4)}, Lng: ${selectedLng.toFixed(4)} (Sector 4, Central Ward)`);
    showToast('Location coordinates updated!', 'info');
  };

  const handleImagePickerChange = (updatedImages: string[], files?: File[]) => {
    setImages(updatedImages);
    if (files && files.length > 0) {
      setSelectedFiles(files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    setLoading(true);
    const categoryObj = ISSUE_CATEGORIES.find((c) => String(c.id) === String(categoryId));
    const categoryName = categoryObj?.name || 'General';
    const catIdNum = typeof categoryId === 'number' ? categoryId : parseInt(String(categoryId).replace('cat-', '')) || 1;

    try {
      let created;

      // If user selected File objects, use multipart/form-data POST /api/issues/upload
      if (selectedFiles && selectedFiles.length > 0) {
        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('categoryId', String(catIdNum));
        formData.append('latitude', String(lat));
        formData.append('longitude', String(lng));
        formData.append('address', address.trim());
        if (landmark.trim()) formData.append('landmark', landmark.trim());

        selectedFiles.forEach((file) => {
          formData.append('imageFiles', file);
        });

        created = await issueService.createIssueWithUpload(formData);
      } else {
        // Submit via JSON with Base64 or image URLs
        created = await issueService.createIssue({
          title: title.trim(),
          description: description.trim(),
          category: categoryName,
          categoryId: catIdNum,
          latitude: lat,
          longitude: lng,
          address: address.trim(),
          landmark: landmark.trim() || undefined,
          images,
          base64Images: images.filter((img) => img.startsWith('data:')),
        });
      }

      // Also sync to local IssueContext for immediate UI reactivity
      addContextIssue({
        title: created.title,
        description: created.description,
        category: created.category,
        categoryId: String(created.categoryId),
        latitude: created.latitude,
        longitude: created.longitude,
        address: created.address,
        landmark: created.landmark,
        images: created.images,
        citizenId: currentUser?.id || created.citizenId,
        citizenName: currentUser?.name || created.citizenName,
        citizenEmail: currentUser?.email || created.citizenEmail,
      });

      showToast(`Complaint ${created.trackingNumber} submitted successfully!`, 'success');
      router.push(`/citizen/my-reports/${created.id}`);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to submit complaint. Please check your inputs.';
      showToast(errorMsg, 'error');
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
            options={ISSUE_CATEGORIES.map((c) => ({ value: String(c.id), label: c.name }))}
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
          onChange={handleImagePickerChange}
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
