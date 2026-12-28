import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileEdit,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ClientQuote,
  DataViewState,
  DocumentReference,
  NewServiceRequestInput,
  RequestDraft,
  ServiceDivision,
  ServiceDivisionId,
  ServiceRequest,
} from '../domain/models';
import { formatKes } from '../lib/clientHelpers';
import {
  AccessibleSheetModal,
  EmptyStateView,
  ErrorStateView,
  RequestStatusLabel,
  SampleDataBanner,
  SkeletonCardList,
} from '../components/VexnovaUI';
import { AttachmentPanel, WhatsAppRefButton } from '../components/FeatureWidgets';

type RequestTab = 'history' | 'drafts' | 'new';

const PROGRESS_STEPS = ['Submitted', 'Under Review', 'Quoted', 'Accepted'];

function stepIndexForStatus(status: ServiceRequest['status']): number {
  switch (status) {
    case 'Submitted':
      return 0;
    case 'Under Review':
    case 'Scoped':
      return 1;
    case 'Quoted':
    case 'Revision Requested':
      return 2;
    case 'Accepted':
    case 'Scheduled':
      return 3;
    default:
      return 0;
  }
}

interface RequestsScreenProps {
  requests: ServiceRequest[];
  drafts: RequestDraft[];
  quotes: ClientQuote[];
  divisions: ServiceDivision[];
  uploadedBy: string;
  viewState: DataViewState;
  initialMode?: 'history' | 'new';
  preselectedDivisionId?: ServiceDivisionId;
  onRetry: () => void;
  onSubmitRequest: (
    input: NewServiceRequestInput,
    fromDraftId?: string
  ) => Promise<ServiceRequest>;
  onSaveDraft: (draft: Omit<RequestDraft, 'id' | 'savedAt'> & { id?: string }) => void;
  onDeleteDraft: (draftId: string) => void;
  onUploadRequestFile: (requestId: string, doc: DocumentReference) => void;
  onRemoveRequestFile: (requestId: string, docId: string) => void;
  onAcceptQuote: (quoteId: string) => void;
  onDeclineQuote: (quoteId: string, reason: string) => void;
  onRequestQuoteRevision: (quoteId: string, note: string) => void;
  onOpenBillingQuotes: () => void;
  onConsumePreselect: () => void;
}

export function RequestsScreen({
  requests,
  drafts,
  quotes,
  divisions,
  uploadedBy,
  viewState,
  initialMode = 'history',
  preselectedDivisionId,
  onRetry,
  onSubmitRequest,
  onSaveDraft,
  onDeleteDraft,
  onUploadRequestFile,
  onRemoveRequestFile,
  onAcceptQuote,
  onDeclineQuote,
  onRequestQuoteRevision,
  onOpenBillingQuotes,
  onConsumePreselect,
}: RequestsScreenProps) {
  const [tab, setTab] = useState<RequestTab>(initialMode);
  const [editingDraftId, setEditingDraftId] = useState<string | undefined>(undefined);
  const [divisionId, setDivisionId] = useState<ServiceDivisionId>(
    preselectedDivisionId ?? 'software-engineering'
  );
  const [projectTitle, setProjectTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeline, setTimeline] = useState('Q1–Q2 2027');
  const [reqInput, setReqInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [draftFiles, setDraftFiles] = useState<DocumentReference[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [draftSavedMsg, setDraftSavedMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  // Proposal revision / decline modal
  const [modalQuote, setModalQuote] = useState<{
    quote: ClientQuote;
    mode: 'revise' | 'decline';
  } | null>(null);
  const [modalNote, setModalNote] = useState('');

  useEffect(() => {
    if (preselectedDivisionId) {
      setDivisionId(preselectedDivisionId);
      setEditingDraftId(undefined);
      setTab('new');
      setCreatedRef(null);
      onConsumePreselect();
    }
  }, [preselectedDivisionId, onConsumePreselect]);

  const handleAddRequirement = () => {
    const trimmed = reqInput.trim();
    if (!trimmed) return;
    if (!requirements.includes(trimmed)) {
      setRequirements((prev) => [...prev, trimmed]);
    }
    setReqInput('');
  };

  const resetForm = () => {
    setEditingDraftId(undefined);
    setProjectTitle('');
    setDescription('');
    setRequirements([]);
    setDraftFiles([]);
    setReqInput('');
    setTimeline('Q1–Q2 2027');
    setFormError(null);
  };

  const handleResumeDraft = (draft: RequestDraft) => {
    setEditingDraftId(draft.id);
    setDivisionId(draft.divisionId);
    setProjectTitle(draft.projectTitle);
    setDescription(draft.description);
    setRequirements(draft.requirements);
    setTimeline(draft.timeline);
    setDraftFiles(draft.attachments);
    setCreatedRef(null);
    setDraftSavedMsg(null);
    setFormError(null);
    setTab('new');
  };

  const handleSaveAsDraft = () => {
    if (!projectTitle.trim() && !description.trim()) {
      setFormError('Add a title or short description before saving a draft.');
      return;
    }
    setFormError(null);
    onSaveDraft({
      id: editingDraftId,
      divisionId,
      projectTitle: projectTitle.trim() || 'Untitled request draft',
      description: description.trim(),
      requirements,
      timeline: timeline.trim() || 'Flexible',
      attachments: draftFiles,
    });
    setDraftSavedMsg('Draft saved locally. Resume or submit anytime from Drafts.');
    resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) {
      setFormError('Enter a concise title for your project request.');
      return;
    }
    if (description.trim().length < 20) {
      setFormError('Provide a short project description (at least 20 characters).');
      return;
    }

    setFormError(null);
    setDraftSavedMsg(null);
    setSubmitting(true);
    try {
      const created = await onSubmitRequest(
        {
          divisionId,
          projectTitle: projectTitle.trim(),
          description: description.trim(),
          requirements,
          timeline: timeline.trim() || 'Flexible',
          attachments: draftFiles,
        },
        editingDraftId
      );
      setCreatedRef(created.referenceCode);
      resetForm();
    } catch {
      setFormError('Unable to submit your request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-vex-fade">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Requests
        </h1>
        <p className="text-xs text-[#A8A294] mt-1">
          Save drafts, submit enquiries, review quotes, and request revisions.
        </p>
      </div>

      <SampleDataBanner compact />

      <div
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820]"
        role="tablist"
        aria-label="Service requests view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          onClick={() => {
            setTab('history');
            setCreatedRef(null);
            setDraftSavedMsg(null);
          }}
          className={`min-h-[44px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'history'
              ? 'bg-[#D4AF37] text-[#050505]'
              : 'text-[#A8A294] hover:text-[#FFFFFF]'
          }`}
        >
          History ({requests.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'drafts'}
          onClick={() => {
            setTab('drafts');
            setCreatedRef(null);
            setDraftSavedMsg(null);
          }}
          className={`min-h-[44px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'drafts'
              ? 'bg-[#D4AF37] text-[#050505]'
              : 'text-[#A8A294] hover:text-[#FFFFFF]'
          }`}
        >
          Drafts ({drafts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'new'}
          onClick={() => {
            setTab('new');
            setCreatedRef(null);
          }}
          className={`min-h-[44px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'new'
              ? 'bg-[#D4AF37] text-[#050505]'
              : 'text-[#A8A294] hover:text-[#FFFFFF]'
          }`}
        >
          New request
        </button>
      </div>

      {/* HISTORY TAB */}
      {tab === 'history' && (
        <>
          {viewState === 'loading' && <SkeletonCardList count={3} />}
          {viewState === 'error' && (
            <ErrorStateView
              title="Could not load requests"
              description="Request history is currently unavailable. Please retry."
              onRetry={onRetry}
            />
          )}
          {(viewState === 'empty' ||
            (viewState === 'default' && requests.length === 0)) && (
            <EmptyStateView
              title="No requests yet"
              description="Start a new project enquiry or draft scope whenever you are ready."
              actionLabel="New request"
              onAction={() => setTab('new')}
            />
          )}
          {viewState === 'default' && requests.length > 0 && (
            <div className="space-y-3">
              {requests.map((req) => {
                const activeIdx = stepIndexForStatus(req.status);
                const linkedQuote = req.linkedQuoteId
                  ? quotes.find((q) => q.id === req.linkedQuoteId)
                  : undefined;

                return (
                  <div
                    key={req.id}
                    className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#A8A294] tabular-nums">
                        {req.referenceCode} · {req.updatedAt}
                      </span>
                      <RequestStatusLabel status={req.status} />
                    </div>

                    <div>
                      <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF] leading-snug">
                        {req.projectTitle}
                      </h2>
                      <p className="text-[11px] text-[#F0D57A] mt-0.5">
                        {req.divisionName} · {req.timeline}
                      </p>
                    </div>

                    {/* Request Progress Stepper */}
                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {PROGRESS_STEPS.map((label, idx) => {
                        const reached = idx <= activeIdx;
                        return (
                          <div key={label} className="space-y-1">
                            <div
                              className={`h-1 rounded-full ${
                                reached ? 'bg-[#D4AF37]' : 'bg-[#2B2820]'
                              }`}
                            />
                            <p
                              className={`text-[10px] truncate ${
                                reached ? 'text-[#E4E2DC] font-medium' : 'text-[#7A7568]'
                              }`}
                            >
                              {label}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-xs leading-relaxed text-[#A8A294]">
                      {req.description}
                    </p>

                    {req.requirements.length > 0 && (
                      <p className="text-[11px] text-[#E4E2DC]">
                        Scope: {req.requirements.join(' · ')}
                      </p>
                    )}

                    {/* Linked Quotation & Proposal Controls */}
                    {linkedQuote && (
                      <div className="rounded-xl bg-[#0D0D0D] border border-[#2B2820] p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-[11px] text-[#F0D57A] tabular-nums">
                              Proposal {linkedQuote.referenceCode} · {linkedQuote.status}
                            </p>
                            <p className="text-sm font-semibold text-[#FFFFFF] tabular-nums">
                              {formatKes(linkedQuote.totalKes)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={onOpenBillingQuotes}
                            className="min-h-[44px] px-2 -mr-2 inline-flex items-center text-[11px] font-medium text-[#E5C76B] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            View quote
                          </button>
                        </div>

                        {linkedQuote.revisionHistory.length > 0 && (
                          <div className="pt-1 border-t border-[#2B2820] space-y-1">
                            <p className="text-[10.5px] font-medium text-[#A8A294]">
                              Revision history ({linkedQuote.revisionHistory.length})
                            </p>
                            {linkedQuote.revisionHistory.slice(0, 2).map((rev) => (
                              <p
                                key={rev.id}
                                className="text-[11px] text-[#FDE68A] leading-snug"
                              >
                                {rev.createdAt}: {rev.note}
                              </p>
                            ))}
                          </div>
                        )}

                        {(linkedQuote.status === 'Pending' ||
                          linkedQuote.status === 'Revision Requested') && (
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => onAcceptQuote(linkedQuote.id)}
                              className="min-h-[44px] px-2 rounded-lg bg-[#10B981] text-[#050505] text-[11px] font-semibold hover:bg-[#34D399] cursor-pointer whitespace-nowrap"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setModalQuote({ quote: linkedQuote, mode: 'revise' });
                                setModalNote('');
                              }}
                              className="min-h-[44px] px-2 rounded-lg bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-[11px] font-medium hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
                            >
                              Revise
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setModalQuote({ quote: linkedQuote, mode: 'decline' });
                                setModalNote('');
                              }}
                              className="min-h-[44px] px-2 rounded-lg bg-[#141414] border border-[#2B2820] text-[#FCA5A5] text-[11px] font-medium hover:border-[#F87171]/40 cursor-pointer whitespace-nowrap"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <AttachmentPanel
                      title="Attachments"
                      scopeType="request"
                      scopeId={req.id}
                      uploadedBy={uploadedBy}
                      files={req.attachments}
                      onUpload={(doc) => onUploadRequestFile(req.id, doc)}
                      onRemove={(docId) => onRemoveRequestFile(req.id, docId)}
                      compact
                    />

                    <WhatsAppRefButton
                      referenceCode={req.referenceCode}
                      contextTitle={req.projectTitle}
                      label={`Ask on WhatsApp (${req.referenceCode})`}
                      className="w-full justify-center"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* DRAFTS TAB */}
      {tab === 'drafts' && (
        <section className="space-y-3">
          {drafts.length === 0 ? (
            <EmptyStateView
              title="No saved drafts"
              description="Save partially completed service enquiries anytime and come back when your scope is ready."
              actionLabel="Start a draft"
              onAction={() => {
                resetForm();
                setTab('new');
              }}
            />
          ) : (
            drafts.map((draft) => {
              const div = divisions.find((d) => d.id === draft.divisionId);
              return (
                <div
                  key={draft.id}
                  className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] text-[#A8A294]">
                      Draft · {draft.savedAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label={`Delete draft ${draft.projectTitle}`}
                      className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 rounded-lg flex items-center justify-center text-[#A8A294] hover:text-[#F87171] hover:bg-[#F87171]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h2 className="text-[15px] font-semibold text-[#FFFFFF]">
                    {draft.projectTitle}
                  </h2>
                  <p className="text-[11px] text-[#F0D57A]">
                    {div?.shortTitle ?? 'VEXNOVA LABS'} · {draft.timeline}
                  </p>
                  {draft.description && (
                    <p className="text-xs text-[#A8A294] line-clamp-2">
                      {draft.description}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => handleResumeDraft(draft)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF37]/45 cursor-pointer"
                  >
                    <FileEdit className="w-3.5 h-3.5 text-[#F0D57A]" />
                    <span>Edit & submit draft</span>
                  </button>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* NEW REQUEST TAB */}
      {tab === 'new' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {createdRef && (
            <div className="rounded-2xl bg-[#10B981]/10 border border-[#10B981]/25 p-4 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#10B981]">
                  Request {createdRef} submitted
                </p>
                <p className="text-[11px] text-[#E4E2DC] leading-relaxed">
                  Saved in local preview history. Follow progress or review quotes anytime.
                </p>
              </div>
            </div>
          )}

          {draftSavedMsg && (
            <div className="rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 p-3.5 flex items-start justify-between gap-2 text-xs text-[#F8E9B0]">
              <span>{draftSavedMsg}</span>
              <button
                type="button"
                onClick={() => setTab('drafts')}
                className="underline font-medium shrink-0 cursor-pointer"
              >
                View drafts
              </button>
            </div>
          )}

          {editingDraftId && (
            <div className="flex items-center justify-between text-[11px] text-[#F0D57A]">
              <span>Editing saved draft</span>
              <button
                type="button"
                onClick={resetForm}
                className="underline cursor-pointer"
              >
                Start blank
              </button>
            </div>
          )}

          <div>
            <label
              htmlFor="req-division"
              className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
            >
              VEXNOVA LABS division
            </label>
            <select
              id="req-division"
              value={divisionId}
              onChange={(e) => setDivisionId(e.target.value as ServiceDivisionId)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-[13px] focus:outline-none focus:border-[#D4AF37]"
            >
              {divisions.map((div) => (
                <option key={div.id} value={div.id} className="bg-[#0D0D0D]">
                  {div.indexNumber}. {div.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="req-title"
              className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
            >
              Project title
            </label>
            <input
              id="req-title"
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. Customer Portal Phase 2"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label
              htmlFor="req-desc"
              className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
            >
              Description & business objective
            </label>
            <textarea
              id="req-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline the workflow, users, and outcome you want delivered."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] leading-relaxed focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="req-timeline"
              className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
            >
              Preferred timeline
            </label>
            <input
              id="req-timeline"
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              placeholder="e.g. 6–8 weeks or Q2 2027"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label
              htmlFor="req-item"
              className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
            >
              Key requirements
            </label>
            <div className="flex gap-2">
              <input
                id="req-item"
                type="text"
                value={reqInput}
                onChange={(e) => setReqInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddRequirement();
                  }
                }}
                placeholder="Add requirement..."
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[13px] focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                onClick={handleAddRequirement}
                aria-label="Add requirement"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#2B2820] flex items-center justify-center text-[#FFFFFF] hover:border-[#D4AF37]/45 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {requirements.length > 0 && (
              <div className="mt-2 divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
                {requirements.map((item) => (
                  <div
                    key={item}
                    className="py-2 flex items-center justify-between gap-2 text-xs text-[#E4E2DC]"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setRequirements((prev) => prev.filter((r) => r !== item))
                      }
                      aria-label={`Remove ${item}`}
                      className="min-w-[44px] min-h-[44px] -my-2 -mr-2 rounded-lg flex items-center justify-center text-[#A8A294] hover:text-[#F87171] hover:bg-[#F87171]/10 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <AttachmentPanel
            title="Brief & reference files"
            scopeType="request"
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

          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button
              type="button"
              onClick={handleSaveAsDraft}
              className="min-h-[48px] px-4 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-4 h-4 text-[#F0D57A]" />
              <span>Save draft</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] px-4 rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#B8962E] cursor-pointer disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit request</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Proposal Revision / Decline Modal */}
      {modalQuote && (
        <AccessibleSheetModal
          titleId="request-quote-modal-title"
          onClose={() => setModalQuote(null)}
        >
          <div className="flex items-center justify-between">
            <h2
              id="request-quote-modal-title"
              className="font-display text-[17px] font-semibold text-[#FFFFFF]"
            >
              {modalQuote.mode === 'revise'
                ? `Request revision · ${modalQuote.quote.referenceCode}`
                : `Decline ${modalQuote.quote.referenceCode}`}
            </h2>
            <button
              type="button"
              onClick={() => setModalQuote(null)}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-[#1C1C1A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#A8A294]">
            {modalQuote.mode === 'revise'
              ? 'Your note stays attached to this quote’s revision history so prior terms are preserved.'
              : 'Optionally share a short reason for declining this proposal.'}
          </p>
          <div className="space-y-1.5">
            <label
              htmlFor="request-quote-modal-note"
              className="block text-xs font-medium text-[#E4E2DC]"
            >
              {modalQuote.mode === 'revise' ? 'Revision details' : 'Reason (optional)'}
            </label>
            <textarea
              id="request-quote-modal-note"
              rows={3}
              maxLength={500}
              value={modalNote}
              onChange={(e) => setModalNote(e.target.value)}
              placeholder={
                modalQuote.mode === 'revise'
                  ? 'e.g. Split into two milestones or adjust scope...'
                  : 'Optional note...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[13px] text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>
          <button
            type="button"
            disabled={modalQuote.mode === 'revise' && !modalNote.trim()}
            onClick={() => {
              if (modalQuote.mode === 'revise') {
                onRequestQuoteRevision(modalQuote.quote.id, modalNote.trim());
              } else {
                onDeclineQuote(modalQuote.quote.id, modalNote.trim());
              }
              setModalQuote(null);
            }}
            className={`w-full min-h-[46px] rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50 ${
              modalQuote.mode === 'revise'
                ? 'bg-[#D4AF37] text-[#050505] hover:bg-[#B8962E]'
                : 'bg-[#F87171] text-[#050505] hover:bg-[#FCA5A5]'
            }`}
          >
            {modalQuote.mode === 'revise' ? 'Send revision note' : 'Decline proposal'}
          </button>
        </AccessibleSheetModal>
      )}
    </div>
  );
}
