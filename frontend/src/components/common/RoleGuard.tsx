'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { LoadingSpinner } from './EmptyState';

interface RoleGuardProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ requiredRole, children }) => {
  const { role, isAuthenticated, isInitialized } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Wait until AuthContext finishes client-side hydration from localStorage
    if (!isInitialized) return;

    // If not authenticated, redirect to login page
    if (!isAuthenticated || !role) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    // If logged in with a different role, redirect to proper portal
    if (role !== requiredRole) {
      switch (role) {
        case 'SuperAdmin':
          router.push('/admin/dashboard');
          break;
        case 'DepartmentOfficer':
          router.push('/department/dashboard');
          break;
        case 'FieldWorker':
          router.push('/worker/dashboard');
          break;
        case 'Citizen':
        default:
          router.push('/citizen/dashboard');
          break;
      }
    }
  }, [isInitialized, isAuthenticated, role, requiredRole, router, pathname]);

  // Render spinner while checking auth hydration
  if (!isInitialized || !isAuthenticated || role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label={`Authenticating ${requiredRole} Portal...`} />
      </div>
    );
  }

  return <>{children}</>;
};
