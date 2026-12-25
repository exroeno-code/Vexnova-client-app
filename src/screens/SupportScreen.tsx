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
  SupportCategory,
  SupportTicket,
  TicketPriority,
  TicketStatus,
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

const SUPPORT_CATEGORIES: SupportCategory[] = [
  'Technical',
  'Project Delivery',
  'Billing',
  'Security',
  'Account',
];

const STATUS_FILTERS: ('All' | TicketStatus)[] = [
  'All',
  'Open',
  'In Progress',
  'Resolved',
];

interface SupportScreenProps {
  tickets: SupportTicket[];
  projects: Project[];
  uploadedBy: string;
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
  uploadedBy,
  viewState,
  preselectedProjectId,
  onBack,
  onRetry,
  onSelectTicket,
  onCreateTicket,
}: SupportScreenProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SupportCategory>('All');
  const [composerOpen, setComposerOpen] = useState(Boolean(preselectedProjectId));
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportCategory>('Technical');
  const [projectId, setProjectId] = useState(preselectedProjectId ?? '');
  const [priority, setPriority] = useState<TicketPriority>('Standard');
  const [message, setMessage] = useState('');
  const [draftFiles, setDraftFiles] = useState<DocumentReference[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const filteredTickets = tickets.filter((t) => {
    const matchStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchCategory = categoryFilter === 'All' || t.category === categoryFilter;
    return matchStatus && matchCategory;
  });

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
        category,
        projectId: projectId || undefined,
        priority,
        message: message.trim(),
        attachments: draftFiles,
      });
      setSubject('');
      setMessage('');
      setDraftFiles([]);
      setComposerOpen(false);
      onSelectTicket(created.id);
    } catch {
      setFormError('Could not create ticket. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="px-5 pt-4 pb-8 space-y-4 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#D4AF37] text-[#050505] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#B8962E] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New ticket</span>
        </button>
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Support
        </h1>
        <p className="text-xs text-[#A8A294] mt-1">
          Categorized tickets, file attachments, and resolution feedback.
        </p>
      </div>

      <SampleDataBanner compact />

      {/* Status Filter Tabs */}
      <div
        className="flex items-center gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820] overflow-x-auto"
        role="tablist"
        aria-label="Filter tickets by status"
      >
        {STATUS_FILTERS.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(st)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D4AF37] text-[#050505]'
                  : 'text-[#A8A294] hover:text-[#FFFFFF]'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {/* Category Filter Row */}
      <div className="flex items-center gap-2">
        <label htmlFor="sup-cat-filter" className="text-[11px] text-[#A8A294] shrink-0">
          Category
        </label>
        <select
          id="sup-cat-filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | SupportCategory)}
          className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="All" className="bg-[#0D0D0D]">All categories</option>
          {SUPPORT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat} className="bg-[#0D0D0D]">
              {cat}
            </option>
          ))}
        </select>
      </div>

      {viewState === 'loading' && <SkeletonCardList count={3} />}

      {viewState === 'error' && (
        <ErrorStateView
          title="Could not load tickets"
          description="Support conversations are temporarily unavailable."
          onRetry={onRetry}
        />
      )}

      {(viewState === 'empty' ||
        (viewState === 'default' && filteredTickets.length === 0)) && (
        <EmptyStateView
          title="No matching tickets"
          description="Need help with a milestone, billing item, or technical issue? Open a ticket here."
          actionLabel="Create ticket"
          onAction={() => setComposerOpen(true)}
        />
      )}

      {viewState === 'default' && filteredTickets.length > 0 && (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => (
            <button
              key={ticket.id}
              type="button"
              onClick={() => onSelectTicket(ticket.id)}
              className="w-full rounded-2xl bg-[#141414] border border-[#2B2820] p-4 text-left hover:border-white/[0.18] transition-all cursor-pointer space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#A8A294] tabular-nums mb-1">
                    {ticket.referenceCode} · {ticket.category} · {ticket.updatedAt}
                  </p>
                  <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF] leading-snug">
                    {ticket.subject}
                  </h2>
                </div>
                <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0 mt-1" />
              </div>
              {ticket.projectTitle && (
                <p className="text-[11px] text-[#F0D57A] truncate">
                  {ticket.projectTitle}
                </p>
              )}
              <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                <TicketStatusLabel status={ticket.status} />
                <TicketPriorityLabel priority={ticket.priority} />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* New Ticket Sheet with Category + Attachments */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0D0D0D] border border-[#2B2820] p-5 space-y-4 animate-vex-sheet">
            <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#FFFFFF]">
                Create support ticket
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label
                  htmlFor="tkt-subject"
                  className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="tkt-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of the issue"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="tkt-category"
                    className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="tkt-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportCategory)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-xs focus:outline-none focus:border-[#D4AF37]"
                  >
                    {SUPPORT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#0D0D0D]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tkt-priority"
                    className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                  >
                    Priority
                  </label>
                  <select
                    id="tkt-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-xs focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Standard" className="bg-[#0D0D0D]">Standard</option>
                    <option value="High" className="bg-[#0D0D0D]">High</option>
                    <option value="Critical" className="bg-[#0D0D0D]">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="tkt-project"
                  className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                >
                  Related project (optional)
                </label>
                <select
                  id="tkt-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-xs focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="" className="bg-[#0D0D0D]">General account support</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#0D0D0D]">
                      {p.code} · {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tkt-message"
                  className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="tkt-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide relevant details so our engineers can respond quickly."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] leading-relaxed focus:outline-none focus:border-[#D4AF37] resize-none"
                />
              </div>

              <AttachmentPanel
                title="Attachments"
                scopeType="ticket"
                scopeId="draft"
                uploadedBy={uploadedBy}
                files={draftFiles}
                onUpload={(doc) => setDraftFiles((prev) => [doc, ...prev])}
                onRemove={(docId) =>
                  setDraftFiles((prev) => prev.filter((d) => d.id !== docId))
                }
                compact
              />

              {formError && (
                <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3 flex items-start gap-2 text-xs text-[#FCA5A5]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#B8962E] cursor-pointer disabled:opacity-70"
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
    <div className="flex flex-col h-full animate-vex-fade">
      <div className="px-5 pt-4 pb-3 border-b border-[#2B2820] shrink-0 space-y-2.5 bg-[#050505]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Support</span>
          </button>
          <span className="font-mono text-xs text-[#A8A294] tabular-nums">
            {ticket.referenceCode}
          </span>
        </div>
        <h1 className="font-display text-[17px] font-semibold text-[#FFFFFF] leading-snug">
          {ticket.subject}
        </h1>
        <div className="flex items-center gap-3 text-xs flex-wrap">
          <span className="text-[#A8A294]">{ticket.category}</span>
          <span aria-hidden="true" className="text-[#4F4A3D]">·</span>
          <TicketStatusLabel status={ticket.status} />
          <span aria-hidden="true" className="text-[#4F4A3D]">·</span>
          <TicketPriorityLabel priority={ticket.priority} />
        </div>
        <WhatsAppRefButton
          referenceCode={ticket.referenceCode}
          contextTitle={ticket.subject}
          label={`Continue on WhatsApp (${ticket.referenceCode})`}
          className="w-full justify-center"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 vex-scroll">
        <div className="space-y-3">
          {ticket.messages.map((msg) => {
            const isCustomer = msg.senderType === 'customer';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    isCustomer
                      ? 'bg-[#D4AF37] text-[#050505]'
                      : 'bg-[#141414] border border-[#2B2820] text-[#FFFFFF]'
                  }`}
                >
                  {msg.body}
                </div>
                <span className="text-[10.5px] text-[#7A7568] mt-1 px-1 tabular-nums">
                  {msg.senderName} · {msg.sentAt}
                </span>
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
          compact
        />

        {ticket.status === 'Resolved' && (
          <ServiceRatingCard
            prompt={`How was our support on ${ticket.referenceCode}?`}
            existingRating={ticket.rating}
            onSubmit={(stars, comment) => onRateTicket(ticket.id, stars, comment)}
          />
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="px-4 py-3 border-t border-[#2B2820] bg-[#0D0D0D] shrink-0 flex items-center gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write a reply..."
          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] focus:outline-none focus:border-[#D4AF37]"
        />
        <button
          type="submit"
          disabled={!reply.trim() || sending}
          aria-label="Send reply"
          className="min-w-[44px] min-h-[44px] rounded-xl bg-[#D4AF37] text-[#050505] flex items-center justify-center hover:bg-[#B8962E] disabled:opacity-50 cursor-pointer shrink-0"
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
