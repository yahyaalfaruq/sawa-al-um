'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, BellRing, CheckCheck } from 'lucide-react';
import {
  getPushedNotificationIds,
  getReadNotificationIds,
  markAllNotificationsRead,
  markNotificationsPushed,
  SawaNotificationItem
} from '@/lib/sawa-notifications';

interface SawaNotificationBellProps {
  title: string;
  items: SawaNotificationItem[];
  onSelectItem?: (item: SawaNotificationItem) => void;
}

export function SawaNotificationBell({
  title,
  items,
  onSelectItem
}: SawaNotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    'default'
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReadIds(getReadNotificationIds());
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    } else {
      setPermission('unsupported');
    }
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const unreadItems = items.filter(item => !readIds.includes(item.id));

  // Trigger native Service Worker notification when new unread items appear
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      permission !== 'granted' ||
      !('serviceWorker' in navigator) ||
      unreadItems.length === 0
    ) {
      return;
    }

    const pushed = getPushedNotificationIds();
    const freshItems = unreadItems.filter(item => !pushed.includes(item.id));
    if (freshItems.length === 0) return;

    navigator.serviceWorker.ready
      .then(registration => {
        for (const item of freshItems.slice(0, 2)) {
          registration
            .showNotification(item.title, {
              body: item.desc,
              icon: '/images/logo-sawa.png',
              badge: '/images/logo-sawa.png',
              data: { url: item.href }
            })
            .catch(() => {});
        }
        markNotificationsPushed(freshItems.map(i => i.id));
      })
      .catch(() => {});
  }, [permission, unreadItems]);

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted' && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification('Notifikasi SAWA ISC Aktif', {
          body: 'Anda akan menerima pembaruan akademik, PSB, dan laporan di perangkat ini.',
          icon: '/images/logo-sawa.png',
          badge: '/images/logo-sawa.png',
          data: { url: '/' }
        });
      }
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = () => {
    const next = markAllNotificationsRead(items.map(i => i.id));
    setReadIds(next);
  };

  const handleItemClick = (item: SawaNotificationItem) => {
    const next = markAllNotificationsRead([item.id]);
    setReadIds(next);
    setOpen(false);
    if (onSelectItem) onSelectItem(item);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-label={title}
        className="relative p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
      >
        <Bell className="w-4 h-4" strokeWidth={1.5} />
        {unreadItems.length > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D97706] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
            {unreadItems.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-80 bg-white border border-slate-200 rounded-lg shadow-md p-2.5 z-50 space-y-2">
          <div className="flex items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-100">
            <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              {title}
            </p>
            {unreadItems.length > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#065F46] hover:underline"
              >
                <CheckCheck className="w-3 h-3" />
                <span>Tandai semua dibaca</span>
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1">
            {items.length > 0 ? (
              items.map(n => {
                const isUnread = !readIds.includes(n.id);
                const content = (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-[#D97706] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                  </>
                );

                return onSelectItem ? (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className={`w-full text-left px-2.5 py-2 rounded-md transition-colors ${
                      isUnread ? 'bg-amber-50/50 hover:bg-amber-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    {content}
                  </button>
                ) : (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => handleItemClick(n)}
                    className={`block px-2.5 py-2 rounded-md transition-colors ${
                      isUnread ? 'bg-amber-50/50 hover:bg-amber-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    {content}
                  </Link>
                );
              })
            ) : (
              <p className="px-2.5 py-3 text-xs text-slate-500 text-center">
                Belum ada notifikasi baru.
              </p>
            )}
          </div>

          {permission !== 'unsupported' && (
            <div className="pt-1.5 border-t border-slate-100">
              {permission === 'granted' ? (
                <p className="px-2 py-1 text-[11px] font-medium text-[#065F46] flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Notifikasi HP / Desktop Aktif</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestPermission}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B3B24] hover:bg-[#15803D] text-white text-[11px] font-semibold transition-colors"
                >
                  <BellRing className="w-3.5 h-3.5 text-amber-300" />
                  <span>Aktifkan Notif HP</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
