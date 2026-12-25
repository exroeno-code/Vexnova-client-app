import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  ChevronRight,
  FilePlus2,
  LifeBuoy,
  Receipt,
} from 'lucide-react';
import type {
  AppNotification,
  ClientInvoice,
  ClientQuote,
  CustomerProfile,
  DataViewState,
  LeadMeeting,
  MainTab,
  Project,
  ServiceRequest,
  SupportTicket,
} from '../domain/models';
import { formatKes } from '../lib/clientHelpers';
import {
  AvatarImage,
  EmptyStateView,
  ErrorStateView,
  ProgressBar,
  ProjectStatusLabel,
  SampleDataBanner,
  SkeletonCardList,
} from '../components/VexnovaUI';

interface HomeDashboardScreenProps {
  profile: CustomerProfile;
  projects: Project[];
  requests: ServiceRequest[];
  tickets: SupportTicket[];
  quotes: ClientQuote[];
  invoices: ClientInvoice[];
  meetings: LeadMeeting[];
  notifications: AppNotification[];
  viewState: DataViewState;
  onRetry: () => void;
  onOpenNotifications: () => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenProject: (projectId: string) => void;
  onOpenNewRequest: () => void;
  onOpenSupport: () => void;
  onOpenBilling: (section: 'quotes' | 'invoices') => void;
  onOpenBookMeeting: () => void;
}

export function HomeDashboardScreen({
  profile,
  projects,
  requests,
  tickets,
  quotes,
  invoices,
  meetings,
  notifications,
  viewState,
  onRetry,
  onOpenNotifications,
  onNavigateTab,
  onOpenProject,
  onOpenNewRequest,
  onOpenSupport,
  onOpenBilling,
  onOpenBookMeeting,
}: HomeDashboardScreenProps) {
  const [bannerFailed, setBannerFailed] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const activeProjects = projects.filter((p) => p.status !== 'Completed');
  const pendingRequests = requests.filter((r) => r.status !== 'Scheduled');
  const openTickets = tickets.filter((t) => t.status !== 'Resolved');
  const pendingQuotes = quotes.filter((q) => q.status === 'Pending');
  const unpaidInvoices = invoices.filter((i) => i.status !== 'Paid');
  const nextMeeting = meetings[0];
  const leadProject = activeProjects[0] ?? projects[0];
  const firstName = (
    profile.displayName ||
    profile.email.split('@')[0] ||
    'Client'
  ).split(' ')[0];

  return (
    <div className="px-5 pt-4 pb-6 space-y-6 animate-vex-fade">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('account')}
          className="flex items-center gap-3 text-left min-w-0 cursor-pointer group"
        >
          <AvatarImage
            src={profile.avatarUrl}
            alt={profile.displayName || profile.email}
            size={40}
          />
          <div className="min-w-0">
            <p className="text-[11px] text-[#A1A1AA] truncate">Welcome back</p>
            <h1 className="font-display text-[18px] font-semibold text-[#FAFAFA] leading-tight truncate group-hover:text-white">
              {firstName}
            </h1>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          className="relative min-w-[44px] min-h-[44px] rounded-xl bg-[#17171A] border border-[#27272A] flex items-center justify-center text-[#FAFAFA] hover:bg-[#1F1F23] transition-colors shrink-0 cursor-pointer"
        >
          <Bell className="w-[18px] h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7C3AED] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      <SampleDataBanner />

      {viewState === 'loading' && <SkeletonCardList count={3} />}

      {viewState === 'error' && (
        <ErrorStateView
          title="Dashboard unavailable"
          description="Could not retrieve your project overview right now. Verify your connection and retry."
          onRetry={onRetry}
        />
      )}

      {viewState === 'empty' && (
        <EmptyStateView
          title="No active engagements yet"
          description="Once your organization initiates a project or service request with VEXNOVA LABS, progress appears here."
          actionLabel="Explore services"
          onAction={() => onNavigateTab('services')}
        />
      )}

      {viewState === 'default' && (
        <>
          {/* Summary Metrics Row */}
          <section
            aria-label="Overview metrics"
            className="grid grid-cols-3 gap-2.5"
          >
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 text-left hover:bg-[#1F1F23] transition-colors cursor-pointer"
            >
              <p className="font-mono text-[22px] font-medium text-[#FAFAFA] tabular-nums leading-none mb-1.5">
                {activeProjects.length}
              </p>
              <p className="text-[11px] text-[#A1A1AA] leading-tight">
                Active projects
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('requests')}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 text-left hover:bg-[#1F1F23] transition-colors cursor-pointer"
            >
              <p className="font-mono text-[22px] font-medium text-[#FAFAFA] tabular-nums leading-none mb-1.5">
                {pendingRequests.length}
              </p>
              <p className="text-[11px] text-[#A1A1AA] leading-tight">
                Pending requests
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenSupport}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 text-left hover:bg-[#1F1F23] transition-colors cursor-pointer"
            >
              <p className="font-mono text-[22px] font-medium text-[#FAFAFA] tabular-nums leading-none mb-1.5">
                {openTickets.length}
              </p>
              <p className="text-[11px] text-[#A1A1AA] leading-tight">
                Open tickets
              </p>
            </button>
          </section>

          {/* Action Needed (Quotes / M-Pesa Invoices) */}
          {(pendingQuotes.length > 0 || unpaidInvoices.length > 0) && (
            <button
              type="button"
              onClick={() =>
                onOpenBilling(pendingQuotes.length > 0 ? 'quotes' : 'invoices')
              }
              className="w-full rounded-2xl bg-[#17171A] border border-[#7C3AED]/35 p-3.5 flex items-center justify-between gap-3 text-left hover:border-[#7C3AED]/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/15 flex items-center justify-center text-[#A78BFA] shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#FAFAFA] truncate">
                    {pendingQuotes.length > 0
                      ? `${pendingQuotes.length} quote awaiting review`
                      : `${unpaidInvoices.length} invoice due`}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA] font-mono tabular-nums truncate">
                    {unpaidInvoices.length > 0
                      ? `Due: ${formatKes(unpaidInvoices[0].amountKes)} · M-Pesa`
                      : `Total: ${formatKes(pendingQuotes[0].totalKes)}`}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A78BFA] shrink-0" />
            </button>
          )}

          {/* Featured Active Project */}
          {leadProject && (
            <section aria-label="Featured project">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA]">
                  Active delivery
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('projects')}
                  className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>View all</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenProject(leadProject.id)}
                className="w-full rounded-2xl bg-[#17171A] border border-[#27272A] overflow-hidden text-left hover:border-white/[0.18] transition-all cursor-pointer group"
              >
                <div className="relative h-28 bg-[#121214] overflow-hidden">
                  {leadProject.bannerUrl && !bannerFailed && (
                    <img
                      src={leadProject.bannerUrl}
                      alt={leadProject.title}
                      referrerPolicy="no-referrer"
                      onError={() => setBannerFailed(true)}
                      className="w-full h-full object-cover opacity-70 group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17171A] via-[#17171A]/45 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#D4D4D8] tabular-nums">
                      {leadProject.code}
                    </span>
                    <ProjectStatusLabel status={leadProject.status} />
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 space-y-3">
                  <div>
                    <h3 className="font-display text-[16px] font-semibold text-[#FAFAFA] leading-snug mb-1">
                      {leadProject.title}
                    </h3>
                    <p className="text-xs text-[#A1A1AA] truncate">
                      {leadProject.divisionName} · {leadProject.targetWindow}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#A1A1AA]">Overall progress</span>
                      <span className="font-mono text-[#FAFAFA] tabular-nums">
                        {leadProject.progressPercent}%
                      </span>
                    </div>
                    <ProgressBar percent={leadProject.progressPercent} />
                  </div>
                </div>
              </button>
            </section>
          )}

          {/* Quick Actions */}
          <section aria-label="Quick actions">
            <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA] mb-2.5">
              Quick actions
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenNewRequest}
                className="min-h-[68px] rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 flex items-center gap-3 hover:bg-[#1F1F23] transition-colors text-left cursor-pointer"
              >
                <FilePlus2 className="w-[18px] h-[18px] text-[#A78BFA] shrink-0" />
                <span className="text-xs font-medium text-[#FAFAFA] leading-tight">
                  New request
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenBilling('invoices')}
                className="min-h-[68px] rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 flex items-center gap-3 hover:bg-[#1F1F23] transition-colors text-left cursor-pointer"
              >
                <Receipt className="w-[18px] h-[18px] text-[#10B981] shrink-0" />
                <span className="text-xs font-medium text-[#FAFAFA] leading-tight">
                  Pay invoice
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenBookMeeting}
                className="min-h-[68px] rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 flex items-center gap-3 hover:bg-[#1F1F23] transition-colors text-left cursor-pointer"
              >
                <Calendar className="w-[18px] h-[18px] text-[#60A5FA] shrink-0" />
                <span className="text-xs font-medium text-[#FAFAFA] leading-tight">
                  Book call
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenSupport}
                className="min-h-[68px] rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 flex items-center gap-3 hover:bg-[#1F1F23] transition-colors text-left cursor-pointer"
              >
                <LifeBuoy className="w-[18px] h-[18px] text-[#D4D4D8] shrink-0" />
                <span className="text-xs font-medium text-[#FAFAFA] leading-tight">
                  Support
                </span>
              </button>
            </div>
          </section>

          {/* Next Scheduled Meeting */}
          {nextMeeting && (
            <section className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-[#60A5FA]">
                  Upcoming call · {nextMeeting.status}
                </p>
                <p className="text-[13px] font-semibold text-[#FAFAFA] truncate">
                  {nextMeeting.dateLabel} · {nextMeeting.timeSlot}
                </p>
                <p className="text-xs text-[#A1A1AA] truncate">
                  {nextMeeting.leadName} · {nextMeeting.projectTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBookMeeting}
                className="min-h-[36px] px-3 rounded-lg bg-[#1F1F23] border border-[#27272A] text-[11px] text-[#FAFAFA] shrink-0 cursor-pointer hover:border-white/[0.2]"
              >
                Reschedule
              </button>
            </section>
          )}

          {/* Recent Activity */}
          <section aria-label="Recent activity">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA]">
                Recent activity
              </h2>
              <button
                type="button"
                onClick={onOpenNotifications}
                className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>Inbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A]">
              {notifications.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={onOpenNotifications}
                  className="w-full py-3.5 flex items-start justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#FAFAFA] leading-snug mb-0.5">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#A1A1AA] truncate">
                      {item.category} · {item.timestamp}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A1A1AA] shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
