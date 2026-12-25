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
}

interface NotificationRepository {
    fun observeNotifications(userId: String): Flow<List<AppNotification>>
    suspend fun markAsRead(notificationId: String)
    suspend fun markAllAsRead(userId: String)
}

interface DocumentRepository {
    suspend fun getProjectDocuments(projectId: String): Result<List<DocumentReference>>
    suspend fun getSignedDownloadUrl(documentId: String): Result<String?>
}
