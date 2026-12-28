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
            <p className="text-[11px] text-[#A8A294] truncate">Welcome back</p>
            <h1 className="font-display text-[18px] font-semibold text-[#FFFFFF] leading-tight truncate group-hover:text-[#F0D57A] transition-colors">
              {firstName}
            </h1>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          className="relative min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#2B2820] flex items-center justify-center text-[#FFFFFF] hover:bg-[#1C1C1A] transition-colors shrink-0 cursor-pointer"
        >
          <Bell className="w-[18px] h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D4AF37] text-[10px] font-semibold text-[#050505] flex items-center justify-center tabular-nums">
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
          {/* Summary Metrics Strip */}
          <section
            aria-label="Overview metrics"
            className="grid grid-cols-3 rounded-2xl bg-[#141414] border border-[#2B2820] divide-x divide-[#2B2820] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="p-3.5 text-left hover:bg-[#1C1C1A] transition-colors cursor-pointer"
            >
              <p className="font-mono text-[22px] font-medium text-[#FFFFFF] tabular-nums leading-none mb-1.5">
                {activeProjects.length}
              </p>
              <p className="text-[11px] text-[#A8A294] leading-tight">
                Active projects
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('requests')}
              className="p-3.5 text-left hover:bg-[#1C1C1A] transition-colors cursor-pointer"
            >
              <p className="font-mono text-[22px] font-medium text-[#FFFFFF] tabular-nums leading-none mb-1.5">
                {pendingRequests.length}
              </p>
              <p className="text-[11px] text-[#A8A294] leading-tight">
                Pending requests
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenSupport}
              className="p-3.5 text-left hover:bg-[#1C1C1A] transition-colors cursor-pointer"
            >
              <p className="font-mono text-[22px] font-medium text-[#FFFFFF] tabular-nums leading-none mb-1.5">
                {openTickets.length}
              </p>
              <p className="text-[11px] text-[#A8A294] leading-tight">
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
              className="w-full rounded-2xl bg-[#141414] border border-[#D4AF37]/35 p-3.5 flex items-center justify-between gap-3 text-left hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 flex items-center justify-center text-[#F0D57A] shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#FFFFFF] truncate">
                    {pendingQuotes.length > 0
                      ? `${pendingQuotes.length} quote awaiting review`
                      : `${unpaidInvoices.length} invoice due`}
                  </p>
                  <p className="text-[11px] text-[#A8A294] font-mono tabular-nums truncate">
                    {unpaidInvoices.length > 0
                      ? `Due: ${formatKes(unpaidInvoices[0].amountKes)} · M-Pesa`
                      : `Total: ${formatKes(pendingQuotes[0].totalKes)}`}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#F0D57A] shrink-0" />
            </button>
          )}

          {/* Featured Active Project */}
          {leadProject && (
            <section aria-label="Featured project">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF]">
                  Active delivery
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('projects')}
                  className="text-xs font-medium text-[#F0D57A] hover:text-white inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>View all</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenProject(leadProject.id)}
                className="w-full rounded-2xl bg-[#141414] border border-[#2B2820] overflow-hidden text-left hover:border-[#D4AF37]/45 transition-all cursor-pointer group"
              >
                <div className="relative h-28 bg-[#0D0D0D] overflow-hidden">
                  {leadProject.bannerUrl && !bannerFailed && (
                    <img
                      src={leadProject.bannerUrl}
                      alt={leadProject.title}
                      referrerPolicy="no-referrer"
                      onError={() => setBannerFailed(true)}
                      className="w-full h-full object-cover opacity-70 group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/45 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#E4E2DC] tabular-nums">
                      {leadProject.code}
                    </span>
                    <ProjectStatusLabel status={leadProject.status} />
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 space-y-3">
                  <div>
                    <h3 className="font-display text-[16px] font-semibold text-[#FFFFFF] leading-snug mb-1">
                      {leadProject.title}
                    </h3>
                    <p className="text-xs text-[#A8A294] truncate">
                      {leadProject.divisionName} · {leadProject.targetWindow}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#A8A294]">Overall progress</span>
                      <span className="font-mono text-[#FFFFFF] tabular-nums">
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
            <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF] mb-2.5">
              Quick actions
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenNewRequest}
                className="min-h-[68px] rounded-2xl bg-[#141414] border border-[#2B2820] p-3.5 flex items-center gap-3 hover:bg-[#1C1C1A] transition-colors text-left cursor-pointer"
              >
                <FilePlus2 className="w-[18px] h-[18px] text-[#F0D57A] shrink-0" />
                <span className="text-xs font-medium text-[#FFFFFF] leading-tight">
                  New request
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenBilling('invoices')}
                className="min-h-[68px] rounded-2xl bg-[#141414] border border-[#2B2820] p-3.5 flex items-center gap-3 hover:bg-[#1C1C1A] transition-colors text-left cursor-pointer"
              >
                <Receipt className="w-[18px] h-[18px] text-[#10B981] shrink-0" />
                <span className="text-xs font-medium text-[#FFFFFF] leading-tight">
                  Pay invoice
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenBookMeeting}
                className="min-h-[68px] rounded-2xl bg-[#141414] border border-[#2B2820] p-3.5 flex items-center gap-3 hover:bg-[#1C1C1A] transition-colors text-left cursor-pointer"
              >
                <Calendar className="w-[18px] h-[18px] text-[#E5C76B] shrink-0" />
                <span className="text-xs font-medium text-[#FFFFFF] leading-tight">
                  Book call
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenSupport}
                className="min-h-[68px] rounded-2xl bg-[#141414] border border-[#2B2820] p-3.5 flex items-center gap-3 hover:bg-[#1C1C1A] transition-colors text-left cursor-pointer"
              >
                <LifeBuoy className="w-[18px] h-[18px] text-[#E4E2DC] shrink-0" />
                <span className="text-xs font-medium text-[#FFFFFF] leading-tight">
                  Support
                </span>
              </button>
            </div>
          </section>

          {/* Next Scheduled Meeting */}
          {nextMeeting && (
            <section className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-[#E5C76B]">
                  Upcoming call · {nextMeeting.status}
                </p>
                <p className="text-[13px] font-semibold text-[#FFFFFF] truncate">
                  {nextMeeting.dateLabel} · {nextMeeting.timeSlot}
                </p>
                <p className="text-xs text-[#A8A294] truncate">
                  {nextMeeting.leadName} · {nextMeeting.projectTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBookMeeting}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#1C1C1A] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] shrink-0 cursor-pointer hover:border-[#D4AF37]/45 transition-colors"
              >
                Reschedule
              </button>
            </section>
          )}

          {/* Recent Activity */}
          <section aria-label="Recent activity">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF]">
                Recent activity
              </h2>
              <button
                type="button"
                onClick={onOpenNotifications}
                className="text-xs font-medium text-[#F0D57A] hover:text-white inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>Inbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
              {notifications.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={onOpenNotifications}
                  className="w-full py-3.5 px-1 -mx-1 rounded-lg flex items-start justify-between gap-3 text-left hover:bg-[#141414] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#FFFFFF] leading-snug mb-0.5">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#A8A294] truncate">
                      {item.category} · {item.timestamp}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
