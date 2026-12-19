'use client';

import React, { useEffect, useState } from 'react';
import { DashboardAreaChart } from '@/components/charts/DashboardCharts';
import { useAuth } from '@/context/AuthContext';
import { dashboardService, OfficerDashboardData } from '@/services/dashboardService';
import { buildDepartmentReportPdfBlob, triggerPdfDownload } from '@/utils/pdfExport';
import { Button } from '@/components/forms/FormControls';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Download } from 'lucide-react';

export default function DepartmentReportsPage() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<OfficerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadReports() {
      try {
        setLoading(true);
        setError(null);
        const res = await dashboardService.getOfficerDashboard();
        if (active) setData(res);
      } catch (err: any) {
        if (!active) return;
        const msg = err?.response?.data?.message || 'Unable to load department performance reports.';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReports();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleDownload = () => {
    if (!data) {
      showToast('Department report data is not loaded yet.', 'error');
      return;
    }

    setExporting(true);
    try {
      const deptName = currentUser?.departmentName || 'Department';
      const safeDeptSlug = deptName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const dateSlug = new Date().toISOString().split('T')[0];
      const blob = buildDepartmentReportPdfBlob(data, {
        departmentName: deptName,
        officerName: currentUser?.name || 'Department Officer',
        generatedAt: new Date(),
      });
      triggerPdfDownload(blob, `fixmyarea-${safeDeptSlug}-report-${dateSlug}.pdf`);
      showToast('Departmental monthly report exported.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to generate PDF report.', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Department Performance Reports..." />;
  }

  if (error || !data) {
    return (
      <EmptyState
        title="Unable to Load Reports"
        description={error || 'Department metrics could not be retrieved.'}
      />
    );
  }

  const activeWorkersCount = data.activeWorkers ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Department Metrics</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Department Performance Reports</h1>
          <p className="text-sm text-slate-600">Analytics, resolution volume, and SLA compliance metrics.</p>
        </div>

        <Button onClick={handleDownload} isLoading={exporting} variant="secondary" icon={<Download className="w-4 h-4" />}>
          Export PDF Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Department Complaints</span>
          <p className="text-3xl font-extrabold text-slate-900">{data.totalDepartmentIssues}</p>
          <span className="text-xs text-emerald-600 font-semibold">
            {data.resolvedIssues} resolved ({data.slaCompliancePercentage ?? 0}% within 3-day SLA)
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Avg Resolution Time</span>
          <p className="text-3xl font-extrabold text-teal-600">
            {data.averageResolutionDays != null ? `${data.averageResolutionDays.toFixed(1)} Days` : 'N/A'}
          </p>
          <span className="text-xs text-slate-500">
            {data.resolvedIssues > 0 ? 'Target: < 3.0 Days' : 'No resolved issues yet'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Active Field Workers</span>
          <p className="text-3xl font-extrabold text-navy-900">
            {activeWorkersCount} {activeWorkersCount === 1 ? 'Worker' : 'Workers'}
          </p>
          <span className="text-xs text-slate-500">{data.assignedTasks} assigned tasks</span>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-lg">Department Resolution Velocity</h3>
        <DashboardAreaChart data={data.monthlyIssueTrends} />
      </div>
    </div>
  );
}
