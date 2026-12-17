"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Loader2,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";
import { MemoryTypeBadge } from "@/components/StatusBadges";
import { MemoryEntry, MemoryType } from "@/types/incident";

type MemoryTab = "memories" | "reflect" | "timeline";

export default function MemoryCenterPage() {
  const { data, loading, refresh, searchQuery } = useDashboard();

  const [activeTab, setActiveTab] = useState<MemoryTab>("memories");
  const [expandedId, setExpandedId] = useState<string | null>("MEM-101");
  const [typeFilter, setTypeFilter] = useState<MemoryType | "all">("all");

  const [reflectQuery, setReflectQuery] = useState("Why does checkout-api return 504s?");
  const [reflectLoading, setReflectLoading] = useState(false);
  const [reflectOutput, setReflectOutput] = useState<{
    answer: string;
    citedMemories: MemoryEntry[];
    mode: string;
    latencyMs: number;
  } | null>(null);

  const [retainOpen, setRetainOpen] = useState(false);
  const [retainSaving, setRetainSaving] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newService, setNewService] = useState("checkout-api");
  const [newType, setNewType] = useState<MemoryType>("experience");
  const [newRootCause, setNewRootCause] = useState("");
  const [newResolution, setNewResolution] = useState("");
  const [newLesson, setNewLesson] = useState("");

  const filteredMemories = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.memories.filter((m) => {
      if (typeFilter !== "all" && m.type !== typeFilter) return false;
      if (
        q &&
        !m.id.toLowerCase().includes(q) &&
        !m.title.toLowerCase().includes(q) &&
        !m.lessonLearned.toLowerCase().includes(q) &&
        !m.service.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, typeFilter, searchQuery]);

  async function runReflectQuery(queryText: string) {
    if (!queryText.trim()) return;
    setReflectQuery(queryText);
    setActiveTab("reflect");
    setReflectLoading(true);
    try {
      const res = await fetch("/api/hindsight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "reflect", query: queryText }),
      });
      if (res.ok) {
        const json = await res.json();
        setReflectOutput(json);
        await refresh();
      }
    } finally {
      setReflectLoading(false);
    }
  }

  async function handleReflect(e: React.FormEvent) {
    e.preventDefault();
    await runReflectQuery(reflectQuery);
  }

  function fillMemoryTemplate(kind: "redis" | "db" | "oom") {
    if (kind === "redis") {
      setNewService("redis-cluster");
      setNewType("experience");
      setNewTitle("Batch Worker Saturates Redis Pool");
      setNewRootCause("Unthrottled cron job exhausted maxclients=1024.");
      setNewResolution("Throttled worker concurrency to 6 and flushed idle sockets.");
      setNewLesson("Isolate batch worker Redis pools from critical checkout traffic.");
    } else if (kind === "db") {
      setNewService("checkout-api");
      setNewType("mental_model");
      setNewTitle("Read Replica Lag Causes Stale Cart");
      setNewRootCause("Analytics query delayed Postgres replica replay by 12s.");
      setNewResolution("Pinned checkout read-after-write queries to primary.");
      setNewLesson("Route post-mutation checkout reads to primary DB, never async replicas.");
    } else {
      setNewService("search-indexer");
      setNewType("world_fact");
      setNewTitle("Pod OOMKilled During Bulk Hydration");
      setNewRootCause("Scroll batch size 5000 exceeded 2Gi memory limit.");
      setNewResolution("Reduced INDEX_BATCH_SIZE to 500.");
      setNewLesson("Cap search indexer bulk scroll batches at <=500 docs.");
    }
  }

  async function handleRetainSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRetainSaving(true);
    const derivedTitle =
      newTitle.trim() || `${newService}: ${newLesson.trim().slice(0, 48)}`;
    try {
      const res = await fetch("/api/hindsight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "retain",
          title: derivedTitle,
          service: newService,
          type: newType,
          historicalRootCause: newRootCause.trim() || derivedTitle,
          successfulResolution:
            newResolution.trim() || "Documented preventive engineering safeguard.",
          lessonLearned: newLesson.trim(),
        }),
      });
      if (res.ok) {
        await refresh();
        setRetainOpen(false);
        setNewTitle("");
        setNewRootCause("");
        setNewResolution("");
        setNewLesson("");
      }
    } finally {
      setRetainSaving(false);
    }
  }

  if (loading || !data) {
    return <div className="h-96 border border-white/[0.1] bg-[#111111] animate-pulse" />;
  }

  const totalRecalls = data.memories.reduce((acc, m) => acc + m.retrievalCount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Hindsight Memory Center
          </h1>
          <p className="font-mono text-xs text-zinc-400 mt-1 tabular-nums">
            {data.memories.length} learned memories · {totalRecalls} recalls · 13.7x faster MTTR
          </p>
        </div>

        <button
          onClick={() => setRetainOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#C8FF00] px-4 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors"
        >
          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
          Add Memory
        </button>
      </div>

      {/* Visual Comparison: INC-001 -> Lesson -> INC-005 (Flush 3-column grid) */}
      <div className="border border-white/[0.1] bg-[#111111]">
        <div className="flex items-center justify-between border-b border-white/[0.1] px-4 py-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            PROOF OF LEARNING · INC-001 → INC-005
          </span>
          <span className="font-mono text-xs font-semibold text-[#C8FF00] tabular-nums">
            44m 18s → 3m 12s MTTR
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.1]">
          <Link
            href="/dashboard"
            className="p-4 hover:bg-[#171717] transition-colors"
          >
            <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
              <span className="text-rose-400">INC-001 · COLD START</span>
              <span className="text-zinc-400">44m 18s</span>
            </div>
            <div className="text-xs font-semibold text-white">
              Redis connection pool exhaustion
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              0 prior memories. Manual triage across DB &amp; Redis.
            </p>
          </Link>

          <div className="p-4 bg-[#141414]">
            <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
              <span className="text-[#C8FF00]">MEM-101 · STORED LESSON</span>
              <span className="text-zinc-300">96% conf</span>
            </div>
            <div className="text-xs font-semibold text-white">
              Batch jobs exhaust Redis &amp; slow checkout
            </div>
            <p className="text-[11px] text-zinc-300 mt-1">
              Throttle inventory-worker &amp; flush idle connections.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="p-4 hover:bg-[#171717] transition-colors"
          >
            <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
              <span className="text-emerald-400">INC-005 · RECALLED</span>
              <span className="text-[#C8FF00] font-semibold">3m 12s</span>
            </div>
            <div className="text-xs font-semibold text-white">
              Checkout 504 solved in 138ms recall
            </div>
            <p className="text-[11px] text-zinc-300 mt-1 inline-flex items-center gap-1">
              Matched MEM-101 (94% relevance) <ArrowRight className="h-3 w-3" />
            </p>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.1]">
        {[
          { id: "memories" as const, label: `Learned Memories (${filteredMemories.length})` },
          { id: "reflect" as const, label: "Ask Memory (Reflect)" },
          { id: "timeline" as const, label: `Activity Log (${data.retrievalEvents.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-[#C8FF00] text-white"
                : "border-transparent text-zinc-500 hover:text-zinc-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LEARNED MEMORIES */}
      {activeTab === "memories" && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            {(["all", "experience", "world_fact", "mental_model"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
                  typeFilter === t
                    ? "bg-white text-[#0A0A0A] font-semibold"
                    : "border border-white/[0.1] text-zinc-400 hover:text-white"
                }`}
              >
                {t.replace("_", " ")}
              </button>
            ))}
          </div>

          <div className="divide-y divide-white/[0.08] border border-white/[0.1] bg-[#111111]">
            {filteredMemories.map((mem) => {
              const isOpen = expandedId === mem.id;
              return (
                <div key={mem.id} className="p-4 transition-colors hover:bg-[#151515]">
                  <button
                    onClick={() => setExpandedId(isOpen ? null : mem.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#C8FF00]">
                        {mem.id}
                      </span>
                      <span className="text-sm font-medium text-white truncate">
                        {mem.title}
                      </span>
                      <MemoryTypeBadge type={mem.type} />
                      <span className="font-mono text-[11px] text-zinc-500">{mem.service}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
                      <span className="text-emerald-400 hidden sm:inline">
                        {mem.confidence}% conf
                      </span>
                      <span className="text-zinc-400 hidden sm:inline">
                        {mem.retrievalCount} recalls
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-zinc-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-zinc-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-4 pt-3 border-t border-white/[0.08] space-y-3 text-xs">
                      <div className="border border-[#C8FF00]/35 bg-[#C8FF00]/[0.05] px-3.5 py-2.5 text-zinc-100">
                        <span className="font-mono text-[10px] uppercase text-[#C8FF00] mr-2">
                          LESSON:
                        </span>
                        {mem.lessonLearned}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 border border-white/[0.08] divide-y md:divide-y-0 md:divide-x divide-white/[0.08] bg-[#0A0A0A]">
                        <div className="p-3">
                          <div className="font-mono text-[10px] uppercase text-zinc-500 mb-1">
                            Root Cause ({mem.incidentId})
                          </div>
                          <p className="text-zinc-300">{mem.historicalRootCause}</p>
                        </div>
                        <div className="p-3">
                          <div className="font-mono text-[10px] uppercase text-zinc-500 mb-1">
                            Verified Fix
                          </div>
                          <p className="text-zinc-300">{mem.successfulResolution}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: ASK MEMORY */}
      {activeTab === "reflect" && (
        <div className="border border-white/[0.1] bg-[#111111] p-5 space-y-4">
          <form onSubmit={handleReflect} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                value={reflectQuery}
                onChange={(e) => setReflectQuery(e.target.value)}
                placeholder="Ask Hindsight a question across past incidents..."
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] py-2 pl-9 pr-3 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={reflectLoading}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#C8FF00] px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
            >
              {reflectLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Ask Hindsight
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase text-zinc-500 mr-1">Try:</span>
            {[
              "Why does checkout-api return 504s?",
              "How do we fix JWT unknown kid errors?",
              "What causes payment webhook retry storms?",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => runReflectQuery(sample)}
                className="rounded-sm border border-white/[0.1] bg-[#0A0A0A] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/30 hover:text-white"
              >
                {sample}
              </button>
            ))}
          </div>

          {reflectOutput && (
            <div className="border border-[#C8FF00]/40 bg-[#0A0A0A] p-4 space-y-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#C8FF00]">
                <span>HINDSIGHT REFLECT ({reflectOutput.mode})</span>
                <span>{reflectOutput.latencyMs}ms</span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-200 whitespace-pre-line">
                {reflectOutput.answer}
              </p>
              {reflectOutput.citedMemories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {reflectOutput.citedMemories.map((m) => (
                    <span
                      key={m.id}
                      className="rounded-sm border border-white/[0.15] bg-[#161616] px-2 py-0.5 font-mono text-[10px] text-[#C8FF00]"
                    >
                      {m.id} · {m.incidentId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ACTIVITY LOG */}
      {activeTab === "timeline" && (
        <div className="divide-y divide-white/[0.08] border border-white/[0.1] bg-[#111111]">
          {data.retrievalEvents.map((evt) => (
            <div
              key={evt.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold text-[#C8FF00]">
                    {evt.operation}
                  </span>
                  <span className="text-xs font-medium text-white">{evt.outcome}</span>
                </div>
                <div className="font-mono text-[11px] text-zinc-500">{evt.query}</div>
              </div>
              <div className="font-mono text-[11px] text-zinc-400 shrink-0 tabular-nums">
                {evt.timestamp} · {evt.latencyMs}ms
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Memory Modal */}
      {retainOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setRetainOpen(false)}
          />
          <form
            onSubmit={handleRetainSubmit}
            className="relative z-10 w-full max-w-md rounded-md border border-white/[0.15] bg-[#111111] p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-[#C8FF00]" />
                <h3 className="text-sm font-semibold text-white">Add Hindsight Memory</h3>
              </div>
              <button
                type="button"
                onClick={() => setRetainOpen(false)}
                className="rounded-sm p-1 text-zinc-400 hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => fillMemoryTemplate("redis")}
                className="rounded-sm border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-2.5 py-1 text-[11px] text-[#C8FF00]"
              >
                Fill: Redis Pool
              </button>
              <button
                type="button"
                onClick={() => fillMemoryTemplate("db")}
                className="rounded-sm border border-white/[0.14] bg-[#0A0A0A] px-2.5 py-1 text-[11px] text-zinc-300"
              >
                Fill: DB Replica Lag
              </button>
              <button
                type="button"
                onClick={() => fillMemoryTemplate("oom")}
                className="rounded-sm border border-white/[0.14] bg-[#0A0A0A] px-2.5 py-1 text-[11px] text-zinc-300"
              >
                Fill: Pod OOMKilled
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Service</label>
                  <input
                    required
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as MemoryType)}
                    className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                  >
                    <option value="experience">Experience</option>
                    <option value="world_fact">World Fact</option>
                    <option value="mental_model">Mental Model</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Lesson Learned *</label>
                <textarea
                  rows={2}
                  required
                  value={newLesson}
                  onChange={(e) => setNewLesson(e.target.value)}
                  placeholder="What should incident.md remember next time?"
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Fix Applied (optional)
                </label>
                <input
                  value={newResolution}
                  onChange={(e) => setNewResolution(e.target.value)}
                  placeholder="e.g., Throttle worker concurrency to 6"
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRetainOpen(false)}
                className="rounded-sm border border-white/[0.12] px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={retainSaving}
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8FF00] px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
              >
                {retainSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Memory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
