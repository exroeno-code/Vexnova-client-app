/**
 * Verified public brand metadata, official five divisions, VEX product suite,
 * and clearly labeled illustrative customer records for Milestone 1.5.
 *
 * Brand & division source: https://github.com/exroeno-code/Vexnova-home
 * Customer records below (projects, quotes, invoices, team, meetings, tickets) are sample preview data only.
 */

import type {
  AppNotification,
  ClientInvoice,
  ClientQuote,
  CustomerProfile,
  LeadMeeting,
  LocalClientPreferences,
  Project,
  ServiceDivision,
  ServiceRequest,
  SupportTicket,
  TeamMember,
} from '../domain/models';

export const VEXNOVA_ASSETS = {
  welcomeHero: '/src/assets/images/vexnova_welcome_hero_1798226606513.jpg',
  clientAvatar: '/src/assets/images/vexnova_avatar_client_1798226604218.jpg',
  projectBanner: '/src/assets/images/vexnova_project_banner_1798226604840.jpg',
} as const;

export const VEXNOVA_BRAND = {
  name: 'VEXNOVA LABS',
  appName: 'VEXNOVA CLIENT',
  founder: 'Enosh Yeswa',
  origin: 'Kenya · Founder-led',
  tagline: 'Useful ideas. Real-world progress.',
  appTagline: 'Your business. Your projects. One place.',
  website: 'https://vexnovalabs.vercel.app',
  github: 'https://github.com/exroeno-code',
  email: 'vexnovaservice@gmail.com',
  emailHref:
    'mailto:vexnovaservice@gmail.com?subject=VEXNOVA%20LABS%20service%20enquiry',
  whatsappDisplay: '+254 798 303 978',
  whatsappHref:
    "https://wa.me/254798303978?text=Hello%20VEXNOVA%20LABS%2C%20I%27d%20like%20to%20enquire%20about%20a%20service.",
  bookingExternalUrl: 'https://vexnovalabs.vercel.app/work-with-us',
  currentFocusTitle: 'AI Workflow Audit & Sprint',
  currentFocusSummary:
    'A human-led engagement to understand repetitive work, identify where automation or AI is appropriate, and plan a practical next step.',
} as const;

/** Sample profile strictly aligned to `public.profiles` (`user_id`, `display_name`). */
export const SAMPLE_PROFILE: CustomerProfile = {
  userId: 'sample-user-001',
  displayName: 'Daniel Mercer',
  email: 'd.mercer@meridian-holdings.example',
  avatarUrl: VEXNOVA_ASSETS.clientAvatar,
};

export const INITIAL_LOCAL_PREFERENCES: LocalClientPreferences = {
  statusChanges: { push: true, email: true },
  replies: { push: true, email: true },
  quotesAndInvoices: { push: true, email: true },
  milestones: { push: true, email: false },
};

/** Official five divisions & products mirrored from Vexnova-home/src/data/solutionPortfolio.ts */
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
      'API integration & documentation handover',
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
      'Team training & handover guides',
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
    updates: [
      {
        id: 'u1',
        author: 'VEXNOVA Delivery Team',
        dateLabel: 'Dec 25',
        note: 'Pilot warehouse batch reconciliation completed ahead of schedule with zero schema drift.',
      },
      {
        id: 'u2',
        author: 'VEXNOVA Delivery Team',
        dateLabel: 'Dec 19',
        note: 'PKCE authentication and owner-only profile isolation verified in staging.',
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
    updates: [
      {
        id: 'u21',
        author: 'VEXNOVA AI Team',
        dateLabel: 'Dec 24',
        note: 'Published UAT summary report prior to production go-live decision.',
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
    updates: [
      {
        id: 'u31',
        author: 'VEXNOVA Security Team',
        dateLabel: 'Dec 22',
        note: 'Completed RLS policy review confirming anon access is revoked on private tables.',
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
    updates: [
      {
        id: 'u41',
        author: 'VEXNOVA Advisory',
        dateLabel: 'Nov 18',
        note: 'Roadmap accepted; phase 1 transitioned into active delivery (VX-204).',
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
    status: 'Scoped',
    createdAt: 'Dec 09, 2026',
    updatedAt: 'Dec 20, 2026',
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

export const SAMPLE_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-001',
    referenceCode: 'SUP-482',
    subject: 'Confirm column-level grants on profiles table',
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
    body: 'Security Review & RLS Audit (KES 165,000) is ready to accept or decline.',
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
    id: 'notif-inv',
    category: 'Billing',
    title: 'Invoice INV-2026-084 due Jan 5',
    body: 'KES 145,000 payable via M-Pesa STK Push.',
    timestamp: '1d ago',
    isRead: true,
    targetRoute: { type: 'billing', section: 'invoices' },
  },
];
