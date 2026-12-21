import type { PublicComplaintStatus } from '@/lib/complaints/status';

export type StatusTone = {
  dot: string;
  badge: string;
  text: string;
  bar: string;
  ring: string;
  soft: string;
};

export const STATUS_TONE: Record<PublicComplaintStatus, StatusTone> = {
  NEW: {
    dot: 'bg-[#4F4BC9]',
    badge: 'border-[#4F4BC9]/20 bg-[#4F4BC9]/[0.07] text-[#3A37A8]',
    text: 'text-[#3A37A8]',
    bar: 'bg-[#4F4BC9]',
    ring: 'ring-[#4F4BC9]/25 border-[#4F4BC9]/40',
    soft: 'bg-[#4F4BC9]/[0.05]',
  },
  UNDER_REVIEW: {
    dot: 'bg-[#C99A1C]',
    badge: 'border-[#C99A1C]/30 bg-[#E8C547]/[0.16] text-[#7A5A06]',
    text: 'text-[#7A5A06]',
    bar: 'bg-[#D8AE2E]',
    ring: 'ring-[#D8AE2E]/30 border-[#C99A1C]/50',
    soft: 'bg-[#E8C547]/[0.10]',
  },
  RESOLVED: {
    dot: 'bg-emerald-600',
    badge: 'border-emerald-600/20 bg-emerald-600/[0.07] text-emerald-800',
    text: 'text-emerald-800',
    bar: 'bg-emerald-600',
    ring: 'ring-emerald-600/25 border-emerald-600/40',
    soft: 'bg-emerald-600/[0.05]',
  },
  CLOSED: {
    dot: 'bg-slate-400',
    badge: 'border-slate-300/70 bg-slate-100 text-slate-600',
    text: 'text-slate-600',
    bar: 'bg-slate-400',
    ring: 'ring-slate-400/25 border-slate-400/50',
    soft: 'bg-slate-100/70',
  },
};
