package com.vexnovalabs.client.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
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
                    Text("${div.indexNumber}.", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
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
            Text("Division ${division.indexNumber}", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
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
    divisions: List<ServiceDivision>,
    onSubmitRequest: (NewServiceRequestInput) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var submitted by remember { mutableStateOf(false) }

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
                onValueChange = { title = it; submitted = false },
                label = { Text("Project title") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = description,
                onValueChange = { description = it; submitted = false },
                label = { Text("Description & requirements") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 3
            )
            Spacer(Modifier.height(10.dp))
            Button(
                onClick = {
                    if (title.isNotBlank() && description.isNotBlank()) {
                        onSubmitRequest(
                            NewServiceRequestInput(
                                divisionId = divisions.first().id,
                                projectTitle = title.trim(),
                                description = description.trim(),
                                requirements = emptyList(),
                                timeline = "Q1 2027"
                            )
                        )
                        title = ""
                        description = ""
                        submitted = true
                    }
                },
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(14.dp)
            ) { Text("Submit service request") }
            if (submitted) {
                Spacer(Modifier.height(8.dp))
                Text("Request added to sample history.", color = StateSuccess, style = MaterialTheme.typography.bodySmall)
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
                    Text("${req.referenceCode} · ${req.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
                    Text(req.projectTitle, style = MaterialTheme.typography.titleMedium)
                    Text(req.divisionName, style = MaterialTheme.typography.bodySmall)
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
    onSelectTicket: (String) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            TextButton(onClick = onBack) { Text("Back") }
            Text("Support", style = MaterialTheme.typography.headlineMedium)
        }
        items(tickets, key = { it.id }) { ticket ->
            Surface(
                modifier = Modifier.fillMaxWidth().clickable { onSelectTicket(ticket.id) },
                shape = RoundedCornerShape(16.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${ticket.referenceCode} · ${ticket.priority.label} · ${ticket.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandCobaltSoft)
                    Text(ticket.subject, style = MaterialTheme.typography.titleMedium)
                }
            }
        }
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
        Text(ticket.subject, style = MaterialTheme.typography.titleLarge)
        Spacer(Modifier.height(6.dp))
        WhatsAppRefButton(ticket.referenceCode, ticket.subject, "WhatsApp with ${ticket.referenceCode}", Modifier.fillMaxWidth())
        Spacer(Modifier.height(12.dp))
        LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(ticket.messages, key = { it.id }) { msg ->
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (msg.isFromCustomer) BrandViolet else SurfaceElevated
                ) {
                    Column(Modifier.padding(12.dp)) {
                        Text("${msg.senderName} · ${msg.sentAt}", style = MaterialTheme.typography.labelMedium, color = InkPrimary.copy(alpha = 0.75f))
                        Spacer(Modifier.height(4.dp))
                        Text(msg.body, style = MaterialTheme.typography.bodyMedium, color = InkPrimary)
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
    onMarkAllRead: () -> Unit
) {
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
        }
        items(notifications, key = { it.id }) { item ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${item.category} · ${item.timestamp}", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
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
    preferences: LocalClientPreferences,
    onUpdatePreferences: ((LocalClientPreferences) -> LocalClientPreferences) -> Unit,
    onOpenBilling: () -> Unit,
    onOpenTeam: () -> Unit,
    onOpenSupport: () -> Unit,
    onSignOut: () -> Unit
) {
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
                    Text(profile.displayName.ifBlank { "No display name set" }, style = MaterialTheme.typography.titleLarge)
                    Text(profile.email, style = MaterialTheme.typography.bodySmall)
                    Text("public.profiles · display_name (max 80 chars)", style = MaterialTheme.typography.labelMedium)
                }
            }
        }
        item {
            OutlinedButton(onClick = onOpenBilling, modifier = Modifier.fillMaxWidth().height(48.dp)) {
                Text("Quotes & Invoices (M-Pesa)")
            }
            Spacer(Modifier.height(8.dp))
            OutlinedButton(onClick = onOpenTeam, modifier = Modifier.fillMaxWidth().height(48.dp)) {
                Text("Company team")
            }
            Spacer(Modifier.height(8.dp))
            OutlinedButton(onClick = onOpenSupport, modifier = Modifier.fillMaxWidth().height(48.dp)) {
                Text("Support center")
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
            Button(
                onClick = onSignOut,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = SurfaceHigh, contentColor = StateDanger)
            ) { Text("Sign out") }
        }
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
