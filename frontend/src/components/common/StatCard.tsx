import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  isPositive?: boolean;
  colorTheme?: 'navy' | 'teal' | 'emerald' | 'amber' | 'rose' | 'indigo';
}

const THEME_STYLES: Record<
  NonNullable<StatCardProps['colorTheme']>,
  { iconBg: string; iconText: string; border: string; accent: string }
> = {
  navy: {
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-800',
    border: 'border-slate-200',
    accent: 'group-hover:border-slate-300',
  },
  teal: {
    iconBg: 'bg-teal-50',
    iconText: 'text-teal-700',
    border: 'border-teal-200/80',
    accent: 'group-hover:border-teal-300',
  },
  emerald: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-700',
    border: 'border-emerald-200/80',
    accent: 'group-hover:border-emerald-300',
  },
  amber: {
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-700',
    border: 'border-amber-200/80',
    accent: 'group-hover:border-amber-300',
  },
  rose: {
    iconBg: 'bg-rose-50',
    iconText: 'text-rose-700',
    border: 'border-rose-200/80',
    accent: 'group-hover:border-rose-300',
  },
  indigo: {
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-700',
    border: 'border-indigo-200/80',
    accent: 'group-hover:border-indigo-300',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  change,
  isPositive = true,
  colorTheme = 'navy',
}) => {
  const theme = THEME_STYLES[colorTheme] || THEME_STYLES.navy;

  return (
    <div
      className={`group bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${theme.accent}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <div className={`p-2.5 rounded-xl border ${theme.iconBg} ${theme.iconText} ${theme.border} transition-transform duration-200 group-hover:scale-105`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</span>
        {change && (
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              isPositive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70' : 'bg-rose-50 text-rose-700 border border-rose-200/70'
            }`}
          >
            {change}
          </span>
        )}
      </div>
    </div>
  );
};
