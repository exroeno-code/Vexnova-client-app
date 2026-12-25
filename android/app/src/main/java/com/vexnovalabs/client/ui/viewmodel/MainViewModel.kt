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
    val organization: OrganizationSettings = OrganizationSettings(),
    val preferences: LocalClientPreferences = LocalClientPreferences(),
    val commPrefs: CommunicationPreferences = CommunicationPreferences(),
    val divisions: List<ServiceDivision> = SampleDataSource.divisions,
    val projects: List<Project> = emptyList(),
    val requests: List<ServiceRequest> = emptyList(),
    val drafts: List<RequestDraft> = listOf(
        RequestDraft("draft-1", ServiceDivisionId.SOFTWARE_ENGINEERING, "Warehouse Barcode Companion", "Offline scan screen syncing to VEX Sync.", listOf("Offline queue"), "Q2 2027", "Saved Dec 24")
    ),
    val tickets: List<SupportTicket> = emptyList(),
    val team: List<TeamMember> = emptyList(),
    val quotes: List<ClientQuote> = emptyList(),
    val invoices: List<ClientInvoice> = emptyList(),
    val payments: List<PaymentRecord> = listOf(
        PaymentRecord("pay-1", "inv-002", "INV-2026-011", "Milestone 2 — Core Fulfillment Sync", 60000, "M-Pesa STK Push", "SIM84K92LP", "Dec 02, 2026")
    ),
    val subscriptions: List<SubscriptionPlan> = listOf(
        SubscriptionPlan("sub-care", "VEX Care Support Retainer", "Advisory & IT", "Active", "Monthly", 28000, "Jan 01, 2027", listOf("Priority hosting & SSL checks", "Monthly updates"), 12, 7)
    ),
    val meetings: List<LeadMeeting> = emptyList(),
    val notifications: List<AppNotification> = SampleDataSource.notifications,
    val activityLog: List<AccountActivityEvent> = listOf(
        AccountActivityEvent("act-1", "Security", "Signed in to Android preview", "Nairobi, Kenya", "Today")
    ),
    val sessions: List<ActiveSession> = listOf(
        ActiveSession("sess-1", "This device", "VEXNOVA CLIENT Android", "Nairobi, Kenya", "Active now", true),
        ActiveSession("sess-2", "Workstation Browser", "Chrome · Web", "Nairobi, Kenya", "2h ago", false)
    )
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
        viewModelScope.launch { projectRepository.observeProjects(userId).collect { list -> _state.update { it.copy(projects = list) } } }
        viewModelScope.launch { requestRepository.observeRequests(userId).collect { list -> _state.update { it.copy(requests = list) } } }
        viewModelScope.launch { supportRepository.observeTickets(userId).collect { list -> _state.update { it.copy(tickets = list) } } }
        viewModelScope.launch { teamRepository.observeTeam(userId).collect { list -> _state.update { it.copy(team = list) } } }
        viewModelScope.launch { quoteRepository.observeQuotes(userId).collect { list -> _state.update { it.copy(quotes = list) } } }
        viewModelScope.launch { invoiceRepository.observeInvoices(userId).collect { list -> _state.update { it.copy(invoices = list) } } }
        viewModelScope.launch { meetingRepository.observeMeetings(userId).collect { list -> _state.update { it.copy(meetings = list) } } }
    }

    private fun actorName(): String =
        _state.value.profile.displayName.ifBlank { _state.value.profile.email }

    private fun pushNotification(category: NotificationCategory, title: String, body: String) {
        val notif = AppNotification("notif-${System.currentTimeMillis()}", category, title, body, "Just now", false)
        _state.update { it.copy(notifications = listOf(notif) + it.notifications) }
    }

    private fun logActivity(category: String, title: String, detail: String) {
        val ev = AccountActivityEvent("act-${System.currentTimeMillis()}", category, title, detail, "Just now")
        _state.update { it.copy(activityLog = listOf(ev) + it.activityLog) }
    }

    fun signInWithGoogle() {
        viewModelScope.launch {
            _state.update { it.copy(isAuthLoading = true, authError = null) }
            authRepository.signInWithGoogle()
                .onSuccess {
                    _state.update { it.copy(isAuthenticated = true, isAuthLoading = false) }
                    logActivity("Security", "Signed in", "Sample Google session")
                }
                .onFailure { err -> _state.update { it.copy(isAuthLoading = false, authError = err.message) } }
        }
    }

    fun signOut() {
        viewModelScope.launch {
            authRepository.signOut()
            _state.update { it.copy(isAuthenticated = false) }
        }
    }

    fun submitServiceRequest(input: NewServiceRequestInput, fromDraftId: String? = null) {
        viewModelScope.launch {
            requestRepository.createRequest(_state.value.profile.userId, input)
                .onSuccess { created ->
                    if (fromDraftId != null) {
                        _state.update { s -> s.copy(drafts = s.drafts.filterNot { it.id == fromDraftId }) }
                    }
                    pushNotification(NotificationCategory.Request, "${created.referenceCode} submitted", created.projectTitle)
                    logActivity("Request", "Submitted ${created.referenceCode}", created.projectTitle)
                }
        }
    }

    fun saveDraft(title: String, description: String, divisionId: ServiceDivisionId) {
        val draft = RequestDraft("draft-${System.currentTimeMillis()}", divisionId, title.ifBlank { "Untitled draft" }, description, emptyList(), "Flexible", "Just now")
        _state.update { it.copy(drafts = listOf(draft) + it.drafts) }
        logActivity("Request", "Saved draft", draft.projectTitle)
    }

    fun deleteDraft(draftId: String) {
        _state.update { it.copy(drafts = it.drafts.filterNot { d -> d.id == draftId }) }
    }

    fun createSupportTicket(input: NewSupportTicketInput) {
        viewModelScope.launch {
            supportRepository.createTicket(_state.value.profile.userId, input)
                .onSuccess { t -> logActivity("Support", "Opened ${t.referenceCode}", "${t.category.label} · ${t.subject}") }
        }
    }

    fun replyToTicket(ticketId: String, message: String) {
        viewModelScope.launch { supportRepository.replyToTicket(ticketId, message, actorName()) }
    }

    fun rateTicket(ticketId: String, stars: Int, comment: String) {
        viewModelScope.launch { supportRepository.rateTicket(ticketId, ServiceRating(stars, comment, "Just now")) }
    }

    private fun recalculateProjectProgress(project: Project): Int {
        val milestoneTotal = project.milestones.size
        val milestoneDone = project.milestones.count { it.state == MilestoneState.Completed }
        val subtaskTotal = project.tasks.sumOf { it.subtasks.size }
        val subtaskDone = project.tasks.sumOf { t -> t.subtasks.count { it.completed } }
        val totalUnits = milestoneTotal + subtaskTotal
        if (totalUnits == 0) return project.progressPercent
        return (((milestoneDone + subtaskDone).toDouble() / totalUnits.toDouble()) * 100.0).toInt().coerceIn(0, 100)
    }

    fun toggleSubtask(projectId: String, taskId: String, subtaskId: String) {
        var timelineNote: String? = null
        _state.update { s ->
            s.copy(
                projects = s.projects.map { p ->
                    if (p.id != projectId) p else {
                        val updatedTasks = p.tasks.map { t ->
                            if (t.id != taskId) t else t.copy(
                                subtasks = t.subtasks.map { st ->
                                    if (st.id == subtaskId) {
                                        val nextDone = !st.completed
                                        timelineNote = if (nextDone) "Completed subtask: ${st.title}" else "Reopened subtask: ${st.title}"
                                        st.copy(completed = nextDone)
                                    } else st
                                }
                            )
                        }
                        val nextProject = p.copy(tasks = updatedTasks)
                        val note = timelineNote
                        nextProject.copy(
                            progressPercent = recalculateProjectProgress(nextProject),
                            updates = if (note != null) {
                                listOf(ProjectUpdate("upd-${System.currentTimeMillis()}", actorName(), "Just now", note)) + p.updates
                            } else p.updates
                        )
                    }
                }
            )
        }
    }

    fun addProjectComment(projectId: String, body: String) {
        val comment = ProjectComment("pc-${System.currentTimeMillis()}", actorName(), true, body, "Just now")
        _state.update { s ->
            s.copy(
                projects = s.projects.map { p ->
                    if (p.id == projectId) p.copy(comments = p.comments + comment) else p
                }
            )
        }
    }

    fun approveMilestone(projectId: String, milestoneId: String) {
        viewModelScope.launch {
            projectRepository.approveMilestone(projectId, milestoneId, actorName())
                .onSuccess {
                    pushNotification(NotificationCategory.Project, "Milestone approved", "Signed off on ${it.code}.")
                    logActivity("Project", "Approved milestone", it.code)
                }
        }
    }

    fun requestMilestoneChanges(projectId: String, milestoneId: String, note: String) {
        viewModelScope.launch {
            projectRepository.requestMilestoneChanges(projectId, milestoneId, note, actorName())
                .onSuccess { pushNotification(NotificationCategory.Project, "Changes requested", "Delivery lead notified for ${it.code}.") }
        }
    }

    fun rateMilestone(projectId: String, milestoneId: String, stars: Int, comment: String) {
        viewModelScope.launch {
            projectRepository.rateMilestone(projectId, milestoneId, ServiceRating(stars, comment, "Just now"))
        }
    }

    fun acceptDeliverable(projectId: String, deliverableId: String) {
        var acceptedTitle: String? = null
        var projectCode: String? = null
        _state.update { s ->
            s.copy(
                projects = s.projects.map { p ->
                    if (p.id != projectId) p else {
                        projectCode = p.code
                        val nextDeliverables = p.deliverables.map { d ->
                            if (d.id == deliverableId) {
                                acceptedTitle = d.title
                                d.copy(status = DeliverableStatus.Accepted, revisionNote = null)
                            } else d
                        }
                        val title = acceptedTitle
                        p.copy(
                            deliverables = nextDeliverables,
                            updates = if (title != null) {
                                listOf(ProjectUpdate("upd-${System.currentTimeMillis()}", actorName(), "Just now", "Accepted deliverable: $title")) + p.updates
                            } else p.updates
                        )
                    }
                }
            )
        }
        val title = acceptedTitle
        val code = projectCode
        if (title != null && code != null) {
            pushNotification(NotificationCategory.Project, "Deliverable accepted", "$code · $title")
            logActivity("Project", "Accepted deliverable", "$code · $title")
        }
    }

    fun requestDeliverableRevision(projectId: String, deliverableId: String, note: String) {
        val cleaned = note.trim().take(500)
        if (cleaned.isEmpty()) return
        var targetTitle: String? = null
        var projectCode: String? = null
        _state.update { s ->
            s.copy(
                projects = s.projects.map { p ->
                    if (p.id != projectId) p else {
                        projectCode = p.code
                        val nextDeliverables = p.deliverables.map { d ->
                            if (d.id == deliverableId && d.status != DeliverableStatus.Accepted) {
                                targetTitle = d.title
                                d.copy(status = DeliverableStatus.RevisionRequested, revisionNote = cleaned)
                            } else d
                        }
                        val title = targetTitle
                        p.copy(
                            deliverables = nextDeliverables,
                            updates = if (title != null) {
                                listOf(ProjectUpdate("upd-${System.currentTimeMillis()}", actorName(), "Just now", "Requested revision for $title: $cleaned")) + p.updates
                            } else p.updates
                        )
                    }
                }
            )
        }
        val title = targetTitle
        val code = projectCode
        if (title != null && code != null) {
            pushNotification(NotificationCategory.Project, "Deliverable revision requested", "$code · $title")
            logActivity("Project", "Requested deliverable revision", "$code · $title")
        }
    }

    fun attachSampleFileToProject(projectId: String, fileName: String) {
        val doc = DocumentReference("doc-${System.currentTimeMillis()}", AttachmentScope.Project, projectId, fileName, "Attachment", "124 KB", "Just now", actorName())
        _state.update { snapshot ->
            snapshot.copy(projects = snapshot.projects.map { p -> if (p.id == projectId) p.copy(documents = listOf(doc) + p.documents) else p })
        }
    }

    fun removeProjectFile(projectId: String, docId: String) {
        _state.update { snapshot ->
            snapshot.copy(projects = snapshot.projects.map { p -> if (p.id == projectId) p.copy(documents = p.documents.filterNot { it.id == docId }) else p })
        }
    }

    fun inviteTeamMember(email: String, name: String, role: TeamRole, projectAccess: String) {
        viewModelScope.launch {
            teamRepository.inviteMember(email, name, role, projectAccess)
                .onSuccess { m -> pushNotification(NotificationCategory.Team, "Invite sent to ${m.email}", "Role: ${m.role.label}") }
        }
    }

    fun revokeTeamMember(memberId: String) {
        viewModelScope.launch { teamRepository.revokeMember(memberId) }
    }

    fun acceptQuote(quoteId: String) {
        viewModelScope.launch {
            quoteRepository.acceptQuote(quoteId)
                .onSuccess { q -> pushNotification(NotificationCategory.Billing, "${q.referenceCode} accepted", q.title) }
        }
    }

    fun declineQuote(quoteId: String, reason: String) {
        viewModelScope.launch {
            quoteRepository.declineQuote(quoteId, reason)
                .onSuccess { q -> pushNotification(NotificationCategory.Billing, "${q.referenceCode} declined", reason.ifBlank { q.title }) }
        }
    }

    fun requestQuoteRevision(quoteId: String, note: String) {
        val cleaned = note.trim().take(500)
        if (cleaned.isEmpty()) return
        var targetRef: String? = null
        val rev = QuoteRevision("qr-${System.currentTimeMillis()}", actorName(), cleaned, "Today")
        _state.update { s ->
            s.copy(
                quotes = s.quotes.map { q ->
                    if (q.id == quoteId && (q.status == QuoteStatus.Pending || q.status == QuoteStatus.RevisionRequested)) {
                        targetRef = q.referenceCode
                        q.copy(status = QuoteStatus.RevisionRequested, revisionHistory = listOf(rev) + q.revisionHistory)
                    } else q
                }
            )
        }
        val ref = targetRef
        if (ref != null) {
            pushNotification(NotificationCategory.Billing, "$ref revision requested", cleaned)
            logActivity("Billing", "Requested quote revision", "$ref · $cleaned")
        }
    }

    fun payInvoiceWithMpesa(invoiceId: String, phone: String, onComplete: (Result<ClientInvoice>) -> Unit) {
        viewModelScope.launch {
            val res = invoiceRepository.payInvoiceWithMpesa(invoiceId, phone)
            res.onSuccess { inv ->
                val payment = PaymentRecord(
                    id = "pay-${System.currentTimeMillis()}",
                    invoiceId = inv.id,
                    invoiceRef = inv.referenceCode,
                    title = inv.title,
                    amountKes = inv.amountKes,
                    method = "M-Pesa STK Push",
                    receiptCode = inv.mpesaReceiptCode ?: "SIM",
                    paidAt = "Today",
                    phone = inv.mpesaPhone
                )
                _state.update { s -> s.copy(payments = listOf(payment) + s.payments) }
                pushNotification(NotificationCategory.Billing, "Payment received · ${inv.referenceCode}", "Receipt ${inv.mpesaReceiptCode} (preview)")
                logActivity("Billing", "Paid ${inv.referenceCode}", "Receipt ${inv.mpesaReceiptCode}")
            }
            onComplete(res)
        }
    }

    fun toggleSubscription(subId: String) {
        _state.update { s ->
            s.copy(
                subscriptions = s.subscriptions.map { sub ->
                    if (sub.id == subId) sub.copy(status = if (sub.status == "Active") "Paused" else "Active") else sub
                }
            )
        }
    }

    fun requestMeeting(projectId: String?, projectCode: String?, projectTitle: String, leadName: String, dateLabel: String, timeSlot: String, topic: String) {
        viewModelScope.launch {
            val meeting = LeadMeeting("mtg-${System.currentTimeMillis()}", projectId, projectCode, projectTitle, leadName, dateLabel, timeSlot, topic.ifBlank { "Project sync for $projectTitle" }, "Requested", "Just now")
            meetingRepository.requestMeeting(meeting)
                .onSuccess { pushNotification(NotificationCategory.Project, "Call requested · $dateLabel", "$timeSlot with $leadName") }
        }
    }

    fun updateOrganization(org: OrganizationSettings) {
        _state.update { it.copy(organization = org) }
        logActivity("Profile", "Updated organization", org.companyName)
    }

    fun updateAlertPreferences(transform: (LocalClientPreferences) -> LocalClientPreferences) {
        _state.update { snapshot -> snapshot.copy(preferences = transform(snapshot.preferences)) }
    }

    fun updateCommPrefs(transform: (CommunicationPreferences) -> CommunicationPreferences) {
        _state.update { snapshot -> snapshot.copy(commPrefs = transform(snapshot.commPrefs)) }
    }

    fun revokeSession(sessionId: String) {
        _state.update { s -> s.copy(sessions = s.sessions.filterNot { it.id == sessionId && !it.isCurrent }) }
        logActivity("Security", "Revoked session", sessionId)
    }

    fun revokeOtherSessions() {
        _state.update { s -> s.copy(sessions = s.sessions.filter { it.isCurrent }) }
        logActivity("Security", "Signed out other devices", "Kept current session active")
    }

    fun resetPreviewData() {
        _state.value = ClientUiSnapshot(
            isAuthenticated = true,
            projects = SampleDataSource.projects,
            requests = SampleDataSource.requests,
            tickets = SampleDataSource.tickets,
            team = SampleDataSource.team,
            quotes = SampleDataSource.quotes,
            invoices = SampleDataSource.invoices,
            meetings = SampleDataSource.meetings
        )
        logActivity("System", "Reset preview data", "Restored sample records")
    }

    fun toggleNotificationRead(notificationId: String) {
        _state.update { s -> s.copy(notifications = s.notifications.map { if (it.id == notificationId) it.copy(isRead = !it.isRead) else it }) }
    }

    fun markAllNotificationsRead() {
        _state.update { snapshot -> snapshot.copy(notifications = snapshot.notifications.map { it.copy(isRead = true) }) }
    }

    fun updateDisplayName(rawName: String) {
        val normalized = normalizeDisplayName(rawName)
        _state.update { snapshot -> snapshot.copy(profile = snapshot.profile.copy(displayName = normalized)) }
        logActivity("Profile", "Updated display name", normalized)
    }
}
