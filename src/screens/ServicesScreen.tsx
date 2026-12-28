import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  Mail,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import type { ServiceDivision, ServiceDivisionId } from '../domain/models';
import { VEXNOVA_BRAND } from '../data/sampleData';
import { SampleDataBanner } from '../components/VexnovaUI';

function DivisionIcon({ id }: { id: ServiceDivisionId }) {
  const cls = 'w-5 h-5 text-[#F0D57A] shrink-0';
  switch (id) {
    case 'software-engineering':
      return <Code2 className={cls} />;
    case 'ai-agentic-automation':
      return <Cpu className={cls} />;
    case 'cybersecurity-infrastructure':
      return <ShieldCheck className={cls} />;
    case 'research-emerging-tech':
      return <FlaskConical className={cls} />;
    case 'technology-consulting':
      return <Compass className={cls} />;
  }
}

interface ServicesScreenProps {
  divisions: ServiceDivision[];
  onSelectDivision: (divisionId: ServiceDivisionId) => void;
}

export function ServicesScreen({
  divisions,
  onSelectDivision,
}: ServicesScreenProps) {
  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-vex-fade">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          Services
        </h1>
        <p className="text-xs text-[#A8A294] mt-1">
          Five divisions from VEXNOVA LABS · {VEXNOVA_BRAND.tagline}
        </p>
      </div>

      {/* Current public focus callout */}
      <button
        type="button"
        onClick={() => onSelectDivision('ai-agentic-automation')}
        className="w-full rounded-2xl bg-[#141414] border border-[#D4AF37]/35 p-4 text-left hover:border-[#D4AF37]/55 transition-colors cursor-pointer space-y-1.5"
      >
        <p className="text-[11px] font-medium text-[#F0D57A]">
          Current focus
        </p>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF]">
            {VEXNOVA_BRAND.currentFocusTitle}
          </h2>
          <ChevronRight className="w-4 h-4 text-[#F0D57A] shrink-0" />
        </div>
        <p className="text-xs leading-relaxed text-[#A8A294]">
          {VEXNOVA_BRAND.currentFocusSummary}
        </p>
      </button>

      <div className="space-y-2.5">
        {divisions.map((div) => (
          <button
            key={div.id}
            type="button"
            onClick={() => onSelectDivision(div.id)}
            className="w-full rounded-2xl bg-[#141414] border border-[#2B2820] p-4 text-left hover:bg-[#1C1C1A] hover:border-[#D4AF37]/40 transition-all cursor-pointer flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#1C1C1A] border border-[#2B2820] flex items-center justify-center shrink-0 mt-0.5">
              <DivisionIcon id={div.id} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-mono text-[11px] text-[#A8A294] tabular-nums">
                {div.indexNumber}.{div.isCurrentFocus ? ' · Current focus' : ''}
              </p>
              <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF] leading-snug">
                {div.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#A8A294]">
                {div.tagline}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#A8A294] shrink-0 mt-1" />
          </button>
        ))}
      </div>

      <div className="pt-1">
        <SampleDataBanner compact />
      </div>
    </div>
  );
}

interface ServiceDetailScreenProps {
  division: ServiceDivision;
  onBack: () => void;
  onRequestService: (divisionId: ServiceDivisionId) => void;
}

export function ServiceDetailScreen({
  division,
  onBack,
  onRequestService,
}: ServiceDetailScreenProps) {
  return (
    <div className="px-5 pt-4 pb-8 space-y-6 animate-vex-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-[#E4E2DC] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Services</span>
        </button>
        <span className="font-mono text-xs text-[#A8A294] tabular-nums">
          Division {division.indexNumber}
        </span>
      </div>

      <section className="space-y-3">
        <div className="w-11 h-11 rounded-xl bg-[#141414] border border-[#2B2820] flex items-center justify-center">
          <DivisionIcon id={division.id} />
        </div>
        <h1 className="font-display text-[23px] leading-[1.2] font-semibold text-[#FFFFFF] tracking-[-0.02em]">
          {division.title}
        </h1>
        <p className="text-[14px] leading-relaxed text-[#E4E2DC]">
          {division.description}
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF]">
          Core solutions
        </h2>
        <ul className="divide-y divide-[#2B2820] border-t border-b border-[#2B2820]">
          {division.capabilities.map((cap, idx) => (
            <li
              key={idx}
              className="py-3 text-[13px] text-[#E4E2DC] flex items-start gap-2.5"
            >
              <span className="font-mono text-[11px] text-[#A8A294] tabular-nums mt-0.5">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </section>

      {division.products.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="font-display text-[15px] font-semibold text-[#FFFFFF]">
            Related platforms & concepts
          </h2>
          <div className="rounded-2xl bg-[#141414] border border-[#2B2820] p-4 space-y-2.5">
            {division.products.map((prod, idx) => (
              <p key={idx} className="text-xs text-[#E4E2DC] leading-relaxed">
                · {prod}
              </p>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-1">
        <p className="text-[11px] text-[#A8A294]">Engagement model</p>
        <p className="text-[13px] text-[#FFFFFF] font-medium">
          {division.engagementModel}
        </p>
      </section>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => onRequestService(division.id)}
          className="w-full min-h-[48px] px-5 rounded-xl bg-[#D4AF37] text-[#050505] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#B8962E] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
        >
          <span>Request this service</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={VEXNOVA_BRAND.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] flex items-center justify-center gap-1.5 hover:border-[#10B981]/50 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#10B981]" />
            <span>WhatsApp</span>
          </a>
          <a
            href={VEXNOVA_BRAND.emailHref}
            className="min-h-[44px] px-3 rounded-xl bg-[#141414] border border-[#2B2820] text-xs font-medium text-[#FFFFFF] flex items-center justify-center gap-1.5 hover:border-[#D4AF37]/45 transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 text-[#E5C76B]" />
            <span>Email labs</span>
          </a>
        </div>
      </div>
    </div>
  );
}
