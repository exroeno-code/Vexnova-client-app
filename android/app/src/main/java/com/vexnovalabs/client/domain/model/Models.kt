package com.vexnovalabs.client.domain.model

enum class ProjectStatus(val label: String) {
    Active("Active"),
    InReview("In Review"),
    Planning("Planning"),
    Completed("Completed")
}

enum class MilestoneState { Completed, Active, Upcoming }

enum class ServiceDivisionId {
    SOFTWARE_ENGINEERING,
    AI_AGENTIC_AUTOMATION,
    CYBERSECURITY_INFRASTRUCTURE,
    RESEARCH_EMERGING_TECH,
    TECHNOLOGY_CONSULTING
}

enum class RequestStatus(val label: String) {
    Submitted("Submitted"),
    UnderReview("Under Review"),
    Scoped("Scoped"),
    Scheduled("Scheduled")
}

enum class TicketPriority(val label: String) {
    Standard("Standard"),
    High("High"),
    Critical("Critical")
}

enum class TicketStatus(val label: String) {
    Open("Open"),
    InProgress("In Progress"),
    Resolved("Resolved")
}

enum class NotificationCategory { Project, Request, Support, Account }

/**
 * Mirrors the exact existing VEXNOVA LABS Supabase `public.profiles` table:
 *   user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
 *   display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 80)
 *   created_at timestamptz (database-controlled; NOT granted for SELECT/UPDATE)
 */
data class CustomerProfile(
    val userId: String,
    val displayName: String,
    val email: String,
    val avatarUrl: String? = null
)

/**
 * Stored locally on device (DataStore/SharedPreferences) in Milestone 1.
 * Never written to `public.profiles`.
 */
data class LocalClientPreferences(
    val notificationsEnabled: Boolean = true,
    val emailDigestsEnabled: Boolean = true
)

data class ProjectMilestone(
    val id: String,
    val title: String,
    val targetDate: String,
    val state: MilestoneState,
    val summary: String
)

data class ProjectUpdate(
    val id: String,
    val author: String,
    val dateLabel: String,
    val note: String
)

data class DocumentReference(
    val id: String,
    val projectId: String,
    val fileName: String,
    val category: String,
    val sizeLabel: String,
    val uploadedAt: String
)

data class Project(
    val id: String,
    val code: String,
    val title: String,
    val divisionId: ServiceDivisionId,
    val divisionName: String,
    val summary: String,
    val status: ProjectStatus,
    val progressPercent: Int,
    val leadContact: String,
    val targetWindow: String,
    val updatedLabel: String,
    val milestones: List<ProjectMilestone>,
    val updates: List<ProjectUpdate>,
    val documents: List<DocumentReference> = emptyList()
)

data class ServiceDivision(
    val id: ServiceDivisionId,
    val indexNumber: String,
    val title: String,
    val shortTitle: String,
    val tagline: String,
    val description: String,
    val capabilities: List<String>,
    val products: List<String>,
    val typicalDeliverables: List<String>,
    val engagementModel: String,
    val isCurrentFocus: Boolean = false
)

data class ServiceRequest(
    val id: String,
    val referenceCode: String,
    val divisionId: ServiceDivisionId,
    val divisionName: String,
    val projectTitle: String,
    val description: String,
    val requirements: List<String>,
    val timeline: String,
    val status: RequestStatus,
    val createdAt: String,
    val updatedAt: String
)

data class SupportMessage(
    val id: String,
    val isFromCustomer: Boolean,
    val senderName: String,
    val body: String,
    val sentAt: String
)

data class SupportTicket(
    val id: String,
    val referenceCode: String,
    val subject: String,
    val projectId: String? = null,
    val projectTitle: String? = null,
    val priority: TicketPriority,
    val status: TicketStatus,
    val updatedAt: String,
    val messages: List<SupportMessage>
)

data class AppNotification(
    val id: String,
    val category: NotificationCategory,
    val title: String,
    val body: String,
    val timestamp: String,
    val isRead: Boolean
)

data class NewServiceRequestInput(
    val divisionId: ServiceDivisionId,
    val projectTitle: String,
    val description: String,
    val requirements: List<String>,
    val timeline: String
)

data class NewSupportTicketInput(
    val subject: String,
    val projectId: String? = null,
    val priority: TicketPriority,
    val message: String
)
