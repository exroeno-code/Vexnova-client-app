import React, { useEffect, useRef, useState } from 'react';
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
import { AccessibleSheetModal } from './VexnovaUI';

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
      className={`min-h-[44px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] inline-flex items-center justify-center gap-1.5 hover:border-[#10B981]/50 transition-colors whitespace-nowrap shrink-0 ${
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
  const uploadTimerRef = useRef<number | null>(null);
  const [uploadingName, setUploadingName] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (uploadTimerRef.current !== null) {
        window.clearTimeout(uploadTimerRef.current);
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setUploadingName(picked.name);
    uploadTimerRef.current = window.setTimeout(() => {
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
      uploadTimerRef.current = null;
      if (inputRef.current) inputRef.current.value = '';
    }, 550);
  };

  return (
    <section className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="flex items-center justify-between gap-2">
        <h3
          className={`font-display font-semibold text-[#FFFFFF] ${
            compact ? 'text-[12.5px]' : 'text-[14px]'
          }`}
        >
          {title}
        </h3>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploadingName !== null}
          className="min-h-[36px] px-3 rounded-lg bg-[#141414] border border-[#2B2820] text-[11px] font-medium text-[#FFFFFF] inline-flex items-center gap-1.5 hover:border-white/[0.2] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
        >
          {uploadingName ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F0D57A]" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5 text-[#F0D57A]" />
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
        <p className="text-[11px] text-[#7A7568] py-2 border-t border-b border-[#2B2820]">
          No files attached yet. Upload specs, screenshots, or briefs.
        </p>
      ) : (
        <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
          {files.map((doc) => (
            <div
              key={doc.id}
              className="py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-[#F0D57A] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#FFFFFF] truncate">
                    {doc.fileName}
                  </p>
                  <p className="text-[10.5px] text-[#A8A294] tabular-nums truncate">
                    {doc.sizeLabel} · {doc.uploadedAt} · {doc.uploadedBy}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => downloadDocumentSample(doc)}
                  aria-label={`Download ${doc.fileName}`}
                  className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#E4E2DC] hover:bg-white/[0.06] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(doc.id)}
                    aria-label={`Remove ${doc.fileName}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#A8A294] hover:text-[#F87171] hover:bg-[#F87171]/10 cursor-pointer"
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
          <p className="text-[11px] text-[#E4E2DC] leading-relaxed">
            “{existingRating.comment}”
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#0D0D0D] border border-[#2B2820] p-3.5 space-y-2.5">
      <p className="text-xs font-medium text-[#FFFFFF]">{prompt}</p>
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
                  filled ? 'fill-[#FBBF24] text-[#FBBF24]' : 'text-[#4F4A3D]'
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
            aria-label="Optional rating feedback"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional short feedback..."
            className="w-full min-h-[44px] px-3 rounded-lg bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37]"
          />
          <button
            type="button"
            onClick={() => onSubmit(stars, comment.trim())}
            className="min-h-[38px] px-4 rounded-lg bg-[#D4AF37] text-[#050505] text-xs font-medium hover:bg-[#B8962E] cursor-pointer"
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
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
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
      submitTimerRef.current = null;
    }, 450);
  };

  return (
    <AccessibleSheetModal
      titleId="book-meeting-title"
      onClose={onClose}
      disableClose={submitting}
      maxHeightClass="max-h-[88vh]"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2
            id="book-meeting-title"
            className="font-display text-[18px] font-semibold text-[#FFFFFF]"
          >
            Book a meeting
          </h2>
          <p className="text-xs text-[#A8A294]">
            With {leadName} · {projectCode ? `${projectCode} · ` : ''}{projectTitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close"
          className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-white/[0.06] cursor-pointer disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

        <form onSubmit={handleBook} className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#E4E2DC]">Select day</p>
            <div className="grid grid-cols-2 gap-2">
              {dateOptions.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setDateLabel(day)}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    dateLabel === day
                      ? 'bg-[#D4AF37] border-[#D4AF37] text-[#050505]'
                      : 'bg-[#141414] border-[#2B2820] text-[#E4E2DC] hover:border-white/[0.2]'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#E4E2DC]">Select time</p>
            <div className="grid grid-cols-2 gap-2">
              {slotOptions.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`min-h-[40px] px-3 rounded-xl font-mono text-xs tabular-nums border transition-colors cursor-pointer ${
                    timeSlot === slot
                      ? 'bg-[#C59B27] border-[#C59B27] text-[#050505]'
                      : 'bg-[#141414] border-[#2B2820] text-[#E4E2DC] hover:border-white/[0.2]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="meeting-topic"
              className="text-xs font-medium text-[#E4E2DC]"
            >
              Agenda note (optional)
            </label>
            <input
              id="meeting-topic"
              type="text"
              maxLength={200}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Review milestone sign-off"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#B8962E] cursor-pointer disabled:opacity-70"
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

        <div className="pt-3 border-t border-[#2B2820] space-y-2">
          <p className="text-[11px] text-[#A8A294]">Or book externally / message directly</p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={VEXNOVA_BRAND.bookingExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] inline-flex items-center justify-center gap-1.5 hover:border-white/[0.2] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#E5C76B]" />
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
    </AccessibleSheetModal>
  );
}
