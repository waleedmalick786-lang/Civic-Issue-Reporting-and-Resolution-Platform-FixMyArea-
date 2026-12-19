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
              <stop offset="5%" stopColor="#D98A3C" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#D98A3C" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2A2D33" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#A0A5AE' }} />
          <YAxis tick={{ fontSize: 12, fill: '#A0A5AE' }} />
          <Tooltip contentStyle={{ backgroundColor: '#181A1E', borderRadius: '12px', border: '1px solid #2A2D33', color: '#F2F0EC' }} />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#C2C6CE' }} />
          <Area type="monotone" dataKey="reported" name="Reported Issues" stroke="#D98A3C" fillOpacity={1} fill="url(#colorReported)" strokeWidth={2} />
          <Area type="monotone" dataKey="resolved" name="Resolved Issues" stroke="#10B981" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={2} />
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
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2A2D33" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#A0A5AE' }} interval={0} />
          <YAxis tick={{ fontSize: 12, fill: '#A0A5AE' }} />
          <Tooltip contentStyle={{ backgroundColor: '#181A1E', borderRadius: '12px', border: '1px solid #2A2D33', color: '#F2F0EC' }} />
          <Bar dataKey="count" name="Complaints" fill="#D98A3C" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const defaultStatusColors = ['#D98A3C', '#C93B3B', '#10B981', '#6366F1', '#94A3B8', '#F59E0B'];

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
          <Tooltip contentStyle={{ backgroundColor: '#181A1E', borderRadius: '12px', border: '1px solid #2A2D33', color: '#F2F0EC' }} />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#C2C6CE' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
