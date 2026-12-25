package com.vexnovalabs.client.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.vexnovalabs.client.data.sample.*
import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.domain.repository.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data object Empty : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

data class ClientUiSnapshot(
    val isAuthenticated: Boolean = false,
    val isAuthLoading: Boolean = false,
    val authError: String? = null,
    val profile: CustomerProfile = SampleDataSource.profile,
    val preferences: LocalClientPreferences = LocalClientPreferences(),
    val divisions: List<ServiceDivision> = SampleDataSource.divisions,
    val projects: List<Project> = emptyList(),
    val requests: List<ServiceRequest> = emptyList(),
    val tickets: List<SupportTicket> = emptyList(),
    val team: List<TeamMember> = emptyList(),
    val quotes: List<ClientQuote> = emptyList(),
    val invoices: List<ClientInvoice> = emptyList(),
    val meetings: List<LeadMeeting> = emptyList(),
    val notifications: List<AppNotification> = SampleDataSource.notifications
)

class MainViewModel(
    private val authRepository: AuthRepository = SampleAuthRepository(),
    private val projectRepository: ProjectRepository = SampleProjectRepository(),
    private val requestRepository: ServiceRequestRepository = SampleServiceRequestRepository(),
    private val supportRepository: SupportRepository = SampleSupportRepository(),
    private val teamRepository: TeamRepository = SampleTeamRepository(),
    private val quoteRepository: QuoteRepository = SampleQuoteRepository(),
    private val invoiceRepository: InvoiceRepository = SampleInvoiceRepository(),
    private val meetingRepository: MeetingRepository = SampleMeetingRepository()
) : ViewModel() {

    private val _state = MutableStateFlow(ClientUiSnapshot())
    val state: StateFlow<ClientUiSnapshot> = _state.asStateFlow()

    init {
        val userId = SampleDataSource.profile.userId
        viewModelScope.launch {
            projectRepository.observeProjects(userId).collect { list ->
                _state.update { it.copy(projects = list) }
            }
        }
        viewModelScope.launch {
            requestRepository.observeRequests(userId).collect { list ->
                _state.update { it.copy(requests = list) }
            }
        }
        viewModelScope.launch {
            supportRepository.observeTickets(userId).collect { list ->
                _state.update { it.copy(tickets = list) }
            }
        }
        viewModelScope.launch {
            teamRepository.observeTeam(userId).collect { list ->
                _state.update { it.copy(team = list) }
            }
        }
        viewModelScope.launch {
            quoteRepository.observeQuotes(userId).collect { list ->
                _state.update { it.copy(quotes = list) }
            }
        }
        viewModelScope.launch {
            invoiceRepository.observeInvoices(userId).collect { list ->
                _state.update { it.copy(invoices = list) }
            }
        }
        viewModelScope.launch {
            meetingRepository.observeMeetings(userId).collect { list ->
                _state.update { it.copy(meetings = list) }
            }
        }
    }

    private fun actorName(): String =
        _state.value.profile.displayName.ifBlank { _state.value.profile.email }

    private fun pushNotification(category: NotificationCategory, title: String, body: String) {
        val notif = AppNotification(
            id = "notif-${System.currentTimeMillis()}",
            category = category,
            title = title,
            body = body,
            timestamp = "Just now",
            isRead = false
        )
        _state.update { it.copy(notifications = listOf(notif) + it.notifications) }
    }

    fun signInWithGoogle() {
        viewModelScope.launch {
            _state.update { it.copy(isAuthLoading = true, authError = null) }
            authRepository.signInWithGoogle()
                .onSuccess { _state.update { it.copy(isAuthenticated = true, isAuthLoading = false) } }
                .onFailure { err -> _state.update { it.copy(isAuthLoading = false, authError = err.message) } }
        }
    }

    fun signOut() {
        viewModelScope.launch {
            authRepository.signOut()
            _state.update { it.copy(isAuthenticated = false) }
        }
    }

    fun submitServiceRequest(input: NewServiceRequestInput) {
        viewModelScope.launch {
            requestRepository.createRequest(_state.value.profile.userId, input)
                .onSuccess { created ->
                    pushNotification(NotificationCategory.Request, "${created.referenceCode} submitted", created.projectTitle)
                }
        }
    }

    fun createSupportTicket(input: NewSupportTicketInput) {
        viewModelScope.launch {
            supportRepository.createTicket(_state.value.profile.userId, input)
        }
    }

    fun replyToTicket(ticketId: String, message: String) {
        viewModelScope.launch {
            supportRepository.replyToTicket(ticketId, message, actorName())
        }
    }

    fun rateTicket(ticketId: String, stars: Int, comment: String) {
        viewModelScope.launch {
            supportRepository.rateTicket(ticketId, ServiceRating(stars, comment, "Just now"))
        }
    }

    fun approveMilestone(projectId: String, milestoneId: String) {
        viewModelScope.launch {
            projectRepository.approveMilestone(projectId, milestoneId, actorName())
                .onSuccess {
                    pushNotification(NotificationCategory.Project, "Milestone approved", "Signed off on ${it.code}.")
                }
        }
    }

    fun requestMilestoneChanges(projectId: String, milestoneId: String, note: String) {
        viewModelScope.launch {
            projectRepository.requestMilestoneChanges(projectId, milestoneId, note, actorName())
                .onSuccess {
                    pushNotification(NotificationCategory.Project, "Changes requested", "Delivery lead notified for ${it.code}.")
                }
        }
    }

    fun rateMilestone(projectId: String, milestoneId: String, stars: Int, comment: String) {
        viewModelScope.launch {
            projectRepository.rateMilestone(projectId, milestoneId, ServiceRating(stars, comment, "Just now"))
        }
    }

    fun attachSampleFileToProject(projectId: String, fileName: String) {
        val doc = DocumentReference(
            id = "doc-${System.currentTimeMillis()}",
            scopeType = AttachmentScope.Project,
            scopeId = projectId,
            fileName = fileName,
            category = "Attachment",
            sizeLabel = "124 KB",
            uploadedAt = "Just now",
            uploadedBy = actorName()
        )
        _state.update { snapshot ->
            snapshot.copy(
                projects = snapshot.projects.map { p ->
                    if (p.id == projectId) p.copy(documents = listOf(doc) + p.documents) else p
                }
            )
        }
    }

    fun removeProjectFile(projectId: String, docId: String) {
        _state.update { snapshot ->
            snapshot.copy(
                projects = snapshot.projects.map { p ->
                    if (p.id == projectId) p.copy(documents = p.documents.filterNot { it.id == docId }) else p
                }
            )
        }
    }

    fun inviteTeamMember(email: String, name: String, role: TeamRole, projectAccess: String) {
        viewModelScope.launch {
            teamRepository.inviteMember(email, name, role, projectAccess)
                .onSuccess { m ->
                    pushNotification(NotificationCategory.Team, "Invite sent to ${m.email}", "Role: ${m.role.label}")
                }
        }
    }

    fun revokeTeamMember(memberId: String) {
        viewModelScope.launch {
            teamRepository.revokeMember(memberId)
        }
    }

    fun acceptQuote(quoteId: String) {
        viewModelScope.launch {
            quoteRepository.acceptQuote(quoteId)
                .onSuccess { q ->
                    pushNotification(NotificationCategory.Billing, "${q.referenceCode} accepted", q.title)
                }
        }
    }

    fun declineQuote(quoteId: String, reason: String) {
        viewModelScope.launch {
            quoteRepository.declineQuote(quoteId, reason)
                .onSuccess { q ->
                    pushNotification(NotificationCategory.Billing, "${q.referenceCode} declined", reason.ifBlank { q.title })
                }
        }
    }

    fun payInvoiceWithMpesa(invoiceId: String, phone: String, onComplete: (Result<ClientInvoice>) -> Unit) {
        viewModelScope.launch {
            val res = invoiceRepository.payInvoiceWithMpesa(invoiceId, phone)
            res.onSuccess { inv ->
                pushNotification(NotificationCategory.Billing, "Payment received · ${inv.referenceCode}", "Receipt ${inv.mpesaReceiptCode} (preview)")
            }
            onComplete(res)
        }
    }

    fun requestMeeting(projectId: String?, projectCode: String?, projectTitle: String, leadName: String, dateLabel: String, timeSlot: String, topic: String) {
        viewModelScope.launch {
            val meeting = LeadMeeting(
                id = "mtg-${System.currentTimeMillis()}",
                projectId = projectId,
                projectCode = projectCode,
                projectTitle = projectTitle,
                leadName = leadName,
                dateLabel = dateLabel,
                timeSlot = timeSlot,
                topic = topic.ifBlank { "Project sync for $projectTitle" },
                status = "Requested",
                createdAt = "Just now"
            )
            meetingRepository.requestMeeting(meeting)
                .onSuccess {
                    pushNotification(NotificationCategory.Project, "Call requested · $dateLabel", "$timeSlot with $leadName")
                }
        }
    }

    fun updateAlertPreferences(transform: (LocalClientPreferences) -> LocalClientPreferences) {
        _state.update { snapshot ->
            snapshot.copy(preferences = transform(snapshot.preferences))
        }
    }

    fun markAllNotificationsRead() {
        _state.update { snapshot ->
            snapshot.copy(notifications = snapshot.notifications.map { it.copy(isRead = true) })
        }
    }

    fun updateDisplayName(rawName: String) {
        val normalized = normalizeDisplayName(rawName)
        _state.update { snapshot ->
            snapshot.copy(
                profile = snapshot.profile.copy(displayName = normalized)
            )
        }
    }
}
