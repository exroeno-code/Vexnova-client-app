package com.vexnovalabs.client.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.vexnovalabs.client.data.sample.DISPLAY_NAME_MAX_LENGTH
import com.vexnovalabs.client.data.sample.normalizeDisplayName
import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.ui.theme.*

@Composable
fun ServicesScreen(
    divisions: List<ServiceDivision>,
    onSelectDivision: (ServiceDivisionId) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Services", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(4.dp))
            Text("Five VEXNOVA LABS divisions.", style = MaterialTheme.typography.bodySmall)
        }
        items(divisions, key = { it.id }) { div ->
            Surface(
                modifier = Modifier.fillMaxWidth().clickable { onSelectDivision(div.id) },
                shape = RoundedCornerShape(18.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("${div.indexNumber}.", style = MaterialTheme.typography.labelMedium, color = BrandChampagne)
                    Text(div.title, style = MaterialTheme.typography.titleMedium)
                    Text(div.tagline, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

@Composable
fun ServiceDetailScreen(
    division: ServiceDivision,
    onBack: () -> Unit,
    onEnquire: () -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            TextButton(onClick = onBack) { Text("Back to Services") }
            Text("Division ${division.indexNumber}", style = MaterialTheme.typography.labelMedium, color = BrandChampagne)
            Text(division.title, style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(6.dp))
            Text(division.description, style = MaterialTheme.typography.bodyLarge)
        }
        item { Text("Core solutions", style = MaterialTheme.typography.titleMedium) }
        items(division.capabilities) { cap ->
            Text("· $cap", style = MaterialTheme.typography.bodyMedium)
        }
        if (division.products.isNotEmpty()) {
            item { Text("Related platforms & concepts", style = MaterialTheme.typography.titleMedium) }
            items(division.products) { product ->
                Text("· $product", style = MaterialTheme.typography.bodySmall)
            }
        }
        item {
            Button(
                onClick = onEnquire,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(14.dp)
            ) { Text("Request this service") }
        }
    }
}

@Composable
fun RequestsScreen(
    requests: List<ServiceRequest>,
    drafts: List<RequestDraft>,
    divisions: List<ServiceDivision>,
    onSubmitRequest: (NewServiceRequestInput, String?) -> Unit,
    onSaveDraft: (String, String, ServiceDivisionId) -> Unit,
    onDeleteDraft: (String) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var selectedDivision by remember { mutableStateOf(divisions.first().id) }
    var editingDraftId by remember { mutableStateOf<String?>(null) }
    var feedback by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("Service Requests", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = title,
                onValueChange = { title = it; feedback = null },
                label = { Text("Project title") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = description,
                onValueChange = { description = it; feedback = null },
                label = { Text("Description & requirements") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 3
            )
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = {
                        onSaveDraft(title.trim(), description.trim(), selectedDivision)
                        title = ""
                        description = ""
                        editingDraftId = null
                        feedback = "Draft saved locally."
                    },
                    modifier = Modifier.weight(1f).height(48.dp)
                ) { Text("Save draft") }
                Button(
                    onClick = {
                        if (title.isNotBlank() && description.isNotBlank()) {
                            onSubmitRequest(
                                NewServiceRequestInput(
                                    divisionId = selectedDivision,
                                    projectTitle = title.trim(),
                                    description = description.trim(),
                                    requirements = emptyList(),
                                    timeline = "Q1 2027"
                                ),
                                editingDraftId
                            )
                            title = ""
                            description = ""
                            editingDraftId = null
                            feedback = "Request added to sample history."
                        }
                    },
                    modifier = Modifier.weight(1f).height(48.dp),
                    shape = RoundedCornerShape(14.dp)
                ) { Text("Submit") }
            }
            if (feedback != null) {
                Spacer(Modifier.height(8.dp))
                Text(feedback!!, color = StateSuccess, style = MaterialTheme.typography.bodySmall)
            }
        }
        if (drafts.isNotEmpty()) {
            item { Text("Saved drafts (${drafts.size})", style = MaterialTheme.typography.titleMedium) }
            items(drafts, key = { it.id }) { draft ->
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = SurfaceDark,
                    border = BorderStroke(1.dp, OutlineSubtle)
                ) {
                    Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Draft · ${draft.savedAt}", style = MaterialTheme.typography.labelMedium, color = StateWarning)
                        Text(draft.projectTitle, style = MaterialTheme.typography.titleMedium)
                        Text(draft.description, style = MaterialTheme.typography.bodySmall)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            TextButton(onClick = {
                                title = draft.projectTitle
                                description = draft.description
                                selectedDivision = draft.divisionId
                                editingDraftId = draft.id
                            }) { Text("Edit") }
                            TextButton(onClick = { onDeleteDraft(draft.id) }) { Text("Delete", color = StateDanger) }
                        }
                    }
                }
            }
        }
        item { Text("Request history", style = MaterialTheme.typography.titleMedium) }
        items(requests, key = { it.id }) { req ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("${req.referenceCode} · ${req.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandChampagne)
                    Text(req.projectTitle, style = MaterialTheme.typography.titleMedium)
                    Text(req.divisionName, style = MaterialTheme.typography.bodySmall)
                    if (req.linkedQuoteId != null) {
                        Text("Linked quotation ready in Billing", style = MaterialTheme.typography.labelMedium, color = StateSuccess)
                    }
                    WhatsAppRefButton(req.referenceCode, req.projectTitle, "Follow up on WhatsApp", Modifier.fillMaxWidth())
                }
            }
        }
    }
}

@Composable
fun SupportScreen(
    tickets: List<SupportTicket>,
    onBack: () -> Unit,
    onSelectTicket: (String) -> Unit,
    onCreateTicket: (NewSupportTicketInput) -> Unit
) {
    var statusFilter by remember { mutableStateOf<TicketStatus?>(null) }
    var categoryFilter by remember { mutableStateOf<SupportCategory?>(null) }
    var showNewTicket by remember { mutableStateOf(false) }
    var subject by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var category by remember { mutableStateOf(SupportCategory.Technical) }
    var priority by remember { mutableStateOf(TicketPriority.Standard) }

    val filtered = tickets.filter { t ->
        (statusFilter == null || t.status == statusFilter) &&
            (categoryFilter == null || t.category == categoryFilter)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = onBack) { Text("Back") }
                Button(onClick = { showNewTicket = true }) { Text("New ticket") }
            }
            Text("Support", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(8.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                item {
                    FilterChip(selected = statusFilter == null, onClick = { statusFilter = null }, label = { Text("All") })
                }
                items(TicketStatus.entries) { st ->
                    FilterChip(selected = statusFilter == st, onClick = { statusFilter = st }, label = { Text(st.label, maxLines = 1) })
                }
            }
            Spacer(Modifier.height(4.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                item {
                    FilterChip(selected = categoryFilter == null, onClick = { categoryFilter = null }, label = { Text("Any category") })
                }
                items(SupportCategory.entries) { cat ->
                    FilterChip(selected = categoryFilter == cat, onClick = { categoryFilter = cat }, label = { Text(cat.label, maxLines = 1) })
                }
            }
        }
        items(filtered, key = { it.id }) { ticket ->
            Surface(
                modifier = Modifier.fillMaxWidth().clickable { onSelectTicket(ticket.id) },
                shape = RoundedCornerShape(16.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${ticket.referenceCode} · ${ticket.category.label} · ${ticket.priority.label} · ${ticket.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandGoldSoft)
                    Text(ticket.subject, style = MaterialTheme.typography.titleMedium)
                }
            }
        }
    }

    if (showNewTicket) {
        AlertDialog(
            onDismissRequest = { showNewTicket = false },
            title = { Text("New support ticket") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = subject, onValueChange = { subject = it }, label = { Text("Subject") }, modifier = Modifier.fillMaxWidth())
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(SupportCategory.entries) { cat ->
                            FilterChip(selected = category == cat, onClick = { category = cat }, label = { Text(cat.label, maxLines = 1) })
                        }
                    }
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(TicketPriority.entries) { pr ->
                            FilterChip(selected = priority == pr, onClick = { priority = pr }, label = { Text(pr.label, maxLines = 1) })
                        }
                    }
                    OutlinedTextField(value = message, onValueChange = { message = it }, label = { Text("Describe the issue") }, minLines = 3, modifier = Modifier.fillMaxWidth())
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    if (subject.isNotBlank() && message.isNotBlank()) {
                        onCreateTicket(
                            NewSupportTicketInput(
                                subject = subject.trim(),
                                category = category,
                                priority = priority,
                                message = message.trim()
                            )
                        )
                        subject = ""
                        message = ""
                        showNewTicket = false
                    }
                }) { Text("Submit ticket") }
            },
            dismissButton = {
                TextButton(onClick = { showNewTicket = false }) { Text("Cancel") }
            }
        )
    }
}

@Composable
fun TicketConversationScreen(
    ticket: SupportTicket,
    onBack: () -> Unit,
    onSendReply: (String) -> Unit,
    onRateTicket: (Int, String) -> Unit
) {
    var draft by remember { mutableStateOf("") }
    Column(Modifier.fillMaxSize().padding(20.dp)) {
        TextButton(onClick = onBack) { Text("Back to Support") }
        Text("${ticket.referenceCode} · ${ticket.category.label}", style = MaterialTheme.typography.labelMedium, color = BrandGoldSoft)
        Text(ticket.subject, style = MaterialTheme.typography.titleLarge)
        Spacer(Modifier.height(6.dp))
        WhatsAppRefButton(ticket.referenceCode, ticket.subject, "WhatsApp with ${ticket.referenceCode}", Modifier.fillMaxWidth())
        Spacer(Modifier.height(12.dp))
        LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(ticket.messages, key = { it.id }) { msg ->
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (msg.isFromCustomer) BrandGold else SurfaceElevated
                ) {
                    Column(Modifier.padding(12.dp)) {
                        val bubbleText = if (msg.isFromCustomer) Obsidian else InkPrimary
                        Text("${msg.senderName} · ${msg.sentAt}", style = MaterialTheme.typography.labelMedium, color = bubbleText.copy(alpha = 0.75f))
                        Spacer(Modifier.height(4.dp))
                        Text(msg.body, style = MaterialTheme.typography.bodyMedium, color = bubbleText)
                    }
                }
            }
            if (ticket.status == TicketStatus.Resolved) {
                item {
                    ServiceRatingCard(
                        prompt = "How was our support on ${ticket.referenceCode}?",
                        existingRating = ticket.rating,
                        onSubmit = onRateTicket
                    )
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                placeholder = { Text("Write a reply...") },
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = {
                    if (draft.isNotBlank()) {
                        onSendReply(draft.trim())
                        draft = ""
                    }
                }
            ) { Text("Send") }
        }
    }
}

@Composable
fun NotificationsScreen(
    notifications: List<AppNotification>,
    onBack: () -> Unit,
    onToggleRead: (String) -> Unit,
    onMarkAllRead: () -> Unit
) {
    var unreadOnly by remember { mutableStateOf(false) }
    var categoryFilter by remember { mutableStateOf<NotificationCategory?>(null) }

    val filtered = notifications.filter { n ->
        (!unreadOnly || !n.isRead) && (categoryFilter == null || n.category == categoryFilter)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                TextButton(onClick = onBack) { Text("Back") }
                TextButton(onClick = onMarkAllRead) { Text("Mark all read") }
            }
            Text("Notifications", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(8.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                item {
                    FilterChip(selected = !unreadOnly && categoryFilter == null, onClick = { unreadOnly = false; categoryFilter = null }, label = { Text("All") })
                }
                item {
                    FilterChip(selected = unreadOnly, onClick = { unreadOnly = !unreadOnly }, label = { Text("Unread") })
                }
                items(
                    listOf(
                        NotificationCategory.Project to "Project",
                        NotificationCategory.Request to "Request",
                        NotificationCategory.Support to "Support",
                        NotificationCategory.Billing to "Billing"
                    )
                ) { (cat, label) ->
                    FilterChip(
                        selected = categoryFilter == cat,
                        onClick = { categoryFilter = if (categoryFilter == cat) null else cat },
                        label = { Text(label, maxLines = 1) }
                    )
                }
            }
        }
        items(filtered, key = { it.id }) { item ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = if (item.isRead) SurfaceDark else SurfaceElevated,
                border = BorderStroke(1.dp, if (item.isRead) OutlineSubtle else OutlineStrong)
            ) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("${item.category} · ${item.timestamp}", style = MaterialTheme.typography.labelMedium, color = if (item.isRead) InkMuted else BrandChampagne)
                        TextButton(onClick = { onToggleRead(item.id) }) {
                            Text(if (item.isRead) "Mark unread" else "Mark read", style = MaterialTheme.typography.labelMedium)
                        }
                    }
                    Text(item.title, style = MaterialTheme.typography.titleMedium)
                    Text(item.body, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

@Composable
fun AccountScreen(
    profile: CustomerProfile,
    organization: OrganizationSettings,
    preferences: LocalClientPreferences,
    commPrefs: CommunicationPreferences,
    activityLog: List<AccountActivityEvent>,
    sessions: List<ActiveSession>,
    onUpdateDisplayName: (String) -> Unit,
    onUpdateOrganization: (OrganizationSettings) -> Unit,
    onUpdatePreferences: ((LocalClientPreferences) -> LocalClientPreferences) -> Unit,
    onUpdateCommPrefs: ((CommunicationPreferences) -> CommunicationPreferences) -> Unit,
    onRevokeSession: (String) -> Unit,
    onRevokeOtherSessions: () -> Unit,
    onResetPreviewData: () -> Unit,
    onOpenBilling: () -> Unit,
    onOpenTeam: () -> Unit,
    onOpenSupport: () -> Unit,
    onSignOut: () -> Unit
) {
    var showNameDialog by remember { mutableStateOf(false) }
    var showOrgDialog by remember { mutableStateOf(false) }
    var showActivityDialog by remember { mutableStateOf(false) }
    var showResetDialog by remember { mutableStateOf(false) }
    var draftDisplayName by remember(profile.displayName) { mutableStateOf(profile.displayName) }
    var companyName by remember(organization) { mutableStateOf(organization.companyName) }
    var billingEmail by remember(organization) { mutableStateOf(organization.billingEmail) }
    var phone by remember(organization) { mutableStateOf(organization.phone) }
    val otherSessionsCount = sessions.count { !it.isCurrent }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("Account", style = MaterialTheme.typography.headlineMedium)
        }
        item {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(profile.displayName.ifBlank { "No display name set" }, style = MaterialTheme.typography.titleLarge, modifier = Modifier.weight(1f))
                        TextButton(onClick = {
                            draftDisplayName = profile.displayName
                            showNameDialog = true
                        }) { Text("Edit") }
                    }
                    Text(profile.email, style = MaterialTheme.typography.bodySmall)
                    Text("${organization.companyName} · Local preview", style = MaterialTheme.typography.bodySmall, color = BrandChampagne)
                    Text("public.profiles stores only display_name (max 80 chars)", style = MaterialTheme.typography.labelMedium)
                }
            }
        }
        item {
            OutlinedButton(onClick = onOpenBilling, modifier = Modifier.fillMaxWidth().height(48.dp)) {
                Text("Billing, Quotes & Subscriptions")
            }
            Spacer(Modifier.height(8.dp))
            OutlinedButton(onClick = onOpenTeam, modifier = Modifier.fillMaxWidth().height(48.dp)) {
                Text("Company team")
            }
            Spacer(Modifier.height(8.dp))
            OutlinedButton(onClick = onOpenSupport, modifier = Modifier.fillMaxWidth().height(48.dp)) {
                Text("Support center")
            }
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { showOrgDialog = true }, modifier = Modifier.weight(1f).height(44.dp)) {
                    Text("Organization", maxLines = 1)
                }
                OutlinedButton(onClick = { showActivityDialog = true }, modifier = Modifier.weight(1f).height(44.dp)) {
                    Text("Activity log", maxLines = 1)
                }
            }
        }
        item {
            Text("Communication preferences (local only)", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                PreferredChannel.entries.forEach { ch ->
                    FilterChip(
                        selected = commPrefs.preferredChannel == ch,
                        onClick = { onUpdateCommPrefs { it.copy(preferredChannel = ch) } },
                        label = { Text(ch.label, maxLines = 1) }
                    )
                }
            }
            Row(
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Quiet hours (${commPrefs.quietHoursWindow})", style = MaterialTheme.typography.bodySmall)
                Switch(
                    checked = commPrefs.quietHoursEnabled,
                    onCheckedChange = { enabled -> onUpdateCommPrefs { it.copy(quietHoursEnabled = enabled) } }
                )
            }
        }
        item {
            Text("Alerts by push or email (local only)", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(8.dp))
            AlertPrefRow("Status changes", preferences.statusChanges) { next ->
                onUpdatePreferences { it.copy(statusChanges = next) }
            }
            AlertPrefRow("Replies & comments", preferences.replies) { next ->
                onUpdatePreferences { it.copy(replies = next) }
            }
            AlertPrefRow("Quotes & invoices", preferences.quotesAndInvoices) { next ->
                onUpdatePreferences { it.copy(quotesAndInvoices = next) }
            }
            AlertPrefRow("Milestone approvals", preferences.milestones) { next ->
                onUpdatePreferences { it.copy(milestones = next) }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Active sessions (${sessions.size})", style = MaterialTheme.typography.titleMedium)
                if (otherSessionsCount > 0) {
                    TextButton(onClick = onRevokeOtherSessions) {
                        Text("Sign out others", color = StateDanger)
                    }
                }
            }
        }
        items(sessions, key = { it.id }) { sess ->
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(sess.device, style = MaterialTheme.typography.bodyMedium, color = InkPrimary)
                        Text("${sess.browserOrApp} · ${sess.location} · ${sess.lastActive}", style = MaterialTheme.typography.bodySmall)
                    }
                    if (!sess.isCurrent) {
                        TextButton(onClick = { onRevokeSession(sess.id) }) {
                            Text("Revoke", color = StateDanger)
                        }
                    } else {
                        Text("Current", style = MaterialTheme.typography.labelMedium, color = StateSuccess)
                    }
                }
            }
        }
        item {
            OutlinedButton(
                onClick = { showResetDialog = true },
                modifier = Modifier.fillMaxWidth().height(46.dp)
            ) { Text("Reset sample preview data") }
            Spacer(Modifier.height(8.dp))
            Button(
                onClick = onSignOut,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = SurfaceHigh, contentColor = StateDanger)
            ) { Text("Sign out") }
        }
    }

    if (showNameDialog) {
        val normalized = normalizeDisplayName(draftDisplayName)
        AlertDialog(
            onDismissRequest = { showNameDialog = false },
            title = { Text("Personal details") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedTextField(
                        value = draftDisplayName,
                        onValueChange = { if (it.length <= DISPLAY_NAME_MAX_LENGTH) draftDisplayName = it },
                        label = { Text("Display name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Text(
                        "${normalized.length}/$DISPLAY_NAME_MAX_LENGTH characters · Matches public.profiles constraint",
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    onUpdateDisplayName(normalized)
                    showNameDialog = false
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { showNameDialog = false }) { Text("Cancel") }
            }
        )
    }

    if (showResetDialog) {
        AlertDialog(
            onDismissRequest = { showResetDialog = false },
            title = { Text("Reset preview data?") },
            text = { Text("Restores sample projects, drafts, comments, billing records, and sessions.") },
            confirmButton = {
                TextButton(onClick = {
                    onResetPreviewData()
                    showResetDialog = false
                }) { Text("Reset", color = StateDanger) }
            },
            dismissButton = {
                TextButton(onClick = { showResetDialog = false }) { Text("Cancel") }
            }
        )
    }

    if (showOrgDialog) {
        AlertDialog(
            onDismissRequest = { showOrgDialog = false },
            title = { Text("Organization settings") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = companyName, onValueChange = { companyName = it }, label = { Text("Company name") })
                    OutlinedTextField(value = billingEmail, onValueChange = { billingEmail = it }, label = { Text("Billing email") })
                    OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone") })
                    Text("Stored locally in preview · public.profiles unchanged.", style = MaterialTheme.typography.bodySmall)
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    onUpdateOrganization(organization.copy(companyName = companyName.trim(), billingEmail = billingEmail.trim(), phone = phone.trim()))
                    showOrgDialog = false
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { showOrgDialog = false }) { Text("Cancel") }
            }
        )
    }

    if (showActivityDialog) {
        AlertDialog(
            onDismissRequest = { showActivityDialog = false },
            title = { Text("Account activity") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    activityLog.take(8).forEach { ev ->
                        Column {
                            Text("${ev.category} · ${ev.timestamp}", style = MaterialTheme.typography.labelMedium, color = BrandChampagne)
                            Text(ev.title, style = MaterialTheme.typography.bodyMedium, color = InkPrimary)
                            Text(ev.detail, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showActivityDialog = false }) { Text("Close") }
            }
        )
    }
}

@Composable
private fun AlertPrefRow(
    label: String,
    setting: AlertChannelSetting,
    onChange: (AlertChannelSetting) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("Push", style = MaterialTheme.typography.labelMedium)
            Switch(checked = setting.push, onCheckedChange = { onChange(setting.copy(push = it)) })
            Spacer(Modifier.width(6.dp))
            Text("Email", style = MaterialTheme.typography.labelMedium)
            Switch(checked = setting.email, onCheckedChange = { onChange(setting.copy(email = it)) })
        }
    }
}
