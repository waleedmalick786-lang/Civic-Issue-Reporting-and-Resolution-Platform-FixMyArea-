'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { notificationService } from '@/services/notificationService';
import { startSignalRConnection } from '@/services/signalrService';
import { useToast } from '@/context/ToastContext';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { Bell, CheckCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { NotificationItem } from '@/types';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notificationService.getNotifications();
      setNotifications(data);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Unable to load notifications.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    let unsubscribeSignalR: (() => Promise<void>) | undefined;

    loadNotifications();

    startSignalRConnection(
      (newNotification) => {
        if (!active) return;
        setNotifications((prev) =>
          prev.some((n) => n.id === newNotification.id) ? prev : [newNotification, ...prev]
        );
        showToast(`New Notification: ${newNotification.title}`, 'info');
      },
      () => {
        if (active) {
          loadNotifications();
        }
      }
    ).then((unsubscribe) => {
      if (!active) {
        unsubscribe();
      } else {
        unsubscribeSignalR = unsubscribe;
      }
    });

    return () => {
      active = false;
      if (unsubscribeSignalR) {
        unsubscribeSignalR();
      }
    };
  }, [loadNotifications, showToast]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      showToast('Notification marked as read.', 'info');
    } catch {
      showToast('Failed to mark notification as read.', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast('All notifications marked as read.', 'success');
    } catch {
      showToast('Failed to mark all as read.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Inbox</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Notifications</h1>
          <p className="text-sm text-slate-600">Real-time alerts for your reports, upvotes, and departmental updates.</p>
        </div>

        <button
          onClick={handleMarkAllRead}
          disabled={loading || notifications.length === 0}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 hover:text-slate-700 bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 disabled:opacity-50"
        >
          <CheckCheck className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadNotifications}
            className="px-3 py-1.5 rounded-lg bg-rose-600 border border-rose-600 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading Notifications..." />
      ) : !error && notifications.length === 0 ? (
        <EmptyState title="No Notifications Found" description="You have no notification alerts in your inbox." />
      ) : !error ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start gap-4 transition-colors ${
                n.isRead ? 'bg-white' : 'bg-slate-50'
              }`}
            >
              <div
                className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                  n.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                }`}
              >
                {n.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h4 className="font-bold text-slate-900 text-sm">{n.title}</h4>
                  <span className="text-[11px] text-slate-400 font-mono">{n.createdAt}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-2">{n.message}</p>

                <div className="flex items-center justify-between">
                  {n.link ? (
                    <Link
                      href={n.link}
                      className="text-xs font-bold text-slate-900 hover:underline inline-flex items-center gap-1"
                    >
                      View Details <ArrowRight className="w-3 h-3" />
                    </Link>
                  ) : (
                    <span />
                  )}

                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
