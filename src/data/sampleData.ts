import type {
  AccountActivityEvent,
  ActiveSession,
  AppNotification,
  ClientInvoice,
  ClientQuote,
  CommunicationPreferences,
  CustomerProfile,
  LeadMeeting,
  LocalClientPreferences,
  OrganizationSettings,
  PaymentRecord,
  PersistedClientState,
  Project,
  RequestDraft,
  ServiceDivision,
  ServiceRequest,
  SubscriptionPlan,
  SupportTicket,
  TeamMember,
} from '../domain/models';
import { PREVIEW_SCHEMA_VERSION } from '../lib/previewStorage';
import clientAvatar from '../assets/images/vexnova_avatar_client_1798226604218.jpg';
import projectBanner from '../assets/images/vexnova_project_banner_1798226604840.jpg';
import welcomeHero from '../assets/images/vexnova_welcome_hero_1798226606513.jpg';

export const VEXNOVA_ASSETS = {
  welcomeHero,
  clientAvatar,
  projectBanner,
};

/**
 * Verified brand metadata from https://github.com/exroeno-code/Vexnova-home
 * (src/lib/enquiryLinks.ts and public site copy).
 */
export const VEXNOVA_BRAND = {
  name: 'VEXNOVA LABS',
  tagline: 'Useful ideas. Real-world progress.',
  appSubtitle: 'Your business. Your projects. One place.',
  origin: 'Nairobi, Kenya',
  whatsappNumber: '254798303978',
  whatsappHref: 'https://wa.me/254798303978',
  whatsappDisplay: '+254 798 303 978',
  email: 'vexnovaservice@gmail.com',
  emailHref: 'mailto:vexnovaservice@gmail.com',
  bookingExternalUrl: 'https://vexnovalabs.vercel.app/work-with-us',
  currentFocusTitle: 'AI Workflow Audit & Sprint',
  currentFocusSummary:
    'Map repetitive tasks, connect WhatsApp and email enquiries with VEX Desk, and ship human-controlled automations.',
};

export const SAMPLE_PROFILE: CustomerProfile = {
  userId: 'sample-user-001',
  displayName: 'Daniel Mercer',
  email: 'd.mercer@meridian-holdings.example',
  avatarUrl: VEXNOVA_ASSETS.clientAvatar,
};

export const INITIAL_ORGANIZATION_SETTINGS: OrganizationSettings = {
  companyName: 'Meridian Holdings East Africa',
  industry: 'Logistics & Supply Chain',
  billingEmail: 'finance@meridian-holdings.example',
  phone: '+254 712 345 678',
  country: 'Kenya',
  taxId: 'P051948271Z',
};

export const INITIAL_LOCAL_PREFERENCES: LocalClientPreferences = {
  statusChanges: { push: true, email: true },
  replies: { push: true, email: true },
  quotesAndInvoices: { push: true, email: true },
  milestones: { push: true, email: false },
};

export const INITIAL_COMM_PREFERENCES: CommunicationPreferences = {
  preferredChannel: 'In-App',
  quietHoursEnabled: true,
  quietHoursWindow: '20:00 – 07:00 EAT',
  marketingUpdates: false,
};

export const INITIAL_ACTIVITY_LOG: AccountActivityEvent[] = [
  {
    id: 'act-1',
    title: 'Signed in from desktop browser',
    detail: 'Chrome · Nairobi, KE (preview session)',
    timestamp: 'Today, 10:15',
    category: 'Security',
  },
  {
    id: 'act-2',
    title: 'Viewed quote QT-310',
    detail: 'Web Application Security Review & RLS Audit',
    timestamp: 'Yesterday, 17:40',
    category: 'Billing',
  },
  {
    id: 'act-3',
    title: 'Invited Grace Wanjiku',
    detail: 'Added as Member on VX-204 and VX-219',
    timestamp: 'Nov 12, 2026',
    category: 'Team',
  },
];

export const INITIAL_SESSIONS: ActiveSession[] = [
  {
    id: 'sess-current',
    device: 'This browser',
    browserOrApp: 'Web Preview · Chrome',
    location: 'Nairobi, Kenya',
    lastActive: 'Active now',
    isCurrent: true,
  },
  {
    id: 'sess-android',
    device: 'Pixel 8 Pro',
    browserOrApp: 'VEXNOVA CLIENT Android',
    location: 'Nairobi, Kenya',
    lastActive: '2h ago',
    isCurrent: false,
  },
  {
    id: 'sess-laptop',
    device: 'Workstation MacBook',
    browserOrApp: 'Safari · Desktop',
    location: 'Mombasa, Kenya',
    lastActive: '3d ago',
    isCurrent: false,
  },
];

/**
 * Official 5 divisions and products from exroeno-code/Vexnova-home
 * (src/data/solutionPortfolio.ts).
 */
export const SERVICE_DIVISIONS: ServiceDivision[] = [
  {
    id: 'software-engineering',
    indexNumber: '01',
    title: 'Software Engineering & Development',
    shortTitle: 'Software Engineering',
    tagline:
      'Digital platforms, e-commerce experiences, customer portals, and APIs.',
    description:
      'We design and build digital platforms, e-commerce experiences, customer portals, and APIs that connect business systems.',
    capabilities: [
      'Custom website design and development',
      'E-commerce platforms and online stores',
      'Full-stack web applications and customer portals',
      'REST & GraphQL API architecture and integrations',
    ],
    products: [
      'VEX Commerce — E-commerce management platform',
      'VEX Studio — Modular business site starter kits',
      'VEX Sync — Unified inventory and order API hub',
    ],
    typicalDeliverables: [
      'Technical architecture blueprint',
      'Production-hardened codebase & CI/CD pipelines',
      'Documentation and operational runbooks',
    ],
    engagementModel: 'Scoped delivery sprints or dedicated engineering support',
  },
  {
    id: 'ai-agentic-automation',
    indexNumber: '02',
    title: 'Intelligent Automation & AI',
    shortTitle: 'AI & Automation',
    tagline:
      'AI-assisted workflows, private knowledge systems, and operational automations.',
    description:
      'We engineer AI-assisted workflows, private knowledge systems, and operational automations that connect teams, tools, and information.',
    capabilities: [
      'AI workflow automation and multi-step orchestration',
      'Private RAG knowledge bases and internal copilots',
      'WhatsApp, email, and support desk automation',
      'Team AI literacy and applied prompt engineering training',
    ],
    products: [
      'VEX Intelligence — Local-first company RAG assistant',
      'VEX Flow — Ready-to-run business automation templates',
      'VEX Desk — Automated client intake and triage engine',
    ],
    typicalDeliverables: [
      'AI Workflow Audit & Sprint plan',
      'Human-controlled automation pipelines',
      'Evaluation & handoff training sessions',
    ],
    engagementModel: 'Current focus: AI Workflow Audit & Sprint',
    isCurrentFocus: true,
  },
  {
    id: 'cybersecurity-infrastructure',
    indexNumber: '03',
    title: 'Cybersecurity & Digital Protection',
    shortTitle: 'Cybersecurity',
    tagline:
      'Application assessments, identity controls, hardening, and resilience.',
    description:
      'We assess applications and infrastructure, strengthen identity and endpoint controls, and help organizations prepare for disruption.',
    capabilities: [
      'Web application and infrastructure security assessments',
      'Network hardening, firewalling, and endpoint protection',
      'Automated backup, disaster recovery, and uptime monitoring',
      'Identity, access control, and security hygiene audits',
    ],
    products: [
      'VEX Shield — Continuous website and SSL health monitor',
      'VEX Vault — Encrypted backup and recovery checklists',
    ],
    typicalDeliverables: [
      'Security posture & vulnerability assessment',
      'Hardening & access control checklist',
      'Backup & disaster recovery runbook',
    ],
    engagementModel: 'Targeted audit or ongoing protection stewardship',
  },
  {
    id: 'research-emerging-tech',
    indexNumber: '04',
    title: 'Research & Innovation',
    shortTitle: 'Research & R&D',
    tagline: 'Compact language models, prototypes, and edge benchmarks.',
    description:
      'We experiment with compact language models, technical prototypes, and benchmarks for edge and low-bandwidth environments.',
    capabilities: [
      'Small language model (SLM) experimentation and quantization',
      'Rapid technical prototyping and feasibility sprints',
      'Applied benchmarks for edge and low-bandwidth deployments',
    ],
    products: [
      'VXLM Tiny — Ultra-compact byte-level experimental LM',
      'VEX Lab Notes — Open engineering benchmarks and guides',
    ],
    typicalDeliverables: [
      'Working feasibility prototype',
      'Quantitative benchmark dossier',
      'Clear production readiness recommendation',
    ],
    engagementModel: 'Exploratory feasibility sprints',
  },
  {
    id: 'technology-consulting',
    indexNumber: '05',
    title: 'Digital Transformation & Advisory',
    shortTitle: 'Advisory & IT',
    tagline:
      'Technology roadmaps, cloud optimization, and dependable IT support.',
    description:
      'We help organizations plan technology changes, improve cloud operations, and bring critical systems together.',
    capabilities: [
      'Technology roadmaps and systems consolidation audits',
      'Cloud migration, hosting optimization, and speed tuning',
      'Ongoing IT support, maintenance, and staff onboarding',
    ],
    products: [
      'VEX Care — Monthly IT support and performance retainers',
      'VEX Pulse — Executive operations and KPI dashboard kit',
    ],
    typicalDeliverables: [
      'Current-state diagnostic & risk register',
      'Phased modernization roadmap',
      'Ongoing IT care & onboarding plan',
    ],
    engagementModel: 'Advisory diagnostic or monthly IT support retainer',
  },
];

export const SAMPLE_TEAM: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Daniel Mercer',
    email: 'd.mercer@meridian-holdings.example',
    role: 'Owner',
    status: 'Active',
    addedAt: 'Mar 2025',
    projectAccess: 'All company projects',
  },
  {
    id: 'tm-2',
    name: 'Grace Wanjiku',
    email: 'g.wanjiku@meridian-holdings.example',
    role: 'Member',
    status: 'Active',
    addedAt: 'Nov 2026',
    projectAccess: 'VX-204, VX-219',
  },
  {
    id: 'tm-3',
    name: 'Peter Otieno',
    email: 'p.otieno@meridian-holdings.example',
    role: 'Viewer',
    status: 'Pending',
    addedAt: 'Invited Dec 23',
    projectAccess: 'VX-204',
  },
];

export const SAMPLE_QUOTES: ClientQuote[] = [
  {
    id: 'qt-001',
    referenceCode: 'QT-310',
    title: 'Web Application Security Review & RLS Audit',
    projectId: 'proj-zero-trust',
    projectTitle: 'Security Hygiene & SSL Hardening',
    linkedRequestId: 'req-002',
    validUntil: 'Jan 15, 2027',
    issuedAt: 'Dec 21, 2026',
    summary:
      'OWASP API review, Supabase Row Level Security policy verification, and remediation retest window.',
    status: 'Pending',
    items: [
      { id: 'qi-1', label: 'API & authentication penetration test', amountKes: 95000 },
      { id: 'qi-2', label: 'Supabase RLS & column grant audit', amountKes: 45000 },
      { id: 'qi-3', label: 'Executive report & remediation retest', amountKes: 25000 },
    ],
    totalKes: 165000,
    revisionHistory: [],
  },
  {
    id: 'qt-002',
    referenceCode: 'QT-304',
    title: 'AI Workflow Audit & Sprint (Phase 1)',
    projectId: 'proj-claims-automation',
    projectTitle: 'AI Workflow Audit & Intake Triage',
    validUntil: 'Nov 30, 2026',
    issuedAt: 'Oct 28, 2026',
    summary:
      'Workflow discovery workshop, WhatsApp/email triage automation blueprint, and human-in-the-loop prototype.',
    status: 'Accepted',
    decidedAt: 'Nov 02, 2026',
    items: [
      { id: 'qi-4', label: 'Discovery audit & bottleneck map', amountKes: 40000 },
      { id: 'qi-5', label: 'VEX Desk triage prototype sprint', amountKes: 85000 },
    ],
    totalKes: 125000,
    revisionHistory: [
      {
        id: 'qr-1',
        author: 'Daniel Mercer',
        note: 'Included WhatsApp triage templates alongside email routing.',
        createdAt: 'Oct 30, 2026',
      },
    ],
  },
];

export const SAMPLE_INVOICES: ClientInvoice[] = [
  {
    id: 'inv-001',
    referenceCode: 'INV-2026-084',
    title: 'Regional Supply Chain Portal — Milestone 3',
    projectId: 'proj-meridian-core',
    projectTitle: 'Regional Supply Chain Portal',
    dueDate: 'Jan 05, 2027',
    issuedAt: 'Dec 20, 2026',
    amountKes: 145000,
    status: 'Unpaid',
    items: [
      { id: 'ii-1', label: 'Partner portal & dispatch API build', amountKes: 115000 },
      { id: 'ii-2', label: 'Pilot site staging & verification', amountKes: 30000 },
    ],
  },
  {
    id: 'inv-002',
    referenceCode: 'INV-2026-071',
    title: 'AI Workflow Audit & Sprint — Deposit',
    projectId: 'proj-claims-automation',
    projectTitle: 'AI Workflow Audit & Intake Triage',
    dueDate: 'Nov 12, 2026',
    issuedAt: 'Nov 03, 2026',
    amountKes: 62500,
    status: 'Paid',
    paidAt: 'Nov 05, 2026 · 14:22',
    mpesaReceiptCode: 'UAK4M82P9T',
    mpesaPhone: '254712345678',
    items: [
      { id: 'ii-3', label: 'Phase 1 sprint kickoff (50% deposit)', amountKes: 62500 },
    ],
  },
];

export const SAMPLE_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-001',
    invoiceId: 'inv-002',
    invoiceRef: 'INV-2026-071',
    title: 'AI Workflow Audit & Sprint — Deposit',
    amountKes: 62500,
    method: 'M-Pesa STK Push',
    receiptCode: 'UAK4M82P9T',
    phone: '254712345678',
    paidAt: 'Nov 05, 2026 · 14:22',
  },
  {
    id: 'pay-000',
    invoiceId: 'inv-000',
    invoiceRef: 'INV-2026-058',
    title: 'Digital Operations Roadmap — Final Balance',
    amountKes: 48000,
    method: 'M-Pesa STK Push',
    receiptCode: 'UAG9R31K4W',
    phone: '254712345678',
    paidAt: 'Oct 14, 2026 · 09:11',
  },
];

export const SAMPLE_SUBSCRIPTIONS: SubscriptionPlan[] = [
  {
    id: 'sub-care',
    name: 'VEX Care Support Retainer',
    divisionName: 'Digital Transformation & Advisory',
    status: 'Active',
    billingCycle: 'Monthly',
    amountKes: 28000,
    nextRenewalDate: 'Jan 01, 2027',
    includedScope: [
      'Priority hosting, SSL, and uptime checks',
      'Monthly dependency & security updates',
      'Direct WhatsApp & email engineering desk',
    ],
    hoursIncluded: 12,
    hoursUsed: 7,
  },
  {
    id: 'sub-shield',
    name: 'VEX Shield Monitoring',
    divisionName: 'Cybersecurity & Digital Protection',
    status: 'Active',
    billingCycle: 'Quarterly',
    amountKes: 18000,
    nextRenewalDate: 'Feb 15, 2027',
    includedScope: [
      'Continuous TLS & DNS health alerts',
      'Encrypted backup verification logs',
    ],
    hoursIncluded: 6,
    hoursUsed: 2,
  },
];

export const SAMPLE_MEETINGS: LeadMeeting[] = [
  {
    id: 'mtg-001',
    projectId: 'proj-meridian-core',
    projectCode: 'VX-204',
    projectTitle: 'Regional Supply Chain Portal',
    leadName: 'Enosh Yeswa',
    dateLabel: 'Tue, Dec 29',
    timeSlot: '10:30 EAT',
    topic: 'Review pilot warehouse readiness & sign-off timeline',
    status: 'Confirmed',
    createdAt: 'Dec 24, 2026',
  },
];

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'proj-meridian-core',
    code: 'VX-204',
    title: 'Regional Supply Chain Portal',
    divisionId: 'software-engineering',
    divisionName: 'Software Engineering & Development',
    summary:
      'Unified order routing, warehouse dispatch APIs (VEX Sync), and customer portal replacing fragmented legacy spreadsheets.',
    status: 'Active',
    progressPercent: 68,
    leadContact: 'Enosh Yeswa',
    targetWindow: 'Q2 2027',
    updatedLabel: 'Updated 2h ago',
    bannerUrl: VEXNOVA_ASSETS.projectBanner,
    milestones: [
      {
        id: 'm1',
        title: 'Domain architecture & API contracts',
        targetDate: 'Oct 18, 2026',
        state: 'completed',
        summary: 'Finalized REST/GraphQL specifications, data ownership boundaries, and failover design.',
        approvedAt: 'Oct 19, 2026',
      },
      {
        id: 'm2',
        title: 'Core fulfillment service & ledger sync',
        targetDate: 'Nov 29, 2026',
        state: 'awaiting_approval',
        summary: 'Deployed inventory sync across staging facilities—ready for your sign-off or change notes.',
      },
      {
        id: 'm3',
        title: 'Partner portal & pilot site rollout',
        targetDate: 'Jan 22, 2027',
        state: 'active',
        summary: 'Integrating carrier notifications and onboarding pilot operations teams.',
      },
      {
        id: 'm4',
        title: 'Load verification & cutover',
        targetDate: 'Mar 12, 2027',
        state: 'upcoming',
        summary: 'Peak-volume testing, runbook walkthrough, and phased production migration.',
      },
    ],
    tasks: [
      {
        id: 'tsk-1',
        title: 'Pilot warehouse dispatch API sync',
        assignee: 'Enosh Yeswa',
        dueDate: 'Jan 06',
        subtasks: [
          { id: 'st-1', title: 'Map SKU reconciliation payload', completed: true },
          { id: 'st-2', title: 'Verify retry queue on spotty links', completed: true },
          { id: 'st-3', title: 'Client UAT sign-off on batch logs', completed: false },
        ],
      },
      {
        id: 'tsk-2',
        title: 'Partner portal access controls',
        assignee: 'VEXNOVA Delivery',
        dueDate: 'Jan 15',
        subtasks: [
          { id: 'st-4', title: 'Role matrix review with operations', completed: true },
          { id: 'st-5', title: 'Invite pilot depot leads', completed: false },
        ],
      },
    ],
    comments: [
      {
        id: 'pc-1',
        author: 'Enosh Yeswa',
        isFromCustomer: false,
        body: 'Staging warehouse sync is live. Please check the reconciliation sheet under Deliverables before approving Milestone 2.',
        createdAt: 'Dec 24, 15:20',
      },
      {
        id: 'pc-2',
        author: 'Daniel Mercer',
        isFromCustomer: true,
        body: 'Grace and I are reviewing the batch variance report this afternoon and will share notes here.',
        createdAt: 'Dec 25, 09:05',
      },
    ],
    deliverables: [
      {
        id: 'del-1',
        title: 'API Contracts & Integration Blueprint',
        version: 'v2.1',
        deliveredAt: 'Dec 12, 2026',
        fileName: 'VX-204_API_Blueprint_v2.1.pdf',
        sizeLabel: '4.2 MB',
        status: 'Accepted',
        summary: 'Approved endpoints, webhook payloads, and error code catalog.',
      },
      {
        id: 'del-2',
        title: 'Staging Reconciliation Test Report',
        version: 'v1.0',
        deliveredAt: 'Dec 24, 2026',
        fileName: 'VX-204_Reconciliation_Report.pdf',
        sizeLabel: '1.8 MB',
        status: 'In Review',
        summary: '48-hour warehouse ledger sync test with zero dropped orders.',
      },
    ],
    updates: [
      {
        id: 'u1',
        author: 'VEXNOVA Delivery Team',
        dateLabel: 'Dec 25',
        note: 'Pilot warehouse batch reconciliation completed ahead of schedule with zero schema drift.',
        kind: 'milestone',
      },
      {
        id: 'u2',
        author: 'VEXNOVA Delivery Team',
        dateLabel: 'Dec 19',
        note: 'PKCE authentication and owner-only profile isolation verified in staging.',
        kind: 'general',
      },
    ],
    documents: [
      {
        id: 'doc-1',
        scopeType: 'project',
        scopeId: 'proj-meridian-core',
        fileName: 'VEX_Sync_Target_Architecture_v2.pdf',
        category: 'Architecture',
        sizeLabel: '4.2 MB',
        uploadedAt: 'Dec 12, 2026',
        uploadedBy: 'VEXNOVA Delivery Team',
      },
      {
        id: 'doc-2',
        scopeType: 'project',
        scopeId: 'proj-meridian-core',
        fileName: 'Phase_3_Pilot_Checklist.pdf',
        category: 'Specification',
        sizeLabel: '1.1 MB',
        uploadedAt: 'Dec 21, 2026',
        uploadedBy: 'VEXNOVA Delivery Team',
      },
    ],
  },
  {
    id: 'proj-claims-automation',
    code: 'VX-219',
    title: 'AI Workflow Audit & Intake Triage',
    divisionId: 'ai-agentic-automation',
    divisionName: 'Intelligent Automation & AI',
    summary:
      'Human-controlled VEX Desk intake automation routing WhatsApp and email enquiries with structured triage summaries.',
    status: 'In Review',
    progressPercent: 84,
    leadContact: 'Enosh Yeswa',
    targetWindow: 'Jan 2027',
    updatedLabel: 'Updated yesterday',
    milestones: [
      {
        id: 'm21',
        title: 'Workflow audit & bottleneck mapping',
        targetDate: 'Nov 04, 2026',
        state: 'completed',
        summary: 'Documented repetitive triage steps across email and WhatsApp channels.',
        approvedAt: 'Nov 06, 2026',
      },
      {
        id: 'm22',
        title: 'Private knowledge retrieval setup',
        targetDate: 'Dec 09, 2026',
        state: 'awaiting_approval',
        summary: 'Validated internal policy lookup with human approval before replies—ready for your sign-off.',
      },
      {
        id: 'm23',
        title: 'Operations UAT & sign-off',
        targetDate: 'Jan 08, 2027',
        state: 'active',
        summary: 'Awaiting stakeholder review of sample triage logs.',
      },
    ],
    tasks: [
      {
        id: 'tsk-21',
        title: 'Human approval routing checks',
        assignee: 'VEXNOVA AI Team',
        dueDate: 'Jan 04',
        subtasks: [
          { id: 'st-21', title: 'Draft reply escalation thresholds', completed: true },
          { id: 'st-22', title: 'Sample 50 historical enquiries', completed: true },
          { id: 'st-23', title: 'Finalize ops team handoff guide', completed: false },
        ],
      },
    ],
    comments: [
      {
        id: 'pc-21',
        author: 'VEXNOVA AI Team',
        isFromCustomer: false,
        body: 'UAT summary report is uploaded. Zero automated replies send without human confirmation.',
        createdAt: 'Dec 24, 11:30',
      },
    ],
    deliverables: [
      {
        id: 'del-21',
        title: 'Workflow Audit Summary Deck',
        version: 'v1.2',
        deliveredAt: 'Dec 24, 2026',
        fileName: 'Workflow_Audit_Summary_Dec2026.pdf',
        sizeLabel: '2.8 MB',
        status: 'Ready',
        summary: 'Quantified intake hours saved and recommended human review checkpoints.',
      },
    ],
    updates: [
      {
        id: 'u21',
        author: 'VEXNOVA AI Team',
        dateLabel: 'Dec 24',
        note: 'Published UAT summary report prior to production go-live decision.',
        kind: 'deliverable',
      },
    ],
    documents: [
      {
        id: 'doc-3',
        scopeType: 'project',
        scopeId: 'proj-claims-automation',
        fileName: 'Workflow_Audit_Summary_Dec2026.pdf',
        category: 'Report',
        sizeLabel: '2.8 MB',
        uploadedAt: 'Dec 24, 2026',
        uploadedBy: 'VEXNOVA AI Team',
      },
    ],
  },
  {
    id: 'proj-zero-trust',
    code: 'VX-231',
    title: 'Security Hygiene & SSL Hardening',
    divisionId: 'cybersecurity-infrastructure',
    divisionName: 'Cybersecurity & Digital Protection',
    summary:
      'VEX Shield monitoring, identity boundary review, and encrypted backup checks (VEX Vault) across production sites.',
    status: 'Active',
    progressPercent: 42,
    leadContact: 'VEXNOVA Security Team',
    targetWindow: 'Q2 2027',
    updatedLabel: 'Updated 3d ago',
    milestones: [
      {
        id: 'm31',
        title: 'Identity & access posture baseline',
        targetDate: 'Dec 02, 2026',
        state: 'completed',
        summary: 'Reviewed RLS policies, column-level grants, and privileged account boundaries.',
      },
      {
        id: 'm32',
        title: 'Backup & recovery verification',
        targetDate: 'Jan 30, 2027',
        state: 'active',
        summary: 'Validating restore procedures and uptime alert routing.',
      },
    ],
    tasks: [
      {
        id: 'tsk-31',
        title: 'Automated backup restore drill',
        assignee: 'VEXNOVA Security',
        dueDate: 'Jan 20',
        subtasks: [
          { id: 'st-31', title: 'Export staging snapshot checksum', completed: true },
          { id: 'st-32', title: 'Run isolated restore verification', completed: false },
        ],
      },
    ],
    comments: [],
    deliverables: [],
    updates: [
      {
        id: 'u31',
        author: 'VEXNOVA Security Team',
        dateLabel: 'Dec 22',
        note: 'Completed RLS policy review confirming anon access is revoked on private tables.',
        kind: 'general',
      },
    ],
    documents: [
      {
        id: 'doc-4',
        scopeType: 'project',
        scopeId: 'proj-zero-trust',
        fileName: 'Security_Baseline_Findings.pdf',
        category: 'Report',
        sizeLabel: '3.4 MB',
        uploadedAt: 'Dec 05, 2026',
        uploadedBy: 'VEXNOVA Security Team',
      },
    ],
  },
  {
    id: 'proj-data-roadmap',
    code: 'VX-190',
    title: 'Digital Operations Roadmap',
    divisionId: 'technology-consulting',
    divisionName: 'Digital Transformation & Advisory',
    summary:
      'Completed systems consolidation plan aligning hosting spend, web performance, and staff onboarding under VEX Care.',
    status: 'Completed',
    progressPercent: 100,
    leadContact: 'VEXNOVA Advisory',
    targetWindow: 'Nov 2026',
    updatedLabel: 'Closed Nov 18, 2026',
    milestones: [
      {
        id: 'm41',
        title: 'Systems inventory & stakeholder review',
        targetDate: 'Sep 24, 2026',
        state: 'completed',
        summary: 'Cataloged core operational tools, websites, and support workflows.',
      },
      {
        id: 'm42',
        title: 'Phased modernization roadmap',
        targetDate: 'Nov 18, 2026',
        state: 'completed',
        summary: 'Delivered sequenced implementation plan with honest scope boundaries.',
      },
    ],
    tasks: [],
    comments: [],
    deliverables: [
      {
        id: 'del-41',
        title: 'Final Modernization Roadmap',
        version: 'v1.0',
        deliveredAt: 'Nov 18, 2026',
        fileName: 'Digital_Operations_Roadmap.pdf',
        sizeLabel: '6.1 MB',
        status: 'Accepted',
        summary: 'Signed-off 12-month systems consolidation roadmap.',
      },
    ],
    updates: [
      {
        id: 'u41',
        author: 'VEXNOVA Advisory',
        dateLabel: 'Nov 18',
        note: 'Roadmap accepted; phase 1 transitioned into active delivery (VX-204).',
        kind: 'milestone',
      },
    ],
    documents: [
      {
        id: 'doc-5',
        scopeType: 'project',
        scopeId: 'proj-data-roadmap',
        fileName: 'Digital_Operations_Roadmap.pdf',
        category: 'Contract',
        sizeLabel: '6.1 MB',
        uploadedAt: 'Nov 18, 2026',
        uploadedBy: 'VEXNOVA Advisory',
      },
    ],
  },
];

export const SAMPLE_REQUESTS: ServiceRequest[] = [
  {
    id: 'req-001',
    referenceCode: 'SR-1048',
    divisionId: 'research-emerging-tech',
    divisionName: 'Research & Innovation',
    projectTitle: 'Low-Bandwidth Edge Inference Benchmark',
    description:
      'Feasibility sprint comparing quantized compact models (informed by VXLM Tiny R&D) for offline field workflows.',
    requirements: ['Low-bandwidth deployment profile', 'Benchmark accuracy vs. memory report'],
    timeline: '6–8 weeks',
    status: 'Under Review',
    createdAt: 'Dec 18, 2026',
    updatedAt: 'Dec 23, 2026',
    attachments: [
      {
        id: 'rdoc-1',
        scopeType: 'request',
        scopeId: 'req-001',
        fileName: 'Field_Device_Specs.pdf',
        category: 'Attachment',
        sizeLabel: '840 KB',
        uploadedAt: 'Dec 18, 2026',
        uploadedBy: 'Daniel Mercer',
      },
    ],
  },
  {
    id: 'req-002',
    referenceCode: 'SR-1041',
    divisionId: 'cybersecurity-infrastructure',
    divisionName: 'Cybersecurity & Digital Protection',
    projectTitle: 'Web Application Security Review',
    description:
      'Assessment covering the updated customer portal authentication flows, Supabase RLS rules, and API surface.',
    requirements: ['OWASP API Top 10 coverage', 'RLS policy & grant verification'],
    timeline: 'February 2027',
    status: 'Quoted',
    linkedQuoteId: 'qt-001',
    createdAt: 'Dec 09, 2026',
    updatedAt: 'Dec 21, 2026',
    attachments: [],
  },
  {
    id: 'req-003',
    referenceCode: 'SR-1029',
    divisionId: 'technology-consulting',
    divisionName: 'Digital Transformation & Advisory',
    projectTitle: 'Cloud Hosting & Speed Optimization',
    description:
      'Review Vercel/Supabase hosting tiers, caching strategy, and monthly VEX Care retainer scope.',
    requirements: ['Core Web Vitals baseline', 'Hosting cost summary'],
    timeline: 'Q1 2027',
    status: 'Scheduled',
    createdAt: 'Nov 28, 2026',
    updatedAt: 'Dec 15, 2026',
    attachments: [],
  },
];

export const SAMPLE_DRAFTS: RequestDraft[] = [
  {
    id: 'draft-001',
    divisionId: 'software-engineering',
    projectTitle: 'Warehouse Barcode Scanner Companion',
    description:
      'Lightweight mobile scan screen syncing pallet arrival codes straight to VEX Sync inventory endpoints.',
    requirements: ['Offline barcode queue', 'Low-light camera support'],
    timeline: 'Q2 2027',
    savedAt: 'Saved Dec 24',
    attachments: [],
  },
];

export const SAMPLE_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-001',
    referenceCode: 'SUP-482',
    subject: 'Confirm column-level grants on profiles table',
    category: 'Security',
    projectId: 'proj-meridian-core',
    projectTitle: 'Regional Supply Chain Portal',
    priority: 'High',
    status: 'In Progress',
    updatedAt: 'Today, 09:42',
    messages: [
      {
        id: 'msg-1',
        senderType: 'customer',
        senderName: 'Daniel Mercer',
        body: 'Can we confirm the Android client only selects `user_id` and `display_name` and updates strictly `display_name`?',
        sentAt: 'Yesterday, 16:15',
      },
      {
        id: 'msg-2',
        senderType: 'vexnova',
        senderName: 'VEXNOVA LABS Team',
        body: 'Confirmed—migration 0001 limits authenticated updates to `display_name` (max 80 characters) and keeps `created_at` database-controlled.',
        sentAt: 'Today, 09:42',
      },
    ],
    attachments: [
      {
        id: 'tdoc-1',
        scopeType: 'ticket',
        scopeId: 'tkt-001',
        fileName: 'RLS_Policy_Check.txt',
        category: 'Attachment',
        sizeLabel: '12 KB',
        uploadedAt: 'Yesterday',
        uploadedBy: 'Daniel Mercer',
      },
    ],
  },
  {
    id: 'tkt-002',
    referenceCode: 'SUP-479',
    subject: 'Add operations lead to intake triage digest',
    category: 'Project Delivery',
    projectId: 'proj-claims-automation',
    projectTitle: 'AI Workflow Audit & Intake Triage',
    priority: 'Standard',
    status: 'Open',
    updatedAt: 'Dec 23, 14:20',
    messages: [
      {
        id: 'msg-3',
        senderType: 'customer',
        senderName: 'Daniel Mercer',
        body: 'Please include our operations lead on the UAT digest prior to the January 8 sign-off.',
        sentAt: 'Dec 23, 14:20',
      },
    ],
    attachments: [],
  },
  {
    id: 'tkt-003',
    referenceCode: 'SUP-465',
    subject: 'Export format for digital operations roadmap',
    category: 'Technical',
    projectId: 'proj-data-roadmap',
    projectTitle: 'Digital Operations Roadmap',
    priority: 'Standard',
    status: 'Resolved',
    updatedAt: 'Nov 21, 11:05',
    messages: [
      {
        id: 'msg-4',
        senderType: 'customer',
        senderName: 'Daniel Mercer',
        body: 'Could we receive the editable executive summary alongside the archived PDF?',
        sentAt: 'Nov 20, 10:12',
      },
      {
        id: 'msg-5',
        senderType: 'vexnova',
        senderName: 'VEXNOVA LABS Team',
        body: 'Shared in your project document list under VX-190. Let us know if anything else needs adjustment.',
        sentAt: 'Nov 21, 11:05',
      },
    ],
    attachments: [],
  },
];

export const SAMPLE_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-q1',
    category: 'Billing',
    title: 'Quote QT-310 awaiting review',
    body: 'Security Review & RLS Audit (KES 165,000) is ready to accept, decline, or revise.',
    timestamp: '1h ago',
    isRead: false,
    targetRoute: { type: 'billing', section: 'quotes' },
  },
  {
    id: 'notif-1',
    category: 'Project',
    title: 'Milestone ready for approval',
    body: 'Core fulfillment service & ledger sync (VX-204) is awaiting your sign-off.',
    timestamp: '2h ago',
    isRead: false,
    targetRoute: { type: 'project', projectId: 'proj-meridian-core' },
  },
  {
    id: 'notif-2',
    category: 'Support',
    title: 'New reply on SUP-482',
    body: 'VEXNOVA LABS confirmed the column-level grants on public.profiles.',
    timestamp: '3h ago',
    isRead: false,
    targetRoute: { type: 'ticket', ticketId: 'tkt-001' },
  },
  {
    id: 'notif-req',
    category: 'Request',
    title: 'SR-1041 proposal received',
    body: 'A quotation (QT-310) is linked to your Web Application Security Review request.',
    timestamp: '4h ago',
    isRead: false,
    targetRoute: { type: 'request', requestId: 'req-002' },
  },
  {
    id: 'notif-inv',
    category: 'Billing',
    title: 'Invoice INV-2026-084 due Jan 5',
    body: 'KES 145,000 payable via M-Pesa STK Push.',
    timestamp: '1d ago',
    isRead: true,
    targetRoute: { type: 'billing', section: 'invoices' },
  },
];

export function createInitialPersistedState(): PersistedClientState {
  return {
    version: PREVIEW_SCHEMA_VERSION,
    isAuthenticated: true,
    profile: SAMPLE_PROFILE,
    organization: INITIAL_ORGANIZATION_SETTINGS,
    preferences: INITIAL_LOCAL_PREFERENCES,
    commPrefs: INITIAL_COMM_PREFERENCES,
    projects: SAMPLE_PROJECTS,
    requests: SAMPLE_REQUESTS,
    drafts: SAMPLE_DRAFTS,
    tickets: SAMPLE_TICKETS,
    team: SAMPLE_TEAM,
    quotes: SAMPLE_QUOTES,
    invoices: SAMPLE_INVOICES,
    payments: SAMPLE_PAYMENTS,
    subscriptions: SAMPLE_SUBSCRIPTIONS,
    meetings: SAMPLE_MEETINGS,
    notifications: SAMPLE_NOTIFICATIONS,
    activityLog: INITIAL_ACTIVITY_LOG,
    sessions: INITIAL_SESSIONS,
  };
}
