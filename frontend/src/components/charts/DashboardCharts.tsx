'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { CategoryStat, MonthlyTrend } from '@/services/dashboardService';

const defaultTrendData: MonthlyTrend[] = [
  { month: 'Jan', year: 2026, reported: 120, resolved: 95 },
  { month: 'Feb', year: 2026, reported: 150, resolved: 130 },
  { month: 'Mar', year: 2026, reported: 210, resolved: 185 },
  { month: 'Apr', year: 2026, reported: 180, resolved: 170 },
  { month: 'May', year: 2026, reported: 260, resolved: 230 },
  { month: 'Jun', year: 2026, reported: 310, resolved: 280 },
];

export const DashboardAreaChart: React.FC<{ data?: MonthlyTrend[] }> = ({ data }) => {
  const chartData = data && data.length > 0 ? data : defaultTrendData;

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0F172A" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#0F172A" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#64748B" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#64748B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
          <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Area type="monotone" dataKey="reported" name="Reported Issues" stroke="#0F172A" fillOpacity={1} fill="url(#colorReported)" strokeWidth={2} />
          <Area type="monotone" dataKey="resolved" name="Resolved Issues" stroke="#64748B" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

const defaultCategoryData = [
  { name: 'Roads & Potholes', count: 420 },
  { name: 'Garbage & Waste', count: 350 },
  { name: 'Street Lighting', count: 190 },
  { name: 'Water & Drainage', count: 280 },
  { name: 'Infrastructure', count: 140 },
];

export const DashboardBarChart: React.FC<{ data?: CategoryStat[] }> = ({ data }) => {
  const chartData = data && data.length > 0 
    ? data.map((d) => ({ name: d.categoryName, count: d.issueCount }))
    : defaultCategoryData;

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} interval={0} />
          <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
          <Bar dataKey="count" name="Complaints" fill="#334155" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const defaultStatusColors = ['#94A3B8', '#475569', '#0F172A', '#E2E8F0', '#DC2626', '#10B981'];

export const DashboardPieChart: React.FC<{ data?: CategoryStat[] }> = ({ data }) => {
  const chartData = data && data.length > 0
    ? data.map((d) => ({ name: d.categoryName, value: d.issueCount }))
    : [
        { name: 'Pending', value: 312 },
        { name: 'In Progress', value: 184 },
        { name: 'Resolved', value: 3180 },
        { name: 'Rejected', value: 164 },
      ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={defaultStatusColors[index % defaultStatusColors.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
