package com.vexnovalabs.client.domain.model

enum class ProjectStatus(val label: String) {
    Active("Active"),
    InReview("In Review"),
    Planning("Planning"),
    Completed("Completed")
}

enum class MilestoneState(val label: String) {
    Completed("Completed"),
    Active("In Progress"),
    Upcoming("Upcoming"),
    AwaitingApproval("Awaiting Approval"),
    ChangesRequested("Changes Requested")
}

enum class DeliverableStatus(val label: String) {
    InReview("In Review"),
    Ready("Ready"),
    Accepted("Accepted"),
    RevisionRequested("Revision Requested")
}

enum class ServiceDivisionId {
    SOFTWARE_ENGINEERING,
    AI_AGENTIC_AUTOMATION,
    CYBERSECURITY_INFRASTRUCTURE,
    RESEARCH_EMERGING_TECH,
    TECHNOLOGY_CONSULTING
}

enum class RequestStatus(val label: String) {
    Draft("Draft"),
    Submitted("Submitted"),
    UnderReview("Under Review"),
    Scoped("Scoped"),
    Quoted("Quoted"),
    RevisionRequested("Revision Requested"),
    Accepted("Accepted"),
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

enum class SupportCategory(val label: String) {
    Technical("Technical"),
    ProjectDelivery("Project Delivery"),
    Billing("Billing"),
    Security("Security"),
    Account("Account")
}

enum class NotificationCategory { Project, Request, Support, Billing, Team, Account }

enum class TeamRole(val label: String) {
    Owner("Owner"),
    Member("Member"),
    Viewer("Viewer")
}

enum class QuoteStatus(val label: String) {
    Pending("Pending"),
    Accepted("Accepted"),
    Declined("Declined"),
    RevisionRequested("Revision Requested")
}

enum class InvoiceStatus(val label: String) {
    Unpaid("Unpaid"),
    Paid("Paid"),
    Overdue("Overdue")
}

enum class PreferredChannel(val label: String) {
    InApp("In-App"),
    Email("Email"),
    WhatsApp("WhatsApp")
}

enum class AttachmentScope { Project, Request, Ticket }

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

/** Stored locally in preview (never written to `public.profiles`). */
data class OrganizationSettings(
    val companyName: String = "Meridian Holdings East Africa",
    val industry: String = "Logistics & Supply Chain",
    val billingEmail: String = "finance@meridian-holdings.example",
    val phone: String = "+254 712 345 678",
    val country: String = "Kenya",
    val taxId: String = "P051948271Z"
)

data class AlertChannelSetting(
    val push: Boolean = true,
    val email: Boolean = true
)

/** Stored locally on device (never written to `public.profiles`). */
data class LocalClientPreferences(
    val statusChanges: AlertChannelSetting = AlertChannelSetting(push = true, email = true),
    val replies: AlertChannelSetting = AlertChannelSetting(push = true, email = true),
    val quotesAndInvoices: AlertChannelSetting = AlertChannelSetting(push = true, email = true),
    val milestones: AlertChannelSetting = AlertChannelSetting(push = true, email = false)
)

data class CommunicationPreferences(
    val preferredChannel: PreferredChannel = PreferredChannel.InApp,
    val quietHoursEnabled: Boolean = true,
    val quietHoursWindow: String = "20:00 – 07:00 EAT"
)

data class AccountActivityEvent(
    val id: String,
    val category: String,
    val title: String,
    val detail: String,
    val timestamp: String
)

data class ActiveSession(
    val id: String,
    val device: String,
    val browserOrApp: String,
    val location: String,
    val lastActive: String,
    val isCurrent: Boolean
)

data class ServiceRating(
    val stars: Int,
    val comment: String = "",
    val submittedAt: String = "Just now"
)

data class ProjectMilestone(
    val id: String,
    val title: String,
    val targetDate: String,
    val state: MilestoneState,
    val summary: String,
    val changeRequestNote: String? = null,
    val approvedAt: String? = null,
    val rating: ServiceRating? = null
)

data class ProjectSubtask(
    val id: String,
    val title: String,
    val completed: Boolean
)

data class ProjectTask(
    val id: String,
    val title: String,
    val assignee: String,
    val dueDate: String,
    val subtasks: List<ProjectSubtask>
)

data class ProjectComment(
    val id: String,
    val author: String,
    val isFromCustomer: Boolean,
    val body: String,
    val createdAt: String
)

data class ProjectDeliverable(
    val id: String,
    val title: String,
    val version: String,
    val deliveredAt: String,
    val fileName: String,
    val sizeLabel: String,
    val status: DeliverableStatus,
    val summary: String,
    val revisionNote: String? = null
)

data class ProjectUpdate(
    val id: String,
    val author: String,
    val dateLabel: String,
    val note: String
)

data class DocumentReference(
    val id: String,
    val scopeType: AttachmentScope = AttachmentScope.Project,
    val scopeId: String,
    val fileName: String,
    val category: String,
    val sizeLabel: String,
    val uploadedAt: String,
    val uploadedBy: String = "VEXNOVA LABS"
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
    val tasks: List<ProjectTask> = emptyList(),
    val comments: List<ProjectComment> = emptyList(),
    val deliverables: List<ProjectDeliverable> = emptyList(),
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
    val updatedAt: String,
    val linkedQuoteId: String? = null,
    val attachments: List<DocumentReference> = emptyList()
)

data class RequestDraft(
    val id: String,
    val divisionId: ServiceDivisionId,
    val projectTitle: String,
    val description: String,
    val requirements: List<String>,
    val timeline: String,
    val savedAt: String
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
    val category: SupportCategory = SupportCategory.Technical,
    val projectId: String? = null,
    val projectTitle: String? = null,
    val priority: TicketPriority,
    val status: TicketStatus,
    val updatedAt: String,
    val messages: List<SupportMessage>,
    val attachments: List<DocumentReference> = emptyList(),
    val rating: ServiceRating? = null
)

data class TeamMember(
    val id: String,
    val name: String,
    val email: String,
    val role: TeamRole,
    val status: String,
    val addedAt: String,
    val projectAccess: String
)

data class QuoteLineItem(
    val id: String,
    val label: String,
    val amountKes: Long
)

data class QuoteRevision(
    val id: String,
    val author: String,
    val note: String,
    val createdAt: String
)

data class ClientQuote(
    val id: String,
    val referenceCode: String,
    val title: String,
    val projectId: String? = null,
    val projectTitle: String? = null,
    val linkedRequestId: String? = null,
    val validUntil: String,
    val summary: String,
    val status: QuoteStatus,
    val items: List<QuoteLineItem>,
    val totalKes: Long,
    val issuedAt: String,
    val decisionNote: String? = null,
    val decidedAt: String? = null,
    val revisionHistory: List<QuoteRevision> = emptyList()
)

data class ClientInvoice(
    val id: String,
    val referenceCode: String,
    val title: String,
    val projectId: String? = null,
    val projectTitle: String? = null,
    val dueDate: String,
    val issuedAt: String,
    val amountKes: Long,
    val status: InvoiceStatus,
    val paidAt: String? = null,
    val mpesaReceiptCode: String? = null,
    val mpesaPhone: String? = null,
    val items: List<QuoteLineItem>
)

data class PaymentRecord(
    val id: String,
    val invoiceId: String,
    val invoiceRef: String,
    val title: String,
    val amountKes: Long,
    val method: String,
    val receiptCode: String,
    val paidAt: String,
    val phone: String? = null
)

data class SubscriptionPlan(
    val id: String,
    val name: String,
    val divisionName: String,
    val status: String,
    val billingCycle: String,
    val amountKes: Long,
    val nextRenewalDate: String,
    val includedScope: List<String>,
    val hoursIncluded: Int,
    val hoursUsed: Int
)

data class LeadMeeting(
    val id: String,
    val projectId: String? = null,
    val projectCode: String? = null,
    val projectTitle: String,
    val leadName: String,
    val dateLabel: String,
    val timeSlot: String,
    val topic: String,
    val status: String,
    val createdAt: String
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
    val timeline: String,
    val attachments: List<DocumentReference> = emptyList()
)

data class NewSupportTicketInput(
    val subject: String,
    val category: SupportCategory = SupportCategory.Technical,
    val projectId: String? = null,
    val priority: TicketPriority,
    val message: String,
    val attachments: List<DocumentReference> = emptyList()
)
