"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Copy, Terminal } from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";

export default function RunbooksPage() {
  const { data, loading } = useDashboard();
  const [copied, setCopied] = useState<string | null>(null);

  if (loading || !data) {
    return <div className="h-64 border border-white/[0.1] bg-[#111111] animate-pulse" />;
  }

  function copyCmd(cmd: string) {
    navigator.clipboard?.writeText(cmd);
    setCopied(cmd);
    setTimeout(() => setCopied(null), 1400);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Living Runbooks
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Executable mitigation playbooks verified and linked to Hindsight memories.
        </p>
      </div>

      <div className="space-y-4">
        {data.runbooks.map((rb) => (
          <div key={rb.id} className="border border-white/[0.1] bg-[#111111] p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#C8FF00]">{rb.id}</span>
                  <span className="rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                    {rb.service}
                  </span>
                  {rb.linkedMemoryIds.map((m) => (
                    <Link
                      key={m}
                      href="/dashboard/memory"
                      className="rounded-sm border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-2 py-0.5 font-mono text-[10px] text-[#C8FF00]"
                    >
                      {m}
                    </Link>
                  ))}
                </div>
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#C8FF00]" />
                  {rb.title}
                </h2>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                <span className="text-emerald-400">{rb.successRate}% success</span>
                <span className="text-zinc-400">{rb.executions} runs</span>
                <span className="text-[#C8FF00]">Saved: {rb.avgTimeSaved}</span>
              </div>
            </div>

            <div className="border border-white/[0.08] bg-[#0A0A0A] px-3 py-2 font-mono text-[11px] text-amber-300/90">
              Trigger: {rb.triggerPattern}
            </div>

            <div className="space-y-2.5">
              {rb.steps.map((step, i) => (
                <div
                  key={i}
                  className="border border-white/[0.08] bg-[#0A0A0A] p-4 space-y-2"
                >
                  <span className="text-xs font-semibold text-white">
                    {i + 1}. {step.title}
                  </span>
                  <p className="text-xs text-zinc-400">{step.note}</p>
                  <div className="flex items-center justify-between gap-2 border border-white/[0.08] bg-[#111111] px-3 py-2 font-mono text-[11px] text-zinc-200">
                    <span className="flex items-center gap-2 truncate">
                      <Terminal className="h-3.5 w-3.5 text-[#C8FF00] shrink-0" />
                      <span className="truncate">{step.command}</span>
                    </span>
                    <button
                      onClick={() => copyCmd(step.command)}
                      className="text-zinc-400 hover:text-white shrink-0"
                    >
                      {copied === step.command ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#C8FF00]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
