import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  LifeBuoy,
  Users,
  X,
} from 'lucide-react';
import type {
  DataViewState,
  DocumentReference,
  Project,
  ProjectMilestone,
  ProjectStatus,
} from '../domain/models';
import {
  EmptyStateView,
  ErrorStateView,
  ProgressBar,
  ProjectStatusLabel,
  SampleDataBanner,
  SkeletonCardList,
} from '../components/VexnovaUI';
import {
  AttachmentPanel,
  ServiceRatingCard,
  WhatsAppRefButton,
} from '../components/FeatureWidgets';

type FilterKey = 'All' | ProjectStatus;

interface ProjectsScreenProps {
  projects: Project[];
  viewState: DataViewState;
  onRetry: () => void;
  onSelectProject: (projectId: string) => void;
  onExploreServices: () => void;
}

export function ProjectsScreen({
  projects,
  viewState,
  onRetry,
  onSelectProject,
  onExploreServices,
}: ProjectsScreenProps) {
  const [filter, setFilter] = useState<FilterKey>('All');
  const filters: FilterKey[] = ['All', 'Active', 'In Review', 'Completed'];

  const filteredProjects =
    filter === 'All' ? projects : projects.filter((p) => p.status === filter);

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-vex-fade">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FAFAFA] tracking-[-0.02em]">
          Projects
        </h1>
        <p className="text-xs text-[#A1A1AA] mt-1">
          Track milestones, approve deliverables, and share files.
        </p>
      </div>

      <SampleDataBanner compact />

      <div
        className="flex items-center gap-1 p-1 rounded-xl bg-[#17171A] border border-[#27272A] overflow-x-auto"
        role="tablist"
        aria-label="Filter projects by status"
      >
        {filters.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {viewState === 'loading' && <SkeletonCardList count={3} />}

      {viewState === 'error' && (
        <ErrorStateView
          title="Could not load projects"
          description="Your project portfolio is temporarily unreachable. Please retry."
          onRetry={onRetry}
        />
      )}

      {(viewState === 'empty' ||
        (viewState === 'default' && filteredProjects.length === 0)) && (
        <EmptyStateView
          title="No projects in this view"
          description={
            filter === 'All'
              ? 'Active and completed VEXNOVA LABS engagements will appear here.'
              : `You currently have no projects marked ${filter}.`
          }
          actionLabel={filter === 'All' ? 'Browse services' : 'Show all projects'}
          onAction={() => (filter === 'All' ? onExploreServices() : setFilter('All'))}
        />
      )}

      {viewState === 'default' && filteredProjects.length > 0 && (
        <div className="space-y-3">
          {filteredProjects.map((project) => {
            const pendingApprovals = project.milestones.filter(
              (m) => m.state === 'awaiting_approval'
            ).length;
            const doneCount = project.milestones.filter(
              (m) => m.state === 'completed'
            ).length;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="w-full rounded-2xl bg-[#17171A] border border-[#27272A] p-4 text-left hover:border-white/[0.18] transition-all cursor-pointer space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#A1A1AA] tabular-nums mb-1">
                      {project.code} · {project.targetWindow}
                    </p>
                    <h2 className="font-display text-[16px] font-semibold text-[#FAFAFA] leading-snug">
                      {project.title}
                    </h2>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A1A1AA] shrink-0 mt-1" />
                </div>

                {pendingApprovals > 0 && (
                  <p className="text-[11px] font-medium text-[#FBBF24]">
                    {pendingApprovals} milestone awaiting your approval
                  </p>
                )}

                <p className="text-xs leading-relaxed text-[#A1A1AA] line-clamp-2">
                  {project.summary}
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <ProjectStatusLabel status={project.status} />
                    <span className="font-mono text-[#D4D4D8] tabular-nums">
                      {doneCount}/{project.milestones.length} milestones · {project.progressPercent}%
                    </span>
                  </div>
                  <ProgressBar
                    percent={project.progressPercent}
                    accent={project.status === 'Completed' ? 'emerald' : 'violet'}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ProjectDetailsScreenProps {
  project: Project;
  uploadedBy: string;
  onBack: () => void;
  onOpenSupportForProject: (projectId: string) => void;
  onOpenBookMeeting: (project: Project) => void;
  onOpenTeam: () => void;
  onUploadFile: (projectId: string, doc: DocumentReference) => void;
  onRemoveFile: (projectId: string, docId: string) => void;
  onApproveMilestone: (projectId: string, milestoneId: string) => void;
  onRequestMilestoneChanges: (projectId: string, milestoneId: string, note: string) => void;
  onRateMilestone: (projectId: string, milestoneId: string, stars: number, comment: string) => void;
}

export function ProjectDetailsScreen({
  project,
  uploadedBy,
  onBack,
  onOpenSupportForProject,
  onOpenBookMeeting,
  onOpenTeam,
  onUploadFile,
  onRemoveFile,
  onApproveMilestone,
  onRequestMilestoneChanges,
  onRateMilestone,
}: ProjectDetailsScreenProps) {
  const [changesMilestone, setChangesMilestone] = useState<ProjectMilestone | null>(null);
  const [changeNote, setChangeNote] = useState('');

  return (
    <div className="px-5 pt-4 pb-8 space-y-6 animate-vex-fade">
      {/* Detail Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#D4D4D8] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Projects</span>
        </button>
        <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
          {project.code}
        </span>
      </div>

      {/* Overview Header */}
      <section className="space-y-3">
        <ProjectStatusLabel status={project.status} />
        <h1 className="font-display text-[23px] leading-[1.2] font-semibold text-[#FAFAFA] tracking-[-0.02em]">
          {project.title}
        </h1>
        <p className="text-[13px] leading-relaxed text-[#D4D4D8]">
          {project.summary}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
          <span>{project.divisionName}</span>
          <span aria-hidden="true">·</span>
          <span>Lead: {project.leadContact}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{project.targetWindow}</span>
        </div>
      </section>

      {/* Action Shortcuts: Book Meeting, WhatsApp ref, Invite Team */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onOpenBookMeeting(project)}
          className="min-h-[44px] px-2 rounded-xl bg-[#7C3AED] text-white text-[11px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#6D28D9] cursor-pointer whitespace-nowrap"
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>Book lead</span>
        </button>
        <WhatsAppRefButton
          referenceCode={project.code}
          title={project.title}
          label="WhatsApp"
        />
        <button
          type="button"
          onClick={onOpenTeam}
          className="min-h-[44px] px-2 rounded-xl bg-[#17171A] border border-[#27272A] text-[#FAFAFA] text-[11px] font-medium inline-flex items-center justify-center gap-1.5 hover:border-white/[0.2] cursor-pointer whitespace-nowrap"
        >
          <Users className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
          <span>Team</span>
        </button>
      </div>

      {/* Progress Block */}
      <section className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#D4D4D8]">
            Delivery progress
          </span>
          <span className="font-mono text-[15px] font-medium text-[#FAFAFA] tabular-nums">
            {project.progressPercent}%
          </span>
        </div>
        <ProgressBar
          percent={project.progressPercent}
          accent={project.status === 'Completed' ? 'emerald' : 'violet'}
        />
        <p className="text-[11px] text-[#A1A1AA]">{project.updatedLabel}</p>
      </section>

      {/* Milestones with Approve / Request Changes / Rating */}
      <section className="space-y-3">
        <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA]">
          Milestones
        </h2>
        <div className="space-y-3">
          {project.milestones.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-4 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 shrink-0">
                  {m.state === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  ) : m.state === 'awaiting_approval' ? (
                    <Clock className="w-4 h-4 text-[#FBBF24]" />
                  ) : m.state === 'changes_requested' ? (
                    <AlertCircle className="w-4 h-4 text-[#F87171]" />
                  ) : m.state === 'active' ? (
                    <Clock className="w-4 h-4 text-[#60A5FA]" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#A1A1AA]" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#FAFAFA] leading-snug">
                      {m.title}
                    </p>
                    <span className="font-mono text-[10.5px] text-[#A1A1AA] whitespace-nowrap tabular-nums">
                      {m.targetDate}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#A1A1AA]">{m.summary}</p>
                  {m.state === 'awaiting_approval' && (
                    <p className="text-[11px] font-medium text-[#FBBF24]">
                      Awaiting your approval
                    </p>
                  )}
                  {m.state === 'changes_requested' && m.changeRequestNote && (
                    <p className="text-[11px] text-[#FCA5A5]">
                      Changes requested: “{m.changeRequestNote}”
                    </p>
                  )}
                  {m.approvedAt && (
                    <p className="text-[11px] text-[#10B981]">
                      Approved · {m.approvedAt}
                    </p>
                  )}
                </div>
              </div>

              {m.state === 'awaiting_approval' && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onApproveMilestone(project.id, m.id)}
                    className="flex-1 min-h-[40px] rounded-xl bg-[#10B981] text-[#0A0A0A] text-xs font-semibold hover:bg-[#34D399] cursor-pointer"
                  >
                    Approve milestone
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChangesMilestone(m);
                      setChangeNote('');
                    }}
                    className="flex-1 min-h-[40px] rounded-xl bg-[#1F1F23] border border-[#27272A] text-xs text-[#FAFAFA] hover:border-white/[0.2] cursor-pointer"
                  >
                    Request changes
                  </button>
                </div>
              )}

              {m.state === 'completed' && (
                <ServiceRatingCard
                  prompt="Rate this completed milestone"
                  existingRating={m.rating}
                  onSubmit={(stars, comment) =>
                    onRateMilestone(project.id, m.id, stars, comment)
                  }
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* File Upload & Download */}
      <AttachmentPanel
        title="Project files"
        scopeType="project"
        scopeId={project.id}
        uploadedBy={uploadedBy}
        files={project.documents}
        onUpload={(doc) => onUploadFile(project.id, doc)}
        onRemove={(docId) => onRemoveFile(project.id, docId)}
      />

      {/* Recent Updates */}
      <section className="space-y-3">
        <h2 className="font-display text-[15px] font-semibold text-[#FAFAFA]">
          Recent updates
        </h2>
        <div className="space-y-3">
          {project.updates.map((u) => (
            <div
              key={u.id}
              className="rounded-2xl bg-[#17171A] border border-[#27272A] p-3.5 space-y-1"
            >
              <p className="text-[11px] text-[#A1A1AA]">
                {u.author} · {u.dateLabel}
              </p>
              <p className="text-xs leading-relaxed text-[#D4D4D8]">{u.note}</p>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => onOpenSupportForProject(project.id)}
        className="w-full min-h-[48px] px-5 rounded-xl bg-[#17171A] border border-[#27272A] text-[#FAFAFA] text-sm font-medium flex items-center justify-center gap-2 hover:border-white/[0.2] transition-colors cursor-pointer whitespace-nowrap"
      >
        <LifeBuoy className="w-4 h-4 text-[#60A5FA]" />
        <span>Contact project support</span>
      </button>

      {/* Request Milestone Changes Sheet */}
      {changesMilestone && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] rounded-t-3xl sm:rounded-3xl bg-[#121214] border border-[#27272A] p-5 space-y-4 animate-vex-sheet">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-[#FAFAFA]">
                Request changes
              </h2>
              <button
                type="button"
                onClick={() => setChangesMilestone(null)}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#A1A1AA] hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#A1A1AA]">{changesMilestone.title}</p>
            <textarea
              rows={3}
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="Describe the adjustments needed before approval..."
              className="w-full px-3.5 py-3 rounded-xl bg-[#17171A] border border-[#27272A] text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#7C3AED] resize-none"
            />
            <button
              type="button"
              disabled={!changeNote.trim()}
              onClick={() => {
                onRequestMilestoneChanges(
                  project.id,
                  changesMilestone.id,
                  changeNote.trim()
                );
                setChangesMilestone(null);
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#7C3AED] text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
            >
              Send change request
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
