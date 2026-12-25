import React, { useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Building2,
  Camera,
  ChevronRight,
  Laptop,
  LifeBuoy,
  LogOut,
  Mail,
  MessageCircle,
  Receipt,
  RotateCcw,
  Shield,
  Smartphone,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import type {
  AccountActivityEvent,
  ActiveSession,
  AlertChannelSetting,
  CommunicationPreferences,
  CustomerProfile,
  LocalClientPreferences,
  OrganizationSettings,
  PreferredChannel,
} from '../domain/models';
import { VEXNOVA_BRAND } from '../data/sampleData';
import { DISPLAY_NAME_MAX_LENGTH, normalizeDisplayName } from '../lib/profile';
import { AvatarImage, SampleDataBanner } from '../components/VexnovaUI';

type AlertEventKey = keyof LocalClientPreferences;

const ALERT_ROWS: { key: AlertEventKey; label: string; hint: string }[] = [
  { key: 'statusChanges', label: 'Project & ticket status', hint: 'When a status moves forward' },
  { key: 'replies', label: 'New replies & comments', hint: 'Messages from your delivery team' },
  { key: 'quotesAndInvoices', label: 'Quotes & invoices', hint: 'New estimates, due dates, receipts' },
  { key: 'milestones', label: 'Milestone approvals', hint: 'Ready to review or sign off' },
];

interface AccountScreenProps {
  profile: CustomerProfile;
  organization: OrganizationSettings;
  preferences: LocalClientPreferences;
  commPrefs: CommunicationPreferences;
  activityLog: AccountActivityEvent[];
  sessions: ActiveSession[];
  pendingQuotesCount: number;
  unpaidInvoicesCount: number;
  teamCount: number;
  onUpdateDisplayName: (displayName: string) => void;
  onUpdateAvatar: (avatarUrl: string | null) => void;
  onUpdateOrganization: (org: OrganizationSettings) => void;
  onUpdatePreferences: (
    eventKey: AlertEventKey,
    channel: keyof AlertChannelSetting,
    enabled: boolean
  ) => void;
  onUpdateCommPrefs: (patch: Partial<CommunicationPreferences>) => void;
  onRevokeSession: (sessionId: string) => void;
  onRevokeOtherSessions: () => void;
  onResetPreviewData: () => void;
  onOpenBilling: (section?: 'quotes' | 'invoices' | 'payments' | 'subscriptions') => void;
  onOpenTeam: () => void;
  onOpenSupport: () => void;
  onOpenNotifications: () => void;
  onSignOut: () => void;
}

export function AccountScreen({
  profile,
  organization,
  preferences,
  commPrefs,
  activityLog,
  sessions,
  pendingQuotesCount,
  unpaidInvoicesCount,
  teamCount,
  onUpdateDisplayName,
  onUpdateAvatar,
  onUpdateOrganization,
  onUpdatePreferences,
  onUpdateCommPrefs,
  onRevokeSession,
  onRevokeOtherSessions,
  onResetPreviewData,
  onOpenBilling,
  onOpenTeam,
  onOpenSupport,
  onOpenNotifications,
  onSignOut,
}: AccountScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [orgOpen, setOrgOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [signOutConfirm, setSignOutConfirm] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const [draftName, setDraftName] = useState(profile.displayName);
  const [orgDraft, setOrgDraft] = useState<OrganizationSettings>(organization);
  const [avatarNotice, setAvatarNotice] = useState<string | null>(null);

  const normalizedDraft = normalizeDisplayName(draftName);
  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  const billingSummary = [
    pendingQuotesCount > 0 ? `${pendingQuotesCount} quote${pendingQuotesCount === 1 ? '' : 's'}` : null,
    unpaidInvoicesCount > 0 ? `${unpaidInvoicesCount} unpaid` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleSaveDisplayName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDisplayName(normalizedDraft);
    setEditOpen(false);
  };

  const handleSaveOrganization = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateOrganization({
      ...orgDraft,
      companyName: orgDraft.companyName.trim() || organization.companyName,
    });
    setOrgOpen(false);
  };

  const handleAvatarSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
    if (!allowedTypes.has(file.type)) {
      setAvatarNotice('Use a PNG, JPEG, or WebP image for profile photos.');
      e.target.value = '';
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setAvatarNotice('Choose an image under 1.5 MB for local preview storage.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (
        typeof reader.result === 'string' &&
        /^data:image\/(png|jpeg|webp);base64,/.test(reader.result)
      ) {
        onUpdateAvatar(reader.result);
        setAvatarNotice('Profile photo updated locally.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="px-5 pt-5 pb-8 space-y-6 animate-vex-fade">
      <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
        Account
      </h1>

      {/* Profile Header with Local Avatar Picker */}
      <section className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <AvatarImage
              src={profile.avatarUrl}
              alt={profile.displayName || profile.email}
              size={60}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile picture"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#D4AF37] border-2 border-[#141414] flex items-center justify-center text-[#050505] cursor-pointer hover:bg-[#B8962E]"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarSelected}
              className="sr-only"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[17px] font-semibold text-[#FFFFFF] truncate">
              {profile.displayName || 'No display name set'}
            </h2>
            <p className="text-xs text-[#A8A294] truncate">{profile.email}</p>
            <p className="text-[11px] text-[#F0D57A] truncate mt-0.5">
              {organization.companyName}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#2B2820]">
          <span className="font-mono text-[#7A7568]">public.profiles · display_name</span>
          {profile.avatarUrl && (
            <button
              type="button"
              onClick={() => {
                onUpdateAvatar(null);
                setAvatarNotice('Photo removed (local preview).');
              }}
              className="text-[#FCA5A5] hover:underline cursor-pointer"
            >
              Remove photo
            </button>
          )}
        </div>
        {avatarNotice && (
          <p
            className={`text-[11px] ${
              avatarNotice.startsWith('Choose') || avatarNotice.startsWith('Use')
                ? 'text-[#FBBF24]'
                : 'text-[#10B981]'
            }`}
          >
            {avatarNotice}
          </p>
        )}
      </section>

      <SampleDataBanner />

      {/* Workspace & Profile Rows */}
      <section className="space-y-1">
        <h3 className="text-xs font-medium text-[#A8A294] mb-2">
          Profile & workspace
        </h3>
        <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
          <button
            type="button"
            onClick={() => onOpenBilling(unpaidInvoicesCount > 0 ? 'invoices' : 'quotes')}
            className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Receipt className="w-[18px] h-[18px] text-[#10B981] shrink-0" />
              <span className="min-w-0">
                <span className="block text-[14px] text-[#FFFFFF]">
                  Billing, invoices & plans
                </span>
                <span className="block text-[11px] text-[#A8A294] tabular-nums">
                  {billingSummary || 'Payments, receipts & subscriptions'}
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenTeam}
            className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Users className="w-[18px] h-[18px] text-[#F0D57A] shrink-0" />
              <span className="min-w-0">
                <span className="block text-[14px] text-[#FFFFFF]">Company team</span>
                <span className="block text-[11px] text-[#A8A294] tabular-nums">
                  {teamCount} {teamCount === 1 ? 'member' : 'members'} · Invite colleagues
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setDraftName(profile.displayName);
              setEditOpen(true);
            }}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#FFFFFF]">
              <UserCog className="w-[18px] h-[18px] text-[#E4E2DC]" />
              <span>Personal details</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setOrgDraft(organization);
              setOrgOpen(true);
            }}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Building2 className="w-[18px] h-[18px] text-[#E5C76B] shrink-0" />
              <span className="min-w-0">
                <span className="block text-[14px] text-[#FFFFFF]">Organization settings</span>
                <span className="block text-[11px] text-[#A8A294] truncate">
                  {organization.industry} · {organization.country}
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActivityOpen(true)}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Activity className="w-[18px] h-[18px] text-[#E4E2DC] shrink-0" />
              <span className="min-w-0">
                <span className="block text-[14px] text-[#FFFFFF]">Account activity</span>
                <span className="block text-[11px] text-[#A8A294] tabular-nums">
                  {activityLog.length} recent events
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#FFFFFF]">
              <LifeBuoy className="w-[18px] h-[18px] text-[#E5C76B]" />
              <span>Support center</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294]" />
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#FFFFFF]">
              <Bell className="w-[18px] h-[18px] text-[#E4E2DC]" />
              <span>Notification inbox</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A8A294]" />
          </button>
        </div>
      </section>

      {/* Communication Preferences */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-medium text-[#A8A294]">
            Communication preferences
          </h3>
          <span className="text-[11px] text-[#7A7568]">Local only</span>
        </div>

        <div className="rounded-2xl bg-[#141414] border border-[#2B2820] p-3.5 space-y-3">
          <div className="space-y-1.5">
            <p className="text-xs text-[#E4E2DC] font-medium">Preferred contact channel</p>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0D0D0D] border border-[#2B2820]">
              {(['In-App', 'Email', 'WhatsApp'] as PreferredChannel[]).map((ch) => {
                const active = commPrefs.preferredChannel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onUpdateCommPrefs({ preferredChannel: ch })}
                    className={`min-h-[34px] rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      active ? 'bg-[#D4AF37] text-[#050505]' : 'text-[#A8A294] hover:text-[#FFFFFF]'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#2B2820]">
            <div>
              <p className="text-[13px] text-[#FFFFFF] font-medium">Quiet hours</p>
              <p className="text-[11px] text-[#7A7568] tabular-nums">
                {commPrefs.quietHoursWindow}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={commPrefs.quietHoursEnabled}
              aria-label="Toggle quiet hours"
              onClick={() =>
                onUpdateCommPrefs({ quietHoursEnabled: !commPrefs.quietHoursEnabled })
              }
              className={`w-10 h-6 rounded-full relative transition-colors cursor-pointer shrink-0 ${
                commPrefs.quietHoursEnabled ? 'bg-[#D4AF37]' : 'bg-white/[0.12]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  commPrefs.quietHoursEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Per-Channel Alert Matrix */}
        <div className="rounded-2xl bg-[#141414] border border-[#2B2820] overflow-hidden">
          <div className="grid grid-cols-[1fr_52px_52px] items-center px-3.5 py-2.5 border-b border-[#2B2820] text-[10.5px] font-medium text-[#A8A294]">
            <span>Alert event</span>
            <span className="flex flex-col items-center gap-0.5">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Push</span>
            </span>
            <span className="flex flex-col items-center gap-0.5">
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </span>
          </div>

          <div className="divide-y divide-[#2B2820]">
            {ALERT_ROWS.map((row) => {
              const setting = preferences[row.key];
              return (
                <div
                  key={row.key}
                  className="grid grid-cols-[1fr_52px_52px] items-center px-3.5 py-3 gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] text-[#FFFFFF] font-medium leading-snug">
                      {row.label}
                    </p>
                    <p className="text-[11px] text-[#7A7568] leading-snug">
                      {row.hint}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={setting.push}
                    aria-label={`${row.label} push alerts`}
                    onClick={() => onUpdatePreferences(row.key, 'push', !setting.push)}
                    className={`mx-auto w-10 h-6 rounded-full relative transition-colors cursor-pointer ${
                      setting.push ? 'bg-[#D4AF37]' : 'bg-white/[0.12]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        setting.push ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={setting.email}
                    aria-label={`${row.label} email alerts`}
                    onClick={() => onUpdatePreferences(row.key, 'email', !setting.email)}
                    className={`mx-auto w-10 h-6 rounded-full relative transition-colors cursor-pointer ${
                      setting.email ? 'bg-[#C59B27]' : 'bg-white/[0.12]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        setting.email ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Session Management */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium text-[#A8A294]">Active sessions</h3>
          {otherSessionsCount > 0 && (
            <button
              type="button"
              onClick={onRevokeOtherSessions}
              className="text-[11px] font-medium text-[#FCA5A5] hover:underline cursor-pointer"
            >
              Sign out others
            </button>
          )}
        </div>
        <div className="rounded-2xl bg-[#141414] border border-[#2B2820] divide-y divide-[#2B2820]">
          {sessions.map((sess) => (
            <div key={sess.id} className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {sess.browserOrApp.toLowerCase().includes('android') ? (
                  <Smartphone className="w-4 h-4 text-[#F0D57A] shrink-0" />
                ) : (
                  <Laptop className="w-4 h-4 text-[#E5C76B] shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#FFFFFF] truncate">
                    {sess.device}
                    {sess.isCurrent ? ' · Current' : ''}
                  </p>
                  <p className="text-[11px] text-[#A8A294] truncate">
                    {sess.browserOrApp} · {sess.location} · {sess.lastActive}
                  </p>
                </div>
              </div>
              {!sess.isCurrent && (
                <button
                  type="button"
                  onClick={() => onRevokeSession(sess.id)}
                  aria-label={`Revoke session on ${sess.device}`}
                  className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#A8A294] hover:text-[#F87171] hover:bg-[#F87171]/10 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Direct Contact */}
      <section className="space-y-2">
        <h3 className="text-xs font-medium text-[#A8A294]">
          Direct VEXNOVA LABS contact
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={VEXNOVA_BRAND.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] flex items-center justify-center gap-1.5 hover:border-white/[0.2] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#10B981]" />
            <span>WhatsApp</span>
          </a>
          <a
            href={VEXNOVA_BRAND.emailHref}
            className="min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] flex items-center justify-center gap-1.5 hover:border-white/[0.2] transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 text-[#E5C76B]" />
            <span>Email</span>
          </a>
        </div>
      </section>

      {/* Verified Schema Isolation Notice */}
      <section className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 flex items-start gap-3">
        <Shield className="w-4 h-4 text-[#F0D57A] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#FFFFFF]">
            Exact public.profiles contract protected
          </p>
          <p className="text-[11px] leading-relaxed text-[#A8A294]">
            Only `display_name` (max 80 characters) maps to `public.profiles`. Organization settings, photo preview, communication preferences, activity logs, and sessions persist locally in preview storage.
          </p>
        </div>
      </section>

      {/* Reset Sample Data + Sign Out */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setResetConfirm(true)}
          className="w-full min-h-[44px] px-4 rounded-xl bg-[#141414] border border-[#2B2820] text-[#E4E2DC] text-xs font-medium flex items-center justify-center gap-2 hover:border-white/[0.2] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset sample preview data</span>
        </button>

        <button
          type="button"
          onClick={() => setSignOutConfirm(true)}
          className="w-full min-h-[48px] px-5 rounded-xl bg-white/[0.04] border border-[#2B2820] text-[#FCA5A5] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#F87171]/10 hover:border-[#F87171]/25 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>

      <p className="text-center text-[11px] text-[#A8A294]">
        {VEXNOVA_BRAND.name} · {VEXNOVA_BRAND.origin}
        <br />
        {VEXNOVA_BRAND.tagline}
      </p>

      {/* Edit Personal Details Sheet */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] rounded-t-3xl sm:rounded-3xl bg-[#0D0D0D] border border-[#2B2820] p-5 space-y-4 animate-vex-sheet">
            <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#FFFFFF]">
                Personal details
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveDisplayName} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="vex-display-name" className="text-xs font-medium text-[#E4E2DC]">
                    Display name
                  </label>
                  <span className="font-mono text-[11px] text-[#A8A294] tabular-nums">
                    {normalizedDraft.length} / {DISPLAY_NAME_MAX_LENGTH}
                  </span>
                </div>
                <input
                  id="vex-display-name"
                  type="text"
                  maxLength={DISPLAY_NAME_MAX_LENGTH}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Your name"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-[13px] focus:outline-none focus:border-[#D4AF37]"
                />
                <p className="text-[11px] text-[#7A7568] mt-1.5">
                  Email ({profile.email}) is managed by your auth provider. Display name is normalized to match `profiles_display_name_length`.
                </p>
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium hover:bg-[#B8962E] cursor-pointer"
              >
                Save display name
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Organization Settings Sheet */}
      {orgOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0D0D0D] border border-[#2B2820] p-5 space-y-4 animate-vex-sheet">
            <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#FFFFFF]">
                Organization settings
              </h2>
              <button
                type="button"
                onClick={() => setOrgOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveOrganization} className="space-y-3">
              {[
                { id: 'org-name', label: 'Company name', key: 'companyName' as const },
                { id: 'org-industry', label: 'Industry', key: 'industry' as const },
                { id: 'org-billing', label: 'Billing email', key: 'billingEmail' as const },
                { id: 'org-phone', label: 'Phone number', key: 'phone' as const },
                { id: 'org-country', label: 'Country', key: 'country' as const },
                { id: 'org-tax', label: 'Tax ID / KRA PIN (preview)', key: 'taxId' as const },
              ].map((field) => (
                <div key={field.id}>
                  <label htmlFor={field.id} className="block text-xs font-medium text-[#E4E2DC] mb-1">
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type="text"
                    value={orgDraft[field.key]}
                    onChange={(e) =>
                      setOrgDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] text-[13px] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              ))}
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium hover:bg-[#B8962E] cursor-pointer"
              >
                Save organization details
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Account Activity Sheet */}
      {activityOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0D0D0D] border border-[#2B2820] p-5 space-y-4 animate-vex-sheet">
            <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between shrink-0">
              <h2 className="font-display text-[18px] font-semibold text-[#FFFFFF]">
                Account activity
              </h2>
              <button
                type="button"
                onClick={() => setActivityOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#2B2820] border-t border-b border-[#2B2820] vex-scroll">
              {activityLog.map((ev) => (
                <div key={ev.id} className="py-3 space-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium text-[#FFFFFF]">{ev.title}</p>
                    <span className="text-[10.5px] text-[#7A7568] shrink-0 tabular-nums">
                      {ev.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#A8A294]">{ev.detail}</p>
                  <p className="text-[11px] text-[#7A7568] tabular-nums">{ev.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reset Preview Confirmation */}
      {resetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[340px] rounded-2xl bg-[#0D0D0D] border border-[#2B2820] p-5 space-y-4 animate-vex-fade">
            <h2 className="font-display text-[17px] font-semibold text-[#FFFFFF]">
              Reset sample preview data?
            </h2>
            <p className="text-xs leading-relaxed text-[#A8A294]">
              This clears saved drafts, comments, task toggles, org edits, and sessions from local preview storage and restores the default sample data.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-white/[0.06] text-[#FFFFFF] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetConfirm(false);
                  onResetPreviewData();
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#D4AF37] text-[#050505] text-xs font-semibold cursor-pointer"
              >
                Reset data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Confirmation */}
      {signOutConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[340px] rounded-2xl bg-[#0D0D0D] border border-[#2B2820] p-5 space-y-4 animate-vex-fade">
            <h2 className="font-display text-[17px] font-semibold text-[#FFFFFF]">
              Sign out of VEXNOVA CLIENT?
            </h2>
            <p className="text-xs leading-relaxed text-[#A8A294]">
              You will return to the welcome screen and can sign back in at any time.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setSignOutConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-white/[0.06] text-[#FFFFFF] text-xs font-medium hover:bg-white/[0.1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignOutConfirm(false);
                  onSignOut();
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#F87171] text-[#050505] text-xs font-semibold hover:bg-[#FCA5A5] cursor-pointer"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
