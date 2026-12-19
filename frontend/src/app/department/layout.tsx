'use client';

import React, { useState } from 'react';
import { DashboardSidebar } from '@/components/navigation/DashboardSidebar';
import { DashboardHeader } from '@/components/navigation/DashboardHeader';
import { RoleGuard } from '@/components/common/RoleGuard';

export default function DepartmentLayout({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <RoleGuard requiredRole="DepartmentOfficer">
      <div className="min-h-screen flex bg-transparent">
        <DashboardSidebar
          role="DepartmentOfficer"
          isMobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardHeader onMobileMenuToggle={() => setMobileSidebarOpen(true)} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in-up">{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}
