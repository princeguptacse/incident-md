"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  EnvironmentId,
  Incident,
  MemoryEntry,
  MemoryRetrievalEvent,
  Runbook,
  ServiceHealth,
} from "@/types/incident";

export interface MaskedSettings {
  hindsightBaseUrl: string;
  hindsightBankId: string;
  groqModel: "openai/gpt-oss-120b" | "qwen/qwen3-32b";
  hasHindsightKey: boolean;
  hasGroqKey: boolean;
}

export interface DashboardState {
  incidents: Incident[];
  memories: MemoryEntry[];
  retrievalEvents: MemoryRetrievalEvent[];
  services: ServiceHealth[];
  runbooks: Runbook[];
  settings: MaskedSettings;
}

interface DashboardContextValue {
  data: DashboardState | null;
  loading: boolean;
  environment: EnvironmentId | "all";
  setEnvironment: (env: EnvironmentId | "all") => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  refresh: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [environment, setEnvironment] = useState<EnvironmentId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as DashboardState;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const resetDemoData = useCallback(async () => {
    await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    await refresh();
  }, [refresh]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <DashboardContext.Provider
      value={{
        data,
        loading,
        environment,
        setEnvironment,
        searchQuery,
        setSearchQuery,
        refresh,
        resetDemoData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used inside DashboardProvider");
  }
  return ctx;
}
