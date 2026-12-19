'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole, NotificationItem } from '@/types';
import { Bell, Menu, UserCheck, Shield, HardHat, User as UserIcon, CheckCheck } from 'lucide-react';
import { notificationService } from '@/services/notificationService';
import { startSignalRConnection } from '@/services/signalrService';
import { IS_DEMO_MODE } from '@/services/api';

interface DashboardHeaderProps {
  onMobileMenuToggle?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onMobileMenuToggle }) => {
  const router = useRouter();
  const { currentUser, role, loginAsRole, isAuthenticated } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Fetch initial notifications & initialize SignalR connection
  useEffect(() => {
    async function initNotifications() {
      if (!isAuthenticated) return;

      try {
        const items = await notificationService.getNotifications();
        const count = await notificationService.getUnreadCount();
        setNotifications(items);
        setUnreadCount(count);

        // Start SignalR Hub connection with live event listener
        await startSignalRConnection((newNotification) => {
          setNotifications((prev) => [newNotification, ...prev]);
          setUnreadCount((prev) => prev + 1);
        });
      } catch {
        // Fallback gracefully
      }
    }

    if (mounted && isAuthenticated) {
      initNotifications();
    }
  }, [mounted, isAuthenticated]);

  const rolesList: { role: UserRole; label: string; icon: React.ElementType }[] = [
    { role: 'Citizen', label: 'Citizen', icon: UserIcon },
    { role: 'DepartmentOfficer', label: 'Officer', icon: UserCheck },
    { role: 'FieldWorker', label: 'Worker', icon: HardHat },
    { role: 'SuperAdmin', label: 'Admin', icon: Shield },
  ];

  const handleRoleSwitch = (selectedRole: UserRole) => {
    loginAsRole(selectedRole);
    switch (selectedRole) {
      case 'SuperAdmin':
        router.push('/admin/dashboard');
        break;
      case 'DepartmentOfficer':
        router.push('/department/dashboard');
        break;
      case 'FieldWorker':
        router.push('/worker/dashboard');
        break;
      default:
        router.push('/citizen/dashboard');
        break;
    }
  };

  const displayName = mounted && currentUser?.name ? currentUser.name : 'User';
  const displayRole = mounted && role ? role : 'Visitor';
  const displayAvatar = mounted && currentUser?.avatar ? currentUser.avatar : null;
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('') || 'U';

  const portalLabel =
    displayRole === 'SuperAdmin'
      ? 'SuperAdmin Console'
      : displayRole === 'DepartmentOfficer'
      ? currentUser?.departmentName
        ? `Officer · ${currentUser.departmentName}`
        : 'Department Officer Portal'
      : displayRole === 'FieldWorker'
      ? 'Field Worker Portal'
      : 'Citizen Portal';

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore error
    }
  };

  return (
    <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Toggle & Portal Context */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onMobileMenuToggle && (
          <button
            onClick={onMobileMenuToggle}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-hidden transition-colors"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="hidden sm:flex items-center gap-2 bg-slate-100/90 px-3 py-1.5 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700 truncate">
          <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" />
          <span className="truncate">{portalLabel}</span>
        </div>
      </div>

      {/* Right Controls: Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {IS_DEMO_MODE && (
          <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <span className="text-[10px] font-bold uppercase text-slate-400 px-1.5 hidden xl:inline">Demo Role:</span>
            {rolesList.map((r) => {
              const Icon = r.icon;
              const active = mounted && role === r.role;
              return (
                <button
                  key={r.role}
                  onClick={() => handleRoleSwitch(r.role)}
                  title={`Switch to ${r.label}`}
                  className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span className="hidden sm:inline">{r.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Notification Icon */}
        <div className="relative shrink-0">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Notification Popover */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 animate-fade-in-up">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <h4 className="font-semibold text-slate-900 text-sm">Notifications</h4>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-[11px] text-teal-700 font-semibold hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark read
                    </button>
                  )}
                  {role === 'Citizen' && (
                    <Link
                      href="/citizen/notifications"
                      onClick={() => setShowNotifications(false)}
                      className="text-xs text-slate-900 font-semibold hover:underline"
                    >
                      View All
                    </Link>
                  )}
                </div>
              </div>
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-4">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-xl border text-xs transition-colors ${
                        n.isRead ? 'bg-slate-50 border-slate-100' : 'bg-teal-50/50 border-teal-100'
                      }`}
                    >
                      <p className="font-semibold text-slate-800 mb-0.5">{n.title}</p>
                      <p className="text-slate-600 line-clamp-2">{n.message}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{n.createdAt}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200 shrink-0">
          {displayAvatar ? (
            <img
              src={displayAvatar}
              alt={displayName}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold border border-slate-800">
              {initials}
            </div>
          )}
          <div className="hidden md:flex flex-col">
            <span className="text-xs font-bold text-slate-900 leading-tight">{displayName}</span>
            <span className="text-[10px] text-slate-500 font-semibold">{displayRole}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
