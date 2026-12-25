package com.vexnovalabs.client.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vexnovalabs.client.R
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
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Image(
                painter = painterResource(id = R.drawable.ic_vexnova_logo),
                contentDescription = "VEXNOVA LABS logo",
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(8.dp))
            )
            Text("VEXNOVA LABS", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
        }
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

private enum class ProjectDetailSection(val label: String) {
    Overview("Overview"),
    Tasks("Tasks"),
    Discuss("Discuss"),
    Deliverables("Deliverables"),
    Files("Files")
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
    onToggleSubtask: (String, String) -> Unit,
    onAddComment: (String) -> Unit,
    onAcceptDeliverable: (String) -> Unit,
    onRequestDeliverableRevision: (String, String) -> Unit,
    onAddSampleFile: (String) -> Unit,
    onRemoveFile: (String) -> Unit
) {
    var activeSection by remember { mutableStateOf(ProjectDetailSection.Overview) }
    var changesMilestone by remember { mutableStateOf<ProjectMilestone?>(null) }
    var changeNote by remember { mutableStateOf("") }
    var revisionDeliverable by remember { mutableStateOf<ProjectDeliverable?>(null) }
    var deliverableRevisionNote by remember { mutableStateOf("") }
    var commentDraft by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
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
            Spacer(Modifier.height(6.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(ProjectDetailSection.entries) { sec ->
                    FilterChip(
                        selected = activeSection == sec,
                        onClick = { activeSection = sec },
                        label = { Text(sec.label, maxLines = 1) }
                    )
                }
            }
        }

        when (activeSection) {
            ProjectDetailSection.Overview -> {
                item { Text("Milestones", style = MaterialTheme.typography.titleMedium) }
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
                if (project.updates.isNotEmpty()) {
                    item { Text("Activity history", style = MaterialTheme.typography.titleMedium) }
                    items(project.updates, key = { it.id }) { upd ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = SurfaceDark,
                            border = BorderStroke(1.dp, OutlineSubtle)
                        ) {
                            Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text("${upd.author} · ${upd.dateLabel}", style = MaterialTheme.typography.labelMedium, color = BrandCobaltSoft)
                                Text(upd.note, style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
            }
            ProjectDetailSection.Tasks -> {
                if (project.tasks.isEmpty()) {
                    item { Text("No tasks assigned yet.", style = MaterialTheme.typography.bodySmall) }
                } else {
                    items(project.tasks, key = { it.id }) { task ->
                        val done = task.subtasks.count { it.completed }
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = SurfaceElevated,
                            border = BorderStroke(1.dp, OutlineSubtle)
                        ) {
                            Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(task.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                                    Text("$done/${task.subtasks.size}", style = MaterialTheme.typography.labelMedium, color = BrandVioletSoft)
                                }
                                Text("${task.assignee} · Due ${task.dueDate}", style = MaterialTheme.typography.bodySmall)
                                task.subtasks.forEach { st ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth().clickable { onToggleSubtask(task.id, st.id) },
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Checkbox(
                                            checked = st.completed,
                                            onCheckedChange = { onToggleSubtask(task.id, st.id) }
                                        )
                                        Text(st.title, style = MaterialTheme.typography.bodyMedium, color = if (st.completed) InkMuted else InkPrimary)
                                    }
                                }
                            }
                        }
                    }
                }
            }
            ProjectDetailSection.Discuss -> {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = commentDraft,
                            onValueChange = { commentDraft = it },
                            placeholder = { Text("Add a project comment...") },
                            modifier = Modifier.weight(1f)
                        )
                        Button(onClick = {
                            if (commentDraft.isNotBlank()) {
                                onAddComment(commentDraft.trim())
                                commentDraft = ""
                            }
                        }) { Text("Post") }
                    }
                }
                items(project.comments, key = { it.id }) { comment ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (comment.isFromCustomer) BrandViolet else SurfaceElevated,
                        border = BorderStroke(1.dp, OutlineSubtle)
                    ) {
                        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            val bubbleText = if (comment.isFromCustomer) Obsidian else InkPrimary
                            Text("${comment.author} · ${comment.createdAt}", style = MaterialTheme.typography.labelMedium, color = bubbleText.copy(alpha = 0.78f))
                            Text(comment.body, style = MaterialTheme.typography.bodyMedium, color = bubbleText)
                        }
                    }
                }
            }
            ProjectDetailSection.Deliverables -> {
                if (project.deliverables.isEmpty()) {
                    item { Text("No deliverables published yet.", style = MaterialTheme.typography.bodySmall) }
                } else {
                    items(project.deliverables, key = { it.id }) { dlv ->
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = SurfaceElevated,
                            border = BorderStroke(1.dp, OutlineSubtle)
                        ) {
                            Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("${dlv.version} · ${dlv.status.label} · ${dlv.deliveredAt}", style = MaterialTheme.typography.labelMedium, color = if (dlv.status == DeliverableStatus.Accepted) StateSuccess else BrandVioletSoft)
                                Text(dlv.title, style = MaterialTheme.typography.titleMedium)
                                Text(dlv.summary, style = MaterialTheme.typography.bodySmall)
                                Text("${dlv.fileName} · ${dlv.sizeLabel}", style = MaterialTheme.typography.labelMedium)
                                if (!dlv.revisionNote.isNullOrBlank()) {
                                    Text("Revision requested: ${dlv.revisionNote}", style = MaterialTheme.typography.bodySmall, color = StateWarning)
                                }
                                if (dlv.status != DeliverableStatus.Accepted) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Button(onClick = { onAcceptDeliverable(dlv.id) }, modifier = Modifier.weight(1f)) {
                                            Text("Accept", maxLines = 1)
                                        }
                                        OutlinedButton(
                                            onClick = {
                                                deliverableRevisionNote = ""
                                                revisionDeliverable = dlv
                                            },
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Text("Request revision", maxLines = 1)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            ProjectDetailSection.Files -> {
                item {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Document library", style = MaterialTheme.typography.titleMedium)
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

    revisionDeliverable?.let { dlv ->
        AlertDialog(
            onDismissRequest = { revisionDeliverable = null },
            title = { Text("Request deliverable revision") },
            text = {
                OutlinedTextField(
                    value = deliverableRevisionNote,
                    onValueChange = { if (it.length <= 500) deliverableRevisionNote = it },
                    label = { Text("What needs adjusting for ${dlv.title}?") },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(
                    enabled = deliverableRevisionNote.isNotBlank(),
                    onClick = {
                        onRequestDeliverableRevision(dlv.id, deliverableRevisionNote.trim())
                        deliverableRevisionNote = ""
                        revisionDeliverable = null
                    }
                ) { Text("Send request") }
            },
            dismissButton = {
                TextButton(onClick = { revisionDeliverable = null }) { Text("Cancel") }
            }
        )
    }
}
