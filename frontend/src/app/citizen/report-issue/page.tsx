'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { DEFAULT_MAP_CENTER } from '@/constants';
import { Input, Textarea, Select, Button } from '@/components/forms/FormControls';
import { ImageFilePicker } from '@/components/forms/ImageFilePicker';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { issueService } from '@/services/issueService';
import { categoryService } from '@/services/categoryService';
import { useToast } from '@/context/ToastContext';
import { IssueCategory } from '@/types';
import { MapPin, Compass } from 'lucide-react';

function ReportIssueInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('42 Main Avenue, Sector 4, Central City');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState(DEFAULT_MAP_CENTER.lat);
  const [lng, setLng] = useState(DEFAULT_MAP_CENTER.lng);
  const [images, setImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  // Restore selected coordinates & address from /citizen/select-location query params or sessionStorage
  useEffect(() => {
    const latParam = searchParams?.get('lat');
    const lngParam = searchParams?.get('lng');
    const addressParam = searchParams?.get('address');

    const parsedLat = latParam !== null ? Number(latParam) : NaN;
    const parsedLng = lngParam !== null ? Number(lngParam) : NaN;

    if (
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLng) &&
      parsedLat >= -90 &&
      parsedLat <= 90 &&
      parsedLng >= -180 &&
      parsedLng <= 180
    ) {
      setLat(parsedLat);
      setLng(parsedLng);
      if (addressParam && addressParam.trim()) {
        setAddress(addressParam.trim());
      }
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('fixmyarea_selected_location');
      }
      return;
    }

    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('fixmyarea_selected_location');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Number.isFinite(parsed?.lat) && Number.isFinite(parsed?.lng)) {
            setLat(parsed.lat);
            setLng(parsed.lng);
            if (typeof parsed.address === 'string' && parsed.address.trim()) {
              setAddress(parsed.address.trim());
            }
          }
          sessionStorage.removeItem('fixmyarea_selected_location');
        }
      } catch {
        // Ignore storage parse error
      }
    }
  }, [searchParams]);

  // Load real active issue categories from backend
  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        setLoadingCategories(true);
        setCategoryError(null);
        const list = await categoryService.getCategories();
        if (active) {
          setCategories(list);
          if (list.length > 0) {
            setCategoryId(String(list[0].id));
          }
        }
      } catch (err: any) {
        if (active) {
          setCategoryError(err?.response?.data?.message || 'Unable to load issue categories.');
        }
      } finally {
        if (active) setLoadingCategories(false);
      }
    }
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const handleLocationSelect = (selectedLat: number, selectedLng: number) => {
    setLat(selectedLat);
    setLng(selectedLng);
    setAddress(`Lat: ${selectedLat.toFixed(4)}, Lng: ${selectedLng.toFixed(4)}`);
    showToast('Location coordinates updated!', 'info');
  };

  const handleImagePickerChange = (updatedImages: string[], files?: File[]) => {
    setImages(updatedImages);
    if (files) {
      setSelectedFiles((prev) => (updatedImages.length === 0 ? [] : [...prev, ...files]));
    } else if (updatedImages.length === 0) {
      setSelectedFiles([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !categoryId) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    const catIdNum = Number(categoryId);
    if (!Number.isFinite(catIdNum) || catIdNum <= 0) {
      showToast('Please select a valid category.', 'warning');
      return;
    }

    setLoading(true);
    const categoryObj = categories.find((c) => String(c.id) === String(categoryId));
    const categoryName = categoryObj?.name || 'General';

    try {
      let created;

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
        const base64Only = images.filter((img) => img.startsWith('data:'));
        created = await issueService.createIssue({
          title: title.trim(),
          description: description.trim(),
          category: categoryName,
          categoryId: catIdNum,
          latitude: lat,
          longitude: lng,
          address: address.trim(),
          landmark: landmark.trim() || undefined,
          images: base64Only,
          base64Images: base64Only,
        });
      }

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

      {categoryError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {categoryError}
        </div>
      )}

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
            disabled={loadingCategories || categories.length === 0}
            options={
              categories.length > 0
                ? categories.map((c) => ({ value: String(c.id), label: c.name }))
                : [{ value: '', label: loadingCategories ? 'Loading categories...' : 'No categories available' }]
            }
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

        <ImageFilePicker
          label="Photo Evidence (Optional)"
          images={images}
          onChange={handleImagePickerChange}
          maxFiles={4}
        />

        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-slate-700">Click Map to Select Location *</label>
            <div className="flex items-center gap-3">
              <Link
                href="/citizen/select-location"
                className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1"
              >
                <Compass className="w-3.5 h-3.5" /> Fullscreen Map Picker
              </Link>
              <span className="text-xs font-mono text-slate-700 font-bold">
                Lat: {lat.toFixed(4)}, Lng: {lng.toFixed(4)}
              </span>
            </div>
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

        <Button
          type="submit"
          variant="primary"
          className="w-full h-12 text-base font-bold"
          isLoading={loading}
          disabled={loadingCategories || categories.length === 0}
        >
          Submit Complaint Report
        </Button>
      </form>
    </div>
  );
}

export default function ReportIssuePage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Report Form..." />}>
      <ReportIssueInner />
    </Suspense>
  );
}
