import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Circle,
  Clock,
  Download,
  LifeBuoy,
  MessageSquare,
  Send,
  Square,
  Users,
  X,
} from 'lucide-react';
import type {
  DataViewState,
  DocumentReference,
  Project,
  ProjectDeliverable,
  ProjectMilestone,
  ProjectStatus,
} from '../domain/models';
import { downloadDocumentSample } from '../lib/clientHelpers';
import {
  AccessibleSheetModal,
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
type ProjectSection = 'overview' | 'tasks' | 'discuss' | 'deliverables' | 'files';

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
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Projects
        </h1>
        <p className="text-xs text-[#A8A294] mt-1">
          Tasks, milestones, discussions, deliverables, and project files.
        </p>
      </div>

      <SampleDataBanner compact />

      <div
        className="flex items-center gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820] overflow-x-auto"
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
              className={`min-h-[44px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D4AF37] text-[#050505]'
                  : 'text-[#A8A294] hover:text-[#FFFFFF]'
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
            const totalSubtasks = project.tasks.reduce(
              (sum, t) => sum + t.subtasks.length,
              0
            );
            const doneSubtasks = project.tasks.reduce(
              (sum, t) => sum + t.subtasks.filter((s) => s.completed).length,
              0
            );
            const doneCount = project.milestones.filter(
              (m) => m.state === 'completed'
            ).length;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="w-full rounded-2xl bg-[#141414] border border-[#2B2820] p-4 text-left hover:bg-[#1C1C1A] hover:border-[#D4AF37]/40 transition-all cursor-pointer space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#A8A294] tabular-nums mb-1">
                      {project.code} · {project.targetWindow}
                    </p>
                    <h2 className="font-display text-[16px] font-semibold text-[#FFFFFF] leading-snug">
                      {project.title}
                    </h2>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0 mt-1" />
                </div>

                {pendingApprovals > 0 && (
                  <p className="text-[11px] font-medium text-[#FBBF24]">
                    {pendingApprovals} milestone awaiting your approval
                  </p>
                )}

                <p className="text-xs leading-relaxed text-[#A8A294] line-clamp-2">
                  {project.summary}
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <ProjectStatusLabel status={project.status} />
                    <span className="font-mono text-[11px] text-[#E4E2DC] tabular-nums whitespace-nowrap">
                      {doneCount}/{project.milestones.length} milestones
                      {totalSubtasks > 0 ? ` · ${doneSubtasks}/${totalSubtasks} subtasks` : ''}
                      {` · ${project.progressPercent}%`}
                    </span>
                  </div>
                  <ProgressBar
                    percent={project.progressPercent}
                    accent={project.status === 'Completed' ? 'emerald' : 'gold'}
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
  onToggleSubtask: (projectId: string, taskId: string, subtaskId: string) => void;
  onAddComment: (projectId: string, body: string) => void;
  onAcceptDeliverable: (projectId: string, deliverableId: string) => void;
  onRequestDeliverableRevision: (projectId: string, deliverableId: string, note: string) => void;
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
  onToggleSubtask,
  onAddComment,
  onAcceptDeliverable,
  onRequestDeliverableRevision,
}: ProjectDetailsScreenProps) {
  const [section, setSection] = useState<ProjectSection>('overview');
  const [taskFilter, setTaskFilter] = useState<'all' | 'open' | 'done'>('all');
  const [changesMilestone, setChangesMilestone] = useState<ProjectMilestone | null>(null);
  const [changeNote, setChangeNote] = useState('');
  const [commentDraft, setCommentDraft] = useState('');
  const [revisingDeliverable, setRevisingDeliverable] = useState<ProjectDeliverable | null>(null);
  const [deliverableNote, setDeliverableNote] = useState('');

  const sectionTabs: { id: ProjectSection; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'tasks', label: `Tasks` },
    { id: 'discuss', label: `Discuss` },
    { id: 'deliverables', label: 'Deliverables' },
    { id: 'files', label: 'Files' },
  ];

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    onAddComment(project.id, commentDraft.trim());
    setCommentDraft('');
  };

  return (
    <div className="px-5 pt-4 pb-8 space-y-5 animate-vex-fade">
      {/* Detail Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Projects</span>
        </button>
        <span className="font-mono text-xs text-[#A8A294] tabular-nums">
          {project.code}
        </span>
      </div>

      {/* Overview Header */}
      <section className="space-y-3">
        <ProjectStatusLabel status={project.status} />
        <h1 className="font-display text-[22px] leading-[1.2] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          {project.title}
        </h1>
        <p className="text-[13px] leading-relaxed text-[#A8A294]">
          {project.summary}
        </p>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A8A294]">Delivery progress</span>
            <span className="font-mono text-[#FFFFFF] tabular-nums">
              {project.progressPercent}%
            </span>
          </div>
          <ProgressBar
            percent={project.progressPercent}
            accent={project.status === 'Completed' ? 'emerald' : 'gold'}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenBookMeeting(project)}
            className="min-h-[44px] px-3 rounded-xl bg-[#D4AF37] text-[#050505] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#B8962E] cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book lead</span>
          </button>
          <WhatsAppRefButton
            referenceCode={project.code}
            contextTitle={project.title}
            label="WhatsApp"
            className="w-full justify-center"
          />
        </div>
      </section>

      {/* Segmented Project Sub-Navigation */}
      <div
        role="tablist"
        aria-label="Project workspace sections"
        className="flex items-center gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820] overflow-x-auto"
      >
        {sectionTabs.map((t) => {
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(t.id)}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D4AF37] text-[#050505]'
                  : 'text-[#A8A294] hover:text-[#FFFFFF]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB: Metadata, Milestones, Timeline */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 pt-1 pb-3 border-b border-[#2B2820] text-xs">
            <div>
              <p className="text-[#7A7568] mb-0.5">Division</p>
              <p className="text-[#FFFFFF] font-medium leading-snug">
                {project.divisionName}
              </p>
            </div>
            <div>
              <p className="text-[#7A7568] mb-0.5">Target window</p>
              <p className="text-[#FFFFFF] font-medium tabular-nums">
                {project.targetWindow}
              </p>
            </div>
            <div>
              <p className="text-[#7A7568] mb-0.5">Lead contact</p>
              <p className="text-[#FFFFFF] font-medium">{project.leadContact}</p>
            </div>
            <div>
              <p className="text-[#7A7568] mb-0.5">Last update</p>
              <p className="text-[#FFFFFF] font-medium">{project.updatedLabel}</p>
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="font-display text-[16px] font-semibold text-[#FFFFFF]">
              Milestones & approvals
            </h2>
            <div className="space-y-3">
              {project.milestones.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    {m.state === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    ) : m.state === 'awaiting_approval' ? (
                      <Clock className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                    ) : m.state === 'changes_requested' ? (
                      <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
                    ) : m.state === 'active' ? (
                      <Clock className="w-4 h-4 text-[#E5C76B] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#4F4A3D] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-[13.5px] font-medium text-[#FFFFFF] leading-snug">
                        {m.title}
                      </p>
                      <p className="text-[11px] text-[#A8A294] tabular-nums">
                        {m.targetDate} ·{' '}
                        {m.state === 'awaiting_approval'
                          ? 'Awaiting your approval'
                          : m.state === 'changes_requested'
                          ? 'Changes requested'
                          : m.state === 'completed'
                          ? m.approvedAt
                            ? `Approved ${m.approvedAt}`
                            : 'Completed'
                          : m.state === 'active'
                          ? 'In progress'
                          : 'Upcoming'}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#A8A294]">
                    {m.summary}
                  </p>
                  {m.changeRequestNote && (
                    <div className="rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/25 p-2.5 text-[11px] text-[#FDE68A]">
                      Note sent: {m.changeRequestNote}
                    </div>
                  )}
                  {m.state === 'awaiting_approval' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onApproveMilestone(project.id, m.id)}
                        className="min-h-[44px] px-3 rounded-xl bg-[#10B981] text-[#050505] text-xs font-semibold hover:bg-[#34D399] cursor-pointer whitespace-nowrap"
                      >
                        Approve milestone
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setChangesMilestone(m);
                          setChangeNote('');
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-[#FFFFFF] text-xs font-medium hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
                      >
                        Request changes
                      </button>
                    </div>
                  )}
                  {m.state === 'completed' && (
                    <ServiceRatingCard
                      prompt="Rate this milestone delivery"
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

          <section className="space-y-3">
            <h2 className="font-display text-[16px] font-semibold text-[#FFFFFF]">
              Timeline & activity history
            </h2>
            <div className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
              {project.updates.map((upd) => (
                <div key={upd.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#A8A294]">
                    <span className="font-medium text-[#E4E2DC]">{upd.author}</span>
                    <span className="tabular-nums">{upd.dateLabel}</span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#A8A294]">
                    {upd.note}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenSupportForProject(project.id)}
              className="min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
            >
              <LifeBuoy className="w-3.5 h-3.5 text-[#E5C76B]" />
              <span>Project support</span>
            </button>
            <button
              type="button"
              onClick={onOpenTeam}
              className="min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#F0D57A]" />
              <span>Team access</span>
            </button>
          </div>
        </div>
      )}

      {/* TASKS & SUBTASKS TAB */}
      {section === 'tasks' && (() => {
        const totalSubs = project.tasks.reduce((sum, t) => sum + t.subtasks.length, 0);
        const doneSubs = project.tasks.reduce(
          (sum, t) => sum + t.subtasks.filter((s) => s.completed).length,
          0
        );
        const visibleTasks = project.tasks
          .map((task) => ({
            ...task,
            filteredSubtasks: task.subtasks.filter((s) =>
              taskFilter === 'all' ? true : taskFilter === 'done' ? s.completed : !s.completed
            ),
          }))
          .filter((task) => taskFilter === 'all' || task.filteredSubtasks.length > 0);

        return (
          <section className="space-y-3">
            {project.tasks.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A8A294]">Subtasks completed</span>
                  <span className="font-mono text-[#FFFFFF] tabular-nums">
                    {doneSubs}/{totalSubs}
                  </span>
                </div>
                <div
                  role="tablist"
                  aria-label="Filter subtasks"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820]"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'open', label: 'Open' },
                      { id: 'done', label: 'Completed' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={taskFilter === opt.id}
                      onClick={() => setTaskFilter(opt.id)}
                      className={`min-h-[44px] rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        taskFilter === opt.id
                          ? 'bg-[#D4AF37] text-[#050505]'
                          : 'text-[#A8A294] hover:text-[#FFFFFF]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {visibleTasks.length === 0 ? (
              <EmptyStateView
                title={project.tasks.length === 0 ? 'No active tasks' : 'No matching subtasks'}
                description={
                  project.tasks.length === 0
                    ? 'Delivery tasks and checkable subtasks for this engagement appear here.'
                    : 'Switch filter to inspect other subtasks in this project.'
                }
                actionLabel={project.tasks.length > 0 ? 'Show all subtasks' : undefined}
                onAction={project.tasks.length > 0 ? () => setTaskFilter('all') : undefined}
              />
            ) : (
              visibleTasks.map((task) => {
                const done = task.subtasks.filter((s) => s.completed).length;
                const pct =
                  task.subtasks.length > 0
                    ? Math.round((done / task.subtasks.length) * 100)
                    : 0;
                return (
                  <div
                    key={task.id}
                    className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[14px] font-semibold text-[#FFFFFF]">
                          {task.title}
                        </h3>
                        <span className="font-mono text-[11px] text-[#A8A294] tabular-nums shrink-0">
                          {done}/{task.subtasks.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A8A294]">
                        {task.assignee} · Due {task.dueDate}
                      </p>
                    </div>

                    <ProgressBar percent={pct} accent={pct === 100 ? 'emerald' : 'antique'} />

                    <div className="divide-y divide-[#2B2820]">
                      {task.filteredSubtasks.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          aria-pressed={sub.completed}
                          onClick={() => onToggleSubtask(project.id, task.id, sub.id)}
                          className="w-full min-h-[44px] py-2 flex items-center gap-2.5 text-left cursor-pointer"
                        >
                          {sub.completed ? (
                            <CheckSquare className="w-4 h-4 text-[#10B981] shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-[#7A7568] shrink-0" />
                          )}
                          <span
                            className={`text-[13px] ${
                              sub.completed
                                ? 'text-[#7A7568] line-through'
                                : 'text-[#FFFFFF]'
                            }`}
                          >
                            {sub.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        );
      })()}

      {/* DISCUSSION & COMMENTS TAB */}
      {section === 'discuss' && (
        <section className="space-y-4">
          {project.comments.length === 0 ? (
            <EmptyStateView
              title="Start the project thread"
              description="Post a question, decision, or review note directly to your VEXNOVA LABS team."
            />
          ) : (
            <div className="space-y-2.5">
              {project.comments.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl p-3.5 space-y-1 border ${
                    c.isFromCustomer
                      ? 'bg-[#D4AF37]/15 border-[#D4AF37]/35'
                      : 'bg-[#141414] border-[#2B2820]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[#A8A294]">
                    <span className="font-medium text-[#FFFFFF] inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3 h-3 text-[#F0D57A]" />
                      {c.author}
                    </span>
                    <span className="tabular-nums">{c.createdAt}</span>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#E4E2DC]">
                    {c.body}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handlePostComment} className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="project-comment-input"
                className="text-xs font-medium text-[#E4E2DC]"
              >
                Post a comment
              </label>
              <span className="font-mono text-[10.5px] text-[#A8A294] tabular-nums">
                {commentDraft.length}/500
              </span>
            </div>
            <textarea
              id="project-comment-input"
              rows={3}
              maxLength={500}
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder={`Add a comment on ${project.code}...`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[13px] text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
            <button
              type="submit"
              disabled={!commentDraft.trim()}
              className="w-full min-h-[44px] rounded-xl bg-[#D4AF37] text-[#050505] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#B8962E] disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post comment</span>
            </button>
          </form>
        </section>
      )}

      {/* DELIVERABLE CENTER TAB */}
      {section === 'deliverables' && (
        <section className="space-y-3">
          {project.deliverables.length === 0 ? (
            <EmptyStateView
              title="No deliverables published yet"
              description="Approved builds, reports, and signed-off handoff artifacts will appear here."
            />
          ) : (
            project.deliverables.map((del) => (
              <div
                key={del.id}
                className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#A8A294] tabular-nums">
                      {del.version} · {del.deliveredAt} ·{' '}
                      <span
                        className={
                          del.status === 'Accepted'
                            ? 'text-[#10B981]'
                            : del.status === 'Revision Requested'
                            ? 'text-[#FBBF24]'
                            : 'text-[#E5C76B]'
                        }
                      >
                        {del.status}
                      </span>
                    </p>
                    <h3 className="text-[14px] font-semibold text-[#FFFFFF] mt-0.5">
                      {del.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={`Download ${del.fileName}`}
                    onClick={() =>
                      downloadDocumentSample({
                        id: del.id,
                        scopeType: 'project',
                        scopeId: project.id,
                        fileName: del.fileName,
                        category: 'Report',
                        sizeLabel: del.sizeLabel,
                        uploadedAt: del.deliveredAt,
                        uploadedBy: project.leadContact,
                        downloadContent: del.downloadContent,
                      })
                    }
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-[#0D0D0D] border border-[#2B2820] flex items-center justify-center text-[#FFFFFF] hover:border-[#D4AF37]/45 cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-[#A8A294]">
                  {del.summary}
                </p>

                {del.revisionNote && (
                  <p className="text-[11px] text-[#FDE68A]">
                    Revision note: {del.revisionNote}
                  </p>
                )}

                {del.status !== 'Accepted' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onAcceptDeliverable(project.id, del.id)}
                      className="min-h-[44px] px-3 rounded-xl bg-[#10B981] text-[#050505] text-xs font-semibold hover:bg-[#34D399] cursor-pointer whitespace-nowrap"
                    >
                      Accept deliverable
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevisingDeliverable(del);
                        setDeliverableNote('');
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-[#0D0D0D] border border-[#2B2820] text-[#FFFFFF] text-xs font-medium hover:border-[#D4AF37]/45 cursor-pointer whitespace-nowrap"
                    >
                      Request revision
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* DOCUMENT LIBRARY TAB */}
      {section === 'files' && (
        <AttachmentPanel
          title="Document library"
          scopeType="project"
          scopeId={project.id}
          uploadedBy={uploadedBy}
          files={project.documents}
          onUpload={(doc) => onUploadFile(project.id, doc)}
          onRemove={(docId) => onRemoveFile(project.id, docId)}
        />
      )}

      {/* Request Milestone Changes Modal */}
      {changesMilestone && (
        <AccessibleSheetModal
          titleId="milestone-changes-title"
          onClose={() => setChangesMilestone(null)}
        >
          <div className="flex items-center justify-between">
            <h2
              id="milestone-changes-title"
              className="font-display text-[17px] font-semibold text-[#FFFFFF]"
            >
              Request changes
            </h2>
            <button
              type="button"
              onClick={() => setChangesMilestone(null)}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-[#1C1C1A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#A8A294]">
            Describe what should be adjusted on{' '}
            <span className="text-[#FFFFFF] font-medium">{changesMilestone.title}</span>.
          </p>
          <div className="space-y-1.5">
            <label
              htmlFor="milestone-change-note"
              className="block text-xs font-medium text-[#E4E2DC]"
            >
              Requested adjustments
            </label>
            <textarea
              id="milestone-change-note"
              rows={3}
              maxLength={500}
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="List specific items or acceptance criteria..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[13px] text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>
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
            className="w-full min-h-[46px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium hover:bg-[#B8962E] disabled:opacity-50 cursor-pointer"
          >
            Send change request
          </button>
        </AccessibleSheetModal>
      )}

      {/* Request Deliverable Revision Modal */}
      {revisingDeliverable && (
        <AccessibleSheetModal
          titleId="revise-deliverable-title"
          onClose={() => setRevisingDeliverable(null)}
        >
          <div className="flex items-center justify-between">
            <h2
              id="revise-deliverable-title"
              className="font-display text-[17px] font-semibold text-[#FFFFFF]"
            >
              Revise deliverable
            </h2>
            <button
              type="button"
              onClick={() => setRevisingDeliverable(null)}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#A8A294] hover:bg-[#1C1C1A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="deliverable-revision-note"
              className="block text-xs font-medium text-[#E4E2DC]"
            >
              Revision note for {revisingDeliverable.title}
            </label>
            <textarea
              id="deliverable-revision-note"
              rows={3}
              maxLength={500}
              value={deliverableNote}
              onChange={(e) => setDeliverableNote(e.target.value)}
              placeholder={`Notes for ${revisingDeliverable.title}...`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#2B2820] text-[13px] text-[#FFFFFF] placeholder-[#7A7568] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>
          <button
            type="button"
            disabled={!deliverableNote.trim()}
            onClick={() => {
              onRequestDeliverableRevision(
                project.id,
                revisingDeliverable.id,
                deliverableNote.trim()
              );
              setRevisingDeliverable(null);
            }}
            className="w-full min-h-[46px] rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium hover:bg-[#B8962E] disabled:opacity-50 cursor-pointer"
          >
            Submit revision request
          </button>
        </AccessibleSheetModal>
      )}
    </div>
  );
}
