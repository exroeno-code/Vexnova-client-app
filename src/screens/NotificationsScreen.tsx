import React from 'react';
import {
  ArrowLeft,
  CheckCheck,
  FileText,
  FolderKanban,
  LifeBuoy,
  Receipt,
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

function CategoryIcon({ category }: { category: NotificationCategory }) {
  const cls = 'w-4 h-4 text-[#9E8FF5] shrink-0';
  switch (category) {
    case 'Project':
      return <FolderKanban className={cls} />;
    case 'Request':
      return <FileText className={cls} />;
    case 'Support':
      return <LifeBuoy className="w-4 h-4 text-[#60A5FA] shrink-0" />;
    case 'Billing':
      return <Receipt className="w-4 h-4 text-[#10B981] shrink-0" />;
    case 'Team':
      return <Users className="w-4 h-4 text-[#A78BFA] shrink-0" />;
    case 'Account':
      return <User className="w-4 h-4 text-[#B4B9C9] shrink-0" />;
  }
}

interface NotificationsScreenProps {
  notifications: AppNotification[];
  viewState: DataViewState;
  onBack: () => void;
  onRetry: () => void;
  onMarkAllRead: () => void;
  onOpenNotification: (notification: AppNotification) => void;
}

export function NotificationsScreen({
  notifications,
  viewState,
  onBack,
  onRetry,
  onMarkAllRead,
  onOpenNotification,
}: NotificationsScreenProps) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="px-5 pt-4 pb-8 space-y-5 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#B4B9C9] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#9E8FF5] hover:bg-white/[0.04] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#F3F4F8] tracking-[-0.02em]">
          Notifications
        </h1>
        <p className="text-xs text-[#848B9F] mt-1">
          {unreadCount > 0
            ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}`
            : 'All caught up'}
        </p>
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
        (viewState === 'default' && notifications.length === 0)) && (
        <EmptyStateView
          title="No notifications"
          description="Updates on project milestones, service requests, and support replies appear here."
        />
      )}

      {viewState === 'default' && notifications.length > 0 && (
        <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenNotification(item)}
              className="w-full py-4 flex items-start gap-3 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#151821] border border-white/[0.08] flex items-center justify-center shrink-0 mt-0.5">
                <CategoryIcon category={item.category} />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`text-[13px] leading-snug ${
                      item.isRead
                        ? 'text-[#B4B9C9] font-medium'
                        : 'text-[#F3F4F8] font-semibold'
                    }`}
                  >
                    {item.title}
                  </p>
                  {!item.isRead && (
                    <span className="text-[10px] font-medium text-[#9E8FF5] shrink-0">
                      New
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[#848B9F]">
                  {item.body}
                </p>
                <p className="text-[11px] text-[#848B9F] tabular-nums">
                  {item.category} · {item.timestamp}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
