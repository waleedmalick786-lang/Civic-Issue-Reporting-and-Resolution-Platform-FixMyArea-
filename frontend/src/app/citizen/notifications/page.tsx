'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_NOTIFICATIONS } from '@/mock-data';
import { notificationService } from '@/services/notificationService';
import { useToast } from '@/context/ToastContext';
import { Bell, CheckCheck, Info, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { NotificationItem } from '@/types';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const { showToast } = useToast();

  const handleMarkRead = async (id: string) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    showToast('Notification marked as read.', 'info');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('All notifications marked as read.', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Inbox</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Notifications</h1>
          <p className="text-sm text-slate-600">Real-time alerts for your reports, upvotes, and departmental updates.</p>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="inline-flex items-center gap-2 text-xs font-bold text-teal-600 hover:text-teal-700 bg-teal-50 px-3 py-2 rounded-xl border border-teal-200"
        >
          <CheckCheck className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-5 flex items-start gap-4 transition-colors ${
              n.isRead ? 'bg-white' : 'bg-teal-50/40'
            }`}
          >
            <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${n.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-teal-100 text-teal-700'}`}>
              {n.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-slate-900 text-sm">{n.title}</h4>
                <span className="text-[11px] text-slate-400 font-mono">{n.createdAt}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-2">{n.message}</p>

              <div className="flex items-center justify-between">
                {n.link ? (
                  <Link href={n.link} className="text-xs font-bold text-teal-600 hover:underline inline-flex items-center gap-1">
                    View Details <ArrowRight className="w-3 h-3" />
                  </Link>
                ) : <span />}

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
    </div>
  );
}
