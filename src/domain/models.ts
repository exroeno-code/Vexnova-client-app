/**
 * Core domain models for VEXNOVA CLIENT.
 * Mirrors the Kotlin data classes in android/app/src/main/java/com/vexnovalabs/client/domain/model/
 */

export type DataViewState = 'default' | 'loading' | 'empty' | 'error';

export type ProjectStatus = 'Active' | 'In Review' | 'Planning' | 'Completed';

export type MilestoneState = 'completed' | 'active' | 'upcoming' | 'awaiting_approval' | 'changes_requested';

export type ServiceDivisionId =
  | 'software-engineering'
  | 'ai-agentic-automation'
  | 'cybersecurity-infrastructure'
  | 'research-emerging-tech'
  | 'technology-consulting';

export type RequestStatus = 'Submitted' | 'Under Review' | 'Scoped' | 'Scheduled';

export type TicketPriority = 'Standard' | 'High' | 'Critical';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export type NotificationCategory = 'Project' | 'Request' | 'Support' | 'Billing' | 'Team' | 'Account';

export type MainTab = 'home' | 'projects' | 'services' | 'requests' | 'account';

export type TeamRole = 'Owner' | 'Member' | 'Viewer';

export type QuoteStatus = 'Pending' | 'Accepted' | 'Declined';

export type InvoiceStatus = 'Unpaid' | 'Paid' | 'Overdue';

export interface CustomerProfile {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

export interface AlertChannelSetting {
  push: boolean;
  email: boolean;
}

/**
 * Stored locally on device in Milestone 1 (or in a separate future table).
 * Never written to `public.profiles`.
 */
export interface LocalClientPreferences {
  statusChanges: AlertChannelSetting;
  replies: AlertChannelSetting;
  quotesAndInvoices: AlertChannelSetting;
  milestones: AlertChannelSetting;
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

export interface ProjectUpdate {
  id: string;
  author: string;
  dateLabel: string;
  note: string;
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

export interface ClientQuote {
  id: string;
  referenceCode: string;
  title: string;
  projectId?: string;
  projectTitle?: string;
  validUntil: string;
  summary: string;
  status: QuoteStatus;
  items: QuoteLineItem[];
  totalKes: number;
  issuedAt: string;
  decisionNote?: string;
  decidedAt?: string;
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
    | { type: 'billing'; section: 'quotes' | 'invoices' }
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
  projectId?: string;
  priority: TicketPriority;
  message: string;
  attachments?: DocumentReference[];
}
