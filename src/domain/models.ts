/**
 * Core domain models for VEXNOVA CLIENT.
 * Mirrors the Kotlin data classes in android/app/src/main/java/com/vexnovalabs/client/domain/model/
 */

export type DataViewState = 'default' | 'loading' | 'empty' | 'error';

export type ProjectStatus = 'Active' | 'In Review' | 'Planning' | 'Completed';

export type MilestoneState = 'completed' | 'active' | 'upcoming';

export type ServiceDivisionId =
  | 'software-engineering'
  | 'ai-agentic-automation'
  | 'cybersecurity-infrastructure'
  | 'research-emerging-tech'
  | 'technology-consulting';

export type RequestStatus = 'Submitted' | 'Under Review' | 'Scoped' | 'Scheduled';

export type TicketPriority = 'Standard' | 'High' | 'Critical';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export type NotificationCategory = 'Project' | 'Request' | 'Support' | 'Account';

export type MainTab = 'home' | 'projects' | 'services' | 'requests' | 'account';

/**
 * Mirrors the exact existing VEXNOVA LABS Supabase `public.profiles` table:
 *   user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
 *   display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 80)
 *   created_at timestamptz (database-controlled; NOT granted for SELECT/UPDATE to authenticated)
 *
 * Column grants: SELECT (user_id, display_name), INSERT (user_id, display_name), UPDATE (display_name).
 * `email` and `avatarUrl` originate from auth.users / session metadata, not `public.profiles`.
 */
export interface CustomerProfile {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

/**
 * Stored locally on device in Milestone 1 (or in a separate future table).
 * Never written to `public.profiles`.
 */
export interface LocalClientPreferences {
  notificationsEnabled: boolean;
  emailDigestsEnabled: boolean;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  targetDate: string;
  state: MilestoneState;
  summary: string;
}

export interface ProjectUpdate {
  id: string;
  author: string;
  dateLabel: string;
  note: string;
}

export interface DocumentReference {
  id: string;
  projectId: string;
  fileName: string;
  category: 'Architecture' | 'Specification' | 'Report' | 'Contract';
  sizeLabel: string;
  uploadedAt: string;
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
    | { type: 'account' };
}

export interface NewServiceRequestInput {
  divisionId: ServiceDivisionId;
  projectTitle: string;
  description: string;
  requirements: string[];
  timeline: string;
}

export interface NewSupportTicketInput {
  subject: string;
  projectId?: string;
  priority: TicketPriority;
  message: string;
}
