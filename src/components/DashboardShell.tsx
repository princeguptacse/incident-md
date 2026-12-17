"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Cpu,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Settings,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useDashboard } from "./DashboardContext";
import { QuickCreateIncidentModal } from "./QuickCreateIncidentModal";

type SidebarItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  countKey?: "active" | "incidents" | "memories" | "runbooks";
  accent?: boolean;
};

const SIDEBAR_GROUPS: { title: string; items: SidebarItem[] }[] = [
  {
    title: "INCIDENT OPERATIONS",
    items: [
      { href: "/", label: "Overview", icon: Home, exact: true },
      { href: "/dashboard", label: "Live Workspace", icon: LayoutGrid, exact: true, countKey: "active", accent: true },
      { href: "/dashboard/incidents", label: "All Incidents", icon: AlertTriangle, countKey: "incidents" },
      { href: "/dashboard/investigate", label: "AI Sandbox", icon: Cpu },
    ],
  },
  {
    title: "HINDSIGHT MEMORY",
    items: [
      { href: "/dashboard/memory", label: "Memory Center", icon: BrainCircuit, countKey: "memories", accent: true },
      { href: "/dashboard/runbooks", label: "Runbooks", icon: BookOpen, countKey: "runbooks" },
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
      { href: "/login", label: "Sign in", icon: LogIn },
    ],
  },
];

export function DashboardShell({
  children,
  headerActions,
}: {
  children: React.ReactNode;
  headerActions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data, resetDemoData } = useDashboard();
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("incident_md_user");
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string };
        if (parsed.name) setUserName(parsed.name);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function handleSignOut() {
    try {
      localStorage.removeItem("incident_md_user");
    } catch {
      // Ignore
    }
    setUserName(null);
  }

  const counts = useMemo(() => {
    const incidents = data?.incidents.length ?? 6;
    const active =
      data?.incidents.filter((i) => i.status !== "Resolved").length ?? 2;
    const memories = data?.memories.length ?? 4;
    const runbooks = data?.runbooks.length ?? 3;
    return { incidents, active, memories, runbooks };
  }, [data]);

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between bg-[#0E0E0E]">
      <div>
        {/* Brand Top Cell */}
        <div className="flex h-14 items-center justify-between border-b border-white/[0.1] px-4">
          <Link href="/" onClick={onNavigate} className="hover:opacity-90 transition-opacity">
            <BrandLogo size={20} />
          </Link>
          {onNavigate && (
            <button
              onClick={onNavigate}
              className="lg:hidden rounded-sm p-1 text-zinc-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Grouped Navigation (getdesign.md style) */}
        <nav className="p-3 space-y-5">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
                {group.title}
              </div>
              {group.items.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                const count = item.countKey ? counts[item.countKey] : undefined;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center justify-between rounded-sm px-2.5 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-[#1A1A1A] text-white border border-white/[0.12]"
                        : "text-zinc-400 hover:bg-[#151515] hover:text-zinc-100 border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active
                            ? "text-[#C8FF00]"
                            : item.accent
                              ? "text-zinc-300"
                              : "text-zinc-500"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof count === "number" && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active && item.accent
                            ? "text-[#C8FF00]"
                            : "text-zinc-500"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Sidebar Card (getdesign.md sponsor/bank card style) */}
      <div className="p-3 border-t border-white/[0.1]">
        <div className="rounded-sm border border-white/[0.1] bg-[#141414] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
              <span className="h-1.5 w-1.5 bg-[#C8FF00]" />
              Hindsight Bank
            </span>
            <Activity className="h-3.5 w-3.5 text-[#C8FF00]" />
          </div>
          <div className="font-mono text-[11px] text-zinc-400 truncate">
            {data?.settings.hindsightBankId || "incident-md-sre"}
          </div>
          <button
            onClick={() => {
              onNavigate?.();
              setQuickCreateOpen(true);
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#C8FF00] py-1.5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            New Incident
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex">
      {/* Persistent Desktop Left Sidebar */}
      <aside className="hidden lg:block lg:w-60 lg:fixed lg:inset-y-0 border-r border-white/[0.1] z-30">
        {sidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-white/[0.1] h-full">
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col lg:pl-60 min-w-0">
        {/* Top Announcement / Header Strip */}
        <header className="sticky top-0 z-20 border-b border-white/[0.1] bg-[#0A0A0A]/95 backdrop-blur-sm">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex h-8 w-8 items-center justify-center rounded-sm border border-white/[0.12] bg-[#111111] text-zinc-300 hover:bg-[#171717]"
                aria-label="Open sidebar"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="lg:hidden">
                <BrandLogo size={20} />
              </div>

              <div className="hidden lg:flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                <span className="rounded-sm border border-[#C8FF00]/45 px-1.5 py-0.5 text-[10px] font-semibold text-[#C8FF00]">
                  HINDSIGHT
                </span>
                <span>
                  {pathname === "/"
                    ? "Overview · AI SRE That Never Forgets"
                    : pathname === "/dashboard"
                      ? "Live Workspace"
                      : pathname.replace("/dashboard/", "").toUpperCase()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {headerActions}

              {userName ? (
                <button
                  onClick={handleSignOut}
                  title="Sign out"
                  className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-sm border border-white/[0.12] bg-[#111111] px-2.5 text-xs text-zinc-200 hover:bg-[#171717] transition-colors"
                >
                  <span className="h-1.5 w-1.5 bg-[#C8FF00]" />
                  <span>{userName}</span>
                  <LogOut className="h-3 w-3 text-zinc-400" />
                </button>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-white/[0.12] bg-[#111111] px-3 text-xs font-medium text-zinc-200 hover:bg-[#171717] transition-colors"
                >
                  Sign in
                </Link>
              )}

              <button
                onClick={() => resetDemoData()}
                title="Reset demo data"
                className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/[0.12] bg-[#111111] text-zinc-400 hover:bg-[#171717] hover:text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={() => setQuickCreateOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-[#C8FF00] px-3 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors shrink-0"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">New Incident</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <QuickCreateIncidentModal
        open={quickCreateOpen}
        onClose={() => setQuickCreateOpen(false)}
      />
    </div>
  );
}
