'use client';

import React, { useEffect, useState } from 'react';
import { DashboardAreaChart, DashboardBarChart, DashboardPieChart } from '@/components/charts/DashboardCharts';
import { useAuth } from '@/context/AuthContext';
import { dashboardService, AdminDashboardData } from '@/services/dashboardService';
import { buildAdminAnalyticsPdfBlob, triggerPdfDownload } from '@/utils/pdfExport';
import { Button } from '@/components/forms/FormControls';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Download } from 'lucide-react';

export default function AnalyticsReportsPage() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await dashboardService.getAdminDashboard();
        setData(res);
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Unable to load analytics data.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, [showToast]);

  const handleExport = () => {
    if (!data) {
      showToast('Analytics data is not loaded yet.', 'error');
      return;
    }

    setExporting(true);
    try {
      const dateSlug = new Date().toISOString().split('T')[0];
      const blob = buildAdminAnalyticsPdfBlob(data, {
        adminName: currentUser?.name || 'SuperAdmin',
        generatedAt: new Date(),
      });
      triggerPdfDownload(blob, `fixmyarea-system-analytics-${dateSlug}.pdf`);
      showToast('Analytics summary report exported.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to generate analytics PDF report.', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading System Analytics..." />;
  }

  const totalIssues = data?.totalIssues ?? 0;
  const resolvedIssues = data?.resolvedIssues ?? 0;
  const resolutionRate = totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D49B54]">Performance Intelligence</span>
          <h1 className="text-3xl font-extrabold text-[#F2F0EC] mt-1">Analytics & System Reports</h1>
          <p className="text-sm text-[#A0A5AE]">Comprehensive municipal data analytics and resolution performance metrics.</p>
        </div>

        <Button onClick={handleExport} isLoading={exporting} variant="primary" icon={<Download className="w-4 h-4" />}>
          Export Summary Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#181A1E] p-6 rounded-3xl border border-[#2A2D33] shadow-xs space-y-4">
          <h3 className="font-bold text-[#F2F0EC] text-lg">Monthly Issue Volume vs Resolution</h3>
          <DashboardAreaChart data={data?.monthlyIssueTrends} />
        </div>

        <div className="bg-[#181A1E] p-6 rounded-3xl border border-[#2A2D33] shadow-xs space-y-4">
          <h3 className="font-bold text-[#F2F0EC] text-lg">Complaints Distribution by Category</h3>
          <DashboardBarChart data={data?.categoryBreakdown} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#181A1E] p-6 rounded-3xl border border-[#2A2D33] shadow-xs space-y-4">
          <h3 className="font-bold text-[#F2F0EC] text-base">Resolution Status Breakdown</h3>
          <DashboardPieChart data={data?.statusDistribution} />
        </div>

        <div className="md:col-span-2 bg-[#181A1E] p-6 rounded-3xl border border-[#2A2D33] shadow-xs space-y-4">
          <h3 className="font-bold text-[#F2F0EC] text-base">Key Performance Indicators (KPIs)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#202328] border border-[#2E323A] space-y-1.5">
              <span className="text-xs text-[#D49B54] font-bold uppercase tracking-wider">Platform Resolution Rate</span>
              <p className="text-3xl font-extrabold text-[#F2F0EC]">{resolutionRate}%</p>
              <p className="text-xs text-emerald-400 font-semibold">
                {resolvedIssues} of {totalIssues} total reported issues resolved
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#202328] border border-[#2E323A] space-y-1.5">
              <span className="text-xs text-[#C93B3B] font-bold uppercase tracking-wider">Active Workforce & Departments</span>
              <p className="text-3xl font-extrabold text-[#F2F0EC]">
                {(data?.totalDepartmentOfficers ?? 0) + (data?.totalFieldWorkers ?? 0)}
              </p>
              <p className="text-xs text-[#A0A5AE] font-semibold">
                Across {data?.totalDepartments ?? 0} municipal departments
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
