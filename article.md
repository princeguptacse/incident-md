# Why My AI SRE Kept Failing Until I Added Hindsight

At 2:14 AM, `checkout-api` started returning `504 Gateway Timeout` on 18% of requests while p99 latency climbed past 4.6 seconds. Every stateless AI copilot I threw at the logs gave the exact same advice: check database CPU, inspect network routes, or restart pods. None of them knew that three weeks earlier, a nightly inventory batch job had quietly exhausted Redis `maxclients=1024` and starved checkout session locks for 44 minutes.

The problem wasn't reasoning power. The problem was amnesia.

That frustration led me to build **incident.md**, an incident response agent engineered around persistent [agent memory](https://vectorize.io/what-is-agent-memory) using [Hindsight](https://github.com/vectorize-io/hindsight). Instead of treating every production page as day one, `incident.md` turns every resolved outage into structured institutional memory—so the next time a familiar cascade hits, diagnosis takes milliseconds instead of three Slack channels and half an hour of grep.

## Why Stateless Incident Copilots Hit a Wall

Most AI incident tools look impressive in single-turn demos because you hand them a clean stack trace. Real production outages are rarely that polite.

In distributed systems, symptoms and root causes live in different services:
- `api-gateway` logs `HTTP 504 upstream_timeout` on `/v2/checkout/confirm`.
- `payment-gateway` logs `Idempotency lock acquisition failed`.
- `redis-cluster` logs `connected_clients=1019 approaching maxclients=1024`.
- `inventory-worker` logged `inventory-nightly-sync (concurrency=32)` six seconds earlier.

Without historical context, an LLM sees a checkout or payment failure and sends you chasing Postgres locks. Only engineers who lived through the previous outage remember the non-obvious coupling between an off-peak cron worker and checkout latency. When those engineers rotate off call—or leave the company—that knowledge evaporates into stale post-mortem docs nobody reads during an active `SEV-1`.

## How `incident.md` Connects Telemetry to Hindsight

Instead of stuffing raw post-mortems into a generic vector database, I structured `incident.md` around Hindsight's three memory primitives from the [Hindsight documentation](https://hindsight.vectorize.io/): **Recall**, **Retain**, and **Reflect**.

The system runs as a unified Next.js App Router application (`src/app/dashboard/page.tsx`) backed by a dedicated memory orchestration layer in `src/lib/hindsight.ts`. Every incident flows through a closed loop:

1. **Ingest & Parse**: Incoming alerts and logs are normalized into structured `LogEntry` records (`ERROR`, `WARN`, `INFO` with trace IDs).
2. **Recall (`POST /v1/default/banks/{bank_id}/memories/recall`)**: Before calling the reasoning model, `incident.md` queries the `incident-md-sre` memory bank using the service name, symptom summary, and top log lines.
3. **Synthesize RCA**: Recalled historical lessons are injected directly into the LLM prompt (via Groq `openai/gpt-oss-120b` or `qwen/qwen3-32b`), producing ranked root-cause hypotheses, confidence scores, and copyable mitigation commands.
4. **Retain (`POST /v1/default/banks/{bank_id}/memories`)**: Once an engineer verifies the fix and clicks **Resolve & Save Lesson**, `incident.md` writes the confirmed root cause, resolution, and lesson learned back into Hindsight.

Here is the core `recallMemories` function in `src/lib/hindsight.ts` showing how cloud recall combines with local scoring resilience:

```typescript
export async function recallMemories(
  query: string,
  options?: { service?: string; incidentId?: string; topK?: number }
) {
  const start = Date.now();
  const state = getState();
  const settings = state.settings;
  const topK = options?.topK ?? 3;

  let mode: "hindsight-cloud" | "hindsight-local" = "hindsight-local";
  const cloudSnippets: string[] = [];

  if (settings.hindsightApiKey.trim()) {
    const base = settings.hindsightBaseUrl.replace(/\/$/, "");
    const bank = encodeURIComponent(settings.hindsightBankId || "incident-md-sre");
    const auth = { Authorization: `Bearer ${settings.hindsightApiKey.trim()}` };

    const res = await postJsonWithTimeout(
      `${base}/v1/default/banks/${bank}/memories/recall`,
      { query },
      auth
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.results)) {
        mode = "hindsight-cloud";
        cloudSnippets.push(...data.results.map((r) => r.text || r.content || ""));
      }
    }
  }
  // Rank and log RECALL telemetry event...
}
```

And when an engineer resolves an incident in `src/app/api/incidents/[id]/route.ts`, `retainMemory` persists the verified lesson immediately so it becomes available to every future investigation:

```typescript
const retained = await retainMemory({
  incidentId: incident.id,
  service: incident.service,
  type: "experience",
  title: rc,
  historicalRootCause: rc,
  successfulResolution: resSummary,
  lessonLearned: lesson,
  confidence: Math.max(90, incident.investigation.confidenceLevel),
  relevance: 95,
  tags: [incident.service, incident.severity.toLowerCase(), "verified-resolution"],
  mttrAfter: incident.mttrLabel,
});
```

## Separating Facts, Experiences, and Mental Models

One design choice that immediately improved diagnosis quality was avoiding flat, unstructured chat logs in memory. In `incident.md`, each retained node carries explicit structure (`Experience`, `World Fact`, or `Mental Model`) alongside the incident ID, root cause, verified fix, and retrieval count:

- **Experiences** (`MEM-101`): Specific outage episodes, such as `inventory-nightly-sync` exhausting Redis `maxclients=1024`.
- **World Facts** (`MEM-102`): Architectural constraints discovered the hard way, such as the edge API gateway caching `/.well-known/jwks.json` for 900 seconds during `auth-service` key rotations.
- **Mental Models** (`MEM-103`): Reusable engineering principles, like keeping external payment webhook handlers strictly queue-first (`202 Accepted` in `<30ms`) rather than blocking on synchronous Postgres transactions.

In the **Hindsight Memory Center** (`/dashboard/memory`), engineers can also run **Reflect** queries (`POST /v1/default/banks/{bank_id}/reflect`) across the entire bank—asking questions like *"Why does checkout-api return 504s?"* and getting synthesized answers citing `MEM-101` and `INC-001`.

## Before vs. After: Incident #001 vs. Incident #005

The clearest measure of whether agent memory actually works is Mean Time to Resolution across recurring failure modes.

### Incident #001 (Cold Start — 44m 18s MTTR)
When `checkout-api` latency first spiked to 4,610ms at 02:14 UTC, Hindsight returned zero matches. The investigation started at 42–54% confidence with generic database hypotheses. Engineers spent 25 minutes inspecting Postgres locks before checking Redis `CLIENT LIST` and discovering 840 sockets held by `inventory-worker`. After resolving the outage, `incident.md` persisted `MEM-101`:

> *"Batch jobs can exhaust Redis connections and increase checkout latency. Separate batch worker pools from critical checkout paths."*

### Incident #005 (With Hindsight — 3m 12s MTTR)
Three weeks later, during flash-sale traffic, `checkout-api` began throwing `504 Gateway Timeout` responses again (`18.4%` error rate). This time, `recallMemories` matched `MEM-101` in 138ms with `94.2%` relevance.

Instead of guessing, the AI Investigation panel immediately surfaced:
1. The exact link between `inventory-nightly-sync` (`concurrency=32`) and `connected_clients=1019 -> 1024`.
2. Ranked root cause (`94%` confidence): Redis connection pool exhaustion via overlapping batch job.
3. Copyable mitigation steps from Runbook `RB-01` (`kubectl scale deploy/inventory-worker --replicas=2` and `redis-cli CLIENT KILL TYPE normal SKIPME yes`).

Resolution dropped from **44 minutes 18 seconds** to **3 minutes 12 seconds**—more than **13x faster**—simply because the agent remembered what hurt the system last time.

## A Subtle Bug I Hit While Testing Local Recall

Building a dual-mode local fallback alongside Hindsight Cloud exposed a real limitation in naive keyword matching. During testing in the Memory Center, I clicked the prompt *"Why does checkout-api return 504s?"* expecting `MEM-101` to match immediately.

It returned zero hits.

The reason was obvious once I inspected `tokenize()` in `src/lib/hindsight.ts`:
- Question words (`why`, `does`, `return`) diluted the overlap ratio.
- Hyphenated service names (`checkout-api`) didn't match `checkout`.
- Plurals (`504s`) didn't match `504` or `checkout-504`.

Filtering stop words, normalizing trailing `s`, and splitting hyphenated tokens fixed local recall immediately (pushing that exact query to an `85ms` hit on `MEM-101`). More importantly, it reinforced why production agents shouldn't rely on brittle string matching alone—[Hindsight](https://github.com/vectorize-io/hindsight) combines semantic, keyword, temporal, and entity-graph retrieval out of the box so natural-language SRE questions don't silently miss critical context.

## Key Takeaways for Building Agents That Learn

1. **Make memory retrieval automatic, not a manual search bar.** An on-call engineer shouldn't have to remember to search a wiki during a `SEV-1`. Memory recall has to happen on alert ingestion before the first diagnosis is rendered.
2. **Store the fix and the lesson, not the raw transcript.** Dumping 500 lines of noisy logs into memory pollutes retrieval. Retaining structured `(root cause, verified fix, lesson learned)` tuples keeps recall signal-dense.
3. **Close the loop inside the resolution workflow.** If saving a lesson requires opening a separate post-mortem tool next Tuesday, nobody does it. Putting **Resolve & Save Lesson** directly on the incident panel turns daily triage into compounding reliability.
4. **Show your work.** Confidence meters and explicit citations (`MEM-101 from INC-001`) earn engineer trust far faster than black-box AI recommendations.

If you're building AI systems that still wake up with amnesia on every new request, explore [Hindsight on GitHub](https://github.com/vectorize-io/hindsight) and start treating past failures as permanent engineering leverage. Built alongside [Code.in](https://code.in/).
