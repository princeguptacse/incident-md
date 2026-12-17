"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { useDashboard } from "./DashboardContext";

interface DemoScene {
  id: number;
  actLabel: string;
  title: string;
  subtitle: string;
  mttr: string;
  confidence: number;
  memoryStatus: "COLD_START" | "RETAINING" | "RECALLED";
  logs: { ts: string; lvl: "INFO" | "WARN" | "ERROR" | "HINDSIGHT"; msg: string }[];
  apiCall: string;
  summary: string;
  takeaway: string;
}

const SCENES: DemoScene[] = [
  {
    id: 0,
    actLabel: "ACT 01 · INC-001 (COLD START)",
    title: "Day 1: Outage with Zero Historical Memory",
    subtitle: "Stateless triage wastes 44 minutes guessing the root cause",
    mttr: "44m 18s",
    confidence: 42,
    memoryStatus: "COLD_START",
    apiCall: "POST /banks/incident-md-sre/memories/recall -> 0 matches (48ms)",
    logs: [
      { ts: "02:14:01", lvl: "INFO", msg: "inventory-worker: inventory-nightly-sync started" },
      { ts: "02:14:29", lvl: "ERROR", msg: "checkout-api: RedisPoolExhaustedError (1024/1024)" },
      { ts: "02:15:04", lvl: "ERROR", msg: "api-gateway: HTTP 504 /v2/checkout/confirm" },
      { ts: "02:15:06", lvl: "HINDSIGHT", msg: "RECALL returned 0 prior matches. Falling back to generic triage..." },
    ],
    summary:
      "Without memory, on-call spends 25+ minutes checking Postgres locks and network rules before discovering inventory-nightly-sync saturated Redis maxclients.",
    takeaway: "Generic AI diagnosis (42% confidence) · 44m 18s total downtime.",
  },
  {
    id: 1,
    actLabel: "ACT 02 · HINDSIGHT RETAIN",
    title: "Resolution Becomes Permanent Engineering Memory",
    subtitle: "incident.md extracts the root cause, fix, and mental model",
    mttr: "MEM-101 SAVED",
    confidence: 96,
    memoryStatus: "RETAINING",
    apiCall: "POST /banks/incident-md-sre/memories -> 201 Created (MEM-101)",
    logs: [
      { ts: "02:58:12", lvl: "INFO", msg: "Mitigation verified: worker concurrency throttled 32 -> 6" },
      { ts: "02:58:14", lvl: "INFO", msg: "checkout-api p99 latency recovered from 4,610ms to 118ms" },
      { ts: "02:58:16", lvl: "HINDSIGHT", msg: "RETAIN: Extracting Experience node MEM-101..." },
      { ts: "02:58:18", lvl: "HINDSIGHT", msg: "Stored Lesson: Batch jobs can exhaust Redis & spike checkout latency." },
    ],
    summary:
      "Hindsight stores the incident across semantic, keyword, temporal, and entity-graph layers and links Runbook RB-01 automatically.",
    takeaway: "Institutional knowledge preserved forever — zero Slack archaeology.",
  },
  {
    id: 2,
    actLabel: "ACT 03 · INC-005 (3 WEEKS LATER)",
    title: "Flash Sale 504 Cascade Solved 13.7x Faster",
    subtitle: "Hindsight recalls MEM-101 in 138ms and stages the exact fix",
    mttr: "3m 12s (13.7x faster)",
    confidence: 94,
    memoryStatus: "RECALLED",
    apiCall: "POST /banks/incident-md-sre/memories/recall -> MEM-101 (94.2% match, 138ms)",
    logs: [
      { ts: "23:41:05", lvl: "WARN", msg: "redis-cluster: connected_clients=1019 approaching 1024" },
      { ts: "23:41:07", lvl: "ERROR", msg: "checkout-api: RedisPoolExhaustedError after 2500ms" },
      { ts: "23:41:08", lvl: "HINDSIGHT", msg: "RECALL HIT: MEM-101 (INC-001) matched at 94.2% relevance!" },
      { ts: "23:41:10", lvl: "HINDSIGHT", msg: "Staged Runbook RB-01: throttle inventory-worker + CLIENT KILL" },
    ],
    summary:
      "The moment 504 errors appear, incident.md recognizes the identical Redis pool pattern, pinpoints the overlapping batch job, and hands on-call the exact 2 commands.",
    takeaway: "MTTR collapsed from 44m 18s -> 3m 12s with 94% AI confidence.",
  },
];

export function DemoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { refresh } = useDashboard();

  const [sceneIdx, setSceneIdx] = useState(0);
  const [visibleLines, setVisibleLines] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [triggeringLive, setTriggeringLive] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSceneIdx(0);
    setVisibleLines(1);
    setPlaying(true);
  }, [open]);

  useEffect(() => {
    if (!open || !playing) return;
    const scene = SCENES[sceneIdx];
    const timer = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev < scene.logs.length) {
          return prev + 1;
        }
        if (sceneIdx < SCENES.length - 1) {
          setSceneIdx((s) => s + 1);
          return 1;
        }
        setPlaying(false);
        return prev;
      });
    }, 1150);

    return () => clearInterval(timer);
  }, [open, playing, sceneIdx]);

  if (!open) return null;

  const scene = SCENES[sceneIdx];

  function jumpToScene(idx: number) {
    setSceneIdx(idx);
    setVisibleLines(SCENES[idx].logs.length);
    setPlaying(false);
  }

  function replayAll() {
    setSceneIdx(0);
    setVisibleLines(1);
    setPlaying(true);
  }

  async function runLiveSimulation() {
    setTriggeringLive(true);
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Live Demo: Checkout 504 Timeout During Promo Batch",
          service: "checkout-api",
          severity: "SEV-1",
          environment: "production-us-east",
          description:
            "Triggered from interactive demo: 504 surge overlapping inventory-nightly-sync.",
          rawLogs: `[INFO] inventory-worker: started inventory-nightly-sync concurrency=32
[WARN] redis-cluster: connected_clients=1022 approaching maxclients=1024
[ERROR] checkout-api: RedisPoolExhaustedError timeout acquiring connection after 2500ms
[ERROR] api-gateway: HTTP 504 upstream_timeout route=/v2/checkout/confirm`,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { incident: { id: string } };
        await refresh();
        onClose();
        router.push(`/dashboard/incidents/${json.incident.id}`);
      }
    } finally {
      setTriggeringLive(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl rounded-md border border-white/[0.16] bg-[#0E0E0E] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.1] bg-[#141414] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2 w-2 bg-[#C8FF00] animate-pulse" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                Interactive Demo: Cold Start vs Hindsight Memory
              </h3>
              <p className="font-mono text-[11px] text-zinc-400">
                Watch incident.md learn from INC-001 and resolve INC-005 in real time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-7 items-center gap-1 rounded-sm border border-white/[0.14] bg-[#0A0A0A] px-2.5 font-mono text-[11px] text-zinc-200 hover:bg-[#1A1A1A]"
            >
              {playing ? (
                <>
                  <Pause className="h-3 w-3 text-[#C8FF00]" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[#C8FF00]" /> Play
                </>
              )}
            </button>
            <button
              onClick={replayAll}
              className="inline-flex h-7 items-center gap-1 rounded-sm border border-white/[0.14] bg-[#0A0A0A] px-2.5 font-mono text-[11px] text-zinc-200 hover:bg-[#1A1A1A]"
            >
              <RotateCcw className="h-3 w-3" /> Replay
            </button>
            <button
              onClick={onClose}
              className="rounded-sm p-1 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              aria-label="Close demo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3-Act Timeline Stepper */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-white/[0.1] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1]">
          {SCENES.map((s, idx) => {
            const active = sceneIdx === idx;
            return (
              <button
                key={s.id}
                onClick={() => jumpToScene(idx)}
                className={`p-3 text-left transition-colors ${
                  active
                    ? "bg-[#191919] border-b-2 border-[#C8FF00]"
                    : "bg-[#0A0A0A] text-zinc-500 hover:text-zinc-200"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className={active ? "text-[#C8FF00]" : "text-zinc-500"}>
                    {s.actLabel}
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium text-white truncate">{s.mttr}</div>
              </button>
            );
          })}
        </div>

        {/* Main Theater Body */}
        <div className="p-5 space-y-4">
          {/* Scene Headline + Metrics */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-white">{scene.title}</h4>
              <p className="text-xs text-zinc-400">{scene.subtitle}</p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs shrink-0">
              <span
                className={`rounded-sm border px-2 py-1 ${
                  scene.memoryStatus === "COLD_START"
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                    : "border-[#C8FF00]/45 bg-[#C8FF00]/10 text-[#C8FF00]"
                }`}
              >
                CONFIDENCE: {scene.confidence}%
              </span>
            </div>
          </div>

          {/* API Wire Banner */}
          <div className="border border-white/[0.1] bg-[#0A0A0A] px-3 py-2 font-mono text-[11px] flex items-center justify-between gap-2">
            <span className="text-[#C8FF00] truncate">{scene.apiCall}</span>
            <span className="text-zinc-500 shrink-0">
              {scene.memoryStatus === "COLD_START" ? "0 hits" : "MEM-101"}
            </span>
          </div>

          {/* Streaming Terminal Logs */}
          <div className="border border-white/[0.1] bg-[#070707] p-3.5 font-mono text-[11px] space-y-1.5 min-h-[124px]">
            <div className="flex items-center gap-1.5 text-zinc-500 pb-1.5 border-b border-white/[0.08]">
              <Terminal className="h-3 w-3 text-[#C8FF00]" />
              <span>live-telemetry-stream</span>
            </div>
            {scene.logs.slice(0, visibleLines).map((line, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 px-1 py-0.5 ${
                  line.lvl === "HINDSIGHT"
                    ? "bg-[#C8FF00]/10 text-[#C8FF00]"
                    : line.lvl === "ERROR"
                      ? "bg-rose-500/10 text-rose-300"
                      : line.lvl === "WARN"
                        ? "text-amber-300"
                        : "text-zinc-400"
                }`}
              >
                <span className="text-zinc-600 shrink-0">{line.ts}</span>
                <span className="font-semibold shrink-0">[{line.lvl}]</span>
                <span>{line.msg}</span>
              </div>
            ))}
          </div>

          {/* Takeaway Card */}
          <div className="grid grid-cols-1 sm:grid-cols-12 border border-white/[0.1] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1] bg-[#111111]">
            <div className="sm:col-span-8 p-3.5 text-xs text-zinc-300 leading-relaxed">
              {scene.summary}
            </div>
            <div className="sm:col-span-4 p-3.5 flex items-start gap-2 text-xs text-[#C8FF00] bg-[#141414]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span className="font-medium">{scene.takeaway}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions: Real Live Trigger! */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] bg-[#141414] px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <BrainCircuit className="h-4 w-4 text-[#C8FF00]" />
            <span>Want to test this for real right now?</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={runLiveSimulation}
              disabled={triggeringLive}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#C8FF00] px-4 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors disabled:opacity-60"
            >
              {triggeringLive ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
              Trigger Live Incident Now
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
