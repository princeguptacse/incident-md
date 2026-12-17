"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Terminal } from "lucide-react";

const PHASES = [
  {
    step: 1,
    label: "Ingesting checkout-api 504 telemetry...",
    confidence: 38,
    recalled: false,
  },
  {
    step: 2,
    label: "Hindsight RECALL: Matched INC-001 (94.2%)",
    confidence: 94,
    recalled: true,
  },
  {
    step: 3,
    label: "Runbook RB-01 staged · Est. MTTR 3m 12s",
    confidence: 96,
    recalled: true,
  },
];

export function HeroPreview() {
  const [phaseIdx, setPhaseIdx] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % PHASES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const current = PHASES[phaseIdx];

  return (
    <div className="bg-[#0A0A0A] flex flex-col justify-between">
      {/* Top Status Header */}
      <div className="flex items-center justify-between border-b border-white/[0.1] bg-[#111111] px-4 py-2.5">
        <span className="font-mono text-[11px] text-zinc-400">
          INC-005 · checkout-api
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#C8FF00]">
          <span className="h-1.5 w-1.5 bg-[#C8FF00] animate-pulse" />
          HINDSIGHT ACTIVE
        </span>
      </div>

      {/* Terminal Stream */}
      <div className="p-4 space-y-3 flex-1">
        <div className="border border-white/[0.1] bg-[#0E0E0E] p-3 font-mono text-[11px] leading-relaxed space-y-1">
          <div className="flex items-center justify-between text-zinc-500 pb-1.5 mb-1.5 border-b border-white/[0.08]">
            <span className="flex items-center gap-1.5">
              <Terminal className="h-3 w-3 text-zinc-400" />
              production-us-east
            </span>
            <span>tr-98f1a44</span>
          </div>
          <div className="text-zinc-500">
            23:41:02 <span className="text-zinc-300">[INFO]</span> inventory-nightly-sync started (c=32)
          </div>
          <div className="text-amber-300/90">
            23:41:05 [WARN] redis connected_clients=1019/1024
          </div>
          <div className="bg-rose-500/12 px-1 text-rose-300">
            23:41:07 [ERROR] RedisPoolExhaustedError 2500ms
          </div>
          <div className="text-rose-400">
            23:41:08 [ERROR] HTTP 504 /v2/checkout/confirm
          </div>
        </div>

        {/* Acid-Lime Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-zinc-200">{current.label}</span>
            <span className="text-[#C8FF00] tabular-nums">{current.confidence}%</span>
          </div>
          <div className="grid grid-cols-3 gap-1 h-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`transition-colors duration-300 ${
                  i <= phaseIdx ? "bg-[#C8FF00]" : "bg-white/[0.1]"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Recalled Lesson Box */}
        <div
          className={`border p-3 transition-colors ${
            current.recalled
              ? "border-[#C8FF00]/45 bg-[#C8FF00]/[0.05]"
              : "border-white/[0.08] bg-[#111111] opacity-60"
          }`}
        >
          <div className="flex items-center justify-between font-mono text-[10px] mb-1">
            <span className={current.recalled ? "text-[#C8FF00]" : "text-zinc-500"}>
              {current.recalled ? "MEM-101 · RECALLED FROM INC-001" : "QUERYING BANK..."}
            </span>
            <span className="text-zinc-400">138ms</span>
          </div>
          <p className="text-xs text-zinc-200 leading-snug">
            Batch jobs can exhaust Redis connections and increase checkout latency.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/[0.1] bg-[#111111] px-4 py-2.5 flex items-center justify-between font-mono text-[11px]">
        <span className="text-zinc-500">
          MTTR <span className="line-through">44m 18s</span>{" "}
          <span className="text-[#C8FF00] font-semibold">3m 12s</span>
        </span>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-white hover:text-[#C8FF00] transition-colors"
        >
          Open Workspace
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
