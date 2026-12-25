package com.vexnovalabs.client.domain.repository

import com.vexnovalabs.client.domain.model.*
import kotlinx.coroutines.flow.Flow

/**
 * Clean repository boundaries for VEXNOVA CLIENT.
 * Milestone 1 uses SampleRepositories.
 * Milestone 2 will implement these interfaces using the Supabase Kotlin SDK
 * against the existing VEXNOVA LABS Supabase project with RLS isolation.
 */

data class AuthSession(
    val userId: String,
    val email: String,
    val provider: String
)

interface AuthRepository {
    val sessionFlow: Flow<AuthSession?>
    suspend fun signInWithGoogle(): Result<AuthSession>
    suspend fun sendPasswordlessEmailLink(email: String): Result<Unit>
    suspend fun signOut()
}

interface ProfileRepository {
    /** SELECT (user_id, display_name) only — created_at is not granted to authenticated. */
    suspend fun getProfile(userId: String): Result<CustomerProfile>
    /** UPDATE (display_name) only — normalized, max 80 characters. */
    suspend fun updateDisplayName(userId: String, displayName: String): Result<CustomerProfile>
}

interface ProjectRepository {
    fun observeProjects(userId: String): Flow<List<Project>>
    suspend fun getProjectById(projectId: String): Result<Project>
    suspend fun approveMilestone(projectId: String, milestoneId: String, approverName: String): Result<Project>
    suspend fun requestMilestoneChanges(projectId: String, milestoneId: String, note: String, authorName: String): Result<Project>
    suspend fun rateMilestone(projectId: String, milestoneId: String, rating: ServiceRating): Result<Project>
}

interface ServiceRepository {
    suspend fun getDivisions(): Result<List<ServiceDivision>>
}

interface ServiceRequestRepository {
    fun observeRequests(userId: String): Flow<List<ServiceRequest>>
    suspend fun createRequest(userId: String, input: NewServiceRequestInput): Result<ServiceRequest>
}

interface SupportRepository {
    fun observeTickets(userId: String): Flow<List<SupportTicket>>
    suspend fun createTicket(userId: String, input: NewSupportTicketInput): Result<SupportTicket>
    suspend fun replyToTicket(ticketId: String, message: String, senderName: String): Result<SupportTicket>
    suspend fun rateTicket(ticketId: String, rating: ServiceRating): Result<SupportTicket>
}

interface NotificationRepository {
    fun observeNotifications(userId: String): Flow<List<AppNotification>>
    suspend fun markAsRead(notificationId: String)
    suspend fun markAllAsRead(userId: String)
}

interface AttachmentRepository {
    suspend fun getAttachments(scope: AttachmentScope, scopeId: String): Result<List<DocumentReference>>
    suspend fun uploadAttachment(scope: AttachmentScope, scopeId: String, doc: DocumentReference): Result<DocumentReference>
    suspend fun removeAttachment(scope: AttachmentScope, scopeId: String, documentId: String): Result<Unit>
    suspend fun getSignedDownloadUrl(documentId: String): Result<String?>
}

interface TeamRepository {
    fun observeTeam(userId: String): Flow<List<TeamMember>>
    suspend fun inviteMember(email: String, name: String, role: TeamRole, projectAccess: String): Result<TeamMember>
    suspend fun revokeMember(memberId: String): Result<Unit>
}

interface QuoteRepository {
    fun observeQuotes(userId: String): Flow<List<ClientQuote>>
    suspend fun acceptQuote(quoteId: String): Result<ClientQuote>
    suspend fun declineQuote(quoteId: String, reason: String): Result<ClientQuote>
}

interface InvoiceRepository {
    fun observeInvoices(userId: String): Flow<List<ClientInvoice>>
    /**
     * Milestone 1 simulates M-Pesa STK Push locally.
     * Milestone 2 must invoke a server-side Supabase Edge Function holding Daraja credentials.
     */
    suspend fun payInvoiceWithMpesa(invoiceId: String, phone: String): Result<ClientInvoice>
}

interface MeetingRepository {
    fun observeMeetings(userId: String): Flow<List<LeadMeeting>>
    suspend fun requestMeeting(meeting: LeadMeeting): Result<LeadMeeting>
}
