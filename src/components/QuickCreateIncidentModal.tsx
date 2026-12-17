"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Loader2, Sparkles, X, Zap } from "lucide-react";
import { EnvironmentId, Severity } from "@/types/incident";
import { useDashboard } from "./DashboardContext";

const QUICK_TEMPLATES = [
  {
    id: "redis-504",
    label: "Checkout 504 (Recalls MEM-101)",
    title: "Checkout API 504 Timeout Surge",
    service: "checkout-api",
    severity: "SEV-1" as Severity,
    environment: "production-us-east" as EnvironmentId,
    description:
      "504 Gateway Timeout errors spiking on /v2/checkout/confirm while inventory batch sync runs.",
    rawLogs: `[INFO] inventory-worker: started inventory-nightly-sync concurrency=32
[WARN] redis-cluster: connected_clients=1021 approaching maxclients=1024
[ERROR] checkout-api: RedisPoolExhaustedError timeout acquiring connection after 2500ms
[ERROR] api-gateway: HTTP 504 upstream_timeout route=/v2/checkout/confirm`,
  },
  {
    id: "jwks-401",
    label: "Auth 401 Drift (Recalls MEM-102)",
    title: "Gateway Rejecting Newly Rotated JWT Tokens",
    service: "auth-service",
    severity: "SEV-2" as Severity,
    environment: "production-ap-south" as EnvironmentId,
    description: "9% HTTP 401 errors with unknown kid immediately after JWKS rotation.",
    rawLogs: `[INFO] auth-service: rotated signing key kid=k-2026-12c
[ERROR] api-gateway: JWTValidationError unknown kid=k-2026-12c cached_ttl=820s`,
  },
  {
    id: "pg-deadlock",
    label: "Postgres Pool Exhaustion (New Pattern)",
    title: "Order Service Postgres Connection Starvation",
    service: "payment-gateway",
    severity: "SEV-1" as Severity,
    environment: "production-us-east" as EnvironmentId,
    description: "Checkout payments failing with SQLSTATE 53300 too many connections.",
    rawLogs: `[ERROR] payment-gateway: PGError remaining connection slots are reserved for superuser
[WARN] pgbouncer: pool_wait_time=4100ms active_clients=200/200`,
  },
];

export function QuickCreateIncidentModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { refresh } = useDashboard();

  const [selectedTpl, setSelectedTpl] = useState(QUICK_TEMPLATES[0].id);
  const [title, setTitle] = useState(QUICK_TEMPLATES[0].title);
  const [service, setService] = useState(QUICK_TEMPLATES[0].service);
  const [severity, setSeverity] = useState<Severity>(QUICK_TEMPLATES[0].severity);
  const [env, setEnv] = useState<EnvironmentId>(QUICK_TEMPLATES[0].environment);
  const [description, setDescription] = useState(QUICK_TEMPLATES[0].description);
  const [rawLogs, setRawLogs] = useState(QUICK_TEMPLATES[0].rawLogs);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  function applyTemplate(id: string) {
    const t = QUICK_TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setSelectedTpl(t.id);
    setTitle(t.title);
    setService(t.service);
    setSeverity(t.severity);
    setEnv(t.environment);
    setDescription(t.description);
    setRawLogs(t.rawLogs);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          service,
          severity,
          environment: env,
          description: description || title,
          rawLogs: rawLogs || `[ERROR] ${service}: ${title}`,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { incident: { id: string } };
        await refresh();
        onClose();
        router.push(`/dashboard/incidents/${json.incident.id}`);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg rounded-md border border-white/[0.15] bg-[#111111] p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#C8FF00]" />
            <div>
              <h3 className="text-sm font-semibold text-white">Quick Create Incident</h3>
              <p className="text-[11px] text-zinc-400">
                Pick a 1-click preset or describe what broke — Hindsight investigates instantly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-2">
            1-Click Scenario Presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => applyTemplate(t.id)}
                className={`rounded-sm border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  selectedTpl === t.id
                    ? "border-[#C8FF00]/60 bg-[#C8FF00]/10 text-[#C8FF00]"
                    : "border-white/[0.1] bg-[#0A0A0A] text-zinc-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-zinc-300 mb-1">
              What happened?
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Checkout API returning 504 timeouts"
              className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-300 mb-1.5">
              Affected Service
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                "checkout-api",
                "redis-cluster",
                "auth-service",
                "payment-gateway",
                "inventory-worker",
                "search-indexer",
              ].map((svc) => (
                <button
                  key={svc}
                  type="button"
                  onClick={() => setService(svc)}
                  className={`rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    service === svc
                      ? "border-white bg-white text-[#0A0A0A] font-semibold"
                      : "border-white/[0.1] bg-[#0A0A0A] text-zinc-400 hover:text-white"
                  }`}
                >
                  {svc}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
          >
            {showAdvanced ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {showAdvanced ? "Hide log & environment details" : "Customize logs, severity & region"}
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-3 rounded-sm border border-white/[0.1] bg-[#0A0A0A] p-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as Severity)}
                    className="w-full rounded-sm border border-white/[0.12] bg-[#111111] px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="SEV-1">SEV-1 Critical</option>
                    <option value="SEV-2">SEV-2 High</option>
                    <option value="SEV-3">SEV-3 Medium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Environment</label>
                  <select
                    value={env}
                    onChange={(e) => setEnv(e.target.value as EnvironmentId)}
                    className="w-full rounded-sm border border-white/[0.12] bg-[#111111] px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="production-us-east">production-us-east</option>
                    <option value="production-ap-south">production-ap-south</option>
                    <option value="staging-eu-west">staging-eu-west</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1">Summary</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#111111] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1">Error Logs</label>
                <textarea
                  rows={3}
                  value={rawLogs}
                  onChange={(e) => setRawLogs(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#111111] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.1]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm border border-white/[0.12] px-4 py-2 text-xs text-zinc-300 hover:bg-[#171717]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-sm bg-[#C8FF00] px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            Create & Investigate
          </button>
        </div>
      </form>
    </div>
  );
}
