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
            "Access VEXNOVA LABS divisions, track active delivery milestones, submit requests, and collaborate directly with your team.",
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
    onOpenSupport: () -> Unit
) {
    val firstName = state.profile.displayName
        .ifBlank { state.profile.email.substringBefore("@") }
        .substringBefore(" ")
    val activeProjects = state.projects.filter { it.status != ProjectStatus.Completed }
    val pendingRequests = state.requests.filter { it.status != RequestStatus.Scheduled }
    val openTickets = state.tickets.filter { it.status != TicketStatus.Resolved }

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
            Text("Track milestones and delivery progress.", style = MaterialTheme.typography.bodySmall)
        }
        items(projects, key = { it.id }) { project ->
            Surface(
                modifier = Modifier.fillMaxWidth().clickable { onSelectProject(project.id) },
                shape = RoundedCornerShape(18.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${project.code} · ${project.status.label}", style = MaterialTheme.typography.labelMedium, color = BrandCobaltSoft)
                    Text(project.title, style = MaterialTheme.typography.titleMedium)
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
    onOpenSupport: () -> Unit
) {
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
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${milestone.title} · ${milestone.targetDate}", style = MaterialTheme.typography.titleMedium)
                    Text(milestone.summary, style = MaterialTheme.typography.bodySmall)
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
}
