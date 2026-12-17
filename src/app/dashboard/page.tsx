"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Circle,
  Copy,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";
import { QuickCreateIncidentModal } from "@/components/QuickCreateIncidentModal";
import { SeverityBadge, StatusBadge } from "@/components/StatusBadges";
import { MemoryEntry } from "@/types/incident";

export default function UnifiedWorkspacePage() {
  const { data, loading, refresh } = useDashboard();

  const [filter, setFilter] = useState<"All" | "Active" | "Resolved">("All");
  const [selectedId, setSelectedId] = useState<string>("INC-005");
  const [quickOpen, setQuickOpen] = useState(false);
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const [resolving, setResolving] = useState(false);
  const [lessonDraft, setLessonDraft] = useState("");
  const [showResolveBox, setShowResolveBox] = useState(false);

  const [askQuery, setAskQuery] = useState("");
  const [asking, setAsking] = useState(false);
  const [askResult, setAskResult] = useState<{
    answer: string;
    citedMemories: MemoryEntry[];
    latencyMs: number;
  } | null>(null);

  const visibleIncidents = useMemo(() => {
    if (!data) return [];
    return data.incidents.filter((inc) => {
      if (filter === "Active") return inc.status !== "Resolved";
      if (filter === "Resolved") return inc.status === "Resolved";
      return true;
    });
  }, [data, filter]);

  const selectedIncident = useMemo(() => {
    if (!data || data.incidents.length === 0) return null;
    return (
      data.incidents.find((i) => i.id === selectedId) ||
      visibleIncidents[0] ||
      data.incidents[0]
    );
  }, [data, selectedId, visibleIncidents]);

  useEffect(() => {
    setShowResolveBox(false);
    setShowAllLogs(false);
    if (selectedIncident) {
      const topRc =
        selectedIncident.investigation.possibleRootCauses[0]?.title ||
        selectedIncident.title;
      const topFix =
        selectedIncident.investigation.recommendedSteps[0]?.label ||
        "Apply verified mitigation";
      setLessonDraft(`${selectedIncident.service}: ${topRc}. Fix: ${topFix}`);
    }
  }, [selectedIncident?.id]);

  if (loading || !data || !selectedIncident) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-14 border border-white/[0.1] bg-[#111111]" />
        <div className="h-[520px] border border-white/[0.1] bg-[#111111]" />
      </div>
    );
  }

  const activeCount = data.incidents.filter((i) => i.status !== "Resolved").length;
  const resolvedCount = data.incidents.filter((i) => i.status === "Resolved").length;

  const recalledMemory = data.memories.find((m) =>
    selectedIncident.investigation.recalledMemoryIds.includes(m.id)
  );
  const topRootCause = selectedIncident.investigation.possibleRootCauses[0];

  async function toggleStep(stepId: string) {
    if (!selectedIncident) return;
    await fetch(`/api/incidents/${selectedIncident.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggleStepId: stepId }),
    });
    await refresh();
  }

  async function handleResolveAndSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedIncident) return;
    setResolving(true);
    try {
      await fetch(`/api/incidents/${selectedIncident.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolveAndRetain: true,
          rootCause: topRootCause?.title || selectedIncident.title,
          resolutionSummary:
            selectedIncident.investigation.recommendedSteps[0]?.label ||
            "Verified mitigation applied",
          lessonLearned: lessonDraft,
        }),
      });
      await refresh();
      setShowResolveBox(false);
    } finally {
      setResolving(false);
    }
  }

  async function runAsk(queryText: string) {
    if (!queryText.trim()) return;
    setAskQuery(queryText);
    setAsking(true);
    try {
      const res = await fetch("/api/hindsight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "reflect", query: queryText }),
      });
      if (res.ok) {
        const json = await res.json();
        setAskResult(json);
        await refresh();
      }
    } finally {
      setAsking(false);
    }
  }

  function copyCmd(cmd: string) {
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1300);
  }

  const displayedLogs = showAllLogs
    ? selectedIncident.logs
    : selectedIncident.logs.slice(0, 4);

  return (
    <div className="space-y-5">
      {/* Flush 4-Cell Metric Strip (Swiss Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/[0.1] bg-[#111111] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1]">
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Active
          </span>
          <span className="font-mono text-base font-semibold text-rose-400 tabular-nums">
            {activeCount}
          </span>
        </div>
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Resolved
          </span>
          <span className="font-mono text-base font-semibold text-emerald-400 tabular-nums">
            {resolvedCount}
          </span>
        </div>
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Memories
          </span>
          <span className="font-mono text-base font-semibold text-white tabular-nums">
            {data.memories.length}
          </span>
        </div>
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            MTTR Drop
          </span>
          <span className="font-mono text-base font-semibold text-[#C8FF00] tabular-nums">
            44m → 3m
          </span>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/[0.1] bg-[#0A0A0A] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.1]">
        {/* LEFT PANE: Incident Queue */}
        <div className="lg:col-span-4 bg-[#111111] flex flex-col">
          <div className="flex items-center justify-between border-b border-white/[0.1] px-4 h-11">
            <div className="flex items-center h-11 gap-3">
              {(["All", "Active", "Resolved"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`h-11 border-b-2 text-xs font-medium transition-colors ${
                    filter === tab
                      ? "border-white text-white"
                      : "border-transparent text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => setQuickOpen(true)}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#C8FF00] hover:underline"
            >
              <Plus className="h-3 w-3" />
              Simulate
            </button>
          </div>

          <div className="divide-y divide-white/[0.08] max-h-[620px] overflow-y-auto">
            {visibleIncidents.map((inc) => {
              const isSelected = inc.id === selectedIncident.id;
              const hasMemory = inc.investigation.recalledMemoryIds.length > 0;
              return (
                <button
                  key={inc.id}
                  onClick={() => setSelectedId(inc.id)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    isSelected
                      ? "bg-[#1A1A1A] border-l-2 border-[#C8FF00]"
                      : "hover:bg-[#151515] border-l-2 border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-white">
                        {inc.id}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {inc.service}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        inc.status === "Resolved"
                          ? "text-emerald-400"
                          : inc.status === "Investigating"
                            ? "text-[#C8FF00]"
                            : "text-rose-400"
                      }`}
                    >
                      {inc.status}
                    </span>
                  </div>

                  <div className="text-xs font-medium text-zinc-200 line-clamp-1">
                    {inc.title}
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-zinc-500">
                    <span>
                      {hasMemory ? (
                        <span className="text-[#C8FF00]">
                          Recalled {inc.investigation.recalledMemoryIds[0]}
                        </span>
                      ) : (
                        "Cold Start"
                      )}
                    </span>
                    <span className="tabular-nums">{inc.mttrLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANE: Selected Incident Workspace */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 bg-[#0A0A0A]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/[0.1] pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#C8FF00]">
                  {selectedIncident.id}
                </span>
                <SeverityBadge severity={selectedIncident.severity} />
                <StatusBadge status={selectedIncident.status} />
                <span className="font-mono text-xs text-zinc-400">
                  {selectedIncident.service}
                </span>
              </div>
              <h1 className="text-lg font-semibold text-white">
                {selectedIncident.title}
              </h1>
              <p className="text-xs text-zinc-400">{selectedIncident.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedIncident.status !== "Resolved" ? (
                <button
                  onClick={() => setShowResolveBox((v) => !v)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#C8FF00] px-3.5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Resolve &amp; Save Lesson
                </button>
              ) : (
                <span className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-3 font-mono text-[11px] text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Resolved · {selectedIncident.mttrLabel}
                </span>
              )}
            </div>
          </div>

          {showResolveBox && selectedIncident.status !== "Resolved" && (
            <form
              onSubmit={handleResolveAndSave}
              className="border border-[#C8FF00]/40 bg-[#111111] p-4 space-y-3"
            >
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#C8FF00]">
                Retain lesson to Hindsight Memory Bank:
              </div>
              <textarea
                rows={2}
                required
                value={lessonDraft}
                onChange={(e) => setLessonDraft(e.target.value)}
                className="w-full rounded-sm border border-white/[0.15] bg-[#0A0A0A] px-3 py-2 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowResolveBox(false)}
                  className="rounded-sm border border-white/[0.12] px-3 py-1.5 text-xs text-zinc-300 hover:bg-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolving}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#C8FF00] px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
                >
                  {resolving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Confirm &amp; Retain
                </button>
              </div>
            </form>
          )}

          {/* Hindsight Recall Callout */}
          {recalledMemory ? (
            <div className="border border-[#C8FF00]/45 bg-[#C8FF00]/[0.05] p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#C8FF00]">
                  <BrainCircuit className="h-4 w-4" />
                  HINDSIGHT RECALLED {recalledMemory.id} FROM {recalledMemory.incidentId}
                </span>
                <span className="text-zinc-200 tabular-nums">
                  {selectedIncident.investigation.confidenceLevel}% conf · MTTR{" "}
                  {selectedIncident.mttrLabel}
                </span>
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">
                <span className="text-zinc-400">Stored Lesson:</span>{" "}
                {recalledMemory.lessonLearned}
              </p>
            </div>
          ) : (
            <div className="border border-white/[0.1] bg-[#111111] px-4 py-3 flex items-center justify-between text-xs text-zinc-400">
              <span>
                Cold Start: No prior Hindsight memory existed when this incident occurred.
              </span>
              {selectedIncident.lessonLearned && (
                <span className="font-mono text-[11px] text-[#C8FF00]">
                  Lesson Retained ✓
                </span>
              )}
            </div>
          )}

          {/* Root Cause + Mitigation Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 border border-white/[0.1] divide-y md:divide-y-0 md:divide-x divide-white/[0.1] bg-[#111111]">
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <span>AI ROOT CAUSE</span>
                <span className="text-[#C8FF00]">
                  {selectedIncident.investigation.confidenceLevel}% MATCH
                </span>
              </div>
              <div className="text-sm font-semibold text-white">
                {topRootCause?.title || "Analyzing telemetry..."}
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {topRootCause?.explanation}
              </p>
            </div>

            <div className="p-4 space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                RECOMMENDED FIX
              </div>
              <div className="space-y-2">
                {selectedIncident.investigation.recommendedSteps.map((step) => (
                  <div key={step.id} className="space-y-1">
                    <button
                      onClick={() => toggleStep(step.id)}
                      className="flex w-full items-start gap-2 text-left text-xs"
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#C8FF00] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-500 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          step.done ? "text-zinc-500 line-through" : "text-zinc-200"
                        }
                      >
                        {step.label}
                      </span>
                    </button>
                    {step.command && (
                      <div className="ml-6 flex items-center justify-between gap-2 rounded-sm border border-white/[0.08] bg-[#0A0A0A] px-2 py-1 font-mono text-[10px] text-zinc-300">
                        <span className="truncate">{step.command}</span>
                        <button
                          onClick={() => copyCmd(step.command!)}
                          className="text-zinc-400 hover:text-white shrink-0"
                        >
                          {copiedCmd === step.command ? (
                            <CheckCircle2 className="h-3 w-3 text-[#C8FF00]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Logs */}
          <div className="border border-white/[0.1] bg-[#0D0D0D]">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.1] bg-[#111111] text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5 font-mono">
                <Terminal className="h-3.5 w-3.5 text-[#C8FF00]" />
                Logs ({selectedIncident.logs.length})
              </span>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                {selectedIncident.logs.length > 4 && (
                  <button
                    onClick={() => setShowAllLogs((v) => !v)}
                    className="text-[#C8FF00] hover:underline"
                  >
                    {showAllLogs ? "Show less" : "Show all"}
                  </button>
                )}
                <Link
                  href={`/dashboard/incidents/${selectedIncident.id}`}
                  className="inline-flex items-center gap-1 text-zinc-300 hover:text-white"
                >
                  Full view <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
            <div className="p-3 font-mono text-[11px] space-y-1 max-h-44 overflow-y-auto">
              {displayedLogs.map((l) => (
                <div
                  key={l.id}
                  className={`flex gap-2 px-1.5 py-0.5 ${
                    l.highlight ? "bg-rose-500/12 text-rose-300" : "text-zinc-400"
                  }`}
                >
                  <span className="text-zinc-600 shrink-0">{l.timestamp}</span>
                  <span
                    className={
                      l.level === "ERROR"
                        ? "text-rose-400"
                        : l.level === "WARN"
                          ? "text-amber-400"
                          : "text-zinc-300"
                    }
                  >
                    [{l.level}]
                  </span>
                  <span className="truncate">{l.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ask Hindsight Bar */}
      <div className="border border-white/[0.1] bg-[#111111] p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAsk(askQuery);
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              value={askQuery}
              onChange={(e) => setAskQuery(e.target.value)}
              placeholder="Ask Hindsight anything across past incidents..."
              className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#C8FF00] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={asking}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-white/[0.15] bg-[#1A1A1A] px-4 py-2 text-xs font-medium text-white hover:bg-[#222222] disabled:opacity-60"
          >
            {asking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[#C8FF00]" />
            )}
            Ask Memory
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mr-1">
            Quick ask:
          </span>
          {[
            "Why does checkout-api return 504s?",
            "How do we fix JWT unknown kid errors?",
            "What causes payment webhook retry storms?",
          ].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => runAsk(q)}
              className="rounded-sm border border-white/[0.1] bg-[#0A0A0A] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/30 hover:text-white"
            >
              {q}
            </button>
          ))}
        </div>

        {askResult && (
          <div className="border border-[#C8FF00]/40 bg-[#0A0A0A] p-3.5 text-xs text-zinc-200 whitespace-pre-line">
            <div className="font-mono text-[10px] text-[#C8FF00] mb-1.5">
              HINDSIGHT ANSWER · {askResult.latencyMs}ms
            </div>
            {askResult.answer}
          </div>
        )}
      </div>

      <QuickCreateIncidentModal open={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
}
