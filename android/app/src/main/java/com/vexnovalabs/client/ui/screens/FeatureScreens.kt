package com.vexnovalabs.client.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vexnovalabs.client.data.sample.VEXNOVA_BOOKING_URL
import com.vexnovalabs.client.data.sample.buildWhatsAppRefUrl
import com.vexnovalabs.client.data.sample.formatKes
import com.vexnovalabs.client.data.sample.normalizeKenyanMpesaPhone
import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.ui.theme.*

@Composable
fun WhatsAppRefButton(
    referenceCode: String,
    contextTitle: String,
    label: String = "WhatsApp",
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    OutlinedButton(
        onClick = {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(buildWhatsAppRefUrl(referenceCode, contextTitle)))
            context.startActivity(intent)
        },
        modifier = modifier.height(44.dp),
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, OutlineSubtle)
    ) {
        Icon(Icons.Outlined.Chat, contentDescription = null, tint = StateSuccess, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(6.dp))
        Text(label, color = InkPrimary, maxLines = 1)
    }
}

@Composable
fun ServiceRatingCard(
    prompt: String,
    existingRating: ServiceRating?,
    onSubmit: (Int, String) -> Unit
) {
    var selectedStars by remember { mutableIntStateOf(0) }
    var comment by remember { mutableStateOf("") }

    Surface(
        shape = RoundedCornerShape(14.dp),
        color = SurfaceDark,
        border = BorderStroke(1.dp, if (existingRating != null) StateSuccess.copy(alpha = 0.4f) else OutlineSubtle)
    ) {
        Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (existingRating != null) {
                Text(
                    "Rated ${existingRating.stars}/5 · ${existingRating.submittedAt}",
                    style = MaterialTheme.typography.labelMedium,
                    color = StateSuccess
                )
                if (existingRating.comment.isNotBlank()) {
                    Text("\"${existingRating.comment}\"", style = MaterialTheme.typography.bodySmall)
                }
            } else {
                Text(prompt, style = MaterialTheme.typography.bodyMedium, color = InkPrimary)
                Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    (1..5).forEach { star ->
                        IconButton(onClick = { selectedStars = star }) {
                            Icon(
                                imageVector = if (star <= selectedStars) Icons.Outlined.Star else Icons.Outlined.StarOutline,
                                contentDescription = "Rate $star out of 5",
                                tint = if (star <= selectedStars) StateWarning else InkMuted
                            )
                        }
                    }
                }
                if (selectedStars > 0) {
                    OutlinedTextField(
                        value = comment,
                        onValueChange = { comment = it },
                        placeholder = { Text("Optional feedback...") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = { onSubmit(selectedStars, comment.trim()) },
                        shape = RoundedCornerShape(10.dp)
                    ) { Text("Submit rating") }
                }
            }
        }
    }
}

private enum class BillingTab(val label: String) {
    Quotes("Quotes"),
    Invoices("Invoices"),
    Payments("Payments"),
    Plans("Plans")
}

@Composable
fun BillingScreen(
    quotes: List<ClientQuote>,
    invoices: List<ClientInvoice>,
    payments: List<PaymentRecord>,
    subscriptions: List<SubscriptionPlan>,
    onBack: () -> Unit,
    onAcceptQuote: (String) -> Unit,
    onDeclineQuote: (String, String) -> Unit,
    onRequestQuoteRevision: (String, String) -> Unit,
    onPayInvoice: (String, String, (Result<ClientInvoice>) -> Unit) -> Unit,
    onToggleSubscription: (String) -> Unit
) {
    var activeTab by remember { mutableStateOf(BillingTab.Quotes) }
    var decliningQuote by remember { mutableStateOf<ClientQuote?>(null) }
    var declineReason by remember { mutableStateOf("") }
    var revisingQuote by remember { mutableStateOf<ClientQuote?>(null) }
    var revisionNote by remember { mutableStateOf("") }
    var payingInvoice by remember { mutableStateOf<ClientInvoice?>(null) }
    var mpesaPhone by remember { mutableStateOf("0712 345 678") }
    var mpesaError by remember { mutableStateOf<String?>(null) }
    var isProcessing by remember { mutableStateOf(false) }
    var receiptMessage by remember { mutableStateOf<String?>(null) }

    val outstandingKes = invoices.filter { it.status != InvoiceStatus.Paid }.sumOf { it.amountKes }
    val paidTotalKes = payments.sumOf { it.amountKes }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            TextButton(onClick = onBack) { Text("Back") }
            Text("Billing & Records", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(6.dp))
            Text("Sample preview · M-Pesa STK Push is simulated locally", style = MaterialTheme.typography.bodySmall)
            Spacer(Modifier.height(12.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Surface(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(14.dp),
                    color = SurfaceElevated,
                    border = BorderStroke(1.dp, OutlineSubtle)
                ) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text("Outstanding", style = MaterialTheme.typography.labelMedium)
                        Text(formatKes(outstandingKes), style = MaterialTheme.typography.titleMedium, color = if (outstandingKes > 0) StateWarning else StateSuccess)
                    }
                }
                Surface(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(14.dp),
                    color = SurfaceElevated,
                    border = BorderStroke(1.dp, OutlineSubtle)
                ) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text("Total paid", style = MaterialTheme.typography.labelMedium)
                        Text(formatKes(paidTotalKes), style = MaterialTheme.typography.titleMedium, color = InkPrimary)
                    }
                }
            }
            Spacer(Modifier.height(12.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(BillingTab.entries) { tab ->
                    FilterChip(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        label = { Text(tab.label, maxLines = 1) }
                    )
                }
            }
        }

        if (receiptMessage != null) {
            item {
                Text(receiptMessage!!, color = StateSuccess, style = MaterialTheme.typography.bodySmall)
            }
        }

        when (activeTab) {
            BillingTab.Quotes -> {
                items(quotes, key = { it.id }) { quote ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = SurfaceElevated,
                        border = BorderStroke(1.dp, OutlineSubtle)
                    ) {
                        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                "${quote.referenceCode} · ${quote.status.label} · Valid until ${quote.validUntil}",
                                style = MaterialTheme.typography.labelMedium,
                                color = when (quote.status) {
                                    QuoteStatus.Accepted -> StateSuccess
                                    QuoteStatus.RevisionRequested -> StateWarning
                                    QuoteStatus.Declined -> StateDanger
                                    QuoteStatus.Pending -> BrandChampagne
                                }
                            )
                            Text(quote.title, style = MaterialTheme.typography.titleMedium)
                            Text(quote.summary, style = MaterialTheme.typography.bodySmall)
                            quote.items.forEach { line ->
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(line.label, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                                    Text(formatKes(line.amountKes), style = MaterialTheme.typography.bodySmall, color = InkPrimary)
                                }
                            }
                            HorizontalDivider(color = OutlineSubtle)
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("Total", style = MaterialTheme.typography.titleMedium)
                                Text(formatKes(quote.totalKes), style = MaterialTheme.typography.titleMedium, color = InkPrimary)
                            }
                            if (quote.revisionHistory.isNotEmpty()) {
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = SurfaceDark,
                                    border = BorderStroke(1.dp, OutlineSubtle)
                                ) {
                                    Column(Modifier.fillMaxWidth().padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text("Revision history", style = MaterialTheme.typography.labelMedium, color = StateWarning)
                                        quote.revisionHistory.forEach { rev ->
                                            Text("${rev.author} · ${rev.createdAt}: ${rev.note}", style = MaterialTheme.typography.bodySmall)
                                        }
                                    }
                                }
                            }
                            if (quote.status == QuoteStatus.Pending || quote.status == QuoteStatus.RevisionRequested) {
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Button(onClick = { onAcceptQuote(quote.id) }, modifier = Modifier.weight(1f)) {
                                        Text("Accept")
                                    }
                                    OutlinedButton(onClick = { revisingQuote = quote }, modifier = Modifier.weight(1f)) {
                                        Text("Revise")
                                    }
                                }
                                OutlinedButton(onClick = { decliningQuote = quote }, modifier = Modifier.fillMaxWidth()) {
                                    Text("Decline", color = StateDanger)
                                }
                            }
                            WhatsAppRefButton(quote.referenceCode, quote.title, "Ask on WhatsApp", Modifier.fillMaxWidth())
                        }
                    }
                }
            }
            BillingTab.Invoices -> {
                items(invoices, key = { it.id }) { inv ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = SurfaceElevated,
                        border = BorderStroke(1.dp, OutlineSubtle)
                    ) {
                        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                "${inv.referenceCode} · ${inv.status.label} · Due ${inv.dueDate}",
                                style = MaterialTheme.typography.labelMedium,
                                color = if (inv.status == InvoiceStatus.Paid) StateSuccess else StateWarning
                            )
                            Text(inv.title, style = MaterialTheme.typography.titleMedium)
                            Text(formatKes(inv.amountKes), style = MaterialTheme.typography.titleLarge, color = InkPrimary)
                            if (inv.status == InvoiceStatus.Paid && inv.mpesaReceiptCode != null) {
                                Text("Receipt ${inv.mpesaReceiptCode} · Paid ${inv.paidAt ?: ""}", color = StateSuccess, style = MaterialTheme.typography.bodySmall)
                            } else {
                                Button(
                                    onClick = {
                                        payingInvoice = inv
                                        mpesaError = null
                                    },
                                    modifier = Modifier.fillMaxWidth(),
                                    colors = ButtonDefaults.buttonColors(containerColor = StateSuccess, contentColor = Obsidian)
                                ) {
                                    Text("Pay with M-Pesa (preview)", fontWeight = FontWeight.SemiBold)
                                }
                            }
                            WhatsAppRefButton(inv.referenceCode, inv.title, "Ask on WhatsApp", Modifier.fillMaxWidth())
                        }
                    }
                }
            }
            BillingTab.Payments -> {
                items(payments, key = { it.id }) { pay ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = SurfaceElevated,
                        border = BorderStroke(1.dp, OutlineSubtle)
                    ) {
                        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("${pay.invoiceRef} · ${pay.paidAt}", style = MaterialTheme.typography.labelMedium, color = StateSuccess)
                                Text(formatKes(pay.amountKes), style = MaterialTheme.typography.titleMedium, color = InkPrimary)
                            }
                            Text(pay.title, style = MaterialTheme.typography.bodyMedium, color = InkPrimary)
                            Text("${pay.method} · Receipt ${pay.receiptCode}", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
            BillingTab.Plans -> {
                items(subscriptions, key = { it.id }) { sub ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = SurfaceElevated,
                        border = BorderStroke(1.dp, OutlineSubtle)
                    ) {
                        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("${sub.divisionName} · ${sub.status}", style = MaterialTheme.typography.labelMedium, color = if (sub.status == "Active") StateSuccess else StateWarning)
                                Text("${formatKes(sub.amountKes)}/${sub.billingCycle}", style = MaterialTheme.typography.labelMedium, color = InkPrimary)
                            }
                            Text(sub.name, style = MaterialTheme.typography.titleMedium)
                            Text("Next renewal ${sub.nextRenewalDate} · ${sub.hoursUsed}/${sub.hoursIncluded} hrs used", style = MaterialTheme.typography.bodySmall)
                            LinearProgressIndicator(
                                progress = { (sub.hoursUsed.toFloat() / sub.hoursIncluded.coerceAtLeast(1)).coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxWidth().height(6.dp),
                                color = BrandGold,
                                trackColor = OutlineSubtle
                            )
                            sub.includedScope.forEach { scopeItem ->
                                Text("· $scopeItem", style = MaterialTheme.typography.bodySmall)
                            }
                            OutlinedButton(onClick = { onToggleSubscription(sub.id) }, modifier = Modifier.fillMaxWidth()) {
                                Text(if (sub.status == "Active") "Pause plan (preview)" else "Resume plan (preview)")
                            }
                        }
                    }
                }
            }
        }
    }

    revisingQuote?.let { q ->
        AlertDialog(
            onDismissRequest = { revisingQuote = null },
            title = { Text("Request revision · ${q.referenceCode}") },
            text = {
                OutlinedTextField(
                    value = revisionNote,
                    onValueChange = { revisionNote = it },
                    label = { Text("What should we adjust?") },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    if (revisionNote.isNotBlank()) {
                        onRequestQuoteRevision(q.id, revisionNote.trim())
                        revisionNote = ""
                        revisingQuote = null
                    }
                }) { Text("Submit revision") }
            },
            dismissButton = {
                TextButton(onClick = { revisingQuote = null }) { Text("Cancel") }
            }
        )
    }

    decliningQuote?.let { q ->
        AlertDialog(
            onDismissRequest = { decliningQuote = null },
            title = { Text("Decline ${q.referenceCode}") },
            text = {
                OutlinedTextField(
                    value = declineReason,
                    onValueChange = { declineReason = it },
                    label = { Text("Optional reason") },
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    onDeclineQuote(q.id, declineReason.trim())
                    declineReason = ""
                    decliningQuote = null
                }) { Text("Decline quote", color = StateDanger) }
            },
            dismissButton = {
                TextButton(onClick = { decliningQuote = null }) { Text("Cancel") }
            }
        )
    }

    payingInvoice?.let { inv ->
        AlertDialog(
            onDismissRequest = { if (!isProcessing) payingInvoice = null },
            title = { Text("M-Pesa STK Push (Preview)") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${inv.referenceCode} · ${formatKes(inv.amountKes)}", style = MaterialTheme.typography.bodyMedium)
                    OutlinedTextField(
                        value = mpesaPhone,
                        onValueChange = { mpesaPhone = it; mpesaError = null },
                        label = { Text("Kenyan M-Pesa number") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (mpesaError != null) {
                        Text(mpesaError!!, color = StateDanger, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                TextButton(
                    enabled = !isProcessing,
                    onClick = {
                        if (normalizeKenyanMpesaPhone(mpesaPhone) == null) {
                            mpesaError = "Enter a valid Kenyan number (e.g. 0712 345 678)."
                            return@TextButton
                        }
                        isProcessing = true
                        onPayInvoice(inv.id, mpesaPhone) { res ->
                            isProcessing = false
                            res.onSuccess { paid ->
                                receiptMessage = "Simulated payment complete. Receipt: ${paid.mpesaReceiptCode}"
                                payingInvoice = null
                            }.onFailure { err ->
                                mpesaError = err.message
                            }
                        }
                    }
                ) { Text(if (isProcessing) "Sending..." else "Simulate PIN & Pay") }
            },
            dismissButton = {
                TextButton(enabled = !isProcessing, onClick = { payingInvoice = null }) { Text("Cancel") }
            }
        )
    }
}

@Composable
fun TeamScreen(
    team: List<TeamMember>,
    onBack: () -> Unit,
    onInvite: (String, String, TeamRole, String) -> Unit,
    onRevoke: (String) -> Unit
) {
    var showInvite by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var name by remember { mutableStateOf("") }
    var role by remember { mutableStateOf(TeamRole.Member) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = onBack) { Text("Back") }
                Button(onClick = { showInvite = true }) { Text("Invite") }
            }
            Text("Company team", style = MaterialTheme.typography.headlineMedium)
            Text("Invite colleagues to follow the same projects.", style = MaterialTheme.typography.bodySmall)
        }
        items(team, key = { it.id }) { member ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = SurfaceElevated,
                border = BorderStroke(1.dp, OutlineSubtle)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(member.name, style = MaterialTheme.typography.titleMedium)
                        Text(member.email, style = MaterialTheme.typography.bodySmall)
                        Text("${member.role.label} · ${member.status} · ${member.projectAccess}", style = MaterialTheme.typography.labelMedium, color = BrandChampagne)
                    }
                    if (member.role != TeamRole.Owner) {
                        IconButton(onClick = { onRevoke(member.id) }) {
                            Icon(Icons.Outlined.Delete, contentDescription = "Remove", tint = InkMuted)
                        }
                    }
                }
            }
        }
    }

    if (showInvite) {
        AlertDialog(
            onDismissRequest = { showInvite = false },
            title = { Text("Invite colleague") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Full name") })
                    OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Work email") })
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(selected = role == TeamRole.Member, onClick = { role = TeamRole.Member }, label = { Text("Member") })
                        FilterChip(selected = role == TeamRole.Viewer, onClick = { role = TeamRole.Viewer }, label = { Text("Viewer") })
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    if (email.contains("@")) {
                        onInvite(email, name, role, "All company projects")
                        email = ""
                        name = ""
                        showInvite = false
                    }
                }) { Text("Send invite") }
            },
            dismissButton = {
                TextButton(onClick = { showInvite = false }) { Text("Cancel") }
            }
        )
    }
}

@Composable
fun BookMeetingDialog(
    projectTitle: String,
    leadName: String,
    onDismiss: () -> Unit,
    onConfirm: (String, String, String) -> Unit
) {
    val context = LocalContext.current
    val dates = listOf("Mon, Dec 28", "Tue, Dec 29", "Wed, Dec 30")
    val slots = listOf("09:30 EAT", "11:00 EAT", "14:30 EAT")
    var date by remember { mutableStateOf(dates[1]) }
    var slot by remember { mutableStateOf(slots[1]) }
    var topic by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Book with $leadName") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(projectTitle, style = MaterialTheme.typography.bodySmall)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    dates.forEach { d ->
                        FilterChip(selected = date == d, onClick = { date = d }, label = { Text(d.substringBefore(",")) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    slots.forEach { s ->
                        FilterChip(selected = slot == s, onClick = { slot = s }, label = { Text(s.substringBefore(" ")) })
                    }
                }
                OutlinedTextField(value = topic, onValueChange = { if (it.length <= 200) topic = it }, label = { Text("Agenda note (optional)") }, modifier = Modifier.fillMaxWidth())
                TextButton(onClick = {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(VEXNOVA_BOOKING_URL)))
                }) { Text("Open external booking page") }
            }
        },
        confirmButton = {
            TextButton(onClick = { onConfirm(date, slot, topic) }) { Text("Request slot") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}
