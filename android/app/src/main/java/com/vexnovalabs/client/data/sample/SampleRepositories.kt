package com.vexnovalabs.client.data.sample

import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.domain.repository.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

const val DISPLAY_NAME_MAX_LENGTH = 80

/** Mirrors Vexnova-home/src/lib/profile.ts normalizeDisplayName() */
fun normalizeDisplayName(value: String): String {
    return value
        .map { if (it.code < 32 || it.code == 127) ' ' else it }
        .joinToString("")
        .replace(Regex("\\s+"), " ")
        .trim()
        .take(DISPLAY_NAME_MAX_LENGTH)
}

/**
 * Official divisions & brand metadata from https://github.com/exroeno-code/Vexnova-home.
 * Customer projects, requests, and tickets below are clearly labeled illustrative sample records.
 */
object SampleDataSource {
    val profile = CustomerProfile(
        userId = "sample-user-001",
        displayName = "Daniel Mercer",
        email = "d.mercer@meridian-holdings.example"
    )

    val divisions = listOf(
        ServiceDivision(
            id = ServiceDivisionId.SOFTWARE_ENGINEERING,
            indexNumber = "01",
            title = "Software Engineering & Development",
            shortTitle = "Software Engineering",
            tagline = "Digital platforms, e-commerce experiences, customer portals, and APIs.",
            description = "We design and build digital platforms, e-commerce experiences, customer portals, and APIs that connect business systems.",
            capabilities = listOf(
                "Custom website design and development",
                "E-commerce platforms and online stores",
                "Full-stack web applications and customer portals",
                "REST & GraphQL API architecture and integrations"
            ),
            products = listOf(
                "VEX Commerce — E-commerce management platform",
                "VEX Studio — Modular business site starter kits",
                "VEX Sync — Unified inventory and order API hub"
            ),
            typicalDeliverables = listOf(
                "Technical architecture blueprint",
                "Production-hardened codebase & CI/CD pipelines"
            ),
            engagementModel = "Scoped delivery sprints or dedicated engineering support"
        ),
        ServiceDivision(
            id = ServiceDivisionId.AI_AGENTIC_AUTOMATION,
            indexNumber = "02",
            title = "Intelligent Automation & AI",
            shortTitle = "AI & Automation",
            tagline = "AI-assisted workflows, private knowledge systems, and operational automations.",
            description = "We engineer AI-assisted workflows, private knowledge systems, and operational automations that connect teams, tools, and information.",
            capabilities = listOf(
                "AI workflow automation and multi-step orchestration",
                "Private RAG knowledge bases and internal copilots",
                "WhatsApp, email, and support desk automation",
                "Team AI literacy and applied prompt engineering training"
            ),
            products = listOf(
                "VEX Intelligence — Local-first company RAG assistant",
                "VEX Flow — Ready-to-run business automation templates",
                "VEX Desk — Automated client intake and triage engine"
            ),
            typicalDeliverables = listOf(
                "AI Workflow Audit & Sprint plan",
                "Human-controlled automation pipelines"
            ),
            engagementModel = "Current focus: AI Workflow Audit & Sprint",
            isCurrentFocus = true
        ),
        ServiceDivision(
            id = ServiceDivisionId.CYBERSECURITY_INFRASTRUCTURE,
            indexNumber = "03",
            title = "Cybersecurity & Digital Protection",
            shortTitle = "Cybersecurity",
            tagline = "Application assessments, identity controls, hardening, and resilience.",
            description = "We assess applications and infrastructure, strengthen identity and endpoint controls, and help organizations prepare for disruption.",
            capabilities = listOf(
                "Web application and infrastructure security assessments",
                "Network hardening, firewalling, and endpoint protection",
                "Automated backup, disaster recovery, and uptime monitoring",
                "Identity, access control, and security hygiene audits"
            ),
            products = listOf(
                "VEX Shield — Continuous website and SSL health monitor",
                "VEX Vault — Encrypted backup and recovery checklists"
            ),
            typicalDeliverables = listOf(
                "Security posture & vulnerability assessment",
                "Hardening & access control checklist"
            ),
            engagementModel = "Targeted audit or ongoing protection stewardship"
        ),
        ServiceDivision(
            id = ServiceDivisionId.RESEARCH_EMERGING_TECH,
            indexNumber = "04",
            title = "Research & Innovation",
            shortTitle = "Research & R&D",
            tagline = "Compact language models, prototypes, and edge benchmarks.",
            description = "We experiment with compact language models, technical prototypes, and benchmarks for edge and low-bandwidth environments.",
            capabilities = listOf(
                "Small language model (SLM) experimentation and quantization",
                "Rapid technical prototyping and feasibility sprints",
                "Applied benchmarks for edge and low-bandwidth deployments"
            ),
            products = listOf(
                "VXLM Tiny — Ultra-compact byte-level experimental LM",
                "VEX Lab Notes — Open engineering benchmarks and guides"
            ),
            typicalDeliverables = listOf(
                "Working feasibility prototype",
                "Quantitative benchmark dossier"
            ),
            engagementModel = "Exploratory feasibility sprints"
        ),
        ServiceDivision(
            id = ServiceDivisionId.TECHNOLOGY_CONSULTING,
            indexNumber = "05",
            title = "Digital Transformation & Advisory",
            shortTitle = "Advisory & IT",
            tagline = "Technology roadmaps, cloud optimization, and dependable IT support.",
            description = "We help organizations plan technology changes, improve cloud operations, and bring critical systems together.",
            capabilities = listOf(
                "Technology roadmaps and systems consolidation audits",
                "Cloud migration, hosting optimization, and speed tuning",
                "Ongoing IT support, maintenance, and staff onboarding"
            ),
            products = listOf(
                "VEX Care — Monthly IT support and performance retainers",
                "VEX Pulse — Executive operations and KPI dashboard kit"
            ),
            typicalDeliverables = listOf(
                "Current-state diagnostic & risk register",
                "Phased modernization roadmap"
            ),
            engagementModel = "Advisory diagnostic or monthly IT support retainer"
        )
    )

    val projects = listOf(
        Project(
            id = "proj-meridian-core",
            code = "VX-204",
            title = "Regional Supply Chain Portal",
            divisionId = ServiceDivisionId.SOFTWARE_ENGINEERING,
            divisionName = "Software Engineering & Development",
            summary = "Unified order routing, warehouse dispatch APIs (VEX Sync), and customer portal.",
            status = ProjectStatus.Active,
            progressPercent = 68,
            leadContact = "Enosh Yeswa",
            targetWindow = "Q2 2027",
            updatedLabel = "Updated 2h ago",
            milestones = listOf(
                ProjectMilestone("m1", "Domain architecture & API contracts", "Oct 18, 2026", MilestoneState.Completed, "Finalized REST/GraphQL specifications."),
                ProjectMilestone("m2", "Core fulfillment service & ledger sync", "Nov 29, 2026", MilestoneState.Completed, "Deployed inventory sync across staging."),
                ProjectMilestone("m3", "Partner portal & pilot rollout", "Jan 22, 2027", MilestoneState.Active, "Onboarding pilot operations teams.")
            ),
            updates = listOf(
                ProjectUpdate("u1", "VEXNOVA Delivery Team", "Dec 25", "Pilot warehouse batch reconciliation completed ahead of schedule.")
            )
        ),
        Project(
            id = "proj-claims-automation",
            code = "VX-219",
            title = "AI Workflow Audit & Intake Triage",
            divisionId = ServiceDivisionId.AI_AGENTIC_AUTOMATION,
            divisionName = "Intelligent Automation & AI",
            summary = "Human-controlled VEX Desk intake automation routing WhatsApp and email enquiries.",
            status = ProjectStatus.InReview,
            progressPercent = 84,
            leadContact = "VEXNOVA AI Team",
            targetWindow = "Jan 2027",
            updatedLabel = "Updated yesterday",
            milestones = listOf(
                ProjectMilestone("m21", "Workflow audit & bottleneck mapping", "Nov 04, 2026", MilestoneState.Completed, "Documented repetitive triage steps."),
                ProjectMilestone("m22", "Private knowledge retrieval setup", "Dec 09, 2026", MilestoneState.Completed, "Validated internal policy lookup with human approval."),
                ProjectMilestone("m23", "Operations UAT & sign-off", "Jan 08, 2027", MilestoneState.Active, "Awaiting stakeholder review.")
            ),
            updates = listOf(
                ProjectUpdate("u21", "VEXNOVA AI Team", "Dec 24", "Published UAT summary report prior to production go-live.")
            )
        )
    )

    val requests = listOf(
        ServiceRequest(
            id = "req-001",
            referenceCode = "SR-1048",
            divisionId = ServiceDivisionId.RESEARCH_EMERGING_TECH,
            divisionName = "Research & Innovation",
            projectTitle = "Low-Bandwidth Edge Inference Benchmark",
            description = "Feasibility sprint informed by VXLM Tiny R&D for offline field workflows.",
            requirements = listOf("Low-bandwidth profile", "Memory vs accuracy report"),
            timeline = "6-8 weeks",
            status = RequestStatus.UnderReview,
            createdAt = "Dec 18, 2026",
            updatedAt = "Dec 23, 2026"
        )
    )

    val tickets = listOf(
        SupportTicket(
            id = "tkt-001",
            referenceCode = "SUP-482",
            subject = "Confirm column-level grants on profiles table",
            projectId = "proj-meridian-core",
            projectTitle = "Regional Supply Chain Portal",
            priority = TicketPriority.High,
            status = TicketStatus.InProgress,
            updatedAt = "Today, 09:42",
            messages = listOf(
                SupportMessage("msg-1", true, "Daniel Mercer", "Can we confirm the Android client only selects user_id and display_name and updates strictly display_name?", "Yesterday, 16:15"),
                SupportMessage("msg-2", false, "VEXNOVA LABS Team", "Confirmed — migration 0001 limits updates to display_name (max 80 chars) and keeps created_at database-controlled.", "Today, 09:42")
            )
        )
    )

    val notifications = listOf(
        AppNotification("notif-1", NotificationCategory.Project, "Pilot reconciliation milestone updated", "Regional Supply Chain Portal (VX-204) completed batch checks.", "2h ago", false),
        AppNotification("notif-2", NotificationCategory.Support, "New reply on SUP-482", "VEXNOVA LABS confirmed column-level grants on public.profiles.", "3h ago", false)
    )
}

class SampleAuthRepository : AuthRepository {
    private val _session = MutableStateFlow<AuthSession?>(null)
    override val sessionFlow: Flow<AuthSession?> = _session.asStateFlow()

    override suspend fun signInWithGoogle(): Result<AuthSession> {
        delay(600)
        val session = AuthSession(SampleDataSource.profile.userId, SampleDataSource.profile.email, "google_sample")
        _session.value = session
        return Result.success(session)
    }

    override suspend fun sendPasswordlessEmailLink(email: String): Result<Unit> {
        delay(600)
        return if (email.contains("@")) Result.success(Unit)
        else Result.failure(IllegalArgumentException("Enter a valid email address."))
    }

    override suspend fun signOut() {
        _session.value = null
    }
}

class SampleProjectRepository : ProjectRepository {
    private val projects = MutableStateFlow(SampleDataSource.projects)
    override fun observeProjects(userId: String): Flow<List<Project>> = projects.asStateFlow()
    override suspend fun getProjectById(projectId: String): Result<Project> {
        val found = projects.value.find { it.id == projectId }
        return found?.let { Result.success(it) } ?: Result.failure(NoSuchElementException("Project not found"))
    }
}

class SampleServiceRequestRepository : ServiceRequestRepository {
    private val requests = MutableStateFlow(SampleDataSource.requests)
    override fun observeRequests(userId: String): Flow<List<ServiceRequest>> = requests.asStateFlow()

    override suspend fun createRequest(userId: String, input: NewServiceRequestInput): Result<ServiceRequest> {
        delay(500)
        val division = SampleDataSource.divisions.find { it.id == input.divisionId }
        val created = ServiceRequest(
            id = "req-${System.currentTimeMillis()}",
            referenceCode = "SR-${1049 + requests.value.size}",
            divisionId = input.divisionId,
            divisionName = division?.title ?: "VEXNOVA LABS",
            projectTitle = input.projectTitle,
            description = input.description,
            requirements = input.requirements,
            timeline = input.timeline,
            status = RequestStatus.Submitted,
            createdAt = "Today",
            updatedAt = "Just now"
        )
        requests.update { listOf(created) + it }
        return Result.success(created)
    }
}

class SampleSupportRepository : SupportRepository {
    private val tickets = MutableStateFlow(SampleDataSource.tickets)
    override fun observeTickets(userId: String): Flow<List<SupportTicket>> = tickets.asStateFlow()

    override suspend fun createTicket(userId: String, input: NewSupportTicketInput): Result<SupportTicket> {
        delay(450)
        val project = SampleDataSource.projects.find { it.id == input.projectId }
        val created = SupportTicket(
            id = "tkt-${System.currentTimeMillis()}",
            referenceCode = "SUP-${483 + tickets.value.size}",
            subject = input.subject,
            projectId = project?.id,
            projectTitle = project?.title,
            priority = input.priority,
            status = TicketStatus.Open,
            updatedAt = "Just now",
            messages = listOf(
                SupportMessage("msg-${System.currentTimeMillis()}", true, SampleDataSource.profile.displayName, input.message, "Just now")
            )
        )
        tickets.update { listOf(created) + it }
        return Result.success(created)
    }

    override suspend fun replyToTicket(ticketId: String, message: String, senderName: String): Result<SupportTicket> {
        delay(300)
        var updatedTicket: SupportTicket? = null
        tickets.update { list ->
            list.map { ticket ->
                if (ticket.id == ticketId) {
                    ticket.copy(
                        updatedAt = "Just now",
                        messages = ticket.messages + SupportMessage("msg-${System.currentTimeMillis()}", true, senderName, message, "Just now")
                    ).also { updatedTicket = it }
                } else ticket
            }
        }
        return updatedTicket?.let { Result.success(it) } ?: Result.failure(NoSuchElementException("Ticket not found"))
    }
}
