'use client';

import React from 'react';
import { DashboardAreaChart, DashboardBarChart, DashboardPieChart } from '@/components/charts/DashboardCharts';
import { Button } from '@/components/forms/FormControls';
import { useToast } from '@/context/ToastContext';
import { Download, BarChart3, TrendingUp, ShieldCheck } from 'lucide-react';

export default function AnalyticsReportsPage() {
  const { showToast } = useToast();

  const handleExport = () => {
    showToast('Analytics summary report downloaded (CSV/PDF).', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Performance Intelligence</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Analytics & System Reports</h1>
          <p className="text-sm text-slate-600">Comprehensive municipal data analytics and resolution performance metrics.</p>
        </div>

        <Button onClick={handleExport} variant="secondary" icon={<Download className="w-4 h-4" />}>
          Export System PDF Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-lg">Monthly Issue Volume vs Resolution</h3>
          <DashboardAreaChart />
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-lg">Complaints Distribution by Category</h3>
          <DashboardBarChart />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Resolution Status Breakdown</h3>
          <DashboardPieChart />
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Key Performance Indicators (KPIs)</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-teal-50 border border-teal-100 space-y-1">
              <span className="text-xs text-teal-700 font-bold uppercase">Average Resolution SLA</span>
              <p className="text-2xl font-bold text-slate-900">2.4 Days</p>
              <p className="text-xs text-emerald-600 font-semibold">↑ 18% improvement vs last month</p>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 space-y-1">
              <span className="text-xs text-indigo-700 font-bold uppercase">Citizen Satisfaction Rate</span>
              <p className="text-2xl font-bold text-slate-900">94.2%</p>
              <p className="text-xs text-emerald-600 font-semibold">Based on 1,420 feedback ratings</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
