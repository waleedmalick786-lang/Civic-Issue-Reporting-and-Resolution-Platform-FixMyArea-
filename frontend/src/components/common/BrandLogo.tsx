import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '@/constants';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', showTagline = false, className = '' }) => {
  const isDark = variant === 'dark';

  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md shadow-slate-900/10 shrink-0 border border-slate-700">
        <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
      </div>
      <div className="flex flex-col">
        <span className={`font-bold text-xl tracking-tight leading-none ${isDark ? 'text-slate-900' : 'text-white'}`}>
          Fix<span className="text-slate-500 font-extrabold">My</span>Area
        </span>
        {showTagline && (
          <span className={`text-[10px] font-medium tracking-wide mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            {APP_TAGLINE}
          </span>
        )}
      </div>
    </Link>
  );
};
