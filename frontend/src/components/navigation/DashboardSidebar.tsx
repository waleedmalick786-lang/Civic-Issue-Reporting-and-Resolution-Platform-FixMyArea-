'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserRole } from '@/types';
import { BrandLogo } from '../common/BrandLogo';
import {
  LayoutDashboard,
  PlusCircle,
  MapPin,
  FileText,
  Map,
  Bell,
  User,
  MessageSquare,
  Users,
  Building2,
  UserCheck,
  FolderTree,
  AlertOctagon,
  BarChart3,
  ShieldAlert,
  Inbox,
  CheckSquare,
  UserPlus,
  Activity,
  ClipboardList,
  CheckCircle2,
  Camera,
  History,
  LogOut,
  HardHat,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

interface DashboardSidebarProps {
  role: UserRole;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ role, isMobileOpen = false, onMobileClose }) => {
  const pathname = usePathname();
  const { logout } = useAuth();

  const getNavItems = (): SidebarItem[] => {
    switch (role) {
      case 'Citizen':
        return [
          { href: '/citizen/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { href: '/citizen/report-issue', label: 'Report New Issue', icon: PlusCircle },
          { href: '/citizen/select-location', label: 'Select Location', icon: MapPin },
          { href: '/citizen/my-reports', label: 'My Reports', icon: FileText },
          { href: '/citizen/nearby-issues', label: 'Nearby Issues Map', icon: Map },
          { href: '/citizen/notifications', label: 'Notifications', icon: Bell },
          { href: '/citizen/profile', label: 'Profile Settings', icon: User },
          { href: '/citizen/feedback', label: 'Feedback', icon: MessageSquare },
        ];
      case 'SuperAdmin':
        return [
          { href: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
          { href: '/admin/citizens', label: 'Manage Citizens', icon: Users },
          { href: '/admin/departments', label: 'Manage Departments', icon: Building2 },
          { href: '/admin/officers', label: 'Manage Officers', icon: UserCheck },
          { href: '/admin/workers', label: 'Manage Workers', icon: HardHat },
          { href: '/admin/categories', label: 'Manage Categories', icon: FolderTree },
          { href: '/admin/complaints', label: 'All Complaints', icon: FileText },
          { href: '/admin/priorities', label: 'Priority Management', icon: AlertOctagon },
          { href: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
          { href: '/admin/abuse-reports', label: 'Abuse Reports', icon: ShieldAlert },
        ];
      case 'DepartmentOfficer':
        return [
          { href: '/department/dashboard', label: 'Department Overview', icon: LayoutDashboard },
          { href: '/department/incoming-complaints', label: 'Incoming Complaints', icon: Inbox },
          { href: '/department/review', label: 'Complaint Review', icon: CheckSquare },
          { href: '/department/assign-worker', label: 'Assign Worker', icon: UserPlus },
          { href: '/department/monitoring', label: 'Work Monitoring', icon: Activity },
          { href: '/department/reports', label: 'Department Reports', icon: BarChart3 },
        ];
      case 'FieldWorker':
        return [
          { href: '/worker/dashboard', label: 'Worker Dashboard', icon: LayoutDashboard },
          { href: '/worker/tasks', label: 'My Tasks', icon: ClipboardList },
          { href: '/worker/task-details', label: 'Task Details', icon: FileText },
          { href: '/worker/update-progress', label: 'Update Progress', icon: CheckCircle2 },
          { href: '/worker/upload-evidence', label: 'Upload Evidence', icon: Camera },
          { href: '/worker/history', label: 'Completion History', icon: History },
        ];
    }
  };

  const navItems = getNavItems();

  const content = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 w-64 border-r border-slate-800 shrink-0">
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <BrandLogo variant="light" />
      </div>

      <div className="p-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3">
          {role} Workspace
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-slate-800/95 text-white font-semibold border border-slate-700/90 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block h-screen sticky top-0 z-30">{content}</aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-fade-in">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={onMobileClose} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
