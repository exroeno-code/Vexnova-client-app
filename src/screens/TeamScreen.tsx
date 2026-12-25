import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Mail,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { Project, TeamMember, TeamRole } from '../domain/models';
import { isValidEmail } from '../lib/profile';
import {
  AccessibleSheetModal,
  SampleDataBanner,
} from '../components/VexnovaUI';

interface TeamScreenProps {
  team: TeamMember[];
  projects: Project[];
  onBack: () => void;
  onInvite: (input: { email: string; name: string; role: Exclude<TeamRole, 'Owner'>; projectAccess: string }) => void;
  onRevoke: (memberId: string) => void;
}

export function TeamScreen({
  team,
  projects,
  onBack,
  onInvite,
  onRevoke,
}: TeamScreenProps) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Exclude<TeamRole, 'Owner'>>('Member');
  const [selectedProject, setSelectedProject] = useState('All company projects');
  const [error, setError] = useState<string | null>(null);
  const [resentId, setResentId] = useState<string | null>(null);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid work email address.');
      return;
    }
    setError(null);
    onInvite({
      email: email.trim().toLowerCase(),
      name: name.trim() || email.split('@')[0],
      role,
      projectAccess: selectedProject,
    });
    setEmail('');
    setName('');
    setRole('Member');
    setInviteOpen(false);
  };

  return (
    <div className="px-5 pt-4 pb-8 space-y-5 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#D4AF37] text-[#050505] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#B8962E] cursor-pointer whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite</span>
        </button>
      </div>

      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Company team
        </h1>
        <p className="text-xs text-[#A8A294] mt-1">
          Invite colleagues so your team can follow the same projects.
        </p>
      </div>

      <SampleDataBanner compact />

      <div className="space-y-2.5">
        {team.map((member) => (
          <div
            key={member.id}
            className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#FFFFFF] truncate">
                  {member.name}
                </p>
                <p className="text-xs text-[#A8A294] truncate">{member.email}</p>
              </div>
              <span
                className={`text-xs font-medium shrink-0 ${
                  member.status === 'Active' ? 'text-[#10B981]' : 'text-[#FBBF24]'
                }`}
              >
                {member.role} · {member.status}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#2B2820] text-[11px] text-[#A8A294]">
              <span className="truncate">Access: {member.projectAccess}</span>
              <span>{member.addedAt}</span>
            </div>

            {member.role !== 'Owner' && (
              <div className="flex items-center gap-2 pt-1">
                {member.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => {
                      setResentId(member.id);
                      window.setTimeout(() => setResentId(null), 1800);
                    }}
                    className="min-h-[34px] px-3 rounded-lg bg-[#1C1C1A] border border-[#2B2820] text-[11px] text-[#FFFFFF] inline-flex items-center gap-1.5 hover:border-white/[0.2] cursor-pointer"
                  >
                    {resentId === member.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>Resent</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5 text-[#E5C76B]" />
                        <span>Resend invite</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRevoke(member.id)}
                  className="min-h-[34px] px-3 rounded-lg text-[11px] text-[#FCA5A5] hover:bg-[#F87171]/10 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{member.status === 'Pending' ? 'Revoke' : 'Remove'}</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Invite Colleague Sheet */}
      {inviteOpen && (
        <AccessibleSheetModal
          titleId="team-invite-title"
          onClose={() => setInviteOpen(false)}
        >
          <div className="flex items-center justify-between">
            <h2
              id="team-invite-title"
              className="font-display text-[17px] font-semibold text-[#FFFFFF]"
            >
              Invite a colleague
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setInviteOpen(false)}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-white/[0.06] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleInviteSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="team-invite-email"
                className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
              >
                Colleague email
              </label>
              <input
                id="team-invite-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="colleague@company.com"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label
                htmlFor="team-invite-name"
                className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
              >
                Display name (optional)
              </label>
              <input
                id="team-invite-name"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="team-invite-role"
                  className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                >
                  Access role
                </label>
                <select
                  id="team-invite-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Exclude<TeamRole, 'Owner'>)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="Member" className="bg-[#141414]">Member</option>
                  <option value="Viewer" className="bg-[#141414]">Viewer</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="team-invite-project"
                  className="block text-xs font-medium text-[#E4E2DC] mb-1.5"
                >
                  Projects
                </label>
                <select
                  id="team-invite-project"
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs text-[#FFFFFF] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="All company projects" className="bg-[#141414]">All projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.code} className="bg-[#141414]">
                      {p.code} only
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {error && (
              <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3 flex items-start gap-2 text-xs text-[#FCA5A5]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                <span>{error}</span>
              </div>
            )}
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium hover:bg-[#B8962E] cursor-pointer"
            >
              Send invite
            </button>
          </form>
        </AccessibleSheetModal>
      )}
    </div>
  );
}
