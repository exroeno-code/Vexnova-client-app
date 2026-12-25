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
  AlertChannelSetting,
  AppNotification,
  ClientInvoice,
  ClientQuote,
  CustomerProfile,
  DataViewState,
  DocumentReference,
  LeadMeeting,
  LocalClientPreferences,
  MainTab,
  NewServiceRequestInput,
  NewSupportTicketInput,
  Project,
  ServiceDivisionId,
  ServiceRequest,
  SupportTicket,
  TeamMember,
  TeamRole,
} from './domain/models';
import {
  INITIAL_LOCAL_PREFERENCES,
  SAMPLE_INVOICES,
  SAMPLE_MEETINGS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_PROFILE,
  SAMPLE_PROJECTS,
  SAMPLE_QUOTES,
  SAMPLE_REQUESTS,
  SAMPLE_TEAM,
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
import { BillingScreen } from './screens/BillingScreen';
import { TeamScreen } from './screens/TeamScreen';
import { BookMeetingSheet } from './components/FeatureWidgets';
import { AndroidBlueprintPanel } from './components/AndroidBlueprintPanel';

type SecondaryRoute =
  | null
  | { type: 'project-detail'; projectId: string }
  | { type: 'service-detail'; divisionId: ServiceDivisionId }
  | { type: 'support-list'; preselectedProjectId?: string }
  | { type: 'ticket-detail'; ticketId: string }
  | { type: 'billing'; section: 'quotes' | 'invoices' }
  | { type: 'team' }
  | { type: 'notifications' };

interface MeetingSheetTarget {
  projectId?: string;
  projectCode?: string;
  projectTitle: string;
  leadName: string;
}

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
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [requests, setRequests] = useState<ServiceRequest[]>(SAMPLE_REQUESTS);
  const [tickets, setTickets] = useState<SupportTicket[]>(SAMPLE_TICKETS);
  const [team, setTeam] = useState<TeamMember[]>(SAMPLE_TEAM);
  const [quotes, setQuotes] = useState<ClientQuote[]>(SAMPLE_QUOTES);
  const [invoices, setInvoices] = useState<ClientInvoice[]>(SAMPLE_INVOICES);
  const [meetings, setMeetings] = useState<LeadMeeting[]>(SAMPLE_MEETINGS);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);

  const [meetingSheetTarget, setMeetingSheetTarget] =
    useState<MeetingSheetTarget | null>(null);
  const [preselectedDivisionId, setPreselectedDivisionId] = useState<
    ServiceDivisionId | undefined
  >(undefined);
  const [requestsInitialMode, setRequestsInitialMode] = useState<
    'history' | 'new'
  >('history');

  const uploaderName = profile.displayName || profile.email;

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

  const pushNotification = (
    category: AppNotification['category'],
    title: string,
    body: string,
    targetRoute?: AppNotification['targetRoute']
  ) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        title,
        body,
        timestamp: 'Just now',
        isRead: false,
        targetRoute,
      },
      ...prev,
    ]);
  };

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
    setMeetingSheetTarget(null);
    setIsAuthenticated(false);
  };

  const handleSelectTab = (tab: MainTab) => {
    setSecondaryRoute(null);
    setActiveTab(tab);
    if (tab === 'requests') {
      setRequestsInitialMode('history');
    }
  };

  const handleUpdateAlertPreference = (
    eventKey: keyof LocalClientPreferences,
    channel: keyof AlertChannelSetting,
    enabled: boolean
  ) => {
    setPreferences((prev) => ({
      ...prev,
      [eventKey]: {
        ...prev[eventKey],
        [channel]: enabled,
      },
    }));
  };

  // Service Requests
  const handleCreateServiceRequest = async (
    input: NewServiceRequestInput
  ): Promise<ServiceRequest> => {
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    const division = SERVICE_DIVISIONS.find((d) => d.id === input.divisionId);
    const nextNumber = 1049 + requests.length;
    const reqId = `req-${Date.now()}`;
    const created: ServiceRequest = {
      id: reqId,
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
      attachments: (input.attachments ?? []).map((doc) => ({
        ...doc,
        scopeType: 'request',
        scopeId: reqId,
      })),
    };
    setRequests((prev) => [created, ...prev]);
    pushNotification(
      'Request',
      `${created.referenceCode} submitted`,
      `Your request for "${created.projectTitle}" has been recorded.`,
      { type: 'request', requestId: created.id }
    );
    return created;
  };

  const handleUploadRequestFile = (requestId: string, doc: DocumentReference) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, updatedAt: 'Just now', attachments: [doc, ...r.attachments] }
          : r
      )
    );
  };

  const handleRemoveRequestFile = (requestId: string, docId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, attachments: r.attachments.filter((d) => d.id !== docId) }
          : r
      )
    );
  };

  // Support Tickets
  const handleCreateSupportTicket = async (
    input: NewSupportTicketInput
  ): Promise<SupportTicket> => {
    await new Promise((resolve) => window.setTimeout(resolve, 550));
    const project = projects.find((p) => p.id === input.projectId);
    const nextCode = 483 + tickets.length;
    const tktId = `tkt-${Date.now()}`;
    const created: SupportTicket = {
      id: tktId,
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
          senderName: uploaderName,
          body: input.message,
          sentAt: 'Just now',
        },
      ],
      attachments: (input.attachments ?? []).map((doc) => ({
        ...doc,
        scopeType: 'ticket',
        scopeId: tktId,
      })),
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
                  senderName: uploaderName,
                  body,
                  sentAt: 'Just now',
                },
              ],
            }
          : t
      )
    );
  };

  const handleUploadTicketFile = (ticketId: string, doc: DocumentReference) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, updatedAt: 'Just now', attachments: [doc, ...t.attachments] }
          : t
      )
    );
  };

  const handleRemoveTicketFile = (ticketId: string, docId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, attachments: t.attachments.filter((d) => d.id !== docId) }
          : t
      )
    );
  };

  const handleRateTicket = (ticketId: string, stars: number, comment: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, rating: { stars, comment, submittedAt: 'Just now' } }
          : t
      )
    );
  };

  // Projects: Files, Milestone Approvals, Change Requests, Milestone Ratings
  const handleUploadProjectFile = (projectId: string, doc: DocumentReference) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, updatedLabel: 'Just now', documents: [doc, ...p.documents] }
          : p
      )
    );
  };

  const handleRemoveProjectFile = (projectId: string, docId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, documents: p.documents.filter((d) => d.id !== docId) }
          : p
      )
    );
  };

  const handleApproveMilestone = (projectId: string, milestoneId: string) => {
    let milestoneTitle = 'Milestone';
    let projectCode = '';
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        projectCode = p.code;
        const milestones = p.milestones.map((m) => {
          if (m.id !== milestoneId) return m;
          milestoneTitle = m.title;
          return {
            ...m,
            state: 'completed' as const,
            approvedAt: 'Today',
            changeRequestNote: undefined,
          };
        });
        const doneCount = milestones.filter((m) => m.state === 'completed').length;
        const progressPercent = Math.round((doneCount / milestones.length) * 100);
        return {
          ...p,
          milestones,
          progressPercent,
          updatedLabel: 'Just now',
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `Approved milestone "${milestoneTitle}".`,
            },
            ...p.updates,
          ],
        };
      })
    );
    pushNotification(
      'Project',
      `${projectCode || 'Project'} milestone approved`,
      `You signed off on "${milestoneTitle}".`,
      { type: 'project', projectId }
    );
  };

  const handleRequestMilestoneChanges = (
    projectId: string,
    milestoneId: string,
    note: string
  ) => {
    let milestoneTitle = 'Milestone';
    let projectCode = '';
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        projectCode = p.code;
        const milestones = p.milestones.map((m) => {
          if (m.id !== milestoneId) return m;
          milestoneTitle = m.title;
          return {
            ...m,
            state: 'changes_requested' as const,
            changeRequestNote: note,
          };
        });
        return {
          ...p,
          milestones,
          updatedLabel: 'Just now',
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `Requested changes on "${milestoneTitle}": ${note}`,
            },
            ...p.updates,
          ],
        };
      })
    );
    pushNotification(
      'Project',
      `Changes requested · ${projectCode || 'Project'}`,
      `Your team lead was notified about "${milestoneTitle}".`,
      { type: 'project', projectId }
    );
  };

  const handleRateMilestone = (
    projectId: string,
    milestoneId: string,
    stars: number,
    comment: string
  ) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId
                  ? { ...m, rating: { stars, comment, submittedAt: 'Just now' } }
                  : m
              ),
            }
          : p
      )
    );
  };

  // Team Management
  const handleInviteTeamMember = (input: {
    email: string;
    name: string;
    role: Exclude<TeamRole, 'Owner'>;
    projectAccess: string;
  }) => {
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name: input.name,
      email: input.email,
      role: input.role,
      status: 'Pending',
      addedAt: 'Just now',
      projectAccess: input.projectAccess,
    };
    setTeam((prev) => [...prev, member]);
    pushNotification(
      'Team',
      `Invite sent to ${member.email}`,
      `Added as ${member.role} for ${member.projectAccess}.`,
      { type: 'team' }
    );
  };

  const handleRevokeTeamMember = (memberId: string) => {
    setTeam((prev) => prev.filter((m) => m.id !== memberId));
  };

  // Quotes & Invoices (M-Pesa preview)
  const handleAcceptQuote = (quoteId: string) => {
    let refCode = '';
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.id !== quoteId) return q;
        refCode = q.referenceCode;
        return { ...q, status: 'Accepted', decidedAt: 'Today' };
      })
    );
    pushNotification(
      'Billing',
      `${refCode || 'Quote'} accepted`,
      'Our delivery lead will prepare the kickoff invoice shortly.',
      { type: 'billing', section: 'quotes' }
    );
  };

  const handleDeclineQuote = (quoteId: string, reason: string) => {
    let refCode = '';
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.id !== quoteId) return q;
        refCode = q.referenceCode;
        return {
          ...q,
          status: 'Declined',
          decisionNote: reason || undefined,
          decidedAt: 'Today',
        };
      })
    );
    pushNotification(
      'Billing',
      `${refCode || 'Quote'} declined`,
      reason || 'Your decision has been recorded.',
      { type: 'billing', section: 'quotes' }
    );
  };

  const handleInvoicePaid = (
    invoiceId: string,
    phone: string,
    receiptCode: string
  ) => {
    let refCode = '';
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        refCode = inv.referenceCode;
        return {
          ...inv,
          status: 'Paid',
          paidAt: 'Today',
          mpesaPhone: phone,
          mpesaReceiptCode: receiptCode,
        };
      })
    );
    pushNotification(
      'Billing',
      `Payment received · ${refCode || 'Invoice'}`,
      `M-Pesa receipt ${receiptCode} (preview simulation).`,
      { type: 'billing', section: 'invoices' }
    );
  };

  // Meetings
  const handleBookMeeting = (
    meeting: Omit<LeadMeeting, 'id' | 'status' | 'createdAt'>
  ) => {
    const created: LeadMeeting = {
      ...meeting,
      id: `mtg-${Date.now()}`,
      status: 'Requested',
      createdAt: 'Just now',
    };
    setMeetings((prev) => [created, ...prev]);
    setMeetingSheetTarget(null);
    pushNotification(
      'Project',
      `Call requested · ${created.dateLabel}`,
      `${created.timeSlot} with ${created.leadName} (${created.projectTitle}).`,
      created.projectId
        ? { type: 'project', projectId: created.projectId }
        : undefined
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
    } else if (target.type === 'billing') {
      setSecondaryRoute({ type: 'billing', section: target.section });
    } else if (target.type === 'team') {
      setSecondaryRoute({ type: 'team' });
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
    } else if (target === 'billing') {
      setSecondaryRoute({ type: 'billing', section: 'quotes' });
    } else if (target === 'team') {
      setSecondaryRoute({ type: 'team' });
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
    : secondaryRoute?.type === 'billing'
    ? 'Quotes & Invoices'
    : secondaryRoute?.type === 'team'
    ? 'Company Team'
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
          uploadedBy={uploaderName}
          onBack={() => setSecondaryRoute(null)}
          onOpenSupportForProject={(projectId) =>
            setSecondaryRoute({
              type: 'support-list',
              preselectedProjectId: projectId,
            })
          }
          onOpenBookMeeting={(project) =>
            setMeetingSheetTarget({
              projectId: project.id,
              projectCode: project.code,
              projectTitle: project.title,
              leadName: project.leadContact,
            })
          }
          onOpenTeam={() => setSecondaryRoute({ type: 'team' })}
          onUploadFile={handleUploadProjectFile}
          onRemoveFile={handleRemoveProjectFile}
          onApproveMilestone={handleApproveMilestone}
          onRequestMilestoneChanges={handleRequestMilestoneChanges}
          onRateMilestone={handleRateMilestone}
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
          uploadedBy={uploaderName}
          onBack={() => setSecondaryRoute({ type: 'support-list' })}
          onSendReply={handleSendTicketReply}
          onUploadFile={handleUploadTicketFile}
          onRemoveFile={handleRemoveTicketFile}
          onRateTicket={handleRateTicket}
        />
      );
    }

    if (secondaryRoute?.type === 'billing') {
      return (
        <BillingScreen
          quotes={quotes}
          invoices={invoices}
          initialSection={secondaryRoute.section}
          onBack={() => setSecondaryRoute(null)}
          onAcceptQuote={handleAcceptQuote}
          onDeclineQuote={handleDeclineQuote}
          onInvoicePaid={handleInvoicePaid}
        />
      );
    }

    if (secondaryRoute?.type === 'team') {
      return (
        <TeamScreen
          team={team}
          projects={projects}
          onBack={() => setSecondaryRoute(null)}
          onInvite={handleInviteTeamMember}
          onRevoke={handleRevokeTeamMember}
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
            quotes={quotes}
            invoices={invoices}
            meetings={meetings}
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
            onOpenBilling={(section) =>
              setSecondaryRoute({ type: 'billing', section })
            }
            onOpenBookMeeting={() => {
              const leadProject = projects[0];
              setMeetingSheetTarget({
                projectId: leadProject?.id,
                projectCode: leadProject?.code,
                projectTitle: leadProject?.title ?? 'VEXNOVA LABS Engagement',
                leadName: leadProject?.leadContact ?? 'VEXNOVA Project Lead',
              });
            }}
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
            uploadedBy={uploaderName}
            viewState={viewState}
            initialMode={requestsInitialMode}
            preselectedDivisionId={preselectedDivisionId}
            onRetry={() => setViewState('default')}
            onSubmitRequest={handleCreateServiceRequest}
            onUploadRequestFile={handleUploadRequestFile}
            onRemoveRequestFile={handleRemoveRequestFile}
            onConsumePreselect={() => setPreselectedDivisionId(undefined)}
          />
        );
      case 'account':
        return (
          <AccountScreen
            profile={profile}
            preferences={preferences}
            pendingQuotesCount={quotes.filter((q) => q.status === 'Pending').length}
            unpaidInvoicesCount={
              invoices.filter((i) => i.status !== 'Paid').length
            }
            teamCount={team.length}
            onUpdateDisplayName={(displayName) =>
              setProfile((prev) => ({ ...prev, displayName }))
            }
            onUpdatePreferences={handleUpdateAlertPreference}
            onOpenBilling={(section = 'quotes') =>
              setSecondaryRoute({ type: 'billing', section })
            }
            onOpenTeam={() => setSecondaryRoute({ type: 'team' })}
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
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] lg:bg-[radial-gradient(ellipse_at_top_left,_rgba(124,58,237,0.09)_0%,_rgba(10,10,10,0)_45%),radial-gradient(ellipse_at_bottom_right,_rgba(37,99,235,0.06)_0%,_rgba(10,10,10,0)_45%),#0A0A0A]">
      <div className="mx-auto max-w-[1200px] lg:min-h-screen lg:px-10 lg:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-16">
        {/* Android Device Viewport */}
        <main className="w-full lg:w-[404px] lg:shrink-0">
          <div className="relative flex flex-col min-h-screen lg:min-h-0 lg:h-[820px] lg:max-h-[90vh] bg-[#0A0A0A] lg:rounded-[40px] lg:border lg:border-white/[0.12] lg:shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden">
            {/* Subtle Desktop Status Bar */}
            <div className="hidden lg:flex items-center justify-between px-7 pt-3.5 pb-1 text-[11px] font-mono text-[#A1A1AA] bg-[#0A0A0A] shrink-0 select-none">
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
                className="shrink-0 bg-[#121214]/95 backdrop-blur-md border-t border-[#27272A] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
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
                              ? 'bg-[#7C3AED]/20 text-[#A78BFA]'
                              : 'text-[#A1A1AA] group-hover:text-[#FAFAFA]'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span
                          className={`text-[10.5px] font-medium whitespace-nowrap ${
                            isActive ? 'text-[#FAFAFA]' : 'text-[#A1A1AA]'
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

      {/* Dual-mode Book Meeting Sheet */}
      {meetingSheetTarget && (
        <BookMeetingSheet
          projectId={meetingSheetTarget.projectId}
          projectCode={meetingSheetTarget.projectCode}
          projectTitle={meetingSheetTarget.projectTitle}
          leadName={meetingSheetTarget.leadName}
          onClose={() => setMeetingSheetTarget(null)}
          onConfirm={handleBookMeeting}
        />
      )}
    </div>
  );
}
