'use client';

import React from 'react';
import Link from 'next/link';
import { MOCK_SYSTEM_METRICS, MOCK_ISSUES } from '@/mock-data';
import { StatCard } from '@/components/common/StatCard';
import { DashboardAreaChart, DashboardPieChart } from '@/components/charts/DashboardCharts';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Users, FileText, Clock, CheckCircle2, Building2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function AdminDashboardPage() {
  const columns = [
    { header: 'Tracking #', accessorKey: 'trackingNumber' as const },
    { header: 'Title', accessorKey: 'title' as const },
    { header: 'Category', accessorKey: 'category' as const },
    {
      header: 'Status',
      cell: (row: typeof MOCK_ISSUES[0]) => <StatusBadge status={row.status} size="sm" />,
    },
    { header: 'Citizen', accessorKey: 'citizenName' as const },
    { header: 'Date', accessorKey: 'createdAt' as const },
  ];

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Executive Control</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Super Admin System Dashboard</h1>
        <p className="text-sm text-slate-600">System-wide platform overview, metrics, and departmental governance.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Citizens" value={MOCK_SYSTEM_METRICS.totalCitizens.toLocaleString()} icon={Users} colorTheme="navy" />
        <StatCard title="Total Complaints" value={MOCK_SYSTEM_METRICS.totalComplaints.toLocaleString()} icon={FileText} colorTheme="teal" />
        <StatCard title="Pending Review" value={MOCK_SYSTEM_METRICS.pendingComplaints} icon={Clock} colorTheme="amber" />
        <StatCard title="Resolved Issues" value={MOCK_SYSTEM_METRICS.resolvedComplaints.toLocaleString()} icon={CheckCircle2} colorTheme="emerald" />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-lg">System Complaint Resolution Trends</h3>
            <span className="text-xs font-semibold text-teal-600">Monthly Performance</span>
          </div>
          <DashboardAreaChart />
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-lg">Status Distribution</h3>
          <DashboardPieChart />
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">Recent System Complaints</h3>
          <Link href="/admin/complaints" className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1">
            View All Complaints <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <DataTable columns={columns} data={MOCK_ISSUES} keyExtractor={(r) => r.id} />
      </div>
    </div>
  );
}
