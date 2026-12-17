"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Layers,
  Play,
  Terminal,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HeroPreview } from "@/components/HeroPreview";
import { DemoModal } from "@/components/DemoModal";
import { DashboardProvider } from "@/components/DashboardContext";
import { DashboardShell } from "@/components/DashboardShell";

const INCIDENT_MEMORY_CATALOG = [
  {
    id: "INC-001",
    service: "redis-cluster",
    summary: "Cold start. Batch job exhausted maxclients=1024; manual DB/Redis triage.",
    confidence: "88%",
    mttr: "44m 18s",
    highlight: false,
  },
  {
    id: "MEM-101",
    service: "hindsight",
    summary: "Stored lesson: Batch jobs can exhaust Redis connections & spike checkout latency.",
    confidence: "96%",
    mttr: "RETAINED",
    highlight: true,
  },
  {
    id: "INC-005",
    service: "checkout-api",
    summary: "504 cascade during flash sale. Recalled MEM-101 in 138ms; staged Runbook RB-01.",
    confidence: "94%",
    mttr: "3m 12s",
    highlight: true,
  },
  {
    id: "INC-002",
    service: "auth-service",
    summary: "JWKS key rotation cache drift across edge gateways; retained 24h grace rule.",
    confidence: "89%",
    mttr: "29m 22s",
    highlight: false,
  },
  {
    id: "INC-004",
    service: "auth-service",
    summary: "JWT unknown kid surge. Recalled MEM-102 immediately; purged edge JWKS cache.",
    confidence: "92%",
    mttr: "5m 10s",
    highlight: false,
  },
  {
    id: "INC-003",
    service: "payment-gw",
    summary: "Webhook retry storm mitigated by switching handler to async Kafka buffer.",
    confidence: "91%",
    mttr: "8m 36s",
    highlight: false,
  },
];

export default function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <DashboardProvider>
      <DashboardShell
        headerActions={
          <button
            onClick={() => setDemoOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-white/[0.12] bg-[#111111] px-3 text-xs font-medium text-zinc-200 hover:bg-[#171717] transition-colors"
          >
            <Play className="h-3 w-3 text-[#C8FF00]" />
            Watch Demo
          </button>
        }
      >
        <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />

        {/* Top Announcement Strip */}
        <div className="border-b border-white/[0.1] bg-[#111111] px-4 py-2">
          <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 font-mono text-[11px] text-zinc-300">
            <span className="rounded-sm border border-[#C8FF00]/50 px-1.5 py-0.5 text-[10px] font-semibold text-[#C8FF00]">
              NEW
            </span>
            <span className="truncate">
              HackwithHyderabad 4.0 · AI Incident Response built with Vectorize Hindsight &amp; Groq
            </span>
          </div>
        </div>

        {/* HERO SECTION (Swiss Hairline Grid + Micro-Pinstripe) */}
        <section className="border-b border-white/[0.1]">
          <div className="mx-auto max-w-5xl lg:border-x border-white/[0.1] bg-pinstripe">
            <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-white/[0.1]">
              {/* Left Copy */}
              <div className="xl:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-8">
                <div>
                  <div className="inline-block bg-[#C8FF00] px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0A0A0A] mb-6">
                    THE AI SRE WITH LONG-TERM MEMORY
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-[-0.025em] leading-[1.06] text-white">
                    YOUR AI SRE THAT NEVER FORGETS.
                    <span className="block text-zinc-500 mt-1">
                      YOUR INCIDENTS TEACH. YOUR AI REMEMBERS.
                    </span>
                  </h1>

                  <p className="mt-5 text-sm sm:text-base leading-relaxed text-zinc-400">
                    <span className="font-mono text-zinc-200">incident.md</span> is an AI-powered
                    incident response agent that learns from every resolved outage and uses
                    Hindsight historical engineering memory to diagnose future failures in seconds.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-10 items-center gap-2 rounded-sm bg-[#C8FF00] px-5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors"
                  >
                    Launch Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-sm border border-white/[0.15] bg-[#111111] px-5 text-xs font-medium text-zinc-200 hover:bg-[#171717] transition-colors"
                  >
                    <Play className="h-3.5 w-3.5 text-[#C8FF00]" />
                    Watch Demo
                  </button>
                </div>
              </div>

              {/* Right Live Preview */}
              <div className="xl:col-span-6">
                <HeroPreview />
              </div>
            </div>
          </div>
        </section>

        {/* STACKED ACTION BANNERS */}
        <section className="border-b border-white/[0.1]">
          <div className="mx-auto max-w-5xl lg:border-x border-white/[0.1] p-4 sm:p-6 space-y-2.5 bg-[#0A0A0A]">
            <Link
              href="/dashboard"
              className="group flex items-center justify-between rounded-md border border-white/[0.1] bg-[#111111] px-4 py-3 hover:bg-[#171717] hover:border-white/[0.2] transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/[0.08] text-[#C8FF00]">
                  <Terminal className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    Open the 1-Screen Incident Workspace
                  </div>
                  <div className="text-xs text-zinc-400">
                    Simulate outages, inspect live logs, and resolve incidents in one unified view.
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/dashboard/memory"
              className="group flex items-center justify-between rounded-md border border-white/[0.1] bg-[#111111] px-4 py-3 hover:bg-[#171717] hover:border-white/[0.2] transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/[0.08] text-white">
                  <BrainCircuit className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    Explore the Hindsight Memory Center
                  </div>
                  <div className="text-xs text-zinc-400">
                    Compare Incident #001 (44m) vs Incident #005 (3m) and query past root causes.
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>
        </section>

        {/* CATALOG-STYLE INCIDENT MEMORY TABLE */}
        <section id="memory" className="border-b border-white/[0.1]">
          <div className="mx-auto max-w-5xl lg:border-x border-white/[0.1] p-4 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/[0.1]">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                  HINDSIGHT MEMORY LEDGER
                </span>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  How every incident makes the next response faster
                </h2>
              </div>
              <Link
                href="/dashboard/memory"
                className="font-mono text-xs text-[#C8FF00] hover:underline"
              >
                Open Memory Center →
              </Link>
            </div>

            <div className="mt-2 overflow-x-auto">
              <div className="grid grid-cols-[80px_120px_minmax(0,1fr)_75px_90px] gap-3 py-2.5 border-b border-white/[0.1] font-mono text-[11px] uppercase tracking-wider text-zinc-500 min-w-[600px]">
                <span>ID</span>
                <span>SERVICE</span>
                <span>INCIDENT &amp; MEMORY SIGNAL</span>
                <span className="text-right">CONF</span>
                <span className="text-right">MTTR</span>
              </div>

              <div className="divide-y divide-white/[0.08] min-w-[600px]">
                {INCIDENT_MEMORY_CATALOG.map((row) => (
                  <Link
                    key={row.id}
                    href="/dashboard"
                    className="grid grid-cols-[80px_120px_minmax(0,1fr)_75px_90px] gap-3 py-3 items-center hover:bg-[#141414] transition-colors px-1"
                  >
                    <span className="font-mono text-xs font-semibold text-white flex items-center gap-1.5">
                      {row.id}
                      {row.highlight && <span className="h-1.5 w-1.5 bg-[#C8FF00]" />}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">{row.service}</span>
                    <span className="text-xs text-zinc-300 truncate">{row.summary}</span>
                    <span className="text-right font-mono text-xs text-zinc-400 tabular-nums">
                      {row.confidence}
                    </span>
                    <span
                      className={`text-right font-mono text-xs font-medium tabular-nums ${
                        row.highlight ? "text-[#C8FF00]" : "text-zinc-300"
                      }`}
                    >
                      {row.mttr}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3-COLUMN FLUSH BENTO STRIP */}
        <section id="problem" className="border-b border-white/[0.1]">
          <div className="mx-auto max-w-5xl lg:border-x border-white/[0.1]">
            <div className="border-b border-white/[0.1] px-6 py-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                WHY INCIDENT.MD · RETAIN · RECALL · REFLECT
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.1]">
              {[
                {
                  num: "01 · PROBLEM",
                  title: "Stateless AI forgets every outage",
                  desc: "Conventional copilots read isolated logs without knowing what broke last month. Engineers waste 44+ minutes repeating the same triage.",
                },
                {
                  num: "02 · RECALL",
                  title: "Hindsight matches precedent in 138ms",
                  desc: "Queries semantic, keyword, temporal, and entity-graph layers to surface the exact past incident and verified mitigation runbook.",
                },
                {
                  num: "03 · RETAIN",
                  title: "Every resolution compounds intelligence",
                  desc: "Closing an incident persists its root cause and fix into Hindsight permanently so the next on-call resolves it 13.7x faster.",
                },
              ].map((cell) => (
                <div key={cell.num} className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] text-[#C8FF00]">{cell.num}</div>
                    <h3 className="text-lg font-medium text-white">{cell.title}</h3>
                    <p className="text-xs leading-relaxed text-zinc-400">{cell.desc}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-white/[0.12] bg-[#111111] text-zinc-300 hover:bg-[#1A1A1A] hover:text-white transition-colors"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BEFORE VS AFTER */}
        <section id="comparison" className="border-b border-white/[0.1]">
          <div className="mx-auto max-w-5xl lg:border-x border-white/[0.1]">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.1]">
              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-zinc-500">INC-001 · WITHOUT MEMORY</span>
                  <span className="text-rose-400 font-semibold">44m 18s MTTR</span>
                </div>
                <h3 className="text-lg font-semibold text-white">Stateless Cold Start</h3>
                <ul className="space-y-2 text-xs text-zinc-400">
                  <li>• Generic checklist suggestions without service history.</li>
                  <li>• 25m wasted inspecting Postgres locks before checking Redis.</li>
                  <li>• Manual grep required to spot overlapping cron batch jobs.</li>
                </ul>
              </div>

              <div className="p-6 sm:p-8 space-y-4 bg-[#0F0F0F]">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[#C8FF00]">INC-005 · WITH HINDSIGHT</span>
                  <span className="text-[#C8FF00] font-semibold">3m 12s MTTR (13.7x)</span>
                </div>
                <h3 className="text-lg font-semibold text-white">Memory-Guided Resolution</h3>
                <ul className="space-y-2 text-xs text-zinc-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#C8FF00] shrink-0 mt-0.5" />
                    Recalls MEM-101 in 138ms with 94.2% relevance.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#C8FF00] shrink-0 mt-0.5" />
                    Correlates RedisPoolExhaustedError to inventory-nightly-sync.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#C8FF00] shrink-0 mt-0.5" />
                    Stages exact Runbook RB-01 commands to restore checkout SLO.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ARCHITECTURE STRIP */}
        <section id="architecture" className="border-b border-white/[0.1]">
          <div className="mx-auto max-w-5xl lg:border-x border-white/[0.1]">
            <div className="border-b border-white/[0.1] px-6 py-4 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                SYSTEM ARCHITECTURE
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                Next.js + Hindsight Cloud + Groq
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1]">
              {[
                { title: "01. Telemetry", sub: "Logs, 504s, traces", icon: Terminal },
                { title: "02. Orchestrator", sub: "Symptom extraction", icon: Layers },
                { title: "03. Hindsight + Groq", sub: "Retain / Recall / Reflect", icon: BrainCircuit },
                { title: "04. SRE Console", sub: "1-screen resolution", icon: Cpu },
              ].map((stage) => {
                const Icon = stage.icon;
                return (
                  <div key={stage.title} className="p-5 space-y-2">
                    <Icon className="h-4 w-4 text-[#C8FF00]" />
                    <div className="text-xs font-semibold text-white">{stage.title}</div>
                    <div className="font-mono text-[11px] text-zinc-400">{stage.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <footer className="mx-auto max-w-5xl lg:border-x border-white/[0.1] px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <BrandLogo size={18} />
          <span className="font-mono text-[11px]">
            HackwithHyderabad 4.0 · Vectorize Hindsight + Groq
          </span>
        </footer>
      </DashboardShell>
    </DashboardProvider>
  );
}
