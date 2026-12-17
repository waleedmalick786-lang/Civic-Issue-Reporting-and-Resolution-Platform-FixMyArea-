import { IssueCategory, IssuePriority, IssueStatus } from '@/types';

export const APP_NAME = 'FixMyArea';
export const APP_TAGLINE = 'Report It. Track It. Fix It.';

// Configurable regional map initial center (Rawalpindi / Islamabad region default)
export const DEFAULT_MAP_CENTER = {
  lat: Number(process.env.NEXT_PUBLIC_DEFAULT_MAP_LAT) || 33.5970,
  lng: Number(process.env.NEXT_PUBLIC_DEFAULT_MAP_LNG) || 73.0479,
  zoom: Number(process.env.NEXT_PUBLIC_DEFAULT_MAP_ZOOM) || 13,
};

export const ISSUE_CATEGORIES: IssueCategory[] = [
  { id: 'cat-1', name: 'Roads & Potholes', description: 'Damaged roads, potholes, broken sidewalks', iconName: 'Construction', color: '#1E293B' },
  { id: 'cat-2', name: 'Garbage & Waste', description: 'Uncollected garbage, illegal dumping, waste overflowing', iconName: 'Trash2', color: '#334155' },
  { id: 'cat-3', name: 'Street Lighting', description: 'Broken streetlights, unlit dark spots', iconName: 'Lightbulb', color: '#475569' },
  { id: 'cat-4', name: 'Water & Drainage', description: 'Pipeline leakages, clogged drains, sewage overflows', iconName: 'Droplets', color: '#1F2937' },
  { id: 'cat-5', name: 'Public Infrastructure', description: 'Damaged benches, bus stops, traffic signals', iconName: 'Building2', color: '#374151' },
  { id: 'cat-6', name: 'Parks & Trees', description: 'Fallen trees, overgrown foliage, damaged park equipment', iconName: 'Trees', color: '#4B5563' },
];

export const STATUS_CONFIG: Record<IssueStatus, { label: string; colorClass: string; bgClass: string; borderClass: string }> = {
  Pending: { label: 'Pending', colorClass: 'text-slate-800', bgClass: 'bg-slate-100', borderClass: 'border-slate-300' },
  UnderReview: { label: 'Under Review', colorClass: 'text-slate-900', bgClass: 'bg-slate-200', borderClass: 'border-slate-300' },
  Assigned: { label: 'Worker Assigned', colorClass: 'text-zinc-800', bgClass: 'bg-zinc-100', borderClass: 'border-zinc-300' },
  InProgress: { label: 'In Progress', colorClass: 'text-slate-900', bgClass: 'bg-slate-200', borderClass: 'border-slate-400' },
  Resolved: { label: 'Resolved', colorClass: 'text-slate-900', bgClass: 'bg-slate-200', borderClass: 'border-slate-400' },
  Rejected: { label: 'Rejected', colorClass: 'text-rose-700', bgClass: 'bg-rose-50', borderClass: 'border-rose-200' },
};

export const PRIORITY_CONFIG: Record<IssuePriority, { label: string; colorClass: string; bgClass: string }> = {
  Low: { label: 'Low', colorClass: 'text-slate-600', bgClass: 'bg-slate-100' },
  Medium: { label: 'Medium', colorClass: 'text-slate-800', bgClass: 'bg-slate-200' },
  High: { label: 'High', colorClass: 'text-zinc-900', bgClass: 'bg-zinc-200' },
  Critical: { label: 'Critical', colorClass: 'text-white', bgClass: 'bg-slate-900' },
};
