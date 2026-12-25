/**
 * Client-side utility helpers:
 * - Reference-aware WhatsApp deep-link builder
 * - Kenyan M-Pesa phone number normalization & validation
 * - KES currency formatting
 * - Safe client-side file & receipt download helpers
 */

import type {
  ClientInvoice,
  DocumentReference,
  Project,
  QuoteStatus,
} from '../domain/models';
import { VEXNOVA_BRAND } from './brand';

const WHATSAPP_NUMBER = VEXNOVA_BRAND.whatsappNumber;

export function buildWhatsAppRefHref(context: {
  referenceCode?: string;
  title?: string;
  topic?: string;
}): string {
  const parts: string[] = ['Hello VEXNOVA LABS,'];
  if (context.referenceCode && context.title) {
    parts.push(`regarding [${context.referenceCode}] ${context.title}.`);
  } else if (context.referenceCode) {
    parts.push(`regarding reference ${context.referenceCode}.`);
  } else if (context.title) {
    parts.push(`regarding ${context.title}.`);
  }
  if (context.topic) {
    parts.push(context.topic);
  }
  const text = encodeURIComponent(parts.join(' '));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export function formatKes(amount: number): string {
  return `KES ${amount.toLocaleString('en-KE')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Normalizes Kenyan mobile inputs (07XX..., 01XX..., +2547XX..., 2541XX...)
 * to standard Daraja format `254XXXXXXXXX` (12 digits), or returns null if invalid.
 */
export function normalizeKenyanMpesaPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, '');
  if (/^0[17]\d{8}$/.test(digits)) {
    return `254${digits.slice(1)}`;
  }
  if (/^254[17]\d{8}$/.test(digits)) {
    return digits;
  }
  if (/^[17]\d{8}$/.test(digits)) {
    return `254${digits}`;
  }
  return null;
}

export function generateSampleMpesaReceipt(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `UB${suffix}`;
}

export function sanitizeDownloadFileName(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[/\\:*?"<>|]/g, '_')
    .replace(/^\.+/, '')
    .trim();
  return (cleaned || 'vexnova_document.txt').slice(0, 120);
}

/**
 * Shared project progress calculation across milestones and checkable subtasks.
 * Kept as a pure helper so web handlers and automated tests verify identical math.
 */
export function recalculateProjectProgress(project: Project): number {
  const mTotal = project.milestones.length;
  const mDone = project.milestones.filter((m) => m.state === 'completed').length;
  const sTotal = project.tasks.reduce((sum, t) => sum + t.subtasks.length, 0);
  const sDone = project.tasks.reduce(
    (sum, t) => sum + t.subtasks.filter((s) => s.completed).length,
    0
  );
  const totalUnits = mTotal + sTotal;
  if (totalUnits === 0) return project.progressPercent;
  return Math.round(((mDone + sDone) / totalUnits) * 100);
}

export function isQuoteDecidable(status: QuoteStatus): boolean {
  return status === 'Pending' || status === 'Revision Requested';
}

export function canRevokeSession(session: { isCurrent: boolean }): boolean {
  return !session.isCurrent;
}

function triggerTextDownload(fileName: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = sanitizeDownloadFileName(fileName);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDocumentSample(doc: DocumentReference) {
  const body =
    doc.downloadContent ??
    [
      'VEXNOVA LABS — VEXNOVA CLIENT',
      'Sample Preview Document',
      '----------------------------------------',
      `File: ${doc.fileName}`,
      `Category: ${doc.category}`,
      `Size: ${doc.sizeLabel}`,
      `Uploaded: ${doc.uploadedAt} by ${doc.uploadedBy}`,
      `Reference: ${doc.scopeType.toUpperCase()} / ${doc.scopeId}`,
      '',
      'Note: In production (Milestone 2), this downloads the actual file via a short-lived signed Supabase Storage URL.',
    ].join('\n');
  const safeBase = sanitizeDownloadFileName(doc.fileName);
  const safeName = doc.downloadContent
    ? safeBase
    : safeBase.replace(/\.[^.]+$/, '') + '.txt';
  triggerTextDownload(safeName, body);
}

export function downloadInvoiceReceipt(invoice: ClientInvoice) {
  const lines: (string | null)[] = [
    '========================================',
    `          ${VEXNOVA_BRAND.name}`,
    '     OFFICIAL PAYMENT RECEIPT (PREVIEW)',
    '========================================',
    `Invoice Ref:   ${invoice.referenceCode}`,
    `Title:         ${invoice.title}`,
    invoice.projectTitle ? `Project:       ${invoice.projectTitle}` : null,
    `Status:        ${invoice.status.toUpperCase()}`,
    `Payment Mode:  M-Pesa STK Push (Simulated)`,
    `M-Pesa Code:   ${invoice.mpesaReceiptCode ?? 'N/A'}`,
    `Payer Number:  ${invoice.mpesaPhone ? `+${invoice.mpesaPhone}` : 'N/A'}`,
    `Paid At:       ${invoice.paidAt ?? 'N/A'}`,
    '----------------------------------------',
    'Line Items:',
    ...invoice.items.map(
      (item) => `  - ${item.label}: ${formatKes(item.amountKes)}`
    ),
    '----------------------------------------',
    `TOTAL PAID:    ${formatKes(invoice.amountKes)}`,
    '----------------------------------------',
    `${VEXNOVA_BRAND.tagline}`,
    `Contact: ${VEXNOVA_BRAND.email} | ${VEXNOVA_BRAND.whatsappDisplay}`,
    '',
    'Notice: This receipt was generated from Milestone 1 sample data.',
    'Live payments will settle through server-side M-Pesa Daraja callbacks.',
  ];
  triggerTextDownload(
    `${invoice.referenceCode}_Receipt.txt`,
    lines.filter((line): line is string => line !== null).join('\n')
  );
}
