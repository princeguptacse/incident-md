"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Cpu,
  History,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";
import { SeverityBadge, StatusBadge } from "@/components/StatusBadges";

export default function IncidentDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, loading, refresh } = useDashboard();

  const [logLevel, setLogLevel] = useState<"ALL" | "ERROR" | "WARN" | "INFO">("ALL");
  const [rerunning, setRerunning] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const incident = useMemo(() => {
    if (!data || !params?.id) return null;
    return data.incidents.find(
      (i) => i.id.toLowerCase() === String(params.id).toLowerCase()
    );
  }, [data, params?.id]);

  const [rootCauseInput, setRootCauseInput] = useState("");
  const [resolutionInput, setResolutionInput] = useState("");
  const [lessonInput, setLessonInput] = useState("");

  if (loading || !data) {
    return <div className="h-96 border border-white/[0.1] bg-[#111111] animate-pulse" />;
  }

  if (!incident) {
    return (
      <div className="border border-white/[0.1] bg-[#111111] p-8 text-center space-y-3">
        <h1 className="text-lg font-semibold text-white">Incident Not Found</h1>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#C8FF00] px-4 py-2 text-xs font-semibold text-[#0A0A0A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Workspace
        </Link>
      </div>
    );
  }

  const filteredLogs = incident.logs.filter(
    (l) => logLevel === "ALL" || l.level === logLevel
  );

  const recalledMemories = data.memories.filter((m) =>
    incident.investigation.recalledMemoryIds.includes(m.id)
  );
  const relatedIncidents = data.incidents.filter((i) =>
    incident.relatedIncidentIds.includes(i.id)
  );

  async function handleToggleStep(stepId: string) {
    if (!incident) return;
    await fetch(`/api/incidents/${incident.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggleStepId: stepId }),
    });
    await refresh();
  }

  async function handleRerunInvestigation() {
    if (!incident) return;
    setRerunning(true);
    try {
      await fetch("/api/investigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId: incident.id }),
      });
      await refresh();
    } finally {
      setRerunning(false);
    }
  }

  function openResolveModal() {
    if (!incident) return;
    setRootCauseInput(
      incident.investigation.possibleRootCauses[0]?.title || incident.title
    );
    setResolutionInput(
      incident.investigation.recommendedSteps[0]?.label ||
        "Applied verified mitigation runbook."
    );
    setLessonInput(
      incident.lessonLearned ||
        `${incident.service}: ${
          incident.investigation.possibleRootCauses[0]?.title || incident.title
        }. Mitigate via ${
          incident.investigation.recommendedSteps[0]?.label || "runbook steps"
        }.`
    );
    setResolveOpen(true);
  }

  async function handleResolveAndRetain(e: React.FormEvent) {
    e.preventDefault();
    if (!incident) return;
    setResolving(true);
    try {
      await fetch(`/api/incidents/${incident.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolveAndRetain: true,
          rootCause: rootCauseInput,
          resolutionSummary: resolutionInput,
          lessonLearned: lessonInput,
        }),
      });
      await refresh();
      setResolveOpen(false);
    } finally {
      setResolving(false);
    }
  }

  function copyCommand(cmd: string) {
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-2.5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Workspace
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-sm font-semibold text-[#C8FF00]">
              {incident.id}
            </span>
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
            <span className="rounded-sm border border-white/[0.12] bg-[#111111] px-2.5 py-0.5 font-mono text-xs text-zinc-200">
              {incident.service}
            </span>
            <span className="font-mono text-xs text-zinc-500">
              {incident.environment}
            </span>
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {incident.title}
          </h1>
          <p className="text-sm text-zinc-400 max-w-3xl">{incident.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleRerunInvestigation}
            disabled={rerunning}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-white/[0.14] bg-[#111111] px-3.5 text-xs font-medium text-zinc-200 hover:bg-[#1A1A1A] disabled:opacity-60"
          >
            {rerunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C8FF00]" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-[#C8FF00]" />
            )}
            Re-run Investigation
          </button>

          {incident.status !== "Resolved" ? (
            <button
              onClick={openResolveModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#C8FF00] px-4 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Resolve &amp; Retain to Hindsight
            </button>
          ) : (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-3.5 font-mono text-xs text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Resolved &amp; Retained
            </span>
          )}
        </div>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 border border-white/[0.1] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.1] bg-[#111111]">
        {[
          { label: "Detection Time", value: incident.detectedAt },
          { label: "Error Rate", value: incident.errorRate, accent: "text-rose-400" },
          { label: "p99 Latency", value: incident.p99Latency, accent: "text-amber-400" },
          { label: "Affected Scope", value: incident.affectedUsers },
          { label: "Resolution Time", value: incident.mttrLabel, accent: "text-[#C8FF00]" },
        ].map((stat) => (
          <div key={stat.label} className="p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              {stat.label}
            </div>
            <div
              className={`mt-1 font-mono text-xs font-semibold tabular-nums ${
                stat.accent || "text-zinc-200"
              }`}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-6">
          <div className="border border-white/[0.1] bg-[#0D0D0D]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.1] px-4 py-3 bg-[#111111]">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#C8FF00]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                  Live Telemetry &amp; Error Logs
                </h2>
              </div>
              <div className="flex items-center gap-1">
                {(["ALL", "ERROR", "WARN", "INFO"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setLogLevel(lvl)}
                    className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                      logLevel === lvl
                        ? "bg-[#C8FF00] text-[#0A0A0A] font-semibold"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 font-mono text-[11px] leading-relaxed space-y-1.5 max-h-80 overflow-y-auto">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className={`flex items-start gap-2.5 px-2 py-1 ${
                    log.highlight
                      ? log.level === "ERROR"
                        ? "bg-rose-500/12 border-l-2 border-rose-500"
                        : "bg-amber-500/10 border-l-2 border-amber-500"
                      : "hover:bg-white/[0.03]"
                  }`}
                >
                  <span className="text-zinc-600 shrink-0">{log.timestamp}</span>
                  <span
                    className={`shrink-0 font-semibold ${
                      log.level === "ERROR"
                        ? "text-rose-400"
                        : log.level === "WARN"
                          ? "text-amber-400"
                          : "text-zinc-300"
                    }`}
                  >
                    [{log.level}]
                  </span>
                  <span className="text-[#C8FF00] shrink-0">{log.service}</span>
                  <span className="text-zinc-200 break-all">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-white/[0.1] bg-[#111111] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C8FF00]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                  Error &amp; Investigation Timeline
                </h2>
              </div>
              <span className="font-mono text-[11px] text-zinc-500">
                {incident.timeline.length} events
              </span>
            </div>

            <div className="relative pl-5 space-y-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-px before:bg-white/[0.12]">
              {incident.timeline.map((evt) => {
                const dotColor =
                  evt.phase === "RECALL" || evt.phase === "RETAINED"
                    ? "bg-[#C8FF00]"
                    : evt.phase === "DETECTED"
                      ? "bg-rose-400"
                      : "bg-zinc-300";
                return (
                  <div key={evt.id} className="relative">
                    <span className={`absolute -left-[18px] top-1.5 h-2 w-2 ${dotColor}`} />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-zinc-400">{evt.time}</span>
                      <span className="rounded-sm border border-white/[0.1] bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        {evt.phase}
                      </span>
                      <span className="text-xs font-semibold text-white">{evt.title}</span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{evt.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-white/[0.1] bg-[#111111] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#C8FF00]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                  Related Incidents &amp; Memories
                </h2>
              </div>
              <Link href="/dashboard/memory" className="font-mono text-xs text-[#C8FF00] hover:underline">
                Memory Center →
              </Link>
            </div>

            {recalledMemories.length === 0 && relatedIncidents.length === 0 ? (
              <div className="border border-white/[0.08] bg-[#0A0A0A] p-4 text-xs text-zinc-400">
                Cold-start incident: no prior memories were linked at detection time.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recalledMemories.map((mem) => (
                  <div
                    key={mem.id}
                    className="border border-[#C8FF00]/40 bg-[#C8FF00]/[0.05] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-semibold text-[#C8FF00]">
                        {mem.id} · {mem.incidentId}
                      </span>
                      <span className="text-zinc-200">{mem.relevance}% match</span>
                    </div>
                    <div className="text-xs font-semibold text-white">{mem.title}</div>
                    <p className="text-[11px] text-zinc-300">{mem.lessonLearned}</p>
                  </div>
                ))}

                {relatedIncidents.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/dashboard/incidents/${rel.id}`}
                    className="border border-white/[0.1] bg-[#0A0A0A] p-4 hover:border-white/30 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-white">
                          {rel.id}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                      </div>
                      <div className="mt-1.5 text-xs font-semibold text-zinc-200">{rel.title}</div>
                    </div>
                    <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-zinc-400">
                      <span>{rel.service}</span>
                      <span className="text-emerald-400">{rel.mttrLabel}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-5">
          <div className="border border-white/[0.12] bg-[#111111] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.1] pb-4">
              <div className="flex items-center gap-2.5">
                <BrainCircuit className="h-5 w-5 text-[#C8FF00]" />
                <div>
                  <h2 className="text-sm font-semibold text-white">AI Investigation</h2>
                  <p className="font-mono text-[10px] text-zinc-400">
                    {incident.investigation.modelUsed}
                  </p>
                </div>
              </div>
              <div className="font-mono text-lg font-semibold text-[#C8FF00] tabular-nums">
                {incident.investigation.confidenceLevel}%
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Observed Symptoms
              </h3>
              <ul className="space-y-1.5">
                {incident.investigation.observedSymptoms.map((sym, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 border border-white/[0.08] bg-[#0A0A0A] px-3 py-2 text-xs text-zinc-200"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#C8FF00] shrink-0 mt-0.5" />
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Root Cause Hypotheses
              </h3>
              {incident.investigation.possibleRootCauses.map((rc, idx) => (
                <div
                  key={idx}
                  className={`border p-3.5 space-y-1.5 ${
                    idx === 0
                      ? "border-[#C8FF00]/45 bg-[#C8FF00]/[0.05]"
                      : "border-white/[0.08] bg-[#0A0A0A]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{rc.title}</span>
                    <span className="font-mono text-xs font-semibold text-[#C8FF00]">
                      {rc.probability}%
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-zinc-300">
                    {rc.explanation}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Supporting Evidence
              </h3>
              <div className="border border-white/[0.08] bg-[#0A0A0A] p-3 space-y-1.5 font-mono text-[11px] text-zinc-300">
                {incident.investigation.supportingEvidence.map((ev, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Cpu className="h-3 w-3 text-[#C8FF00] shrink-0 mt-1" />
                    <span className="break-words">{ev}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Recommended Steps
              </h3>
              <div className="space-y-2">
                {incident.investigation.recommendedSteps.map((step) => (
                  <div
                    key={step.id}
                    className="border border-white/[0.08] bg-[#0A0A0A] p-3 space-y-2"
                  >
                    <button
                      onClick={() => handleToggleStep(step.id)}
                      className="flex w-full items-start gap-2.5 text-left"
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#C8FF00] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-500 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-xs font-medium ${
                          step.done ? "text-zinc-500 line-through" : "text-zinc-100"
                        }`}
                      >
                        {step.label}
                      </span>
                    </button>

                    {step.command && (
                      <div className="flex items-center justify-between gap-2 border border-white/[0.08] bg-[#111111] px-2.5 py-1.5 font-mono text-[10px] text-zinc-300">
                        <span className="truncate">{step.command}</span>
                        <button
                          onClick={() => copyCommand(step.command!)}
                          className="shrink-0 text-zinc-400 hover:text-white"
                        >
                          {copiedCmd === step.command ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#C8FF00]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {resolveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setResolveOpen(false)}
          />
          <form
            onSubmit={handleResolveAndRetain}
            className="relative z-10 w-full max-w-lg rounded-md border border-white/[0.15] bg-[#111111] p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-white border-b border-white/[0.1] pb-3">
              Resolve {incident.id} &amp; Retain Lesson to Hindsight
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Root Cause</label>
                <input
                  required
                  value={rootCauseInput}
                  onChange={(e) => setRootCauseInput(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Resolution</label>
                <input
                  required
                  value={resolutionInput}
                  onChange={(e) => setResolutionInput(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Lesson Learned</label>
                <textarea
                  rows={3}
                  required
                  value={lessonInput}
                  onChange={(e) => setLessonInput(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResolveOpen(false)}
                className="rounded-sm border border-white/[0.12] px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resolving}
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8FF00] px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
              >
                {resolving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Mark Resolved &amp; Retain
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
