import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Loader2,
  Plus,
  Send,
  X,
} from 'lucide-react';
import type {
  DataViewState,
  DocumentReference,
  NewSupportTicketInput,
  Project,
  SupportTicket,
  TicketPriority,
} from '../domain/models';
import {
  EmptyStateView,
  ErrorStateView,
  SampleDataBanner,
  SkeletonCardList,
  TicketPriorityLabel,
  TicketStatusLabel,
} from '../components/VexnovaUI';
import {
  AttachmentPanel,
  ServiceRatingCard,
  WhatsAppRefButton,
} from '../components/FeatureWidgets';

interface SupportScreenProps {
  tickets: SupportTicket[];
  projects: Project[];
  viewState: DataViewState;
  preselectedProjectId?: string;
  onBack: () => void;
  onRetry: () => void;
  onSelectTicket: (ticketId: string) => void;
  onCreateTicket: (input: NewSupportTicketInput) => Promise<SupportTicket>;
}

export function SupportScreen({
  tickets,
  projects,
  viewState,
  preselectedProjectId,
  onBack,
  onRetry,
  onSelectTicket,
  onCreateTicket,
}: SupportScreenProps) {
  const [composerOpen, setComposerOpen] = useState(Boolean(preselectedProjectId));
  const [subject, setSubject] = useState('');
  const [projectId, setProjectId] = useState(preselectedProjectId ?? '');
  const [priority, setPriority] = useState<TicketPriority>('Standard');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setFormError('Enter a brief subject for your support ticket.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Describe your question or issue (at least 10 characters).');
      return;
    }
    setFormError(null);
    setCreating(true);
    try {
      const created = await onCreateTicket({
        subject: subject.trim(),
        projectId: projectId || undefined,
        priority,
        message: message.trim(),
      });
      setSubject('');
      setMessage('');
      setComposerOpen(false);
      onSelectTicket(created.id);
    } catch {
      setFormError('Could not create ticket. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="px-5 pt-4 pb-8 space-y-5 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#B4B9C9] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#7C6AE6] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#6D5BD6] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New ticket</span>
        </button>
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#F3F4F8] tracking-[-0.02em]">
          Support
        </h1>
        <p className="text-xs text-[#848B9F] mt-1">
          Direct communication with your VEXNOVA LABS delivery team.
        </p>
      </div>

      <SampleDataBanner compact />

      {viewState === 'loading' && <SkeletonCardList count={3} />}

      {viewState === 'error' && (
        <ErrorStateView
          title="Could not load tickets"
          description="Support conversations are temporarily unavailable."
          onRetry={onRetry}
        />
      )}

      {(viewState === 'empty' ||
        (viewState === 'default' && tickets.length === 0)) && (
        <EmptyStateView
          title="No support tickets"
          description="Need help with a milestone, environment, or deliverable? Open a ticket here."
          actionLabel="Create ticket"
          onAction={() => setComposerOpen(true)}
        />
      )}

      {viewState === 'default' && tickets.length > 0 && (
        <div className="space-y-3">
          {tickets.map((tkt) => (
            <button
              key={tkt.id}
              type="button"
              onClick={() => onSelectTicket(tkt.id)}
              className="w-full rounded-2xl bg-[#151821] border border-white/[0.08] p-4 text-left hover:border-white/[0.16] transition-all cursor-pointer space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#848B9F] tabular-nums">
                  {tkt.referenceCode} · {tkt.updatedAt}
                </span>
                <TicketStatusLabel status={tkt.status} />
              </div>

              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-[15px] font-semibold text-[#F3F4F8] leading-snug">
                  {tkt.subject}
                </h2>
                <ChevronRight className="w-4 h-4 text-[#848B9F] shrink-0 mt-0.5" />
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#848B9F]">
                <TicketPriorityLabel priority={tkt.priority} />
                {tkt.projectTitle && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{tkt.projectTitle}</span>
                  </>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* New Ticket Sheet */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] rounded-t-3xl sm:rounded-3xl bg-[#0F1117] border border-white/[0.1] p-5 space-y-4 animate-vex-sheet max-h-[88vh] overflow-y-auto vex-scroll">
            <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#F3F4F8]">
                Create support ticket
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#9AA0B2] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#B4B9C9] mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your issue"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] placeholder-[#6B7280] text-[13px] focus:outline-none focus:border-[#7C6AE6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#B4B9C9] mb-1.5">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] text-xs focus:outline-none focus:border-[#7C6AE6]"
                  >
                    <option value="Standard" className="bg-[#151821]">Standard</option>
                    <option value="High" className="bg-[#151821]">High</option>
                    <option value="Critical" className="bg-[#151821]">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B4B9C9] mb-1.5">
                    Related project
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] text-xs focus:outline-none focus:border-[#7C6AE6]"
                  >
                    <option value="" className="bg-[#151821]">General</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#151821]">
                        {p.code} · {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B4B9C9] mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide relevant details so our engineers can respond quickly."
                  className="w-full px-3.5 py-3 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] placeholder-[#6B7280] text-[13px] leading-relaxed focus:outline-none focus:border-[#7C6AE6] resize-none"
                />
              </div>

              {formError && (
                <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3 flex items-start gap-2 text-xs text-[#FCA5A5]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full min-h-[48px] rounded-xl bg-[#7C6AE6] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#6D5BD6] cursor-pointer disabled:opacity-70"
              >
                {creating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Submit ticket</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface TicketConversationScreenProps {
  ticket: SupportTicket;
  uploadedBy: string;
  onBack: () => void;
  onSendReply: (ticketId: string, body: string) => Promise<void>;
  onUploadFile: (ticketId: string, doc: DocumentReference) => void;
  onRemoveFile: (ticketId: string, docId: string) => void;
  onRateTicket: (ticketId: string, stars: number, comment: string) => void;
}

export function TicketConversationScreen({
  ticket,
  uploadedBy,
  onBack,
  onSendReply,
  onUploadFile,
  onRemoveFile,
  onRateTicket,
}: TicketConversationScreenProps) {
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || sending) return;
    setSending(true);
    try {
      await onSendReply(ticket.id, reply.trim());
      setReply('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full animate-vex-fade">
      <div className="px-5 pt-4 pb-3 border-b border-[#27272A] space-y-2.5 bg-[#0A0A0A]/95 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#D4D4D8] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Support</span>
          </button>
          <WhatsAppRefButton
            referenceCode={ticket.referenceCode}
            title={ticket.subject}
            label="WhatsApp"
          />
        </div>
        <h1 className="font-display text-[17px] font-semibold text-[#FAFAFA] leading-snug">
          {ticket.subject}
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="font-mono text-[#A1A1AA] tabular-nums">{ticket.referenceCode}</span>
          <span className="text-[#A1A1AA]" aria-hidden="true">·</span>
          <TicketStatusLabel status={ticket.status} />
          <span className="text-[#A1A1AA]" aria-hidden="true">·</span>
          <TicketPriorityLabel priority={ticket.priority} />
        </div>
      </div>

      {/* Message Thread + Attachments + Rating */}
      <div className="flex-1 px-5 py-4 space-y-4">
        <div className="space-y-3">
          {ticket.messages.map((msg) => {
            const isCustomer = msg.senderType === 'customer';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] text-[#A1A1AA] mb-1 px-1">
                  {msg.senderName} · {msg.sentAt}
                </span>
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                    isCustomer
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-[#17171A] border border-[#27272A] text-[#E4E4E7]'
                  }`}
                >
                  {msg.body}
                </div>
              </div>
            );
          })}
        </div>

        <AttachmentPanel
          title="Ticket attachments"
          scopeType="ticket"
          scopeId={ticket.id}
          uploadedBy={uploadedBy}
          files={ticket.attachments}
          onUpload={(doc) => onUploadFile(ticket.id, doc)}
          onRemove={(docId) => onRemoveFile(ticket.id, docId)}
        />

        {ticket.status === 'Resolved' && (
          <ServiceRatingCard
            prompt="How would you rate support on this ticket?"
            existingRating={ticket.rating}
            onSubmit={(stars, comment) => onRateTicket(ticket.id, stars, comment)}
          />
        )}
      </div>

      {/* Reply Composer */}
      <form
        onSubmit={handleSend}
        className="px-4 py-3 border-t border-[#27272A] bg-[#121214] flex items-center gap-2 sticky bottom-0"
      >
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write a reply..."
          aria-label="Reply to support ticket"
          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#17171A] border border-[#27272A] text-[#FAFAFA] placeholder-[#71717A] text-[13px] focus:outline-none focus:border-[#7C3AED]"
        />
        <button
          type="submit"
          disabled={!reply.trim() || sending}
          aria-label="Send reply"
          className="min-w-[44px] min-h-[44px] rounded-xl bg-[#7C3AED] text-white flex items-center justify-center hover:bg-[#6D28D9] disabled:opacity-45 cursor-pointer shrink-0"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </form>
    </div>
  );
}
