import React, { useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  MessageCircle,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  DocumentReference,
  LeadMeeting,
  ServiceRating,
} from '../domain/models';
import { VEXNOVA_BRAND } from '../data/sampleData';
import {
  buildWhatsAppRefHref,
  downloadDocumentSample,
  formatFileSize,
} from '../lib/clientHelpers';

/** Reference-linked WhatsApp shortcut button */
export function WhatsAppRefButton({
  referenceCode,
  title,
  contextTitle,
  topic,
  label = 'WhatsApp',
  fullWidth = false,
  className = '',
}: {
  referenceCode?: string;
  title?: string;
  contextTitle?: string;
  topic?: string;
  label?: string;
  fullWidth?: boolean;
  className?: string;
}) {
  const resolvedTitle = title ?? contextTitle;
  const href = buildWhatsAppRefHref({ referenceCode, title: resolvedTitle, topic });
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`min-h-[44px] px-3.5 rounded-xl bg-[#17171A] border border-[#27272A] text-xs font-medium text-[#FAFAFA] inline-flex items-center justify-center gap-1.5 hover:border-[#10B981]/50 transition-colors whitespace-nowrap shrink-0 ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      <MessageCircle className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
      <span>{label}</span>
    </a>
  );
}

/** Reusable file attachment upload & download list for Projects, Requests, and Tickets */
export function AttachmentPanel({
  title = 'Files & attachments',
  scopeType,
  scopeId,
  uploadedBy,
  files,
  onUpload,
  onRemove,
  compact = false,
}: {
  title?: string;
  scopeType: 'project' | 'request' | 'ticket';
  scopeId: string;
  uploadedBy: string;
  files: DocumentReference[];
  onUpload: (doc: DocumentReference) => void;
  onRemove?: (docId: string) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingName, setUploadingName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setUploadingName(picked.name);
    window.setTimeout(() => {
      const doc: DocumentReference = {
        id: `doc-${Date.now()}`,
        scopeType,
        scopeId,
        fileName: picked.name,
        category: 'Attachment',
        sizeLabel: formatFileSize(picked.size || 24576),
        uploadedAt: 'Just now',
        uploadedBy,
      };
      onUpload(doc);
      setUploadingName(null);
      if (inputRef.current) inputRef.current.value = '';
    }, 550);
  };

  return (
    <section className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="flex items-center justify-between gap-2">
        <h3
          className={`font-display font-semibold text-[#FAFAFA] ${
            compact ? 'text-[12.5px]' : 'text-[14px]'
          }`}
        >
          {title}
        </h3>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploadingName !== null}
          className="min-h-[36px] px-3 rounded-lg bg-[#17171A] border border-[#27272A] text-[11px] font-medium text-[#FAFAFA] inline-flex items-center gap-1.5 hover:border-white/[0.2] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
        >
          {uploadingName ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A78BFA]" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Upload file</span>
            </>
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
          aria-label="Upload attachment"
        />
      </div>

      {files.length === 0 && !uploadingName ? (
        <p className="text-[11px] text-[#71717A] py-2 border-t border-b border-[#27272A]">
          No files attached yet. Upload specs, screenshots, or briefs.
        </p>
      ) : (
        <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A]">
          {files.map((doc) => (
            <div
              key={doc.id}
              className="py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#FAFAFA] truncate">
                    {doc.fileName}
                  </p>
                  <p className="text-[10.5px] text-[#A1A1AA] tabular-nums truncate">
                    {doc.sizeLabel} · {doc.uploadedAt} · {doc.uploadedBy}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => downloadDocumentSample(doc)}
                  aria-label={`Download ${doc.fileName}`}
                  className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#D4D4D8] hover:bg-white/[0.06] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(doc.id)}
                    aria-label={`Remove ${doc.fileName}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-[#F87171] hover:bg-[#F87171]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** Inline 1–5 star rating card shown on resolved tickets and approved milestones */
export function ServiceRatingCard({
  prompt,
  existingRating,
  onSubmit,
}: {
  prompt: string;
  existingRating?: ServiceRating;
  onSubmit: (stars: number, comment: string) => void;
}) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  if (existingRating) {
    return (
      <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 p-3 space-y-1">
        <div className="flex items-center gap-2 text-xs text-[#10B981] font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span className="tabular-nums">
            Rated {existingRating.stars}/5 · {existingRating.submittedAt}
          </span>
        </div>
        {existingRating.comment && (
          <p className="text-[11px] text-[#D4D4D8] leading-relaxed">
            “{existingRating.comment}”
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#121214] border border-[#27272A] p-3.5 space-y-2.5">
      <p className="text-xs font-medium text-[#FAFAFA]">{prompt}</p>
      <div className="flex items-center gap-1" role="group" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((value) => {
          const filled = value <= stars;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setStars(value)}
              aria-label={`Rate ${value} out of 5`}
              className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center hover:bg-white/[0.06] cursor-pointer"
            >
              <Star
                className={`w-5 h-5 transition-colors ${
                  filled ? 'fill-[#FBBF24] text-[#FBBF24]' : 'text-[#52525B]'
                }`}
              />
            </button>
          );
        })}
      </div>
      {stars > 0 && (
        <div className="space-y-2">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional short feedback..."
            className="w-full min-h-[40px] px-3 rounded-lg bg-[#17171A] border border-[#27272A] text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#7C3AED]"
          />
          <button
            type="button"
            onClick={() => onSubmit(stars, comment.trim())}
            className="min-h-[38px] px-4 rounded-lg bg-[#7C3AED] text-white text-xs font-medium hover:bg-[#6D28D9] cursor-pointer"
          >
            Submit rating
          </button>
        </div>
      )}
    </div>
  );
}

/** Dual-mode booking sheet: in-app date/time slot picker + external link & WhatsApp */
export function BookMeetingSheet({
  projectId,
  projectCode,
  projectTitle,
  leadName,
  onClose,
  onConfirm,
}: {
  projectId?: string;
  projectCode?: string;
  projectTitle: string;
  leadName: string;
  onClose: () => void;
  onConfirm: (meeting: Omit<LeadMeeting, 'id' | 'status' | 'createdAt'>) => void;
}) {
  const dateOptions = ['Mon, Dec 28', 'Tue, Dec 29', 'Wed, Dec 30', 'Mon, Jan 04'];
  const slotOptions = ['09:30 EAT', '11:00 EAT', '14:30 EAT', '16:00 EAT'];

  const [dateLabel, setDateLabel] = useState(dateOptions[1]);
  const [timeSlot, setTimeSlot] = useState(slotOptions[1]);
  const [topic, setTopic] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    window.setTimeout(() => {
      onConfirm({
        projectId,
        projectCode,
        projectTitle,
        leadName,
        dateLabel,
        timeSlot,
        topic: topic.trim() || `Project sync for ${projectTitle}`,
      });
      setSubmitting(false);
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[420px] rounded-t-3xl sm:rounded-3xl bg-[#121214] border border-[#27272A] p-5 space-y-4 animate-vex-sheet max-h-[88vh] overflow-y-auto vex-scroll">
        <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[18px] font-semibold text-[#FAFAFA]">
              Book a meeting
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              With {leadName} · {projectCode ? `${projectCode} · ` : ''}{projectTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A1A1AA] hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleBook} className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#D4D4D8]">Select day</p>
            <div className="grid grid-cols-2 gap-2">
              {dateOptions.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setDateLabel(day)}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    dateLabel === day
                      ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                      : 'bg-[#17171A] border-[#27272A] text-[#D4D4D8] hover:border-white/[0.2]'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#D4D4D8]">Select time</p>
            <div className="grid grid-cols-2 gap-2">
              {slotOptions.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`min-h-[40px] px-3 rounded-xl font-mono text-xs tabular-nums border transition-colors cursor-pointer ${
                    timeSlot === slot
                      ? 'bg-[#2563EB] border-[#2563EB] text-white'
                      : 'bg-[#17171A] border-[#27272A] text-[#D4D4D8] hover:border-white/[0.2]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Agenda note (optional)
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Review milestone sign-off"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#17171A] border border-[#27272A] text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-xl bg-[#7C3AED] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#6D28D9] cursor-pointer disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Requesting slot...</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Request {dateLabel} · {timeSlot}</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-3 border-t border-[#27272A] space-y-2">
          <p className="text-[11px] text-[#A1A1AA]">Or book externally / message directly</p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={VEXNOVA_BRAND.bookingExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-3 rounded-xl bg-[#17171A] border border-[#27272A] text-xs font-medium text-[#FAFAFA] inline-flex items-center justify-center gap-1.5 hover:border-white/[0.2] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>External link</span>
            </a>
            <WhatsAppRefButton
              referenceCode={projectCode}
              title={projectTitle}
              topic="I'd like to schedule a call with the project lead."
              label="WhatsApp"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
