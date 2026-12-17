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
  const { currentUser, role, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If not authenticated, redirect to login
    if (!isAuthenticated || !role) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    // If role doesn't match requiredRole, redirect to proper portal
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
  }, [isAuthenticated, role, requiredRole, router, pathname]);

  if (!isAuthenticated || role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label={`Redirecting to ${requiredRole} Portal...`} />
      </div>
    );
  }

  return <>{children}</>;
};
