import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import type {
  ProjectStatus,
  RequestStatus,
  TicketPriority,
  TicketStatus,
} from '../domain/models';

export function VexnovaLogoMark({ size = 28 }: { size?: number }) {
  return (
    <img
      src="/assets/aistudio/vexnova-oauth-logo-120_cb67dea2.png"
      alt="VEXNOVA LABS logo"
      width={size}
      height={size}
      className="shrink-0 rounded-[8px] object-cover border border-white/[0.12] bg-black"
    />
  );
}

export function AvatarImage({
  src,
  alt,
  size = 40,
}: {
  src: string | null;
  alt: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-full bg-[#1C1C1A] border border-white/10 flex items-center justify-center text-[#A8A294] shrink-0"
        aria-label={alt}
      >
        <User className="w-4 h-4" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className="rounded-full object-cover object-top border border-white/12 shrink-0 bg-[#141414]"
    />
  );
}

export function SampleDataBanner({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 text-[#9E9788] ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
      role="note"
    >
      <Eye className="w-3.5 h-3.5 shrink-0 text-[#F0D57A]" />
      <span>Sample preview data · Not live customer records</span>
    </div>
  );
}

export function ProgressBar({
  percent,
  accent = 'violet',
}: {
  percent: number;
  accent?: 'violet' | 'cobalt' | 'emerald';
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const fillClass =
    accent === 'emerald'
      ? 'bg-[#34D399]'
      : accent === 'cobalt'
      ? 'bg-[#C59B27]'
      : 'bg-gradient-to-r from-[#D4AF37] to-[#C59B27]';

  return (
    <div
      className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${fillClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function ProjectStatusLabel({ status }: { status: ProjectStatus }) {
  const config: Record<
    ProjectStatus,
    { color: string; icon: React.ReactNode }
  > = {
    Active: {
      color: 'text-[#E5C76B]',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
    },
    'In Review': {
      color: 'text-[#FBBF24]',
      icon: <Eye className="w-3.5 h-3.5 shrink-0" />,
    },
    Planning: {
      color: 'text-[#F0D57A]',
      icon: <Sparkles className="w-3.5 h-3.5 shrink-0" />,
    },
    Completed: {
      color: 'text-[#34D399]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
  };
  const { color, icon } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${color}`}>
      {icon}
      <span>{status}</span>
    </span>
  );
}

export function RequestStatusLabel({ status }: { status: RequestStatus }) {
  const colorMap: Record<RequestStatus, string> = {
    Draft: 'text-[#A8A294]',
    Submitted: 'text-[#E4E2DC]',
    'Under Review': 'text-[#FBBF24]',
    Scoped: 'text-[#E5C76B]',
    Quoted: 'text-[#F0D57A]',
    'Revision Requested': 'text-[#FBBF24]',
    Accepted: 'text-[#10B981]',
    Scheduled: 'text-[#34D399]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${colorMap[status]}`}>
      {status === 'Accepted' || status === 'Scheduled' ? (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Clock className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{status}</span>
    </span>
  );
}

export function TicketPriorityLabel({ priority }: { priority: TicketPriority }) {
  const colorMap: Record<TicketPriority, string> = {
    Standard: 'text-[#A8A294]',
    High: 'text-[#FBBF24]',
    Critical: 'text-[#F87171]',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${colorMap[priority]}`}>
      {priority !== 'Standard' && <ShieldAlert className="w-3.5 h-3.5 shrink-0" />}
      <span>{priority} priority</span>
    </span>
  );
}

export function TicketStatusLabel({ status }: { status: TicketStatus }) {
  const colorMap: Record<TicketStatus, string> = {
    Open: 'text-[#F0D57A]',
    'In Progress': 'text-[#E5C76B]',
    Resolved: 'text-[#34D399]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${colorMap[status]}`}>
      {status === 'Resolved' ? (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Clock className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{status}</span>
    </span>
  );
}

export function SkeletonCardList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-[#141414] border border-white/[0.06] p-4 space-y-3"
        >
          <div className="h-3 w-24 rounded skeleton-shimmer" />
          <div className="h-4 w-3/4 rounded skeleton-shimmer" />
          <div className="h-3 w-full rounded skeleton-shimmer" />
          <div className="h-1.5 w-full rounded-full skeleton-shimmer mt-2" />
        </div>
      ))}
    </div>
  );
}

export function EmptyStateView({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-[#141414] border border-[#2B2820] px-6 py-10 text-center flex flex-col items-center animate-vex-fade">
      <div className="w-11 h-11 rounded-full bg-white/[0.05] flex items-center justify-center text-[#A8A294] mb-4">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="text-[15px] font-semibold text-[#FFFFFF] mb-1.5">{title}</h3>
      <p className="text-xs leading-relaxed text-[#A8A294] max-w-[260px] mb-5">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="min-h-[44px] px-5 rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium hover:bg-[#B8962E] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorStateView({
  title = 'Unable to load records',
  description = 'A connection issue prevented this view from updating. Please try again.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div
      className="rounded-2xl bg-[#141414] border border-[#F87171]/25 px-6 py-9 text-center flex flex-col items-center animate-vex-fade"
      role="alert"
    >
      <div className="w-11 h-11 rounded-full bg-[#F87171]/10 flex items-center justify-center text-[#F87171] mb-4">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h3 className="text-[15px] font-semibold text-[#FFFFFF] mb-1.5">{title}</h3>
      <p className="text-xs leading-relaxed text-[#A8A294] max-w-[270px] mb-5">
        {description}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-[44px] px-5 rounded-xl bg-[#1C1C1A] border border-[#2B2820] text-[#FFFFFF] text-sm font-medium hover:border-white/[0.2] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <RefreshCw className="w-4 h-4" />
        <span>Try again</span>
      </button>
    </div>
  );
}
