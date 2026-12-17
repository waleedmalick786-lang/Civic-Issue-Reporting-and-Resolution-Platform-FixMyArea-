'use client';

import React from 'react';
import { DashboardAreaChart, DashboardBarChart } from '@/components/charts/DashboardCharts';
import { Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { Download, Building2, CheckCircle2, Clock } from 'lucide-react';

export default function DepartmentReportsPage() {
  const { showToast } = useToast();

  const handleDownload = () => {
    showToast('Departmental monthly report downloaded.', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Department Metrics</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Department Performance Reports</h1>
          <p className="text-sm text-slate-600">Analytics, resolution volume, and SLA compliance metrics.</p>
        </div>

        <Button onClick={handleDownload} variant="secondary" icon={<Download className="w-4 h-4" />}>
          Export PDF Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Monthly Complaints Handled</span>
          <p className="text-3xl font-extrabold text-slate-900">420</p>
          <span className="text-xs text-emerald-600 font-semibold">92% Resolved within SLA</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Avg Response Time</span>
          <p className="text-3xl font-extrabold text-teal-600">1.8 Days</p>
          <span className="text-xs text-slate-500">Target: &lt; 3.0 Days</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Active Field Workers</span>
          <p className="text-3xl font-extrabold text-navy-900">18 Workers</p>
          <span className="text-xs text-slate-500">Fully allocated</span>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">Department Resolution Velocity</h3>
        <DashboardAreaChart />
      </div>
    </div>
  );
}
