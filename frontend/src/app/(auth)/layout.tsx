import React from 'react';
import { PublicNavbar } from '@/components/navigation/PublicNavbar';
import { PublicFooter } from '@/components/navigation/PublicFooter';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center p-4 py-12">{children}</main>
      <PublicFooter />
    </div>
  );
}
