"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Github, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("prince@incident.md");
  const [password, setPassword] = useState("hindsight-sre-2026");
  const [name, setName] = useState("Prince Gupta");
  const [submitting, setSubmitting] = useState(false);

  function completeAuth(displayName: string, displayEmail: string) {
    setSubmitting(true);
    try {
      localStorage.setItem(
        "incident_md_user",
        JSON.stringify({ name: displayName, email: displayEmail, role: "Staff SRE" })
      );
    } catch {
      // Ignore storage errors
    }
    setTimeout(() => {
      router.push("/dashboard");
    }, 350);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    completeAuth(mode === "signup" ? name : "Prince Gupta", email);
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 bg-pinstripe flex flex-col justify-between">
      {/* Top Bar */}
      <header className="border-b border-white/[0.1] bg-[#0A0A0A]/95">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6 border-x border-white/[0.1]">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo size={20} showTag />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>
        </div>
      </header>

      {/* Center Auth Container */}
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md border border-white/[0.12] bg-[#111111]">
          {/* Header Strip */}
          <div className="border-b border-white/[0.1] px-6 py-5 space-y-2">
            <div className="inline-block bg-[#C8FF00] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0A0A0A]">
              WORKSPACE ACCESS
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              {mode === "signin" ? "Sign in to incident.md" : "Create your SRE workspace"}
            </h1>
            <p className="text-xs text-zinc-400">
              Access your Hindsight incident memory bank, live telemetry, and AI runbooks.
            </p>
          </div>

          {/* 1-Click Demo Login */}
          <div className="border-b border-white/[0.1] bg-[#0D0D0D] p-5 space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => completeAuth("Prince Gupta", "prince@incident.md")}
              className="flex w-full h-10 items-center justify-center gap-2 rounded-sm bg-[#C8FF00] px-4 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D6FF33] transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              1-Click Demo Sign In (Staff SRE)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => completeAuth("Prince Gupta", "prince@github.com")}
                className="flex h-9 items-center justify-center gap-2 rounded-sm border border-white/[0.12] bg-[#141414] text-xs font-medium text-zinc-200 hover:bg-[#1C1C1C] transition-colors"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </button>
              <button
                type="button"
                onClick={() => completeAuth("Prince Gupta", "princeguptauser@gmail.com")}
                className="flex h-9 items-center justify-center gap-2 rounded-sm border border-white/[0.12] bg-[#141414] text-xs font-medium text-zinc-200 hover:bg-[#1C1C1C] transition-colors"
              >
                <span className="font-mono text-xs font-bold text-[#C8FF00]">G</span>
                Google
              </button>
            </div>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`font-mono text-xs pb-1 border-b-2 transition-colors ${
                  mode === "signin"
                    ? "border-[#C8FF00] text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`font-mono text-xs pb-1 border-b-2 transition-colors ${
                  mode === "signup"
                    ? "border-[#C8FF00] text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Create Account
              </button>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] px-3 py-2 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] py-2 pl-9 pr-3 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-sm border border-white/[0.12] bg-[#0A0A0A] py-2 pl-9 pr-3 text-xs text-white focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full h-9 items-center justify-center gap-2 rounded-sm border border-white/[0.16] bg-[#181818] text-xs font-medium text-white hover:bg-[#222222] transition-colors disabled:opacity-60"
            >
              {mode === "signin" ? "Continue with Email" : "Create SRE Workspace"}
            </button>
          </form>
        </div>
      </main>

      <footer className="border-t border-white/[0.1] bg-[#0A0A0A]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 border-x border-white/[0.1] font-mono text-[11px] text-zinc-500">
          <span>bank: incident-md-sre</span>
          <span>HackwithHyderabad 4.0</span>
        </div>
      </footer>
    </div>
  );
}
