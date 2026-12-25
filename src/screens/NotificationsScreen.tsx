import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCheck,
  FileText,
  FolderKanban,
  LifeBuoy,
  Receipt,
  SlidersHorizontal,
  User,
  Users,
} from 'lucide-react';
import type {
  AppNotification,
  DataViewState,
  NotificationCategory,
} from '../domain/models';
import {
  EmptyStateView,
  ErrorStateView,
  SkeletonCardList,
} from '../components/VexnovaUI';

type FilterTab = 'All' | 'Unread' | 'Project' | 'Request' | 'Support' | 'Billing';

function CategoryIcon({ category }: { category: NotificationCategory }) {
  const cls = 'w-4 h-4 text-[#F0D57A] shrink-0';
  switch (category) {
    case 'Project':
      return <FolderKanban className={cls} />;
    case 'Request':
      return <FileText className={cls} />;
    case 'Support':
      return <LifeBuoy className="w-4 h-4 text-[#E5C76B] shrink-0" />;
    case 'Billing':
      return <Receipt className="w-4 h-4 text-[#10B981] shrink-0" />;
    case 'Team':
      return <Users className="w-4 h-4 text-[#F0D57A] shrink-0" />;
    case 'Account':
      return <User className="w-4 h-4 text-[#E4E2DC] shrink-0" />;
  }
}

interface NotificationsScreenProps {
  notifications: AppNotification[];
  viewState: DataViewState;
  onBack: () => void;
  onRetry: () => void;
  onMarkAllRead: () => void;
  onToggleRead: (notificationId: string) => void;
  onOpenPreferences: () => void;
  onOpenNotification: (notification: AppNotification) => void;
}

export function NotificationsScreen({
  notifications,
  viewState,
  onBack,
  onRetry,
  onMarkAllRead,
  onToggleRead,
  onOpenPreferences,
  onOpenNotification,
}: NotificationsScreenProps) {
  const [filter, setFilter] = useState<FilterTab>('All');
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filterTabs: FilterTab[] = ['All', 'Unread', 'Project', 'Request', 'Support', 'Billing'];

  const filtered = notifications.filter((item) => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return !item.isRead;
    return item.category === filter;
  });

  return (
    <div className="px-5 pt-4 pb-8 space-y-4 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenPreferences}
            aria-label="Notification preferences"
            className="min-w-[40px] min-h-[40px] rounded-xl text-[#E4E2DC] hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="min-h-[40px] px-2.5 rounded-xl text-xs font-medium text-[#F0D57A] hover:bg-white/[0.04] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all</span>
            </button>
          )}
        </div>
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Notifications
        </h1>
        <p className="text-xs text-[#A8A294] mt-1 tabular-nums">
          {unreadCount > 0
            ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}`
            : 'All caught up'}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Filter notifications"
        className="flex items-center gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820] overflow-x-auto"
      >
        {filterTabs.map((t) => {
          const active = filter === t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(t)}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#D4AF37] text-[#050505]'
                  : 'text-[#A8A294] hover:text-[#FFFFFF]'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {viewState === 'loading' && <SkeletonCardList count={4} />}

      {viewState === 'error' && (
        <ErrorStateView
          title="Could not load notifications"
          description="Your inbox updates could not be retrieved right now."
          onRetry={onRetry}
        />
      )}

      {(viewState === 'empty' ||
        (viewState === 'default' && filtered.length === 0)) && (
        <EmptyStateView
          title={filter === 'Unread' ? 'No unread alerts' : 'No notifications'}
          description="Updates on project milestones, service requests, billing, and support replies appear here."
          actionLabel={filter !== 'All' ? 'Show all' : undefined}
          onAction={filter !== 'All' ? () => setFilter('All') : undefined}
        />
      )}

      {viewState === 'default' && filtered.length > 0 && (
        <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
          {filtered.map((item) => (
            <div key={item.id} className="py-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#141414] border border-[#2B2820] flex items-center justify-center shrink-0 mt-0.5">
                <CategoryIcon category={item.category} />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <button
                  type="button"
                  onClick={() => onOpenNotification(item)}
                  className="w-full text-left space-y-1 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-[13px] leading-snug ${
                        item.isRead
                          ? 'text-[#A8A294] font-medium'
                          : 'text-[#FFFFFF] font-semibold'
                      }`}
                    >
                      {item.title}
                    </p>
                    {!item.isRead && (
                      <span className="text-[10.5px] font-medium text-[#F0D57A] shrink-0">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#A8A294]">
                    {item.body}
                  </p>
                </button>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="text-[11px] text-[#7A7568] tabular-nums">
                    {item.category} · {item.timestamp}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleRead(item.id)}
                    className="text-[11px] font-medium text-[#E5C76B] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Mark {item.isRead ? 'unread' : 'read'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
