import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  FileText,
  LifeBuoy,
} from 'lucide-react';
import type { DataViewState, Project, ProjectStatus } from '../domain/models';
import {
  EmptyStateView,
  ErrorStateView,
  ProgressBar,
  ProjectStatusLabel,
  SampleDataBanner,
  SkeletonCardList,
} from '../components/VexnovaUI';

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
        <h1 className="font-display text-[24px] font-semibold text-[#F3F4F8] tracking-[-0.02em]">
          Projects
        </h1>
        <p className="text-xs text-[#848B9F] mt-1">
          Track milestones, delivery status, and project updates.
        </p>
      </div>

      <SampleDataBanner compact />

      {/* Segmented Filter Controls */}
      <div
        className="flex items-center gap-1 p-1 rounded-xl bg-[#151821] border border-white/[0.06] overflow-x-auto"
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
                  ? 'bg-[#7C6AE6] text-white'
                  : 'text-[#9AA0B2] hover:text-[#F3F4F8]'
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
            const doneCount = project.milestones.filter(
              (m) => m.state === 'completed'
            ).length;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="w-full rounded-2xl bg-[#151821] border border-white/[0.08] p-4 text-left hover:border-white/[0.16] transition-all cursor-pointer space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#848B9F] tabular-nums mb-1">
                      {project.code} · {project.targetWindow}
                    </p>
                    <h2 className="font-display text-[16px] font-semibold text-[#F3F4F8] leading-snug">
                      {project.title}
                    </h2>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#848B9F] shrink-0 mt-1" />
                </div>

                <p className="text-xs leading-relaxed text-[#9AA0B2] line-clamp-2">
                  {project.summary}
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <ProjectStatusLabel status={project.status} />
                    <span className="font-mono text-[#B4B9C9] tabular-nums">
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
  onBack: () => void;
  onOpenSupportForProject: (projectId: string) => void;
}

export function ProjectDetailsScreen({
  project,
  onBack,
  onOpenSupportForProject,
}: ProjectDetailsScreenProps) {
  return (
    <div className="px-5 pt-4 pb-8 space-y-6 animate-vex-fade">
      {/* Detail Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#B4B9C9] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Projects</span>
        </button>
        <span className="font-mono text-xs text-[#848B9F] tabular-nums">
          {project.code}
        </span>
      </div>

      {/* Overview Header */}
      <section className="space-y-3">
        <ProjectStatusLabel status={project.status} />
        <h1 className="font-display text-[23px] leading-[1.2] font-semibold text-[#F3F4F8] tracking-[-0.02em]">
          {project.title}
        </h1>
        <p className="text-[13px] leading-relaxed text-[#B4B9C9]">
          {project.summary}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#848B9F]">
          <span>{project.divisionName}</span>
          <span aria-hidden="true">·</span>
          <span>Lead: {project.leadContact}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{project.targetWindow}</span>
        </div>
      </section>

      {/* Progress Block */}
      <section className="rounded-2xl bg-[#151821] border border-white/[0.08] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#B4B9C9]">
            Delivery progress
          </span>
          <span className="font-mono text-[15px] font-medium text-[#F3F4F8] tabular-nums">
            {project.progressPercent}%
          </span>
        </div>
        <ProgressBar
          percent={project.progressPercent}
          accent={project.status === 'Completed' ? 'emerald' : 'violet'}
        />
        <p className="text-[11px] text-[#848B9F]">{project.updatedLabel}</p>
      </section>

      {/* Milestones */}
      <section className="space-y-3">
        <h2 className="font-display text-[15px] font-semibold text-[#F3F4F8]">
          Milestones
        </h2>
        <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
          {project.milestones.map((m) => (
            <div key={m.id} className="py-3.5 flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {m.state === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                ) : m.state === 'active' ? (
                  <Clock className="w-4 h-4 text-[#60A5FA]" />
                ) : (
                  <Circle className="w-4 h-4 text-[#848B9F]" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-medium text-[#F3F4F8] leading-snug">
                    {m.title}
                  </p>
                  <span className="font-mono text-[11px] text-[#848B9F] whitespace-nowrap tabular-nums">
                    {m.targetDate}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#9AA0B2]">{m.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Updates */}
      <section className="space-y-3">
        <h2 className="font-display text-[15px] font-semibold text-[#F3F4F8]">
          Recent updates
        </h2>
        <div className="space-y-3">
          {project.updates.map((u) => (
            <div
              key={u.id}
              className="rounded-2xl bg-[#151821] border border-white/[0.06] p-3.5 space-y-1"
            >
              <p className="text-[11px] text-[#848B9F]">
                {u.author} · {u.dateLabel}
              </p>
              <p className="text-xs leading-relaxed text-[#D1D5E2]">{u.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Documents Reference */}
      {project.documents.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="font-display text-[15px] font-semibold text-[#F3F4F8]">
            Project documents
          </h2>
          <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
            {project.documents.map((doc) => (
              <div
                key={doc.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-[#9E8FF5] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F3F4F8] truncate">
                      {doc.fileName}
                    </p>
                    <p className="text-[11px] text-[#848B9F] tabular-nums">
                      {doc.category} · {doc.sizeLabel} · {doc.uploadedAt}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#848B9F]">
            Signed downloads will connect to Supabase Storage in Milestone 2.
          </p>
        </section>
      )}

      {/* Contextual Support CTA */}
      <button
        type="button"
        onClick={() => onOpenSupportForProject(project.id)}
        className="w-full min-h-[48px] px-5 rounded-xl bg-[#1C202B] border border-white/[0.12] text-[#F3F4F8] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#252A38] transition-colors cursor-pointer whitespace-nowrap"
      >
        <LifeBuoy className="w-4 h-4 text-[#60A5FA]" />
        <span>Contact project support</span>
      </button>
    </div>
  );
}
