import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Smartphone,
  X,
  XCircle,
} from 'lucide-react';
import type { ClientInvoice, ClientQuote } from '../domain/models';
import {
  downloadInvoiceReceipt,
  formatKes,
  generateSampleMpesaReceipt,
  normalizeKenyanMpesaPhone,
} from '../lib/clientHelpers';
import { SampleDataBanner } from '../components/VexnovaUI';
import { WhatsAppRefButton } from '../components/FeatureWidgets';

type BillingSection = 'quotes' | 'invoices';
type StkPhase = 'input' | 'sending' | 'awaiting_pin' | 'paid' | 'failed';

interface BillingScreenProps {
  quotes: ClientQuote[];
  invoices: ClientInvoice[];
  initialSection?: BillingSection;
  onBack: () => void;
  onAcceptQuote: (quoteId: string) => void;
  onDeclineQuote: (quoteId: string, reason: string) => void;
  onInvoicePaid: (invoiceId: string, phone: string, receiptCode: string) => void;
}

export function BillingScreen({
  quotes,
  invoices,
  initialSection = 'quotes',
  onBack,
  onAcceptQuote,
  onDeclineQuote,
  onInvoicePaid,
}: BillingScreenProps) {
  const [section, setSection] = useState<BillingSection>(initialSection);

  // Decline quote modal
  const [decliningQuote, setDecliningQuote] = useState<ClientQuote | null>(null);
  const [declineReason, setDeclineReason] = useState('');

  // M-Pesa STK Push modal
  const [payingInvoice, setPayingInvoice] = useState<ClientInvoice | null>(null);
  const [mpesaRawPhone, setMpesaRawPhone] = useState('0712 345 678');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [stkPhase, setStkPhase] = useState<StkPhase>('input');
  const [receiptCode, setReceiptCode] = useState<string | null>(null);

  const openPaySheet = (inv: ClientInvoice) => {
    setPayingInvoice(inv);
    setPhoneError(null);
    setStkPhase('input');
    setReceiptCode(null);
  };

  const handleStartStkPush = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;
    const normalized = normalizeKenyanMpesaPhone(mpesaRawPhone);
    if (!normalized) {
      setPhoneError('Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678 or +254712345678).');
      return;
    }
    setPhoneError(null);
    setStkPhase('sending');
    window.setTimeout(() => {
      setStkPhase('awaiting_pin');
    }, 900);
  };

  const handleConfirmSimulatedPin = () => {
    if (!payingInvoice) return;
    const normalized = normalizeKenyanMpesaPhone(mpesaRawPhone) ?? '254712345678';
    const code = generateSampleMpesaReceipt();
    setReceiptCode(code);
    setStkPhase('paid');
    onInvoicePaid(payingInvoice.id, normalized, code);
  };

  return (
    <div className="px-5 pt-4 pb-8 space-y-5 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#D4D4D8] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FAFAFA] tracking-[-0.02em]">
          Quotes & Invoices
        </h1>
        <p className="text-xs text-[#A1A1AA] mt-1">
          Review proposals, pay with M-Pesa, and download payment receipts.
        </p>
      </div>

      <SampleDataBanner compact />

      <div
        className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#17171A] border border-[#27272A]"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'quotes'}
          onClick={() => setSection('quotes')}
          className={`min-h-[40px] rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            section === 'quotes'
              ? 'bg-[#7C3AED] text-white'
              : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
          }`}
        >
          Quotes ({quotes.filter((q) => q.status === 'Pending').length} pending)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'invoices'}
          onClick={() => setSection('invoices')}
          className={`min-h-[40px] rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            section === 'invoices'
              ? 'bg-[#7C3AED] text-white'
              : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
          }`}
        >
          Invoices ({invoices.filter((i) => i.status !== 'Paid').length} due)
        </button>
      </div>

      {section === 'quotes' && (
        <div className="space-y-3">
          {quotes.map((qt) => (
            <article
              key={qt.id}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
                  {qt.referenceCode} · Valid {qt.validUntil}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    qt.status === 'Accepted'
                      ? 'text-[#10B981]'
                      : qt.status === 'Declined'
                      ? 'text-[#F87171]'
                      : 'text-[#FBBF24]'
                  }`}
                >
                  {qt.status === 'Accepted' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : qt.status === 'Declined' ? (
                    <XCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>{qt.status}</span>
                </span>
              </div>

              <div>
                <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA] leading-snug">
                  {qt.title}
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
                  {qt.summary}
                </p>
              </div>

              <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A] py-1">
                {qt.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-[#D4D4D8]">{item.label}</span>
                    <span className="font-mono text-[#FAFAFA] tabular-nums whitespace-nowrap">
                      {formatKes(item.amountKes)}
                    </span>
                  </div>
                ))}
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#FAFAFA]">Total</span>
                  <span className="font-mono text-[15px] font-semibold text-[#FAFAFA] tabular-nums">
                    {formatKes(qt.totalKes)}
                  </span>
                </div>
              </div>

              {qt.decisionNote && (
                <p className="text-[11px] text-[#A1A1AA]">
                  Note: “{qt.decisionNote}”
                </p>
              )}

              {qt.status === 'Pending' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onAcceptQuote(qt.id)}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#7C3AED] text-white text-xs font-medium hover:bg-[#6D28D9] cursor-pointer"
                  >
                    Accept quote
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecliningQuote(qt);
                      setDeclineReason('');
                    }}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#1F1F23] border border-[#27272A] text-[#D4D4D8] text-xs font-medium hover:border-[#F87171]/40 hover:text-[#FCA5A5] cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              )}

              <WhatsAppRefButton
                referenceCode={qt.referenceCode}
                title={qt.title}
                topic="I have a question about this quote."
                label="Discuss on WhatsApp"
                fullWidth
              />
            </article>
          ))}
        </div>
      )}

      {section === 'invoices' && (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <article
              key={inv.id}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
                  {inv.referenceCode} · Due {inv.dueDate}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    inv.status === 'Paid'
                      ? 'text-[#10B981]'
                      : inv.status === 'Overdue'
                      ? 'text-[#F87171]'
                      : 'text-[#FBBF24]'
                  }`}
                >
                  {inv.status === 'Paid' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>{inv.status}</span>
                </span>
              </div>

              <div>
                <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA] leading-snug">
                  {inv.title}
                </h2>
                <p className="font-mono text-[20px] font-semibold text-[#FAFAFA] tabular-nums mt-1.5">
                  {formatKes(inv.amountKes)}
                </p>
              </div>

              {inv.status === 'Paid' && (
                <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 p-3 text-[11px] text-[#D4D4D8] space-y-0.5 tabular-nums">
                  <p className="text-[#10B981] font-medium">
                    M-Pesa Ref: {inv.mpesaReceiptCode}
                  </p>
                  <p>
                    Paid {inv.paidAt} · +{inv.mpesaPhone}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {inv.status !== 'Paid' ? (
                  <button
                    type="button"
                    onClick={() => openPaySheet(inv)}
                    className="w-full min-h-[48px] rounded-xl bg-[#10B981] text-[#0A0A0A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#34D399] cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Pay with M-Pesa</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => downloadInvoiceReceipt(inv)}
                    className="w-full min-h-[46px] rounded-xl bg-[#1F1F23] border border-[#27272A] text-[#FAFAFA] text-xs font-medium inline-flex items-center justify-center gap-2 hover:border-white/[0.2] cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#A78BFA]" />
                    <span>Download receipt</span>
                  </button>
                )}

                <WhatsAppRefButton
                  referenceCode={inv.referenceCode}
                  title={inv.title}
                  topic="Question regarding this invoice."
                  label="Ask on WhatsApp"
                  fullWidth
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Decline Quote Sheet */}
      {decliningQuote && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] rounded-t-3xl sm:rounded-3xl bg-[#121214] border border-[#27272A] p-5 space-y-4 animate-vex-sheet">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-[#FAFAFA]">
                Decline {decliningQuote.referenceCode}
              </h2>
              <button
                type="button"
                onClick={() => setDecliningQuote(null)}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A1A1AA] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Optional reason or budget/scope adjustment request..."
              className="w-full px-3.5 py-3 rounded-xl bg-[#17171A] border border-[#27272A] text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#7C3AED] resize-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDecliningQuote(null)}
                className="flex-1 min-h-[44px] rounded-xl bg-white/[0.06] text-xs text-[#FAFAFA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeclineQuote(decliningQuote.id, declineReason.trim());
                  setDecliningQuote(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#F87171] text-[#0A0A0A] text-xs font-semibold cursor-pointer"
              >
                Confirm decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* M-Pesa STK Push Simulation Sheet */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] rounded-t-3xl sm:rounded-3xl bg-[#121214] border border-[#27272A] p-5 space-y-4 animate-vex-sheet">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[#FAFAFA]">
                  M-Pesa STK Push
                </h2>
                <p className="text-[11px] text-[#A1A1AA] font-mono tabular-nums">
                  {payingInvoice.referenceCode} · {formatKes(payingInvoice.amountKes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A1A1AA] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {stkPhase === 'input' && (
              <form onSubmit={handleStartStkPush} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                    M-Pesa phone number
                  </label>
                  <input
                    type="tel"
                    value={mpesaRawPhone}
                    onChange={(e) => {
                      setMpesaRawPhone(e.target.value);
                      if (phoneError) setPhoneError(null);
                    }}
                    placeholder="0712 345 678"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#17171A] border border-[#27272A] font-mono text-sm text-[#FAFAFA] tabular-nums focus:outline-none focus:border-[#10B981]"
                  />
                </div>
                {phoneError && (
                  <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3 flex items-start gap-2 text-xs text-[#FCA5A5]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                    <span>{phoneError}</span>
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#10B981] text-[#0A0A0A] text-sm font-semibold hover:bg-[#34D399] cursor-pointer"
                >
                  Send payment prompt
                </button>
                <p className="text-[11px] text-[#71717A] text-center">
                  Preview simulation · Live Daraja STK Push connects server-side in Milestone 2.
                </p>
              </form>
            )}

            {stkPhase === 'sending' && (
              <div className="py-8 text-center space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#10B981] mx-auto" />
                <p className="text-sm font-medium text-[#FAFAFA]">
                  Sending STK prompt...
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  Contacting +{normalizeKenyanMpesaPhone(mpesaRawPhone)}
                </p>
              </div>
            )}

            {stkPhase === 'awaiting_pin' && (
              <div className="py-4 space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#10B981]/15 flex items-center justify-center text-[#10B981] mx-auto">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Check your phone to enter PIN
                  </p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Prompt sent to +{normalizeKenyanMpesaPhone(mpesaRawPhone)} for{' '}
                    <span className="font-mono text-[#FAFAFA] tabular-nums">
                      {formatKes(payingInvoice.amountKes)}
                    </span>
                    . Use the buttons below to simulate the callback.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStkPhase('failed')}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#1F1F23] border border-[#27272A] text-xs text-[#FCA5A5] cursor-pointer"
                  >
                    Simulate cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSimulatedPin}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#10B981] text-[#0A0A0A] text-xs font-semibold cursor-pointer"
                  >
                    Simulate PIN paid
                  </button>
                </div>
              </div>
            )}

            {stkPhase === 'failed' && (
              <div className="py-4 space-y-4 text-center">
                <AlertCircle className="w-8 h-8 text-[#F87171] mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Payment cancelled
                  </p>
                  <p className="text-xs text-[#A1A1AA]">
                    No funds were deducted. You can retry the prompt anytime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStkPhase('input')}
                  className="w-full min-h-[46px] rounded-xl bg-[#7C3AED] text-white text-sm font-medium cursor-pointer"
                >
                  Retry M-Pesa prompt
                </button>
              </div>
            )}

            {stkPhase === 'paid' && (
              <div className="py-4 space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-[#10B981]/15 flex items-center justify-center text-[#10B981] mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Payment confirmed
                  </p>
                  <p className="font-mono text-xs text-[#10B981] tabular-nums">
                    Receipt: {receiptCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadInvoiceReceipt({
                      ...payingInvoice,
                      status: 'Paid',
                      paidAt: 'Just now',
                      mpesaReceiptCode: receiptCode ?? undefined,
                      mpesaPhone:
                        normalizeKenyanMpesaPhone(mpesaRawPhone) ?? undefined,
                    })
                  }
                  className="w-full min-h-[46px] rounded-xl bg-[#1F1F23] border border-[#27272A] text-[#FAFAFA] text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#A78BFA]" />
                  <span>Download receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPayingInvoice(null)}
                  className="w-full min-h-[44px] rounded-xl bg-[#7C3AED] text-white text-xs font-medium cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
