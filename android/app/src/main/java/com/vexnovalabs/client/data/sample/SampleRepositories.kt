package com.vexnovalabs.client.data.sample

import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.domain.repository.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.text.NumberFormat
import java.util.Locale

const val DISPLAY_NAME_MAX_LENGTH = 80
const val VEXNOVA_WHATSAPP_NUMBER = "254798303978"
const val VEXNOVA_BOOKING_URL = "https://vexnovalabs.vercel.app/work-with-us"

/** Mirrors Vexnova-home/src/lib/profile.ts normalizeDisplayName() */
fun normalizeDisplayName(value: String): String {
    return value
        .map { if (it.code < 32 || it.code == 127) ' ' else it }
        .joinToString("")
        .replace(Regex("\\s+"), " ")
        .trim()
        .take(DISPLAY_NAME_MAX_LENGTH)
}

fun buildWhatsAppRefUrl(referenceCode: String, contextTitle: String): String {
    val message = "Hello VEXNOVA LABS, regarding $referenceCode ($contextTitle):"
    val encoded = URLEncoder.encode(message, StandardCharsets.UTF_8.toString())
    return "https://wa.me/$VEXNOVA_WHATSAPP_NUMBER?text=$encoded"
}

fun normalizeKenyanMpesaPhone(raw: String): String? {
    val digits = raw.filter { it.isDigit() }
    val normalized = when {
        digits.startsWith("254") && digits.length == 12 -> digits
        digits.startsWith("0") && digits.length == 10 -> "254${digits.drop(1)}"
        (digits.startsWith("7") || digits.startsWith("1")) && digits.length == 9 -> "254$digits"
        else -> return null
    }
    val sub = normalized.drop(3)
    return if (sub.startsWith("7") || sub.startsWith("1")) normalized else null
}

fun formatKes(amount: Long): String {
    val fmt = NumberFormat.getIntegerInstance(Locale.US)
    return "KES ${fmt.format(amount)}"
}

fun generateSampleMpesaReceipt(): String {
    val chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return "SIM" + (1..7).map { chars.random() }.joinToString("")
}

/**
 * Official divisions & brand metadata from https://github.com/exroeno-code/Vexnova-home.
 * Customer projects, billing, team, requests, and tickets below are illustrative sample records.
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
                ProjectMilestone("m1", "Domain architecture & API contracts", "Oct 18, 2026", MilestoneState.Completed, "Finalized REST/GraphQL specifications.", approvedAt = "Oct 19, 2026"),
                ProjectMilestone("m2", "Core fulfillment service & ledger sync", "Nov 29, 2026", MilestoneState.Completed, "Deployed inventory sync across staging.", approvedAt = "Nov 30, 2026"),
                ProjectMilestone("m3", "Partner portal & pilot rollout", "Jan 22, 2027", MilestoneState.AwaitingApproval, "Staging portal ready for stakeholder sign-off.")
            ),
            tasks = listOf(
                ProjectTask(
                    id = "t-204-1",
                    title = "Staging pilot validation",
                    assignee = "Enosh Yeswa",
                    dueDate = "Jan 14, 2027",
                    subtasks = listOf(
                        ProjectSubtask("st-1", "Confirm dispatch webhook retries", true),
                        ProjectSubtask("st-2", "Verify batch reconciliation export", true),
                        ProjectSubtask("st-3", "Complete partner role UAT", false)
                    )
                ),
                ProjectTask(
                    id = "t-204-2",
                    title = "Production cutover checklist",
                    assignee = "VEXNOVA Delivery Team",
                    dueDate = "Jan 22, 2027",
                    subtasks = listOf(
                        ProjectSubtask("st-4", "DNS & TLS verification", true),
                        ProjectSubtask("st-5", "Backup & rollback rehearsal", false)
                    )
                )
            ),
            comments = listOf(
                ProjectComment("pc-1", "Enosh Yeswa", false, "Pilot warehouse batch reconciliation passed overnight checks.", "Dec 24, 15:20"),
                ProjectComment("pc-2", "Daniel Mercer", true, "Looks solid — we will review the portal flows with ops tomorrow.", "Dec 24, 16:05")
            ),
            deliverables = listOf(
                ProjectDeliverable("dlv-1", "API Contracts Specification", "v2.1", "Dec 18, 2026", "VX-204_API_Contracts_v2.pdf", "1.4 MB", DeliverableStatus.Accepted, "REST & GraphQL contract pack for warehouse sync."),
                ProjectDeliverable("dlv-2", "Partner Portal Pilot Build", "v0.9", "Dec 24, 2026", "VX-204_Pilot_Notes.pdf", "820 KB", DeliverableStatus.Ready, "Staging walkthrough and UAT checklist awaiting sign-off.")
            ),
            updates = listOf(
                ProjectUpdate("u1", "VEXNOVA Delivery Team", "Dec 25", "Pilot warehouse batch reconciliation completed ahead of schedule.")
            ),
            documents = listOf(
                DocumentReference("doc-1", AttachmentScope.Project, "proj-meridian-core", "VX-204_API_Contracts_v2.pdf", "Architecture", "1.4 MB", "Dec 18, 2026", "Enosh Yeswa")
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
                ProjectMilestone("m21", "Workflow audit & bottleneck mapping", "Nov 04, 2026", MilestoneState.Completed, "Documented repetitive triage steps.", approvedAt = "Nov 05, 2026"),
                ProjectMilestone("m22", "Private knowledge retrieval setup", "Dec 09, 2026", MilestoneState.Completed, "Validated internal policy lookup with human approval.", approvedAt = "Dec 10, 2026"),
                ProjectMilestone("m23", "Operations UAT & sign-off", "Jan 08, 2027", MilestoneState.AwaitingApproval, "UAT summary ready — please approve or request adjustments.")
            ),
            tasks = listOf(
                ProjectTask(
                    id = "t-219-1",
                    title = "Triage accuracy review",
                    assignee = "VEXNOVA AI Team",
                    dueDate = "Jan 06, 2027",
                    subtasks = listOf(
                        ProjectSubtask("st-21", "Sample 100 inbound WhatsApp messages", true),
                        ProjectSubtask("st-22", "Approve escalation phrasing", false)
                    )
                )
            ),
            comments = listOf(
                ProjectComment("pc-21", "VEXNOVA AI Team", false, "UAT summary report is uploaded for your final review.", "Dec 24, 11:10")
            ),
            deliverables = listOf(
                ProjectDeliverable("dlv-21", "UAT Summary Dossier", "v1.0", "Dec 24, 2026", "VX-219_UAT_Summary.pdf", "640 KB", DeliverableStatus.InReview, "Routing precision metrics and human handoff rules.")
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
            status = RequestStatus.Quoted,
            createdAt = "Dec 18, 2026",
            updatedAt = "Dec 23, 2026",
            linkedQuoteId = "qt-001",
            attachments = listOf(
                DocumentReference("doc-r1", AttachmentScope.Request, "req-001", "Field_Device_Specs.txt", "Attachment", "18 KB", "Dec 18, 2026", "Daniel Mercer")
            )
        )
    )

    val tickets = listOf(
        SupportTicket(
            id = "tkt-001",
            referenceCode = "SUP-482",
            subject = "Confirm column-level grants on profiles table",
            category = SupportCategory.Security,
            projectId = "proj-meridian-core",
            projectTitle = "Regional Supply Chain Portal",
            priority = TicketPriority.High,
            status = TicketStatus.InProgress,
            updatedAt = "Today, 09:42",
            messages = listOf(
                SupportMessage("msg-1", true, "Daniel Mercer", "Can we confirm the Android client only selects user_id and display_name and updates strictly display_name?", "Yesterday, 16:15"),
                SupportMessage("msg-2", false, "VEXNOVA LABS Team", "Confirmed — migration 0001 limits updates to display_name (max 80 chars) and keeps created_at database-controlled.", "Today, 09:42")
            )
        ),
        SupportTicket(
            id = "tkt-002",
            referenceCode = "SUP-479",
            subject = "Staging SSL renewal check",
            category = SupportCategory.Technical,
            projectId = "proj-claims-automation",
            projectTitle = "AI Workflow Audit & Intake Triage",
            priority = TicketPriority.Standard,
            status = TicketStatus.Resolved,
            updatedAt = "Dec 22",
            messages = listOf(
                SupportMessage("msg-3", true, "Daniel Mercer", "Can VEX Shield verify the auto-renewal status on our staging endpoint?", "Dec 21"),
                SupportMessage("msg-4", false, "VEXNOVA LABS Team", "Verified — TLS certificate renewed and monitoring alert confirmed green.", "Dec 22")
            )
        )
    )

    val team = listOf(
        TeamMember("tm-1", "Daniel Mercer", "d.mercer@meridian-holdings.example", TeamRole.Owner, "Active", "Oct 01, 2026", "All company projects"),
        TeamMember("tm-2", "Grace Wanjiku", "g.wanjiku@meridian-holdings.example", TeamRole.Member, "Active", "Nov 12, 2026", "VX-204 · VX-219"),
        TeamMember("tm-3", "Brian Otieno", "b.otieno@meridian-holdings.example", TeamRole.Viewer, "Pending", "Dec 20, 2026", "VX-204")
    )

    val quotes = listOf(
        ClientQuote(
            id = "qt-001",
            referenceCode = "QT-301",
            title = "VEX Shield Continuous Monitoring Add-on",
            projectId = "proj-meridian-core",
            projectTitle = "Regional Supply Chain Portal",
            linkedRequestId = "req-001",
            validUntil = "Jan 15, 2027",
            summary = "Automated SSL, uptime, and security header monitoring across production endpoints.",
            status = QuoteStatus.Pending,
            items = listOf(
                QuoteLineItem("qi-1", "Monitoring setup & alert routing", 18000),
                QuoteLineItem("qi-2", "Quarterly posture review", 12000)
            ),
            totalKes = 30000,
            issuedAt = "Dec 22, 2026"
        ),
        ClientQuote(
            id = "qt-002",
            referenceCode = "QT-298",
            title = "AI Workflow Audit & Sprint",
            projectId = "proj-claims-automation",
            projectTitle = "AI Workflow Audit & Intake Triage",
            validUntil = "Dec 01, 2026",
            summary = "Discovery workshop, triage pipeline blueprint, and staging deployment.",
            status = QuoteStatus.Accepted,
            items = listOf(
                QuoteLineItem("qi-3", "Workflow audit & bottleneck mapping", 35000),
                QuoteLineItem("qi-4", "VEX Desk pilot setup", 50000)
            ),
            totalKes = 85000,
            issuedAt = "Nov 15, 2026",
            decidedAt = "Nov 18, 2026"
        )
    )

    val invoices = listOf(
        ClientInvoice(
            id = "inv-001",
            referenceCode = "INV-2026-014",
            title = "Milestone 3 — Partner Portal Pilot",
            projectId = "proj-meridian-core",
            projectTitle = "Regional Supply Chain Portal",
            dueDate = "Jan 10, 2027",
            issuedAt = "Dec 23, 2026",
            amountKes = 45000,
            status = InvoiceStatus.Unpaid,
            items = listOf(
                QuoteLineItem("ii-1", "Partner portal UI & pilot onboarding", 35000),
                QuoteLineItem("ii-2", "Dispatch API reconciliation tests", 10000)
            )
        ),
        ClientInvoice(
            id = "inv-002",
            referenceCode = "INV-2026-011",
            title = "Milestone 2 — Core Fulfillment Sync",
            projectId = "proj-meridian-core",
            projectTitle = "Regional Supply Chain Portal",
            dueDate = "Dec 05, 2026",
            issuedAt = "Nov 25, 2026",
            amountKes = 60000,
            status = InvoiceStatus.Paid,
            paidAt = "Dec 02, 2026",
            mpesaReceiptCode = "SIM84K92LP",
            mpesaPhone = "254712345678",
            items = listOf(
                QuoteLineItem("ii-3", "Fulfillment service & ledger sync", 60000)
            )
        )
    )

    val meetings = listOf(
        LeadMeeting(
            id = "mtg-001",
            projectId = "proj-meridian-core",
            projectCode = "VX-204",
            projectTitle = "Regional Supply Chain Portal",
            leadName = "Enosh Yeswa",
            dateLabel = "Tue, Dec 29",
            timeSlot = "11:00 EAT",
            topic = "Review pilot rollout feedback and sign off Milestone 3.",
            status = "Confirmed",
            createdAt = "Dec 24, 2026"
        )
    )

    val notifications = listOf(
        AppNotification("notif-1", NotificationCategory.Project, "Milestone ready for sign-off", "Regional Supply Chain Portal (VX-204) is awaiting your approval.", "2h ago", false),
        AppNotification("notif-2", NotificationCategory.Billing, "Invoice INV-2026-014 issued", "KES 45,000 due Jan 10, 2027 · Pay with M-Pesa.", "5h ago", false),
        AppNotification("notif-3", NotificationCategory.Support, "New reply on SUP-482", "VEXNOVA LABS confirmed column-level grants on public.profiles.", "Yesterday", true)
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

    override suspend fun approveMilestone(projectId: String, milestoneId: String, approverName: String): Result<Project> {
        var updated: Project? = null
        projects.update { list ->
            list.map { p ->
                if (p.id != projectId) p else {
                    val ms = p.milestones.map { m ->
                        if (m.id == milestoneId) m.copy(state = MilestoneState.Completed, approvedAt = "Today", changeRequestNote = null) else m
                    }
                    val pct = (ms.count { it.state == MilestoneState.Completed } * 100) / ms.size.coerceAtLeast(1)
                    p.copy(
                        milestones = ms,
                        progressPercent = pct,
                        updatedLabel = "Just now",
                        updates = listOf(ProjectUpdate("upd-${System.currentTimeMillis()}", approverName, "Just now", "Approved milestone.")) + p.updates
                    ).also { updated = it }
                }
            }
        }
        return updated?.let { Result.success(it) } ?: Result.failure(NoSuchElementException("Project not found"))
    }

    override suspend fun requestMilestoneChanges(projectId: String, milestoneId: String, note: String, authorName: String): Result<Project> {
        var updated: Project? = null
        projects.update { list ->
            list.map { p ->
                if (p.id != projectId) p else {
                    val ms = p.milestones.map { m ->
                        if (m.id == milestoneId) m.copy(state = MilestoneState.ChangesRequested, changeRequestNote = note) else m
                    }
                    p.copy(
                        milestones = ms,
                        updatedLabel = "Just now",
                        updates = listOf(ProjectUpdate("upd-${System.currentTimeMillis()}", authorName, "Just now", "Requested changes: $note")) + p.updates
                    ).also { updated = it }
                }
            }
        }
        return updated?.let { Result.success(it) } ?: Result.failure(NoSuchElementException("Project not found"))
    }

    override suspend fun rateMilestone(projectId: String, milestoneId: String, rating: ServiceRating): Result<Project> {
        var updated: Project? = null
        projects.update { list ->
            list.map { p ->
                if (p.id != projectId) p else {
                    p.copy(
                        milestones = p.milestones.map { m -> if (m.id == milestoneId) m.copy(rating = rating) else m }
                    ).also { updated = it }
                }
            }
        }
        return updated?.let { Result.success(it) } ?: Result.failure(NoSuchElementException("Project not found"))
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
            updatedAt = "Just now",
            attachments = input.attachments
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
            ),
            attachments = input.attachments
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

    override suspend fun rateTicket(ticketId: String, rating: ServiceRating): Result<SupportTicket> {
        var updatedTicket: SupportTicket? = null
        tickets.update { list ->
            list.map { ticket ->
                if (ticket.id == ticketId) ticket.copy(rating = rating).also { updatedTicket = it } else ticket
            }
        }
        return updatedTicket?.let { Result.success(it) } ?: Result.failure(NoSuchElementException("Ticket not found"))
    }
}

class SampleTeamRepository : TeamRepository {
    private val members = MutableStateFlow(SampleDataSource.team)
    override fun observeTeam(userId: String): Flow<List<TeamMember>> = members.asStateFlow()

    override suspend fun inviteMember(email: String, name: String, role: TeamRole, projectAccess: String): Result<TeamMember> {
        val created = TeamMember(
            id = "tm-${System.currentTimeMillis()}",
            name = name.ifBlank { email.substringBefore("@") },
            email = email.trim().lowercase(),
            role = role,
            status = "Pending",
            addedAt = "Just now",
            projectAccess = projectAccess
        )
        members.update { it + created }
        return Result.success(created)
    }

    override suspend fun revokeMember(memberId: String): Result<Unit> {
        members.update { list -> list.filterNot { it.id == memberId } }
        return Result.success(Unit)
    }
}

class SampleQuoteRepository : QuoteRepository {
    private val quotes = MutableStateFlow(SampleDataSource.quotes)
    override fun observeQuotes(userId: String): Flow<List<ClientQuote>> = quotes.asStateFlow()

    override suspend fun acceptQuote(quoteId: String): Result<ClientQuote> {
        val current = quotes.value.find { it.id == quoteId }
            ?: return Result.failure(NoSuchElementException("Quote not found"))
        if (current.status != QuoteStatus.Pending && current.status != QuoteStatus.RevisionRequested) {
            return Result.failure(IllegalStateException("Quote has already been decided."))
        }
        var updated: ClientQuote? = null
        quotes.update { list ->
            list.map { q ->
                if (q.id == quoteId && (q.status == QuoteStatus.Pending || q.status == QuoteStatus.RevisionRequested)) {
                    q.copy(status = QuoteStatus.Accepted, decidedAt = "Today").also { updated = it }
                } else q
            }
        }
        return updated?.let { Result.success(it) }
            ?: Result.failure(IllegalStateException("Quote has already been decided."))
    }

    override suspend fun declineQuote(quoteId: String, reason: String): Result<ClientQuote> {
        val current = quotes.value.find { it.id == quoteId }
            ?: return Result.failure(NoSuchElementException("Quote not found"))
        if (current.status != QuoteStatus.Pending && current.status != QuoteStatus.RevisionRequested) {
            return Result.failure(IllegalStateException("Quote has already been decided."))
        }
        val cleanReason = reason.trim().take(500).ifBlank { null }
        var updated: ClientQuote? = null
        quotes.update { list ->
            list.map { q ->
                if (q.id == quoteId && (q.status == QuoteStatus.Pending || q.status == QuoteStatus.RevisionRequested)) {
                    q.copy(status = QuoteStatus.Declined, decisionNote = cleanReason, decidedAt = "Today").also { updated = it }
                } else q
            }
        }
        return updated?.let { Result.success(it) }
            ?: Result.failure(IllegalStateException("Quote has already been decided."))
    }
}

class SampleInvoiceRepository : InvoiceRepository {
    private val invoices = MutableStateFlow(SampleDataSource.invoices)
    override fun observeInvoices(userId: String): Flow<List<ClientInvoice>> = invoices.asStateFlow()

    override suspend fun payInvoiceWithMpesa(invoiceId: String, phone: String): Result<ClientInvoice> {
        val existing = invoices.value.find { it.id == invoiceId }
            ?: return Result.failure(NoSuchElementException("Invoice not found"))
        if (existing.status == InvoiceStatus.Paid) {
            return Result.failure(IllegalStateException("Invoice is already paid."))
        }
        val normalized = normalizeKenyanMpesaPhone(phone)
            ?: return Result.failure(IllegalArgumentException("Enter a valid Kenyan M-Pesa number."))
        delay(800)
        val receipt = generateSampleMpesaReceipt()
        var updated: ClientInvoice? = null
        invoices.update { list ->
            list.map { inv ->
                if (inv.id == invoiceId && inv.status != InvoiceStatus.Paid) {
                    inv.copy(
                        status = InvoiceStatus.Paid,
                        paidAt = "Today",
                        mpesaPhone = normalized,
                        mpesaReceiptCode = receipt
                    ).also { updated = it }
                } else inv
            }
        }
        return updated?.let { Result.success(it) }
            ?: Result.failure(IllegalStateException("Invoice is already paid."))
    }
}

class SampleMeetingRepository : MeetingRepository {
    private val meetings = MutableStateFlow(SampleDataSource.meetings)
    override fun observeMeetings(userId: String): Flow<List<LeadMeeting>> = meetings.asStateFlow()

    override suspend fun requestMeeting(meeting: LeadMeeting): Result<LeadMeeting> {
        meetings.update { listOf(meeting) + it }
        return Result.success(meeting)
    }
}
