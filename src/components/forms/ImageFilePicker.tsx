'use client';

import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

interface ImageFilePickerProps {
  images: string[]; // Base64 or Object URL strings
  onChange: (images: string[], files?: File[]) => void;
  maxFiles?: number;
  label?: string;
  multiple?: boolean;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB limit
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

export const ImageFilePicker: React.FC<ImageFilePickerProps> = ({
  images,
  onChange,
  maxFiles = 4,
  label = 'Upload Photo Evidence *',
  multiple = true,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const validNewImages: string[] = [];
    const validFiles: File[] = [];

    Array.from(selectedFiles).forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        showToast(`Invalid file type "${file.name}". Only PNG, JPG, JPEG, and WEBP images are allowed.`, 'error');
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        showToast(`File "${file.name}" exceeds 5MB limit. Please select a smaller image.`, 'error');
        return;
      }

      validFiles.push(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          onChange([...images, resultStr]);
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      {label && <label className="text-sm font-semibold text-slate-700 block">{label}</label>}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/jpg, image/webp"
        multiple={multiple}
        className="hidden"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {images.map((img, idx) => (
          <div key={idx} className="relative h-28 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 group">
            <img src={img} alt={`Uploaded ${idx + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="absolute top-2 right-2 p-1.5 bg-slate-900/80 hover:bg-rose-600 text-white rounded-full transition-colors"
              title="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {images.length < maxFiles && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-28 rounded-2xl border-2 border-dashed border-slate-300 hover:border-slate-800 bg-slate-50 hover:bg-slate-100/60 flex flex-col items-center justify-center text-slate-600 transition-all p-2"
          >
            <Upload className="w-5 h-5 mb-1 text-slate-700" />
            <span className="text-xs font-semibold">Select Photo</span>
            <span className="text-[10px] text-slate-400 mt-0.5">PNG, JPG up to 5MB</span>
          </button>
        )}
      </div>
    </div>
  );
};
