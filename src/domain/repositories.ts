/**
 * Repository interface contracts for VEXNOVA CLIENT.
 * Milestone 1 uses clearly labeled sample implementations.
 * Milestone 2 will swap in Supabase implementations (Auth, PostgREST, Storage, Realtime)
 * backed by PostgreSQL Row Level Security without modifying screen or ViewModel contracts.
 */

import type {
  AppNotification,
  CustomerProfile,
  DocumentReference,
  NewServiceRequestInput,
  NewSupportTicketInput,
  Project,
  ServiceDivision,
  ServiceRequest,
  SupportTicket,
} from './models';

export interface AuthSession {
  userId: string;
  email: string;
  provider: 'google' | 'email_otp' | 'sample_preview';
}

export interface AuthRepository {
  getCurrentSession(): Promise<AuthSession | null>;
  signInWithGoogle(): Promise<AuthSession>;
  sendPasswordlessEmail(email: string): Promise<{ sentTo: string }>;
  signOut(): Promise<void>;
}

export interface ProfileRepository {
  /** Selects strictly `user_id, display_name` from `public.profiles` (never `created_at`). */
  getProfile(userId: string): Promise<CustomerProfile>;
  /** Updates strictly `display_name` (max 80 chars, normalized) per column-level grants. */
  updateDisplayName(userId: string, displayName: string): Promise<CustomerProfile>;
}

export interface ProjectRepository {
  getProjects(userId: string): Promise<Project[]>;
  getProjectById(projectId: string): Promise<Project | null>;
}

export interface ServiceRepository {
  getDivisions(): Promise<ServiceDivision[]>;
  getDivisionById(divisionId: string): Promise<ServiceDivision | null>;
}

export interface ServiceRequestRepository {
  getRequests(userId: string): Promise<ServiceRequest[]>;
  createRequest(userId: string, input: NewServiceRequestInput): Promise<ServiceRequest>;
}

export interface SupportRepository {
  getTickets(userId: string): Promise<SupportTicket[]>;
  createTicket(userId: string, input: NewSupportTicketInput): Promise<SupportTicket>;
  replyToTicket(ticketId: string, message: string, senderName: string): Promise<SupportTicket>;
}

export interface NotificationRepository {
  getNotifications(userId: string): Promise<AppNotification[]>;
  markAsRead(notificationId: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
}

export interface DocumentRepository {
  getProjectDocuments(projectId: string): Promise<DocumentReference[]>;
  getSignedDownloadUrl(documentId: string): Promise<string | null>;
}
