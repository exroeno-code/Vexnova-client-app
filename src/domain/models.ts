/**
 * Core domain models for VEXNOVA CLIENT (Modules 02–07).
 * Mirrors the Kotlin data classes in android/app/src/main/java/com/vexnovalabs/client/domain/model/
 */

export type DataViewState = 'default' | 'loading' | 'empty' | 'error';

export type ProjectStatus = 'Active' | 'In Review' | 'Planning' | 'Completed';

export type MilestoneState = 'completed' | 'active' | 'upcoming' | 'awaiting_approval' | 'changes_requested';

export type DeliverableStatus = 'In Review' | 'Ready' | 'Accepted' | 'Revision Requested';

export type ServiceDivisionId =
  | 'software-engineering'
  | 'ai-agentic-automation'
  | 'cybersecurity-infrastructure'
  | 'research-emerging-tech'
  | 'technology-consulting';

export type RequestStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Scoped'
  | 'Quoted'
  | 'Revision Requested'
  | 'Accepted'
  | 'Scheduled';

export type TicketPriority = 'Standard' | 'High' | 'Critical';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export type SupportCategory =
  | 'Technical'
  | 'Billing'
  | 'Project Delivery'
  | 'Security'
  | 'Account';

export type NotificationCategory = 'Project' | 'Request' | 'Support' | 'Billing' | 'Team' | 'Account';

export type MainTab = 'home' | 'projects' | 'services' | 'requests' | 'account';

export type TeamRole = 'Owner' | 'Member' | 'Viewer';

export type QuoteStatus = 'Pending' | 'Accepted' | 'Declined' | 'Revision Requested';

export type InvoiceStatus = 'Unpaid' | 'Paid' | 'Overdue';

export type PreferredChannel = 'In-App' | 'Email' | 'WhatsApp';

export interface CustomerProfile {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

/**
 * Stored locally in preview (never written to `public.profiles`).
 */
export interface OrganizationSettings {
  companyName: string;
  industry: string;
  billingEmail: string;
  phone: string;
  country: string;
  taxId: string;
}

export interface AlertChannelSetting {
  push: boolean;
  email: boolean;
}

/**
 * Stored locally on device (never written to `public.profiles`).
 */
export interface LocalClientPreferences {
  statusChanges: AlertChannelSetting;
  replies: AlertChannelSetting;
  quotesAndInvoices: AlertChannelSetting;
  milestones: AlertChannelSetting;
}

export interface CommunicationPreferences {
  preferredChannel: PreferredChannel;
  quietHoursEnabled: boolean;
  quietHoursWindow: string;
  marketingUpdates: boolean;
}

export interface AccountActivityEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  category: 'Security' | 'Profile' | 'Project' | 'Billing' | 'Request' | 'Support' | 'Team';
}

export interface ActiveSession {
  id: string;
  device: string;
  browserOrApp: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface ServiceRating {
  stars: number; // 1..5
  comment: string;
  submittedAt: string;
}

export interface DocumentReference {
  id: string;
  scopeType: 'project' | 'request' | 'ticket';
  scopeId: string;
  fileName: string;
  category: 'Architecture' | 'Specification' | 'Report' | 'Contract' | 'Attachment' | 'Receipt';
  sizeLabel: string;
  uploadedAt: string;
  uploadedBy: string;
  downloadContent?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  targetDate: string;
  state: MilestoneState;
  summary: string;
  changeRequestNote?: string;
  approvedAt?: string;
  rating?: ServiceRating;
}

export interface ProjectSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProjectTask {
  id: string;
  title: string;
  assignee: string;
  dueDate: string;
  subtasks: ProjectSubtask[];
}

export interface ProjectComment {
  id: string;
  author: string;
  isFromCustomer: boolean;
  body: string;
  createdAt: string;
}

export interface ProjectDeliverable {
  id: string;
  title: string;
  version: string;
  deliveredAt: string;
  fileName: string;
  sizeLabel: string;
  status: DeliverableStatus;
  summary: string;
  revisionNote?: string;
  downloadContent?: string;
}

export interface ProjectUpdate {
  id: string;
  author: string;
  dateLabel: string;
  note: string;
  kind?: 'milestone' | 'task' | 'comment' | 'deliverable' | 'file' | 'general';
}

export interface Project {
  id: string;
  code: string;
  title: string;
  divisionId: ServiceDivisionId;
  divisionName: string;
  summary: string;
  status: ProjectStatus;
  progressPercent: number;
  leadContact: string;
  targetWindow: string;
  updatedLabel: string;
  bannerUrl?: string;
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  comments: ProjectComment[];
  deliverables: ProjectDeliverable[];
  updates: ProjectUpdate[];
  documents: DocumentReference[];
}

export interface ServiceDivision {
  id: ServiceDivisionId;
  indexNumber: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  capabilities: string[];
  products: string[];
  typicalDeliverables: string[];
  engagementModel: string;
  isCurrentFocus?: boolean;
}

export interface ServiceRequest {
  id: string;
  referenceCode: string;
  divisionId: ServiceDivisionId;
  divisionName: string;
  projectTitle: string;
  description: string;
  requirements: string[];
  timeline: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  linkedQuoteId?: string;
  attachments: DocumentReference[];
}

export interface RequestDraft {
  id: string;
  divisionId: ServiceDivisionId;
  projectTitle: string;
  description: string;
  requirements: string[];
  timeline: string;
  savedAt: string;
  attachments: DocumentReference[];
}

export interface SupportMessage {
  id: string;
  senderType: 'customer' | 'vexnova';
  senderName: string;
  body: string;
  sentAt: string;
}

export interface SupportTicket {
  id: string;
  referenceCode: string;
  subject: string;
  category: SupportCategory;
  projectId?: string;
  projectTitle?: string;
  priority: TicketPriority;
  status: TicketStatus;
  updatedAt: string;
  messages: SupportMessage[];
  attachments: DocumentReference[];
  rating?: ServiceRating;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: 'Active' | 'Pending';
  addedAt: string;
  projectAccess: string;
}

export interface QuoteLineItem {
  id: string;
  label: string;
  amountKes: number;
}

export interface QuoteRevision {
  id: string;
  author: string;
  note: string;
  createdAt: string;
}

export interface ClientQuote {
  id: string;
  referenceCode: string;
  title: string;
  projectId?: string;
  projectTitle?: string;
  linkedRequestId?: string;
  validUntil: string;
  summary: string;
  status: QuoteStatus;
  items: QuoteLineItem[];
  totalKes: number;
  issuedAt: string;
  decisionNote?: string;
  decidedAt?: string;
  revisionHistory: QuoteRevision[];
}

export interface ClientInvoice {
  id: string;
  referenceCode: string;
  title: string;
  projectId?: string;
  projectTitle?: string;
  dueDate: string;
  issuedAt: string;
  amountKes: number;
  status: InvoiceStatus;
  paidAt?: string;
  mpesaReceiptCode?: string;
  mpesaPhone?: string;
  items: QuoteLineItem[];
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  invoiceRef: string;
  title: string;
  amountKes: number;
  method: 'M-Pesa STK Push' | 'Bank Transfer';
  receiptCode: string;
  phone?: string;
  paidAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  divisionName: string;
  status: 'Active' | 'Paused';
  billingCycle: 'Monthly' | 'Quarterly';
  amountKes: number;
  nextRenewalDate: string;
  includedScope: string[];
  hoursIncluded: number;
  hoursUsed: number;
}

export interface LeadMeeting {
  id: string;
  projectId?: string;
  projectCode?: string;
  projectTitle: string;
  leadName: string;
  dateLabel: string;
  timeSlot: string;
  topic: string;
  status: 'Requested' | 'Confirmed';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  targetRoute?:
    | { type: 'project'; projectId: string }
    | { type: 'request'; requestId: string }
    | { type: 'ticket'; ticketId: string }
    | { type: 'billing'; section: 'quotes' | 'invoices' | 'payments' | 'subscriptions' }
    | { type: 'team' }
    | { type: 'account' };
}

export interface NewServiceRequestInput {
  divisionId: ServiceDivisionId;
  projectTitle: string;
  description: string;
  requirements: string[];
  timeline: string;
  attachments?: DocumentReference[];
}

export interface NewSupportTicketInput {
  subject: string;
  category: SupportCategory;
  projectId?: string;
  priority: TicketPriority;
  message: string;
  attachments?: DocumentReference[];
}

export interface PersistedClientState {
  version: number;
  isAuthenticated: boolean;
  profile: CustomerProfile;
  organization: OrganizationSettings;
  preferences: LocalClientPreferences;
  commPrefs: CommunicationPreferences;
  projects: Project[];
  requests: ServiceRequest[];
  drafts: RequestDraft[];
  tickets: SupportTicket[];
  team: TeamMember[];
  quotes: ClientQuote[];
  invoices: ClientInvoice[];
  payments: PaymentRecord[];
  subscriptions: SubscriptionPlan[];
  meetings: LeadMeeting[];
  notifications: AppNotification[];
  activityLog: AccountActivityEvent[];
  sessions: ActiveSession[];
}
