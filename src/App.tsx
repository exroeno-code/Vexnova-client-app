/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  FileText,
  FolderKanban,
  Home,
  Layers,
  User,
} from 'lucide-react';
import type {
  AppNotification,
  CustomerProfile,
  DataViewState,
  LocalClientPreferences,
  MainTab,
  NewServiceRequestInput,
  NewSupportTicketInput,
  Project,
  ServiceDivisionId,
  ServiceRequest,
  SupportTicket,
} from './domain/models';
import {
  INITIAL_LOCAL_PREFERENCES,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_PROFILE,
  SAMPLE_PROJECTS,
  SAMPLE_REQUESTS,
  SAMPLE_TICKETS,
  SERVICE_DIVISIONS,
} from './data/sampleData';
import { WelcomeAuthScreen } from './screens/WelcomeAuthScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { ProjectDetailsScreen, ProjectsScreen } from './screens/ProjectsScreen';
import { ServiceDetailScreen, ServicesScreen } from './screens/ServicesScreen';
import { RequestsScreen } from './screens/RequestsScreen';
import { SupportScreen, TicketConversationScreen } from './screens/SupportScreen';
import { AccountScreen } from './screens/AccountScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { AndroidBlueprintPanel } from './components/AndroidBlueprintPanel';

type SecondaryRoute =
  | null
  | { type: 'project-detail'; projectId: string }
  | { type: 'service-detail'; divisionId: ServiceDivisionId }
  | { type: 'support-list'; preselectedProjectId?: string }
  | { type: 'ticket-detail'; ticketId: string }
  | { type: 'notifications' };

const NAV_ITEMS: { id: MainTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-[20px] h-[20px]" /> },
  {
    id: 'projects',
    label: 'Projects',
    icon: <FolderKanban className="w-[20px] h-[20px]" />,
  },
  { id: 'services', label: 'Services', icon: <Layers className="w-[20px] h-[20px]" /> },
  { id: 'requests', label: 'Requests', icon: <FileText className="w-[20px] h-[20px]" /> },
  { id: 'account', label: 'Account', icon: <User className="w-[20px] h-[20px]" /> },
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [secondaryRoute, setSecondaryRoute] = useState<SecondaryRoute>(null);
  const [viewState, setViewState] = useState<DataViewState>('default');

  const [profile, setProfile] = useState<CustomerProfile>(SAMPLE_PROFILE);
  const [preferences, setPreferences] = useState<LocalClientPreferences>(
    INITIAL_LOCAL_PREFERENCES
  );
  const [projects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [requests, setRequests] = useState<ServiceRequest[]>(SAMPLE_REQUESTS);
  const [tickets, setTickets] = useState<SupportTicket[]>(SAMPLE_TICKETS);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);

  const [preselectedDivisionId, setPreselectedDivisionId] = useState<
    ServiceDivisionId | undefined
  >(undefined);
  const [requestsInitialMode, setRequestsInitialMode] = useState<
    'history' | 'new'
  >('history');

  const currentProject = useMemo(
    () =>
      secondaryRoute?.type === 'project-detail'
        ? projects.find((p) => p.id === secondaryRoute.projectId) ?? null
        : null,
    [projects, secondaryRoute]
  );

  const currentDivision = useMemo(
    () =>
      secondaryRoute?.type === 'service-detail'
        ? SERVICE_DIVISIONS.find((d) => d.id === secondaryRoute.divisionId) ??
          null
        : null,
    [secondaryRoute]
  );

  const currentTicket = useMemo(
    () =>
      secondaryRoute?.type === 'ticket-detail'
        ? tickets.find((t) => t.id === secondaryRoute.ticketId) ?? null
        : null,
    [tickets, secondaryRoute]
  );

  const handleAuthenticated = (email?: string) => {
    if (email) {
      setProfile((prev) => ({ ...prev, email }));
    }
    setIsAuthenticated(true);
    setActiveTab('home');
    setSecondaryRoute(null);
  };

  const handleSignOut = () => {
    setSecondaryRoute(null);
    setIsAuthenticated(false);
  };

  const handleSelectTab = (tab: MainTab) => {
    setSecondaryRoute(null);
    setActiveTab(tab);
    if (tab === 'requests') {
      setRequestsInitialMode('history');
    }
  };

  const handleCreateServiceRequest = async (
    input: NewServiceRequestInput
  ): Promise<ServiceRequest> => {
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    const division = SERVICE_DIVISIONS.find((d) => d.id === input.divisionId);
    const nextNumber = 1049 + requests.length;
    const created: ServiceRequest = {
      id: `req-${Date.now()}`,
      referenceCode: `SR-${nextNumber}`,
      divisionId: input.divisionId,
      divisionName: division?.title ?? 'VEXNOVA LABS',
      projectTitle: input.projectTitle,
      description: input.description,
      requirements: input.requirements,
      timeline: input.timeline,
      status: 'Submitted',
      createdAt: 'Today',
      updatedAt: 'Just now',
    };
    setRequests((prev) => [created, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        category: 'Request',
        title: `${created.referenceCode} submitted`,
        body: `Your request for "${created.projectTitle}" has been recorded.`,
        timestamp: 'Just now',
        isRead: false,
        targetRoute: { type: 'request', requestId: created.id },
      },
      ...prev,
    ]);
    return created;
  };

  const handleCreateSupportTicket = async (
    input: NewSupportTicketInput
  ): Promise<SupportTicket> => {
    await new Promise((resolve) => window.setTimeout(resolve, 550));
    const project = projects.find((p) => p.id === input.projectId);
    const nextCode = 483 + tickets.length;
    const created: SupportTicket = {
      id: `tkt-${Date.now()}`,
      referenceCode: `SUP-${nextCode}`,
      subject: input.subject,
      projectId: project?.id,
      projectTitle: project?.title,
      priority: input.priority,
      status: 'Open',
      updatedAt: 'Just now',
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderType: 'customer',
          senderName: profile.displayName || profile.email,
          body: input.message,
          sentAt: 'Just now',
        },
      ],
    };
    setTickets((prev) => [created, ...prev]);
    return created;
  };

  const handleSendTicketReply = async (ticketId: string, body: string) => {
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: t.status === 'Resolved' ? 'Open' : t.status,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderType: 'customer',
                  senderName: profile.displayName || profile.email,
                  body,
                  sentAt: 'Just now',
                },
              ],
            }
          : t
      )
    );
  };

  const handleOpenNotification = (notification: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n))
    );
    const target = notification.targetRoute;
    if (!target) return;
    if (target.type === 'project') {
      setSecondaryRoute({ type: 'project-detail', projectId: target.projectId });
    } else if (target.type === 'ticket') {
      setSecondaryRoute({ type: 'ticket-detail', ticketId: target.ticketId });
    } else if (target.type === 'request') {
      setSecondaryRoute(null);
      setActiveTab('requests');
    } else if (target.type === 'account') {
      setSecondaryRoute(null);
      setActiveTab('account');
    }
  };

  const handleQuickJump = (target: string) => {
    if (target === 'welcome') {
      setIsAuthenticated(false);
      setSecondaryRoute(null);
      return;
    }
    setIsAuthenticated(true);
    if (target === 'support') {
      setSecondaryRoute({ type: 'support-list' });
    } else if (target === 'notifications') {
      setSecondaryRoute({ type: 'notifications' });
    } else {
      setSecondaryRoute(null);
      setActiveTab(target as MainTab);
    }
  };

  const currentViewLabel = !isAuthenticated
    ? 'Welcome & Sign-In'
    : secondaryRoute?.type === 'project-detail'
    ? 'Project Details'
    : secondaryRoute?.type === 'service-detail'
    ? 'Service Details'
    : secondaryRoute?.type === 'support-list'
    ? 'Support Tickets'
    : secondaryRoute?.type === 'ticket-detail'
    ? 'Ticket Conversation'
    : secondaryRoute?.type === 'notifications'
    ? 'Notifications'
    : activeTab.charAt(0).toUpperCase() + activeTab.slice(1);

  const renderAppScreen = () => {
    if (!isAuthenticated) {
      return <WelcomeAuthScreen onAuthenticated={handleAuthenticated} />;
    }

    if (secondaryRoute?.type === 'project-detail' && currentProject) {
      return (
        <ProjectDetailsScreen
          project={currentProject}
          onBack={() => setSecondaryRoute(null)}
          onOpenSupportForProject={(projectId) =>
            setSecondaryRoute({
              type: 'support-list',
              preselectedProjectId: projectId,
            })
          }
        />
      );
    }

    if (secondaryRoute?.type === 'service-detail' && currentDivision) {
      return (
        <ServiceDetailScreen
          division={currentDivision}
          onBack={() => setSecondaryRoute(null)}
          onRequestService={(divisionId) => {
            setPreselectedDivisionId(divisionId);
            setRequestsInitialMode('new');
            setSecondaryRoute(null);
            setActiveTab('requests');
          }}
        />
      );
    }

    if (secondaryRoute?.type === 'support-list') {
      return (
        <SupportScreen
          tickets={tickets}
          projects={projects}
          viewState={viewState}
          preselectedProjectId={secondaryRoute.preselectedProjectId}
          onBack={() => setSecondaryRoute(null)}
          onRetry={() => setViewState('default')}
          onSelectTicket={(ticketId) =>
            setSecondaryRoute({ type: 'ticket-detail', ticketId })
          }
          onCreateTicket={handleCreateSupportTicket}
        />
      );
    }

    if (secondaryRoute?.type === 'ticket-detail' && currentTicket) {
      return (
        <TicketConversationScreen
          ticket={currentTicket}
          onBack={() => setSecondaryRoute({ type: 'support-list' })}
          onSendReply={handleSendTicketReply}
        />
      );
    }

    if (secondaryRoute?.type === 'notifications') {
      return (
        <NotificationsScreen
          notifications={notifications}
          viewState={viewState}
          onBack={() => setSecondaryRoute(null)}
          onRetry={() => setViewState('default')}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
          }
          onOpenNotification={handleOpenNotification}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeDashboardScreen
            profile={profile}
            projects={projects}
            requests={requests}
            tickets={tickets}
            notifications={notifications}
            viewState={viewState}
            onRetry={() => setViewState('default')}
            onOpenNotifications={() =>
              setSecondaryRoute({ type: 'notifications' })
            }
            onNavigateTab={handleSelectTab}
            onOpenProject={(projectId) =>
              setSecondaryRoute({ type: 'project-detail', projectId })
            }
            onOpenNewRequest={() => {
              setRequestsInitialMode('new');
              setPreselectedDivisionId('software-engineering');
              setActiveTab('requests');
            }}
            onOpenSupport={() => setSecondaryRoute({ type: 'support-list' })}
          />
        );
      case 'projects':
        return (
          <ProjectsScreen
            projects={projects}
            viewState={viewState}
            onRetry={() => setViewState('default')}
            onSelectProject={(projectId) =>
              setSecondaryRoute({ type: 'project-detail', projectId })
            }
            onExploreServices={() => handleSelectTab('services')}
          />
        );
      case 'services':
        return (
          <ServicesScreen
            divisions={SERVICE_DIVISIONS}
            onSelectDivision={(divisionId) =>
              setSecondaryRoute({ type: 'service-detail', divisionId })
            }
          />
        );
      case 'requests':
        return (
          <RequestsScreen
            requests={requests}
            divisions={SERVICE_DIVISIONS}
            viewState={viewState}
            initialMode={requestsInitialMode}
            preselectedDivisionId={preselectedDivisionId}
            onRetry={() => setViewState('default')}
            onSubmitRequest={handleCreateServiceRequest}
            onConsumePreselect={() => setPreselectedDivisionId(undefined)}
          />
        );
      case 'account':
        return (
          <AccountScreen
            profile={profile}
            preferences={preferences}
            onUpdateDisplayName={(displayName) =>
              setProfile((prev) => ({ ...prev, displayName }))
            }
            onUpdatePreferences={(patch) =>
              setPreferences((prev) => ({ ...prev, ...patch }))
            }
            onOpenSupport={() => setSecondaryRoute({ type: 'support-list' })}
            onOpenNotifications={() =>
              setSecondaryRoute({ type: 'notifications' })
            }
            onSignOut={handleSignOut}
          />
        );
    }
  };

  const showBottomNav =
    isAuthenticated && secondaryRoute?.type !== 'ticket-detail';

  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F3F4F8] lg:bg-[radial-gradient(ellipse_at_top_left,_rgba(124,106,230,0.09)_0%,_rgba(9,10,15,0)_45%),radial-gradient(ellipse_at_bottom_right,_rgba(59,130,246,0.06)_0%,_rgba(9,10,15,0)_45%),#090A0F]">
      <div className="mx-auto max-w-[1200px] lg:min-h-screen lg:px-10 lg:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-16">
        {/* Android Device Viewport */}
        <main className="w-full lg:w-[404px] lg:shrink-0">
          <div className="relative flex flex-col min-h-screen lg:min-h-0 lg:h-[820px] lg:max-h-[90vh] bg-[#090A0F] lg:rounded-[40px] lg:border lg:border-white/[0.12] lg:shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden">
            {/* Subtle Desktop Status Bar */}
            <div className="hidden lg:flex items-center justify-between px-7 pt-3.5 pb-1 text-[11px] font-mono text-[#B4B9C9] bg-[#090A0F] shrink-0 select-none">
              <span className="tabular-nums">11:24</span>
              <div className="w-16 h-4 rounded-full bg-black border border-white/[0.08]" />
              <span className="tabular-nums">5G</span>
            </div>

            {/* Scrollable Screen Body */}
            <div className="flex-1 overflow-y-auto vex-scroll">
              {renderAppScreen()}
            </div>

            {/* Fixed 5-Item Material 3 Bottom Navigation */}
            {showBottomNav && (
              <nav
                aria-label="Primary navigation"
                className="shrink-0 bg-[#0F1117]/95 backdrop-blur-md border-t border-white/[0.08] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
              >
                <div className="grid grid-cols-5 items-center">
                  {NAV_ITEMS.map((item) => {
                    const isActive = !secondaryRoute && activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className="min-h-[52px] flex flex-col items-center justify-center gap-1 group cursor-pointer"
                      >
                        <span
                          className={`px-3.5 py-1 rounded-full transition-colors ${
                            isActive
                              ? 'bg-[#7C6AE6]/20 text-[#9E8FF5]'
                              : 'text-[#848B9F] group-hover:text-[#D1D5E2]'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span
                          className={`text-[10.5px] font-medium whitespace-nowrap ${
                            isActive ? 'text-[#F3F4F8]' : 'text-[#848B9F]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}
          </div>
        </main>

        {/* Desktop Companion Panel (Preview State Controls & Kotlin Architecture) */}
        <div className="hidden lg:flex flex-1 justify-start">
          <AndroidBlueprintPanel
            currentViewLabel={currentViewLabel}
            viewState={viewState}
            isAuthenticated={isAuthenticated}
            onChangeViewState={setViewState}
            onQuickJump={handleQuickJump}
          />
        </div>
      </div>
    </div>
  );
}
