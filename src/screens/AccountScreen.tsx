import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  LifeBuoy,
  LogOut,
  Mail,
  MessageCircle,
  Shield,
  UserCog,
  X,
} from 'lucide-react';
import type { CustomerProfile, LocalClientPreferences } from '../domain/models';
import { VEXNOVA_BRAND } from '../data/sampleData';
import { DISPLAY_NAME_MAX_LENGTH, normalizeDisplayName } from '../lib/profile';
import { AvatarImage, SampleDataBanner } from '../components/VexnovaUI';

interface AccountScreenProps {
  profile: CustomerProfile;
  preferences: LocalClientPreferences;
  onUpdateDisplayName: (displayName: string) => void;
  onUpdatePreferences: (patch: Partial<LocalClientPreferences>) => void;
  onOpenSupport: () => void;
  onOpenNotifications: () => void;
  onSignOut: () => void;
}

export function AccountScreen({
  profile,
  preferences,
  onUpdateDisplayName,
  onUpdatePreferences,
  onOpenSupport,
  onOpenNotifications,
  onSignOut,
}: AccountScreenProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [signOutConfirm, setSignOutConfirm] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);

  const normalizedDraft = normalizeDisplayName(draftName);

  const handleSaveDisplayName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDisplayName(normalizedDraft);
    setEditOpen(false);
  };

  return (
    <div className="px-5 pt-5 pb-8 space-y-6 animate-vex-fade">
      <h1 className="font-display text-[24px] font-semibold text-[#FAFAFA] tracking-[-0.02em]">
        Account
      </h1>

      {/* Profile Header */}
      <section className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 flex items-center gap-4">
        <AvatarImage
          src={profile.avatarUrl}
          alt={profile.displayName || profile.email}
          size={56}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[17px] font-semibold text-[#FAFAFA] truncate">
            {profile.displayName || 'No display name set'}
          </h2>
          <p className="text-xs text-[#A1A1AA] truncate">{profile.email}</p>
          <p className="font-mono text-[11px] text-[#71717A] mt-1 truncate">
            public.profiles · display_name
          </p>
        </div>
      </section>

      <SampleDataBanner />

      {/* Account Actions */}
      <section className="space-y-1">
        <h3 className="text-xs font-medium text-[#A1A1AA] mb-2">
          Profile & workspace
        </h3>
        <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A]">
          <button
            type="button"
            onClick={() => {
              setDraftName(profile.displayName);
              setEditOpen(true);
            }}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#FAFAFA]">
              <UserCog className="w-[18px] h-[18px] text-[#A78BFA]" />
              <span>Edit display name</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A1A1AA]" />
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#FAFAFA]">
              <LifeBuoy className="w-[18px] h-[18px] text-[#60A5FA]" />
              <span>Support center</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A1A1AA]" />
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#FAFAFA]">
              <Bell className="w-[18px] h-[18px] text-[#D4D4D8]" />
              <span>Notification inbox</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#A1A1AA]" />
          </button>
        </div>
      </section>

      {/* Local Preferences */}
      <section className="space-y-1">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-medium text-[#A1A1AA]">
            Device preferences
          </h3>
          <span className="text-[11px] text-[#71717A]">Local only</span>
        </div>
        <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A]">
          <label className="min-h-[56px] py-3 flex items-center justify-between gap-3 cursor-pointer">
            <span className="flex items-center gap-3 text-[13px] text-[#FAFAFA]">
              <Bell className="w-[18px] h-[18px] text-[#A1A1AA]" />
              <span>Milestone & ticket alerts</span>
            </span>
            <input
              type="checkbox"
              checked={preferences.notificationsEnabled}
              onChange={(e) =>
                onUpdatePreferences({ notificationsEnabled: e.target.checked })
              }
              className="sr-only peer"
            />
            <span className="w-11 h-6 rounded-full bg-white/[0.12] peer-checked:bg-[#7C3AED] relative transition-colors shrink-0 after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
          </label>

          <label className="min-h-[56px] py-3 flex items-center justify-between gap-3 cursor-pointer">
            <span className="flex items-center gap-3 text-[13px] text-[#FAFAFA]">
              <Mail className="w-[18px] h-[18px] text-[#A1A1AA]" />
              <span>Weekly executive digest</span>
            </span>
            <input
              type="checkbox"
              checked={preferences.emailDigestsEnabled}
              onChange={(e) =>
                onUpdatePreferences({ emailDigestsEnabled: e.target.checked })
              }
              className="sr-only peer"
            />
            <span className="w-11 h-6 rounded-full bg-white/[0.12] peer-checked:bg-[#7C3AED] relative transition-colors shrink-0 after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
          </label>
        </div>
      </section>

      {/* Direct Contact */}
      <section className="space-y-2">
        <h3 className="text-xs font-medium text-[#A1A1AA]">
          Direct VEXNOVA LABS contact
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={VEXNOVA_BRAND.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 rounded-xl bg-[#17171A] border border-[#27272A] text-xs font-medium text-[#FAFAFA] flex items-center justify-center gap-1.5 hover:border-white/[0.2] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#10B981]" />
            <span>WhatsApp</span>
          </a>
          <a
            href={VEXNOVA_BRAND.emailHref}
            className="min-h-[44px] px-3 rounded-xl bg-[#17171A] border border-[#27272A] text-xs font-medium text-[#FAFAFA] flex items-center justify-center gap-1.5 hover:border-white/[0.2] transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>Email</span>
          </a>
        </div>
      </section>

      {/* Verified Schema Isolation Notice */}
      <section className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 flex items-start gap-3">
        <Shield className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#FAFAFA]">
            Exact public.profiles contract
          </p>
          <p className="text-[11px] leading-relaxed text-[#A1A1AA]">
            Aligned with Vexnova-home migrations 0000 & 0001: authenticated users may read only `user_id` and `display_name`, and update strictly `display_name` (max 80 characters). `created_at` remains database-controlled and `anon` access is revoked.
          </p>
        </div>
      </section>

      {/* Sign Out */}
      <button
        type="button"
        onClick={() => setSignOutConfirm(true)}
        className="w-full min-h-[48px] px-5 rounded-xl bg-white/[0.04] border border-[#27272A] text-[#FCA5A5] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#F87171]/10 hover:border-[#F87171]/25 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign out</span>
      </button>

      <p className="text-center text-[11px] text-[#A1A1AA]">
        {VEXNOVA_BRAND.name} · {VEXNOVA_BRAND.origin}
        <br />
        {VEXNOVA_BRAND.tagline}
      </p>

      {/* Edit Display Name Sheet */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] rounded-t-3xl sm:rounded-3xl bg-[#121214] border border-[#27272A] p-5 space-y-4 animate-vex-sheet">
            <div className="w-10 h-1 bg-white/15 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#FAFAFA]">
                Edit display name
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A1A1AA] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveDisplayName} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="vex-display-name"
                    className="text-xs font-medium text-[#D4D4D8]"
                  >
                    Display name
                  </label>
                  <span className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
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
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#17171A] border border-[#27272A] text-[#FAFAFA] text-[13px] focus:outline-none focus:border-[#7C3AED]"
                />
                <p className="text-[11px] text-[#71717A] mt-1.5">
                  Control characters stripped and whitespace collapsed to match the `profiles_display_name_length` constraint.
                </p>
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#7C3AED] text-white text-sm font-medium hover:bg-[#6D28D9] cursor-pointer"
              >
                Save display name
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sign Out Confirmation */}
      {signOutConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[340px] rounded-2xl bg-[#121214] border border-[#27272A] p-5 space-y-4 animate-vex-fade">
            <h2 className="font-display text-[17px] font-semibold text-[#FAFAFA]">
              Sign out of VEXNOVA CLIENT?
            </h2>
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              You will return to the welcome screen and can sign back in at any time.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setSignOutConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-white/[0.06] text-[#FAFAFA] text-xs font-medium hover:bg-white/[0.1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignOutConfirm(false);
                  onSignOut();
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#F87171] text-[#0A0A0A] text-xs font-semibold hover:bg-[#FCA5A5] cursor-pointer"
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
