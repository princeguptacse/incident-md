import React from "react";
import { IncidentStatus, MemoryType, Severity } from "@/types/incident";

export function SeverityBadge({ severity }: { severity: Severity }) {
  const styles: Record<Severity, string> = {
    "SEV-1": "border-rose-500/40 bg-rose-500/10 text-rose-400",
    "SEV-2": "border-amber-500/40 bg-amber-500/10 text-amber-400",
    "SEV-3": "border-white/20 bg-white/[0.04] text-zinc-300",
    "SEV-4": "border-white/10 bg-white/[0.02] text-zinc-400",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-tight ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const styles: Record<IncidentStatus, string> = {
    Active: "border-rose-500/40 bg-rose-500/10 text-rose-400",
    Investigating: "border-[#C8FF00]/40 bg-[#C8FF00]/10 text-[#C8FF00]",
    Resolved: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${styles[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 ${
          status === "Active"
            ? "bg-rose-400"
            : status === "Investigating"
              ? "bg-[#C8FF00] animate-pulse"
              : "bg-emerald-400"
        }`}
      />
      {status}
    </span>
  );
}

export function MemoryTypeBadge({ type }: { type: MemoryType }) {
  const labels: Record<MemoryType, { text: string; cls: string }> = {
    experience: {
      text: "EXPERIENCE",
      cls: "border-[#C8FF00]/35 bg-[#C8FF00]/10 text-[#C8FF00]",
    },
    world_fact: {
      text: "WORLD FACT",
      cls: "border-white/20 bg-white/[0.05] text-zinc-200",
    },
    mental_model: {
      text: "MENTAL MODEL",
      cls: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
    },
  };
  const cfg = labels[type];
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider ${cfg.cls}`}
    >
      {cfg.text}
    </span>
  );
}
