package com.vexnovalabs.client.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.*
import androidx.navigation.navArgument
import com.vexnovalabs.client.ui.screens.*
import com.vexnovalabs.client.ui.theme.*
import com.vexnovalabs.client.ui.viewmodel.MainViewModel

sealed class VexnovaRoute(val route: String) {
    data object Welcome : VexnovaRoute("welcome")
    data object Home : VexnovaRoute("home")
    data object Projects : VexnovaRoute("projects")
    data object ProjectDetail : VexnovaRoute("projects/{projectId}") {
        fun create(projectId: String) = "projects/$projectId"
    }
    data object Services : VexnovaRoute("services")
    data object ServiceDetail : VexnovaRoute("services/{divisionId}") {
        fun create(divisionId: String) = "services/$divisionId"
    }
    data object Requests : VexnovaRoute("requests")
    data object Support : VexnovaRoute("support")
    data object TicketDetail : VexnovaRoute("support/{ticketId}") {
        fun create(ticketId: String) = "support/$ticketId"
    }
    data object Billing : VexnovaRoute("billing")
    data object Team : VexnovaRoute("team")
    data object Notifications : VexnovaRoute("notifications")
    data object Account : VexnovaRoute("account")
}

private data class BottomTabItem(
    val route: VexnovaRoute,
    val label: String,
    val icon: ImageVector
)

private val bottomTabs = listOf(
    BottomTabItem(VexnovaRoute.Home, "Home", Icons.Outlined.Home),
    BottomTabItem(VexnovaRoute.Projects, "Projects", Icons.Outlined.Folder),
    BottomTabItem(VexnovaRoute.Services, "Services", Icons.Outlined.Layers),
    BottomTabItem(VexnovaRoute.Requests, "Requests", Icons.Outlined.Description),
    BottomTabItem(VexnovaRoute.Account, "Account", Icons.Outlined.Person)
)

@Composable
fun VexnovaAppShell(viewModel: MainViewModel) {
    val uiState by viewModel.state.collectAsStateWithLifecycle()
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    var meetingDialogTarget by remember { mutableStateOf<Triple<String?, String?, Pair<String, String>>?>(null) }

    val showBottomBar = uiState.isAuthenticated &&
        bottomTabs.any { it.route.route == currentRoute }

    Scaffold(
        containerColor = Obsidian,
        bottomBar = {
            if (showBottomBar) {
                NavigationBar(
                    containerColor = SurfaceDark,
                    contentColor = InkPrimary
                ) {
                    bottomTabs.forEach { tab ->
                        val selected = currentRoute == tab.route.route
                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                navController.navigate(tab.route.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = { Text(tab.label, maxLines = 1) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = BrandVioletSoft,
                                selectedTextColor = InkPrimary,
                                unselectedIconColor = InkMuted,
                                unselectedTextColor = InkMuted,
                                indicatorColor = BrandViolet.copy(alpha = 0.2f)
                            )
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = if (uiState.isAuthenticated) VexnovaRoute.Home.route else VexnovaRoute.Welcome.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(VexnovaRoute.Welcome.route) {
                LaunchedEffect(uiState.isAuthenticated) {
                    if (uiState.isAuthenticated) {
                        navController.navigate(VexnovaRoute.Home.route) {
                            popUpTo(VexnovaRoute.Welcome.route) { inclusive = true }
                        }
                    }
                }
                WelcomeAuthScreen(
                    isLoading = uiState.isAuthLoading,
                    errorMessage = uiState.authError,
                    onGoogleSignIn = { viewModel.signInWithGoogle() },
                    onEmailSignIn = { viewModel.signInWithGoogle() }
                )
            }
            composable(VexnovaRoute.Home.route) {
                HomeDashboardScreen(
                    state = uiState,
                    onOpenNotifications = { navController.navigate(VexnovaRoute.Notifications.route) },
                    onOpenProjects = { navController.navigate(VexnovaRoute.Projects.route) },
                    onOpenProjectDetail = { id -> navController.navigate(VexnovaRoute.ProjectDetail.create(id)) },
                    onOpenServices = { navController.navigate(VexnovaRoute.Services.route) },
                    onOpenRequests = { navController.navigate(VexnovaRoute.Requests.route) },
                    onOpenSupport = { navController.navigate(VexnovaRoute.Support.route) },
                    onOpenBilling = { navController.navigate(VexnovaRoute.Billing.route) },
                    onOpenBookMeeting = {
                        val lead = uiState.projects.firstOrNull()
                        meetingDialogTarget = Triple(
                            lead?.id,
                            lead?.code,
                            Pair(lead?.title ?: "VEXNOVA LABS Engagement", lead?.leadContact ?: "VEXNOVA Project Lead")
                        )
                    }
                )
            }
            composable(VexnovaRoute.Projects.route) {
                ProjectsScreen(
                    projects = uiState.projects,
                    onSelectProject = { id -> navController.navigate(VexnovaRoute.ProjectDetail.create(id)) }
                )
            }
            composable(
                route = VexnovaRoute.ProjectDetail.route,
                arguments = listOf(navArgument("projectId") { type = NavType.StringType })
            ) { entry ->
                val project = uiState.projects.find { it.id == entry.arguments?.getString("projectId") }
                if (project != null) {
                    ProjectDetailScreen(
                        project = project,
                        onBack = { navController.popBackStack() },
                        onOpenSupport = { navController.navigate(VexnovaRoute.Support.route) },
                        onOpenTeam = { navController.navigate(VexnovaRoute.Team.route) },
                        onBookMeeting = {
                            meetingDialogTarget = Triple(project.id, project.code, Pair(project.title, project.leadContact))
                        },
                        onApproveMilestone = { mid -> viewModel.approveMilestone(project.id, mid) },
                        onRequestChanges = { mid, note -> viewModel.requestMilestoneChanges(project.id, mid, note) },
                        onRateMilestone = { mid, stars, comment -> viewModel.rateMilestone(project.id, mid, stars, comment) },
                        onToggleSubtask = { taskId, subtaskId -> viewModel.toggleSubtask(project.id, taskId, subtaskId) },
                        onAddComment = { body -> viewModel.addProjectComment(project.id, body) },
                        onAcceptDeliverable = { dlvId -> viewModel.acceptDeliverable(project.id, dlvId) },
                        onRequestDeliverableRevision = { dlvId, note -> viewModel.requestDeliverableRevision(project.id, dlvId, note) },
                        onAddSampleFile = { name -> viewModel.attachSampleFileToProject(project.id, name) },
                        onRemoveFile = { docId -> viewModel.removeProjectFile(project.id, docId) }
                    )
                }
            }
            composable(VexnovaRoute.Services.route) {
                ServicesScreen(
                    divisions = uiState.divisions,
                    onSelectDivision = { id -> navController.navigate(VexnovaRoute.ServiceDetail.create(id.name)) }
                )
            }
            composable(
                route = VexnovaRoute.ServiceDetail.route,
                arguments = listOf(navArgument("divisionId") { type = NavType.StringType })
            ) { entry ->
                val div = uiState.divisions.find { it.id.name == entry.arguments?.getString("divisionId") }
                if (div != null) {
                    ServiceDetailScreen(
                        division = div,
                        onBack = { navController.popBackStack() },
                        onEnquire = { navController.navigate(VexnovaRoute.Requests.route) }
                    )
                }
            }
            composable(VexnovaRoute.Requests.route) {
                RequestsScreen(
                    requests = uiState.requests,
                    drafts = uiState.drafts,
                    divisions = uiState.divisions,
                    onSubmitRequest = viewModel::submitServiceRequest,
                    onSaveDraft = viewModel::saveDraft,
                    onDeleteDraft = viewModel::deleteDraft
                )
            }
            composable(VexnovaRoute.Support.route) {
                SupportScreen(
                    tickets = uiState.tickets,
                    onBack = { navController.popBackStack() },
                    onSelectTicket = { id -> navController.navigate(VexnovaRoute.TicketDetail.create(id)) },
                    onCreateTicket = viewModel::createSupportTicket
                )
            }
            composable(
                route = VexnovaRoute.TicketDetail.route,
                arguments = listOf(navArgument("ticketId") { type = NavType.StringType })
            ) { entry ->
                val ticket = uiState.tickets.find { it.id == entry.arguments?.getString("ticketId") }
                if (ticket != null) {
                    TicketConversationScreen(
                        ticket = ticket,
                        onBack = { navController.popBackStack() },
                        onSendReply = { msg -> viewModel.replyToTicket(ticket.id, msg) },
                        onRateTicket = { stars, comment -> viewModel.rateTicket(ticket.id, stars, comment) }
                    )
                }
            }
            composable(VexnovaRoute.Billing.route) {
                BillingScreen(
                    quotes = uiState.quotes,
                    invoices = uiState.invoices,
                    payments = uiState.payments,
                    subscriptions = uiState.subscriptions,
                    onBack = { navController.popBackStack() },
                    onAcceptQuote = viewModel::acceptQuote,
                    onDeclineQuote = viewModel::declineQuote,
                    onRequestQuoteRevision = viewModel::requestQuoteRevision,
                    onPayInvoice = viewModel::payInvoiceWithMpesa,
                    onToggleSubscription = viewModel::toggleSubscription
                )
            }
            composable(VexnovaRoute.Team.route) {
                TeamScreen(
                    team = uiState.team,
                    onBack = { navController.popBackStack() },
                    onInvite = viewModel::inviteTeamMember,
                    onRevoke = viewModel::revokeTeamMember
                )
            }
            composable(VexnovaRoute.Notifications.route) {
                NotificationsScreen(
                    notifications = uiState.notifications,
                    onBack = { navController.popBackStack() },
                    onToggleRead = viewModel::toggleNotificationRead,
                    onMarkAllRead = viewModel::markAllNotificationsRead
                )
            }
            composable(VexnovaRoute.Account.route) {
                AccountScreen(
                    profile = uiState.profile,
                    organization = uiState.organization,
                    preferences = uiState.preferences,
                    commPrefs = uiState.commPrefs,
                    activityLog = uiState.activityLog,
                    sessions = uiState.sessions,
                    onUpdateDisplayName = viewModel::updateDisplayName,
                    onUpdateOrganization = viewModel::updateOrganization,
                    onUpdatePreferences = viewModel::updateAlertPreferences,
                    onUpdateCommPrefs = viewModel::updateCommPrefs,
                    onRevokeSession = viewModel::revokeSession,
                    onRevokeOtherSessions = viewModel::revokeOtherSessions,
                    onResetPreviewData = viewModel::resetPreviewData,
                    onOpenBilling = { navController.navigate(VexnovaRoute.Billing.route) },
                    onOpenTeam = { navController.navigate(VexnovaRoute.Team.route) },
                    onOpenSupport = { navController.navigate(VexnovaRoute.Support.route) },
                    onSignOut = {
                        viewModel.signOut()
                        navController.navigate(VexnovaRoute.Welcome.route) {
                            popUpTo(0) { inclusive = true }
                        }
                    }
                )
            }
        }
    }

    meetingDialogTarget?.let { (projectId, projectCode, info) ->
        BookMeetingDialog(
            projectTitle = info.first,
            leadName = info.second,
            onDismiss = { meetingDialogTarget = null },
            onConfirm = { date, slot, topic ->
                viewModel.requestMeeting(projectId, projectCode, info.first, info.second, date, slot, topic)
                meetingDialogTarget = null
            }
        )
    }
}
