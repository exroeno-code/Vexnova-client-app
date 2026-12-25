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
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="9"
        fill="#151821"
        stroke="rgba(255,255,255,0.12)"
      />
      <path
        d="M10.5 11.5L18 25.5L25.5 11.5H21.6L18 18.6L14.4 11.5H10.5Z"
        fill="#F3F4F8"
      />
      <path d="M18 18.6L21.6 11.5H25.5L18 25.5V18.6Z" fill="url(#vxFacet)" />
      <defs>
        <linearGradient
          id="vxFacet"
          x1="18"
          y1="11.5"
          x2="25.5"
          y2="25.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#9E8FF5" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
    </svg>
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
        className="rounded-full bg-[#1C202B] border border-white/10 flex items-center justify-center text-[#9AA0B2] shrink-0"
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
      className="rounded-full object-cover object-top border border-white/12 shrink-0 bg-[#151821]"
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
      className={`flex items-center gap-2 text-[#848B9F] ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
      role="note"
    >
      <Eye className="w-3.5 h-3.5 shrink-0 text-[#9E8FF5]" />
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
      ? 'bg-[#3B82F6]'
      : 'bg-gradient-to-r from-[#7C6AE6] to-[#3B82F6]';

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
      color: 'text-[#60A5FA]',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
    },
    'In Review': {
      color: 'text-[#FBBF24]',
      icon: <Eye className="w-3.5 h-3.5 shrink-0" />,
    },
    Planning: {
      color: 'text-[#9E8FF5]',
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
    Draft: 'text-[#A1A1AA]',
    Submitted: 'text-[#D4D4D8]',
    'Under Review': 'text-[#FBBF24]',
    Scoped: 'text-[#60A5FA]',
    Quoted: 'text-[#A78BFA]',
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
    Standard: 'text-[#9AA0B2]',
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
    Open: 'text-[#9E8FF5]',
    'In Progress': 'text-[#60A5FA]',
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
          className="rounded-2xl bg-[#151821] border border-white/[0.06] p-4 space-y-3"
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
    <div className="rounded-2xl bg-[#151821] border border-white/[0.08] px-6 py-10 text-center flex flex-col items-center animate-vex-fade">
      <div className="w-11 h-11 rounded-full bg-white/[0.05] flex items-center justify-center text-[#9AA0B2] mb-4">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="text-[15px] font-semibold text-[#F3F4F8] mb-1.5">{title}</h3>
      <p className="text-xs leading-relaxed text-[#848B9F] max-w-[260px] mb-5">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="min-h-[44px] px-5 rounded-xl bg-[#7C6AE6] text-white text-sm font-medium hover:bg-[#6D5BD6] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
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
      className="rounded-2xl bg-[#151821] border border-[#F87171]/25 px-6 py-9 text-center flex flex-col items-center animate-vex-fade"
      role="alert"
    >
      <div className="w-11 h-11 rounded-full bg-[#F87171]/10 flex items-center justify-center text-[#F87171] mb-4">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h3 className="text-[15px] font-semibold text-[#F3F4F8] mb-1.5">{title}</h3>
      <p className="text-xs leading-relaxed text-[#9AA0B2] max-w-[270px] mb-5">
        {description}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-[44px] px-5 rounded-xl bg-white/[0.08] border border-white/[0.12] text-[#F3F4F8] text-sm font-medium hover:bg-white/[0.12] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <RefreshCw className="w-4 h-4" />
        <span>Try again</span>
      </button>
    </div>
  );
}
