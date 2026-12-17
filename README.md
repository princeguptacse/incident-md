# incident.md — AI Incident Response Agent Powered by Hindsight

> **Your incidents teach. Your AI remembers.**

`incident.md` is an AI-powered Incident Response (SRE) platform built on **[Vectorize Hindsight](https://hindsight.vectorize.io/)** long-term memory and **Groq** fast inference. Instead of treating every outage as a stateless cold start, `incident.md` learns from every resolved incident and recalls historical root causes, runbooks, and lessons learned to resolve future failures exponentially faster (`44m 18s` → `3m 12s`).

## Links & Resources

- **Live Website**: [incident-md.vercel.app](https://incident-md.vercel.app)
- **Technical Article**: [Why My AI SRE Kept Failing Until I Added Hindsight (Dev.to)](https://dev.to/prince_gupta_b8eeb39cbcdf/why-my-ai-sre-kept-failing-until-i-added-hindsight-2g83)
- **Repository**: [github.com/princeguptacse/incident-md](https://github.com/princeguptacse/incident-md)
- **Hindsight Website**: [hindsight.vectorize.io](https://hindsight.vectorize.io/)
- **Hindsight Documentation**: [docs.hindsight.vectorize.io](https://docs.hindsight.vectorize.io/)
- **Hindsight GitHub**: [github.com/vectorize-io/hindsight](https://github.com/vectorize-io/hindsight)

## How Hindsight Memory Is Used

`incident.md` integrates Hindsight's three core memory primitives in [`src/lib/hindsight.ts`](src/lib/hindsight.ts):

1. **Recall (`POST /v1/default/banks/{bank_id}/memories/recall`)**:  
   When an alert or log spike arrives (e.g., `INC-005` `checkout-api` `504 Gateway Timeout`), `incident.md` queries the `incident-md-sre` bank across semantic, keyword, temporal, and entity-graph dimensions to surface matching past failures (`INC-001` / `MEM-101`).
2. **Retain (`POST /v1/default/banks/{bank_id}/memories`)**:  
   When an engineer resolves an incident, `incident.md` persists the confirmed root cause, verified mitigation steps, and engineering lesson learned into Hindsight as structured **Experiences**, **World Facts**, and **Mental Models**.
3. **Reflect (`POST /v1/default/banks/{bank_id}/reflect`)**:  
   In the **Hindsight Memory Center**, engineers can query across all accumulated incident history to uncover systemic reliability patterns (e.g., overlapping batch jobs saturating Redis pools).

## Key Features

- **Overview & Interactive 3-Act Demo (`/`)**: Swiss-grid matte obsidian interface with persistent left sidebar, live `INC-005` / `MEM-101` telemetry preview, and an auto-playing 3-act interactive demo modal (`Watch Demo`).
- **1-Screen Live Workspace (`/dashboard`)**: Unified split-pane incident queue + live root cause analysis, mitigation checklist, logs, inline **Resolve & Save Lesson**, and **Ask Memory**.
- **Hindsight Memory Center (`/dashboard/memory`)**: Proof of learning (`INC-001` 44m 18s → `MEM-101` → `INC-005` 3m 12s), `Ask Memory (Reflect)` query console, stored memories explorer, and activity log.
- **Incident Details (`/dashboard/incidents/[id]`)**, **AI Sandbox (`/dashboard/investigate`)**, **Living Runbooks (`/dashboard/runbooks`)**, **Analytics (`/dashboard/analytics`)**, and **Workspace Access (`/login`)**.

## Running Locally

```bash
npm install
cp .env.example .env.local # Optional: add HINDSIGHT_API_KEY and GROQ_API_KEY
npm run dev
```

`incident.md` runs out-of-the-box in **Local Persistent Memory Mode** with seeded incidents (`INC-001` through `INC-006`) and automatically upgrades to **Hindsight Cloud + Groq** (`openai/gpt-oss-120b` / `qwen/qwen3-32b`) when API keys are configured in `.env.local` or `/dashboard/settings`.
