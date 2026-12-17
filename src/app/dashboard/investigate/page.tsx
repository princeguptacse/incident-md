"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Loader2,
  Play,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";
import { AIInvestigation } from "@/types/incident";

const PRESETS = [
  {
    id: "preset-redis",
    label: "Checkout 504 + Redis Pool Exhaustion",
    title: "Checkout API 504 Timeout During Evening Batch",
    service: "checkout-api",
    description:
      "504 errors surging on /v2/checkout/confirm right after inventory-nightly-sync launched.",
    logs: `[INFO] inventory-worker: started inventory-nightly-sync concurrency=32
[WARN] redis-cluster: connected_clients=1021 approaching maxclients=1024
[ERROR] checkout-api: RedisPoolExhaustedError timeout acquiring connection after 2500ms
[ERROR] api-gateway: HTTP 504 upstream_timeout route=/v2/checkout/confirm`,
  },
  {
    id: "preset-jwks",
    label: "Auth 401 Surge After JWKS Rotation",
    title: "Edge Gateway Rejecting Newly Minted JWTs",
    service: "auth-service",
    description:
      "9% of bearer tokens failing validation with unknown kid immediately after key rotation.",
    logs: `[INFO] auth-service: rotated signing key kid=k-2026-12c
[ERROR] api-gateway: JWTValidationError unknown kid=k-2026-12c cached_ttl=810s
[WARN] auth-service: HTTP 401 spike on /v1/session/verify`,
  },
  {
    id: "preset-cold",
    label: "Kafka Rebalance Storm (Cold Start)",
    title: "Order Fulfillment Lag Spike from Consumer Rebalance",
    service: "inventory-worker",
    description:
      "Kafka consumer group entering continuous Stop-the-World rebalance loop.",
    logs: `[WARN] kafka-broker: member worker-pod-04 exceeded max.poll.interval.ms=300000
[ERROR] inventory-worker: CommitFailedException rebalance already in progress
[ERROR] inventory-worker: consumer lag crossed 48,000 messages on topic=orders.confirmed`,
  },
];

export default function AIInvestigatePage() {
  const router = useRouter();
  const { refresh } = useDashboard();

  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].id);
  const [title, setTitle] = useState(PRESETS[0].title);
  const [service, setService] = useState(PRESETS[0].service);
  const [description, setDescription] = useState(PRESETS[0].description);
  const [logsText, setLogsText] = useState(PRESETS[0].logs);

  const [running, setRunning] = useState(false);
  const [creating, setCreating] = useState(false);
  const [result, setResult] = useState<AIInvestigation | null>(null);

  function loadPreset(id: string) {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setSelectedPreset(p.id);
    setTitle(p.title);
    setService(p.service);
    setDescription(p.description);
    setLogsText(p.logs);
    setResult(null);
  }

  async function runInvestigation(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await fetch("/api/investigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, service, description, logsText }),
      });
      if (res.ok) {
        const json = (await res.json()) as { investigation: AIInvestigation };
        setResult(json.investigation);
        await refresh();
      }
    } finally {
      setRunning(false);
    }
  }

  async function promoteToIncident() {
    setCreating(true);
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          service,
          severity: "SEV-1",
          environment: "production-us-east",
          description,
          rawLogs: logsText,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { incident: { id: string } };
        await refresh();
        router.push(`/dashboard/incidents/${json.incident.id}`);
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          AI Investigation Sandbox
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Test live Hindsight Recall + Groq synthesis against simulated or custom error logs.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => loadPreset(p.id)}
            className={`rounded-sm border px-3 py-2 text-xs font-medium transition-colors ${
              selectedPreset === p.id
                ? "border-[#C8FF00]/60 bg-[#C8FF00]/10 text-[#C8FF00]"
                : "border-white/[0.1] bg-[#111111] text-zinc-400 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <form
          onSubmit={runInvestigation}
          className="xl:col-span-6 border border-white/[0.1] bg-[#111111] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/[0.1] pb-3">
            <Terminal className="h-4 w-4 text-[#C8FF00]" />
            <h2 className="text-sm font-semibold text-white">Telemetry Input</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Incident Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Service</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white"
              >
                <option value="checkout-api">checkout-api</option>
                <option value="redis-cluster">redis-cluster</option>
                <option value="auth-service">auth-service</option>
                <option value="payment-gateway">payment-gateway</option>
                <option value="inventory-worker">inventory-worker</option>
                <option value="search-indexer">search-indexer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">Symptoms Summary</label>
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">Raw Error Logs</label>
            <textarea
              rows={7}
              required
              value={logsText}
              onChange={(e) => setLogsText(e.target.value)}
              className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2.5 font-mono text-[11px] text-zinc-200 focus:border-[#C8FF00] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={promoteToIncident}
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/[0.14] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-[#1A1A1A] disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Persistent Incident
            </button>
            <button
              type="submit"
              disabled={running}
              className="inline-flex items-center gap-2 rounded-sm bg-[#C8FF00] px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
            >
              {running ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Run Hindsight + AI RCA
            </button>
          </div>
        </form>

        <div className="xl:col-span-6 border border-white/[0.1] bg-[#111111] p-5 flex flex-col justify-between">
          {!result ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center space-y-3">
              <BrainCircuit className="h-7 w-7 text-[#C8FF00]" />
              <h3 className="text-sm font-semibold text-white">Ready to Investigate</h3>
              <p className="max-w-sm text-xs text-zinc-400">
                Click &quot;Run Hindsight + AI RCA&quot; to query historical memories and compute
                ranked root causes.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[#C8FF00]" />
                  <span className="text-sm font-semibold text-white">Investigation Result</span>
                </div>
                <span className="font-mono text-sm font-semibold text-[#C8FF00] tabular-nums">
                  {result.confidenceLevel}% confidence
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                <span className="rounded-sm border border-white/[0.14] bg-[#0A0A0A] px-2 py-0.5 text-zinc-300">
                  {result.modelUsed}
                </span>
                <span className="rounded-sm border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-2 py-0.5 text-[#C8FF00]">
                  {result.recalledMemoryIds.length > 0
                    ? `Recalled: ${result.recalledMemoryIds.join(", ")}`
                    : "Cold Start (0 memories matched)"}
                </span>
              </div>

              <div className="space-y-2">
                {result.possibleRootCauses.map((rc, i) => (
                  <div
                    key={i}
                    className="border border-[#C8FF00]/40 bg-[#0A0A0A] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{rc.title}</span>
                      <span className="font-mono text-xs text-[#C8FF00]">{rc.probability}%</span>
                    </div>
                    <p className="text-xs text-zinc-300">{rc.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                {result.supportingEvidence.map((ev, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                    <Sparkles className="h-3.5 w-3.5 text-[#C8FF00] shrink-0 mt-0.5" />
                    <span>{ev}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                {result.recommendedSteps.map((s) => (
                  <div key={s.id} className="flex items-start gap-2 text-xs text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/[0.1] flex justify-end">
                <button
                  onClick={promoteToIncident}
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#C8FF00] hover:underline"
                >
                  Save &amp; Open Full Incident View
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
