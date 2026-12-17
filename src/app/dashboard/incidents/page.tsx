"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Filter, Plus } from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";
import { QuickCreateIncidentModal } from "@/components/QuickCreateIncidentModal";
import { SeverityBadge, StatusBadge } from "@/components/StatusBadges";
import { IncidentStatus, Severity } from "@/types/incident";

export default function IncidentsListPage() {
  const { data, loading, environment, searchQuery } = useDashboard();

  const [statusFilter, setStatusFilter] = useState<IncidentStatus | "All">("All");
  const [sevFilter, setSevFilter] = useState<Severity | "All">("All");
  const [modalOpen, setModalOpen] = useState(false);

  const incidents = useMemo(() => {
    if (!data) return [];
    return data.incidents.filter((inc) => {
      if (environment !== "all" && inc.environment !== environment) return false;
      if (statusFilter !== "All" && inc.status !== statusFilter) return false;
      if (sevFilter !== "All" && inc.severity !== sevFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !inc.id.toLowerCase().includes(q) &&
        !inc.title.toLowerCase().includes(q) &&
        !inc.service.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, environment, statusFilter, sevFilter, searchQuery]);

  if (loading || !data) {
    return <div className="h-64 border border-white/[0.1] bg-[#111111] animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Incidents
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            All incidents correlated with Hindsight memory recall.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#C8FF00] px-4 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          New Incident
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 border border-white/[0.1] bg-[#111111] p-3">
        <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-zinc-500 px-1">
          <Filter className="h-3.5 w-3.5" />
          Filter:
        </span>

        <div className="flex items-center gap-1">
          {(["All", "Active", "Investigating", "Resolved"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                statusFilter === s
                  ? "bg-white text-[#0A0A0A] font-semibold"
                  : "border border-white/[0.1] text-zinc-400 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <select
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value as Severity | "All")}
          className="rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-1.5 text-xs text-zinc-200 focus:outline-none"
        >
          <option value="All">All Severities</option>
          <option value="SEV-1">SEV-1 Critical</option>
          <option value="SEV-2">SEV-2 High</option>
          <option value="SEV-3">SEV-3 Medium</option>
          <option value="SEV-4">SEV-4 Low</option>
        </select>

        <span className="ml-auto font-mono text-[11px] text-zinc-500 tabular-nums">
          {incidents.length} shown
        </span>
      </div>

      <div className="divide-y divide-white/[0.08] border border-white/[0.1] bg-[#111111]">
        {incidents.map((inc) => (
          <Link
            key={inc.id}
            href={`/dashboard/incidents/${inc.id}`}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 hover:bg-[#171717] transition-colors"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#C8FF00]">
                  {inc.id}
                </span>
                <SeverityBadge severity={inc.severity} />
                <StatusBadge status={inc.status} />
                <span className="font-mono text-[11px] text-zinc-400">{inc.service}</span>
              </div>
              <div className="text-sm font-semibold text-white">{inc.title}</div>
              <p className="text-xs text-zinc-400 line-clamp-1">{inc.description}</p>
            </div>

            <div className="flex items-center gap-4 font-mono text-[11px] shrink-0">
              <span className="text-zinc-400">
                {inc.investigation.recalledMemoryIds[0] || "Cold Start"}
              </span>
              <span className="text-[#C8FF00] tabular-nums">{inc.mttrLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
            </div>
          </Link>
        ))}
      </div>

      <QuickCreateIncidentModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
