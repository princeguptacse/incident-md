# incident.md — AI Incident Response Agent Powered by Hindsight

> **Your incidents teach. Your AI remembers.**

`incident.md` is an AI-powered Incident Response (AI SRE) platform built on **[Vectorize Hindsight](https://hindsight.vectorize.io/)** long-term memory and **Groq** fast inference. Instead of treating every production outage as a stateless cold start, `incident.md` turns every resolved failure into structured institutional memory (`root cause + verified fix + lesson learned`) and recalls it in milliseconds when similar outages recur (`44m 18s` → `3m 12s`).

## Links & Resources

- **Live Website**: [incident-md.vercel.app](https://incident-md.vercel.app)
- **Demo Video (YouTube)**: [I Built an AI SRE That Never Forgets (2 min walkthrough)](https://youtu.be/c3CcGu46Hvc)
- **Technical Article**: [Why My AI SRE Kept Failing Until I Added Hindsight (Dev.to)](https://dev.to/prince_gupta_b8eeb39cbcdf/why-my-ai-sre-kept-failing-until-i-added-hindsight-2g83)
- **Repository**: [github.com/princeguptacse/incident-md](https://github.com/princeguptacse/incident-md)
- **Hindsight Website**: [hindsight.vectorize.io](https://hindsight.vectorize.io/)
- **Hindsight Documentation**: [docs.hindsight.vectorize.io](https://docs.hindsight.vectorize.io/)
- **Hindsight GitHub**: [github.com/vectorize-io/hindsight](https://github.com/vectorize-io/hindsight)

### Watch the Demo

[![incident.md Demo Video](docs/youtube-thumbnail.jpg)](https://youtu.be/c3CcGu46Hvc)

## Before vs After Adding Hindsight

| Metric | Cold Start (`INC-001`) | With Hindsight (`INC-005`) |
| :--- | :--- | :--- |
| **Symptom** | `checkout-api` 504 Gateway Timeout (`p99 > 4.6s`) | `checkout-api` 504 Cascade (`18.4%` error rate) |
| **Prior Context** | `0` historical matches | Recalled **`MEM-101`** (`94%` match, `138ms`) |
| **Triage Path** | 25+ min manual Postgres & Redis inspection | Instant batch-job correlation + staged Runbook `RB-01` |
| **Time to Resolve (MTTR)** | **`44m 18s`** | **`3m 12s`** |

## Architecture & Memory Loop

```mermaid
flowchart LR
    A["Production Alert / Logs<br/>(INC-005 · checkout-api 504)"] --> B["Hindsight RECALL<br/>POST /memories/recall"]
    B --> C["Matched Node MEM-101<br/>(94% Relevance · Runbook RB-01)"]
    C --> D["Live Workspace Diagnosis<br/>& Mitigation Checklist"]
    D --> E["Resolve & Save Lesson<br/>Hindsight RETAIN · POST /memories"]
    E --> F["Hindsight REFLECT<br/>Ask Memory Console (/reflect)"]
```

## How Hindsight Memory Is Used

`incident.md` implements Hindsight's three memory primitives in [`src/lib/hindsight.ts`](src/lib/hindsight.ts):

1. **Recall (`POST /v1/default/banks/{bank_id}/memories/recall`)**:  
   When an incident arrives or is created via `+ New Incident`, `recallMemories` searches the `incident-md-sre` bank across semantic, keyword, temporal, and entity-graph layers to surface matching historical failures (`INC-001` / `MEM-101`).
2. **Retain (`POST /v1/default/banks/{bank_id}/memories`)**:  
   Clicking **Resolve & Save Lesson** calls `PATCH /api/incidents/[id]` and `retainMemory`, persisting the confirmed root cause, verified mitigation steps, and engineering lesson learned into Hindsight.
3. **Reflect (`POST /v1/default/banks/{bank_id}/reflect`)**:  
   In **Memory Center**, `reflectMemories` synthesizes multi-incident engineering guidance with explicit memory citations (for example, `"Why does checkout-api return 504s?"`).

## Screenshots

| Overview & Left Navigation | Live 1-Screen Workspace (`INC-005` + `MEM-101`) |
| :---: | :---: |
| ![Overview](docs/screenshots/overview.png) | ![Live Workspace](docs/screenshots/workspace.png) |

| Hindsight Memory Center (`Reflect`) | 3-Act Interactive Demo (`INC-001` → `INC-005`) |
| :---: | :---: |
| ![Memory Center](docs/screenshots/memory-reflect.png) | ![3-Act Demo](docs/screenshots/demo-theater.png) |

## Key Routes & API Surface

- **Pages**: `/` (Overview + Watch Demo), `/dashboard` (1-Screen Live Workspace), `/dashboard/incidents` & `/dashboard/incidents/[id]`, `/dashboard/investigate` (AI Sandbox), `/dashboard/memory` (Memory Center), `/dashboard/runbooks`, `/dashboard/analytics`, `/dashboard/settings`, `/login`
- **API Routes**:
  - `GET / POST /api/incidents` and `GET / PATCH /api/incidents/[id]`
  - `POST /api/investigate`
  - `GET / POST /api/hindsight` (`recall`, `retain`, `reflect`)
  - `GET / POST /api/settings` and `GET / POST /api/state`

## Running Locally & Enabling Hindsight Cloud

```bash
npm install
cp .env.example .env.local # Optional: add HINDSIGHT_API_KEY and GROQ_API_KEY
npm run dev
```

- Runs out-of-the-box in **Local Persistent Memory Mode** (`hindsight-local`) with seeded incidents (`INC-001` through `INC-006`).
- Automatically upgrades to **Hindsight Cloud (`hindsight-cloud`) + Groq** (`openai/gpt-oss-120b` or `qwen/qwen3-32b`) when `HINDSIGHT_API_KEY` and `GROQ_API_KEY` are set in `.env.local`, Vercel Environment Variables, or `/dashboard/settings`.
