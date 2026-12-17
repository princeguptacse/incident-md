# Hack With Hyderabad 4.0 — Final Submission Kit (`incident.md`)

> **Deadline:** Tonight, December 17, 11:59 PM  
> **Project Directory:** `/Users/prince/.gemini/antigravity/scratch/recallops`

---

## 1. LinkedIn Post (Ready to Copy-Paste)

> **Compliance check:** Under 800 characters · Zero mention of "hackathon" or `#Hackathon` · Karpathy-style technical takeaways · Tags `@Code.in` · Includes GitHub repo placeholder.

```text
Stateless AI incident copilots have one fatal flaw: they wake up with amnesia at 3 AM.

We built incident.md using Hindsight agent memory so every resolved outage permanently teaches the system.

Before vs after adding Hindsight:
1. Cold start (INC-001): 504 spike, 0 context, 25m wasted on Postgres before finding Redis pool exhaustion (44m 18s MTTR).
2. Hindsight RETAIN: Saved root cause + verified fix as MEM-101.
3. Repeat outage (INC-005): Recalled MEM-101 in 138ms (94% match) and staged the runbook—resolved in 3m 12s.
4. Structure > raw logs: Storing (root cause, fix, lesson) beats noisy vector transcripts.

Code: https://github.com/princeguptacse/incident-md
Built with @Code.in

#AIAgents #AI #Hindsight #AgentMemory #AIMemory
```

### First Comment on Your LinkedIn Post (Paste immediately after publishing!)

```text
Full technical deep dive on how we integrated Hindsight Retain/Recall/Reflect: [PASTE YOUR PUBLISHED ARTICLE URL HERE]

Here’s a link to Hindsight if you want to check it out: https://github.com/vectorize-io/hindsight
```

---

## 2. Reddit Link Post (Submit Article Link!)

Post `article.md` publicly on **Medium**, **Dev.to**, **Hashnode**, **Substack**, or **LinkedIn Articles**, then submit the article URL as a **Link Post** on one of:
- `https://reddit.com/r/llmdevs`
- `https://reddit.com/r/aiagents`
- `https://reddit.com/r/aimemory`
- `https://reddit.com/r/sideproject`

**Suggested Title:** `Why My AI SRE Kept Failing Until I Added Hindsight`

---

## 3. 3-Minute YouTube Video Script + Titles

> **Important:** Upload as a **Public** YouTube video (1080p screen recording, 2–5 min). Do **NOT** submit a Google Drive link!

### 5 High-Performing YouTube Titles
1. `I Built an AI SRE That Never Forgets (44m -> 3m Incident Response)`
2. `Why Stateless AI Agents Fail at 3 AM (And How Hindsight Fixes It)`
3. `Giving My Incident Response Agent Long-Term Memory with Hindsight`
4. `Watch This AI Diagnose a Production 504 Outage in 138ms`
5. `I Stopped Writing Post-Mortems Nobody Reads — Built incident.md Instead`

### 3-Minute Screen-Recording Script

- **[0:00 – 0:30] Quick Intro**
  - *On Screen:* Show `http://localhost:3000/` (`incident.md` landing page with the left sidebar and micro-pinstripe hero).
  - *Say:* "Hey everyone, I'm [Your Name]. This is **incident.md**, an AI incident response agent built with Hindsight long-term memory and Groq. Instead of giving generic guesses on every outage, it remembers what broke last time and diagnoses repeat failures in seconds."

- **[0:30 – 1:00] The Problem (Cold Start without Memory)**
  - *On Screen:* Open `/dashboard` → click **`INC-001`** in the left Incident Queue.
  - *Say:* "Here's why stateless AI copilots fail in production. Look at Incident #001: `checkout-api` latency spiked past 4.6 seconds. Because there was zero prior memory—'Cold Start'—engineers wasted 25 minutes inspecting Postgres locks before realizing a nightly inventory batch job had saturated Redis `maxclients=1024`. Total resolution time: 44 minutes and 18 seconds."

- **[1:00 – 2:30] Live Demo (Retain & Recall in Action)**
  - *On Screen:*
    1. Click **`Watch Demo`** or jump directly to **`INC-005`** in `/dashboard`.
    2. Show `HINDSIGHT RECALLED MEM-101 FROM INC-001` (`94% conf`, `3m 12s`).
    3. Click **`Memory Center`** (`/dashboard/memory`) → show **Proof of Learning (`INC-001 -> MEM-101 -> INC-005`)** → click **`Ask Memory (Reflect)`** → click `"Why does checkout-api return 504s?"`.
    4. Click **`+ New Incident`** → pick **`Checkout 504 (Recalls MEM-101)`** → click **`Create & Investigate`** → show instant recall + **`Resolve & Save Lesson`** writing back to Hindsight (`src/lib/hindsight.ts` -> `/v1/default/banks/{bank_id}/memories`).
  - *Say:* "Now watch what happens three weeks later in Incident #005. Flash-sale traffic overlaps the same batch job. The moment 504 errors appear, `recallMemories` in `src/lib/hindsight.ts` queries Hindsight and matches `MEM-101` in 138 milliseconds with 94% confidence. It pinpoints the batch job immediately and stages the exact Runbook commands—dropping resolution from 44 minutes down to 3 minutes 12 seconds. And when you resolve any new outage, clicking 'Resolve & Save Lesson' calls `retainMemory` so the system keeps getting smarter."

- **[2:30 – 3:00] Key Takeaway**
  - *On Screen:* Show `src/lib/hindsight.ts` or `/dashboard/analytics` MTTR chart.
  - *Say:* "What surprised me most building this is how critical structured memory is. Dumping raw logs into a prompt creates noise—retaining clean `(root cause, verified fix, lesson)` memories turns every 3 AM outage into permanent engineering leverage. Links to the repo and Hindsight are in the description—thanks for watching!"

---

## 4. YouTube Thumbnail Prompt (for Google Nano Banana)

Paste into [Google Nano Banana](https://gemini.google/overview/image-generation/) (attach a team photo if desired):

```text
Create a high-contrast, scroll-stopping 16:9 YouTube thumbnail for a developer tech video. Dark matte obsidian background (#0A0A0A) with subtle grid lines. On the left, a sharp worried-to-confident software engineer looking at a glowing terminal. On the right, a bold split comparison graphic: red "44m 18s" crossed out with a bright electric acid-lime (#C8FF00) arrow pointing to huge crisp white/lime text "3m 12s" and bold headline "AI THAT NEVER FORGETS". Clean Vercel/Linear aesthetic, razor-sharp typography, zero clutter. Aspect ratio 16:9.
```

---

## 5. Final Submission Checklist (Due Tonight, Dec 17 @ 11:59 PM)

- [ ] **Band AI desktop** downloaded & used (`https://www.band.ai`)
- [ ] **GitHub Repository** pushed publicly with `README.md`, `DESIGN.md`, `article.md`, and clean code
- [ ] **Article** (`article.md`) published publicly on Dev.to / Medium / Hashnode + shared as a **Reddit Link Post** (confirm zero mentions of "hackathon"!)
- [ ] **LinkedIn Post** published with GitHub repo link + `@Code.in` tagged + **First Comment** with article URL & `https://github.com/vectorize-io/hindsight`
- [ ] **YouTube Video** (2–5 min, 1080p, public, with Nano Banana thumbnail)
- [ ] **Profile Review Form** completed (if not already done): `https://forms.gle/oPr1ga2WYzjrmZzf9`
- [ ] **Final Project Submission Form** submitted **once per team** before **11:59 PM**: `https://forms.gle/7P6UU6i7Yje7wE8j9`
