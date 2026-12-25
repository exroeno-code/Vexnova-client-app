import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import type {
  DataViewState,
  NewServiceRequestInput,
  ServiceDivision,
  ServiceDivisionId,
  ServiceRequest,
} from '../domain/models';
import {
  EmptyStateView,
  ErrorStateView,
  RequestStatusLabel,
  SampleDataBanner,
  SkeletonCardList,
} from '../components/VexnovaUI';

type RequestTab = 'history' | 'new';

interface RequestsScreenProps {
  requests: ServiceRequest[];
  divisions: ServiceDivision[];
  viewState: DataViewState;
  initialMode?: RequestTab;
  preselectedDivisionId?: ServiceDivisionId;
  onRetry: () => void;
  onSubmitRequest: (input: NewServiceRequestInput) => Promise<ServiceRequest>;
  onConsumePreselect: () => void;
}

export function RequestsScreen({
  requests,
  divisions,
  viewState,
  initialMode = 'history',
  preselectedDivisionId,
  onRetry,
  onSubmitRequest,
  onConsumePreselect,
}: RequestsScreenProps) {
  const [tab, setTab] = useState<RequestTab>(initialMode);
  const [divisionId, setDivisionId] = useState<ServiceDivisionId>(
    preselectedDivisionId ?? 'software-engineering'
  );
  const [projectTitle, setProjectTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeline, setTimeline] = useState('Q1–Q2 2027');
  const [reqInput, setReqInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedDivisionId) {
      setDivisionId(preselectedDivisionId);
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

  const handleRemoveRequirement = (value: string) => {
    setRequirements((prev) => prev.filter((item) => item !== value));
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
    setSubmitting(true);
    try {
      const created = await onSubmitRequest({
        divisionId,
        projectTitle: projectTitle.trim(),
        description: description.trim(),
        requirements,
        timeline: timeline.trim() || 'Flexible',
      });
      setCreatedRef(created.referenceCode);
      setProjectTitle('');
      setDescription('');
      setRequirements([]);
      setReqInput('');
    } catch {
      setFormError('Unable to submit your request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-vex-fade">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#F3F4F8] tracking-[-0.02em]">
          Requests
        </h1>
        <p className="text-xs text-[#848B9F] mt-1">
          Submit new engagements and monitor scoping progress.
        </p>
      </div>

      <SampleDataBanner compact />

      {/* Segmented Switch */}
      <div
        className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#151821] border border-white/[0.06]"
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
          }}
          className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'history'
              ? 'bg-[#7C6AE6] text-white'
              : 'text-[#9AA0B2] hover:text-[#F3F4F8]'
          }`}
        >
          Request history
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'new'}
          onClick={() => {
            setTab('new');
            setCreatedRef(null);
          }}
          className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'new'
              ? 'bg-[#7C6AE6] text-white'
              : 'text-[#9AA0B2] hover:text-[#F3F4F8]'
          }`}
        >
          New request
        </button>
      </div>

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
              title="No service requests yet"
              description="Start a new engagement by describing your goals and choosing a VEXNOVA division."
              actionLabel="Submit request"
              onAction={() => setTab('new')}
            />
          )}
          {viewState === 'default' && requests.length > 0 && (
            <div className="space-y-3">
              {requests.map((req) => (
                <article
                  key={req.id}
                  className="rounded-2xl bg-[#151821] border border-white/[0.08] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#848B9F] tabular-nums">
                      {req.referenceCode} · {req.createdAt}
                    </span>
                    <RequestStatusLabel status={req.status} />
                  </div>
                  <h2 className="font-display text-[15px] font-semibold text-[#F3F4F8] leading-snug">
                    {req.projectTitle}
                  </h2>
                  <p className="text-[11px] text-[#9E8FF5]">{req.divisionName}</p>
                  <p className="text-xs leading-relaxed text-[#9AA0B2]">
                    {req.description}
                  </p>
                  {req.requirements.length > 0 && (
                    <p className="text-[11px] text-[#848B9F] pt-1 border-t border-white/[0.06]">
                      Requirements: {req.requirements.join(' · ')}
                    </p>
                  )}
                  <p className="text-[11px] text-[#848B9F] tabular-nums">
                    Target timeline: {req.timeline}
                  </p>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'new' && createdRef && (
        <div className="rounded-2xl bg-[#151821] border border-[#34D399]/25 p-6 text-center space-y-3 animate-vex-fade">
          <div className="w-11 h-11 rounded-full bg-[#34D399]/12 flex items-center justify-center text-[#34D399] mx-auto">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h2 className="font-display text-[18px] font-semibold text-[#F3F4F8]">
            Request recorded
          </h2>
          <p className="text-xs leading-relaxed text-[#9AA0B2]">
            Reference{' '}
            <span className="font-mono text-[#F3F4F8] tabular-nums">
              {createdRef}
            </span>{' '}
            has been added to your local preview history. In production, this will notify your VEXNOVA LABS account lead via Supabase.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('history');
                setCreatedRef(null);
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#7C6AE6] text-white text-sm font-medium hover:bg-[#6D5BD6] cursor-pointer"
            >
              View request history
            </button>
            <button
              type="button"
              onClick={() => setCreatedRef(null)}
              className="w-full min-h-[44px] rounded-xl bg-white/[0.06] text-[#F3F4F8] text-sm font-medium hover:bg-white/[0.1] cursor-pointer"
            >
              Submit another
            </button>
          </div>
        </div>
      )}

      {tab === 'new' && !createdRef && (
        <form onSubmit={handleSubmit} className="space-y-4 animate-vex-fade">
          <div>
            <label
              htmlFor="req-division"
              className="block text-xs font-medium text-[#B4B9C9] mb-1.5"
            >
              VEXNOVA division
            </label>
            <select
              id="req-division"
              value={divisionId}
              onChange={(e) => setDivisionId(e.target.value as ServiceDivisionId)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] text-[13px] focus:outline-none focus:border-[#7C6AE6]"
            >
              {divisions.map((div) => (
                <option key={div.id} value={div.id} className="bg-[#151821]">
                  {div.indexNumber}. {div.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="req-title"
              className="block text-xs font-medium text-[#B4B9C9] mb-1.5"
            >
              Project title
            </label>
            <input
              id="req-title"
              type="text"
              value={projectTitle}
              onChange={(e) => {
                setProjectTitle(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g., Partner API security review"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] placeholder-[#6B7280] text-[13px] focus:outline-none focus:border-[#7C6AE6]"
            />
          </div>

          <div>
            <label
              htmlFor="req-desc"
              className="block text-xs font-medium text-[#B4B9C9] mb-1.5"
            >
              Project description
            </label>
            <textarea
              id="req-desc"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Outline the business objective, scope, and current systems involved."
              className="w-full px-3.5 py-3 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] placeholder-[#6B7280] text-[13px] leading-relaxed focus:outline-none focus:border-[#7C6AE6] resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="req-items"
              className="block text-xs font-medium text-[#B4B9C9] mb-1.5"
            >
              Key requirements
            </label>
            <div className="flex gap-2">
              <input
                id="req-items"
                type="text"
                value={reqInput}
                onChange={(e) => setReqInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddRequirement();
                  }
                }}
                placeholder="Add requirement and tap +"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] placeholder-[#6B7280] text-[13px] focus:outline-none focus:border-[#7C6AE6]"
              />
              <button
                type="button"
                onClick={handleAddRequirement}
                aria-label="Add requirement"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1C202B] border border-white/[0.12] text-[#F3F4F8] flex items-center justify-center hover:bg-[#252A38] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {requirements.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {requirements.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleRemoveRequirement(item)}
                    className="min-h-[32px] px-2.5 rounded-lg bg-[#1C202B] border border-white/[0.1] text-xs text-[#D1D5E2] inline-flex items-center gap-1.5 hover:border-[#F87171]/40 cursor-pointer"
                  >
                    <span>{item}</span>
                    <X className="w-3 h-3 text-[#848B9F]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="req-timeline"
              className="block text-xs font-medium text-[#B4B9C9] mb-1.5"
            >
              Preferred timeline
            </label>
            <input
              id="req-timeline"
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              placeholder="e.g., Q1 2027"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#151821] border border-white/[0.12] text-[#F3F4F8] placeholder-[#6B7280] text-[13px] focus:outline-none focus:border-[#7C6AE6]"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3 flex items-start gap-2 text-xs text-[#FCA5A5]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#7C6AE6] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#6D5BD6] active:scale-[0.99] transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting request...</span>
              </>
            ) : (
              <span>Submit service request</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
