package com.vexnovalabs.client.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.ui.theme.*
import com.vexnovalabs.client.ui.viewmodel.ClientUiSnapshot

@Composable
fun WelcomeAuthScreen(
    isLoading: Boolean,
    errorMessage: String?,
    onGoogleSignIn: () -> Unit,
    onEmailSignIn: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Bottom
    ) {
        Text("VEXNOVA LABS", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
        Spacer(Modifier.height(12.dp))
        Text(
            "Your business.\nYour projects.\nOne place.",
            style = MaterialTheme.typography.headlineLarge
        )
        Spacer(Modifier.height(12.dp))
        Text(
            "Access VEXNOVA LABS divisions, track active delivery milestones, approve work, pay invoices, and collaborate directly with your team.",
            style = MaterialTheme.typography.bodyLarge
        )
        Spacer(Modifier.height(28.dp))

        if (errorMessage != null) {
            Text(errorMessage, color = StateDanger, style = MaterialTheme.typography.bodySmall)
            Spacer(Modifier.height(12.dp))
        }

        Button(
            onClick = onGoogleSignIn,
            enabled = !isLoading,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = InkPrimary, contentColor = Obsidian)
        ) {
            Text(if (isLoading) "Signing in..." else "Continue with Google", fontWeight = FontWeight.Medium)
        }

        Spacer(Modifier.height(12.dp))

        OutlinedButton(
            onClick = onEmailSignIn,
            enabled = !isLoading,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp),
            border = BorderStroke(1.dp, OutlineStrong)
        ) {
            Text("Sign in with email link", color = InkPrimary)
        }

        Spacer(Modifier.height(16.dp))
        Text(
            "Milestone 1 sample preview · Auth simulated",
            style = MaterialTheme.typography.labelMedium
        )
    }
}

@Composable
fun HomeDashboardScreen(
    state: ClientUiSnapshot,
    onOpenNotifications: () -> Unit,
    onOpenProjects: () -> Unit,
    onOpenProjectDetail: (String) -> Unit,
    onOpenServices: () -> Unit,
    onOpenRequests: () -> Unit,
    onOpenSupport: () -> Unit,
    onOpenBilling: () -> Unit,
    onOpenBookMeeting: () -> Unit
) {
    val firstName = state.profile.displayName
        .ifBlank { state.profile.email.substringBefore("@") }
        .substringBefore(" ")
    val activeProjects = state.projects.filter { it.status != ProjectStatus.Completed }
    val pendingRequests = state.requests.filter { it.status != RequestStatus.Scheduled }
    val openTickets = state.tickets.filter { it.status != TicketStatus.Resolved }
    val pendingQuotes = state.quotes.count { it.status == QuoteStatus.Pending }
    val unpaidInvoices = state.invoices.count { it.status != InvoiceStatus.Paid }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("Welcome back", style = MaterialTheme.typography.bodySmall)
                    Text(firstName, style = MaterialTheme.typography.headlineMedium)
                }
                IconButton(onClick = onOpenNotifications) {
                    Icon(
                        imageVector = Icons.Outlined.Notifications,
                        contentDescription = "Notifications",
                        tint = InkPrimary
                    )
                }
            }
        }

        item {
            Text(
                "Sample preview data · Not live customer records",
                style = MaterialTheme.typography.labelMedium,
                color = BrandVioletSoft
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                MetricTile(Modifier.weight(1f), "${activeProjects.size}", "Active projects", onOpenProjects)
                MetricTile(Modifier.weight(1f), "${pendingRequests.size}", "Pending requests", onOpenRequests)
                MetricTile(Modifier.weight(1f), "${openTickets.size}", "Open tickets", onOpenSupport)
            }
        }

        if (pendingQuotes > 0 || unpaidInvoices > 0) {
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth().clickable(onClick = onOpenBilling),
                    shape = RoundedCornerShape(16.dp),
                    color = SurfaceElevated,
                    border = BorderStroke(1.dp, OutlineSubtle)
                ) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Action needed · Billing", style = MaterialTheme.typography.labelMedium, color = StateWarning)
                        Text(
                            "$pendingQuotes quote(s) to review · $unpaidInvoices unpaid invoice(s)",
                            style = MaterialTheme.typography.bodyMedium,
                            color = InkPrimary
                        )
                    }
                }
            }
        }

        activeProjects.firstOrNull()?.let { lead ->
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth().clickable { onOpenProjectDetail(lead.id) },
                    shape = RoundedCornerShape(18.dp),
                    color = SurfaceElevated,
                    border = BorderStroke(1.dp, OutlineSubtle)
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("${lead.code} · ${lead.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandCobaltSoft)
                        Text(lead.title, style = MaterialTheme.typography.titleLarge)
                        Text("${lead.divisionName} · ${lead.targetWindow}", style = MaterialTheme.typography.bodySmall)
                        Spacer(Modifier.height(4.dp))
                        LinearProgressIndicator(
                            progress = { lead.progressPercent / 100f },
                            modifier = Modifier.fillMaxWidth().height(6.dp),
                            color = BrandViolet,
                            trackColor = SurfaceHigh
                        )
                        Text("${lead.progressPercent}% complete", style = MaterialTheme.typography.labelMedium)
                    }
                }
            }
        }

        item {
            Text("Quick actions", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(onClick = onOpenBilling, modifier = Modifier.weight(1f)) {
                    Text("Pay invoice", maxLines = 1)
                }
                OutlinedButton(onClick = onOpenBookMeeting, modifier = Modifier.weight(1f)) {
                    Text("Book call", maxLines = 1)
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(onClick = onOpenRequests, modifier = Modifier.weight(1f)) {
                    Text("New request", maxLines = 1)
                }
                OutlinedButton(onClick = onOpenServices, modifier = Modifier.weight(1f)) {
                    Text("Services", maxLines = 1)
                }
            }
        }
    }
}

@Composable
private fun MetricTile(
    modifier: Modifier,
    value: String,
    label: String,
    onClick: () -> Unit
) {
    Surface(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        color = SurfaceElevated,
        border = BorderStroke(1.dp, OutlineSubtle)
    ) {
        Column(Modifier.padding(14.dp)) {
            Text(value, style = MaterialTheme.typography.titleLarge, color = InkPrimary)
            Spacer(Modifier.height(4.dp))
            Text(label, style = MaterialTheme.typography.labelMedium)
        }
    }
}

@Composable
fun ProjectsScreen(
    projects: List<Project>,
    onSelectProject: (String) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Projects", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(4.dp))
            Text("Track milestones and approve deliverables.", style = MaterialTheme.typography.bodySmall)
        }
        items(projects, key = { it.id }) { project ->
            val pendingApprovals = project.milestones.count { it.state == MilestoneState.AwaitingApproval }
            Surface(
                modifier = Modifier.fillMaxWidth().clickable { onSelectProject(project.id) },
                shape = RoundedCornerShape(18.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${project.code} · ${project.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandCobaltSoft)
                    Text(project.title, style = MaterialTheme.typography.titleMedium)
                    if (pendingApprovals > 0) {
                        Text("$pendingApprovals milestone awaiting your approval", style = MaterialTheme.typography.labelMedium, color = StateWarning)
                    }
                    Text(project.summary, style = MaterialTheme.typography.bodyMedium)
                    LinearProgressIndicator(
                        progress = { project.progressPercent / 100f },
                        modifier = Modifier.fillMaxWidth().height(6.dp),
                        color = if (project.status == ProjectStatus.Completed) StateSuccess else BrandViolet,
                        trackColor = SurfaceHigh
                    )
                }
            }
        }
    }
}

@Composable
fun ProjectDetailScreen(
    project: Project,
    onBack: () -> Unit,
    onOpenSupport: () -> Unit,
    onOpenTeam: () -> Unit,
    onBookMeeting: () -> Unit,
    onApproveMilestone: (String) -> Unit,
    onRequestChanges: (String, String) -> Unit,
    onRateMilestone: (String, Int, String) -> Unit,
    onAddSampleFile: (String) -> Unit,
    onRemoveFile: (String) -> Unit
) {
    var changesMilestone by remember { mutableStateOf<ProjectMilestone?>(null) }
    var changeNote by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            TextButton(onClick = onBack) { Text("Back to Projects") }
            Text("${project.code} · ${project.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandCobaltSoft)
            Text(project.title, style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(6.dp))
            Text(project.summary, style = MaterialTheme.typography.bodyLarge)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onBookMeeting, modifier = Modifier.weight(1f)) { Text("Book lead", maxLines = 1) }
                WhatsAppRefButton(project.code, project.title, "WhatsApp", Modifier.weight(1f))
            }
            Spacer(Modifier.height(6.dp))
            TextButton(onClick = onOpenTeam) { Text("Manage company team access") }
        }
        item {
            Text("Milestones", style = MaterialTheme.typography.titleMedium)
        }
        items(project.milestones, key = { it.id }) { milestone ->
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${milestone.state.label} · ${milestone.targetDate}", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
                    Text(milestone.title, style = MaterialTheme.typography.titleMedium)
                    Text(milestone.summary, style = MaterialTheme.typography.bodySmall)
                    if (milestone.changeRequestNote != null) {
                        Text("Changes requested: ${milestone.changeRequestNote}", style = MaterialTheme.typography.bodySmall, color = StateWarning)
                    }
                    if (milestone.state == MilestoneState.AwaitingApproval) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(onClick = { onApproveMilestone(milestone.id) }, modifier = Modifier.weight(1f)) {
                                Text("Approve")
                            }
                            OutlinedButton(onClick = { changesMilestone = milestone }, modifier = Modifier.weight(1f)) {
                                Text("Request changes")
                            }
                        }
                    }
                    if (milestone.state == MilestoneState.Completed) {
                        ServiceRatingCard(
                            prompt = "Rate this milestone delivery",
                            existingRating = milestone.rating,
                            onSubmit = { stars, comment -> onRateMilestone(milestone.id, stars, comment) }
                        )
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Project files", style = MaterialTheme.typography.titleMedium)
                TextButton(onClick = { onAddSampleFile("${project.code}_Brief_${project.documents.size + 1}.pdf") }) {
                    Text("Upload")
                }
            }
        }
        items(project.documents, key = { it.id }) { doc ->
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Row(
                    Modifier.fillMaxWidth().padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(doc.fileName, style = MaterialTheme.typography.bodyMedium, color = InkPrimary)
                        Text("${doc.sizeLabel} · ${doc.uploadedAt}", style = MaterialTheme.typography.bodySmall)
                    }
                    TextButton(onClick = { onRemoveFile(doc.id) }) { Text("Remove", color = StateDanger) }
                }
            }
        }
        item {
            Button(
                onClick = onOpenSupport,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text("Contact project support")
            }
        }
    }

    changesMilestone?.let { ms ->
        AlertDialog(
            onDismissRequest = { changesMilestone = null },
            title = { Text("Request changes") },
            text = {
                OutlinedTextField(
                    value = changeNote,
                    onValueChange = { changeNote = it },
                    label = { Text("Describe requested adjustments") },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    if (changeNote.isNotBlank()) {
                        onRequestChanges(ms.id, changeNote.trim())
                        changeNote = ""
                        changesMilestone = null
                    }
                }) { Text("Send request") }
            },
            dismissButton = {
                TextButton(onClick = { changesMilestone = null }) { Text("Cancel") }
            }
        )
    }
}
