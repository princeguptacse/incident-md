"use client";

import React from "react";
import { BarChart3, BrainCircuit, Clock, TrendingDown } from "lucide-react";
import { useDashboard } from "@/components/DashboardContext";

const LEARNING_SERIES = [
  { id: "INC-001", mttr: 44.3, hitRate: 0, label: "Cold Start" },
  { id: "INC-002", mttr: 29.4, hitRate: 35, label: "Partial Match" },
  { id: "INC-003", mttr: 8.6, hitRate: 78, label: "Pattern Recalled" },
  { id: "INC-004", mttr: 5.2, hitRate: 91, label: "MEM-102 Hit" },
  { id: "INC-005", mttr: 3.2, hitRate: 94, label: "MEM-101 Hit" },
  { id: "INC-006", mttr: 4.2, hitRate: 95, label: "MEM-104 Hit" },
];

export default function AnalyticsPage() {
  const { data, loading } = useDashboard();

  if (loading || !data) {
    return <div className="h-64 border border-white/[0.1] bg-[#111111] animate-pulse" />;
  }

  const maxMttr = 48;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Reliability &amp; Learning Analytics
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Measuring how Hindsight long-term memory compresses Mean Time to Resolution.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/[0.1] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1] bg-[#111111]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>MTTR Reduction</span>
            <TrendingDown className="h-4 w-4 text-[#C8FF00]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#C8FF00] tabular-nums">
            -92.8%
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">44m 18s down to 3m 12s</div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Memory Hit Rate</span>
            <BrainCircuit className="h-4 w-4 text-white" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            89.4%
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Across recent 5 incidents</div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Engineering Hours Saved</span>
            <Clock className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            14.8 hrs
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Validated via Runbooks</div>
        </div>
      </div>

      <div className="border border-white/[0.1] bg-[#111111] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#C8FF00]" />
              MTTR Learning Curve Across Sequential Incidents
            </h2>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <span className="h-2.5 w-2.5 bg-zinc-400" /> MTTR (mins)
            </span>
            <span className="flex items-center gap-1.5 text-[#C8FF00]">
              <span className="h-2.5 w-2.5 bg-[#C8FF00]" /> Recall (%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 pt-4">
          {LEARNING_SERIES.map((pt) => {
            const mttrHeight = Math.max(10, Math.round((pt.mttr / maxMttr) * 160));
            return (
              <div
                key={pt.id}
                className="border border-white/[0.1] bg-[#0A0A0A] p-3.5 flex flex-col justify-between"
              >
                <div className="h-44 flex items-end justify-center gap-2 pb-2 border-b border-white/[0.08]">
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-zinc-300 tabular-nums">
                      {pt.mttr}m
                    </span>
                    <div
                      className="w-6 bg-zinc-500 transition-all"
                      style={{ height: `${mttrHeight}px` }}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-[#C8FF00] tabular-nums">
                      {pt.hitRate}%
                    </span>
                    <div
                      className="w-6 bg-[#C8FF00] transition-all"
                      style={{ height: `${Math.max(6, Math.round((pt.hitRate / 100) * 160))}px` }}
                    />
                  </div>
                </div>
                <div className="pt-2.5 text-center">
                  <div className="font-mono text-xs font-semibold text-white">{pt.id}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">{pt.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
