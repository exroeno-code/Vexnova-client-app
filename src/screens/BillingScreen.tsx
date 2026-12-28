import React, { useEffect, useRef, useState } from 'react';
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
import type {
  ClientInvoice,
  ClientQuote,
  PaymentRecord,
  SubscriptionPlan,
} from '../domain/models';
import {
  downloadInvoiceReceipt,
  formatKes,
  generateSampleMpesaReceipt,
  normalizeKenyanMpesaPhone,
} from '../lib/clientHelpers';
import {
  AccessibleSheetModal,
  ProgressBar,
  SampleDataBanner,
} from '../components/VexnovaUI';
import { WhatsAppRefButton } from '../components/FeatureWidgets';

export type BillingSection = 'quotes' | 'invoices' | 'payments' | 'subscriptions';
type StkPhase = 'input' | 'sending' | 'awaiting_pin' | 'paid' | 'failed';

interface BillingScreenProps {
  quotes: ClientQuote[];
  invoices: ClientInvoice[];
  payments: PaymentRecord[];
  subscriptions: SubscriptionPlan[];
  initialSection?: BillingSection;
  onBack: () => void;
  onAcceptQuote: (quoteId: string) => void;
  onDeclineQuote: (quoteId: string, reason: string) => void;
  onRequestQuoteRevision: (quoteId: string, note: string) => void;
  onInvoicePaid: (invoiceId: string, phone: string, receiptCode: string) => void;
  onToggleSubscriptionStatus: (subId: string) => void;
}

export function BillingScreen({
  quotes,
  invoices,
  payments,
  subscriptions,
  initialSection = 'quotes',
  onBack,
  onAcceptQuote,
  onDeclineQuote,
  onRequestQuoteRevision,
  onInvoicePaid,
  onToggleSubscriptionStatus,
}: BillingScreenProps) {
  const [section, setSection] = useState<BillingSection>(initialSection);

  // Decline / revise quote modal
  const [quoteModal, setQuoteModal] = useState<{
    quote: ClientQuote;
    mode: 'decline' | 'revise';
  } | null>(null);
  const [quoteNote, setQuoteNote] = useState('');

  // M-Pesa STK Push modal
  const [payingInvoice, setPayingInvoice] = useState<ClientInvoice | null>(null);
  const [mpesaRawPhone, setMpesaRawPhone] = useState('0712 345 678');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [stkPhase, setStkPhase] = useState<StkPhase>('input');
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const stkTimerRef = useRef<number | null>(null);
  const confirmingRef = useRef(false);

  const clearStkTimer = () => {
    if (stkTimerRef.current !== null) {
      window.clearTimeout(stkTimerRef.current);
      stkTimerRef.current = null;
    }
  };

  useEffect(() => clearStkTimer, []);

  const closePaySheet = () => {
    clearStkTimer();
    confirmingRef.current = false;
    setPayingInvoice(null);
  };

  const outstandingKes = invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((sum, i) => sum + i.amountKes, 0);
  const totalPaidKes = payments.reduce((sum, p) => sum + p.amountKes, 0);

  const openPaySheet = (inv: ClientInvoice) => {
    if (inv.status === 'Paid') return;
    clearStkTimer();
    confirmingRef.current = false;
    setPayingInvoice(inv);
    setPhoneError(null);
    setStkPhase('input');
    setReceiptCode(null);
  };

  const handleStartStkPush = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || payingInvoice.status === 'Paid') return;
    const normalized = normalizeKenyanMpesaPhone(mpesaRawPhone);
    if (!normalized) {
      setPhoneError(
        'Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678 or +254712345678).'
      );
      return;
    }
    setPhoneError(null);
    setStkPhase('sending');
    clearStkTimer();
    stkTimerRef.current = window.setTimeout(() => {
      setStkPhase('awaiting_pin');
      stkTimerRef.current = null;
    }, 850);
  };

  const handleConfirmSimulatedPin = () => {
    if (!payingInvoice || payingInvoice.status === 'Paid' || confirmingRef.current) {
      return;
    }
    confirmingRef.current = true;
    const normalized = normalizeKenyanMpesaPhone(mpesaRawPhone) ?? '254712345678';
    const generated = generateSampleMpesaReceipt();
    setReceiptCode(generated);
    setStkPhase('paid');
    onInvoicePaid(payingInvoice.id, normalized, generated);
  };

  const tabs: { id: BillingSection; label: string }[] = [
    { id: 'quotes', label: 'Quotes' },
    { id: 'invoices', label: 'Invoices' },
    { id: 'payments', label: 'Payments' },
    { id: 'subscriptions', label: 'Plans' },
  ];

  const downloadPaymentReceipt = (payment: PaymentRecord) => {
    const matched = invoices.find((inv) => inv.id === payment.invoiceId);
    if (matched) {
      downloadInvoiceReceipt(matched);
      return;
    }
    downloadInvoiceReceipt({
      id: payment.invoiceId,
      referenceCode: payment.invoiceRef,
      title: payment.title,
      dueDate: payment.paidAt,
      issuedAt: payment.paidAt,
      amountKes: payment.amountKes,
      status: 'Paid',
      paidAt: payment.paidAt,
      mpesaReceiptCode: payment.receiptCode,
      mpesaPhone: payment.phone,
      items: [{ id: payment.id, label: payment.title, amountKes: payment.amountKes }],
    });
  };

  return (
    <div className="px-5 pt-4 pb-8 space-y-5 animate-vex-fade">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Billing & records
        </h1>
        <p className="text-xs text-[#A8A294] mt-1">
          Quotes, invoices, payment history, receipts, and active retainers.
        </p>
      </div>

      {/* Outstanding Balance Summary */}
      <section className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] text-[#A8A294]">Outstanding balance</p>
          <p
            className={`font-display text-[20px] font-semibold tabular-nums mt-0.5 ${
              outstandingKes > 0 ? 'text-[#FBBF24]' : 'text-[#10B981]'
            }`}
          >
            {formatKes(outstandingKes)}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#A8A294]">Total paid (history)</p>
          <p className="font-display text-[20px] font-semibold text-[#FFFFFF] tabular-nums mt-0.5">
            {formatKes(totalPaidKes)}
          </p>
        </div>
      </section>

      <SampleDataBanner compact />

      <div
        role="tablist"
        aria-label="Billing sections"
        className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820]"
      >
        {tabs.map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={`min-h-[44px] rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[#D4AF37] text-[#050505]'
                  : 'text-[#A8A294] hover:text-[#FFFFFF]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* QUOTES TAB */}
      {section === 'quotes' && (
        <section className="space-y-3">
          {quotes.map((quote) => (
            <div
              key={quote.id}
              className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#A8A294] tabular-nums">
                    {quote.referenceCode} · Valid until {quote.validUntil}
                  </p>
                  <h2 className="font-display text-[15.5px] font-semibold text-[#FFFFFF] leading-snug mt-0.5">
                    {quote.title}
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${
                    quote.status === 'Accepted'
                      ? 'text-[#10B981]'
                      : quote.status === 'Declined'
                      ? 'text-[#F87171]'
                      : 'text-[#FBBF24]'
                  }`}
                >
                  {quote.status === 'Accepted' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : quote.status === 'Declined' ? (
                    <XCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>{quote.status}</span>
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#A8A294]">
                {quote.summary}
              </p>

              <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
                {quote.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-[#E4E2DC]">{item.label}</span>
                    <span className="font-mono text-[#FFFFFF] tabular-nums shrink-0">
                      {formatKes(item.amountKes)}
                    </span>
                  </div>
                ))}
                <div className="py-2.5 flex items-center justify-between gap-3 text-sm font-semibold">
                  <span className="text-[#FFFFFF]">Total estimate</span>
                  <span className="font-mono text-[#FFFFFF] tabular-nums">
                    {formatKes(quote.totalKes)}
                  </span>
                </div>
              </div>

              {quote.revisionHistory.length > 0 && (
                <div className="rounded-xl bg-[#0D0D0D] border border-[#2B2820] p-3 space-y-1.5">
                  <p className="text-[11px] font-medium text-[#E4E2DC]">
                    Revision history ({quote.revisionHistory.length})
                  </p>
                  {quote.revisionHistory.map((rev) => (
                    <div key={rev.id} className="text-[11px] text-[#A8A294] leading-relaxed">
                      <span className="text-[#FDE68A] font-medium">{rev.author}</span>
                      {' · '}
                      <span className="tabular-nums">{rev.createdAt}</span>
                      {': '}
                      {rev.note}
                    </div>
                  ))}
                </div>
              )}

              {quote.decisionNote && (
                <p className="text-[11px] text-[#A8A294]">
                  Note ({quote.decidedAt ?? 'Recorded'}): {quote.decisionNote}
                </p>
              )}

              {(quote.status === 'Pending' || quote.status === 'Revision Requested') && (
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAcceptQuote(quote.id)}
                    className="min-h-[44px] px-2 rounded-xl bg-[#10B981] text-[#050505] text-xs font-semibold hover:bg-[#34D399] cursor-pointer whitespace-nowrap"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteModal({ quote, mode: 'revise' });
                      setQuoteNote('');
                    }}
                    className="min-h-[44px] px-2 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-[#FFFFFF] text-xs font-medium hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
                  >
                    Revise
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteModal({ quote, mode: 'decline' });
                      setQuoteNote('');
                    }}
                    className="min-h-[44px] px-2 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-[#FCA5A5] text-xs font-medium hover:border-[#F87171]/40 cursor-pointer whitespace-nowrap"
                  >
                    Decline
                  </button>
                </div>
              )}

              <WhatsAppRefButton
                referenceCode={quote.referenceCode}
                contextTitle={quote.title}
                label="Discuss quote on WhatsApp"
                className="w-full justify-center"
              />
            </div>
          ))}
        </section>
      )}

      {/* INVOICES TAB */}
      {section === 'invoices' && (
        <section className="space-y-3">
          {invoices.map((inv) => {
            const paid = inv.status === 'Paid';
            return (
              <div
                key={inv.id}
                className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#A8A294] tabular-nums">
                      {inv.referenceCode} · {paid ? `Paid ${inv.paidAt}` : `Due ${inv.dueDate}`}
                    </p>
                    <h2 className="font-display text-[15.5px] font-semibold text-[#FFFFFF] leading-snug mt-0.5">
                      {inv.title}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${
                      paid ? 'text-[#10B981]' : 'text-[#FBBF24]'
                    }`}
                  >
                    {paid ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>{inv.status}</span>
                  </span>
                </div>

                <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
                  {inv.items.map((line) => (
                    <div
                      key={line.id}
                      className="py-2 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-[#E4E2DC]">{line.label}</span>
                      <span className="font-mono text-[#FFFFFF] tabular-nums shrink-0">
                        {formatKes(line.amountKes)}
                      </span>
                    </div>
                  ))}
                  <div className="py-2.5 flex items-center justify-between text-sm font-semibold">
                    <span className="text-[#FFFFFF]">Amount</span>
                    <span className="font-mono text-[#FFFFFF] tabular-nums">
                      {formatKes(inv.amountKes)}
                    </span>
                  </div>
                </div>

                {paid ? (
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] text-[#10B981] tabular-nums">
                      M-Pesa receipt {inv.mpesaReceiptCode}
                    </p>
                    <button
                      type="button"
                      onClick={() => downloadInvoiceReceipt(inv)}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] inline-flex items-center justify-center gap-2 hover:border-[#D4AF37]/45 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#10B981]" />
                      <span>Download receipt</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openPaySheet(inv)}
                    className="w-full min-h-[46px] px-4 rounded-xl bg-[#10B981] text-[#050505] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#34D399] cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Pay {formatKes(inv.amountKes)} with M-Pesa</span>
                  </button>
                )}

                <WhatsAppRefButton
                  referenceCode={inv.referenceCode}
                  contextTitle={inv.title}
                  label="Ask about invoice on WhatsApp"
                  className="w-full justify-center"
                />
              </div>
            );
          })}
        </section>
      )}

      {/* PAYMENT HISTORY TAB */}
      {section === 'payments' && (
        <section className="space-y-3">
          {payments.length === 0 ? (
            <div className="rounded-2xl bg-[#141414] border border-[#2B2820] p-6 text-center text-xs text-[#A8A294]">
              Completed invoice payments and downloadable receipts will appear here.
            </div>
          ) : (
            <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
              {payments.map((pay) => (
                <div key={pay.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[13.5px] font-semibold text-[#FFFFFF] truncate">
                      {pay.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#10B981] tabular-nums">
                      {pay.receiptCode} · {formatKes(pay.amountKes)}
                    </p>
                    <p className="text-[11px] text-[#A8A294] tabular-nums">
                      {pay.invoiceRef} · {pay.method} · {pay.paidAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Download receipt ${pay.receiptCode}`}
                    onClick={() => downloadPaymentReceipt(pay)}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#2B2820] flex items-center justify-center text-[#FFFFFF] hover:border-[#D4AF37]/45 cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4 text-[#10B981]" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SUBSCRIPTIONS TAB */}
      {section === 'subscriptions' && (
        <section className="space-y-3">
          {subscriptions.map((sub) => {
            const pct =
              sub.hoursIncluded > 0
                ? Math.round((sub.hoursUsed / sub.hoursIncluded) * 100)
                : 0;
            return (
              <div
                key={sub.id}
                className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#F0D57A]">{sub.divisionName}</p>
                    <h2 className="font-display text-[15.5px] font-semibold text-[#FFFFFF]">
                      {sub.name}
                    </h2>
                  </div>
                  <span
                    className={`text-[11px] font-medium shrink-0 ${
                      sub.status === 'Active' ? 'text-[#10B981]' : 'text-[#FBBF24]'
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-mono text-[16px] font-semibold text-[#FFFFFF] tabular-nums">
                    {formatKes(sub.amountKes)}{' '}
                    <span className="text-[11px] font-normal text-[#A8A294]">
                      / {sub.billingCycle.toLowerCase()}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#A8A294] tabular-nums">
                    Renews {sub.nextRenewalDate}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#A8A294] tabular-nums">
                    <span>Included support hours</span>
                    <span>
                      {sub.hoursUsed} / {sub.hoursIncluded} hrs
                    </span>
                  </div>
                  <ProgressBar percent={pct} accent={pct > 85 ? 'antique' : 'emerald'} />
                </div>

                <ul className="space-y-1 text-xs text-[#E4E2DC] pt-1">
                  {sub.includedScope.map((line) => (
                    <li key={line}>· {line}</li>
                  ))}
                </ul>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleSubscriptionStatus(sub.id)}
                    className="min-h-[44px] px-3 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
                  >
                    {sub.status === 'Active' ? 'Pause preview' : 'Resume plan'}
                  </button>
                  <WhatsAppRefButton
                    referenceCode={sub.id.toUpperCase()}
                    contextTitle={sub.name}
                    label="Adjust plan"
                    className="w-full justify-center"
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Revise / Decline Quote Sheet */}
      {quoteModal && (
        <AccessibleSheetModal
          titleId="billing-quote-modal-title"
          onClose={() => setQuoteModal(null)}
        >
          <div className="flex items-center justify-between">
            <h2
              id="billing-quote-modal-title"
              className="font-display text-[17px] font-semibold text-[#FFFFFF]"
            >
              {quoteModal.mode === 'revise'
                ? `Request revision · ${quoteModal.quote.referenceCode}`
                : `Decline ${quoteModal.quote.referenceCode}`}
            </h2>
            <button
              type="button"
              onClick={() => setQuoteModal(null)}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-[#1C1C1A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#A8A294]">
            {quoteModal.mode === 'revise'
              ? 'Your revision note stays logged in this quote’s history.'
              : 'Share an optional note so VEXNOVA LABS can adjust scope or archive cleanly.'}
          </p>
          <div className="space-y-1.5">
            <label
              htmlFor="billing-quote-note"
              className="block text-xs font-medium text-[#E4E2DC]"
            >
              {quoteModal.mode === 'revise' ? 'Revision details' : 'Reason (optional)'}
            </label>
            <textarea
              id="billing-quote-note"
              rows={3}
              maxLength={500}
              value={quoteNote}
              onChange={(e) => setQuoteNote(e.target.value)}
              placeholder={
                quoteModal.mode === 'revise'
                  ? 'e.g. Phased delivery or adjusted line items...'
                  : 'Optional reason...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[13px] text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>
          <button
            type="button"
            disabled={quoteModal.mode === 'revise' && !quoteNote.trim()}
            onClick={() => {
              if (quoteModal.mode === 'revise') {
                onRequestQuoteRevision(quoteModal.quote.id, quoteNote.trim());
              } else {
                onDeclineQuote(quoteModal.quote.id, quoteNote.trim());
              }
              setQuoteModal(null);
            }}
            className={`w-full min-h-[46px] rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50 ${
              quoteModal.mode === 'revise'
                ? 'bg-[#D4AF37] text-[#050505] hover:bg-[#B8962E]'
                : 'bg-[#F87171] text-[#050505] hover:bg-[#FCA5A5]'
            }`}
          >
            {quoteModal.mode === 'revise' ? 'Send revision note' : 'Decline quote'}
          </button>
        </AccessibleSheetModal>
      )}

      {/* M-Pesa STK Push Simulation Sheet */}
      {payingInvoice && (
        <AccessibleSheetModal
          titleId="mpesa-checkout-title"
          onClose={closePaySheet}
        >
          <div className="flex items-center justify-between">
            <h2
              id="mpesa-checkout-title"
              className="font-display text-[17px] font-semibold text-[#FFFFFF]"
            >
              M-Pesa checkout (preview)
            </h2>
            <button
              type="button"
              onClick={closePaySheet}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-[#1C1C1A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div aria-live="polite" className="sr-only">
            {stkPhase === 'sending'
              ? 'Sending simulated M-Pesa prompt'
              : stkPhase === 'awaiting_pin'
              ? 'Awaiting simulated PIN confirmation'
              : stkPhase === 'paid' && receiptCode
              ? `Payment simulated. Receipt ${receiptCode}`
              : stkPhase === 'failed'
              ? 'Simulated payment cancelled'
              : ''}
          </div>

            {stkPhase === 'input' && (
              <form onSubmit={handleStartStkPush} className="space-y-3.5">
                <div className="rounded-xl bg-[#141414] border border-[#2B2820] p-3 text-xs space-y-1">
                  <p className="font-mono text-[#A8A294] tabular-nums">
                    {payingInvoice.referenceCode}
                  </p>
                  <p className="text-[#FFFFFF] font-medium">{payingInvoice.title}</p>
                  <p className="font-mono text-[15px] text-[#10B981] font-semibold tabular-nums">
                    {formatKes(payingInvoice.amountKes)}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="mpesa-phone"
                    className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                  >
                    Kenyan M-Pesa phone number
                  </label>
                  <input
                    id="mpesa-phone"
                    type="tel"
                    value={mpesaRawPhone}
                    onChange={(e) => {
                      setMpesaRawPhone(e.target.value);
                      setPhoneError(null);
                    }}
                    placeholder="0712 345 678"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-[13px] font-mono tabular-nums focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                {phoneError && (
                  <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-2.5 flex items-start gap-2 text-xs text-[#FCA5A5]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                    <span>{phoneError}</span>
                  </div>
                )}

                <p className="text-[11px] text-[#7A7568] leading-relaxed">
                  Simulated STK Push for preview only. Production calls run through a server-side Edge Function holding Daraja keys.
                </p>

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#10B981] text-[#050505] text-sm font-semibold hover:bg-[#34D399] cursor-pointer"
                >
                  Send STK Push
                </button>
              </form>
            )}

            {stkPhase === 'sending' && (
              <div className="py-8 flex flex-col items-center gap-3 text-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#10B981]" />
                <p className="text-sm font-medium text-[#FFFFFF]">
                  Sending prompt to {mpesaRawPhone}...
                </p>
                <p className="text-xs text-[#A8A294]">
                  Simulated Daraja STK Push handoff
                </p>
              </div>
            )}

            {stkPhase === 'awaiting_pin' && (
              <div className="space-y-4 py-2">
                <div className="rounded-xl bg-[#141414] border border-[#10B981]/30 p-4 space-y-2 text-center">
                  <Smartphone className="w-6 h-6 text-[#10B981] mx-auto" />
                  <p className="text-sm font-semibold text-[#FFFFFF]">
                    Check your phone for the M-Pesa prompt
                  </p>
                  <p className="text-xs text-[#A8A294] tabular-nums">
                    Confirm {formatKes(payingInvoice.amountKes)} on {mpesaRawPhone}.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStkPhase('failed')}
                    className="min-h-[44px] rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FCA5A5] cursor-pointer"
                  >
                    Simulate cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSimulatedPin}
                    className="min-h-[44px] rounded-xl bg-[#10B981] text-[#050505] text-xs font-semibold hover:bg-[#34D399] cursor-pointer"
                  >
                    Simulate PIN entered
                  </button>
                </div>
              </div>
            )}

            {stkPhase === 'failed' && (
              <div className="space-y-4 py-2 text-center">
                <XCircle className="w-8 h-8 text-[#F87171] mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#FFFFFF]">
                    Payment cancelled
                  </p>
                  <p className="text-xs text-[#A8A294]">
                    No charge was recorded. You can retry whenever ready.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStkPhase('input')}
                  className="w-full min-h-[44px] rounded-xl bg-[#D4AF37] text-[#050505] text-xs font-medium cursor-pointer"
                >
                  Try again
                </button>
              </div>
            )}

            {stkPhase === 'paid' && receiptCode && (
              <div className="space-y-4 py-2 text-center">
                <CheckCircle2 className="w-9 h-9 text-[#10B981] mx-auto" />
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[#FFFFFF]">
                    Payment received (preview)
                  </p>
                  <p className="font-mono text-xs text-[#10B981] tabular-nums">
                    Receipt {receiptCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadInvoiceReceipt({
                      ...payingInvoice,
                      status: 'Paid',
                      paidAt: 'Today',
                      mpesaReceiptCode: receiptCode,
                      mpesaPhone: normalizeKenyanMpesaPhone(mpesaRawPhone) ?? undefined,
                    })
                  }
                  className="w-full min-h-[46px] rounded-xl bg-[#10B981] text-[#050505] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download receipt</span>
                </button>
                <button
                  type="button"
                  onClick={closePaySheet}
                  className="w-full min-h-[44px] rounded-xl bg-[#1C1C1A] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] hover:border-[#D4AF37]/45 cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
        </AccessibleSheetModal>
      )}
    </div>
  );
}
