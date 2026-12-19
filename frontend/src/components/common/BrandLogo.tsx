import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '@/constants';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ showTagline = false, className = '' }) => {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 group ${className}`}>
      <div className="relative w-10 h-10 rounded-xl bg-[#181A1E] flex items-center justify-center text-[#D98A3C] shadow-md shrink-0 border border-[#2E323A] group-hover:border-[#D98A3C]/60 transition-colors">
        <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C93B3B] ring-2 ring-[#0E0F11]" />
      </div>
      <div className="flex flex-col">
        <span className="font-bold text-xl tracking-tight leading-none text-[#F2F0EC]">
          Fix<span className="text-[#D98A3C] font-extrabold">My</span>Area
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium tracking-wide mt-1 text-[#8A909A]">
            {APP_TAGLINE}
          </span>
        )}
      </div>
    </Link>
  );
};
