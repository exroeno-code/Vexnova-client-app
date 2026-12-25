/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  FolderKanban,
  Home,
  Layers,
  User,
} from 'lucide-react';
import type {
  AccountActivityEvent,
  AlertChannelSetting,
  AppNotification,
  CommunicationPreferences,
  DataViewState,
  DocumentReference,
  LeadMeeting,
  LocalClientPreferences,
  MainTab,
  NewServiceRequestInput,
  NewSupportTicketInput,
  OrganizationSettings,
  PaymentRecord,
  PersistedClientState,
  Project,
  RequestDraft,
  ServiceDivisionId,
  ServiceRequest,
  SupportTicket,
  TeamMember,
  TeamRole,
} from './domain/models';
import {
  SERVICE_DIVISIONS,
  createInitialPersistedState,
} from './data/sampleData';
import {
  clearPersistedState,
  isSafeAvatarUrl,
  loadPersistedState,
  savePersistedState,
} from './lib/previewStorage';
import { normalizeDisplayName } from './lib/profile';
import {
  canRevokeSession,
  isQuoteDecidable,
  recalculateProjectProgress,
} from './lib/clientHelpers';
import { WelcomeAuthScreen } from './screens/WelcomeAuthScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { ProjectDetailsScreen, ProjectsScreen } from './screens/ProjectsScreen';
import { ServiceDetailScreen, ServicesScreen } from './screens/ServicesScreen';
import { RequestsScreen } from './screens/RequestsScreen';
import { SupportScreen, TicketConversationScreen } from './screens/SupportScreen';
import { AccountScreen } from './screens/AccountScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { BillingScreen, type BillingSection } from './screens/BillingScreen';
import { TeamScreen } from './screens/TeamScreen';
import { BookMeetingSheet } from './components/FeatureWidgets';
import { AndroidBlueprintPanel } from './components/AndroidBlueprintPanel';
import { LiveStatusRegion } from './components/VexnovaUI';

type SecondaryRoute =
  | null
  | { type: 'project-detail'; projectId: string }
  | { type: 'service-detail'; divisionId: ServiceDivisionId }
  | { type: 'support-list'; preselectedProjectId?: string }
  | { type: 'ticket-detail'; ticketId: string }
  | { type: 'billing'; section: BillingSection }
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
  const [store, setStore] = useState<PersistedClientState>(() =>
    loadPersistedState(createInitialPersistedState())
  );
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [secondaryRoute, setSecondaryRoute] = useState<SecondaryRoute>(null);
  const [viewState, setViewState] = useState<DataViewState>('default');
  const [meetingSheetTarget, setMeetingSheetTarget] =
    useState<MeetingSheetTarget | null>(null);
  const [preselectedDivisionId, setPreselectedDivisionId] = useState<
    ServiceDivisionId | undefined
  >(undefined);
  const [requestsInitialMode, setRequestsInitialMode] = useState<
    'history' | 'new'
  >('history');
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const announce = (msg: string) => {
    setLiveAnnouncement('');
    window.setTimeout(() => setLiveAnnouncement(msg), 20);
  };

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    savePersistedState(store);
  }, [store]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab, secondaryRoute]);

  const {
    isAuthenticated,
    profile,
    organization,
    preferences,
    commPrefs,
    projects,
    requests,
    drafts,
    tickets,
    team,
    quotes,
    invoices,
    payments,
    subscriptions,
    meetings,
    notifications,
    activityLog,
    sessions,
  } = store;

  const uploaderName = profile.displayName || profile.email;

  const appendActivity = (
    prev: PersistedClientState,
    category: AccountActivityEvent['category'],
    title: string,
    detail: string
  ): AccountActivityEvent[] => [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      title,
      detail,
      timestamp: 'Just now',
    },
    ...prev.activityLog,
  ];

  const appendNotification = (
    prev: PersistedClientState,
    category: AppNotification['category'],
    title: string,
    body: string,
    targetRoute?: AppNotification['targetRoute']
  ): AppNotification[] => [
    {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      title,
      body,
      timestamp: 'Just now',
      isRead: false,
      targetRoute,
    },
    ...prev.notifications,
  ];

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
    setStore((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: email ? { ...prev.profile, email } : prev.profile,
      activityLog: appendActivity(
        prev,
        'Security',
        'Signed in to preview portal',
        email || prev.profile.email
      ),
    }));
    setActiveTab('home');
    setSecondaryRoute(null);
  };

  const handleSignOut = () => {
    setSecondaryRoute(null);
    setMeetingSheetTarget(null);
    setStore((prev) => ({
      ...prev,
      isAuthenticated: false,
      activityLog: appendActivity(
        prev,
        'Security',
        'Signed out of session',
        'Returned to welcome screen'
      ),
    }));
  };

  const handleResetPreviewData = () => {
    clearPersistedState();
    setMeetingSheetTarget(null);
    setStore(createInitialPersistedState());
    setSecondaryRoute(null);
    setActiveTab('home');
    announce('Sample preview data reset to defaults.');
  };

  const handleSelectTab = (tab: MainTab) => {
    setSecondaryRoute(null);
    setActiveTab(tab);
    if (tab === 'requests') setRequestsInitialMode('history');
  };

  // Profile, Organization, Comm Prefs, Sessions (Module 07)
  const handleUpdateDisplayName = (rawDisplayName: string) => {
    const displayName = normalizeDisplayName(rawDisplayName);
    setStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, displayName },
      activityLog: appendActivity(
        prev,
        'Profile',
        'Updated display name',
        displayName || 'Cleared display name'
      ),
    }));
    announce('Display name updated.');
  };

  const handleUpdateAvatar = (avatarUrl: string | null) => {
    if (avatarUrl !== null && !isSafeAvatarUrl(avatarUrl)) {
      return;
    }
    setStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, avatarUrl },
      activityLog: appendActivity(
        prev,
        'Profile',
        avatarUrl ? 'Updated profile picture' : 'Removed profile picture',
        'Stored locally in preview'
      ),
    }));
  };

  const handleUpdateOrganization = (org: OrganizationSettings) => {
    setStore((prev) => ({
      ...prev,
      organization: org,
      activityLog: appendActivity(
        prev,
        'Profile',
        'Updated organization settings',
        org.companyName
      ),
    }));
  };

  const handleUpdateAlertPreference = (
    eventKey: keyof LocalClientPreferences,
    channel: keyof AlertChannelSetting,
    enabled: boolean
  ) => {
    setStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [eventKey]: {
          ...prev.preferences[eventKey],
          [channel]: enabled,
        },
      },
    }));
  };

  const handleUpdateCommPrefs = (patch: Partial<CommunicationPreferences>) => {
    setStore((prev) => ({
      ...prev,
      commPrefs: { ...prev.commPrefs, ...patch },
    }));
  };

  const handleRevokeSession = (sessionId: string) => {
    setStore((prev) => {
      const target = prev.sessions.find((s) => s.id === sessionId);
      if (!target || !canRevokeSession(target)) {
        return prev;
      }
      return {
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sessionId),
        activityLog: appendActivity(
          prev,
          'Security',
          'Revoked active session',
          `${target.device} (${target.browserOrApp})`
        ),
      };
    });
    announce('Revoked selected session.');
  };

  const handleRevokeOtherSessions = () => {
    setStore((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.isCurrent),
      activityLog: appendActivity(
        prev,
        'Security',
        'Signed out all other devices',
        'Only this browser session remains active'
      ),
    }));
    announce('Signed out all other devices.');
  };

  // Service Requests & Drafts (Module 03)
  const handleSaveDraft = (
    draftInput: Omit<RequestDraft, 'id' | 'savedAt'> & { id?: string }
  ) => {
    setStore((prev) => {
      const id = draftInput.id ?? `draft-${Date.now()}`;
      const nextDraft: RequestDraft = {
        ...draftInput,
        id,
        savedAt: 'Just now',
      };
      const exists = prev.drafts.some((d) => d.id === id);
      return {
        ...prev,
        drafts: exists
          ? prev.drafts.map((d) => (d.id === id ? nextDraft : d))
          : [nextDraft, ...prev.drafts],
        activityLog: appendActivity(
          prev,
          'Request',
          'Saved request draft',
          nextDraft.projectTitle
        ),
      };
    });
  };

  const handleDeleteDraft = (draftId: string) => {
    setStore((prev) => ({
      ...prev,
      drafts: prev.drafts.filter((d) => d.id !== draftId),
    }));
  };

  const handleCreateServiceRequest = async (
    input: NewServiceRequestInput,
    fromDraftId?: string
  ): Promise<ServiceRequest> => {
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    const division = SERVICE_DIVISIONS.find((d) => d.id === input.divisionId);
    const reqId = `req-${Date.now()}`;
    const created: ServiceRequest = {
      id: reqId,
      referenceCode: `SR-${1049 + requests.length}`,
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
    setStore((prev) => ({
      ...prev,
      requests: [created, ...prev.requests],
      drafts: fromDraftId
        ? prev.drafts.filter((d) => d.id !== fromDraftId)
        : prev.drafts,
      notifications: appendNotification(
        prev,
        'Request',
        `${created.referenceCode} submitted`,
        `Your request for "${created.projectTitle}" has been recorded.`,
        { type: 'request', requestId: created.id }
      ),
      activityLog: appendActivity(
        prev,
        'Request',
        `Submitted ${created.referenceCode}`,
        created.projectTitle
      ),
    }));
    return created;
  };

  const handleUploadRequestFile = (requestId: string, doc: DocumentReference) => {
    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? { ...r, updatedAt: 'Just now', attachments: [doc, ...r.attachments] }
          : r
      ),
    }));
  };

  const handleRemoveRequestFile = (requestId: string, docId: string) => {
    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? { ...r, attachments: r.attachments.filter((d) => d.id !== docId) }
          : r
      ),
    }));
  };

  // Support Tickets (Module 04)
  const handleCreateSupportTicket = async (
    input: NewSupportTicketInput
  ): Promise<SupportTicket> => {
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    const project = projects.find((p) => p.id === input.projectId);
    const tktId = `tkt-${Date.now()}`;
    const created: SupportTicket = {
      id: tktId,
      referenceCode: `SUP-${483 + tickets.length}`,
      subject: input.subject,
      category: input.category,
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
    setStore((prev) => ({
      ...prev,
      tickets: [created, ...prev.tickets],
      activityLog: appendActivity(
        prev,
        'Support',
        `Opened ${created.referenceCode}`,
        `${created.category} · ${created.subject}`
      ),
    }));
    return created;
  };

  const handleSendTicketReply = async (ticketId: string, body: string) => {
    await new Promise((resolve) => window.setTimeout(resolve, 300));
    setStore((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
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
      ),
    }));
  };

  const handleUploadTicketFile = (ticketId: string, doc: DocumentReference) => {
    setStore((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, updatedAt: 'Just now', attachments: [doc, ...t.attachments] }
          : t
      ),
    }));
  };

  const handleRemoveTicketFile = (ticketId: string, docId: string) => {
    setStore((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, attachments: t.attachments.filter((d) => d.id !== docId) }
          : t
      ),
    }));
  };

  const handleRateTicket = (ticketId: string, stars: number, comment: string) => {
    setStore((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, rating: { stars, comment, submittedAt: 'Just now' } }
          : t
      ),
      activityLog: appendActivity(
        prev,
        'Support',
        `Rated support ticket ${stars}/5`,
        comment || 'Resolution feedback submitted'
      ),
    }));
  };

  // Projects (Module 02)
  const handleToggleSubtask = (
    projectId: string,
    taskId: string,
    subtaskId: string
  ) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        let toggledLabel = '';
        let nowDone = false;
        const tasks = p.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.map((s) => {
              if (s.id !== subtaskId) return s;
              toggledLabel = s.title;
              nowDone = !s.completed;
              return { ...s, completed: nowDone };
            }),
          };
        });
        const nextProject: Project = {
          ...p,
          tasks,
          updatedLabel: 'Just now',
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `${nowDone ? 'Completed' : 'Reopened'} subtask "${toggledLabel}".`,
              kind: 'task',
            },
            ...p.updates,
          ],
        };
        announce(
          `${nowDone ? 'Completed' : 'Reopened'} subtask ${toggledLabel}.`
        );
        return {
          ...nextProject,
          progressPercent: recalculateProjectProgress(nextProject),
        };
      }),
    }));
  };

  const handleAddProjectComment = (projectId: string, body: string) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              updatedLabel: 'Just now',
              comments: [
                ...p.comments,
                {
                  id: `pc-${Date.now()}`,
                  author: uploaderName,
                  isFromCustomer: true,
                  body,
                  createdAt: 'Just now',
                },
              ],
              updates: [
                {
                  id: `upd-${Date.now()}`,
                  author: uploaderName,
                  dateLabel: 'Just now',
                  note: `Posted a comment: "${body.slice(0, 72)}"`,
                  kind: 'comment',
                },
                ...p.updates,
              ],
            }
          : p
      ),
    }));
  };

  const handleAcceptDeliverable = (projectId: string, deliverableId: string) => {
    setStore((prev) => {
      let delTitle = 'Deliverable';
      const projects = prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          updatedLabel: 'Just now',
          deliverables: p.deliverables.map((d) => {
            if (d.id !== deliverableId) return d;
            delTitle = d.title;
            return { ...d, status: 'Accepted' as const, revisionNote: undefined };
          }),
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `Accepted deliverable "${delTitle}".`,
              kind: 'deliverable' as const,
            },
            ...p.updates,
          ],
        };
      });
      return {
        ...prev,
        projects,
        activityLog: appendActivity(prev, 'Project', 'Accepted deliverable', delTitle),
      };
    });
  };

  const handleRequestDeliverableRevision = (
    projectId: string,
    deliverableId: string,
    note: string
  ) => {
    setStore((prev) => {
      let delTitle = 'Deliverable';
      const projects = prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          updatedLabel: 'Just now',
          deliverables: p.deliverables.map((d) => {
            if (d.id !== deliverableId) return d;
            delTitle = d.title;
            return { ...d, status: 'Revision Requested' as const, revisionNote: note };
          }),
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `Requested revision on "${delTitle}": ${note}`,
              kind: 'deliverable' as const,
            },
            ...p.updates,
          ],
        };
      });
      return {
        ...prev,
        projects,
        activityLog: appendActivity(prev, 'Project', 'Deliverable revision requested', delTitle),
      };
    });
  };

  const handleUploadProjectFile = (projectId: string, doc: DocumentReference) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              updatedLabel: 'Just now',
              documents: [doc, ...p.documents],
              updates: [
                {
                  id: `upd-${Date.now()}`,
                  author: uploaderName,
                  dateLabel: 'Just now',
                  note: `Uploaded file "${doc.fileName}".`,
                  kind: 'file',
                },
                ...p.updates,
              ],
            }
          : p
      ),
    }));
  };

  const handleRemoveProjectFile = (projectId: string, docId: string) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, documents: p.documents.filter((d) => d.id !== docId) }
          : p
      ),
    }));
  };

  const handleApproveMilestone = (projectId: string, milestoneId: string) => {
    setStore((prev) => {
      let milestoneTitle = 'Milestone';
      let projectCode = '';
      const projects = prev.projects.map((p) => {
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
        const nextProject: Project = {
          ...p,
          milestones,
          updatedLabel: 'Just now',
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `Approved milestone "${milestoneTitle}".`,
              kind: 'milestone',
            },
            ...p.updates,
          ],
        };
        return {
          ...nextProject,
          progressPercent: recalculateProjectProgress(nextProject),
        };
      });
      return {
        ...prev,
        projects,
        notifications: appendNotification(
          prev,
          'Project',
          `${projectCode || 'Project'} milestone approved`,
          `You signed off on "${milestoneTitle}".`,
          { type: 'project', projectId }
        ),
        activityLog: appendActivity(prev, 'Project', 'Approved milestone', `${projectCode} · ${milestoneTitle}`),
      };
    });
  };

  const handleRequestMilestoneChanges = (
    projectId: string,
    milestoneId: string,
    note: string
  ) => {
    setStore((prev) => {
      let milestoneTitle = 'Milestone';
      let projectCode = '';
      const projects = prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        projectCode = p.code;
        return {
          ...p,
          updatedLabel: 'Just now',
          milestones: p.milestones.map((m) => {
            if (m.id !== milestoneId) return m;
            milestoneTitle = m.title;
            return { ...m, state: 'changes_requested' as const, changeRequestNote: note };
          }),
          updates: [
            {
              id: `upd-${Date.now()}`,
              author: uploaderName,
              dateLabel: 'Just now',
              note: `Requested changes on "${milestoneTitle}": ${note}`,
              kind: 'milestone' as const,
            },
            ...p.updates,
          ],
        };
      });
      return {
        ...prev,
        projects,
        notifications: appendNotification(
          prev,
          'Project',
          `Changes requested · ${projectCode || 'Project'}`,
          `Your team lead was notified about "${milestoneTitle}".`,
          { type: 'project', projectId }
        ),
      };
    });
  };

  const handleRateMilestone = (
    projectId: string,
    milestoneId: string,
    stars: number,
    comment: string
  ) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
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
      ),
    }));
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
    setStore((prev) => ({
      ...prev,
      team: [...prev.team, member],
      notifications: appendNotification(
        prev,
        'Team',
        `Invite sent to ${member.email}`,
        `Added as ${member.role} for ${member.projectAccess}.`,
        { type: 'team' }
      ),
      activityLog: appendActivity(prev, 'Team', 'Invited colleague', `${member.email} (${member.role})`),
    }));
  };

  const handleRevokeTeamMember = (memberId: string) => {
    setStore((prev) => ({
      ...prev,
      team: prev.team.filter((m) => m.id !== memberId),
    }));
  };

  // Quotes, Revisions, Invoices, Payments & Subscriptions (Modules 03 & 06)
  const handleAcceptQuote = (quoteId: string) => {
    setStore((prev) => {
      const target = prev.quotes.find((q) => q.id === quoteId);
      if (!target || !isQuoteDecidable(target.status)) return prev;
      const refCode = target.referenceCode;
      const linkedReqId = target.linkedRequestId;
      const quotes = prev.quotes.map((q) =>
        q.id === quoteId ? { ...q, status: 'Accepted' as const, decidedAt: 'Today' } : q
      );
      const requests = linkedReqId
        ? prev.requests.map((r) =>
            r.id === linkedReqId ? { ...r, status: 'Accepted' as const, updatedAt: 'Just now' } : r
          )
        : prev.requests;
      announce(`${refCode} accepted.`);
      return {
        ...prev,
        quotes,
        requests,
        notifications: appendNotification(
          prev,
          'Billing',
          `${refCode} accepted`,
          'Our delivery lead will prepare the kickoff invoice shortly.',
          { type: 'billing', section: 'quotes' }
        ),
        activityLog: appendActivity(prev, 'Billing', `Accepted ${refCode}`, 'Proposal approved'),
      };
    });
  };

  const handleDeclineQuote = (quoteId: string, reason: string) => {
    const cleanReason = reason.trim().slice(0, 500);
    setStore((prev) => {
      const target = prev.quotes.find((q) => q.id === quoteId);
      if (!target || !isQuoteDecidable(target.status)) return prev;
      const refCode = target.referenceCode;
      const quotes = prev.quotes.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              status: 'Declined' as const,
              decisionNote: cleanReason || undefined,
              decidedAt: 'Today',
            }
          : q
      );
      announce(`${refCode} declined.`);
      return {
        ...prev,
        quotes,
        notifications: appendNotification(
          prev,
          'Billing',
          `${refCode} declined`,
          cleanReason || 'Your decision has been recorded.',
          { type: 'billing', section: 'quotes' }
        ),
        activityLog: appendActivity(prev, 'Billing', `Declined ${refCode}`, cleanReason || 'No note added'),
      };
    });
  };

  const handleRequestQuoteRevision = (quoteId: string, note: string) => {
    const cleanNote = note.trim().slice(0, 500);
    if (!cleanNote) return;
    setStore((prev) => {
      const target = prev.quotes.find((q) => q.id === quoteId);
      if (!target || !isQuoteDecidable(target.status)) return prev;
      const refCode = target.referenceCode;
      const linkedReqId = target.linkedRequestId;
      const quotes = prev.quotes.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              status: 'Revision Requested' as const,
              revisionHistory: [
                {
                  id: `qr-${Date.now()}`,
                  author: uploaderName,
                  note: cleanNote,
                  createdAt: 'Today',
                },
                ...q.revisionHistory,
              ],
            }
          : q
      );
      const requests = linkedReqId
        ? prev.requests.map((r) =>
            r.id === linkedReqId
              ? { ...r, status: 'Revision Requested' as const, updatedAt: 'Just now' }
              : r
          )
        : prev.requests;
      announce(`Revision requested for ${refCode}.`);
      return {
        ...prev,
        quotes,
        requests,
        notifications: appendNotification(
          prev,
          'Request',
          `Revision requested · ${refCode}`,
          cleanNote,
          { type: 'billing', section: 'quotes' }
        ),
        activityLog: appendActivity(prev, 'Billing', `Requested revision on ${refCode}`, cleanNote),
      };
    });
  };

  const handleInvoicePaid = (
    invoiceId: string,
    phone: string,
    receiptCode: string
  ) => {
    setStore((prev) => {
      const target = prev.invoices.find((inv) => inv.id === invoiceId);
      if (!target || target.status === 'Paid') return prev;
      const refCode = target.referenceCode;
      const paymentToAdd: PaymentRecord = {
        id: `pay-${Date.now()}`,
        invoiceId: target.id,
        invoiceRef: target.referenceCode,
        title: target.title,
        amountKes: target.amountKes,
        method: 'M-Pesa STK Push',
        receiptCode,
        phone,
        paidAt: 'Today · Just now',
      };
      const invoices = prev.invoices.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'Paid' as const,
              paidAt: 'Today',
              mpesaPhone: phone,
              mpesaReceiptCode: receiptCode,
            }
          : inv
      );
      announce(`Payment simulated for ${refCode}. Receipt ${receiptCode}.`);
      return {
        ...prev,
        invoices,
        payments: [paymentToAdd, ...prev.payments],
        notifications: appendNotification(
          prev,
          'Billing',
          `Payment received · ${refCode}`,
          `M-Pesa receipt ${receiptCode} (preview simulation).`,
          { type: 'billing', section: 'payments' }
        ),
        activityLog: appendActivity(prev, 'Billing', `Paid ${refCode}`, `Receipt ${receiptCode} (preview)`),
      };
    });
  };

  const handleToggleSubscriptionStatus = (subId: string) => {
    setStore((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((sub) =>
        sub.id === subId
          ? { ...sub, status: sub.status === 'Active' ? 'Paused' : 'Active' }
          : sub
      ),
    }));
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
    setStore((prev) => ({
      ...prev,
      meetings: [created, ...prev.meetings],
      notifications: appendNotification(
        prev,
        'Project',
        `Call requested · ${created.dateLabel}`,
        `${created.timeSlot} with ${created.leadName} (${created.projectTitle}).`,
        created.projectId ? { type: 'project', projectId: created.projectId } : undefined
      ),
      activityLog: appendActivity(prev, 'Project', 'Requested project call', `${created.dateLabel} · ${created.timeSlot}`),
    }));
    setMeetingSheetTarget(null);
  };

  // Notifications (Module 05)
  const handleToggleNotificationRead = (notificationId: string) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: !n.isRead } : n
      ),
    }));
  };

  const handleMarkAllRead = () => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  };

  const handleOpenNotification = (notification: AppNotification) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notification.id ? { ...n, isRead: true } : n
      ),
    }));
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
      setStore((prev) => ({ ...prev, isAuthenticated: false }));
      setSecondaryRoute(null);
      return;
    }
    setStore((prev) => ({ ...prev, isAuthenticated: true }));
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
    ? 'Billing & Records'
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
            setSecondaryRoute({ type: 'support-list', preselectedProjectId: projectId })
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
          onToggleSubtask={handleToggleSubtask}
          onAddComment={handleAddProjectComment}
          onAcceptDeliverable={handleAcceptDeliverable}
          onRequestDeliverableRevision={handleRequestDeliverableRevision}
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
          uploadedBy={uploaderName}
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
          payments={payments}
          subscriptions={subscriptions}
          initialSection={secondaryRoute.section}
          onBack={() => setSecondaryRoute(null)}
          onAcceptQuote={handleAcceptQuote}
          onDeclineQuote={handleDeclineQuote}
          onRequestQuoteRevision={handleRequestQuoteRevision}
          onInvoicePaid={handleInvoicePaid}
          onToggleSubscriptionStatus={handleToggleSubscriptionStatus}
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
          onMarkAllRead={handleMarkAllRead}
          onToggleRead={handleToggleNotificationRead}
          onOpenPreferences={() => {
            setSecondaryRoute(null);
            setActiveTab('account');
          }}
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
            onOpenNotifications={() => setSecondaryRoute({ type: 'notifications' })}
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
            onOpenBilling={(section) => setSecondaryRoute({ type: 'billing', section })}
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
            drafts={drafts}
            quotes={quotes}
            divisions={SERVICE_DIVISIONS}
            uploadedBy={uploaderName}
            viewState={viewState}
            initialMode={requestsInitialMode}
            preselectedDivisionId={preselectedDivisionId}
            onRetry={() => setViewState('default')}
            onSubmitRequest={handleCreateServiceRequest}
            onSaveDraft={handleSaveDraft}
            onDeleteDraft={handleDeleteDraft}
            onUploadRequestFile={handleUploadRequestFile}
            onRemoveRequestFile={handleRemoveRequestFile}
            onAcceptQuote={handleAcceptQuote}
            onDeclineQuote={handleDeclineQuote}
            onRequestQuoteRevision={handleRequestQuoteRevision}
            onOpenBillingQuotes={() =>
              setSecondaryRoute({ type: 'billing', section: 'quotes' })
            }
            onConsumePreselect={() => setPreselectedDivisionId(undefined)}
          />
        );
      case 'account':
        return (
          <AccountScreen
            profile={profile}
            organization={organization}
            preferences={preferences}
            commPrefs={commPrefs}
            activityLog={activityLog}
            sessions={sessions}
            pendingQuotesCount={
              quotes.filter(
                (q) => q.status === 'Pending' || q.status === 'Revision Requested'
              ).length
            }
            unpaidInvoicesCount={invoices.filter((i) => i.status !== 'Paid').length}
            teamCount={team.length}
            onUpdateDisplayName={handleUpdateDisplayName}
            onUpdateAvatar={handleUpdateAvatar}
            onUpdateOrganization={handleUpdateOrganization}
            onUpdatePreferences={handleUpdateAlertPreference}
            onUpdateCommPrefs={handleUpdateCommPrefs}
            onRevokeSession={handleRevokeSession}
            onRevokeOtherSessions={handleRevokeOtherSessions}
            onResetPreviewData={handleResetPreviewData}
            onOpenBilling={(section = 'quotes') =>
              setSecondaryRoute({ type: 'billing', section })
            }
            onOpenTeam={() => setSecondaryRoute({ type: 'team' })}
            onOpenSupport={() => setSecondaryRoute({ type: 'support-list' })}
            onOpenNotifications={() => setSecondaryRoute({ type: 'notifications' })}
            onSignOut={handleSignOut}
          />
        );
    }
  };

  const showBottomNav =
    isAuthenticated && secondaryRoute?.type !== 'ticket-detail';

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF]">
      <LiveStatusRegion message={liveAnnouncement} />
      <div className="mx-auto max-w-[1200px] lg:min-h-screen lg:px-10 lg:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-16">
        {/* Android Device Viewport */}
        <main className="w-full lg:w-[404px] lg:shrink-0">
          <div className="relative flex flex-col min-h-screen lg:min-h-0 lg:h-[820px] lg:max-h-[90vh] bg-[#050505] lg:rounded-[40px] lg:border lg:border-white/[0.12] lg:shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden">
            {/* Subtle Desktop Status Bar */}
            <div className="hidden lg:flex items-center justify-between px-7 pt-3.5 pb-1 text-[11px] font-mono text-[#A8A294] bg-[#050505] shrink-0 select-none">
              <span className="tabular-nums">11:24</span>
              <div className="w-16 h-4 rounded-full bg-black border border-white/[0.08]" />
              <span className="tabular-nums">5G</span>
            </div>

            {/* Scrollable Screen Body */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto vex-scroll">
              {renderAppScreen()}
            </div>

            {/* Fixed 5-Item Material 3 Bottom Navigation */}
            {showBottomNav && (
              <nav
                aria-label="Primary navigation"
                className="shrink-0 bg-[#0D0D0D]/95 backdrop-blur-md border-t border-[#2B2820] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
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
                              ? 'bg-[#D4AF37]/20 text-[#F0D57A]'
                              : 'text-[#A8A294] group-hover:text-[#FFFFFF]'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span
                          className={`text-[10.5px] font-medium whitespace-nowrap ${
                            isActive ? 'text-[#FFFFFF]' : 'text-[#A8A294]'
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

        {/* Desktop Companion Panel */}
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
