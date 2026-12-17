"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Cpu, Database, Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";

export default function SettingsPage() {
  const { refresh, resetDemoData } = useDashboard();

  const [hindsightBaseUrl, setHindsightBaseUrl] = useState(
    "https://api.hindsight.vectorize.io"
  );
  const [hindsightBankId, setHindsightBankId] = useState("incident-md-sre");
  const [hindsightApiKey, setHindsightApiKey] = useState("");
  const [groqApiKey, setGroqApiKey] = useState("");
  const [groqModel, setGroqModel] = useState<"openai/gpt-oss-120b" | "qwen/qwen3-32b">(
    "openai/gpt-oss-120b"
  );
  const [hasHindsightKey, setHasHindsightKey] = useState(false);
  const [hasGroqKey, setHasGroqKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => {
        setHindsightBaseUrl(s.hindsightBaseUrl || "https://api.hindsight.vectorize.io");
        setHindsightBankId(s.hindsightBankId || "incident-md-sre");
        setGroqModel(s.groqModel || "openai/gpt-oss-120b");
        setHasHindsightKey(Boolean(s.hasHindsightKey));
        setHasGroqKey(Boolean(s.hasGroqKey));
      })
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      const payload: Record<string, string> = {
        hindsightBaseUrl,
        hindsightBankId,
        groqModel,
      };
      if (hindsightApiKey.trim()) payload.hindsightApiKey = hindsightApiKey.trim();
      if (groqApiKey.trim()) payload.groqApiKey = groqApiKey.trim();

      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        setHasHindsightKey(Boolean(json.hasHindsightKey));
        setHasGroqKey(Boolean(json.hasGroqKey));
        setHindsightApiKey("");
        setGroqApiKey("");
        setSavedBanner(true);
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Integrations &amp; Memory Settings
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Connect live Hindsight Cloud and Groq API keys, or run in local persistent memory mode.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 border border-white/[0.1] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1] bg-[#111111]">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="h-4 w-4 text-[#C8FF00]" />
            <div>
              <div className="text-xs font-semibold text-white">Hindsight Engine</div>
              <div className="text-[11px] text-zinc-400">
                {hasHindsightKey ? "Cloud API Key Active" : "Local Persistent Bank Active"}
              </div>
            </div>
          </div>
          <span className="rounded-sm border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-2 py-0.5 font-mono text-[10px] text-[#C8FF00]">
            {hasHindsightKey ? "CLOUD" : "LOCAL"}
          </span>
        </div>

        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cpu className="h-4 w-4 text-zinc-300" />
            <div>
              <div className="text-xs font-semibold text-white">Groq Inference</div>
              <div className="text-[11px] text-zinc-400">
                {hasGroqKey ? `Connected (${groqModel})` : "Deterministic Fallback Active"}
              </div>
            </div>
          </div>
          <span className="rounded-sm border border-white/[0.15] bg-[#1A1A1A] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
            {hasGroqKey ? "LIVE" : "DEMO"}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="border border-white/[0.1] bg-[#111111] p-6 space-y-5">
        <div className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-zinc-400 border-b border-white/[0.1] pb-2">
            Vectorize Hindsight Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Hindsight Base URL</label>
              <input
                value={hindsightBaseUrl}
                onChange={(e) => setHindsightBaseUrl(e.target.value)}
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Memory Bank ID</label>
              <input
                value={hindsightBankId}
                onChange={(e) => setHindsightBankId(e.target.value)}
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">
              Hindsight API Key {hasHindsightKey && "(configured — leave blank to keep)"}
            </label>
            <input
              type="password"
              value={hindsightApiKey}
              onChange={(e) => setHindsightApiKey(e.target.value)}
              placeholder="hsk_..."
              className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-white focus:border-[#C8FF00] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <h2 className="font-mono text-xs uppercase tracking-wider text-zinc-400 border-b border-white/[0.1] pb-2">
            Groq LLM Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Groq API Key {hasGroqKey && "(configured — leave blank to keep)"}
              </label>
              <input
                type="password"
                value={groqApiKey}
                onChange={(e) => setGroqApiKey(e.target.value)}
                placeholder="gsk_..."
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Recommended Model</label>
              <select
                value={groqModel}
                onChange={(e) =>
                  setGroqModel(e.target.value as "openai/gpt-oss-120b" | "qwen/qwen3-32b")
                }
                className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-white focus:border-[#C8FF00] focus:outline-none"
              >
                <option value="openai/gpt-oss-120b">openai/gpt-oss-120b</option>
                <option value="qwen/qwen3-32b">qwen/qwen3-32b</option>
              </select>
            </div>
          </div>
        </div>

        {savedBanner && (
          <div className="flex items-center gap-2 border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Settings saved successfully.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-[#1A1A1A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Seeded Demo Data
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-sm bg-[#C8FF00] px-5 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
