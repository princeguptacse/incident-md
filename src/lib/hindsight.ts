import {
  AIInvestigation,
  IntegrationSettings,
  MemoryEntry,
  MemoryRetrievalEvent,
} from "@/types/incident";
import { getState, saveState } from "./store";

export interface RecallMatch {
  memory: MemoryEntry;
  score: number;
  source: "hindsight-cloud" | "hindsight-local";
}

const STOP_WORDS = new Set([
  "why", "does", "what", "how", "when", "where", "who", "which", "the", "and",
  "for", "with", "from", "are", "was", "were", "can", "could", "should",
  "have", "has", "had", "that", "this", "into", "during", "across", "about",
  "return", "returns", "fix", "causes", "cause", "usually", "happen", "happens",
]);

function tokenize(input: string): string[] {
  const raw = input
    .toLowerCase()
    .replace(/[^a-z0-9\-_]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

  const expanded = new Set<string>();
  for (const tok of raw) {
    expanded.add(tok);
    if (tok.endsWith("s") && tok.length > 3) {
      expanded.add(tok.slice(0, -1));
    }
    if (tok.includes("-") || tok.includes("_")) {
      for (const part of tok.split(/[-_]+/)) {
        if (part.length > 2 && !STOP_WORDS.has(part)) {
          expanded.add(part);
        }
      }
    }
  }
  return Array.from(expanded);
}

function scoreLocalMemory(query: string, service: string | undefined, memory: MemoryEntry): number {
  const qTokens = tokenize(query);
  const corpus = [
    memory.title,
    memory.service,
    memory.historicalRootCause,
    memory.successfulResolution,
    memory.lessonLearned,
    ...memory.tags,
  ]
    .join(" ")
    .toLowerCase();
  const mTokens = new Set(tokenize(corpus));

  let overlap = 0;
  for (const tok of qTokens) {
    if (mTokens.has(tok) || corpus.includes(tok)) {
      overlap += 1;
    }
  }

  const serviceBoost =
    service &&
    (memory.service.toLowerCase() === service.toLowerCase() ||
      corpus.includes(service.toLowerCase()))
      ? 18
      : 0;

  const baseRatio = qTokens.length > 0 ? (overlap / Math.min(qTokens.length, 5)) * 78 : 20;
  return Math.min(97, Math.round(baseRatio + serviceBoost));
}

async function postJsonWithTimeout(
  url: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...headers,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function recallMemories(
  query: string,
  options?: { service?: string; incidentId?: string; topK?: number }
): Promise<{
  matches: RecallMatch[];
  mode: "hindsight-cloud" | "hindsight-local";
  latencyMs: number;
}> {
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

    const endpoints = [
      `${base}/v1/default/banks/${bank}/memories/recall`,
      `${base}/v1/default/banks/${bank}/recall`,
    ];

    for (const endpoint of endpoints) {
      try {
        const res = await postJsonWithTimeout(
          endpoint,
          { query, budget: "mid" },
          auth
        );
        if (res.ok) {
          const data = (await res.json()) as {
            results?: Array<{ text?: string; content?: string; type?: string }>;
          };
          if (Array.isArray(data.results)) {
            mode = "hindsight-cloud";
            for (const r of data.results) {
              const txt = r.text || r.content;
              if (txt) cloudSnippets.push(txt);
            }
          }
          break;
        }
      } catch {
        // Continue to fallback endpoint or local bank
      }
    }
  }

  const scored = state.memories
    .map((memory) => {
      let score = scoreLocalMemory(query, options?.service, memory);
      if (cloudSnippets.some((s) => s.includes(memory.incidentId) || s.includes(memory.title))) {
        score = Math.min(98, score + 10);
      }
      return {
        memory,
        score,
        source: mode,
      };
    })
    .filter((item) => item.score >= 28)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const latencyMs = Math.max(42, Date.now() - start);

  if (scored.length > 0) {
    const nowLabel = new Date().toISOString().slice(11, 19) + " UTC";
    const top = scored[0];
    top.memory.retrievalCount += 1;
    top.memory.lastRecalledAt = nowLabel;

    const event: MemoryRetrievalEvent = {
      id: `EVT-${Date.now().toString().slice(-4)}`,
      timestamp: nowLabel,
      operation: "RECALL",
      incidentId: options?.incidentId || "QUERY",
      memoryId: top.memory.id,
      query,
      relevanceScore: top.score,
      latencyMs,
      outcome: `Retrieved ${top.memory.id} (${top.score}% relevance) via ${mode}`,
    };
    state.retrievalEvents = [event, ...state.retrievalEvents].slice(0, 30);
    saveState(state);
  }

  return { matches: scored, mode, latencyMs };
}

export async function retainMemory(
  entry: Omit<MemoryEntry, "id" | "createdAt" | "retrievalCount">
): Promise<{ memory: MemoryEntry; mode: "hindsight-cloud" | "hindsight-local" }> {
  const start = Date.now();
  const state = getState();
  const settings = state.settings;
  let mode: "hindsight-cloud" | "hindsight-local" = "hindsight-local";

  const nextNum = 100 + state.memories.length + 1;
  const memory: MemoryEntry = {
    ...entry,
    id: `MEM-${nextNum}`,
    createdAt: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
    retrievalCount: 1,
  };

  if (settings.hindsightApiKey.trim()) {
    const base = settings.hindsightBaseUrl.replace(/\/$/, "");
    const bank = encodeURIComponent(settings.hindsightBankId || "incident-md-sre");
    const auth = { Authorization: `Bearer ${settings.hindsightApiKey.trim()}` };
    const content = `[${memory.incidentId} | ${memory.service}] ${memory.title}. Root cause: ${memory.historicalRootCause}. Resolution: ${memory.successfulResolution}. Lesson learned: ${memory.lessonLearned}`;
    const itemsPayload = {
      items: [
        {
          content,
          context: `${memory.incidentId} · ${memory.service} · ${memory.type}`,
        },
      ],
    };

    const attempts: Array<{ url: string; payload: Record<string, unknown> }> = [
      { url: `${base}/v1/default/banks/${bank}/memories`, payload: itemsPayload },
      { url: `${base}/v1/default/banks/${bank}/memories/retain`, payload: itemsPayload },
      { url: `${base}/v1/default/banks/${bank}/memories`, payload: { content } },
    ];

    for (const attempt of attempts) {
      try {
        const res = await postJsonWithTimeout(attempt.url, attempt.payload, auth);
        if (res.ok) {
          mode = "hindsight-cloud";
          break;
        }
      } catch {
        // Fallback to next endpoint or local state
      }
    }
  }

  state.memories = [memory, ...state.memories];
  const event: MemoryRetrievalEvent = {
    id: `EVT-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString().slice(11, 19) + " UTC",
    operation: "RETAIN",
    incidentId: memory.incidentId,
    memoryId: memory.id,
    query: `Retain lesson from ${memory.incidentId}: ${memory.title}`,
    latencyMs: Math.max(65, Date.now() - start),
    outcome: `Stored ${memory.id} (${memory.type}) in ${mode}`,
  };
  state.retrievalEvents = [event, ...state.retrievalEvents].slice(0, 30);
  saveState(state);

  return { memory, mode };
}

export async function syncSeedMemoriesToCloud(): Promise<{
  synced: number;
  mode: "hindsight-cloud" | "hindsight-local";
}> {
  const state = getState();
  const settings = state.settings;
  if (!settings.hindsightApiKey.trim()) {
    return { synced: 0, mode: "hindsight-local" };
  }

  const base = settings.hindsightBaseUrl.replace(/\/$/, "");
  const bank = encodeURIComponent(settings.hindsightBankId || "incident-md-sre");
  const auth = { Authorization: `Bearer ${settings.hindsightApiKey.trim()}` };
  const items = state.memories.map((m) => ({
    content: `[${m.incidentId} | ${m.service}] ${m.title}. Root cause: ${m.historicalRootCause}. Resolution: ${m.successfulResolution}. Lesson learned: ${m.lessonLearned}`,
    context: `${m.incidentId} · ${m.service} · ${m.type}`,
  }));

  for (const endpoint of [
    `${base}/v1/default/banks/${bank}/memories`,
    `${base}/v1/default/banks/${bank}/memories/retain`,
  ]) {
    try {
      const res = await postJsonWithTimeout(endpoint, { items }, auth, 10000);
      if (res.ok) {
        return { synced: items.length, mode: "hindsight-cloud" };
      }
    } catch {
      // Try next retain endpoint
    }
  }
  return { synced: 0, mode: "hindsight-local" };
}

export async function reflectMemories(
  question: string
): Promise<{
  answer: string;
  citedMemories: MemoryEntry[];
  mode: "hindsight-cloud" | "hindsight-local";
  latencyMs: number;
}> {
  const start = Date.now();
  const state = getState();
  const settings = state.settings;
  let mode: "hindsight-cloud" | "hindsight-local" = "hindsight-local";
  let cloudAnswer = "";

  const recalled = await recallMemories(question, { incidentId: "REFLECT", topK: 3 });

  if (settings.hindsightApiKey.trim()) {
    const base = settings.hindsightBaseUrl.replace(/\/$/, "");
    const bank = encodeURIComponent(settings.hindsightBankId || "incident-md-sre");
    const auth = { Authorization: `Bearer ${settings.hindsightApiKey.trim()}` };
    const reflectEndpoints = [
      `${base}/v1/default/banks/${bank}/memories/reflect`,
      `${base}/v1/default/banks/${bank}/reflect`,
    ];
    for (const endpoint of reflectEndpoints) {
      try {
        const res = await postJsonWithTimeout(
          endpoint,
          { query: question, budget: "mid" },
          auth
        );
        if (res.ok) {
          const data = (await res.json()) as { text?: string; answer?: string };
          const text = data.text || data.answer;
          if (text) {
            cloudAnswer = text;
            mode = "hindsight-cloud";
            break;
          }
        }
      } catch {
        // Fallback to next endpoint, Groq, or local synthesis
      }
    }
  }

  if (!cloudAnswer && settings.groqApiKey.trim()) {
    const context = recalled.matches
      .map(
        (m) =>
          `${m.memory.id} (${m.memory.incidentId}, ${m.memory.service}): Root Cause=${m.memory.historicalRootCause}; Resolution=${m.memory.successfulResolution}; Lesson=${m.memory.lessonLearned}`
      )
      .join("\n");
    try {
      const res = await postJsonWithTimeout(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: settings.groqModel || "openai/gpt-oss-120b",
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content:
                "You are RecallOps, an AI SRE powered by Hindsight memory. Answer concisely using the recalled incident memories and cite memory IDs (e.g. MEM-101).",
            },
            {
              role: "user",
              content: `Question: ${question}\n\nRecalled Hindsight Memories:\n${context || "No direct memories found."}`,
            },
          ],
        },
        { Authorization: `Bearer ${settings.groqApiKey.trim()}` }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const txt = json.choices?.[0]?.message?.content;
        if (txt) cloudAnswer = txt.trim();
      }
    } catch {
      // Fallback to local synthesis
    }
  }

  const citedMemories = recalled.matches.map((m) => m.memory);
  const answer =
    cloudAnswer ||
    (citedMemories.length > 0
      ? `Based on ${citedMemories.length} recalled Hindsight ${
          citedMemories.length === 1 ? "memory" : "memories"
        } (${citedMemories.map((m) => `${m.id} / ${m.incidentId}`).join(", ")}):\n\n` +
        citedMemories
          .map(
            (m) =>
              `• ${m.title} (${m.service}): ${m.lessonLearned} Recommended fix: ${m.successfulResolution}`
          )
          .join("\n")
      : "No matching historical incident memories were found yet. Once an incident like this is resolved and retained in Hindsight, RecallOps will recall its pattern automatically.");

  const latencyMs = Math.max(85, Date.now() - start);
  const event: MemoryRetrievalEvent = {
    id: `EVT-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString().slice(11, 19) + " UTC",
    operation: "REFLECT",
    incidentId: "MEMORY-CENTER",
    memoryId: citedMemories[0]?.id,
    query: question,
    relevanceScore: recalled.matches[0]?.score,
    latencyMs,
    outcome: `Synthesized guidance across ${citedMemories.length} historical memory nodes`,
  };
  state.retrievalEvents = [event, ...state.retrievalEvents].slice(0, 30);
  saveState(state);

  return { answer, citedMemories, mode, latencyMs };
}

export async function investigateIncidentWithAI(input: {
  incidentId: string;
  title: string;
  service: string;
  description: string;
  logsText: string;
  settingsOverride?: IntegrationSettings;
}): Promise<AIInvestigation> {
  const state = getState();
  const settings = input.settingsOverride || state.settings;
  const query = `${input.service} ${input.title} ${input.description} ${input.logsText.slice(0, 350)}`;
  const recalled = await recallMemories(query, {
    service: input.service,
    incidentId: input.incidentId,
    topK: 3,
  });

  const matchedMemories = recalled.matches;

  if (settings.groqApiKey.trim()) {
    const memoryContext = matchedMemories
      .map(
        (m) =>
          `[${m.memory.id} | ${m.memory.incidentId} | score=${m.score}%] ${m.memory.title}\nRootCause: ${m.memory.historicalRootCause}\nResolution: ${m.memory.successfulResolution}\nLesson: ${m.memory.lessonLearned}`
      )
      .join("\n\n");

    try {
      const res = await postJsonWithTimeout(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: settings.groqModel || "openai/gpt-oss-120b",
          temperature: 0.15,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You are RecallOps AI SRE. Analyze the incident and recalled Hindsight memories. Return strictly valid JSON with keys:
{
  "observedSymptoms": string[],
  "possibleRootCauses": [{ "title": string, "probability": number, "explanation": string, "evidence": string[] }],
  "supportingEvidence": string[],
  "confidenceLevel": number,
  "recommendedSteps": [{ "label": string, "command": string }]
}`,
            },
            {
              role: "user",
              content: `Incident: ${input.title}\nService: ${input.service}\nDescription: ${input.description}\n\nLogs:\n${input.logsText}\n\nHindsight Recalled Memories:\n${memoryContext || "None"}`,
            },
          ],
        },
        { Authorization: `Bearer ${settings.groqApiKey.trim()}` },
        12000
      );

      if (res.ok) {
        const payload = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = payload.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AIInvestigation>;
          if (Array.isArray(parsed.observedSymptoms) && Array.isArray(parsed.possibleRootCauses)) {
            return {
              observedSymptoms: parsed.observedSymptoms.slice(0, 5),
              possibleRootCauses: parsed.possibleRootCauses.slice(0, 3),
              supportingEvidence: (parsed.supportingEvidence || []).slice(0, 5),
              confidenceLevel: Math.min(99, Math.max(40, Number(parsed.confidenceLevel) || 85)),
              recommendedSteps: (parsed.recommendedSteps || []).slice(0, 4).map((s, idx) => ({
                id: `step-${idx + 1}`,
                label: s.label || "Verify service telemetry",
                command: s.command,
                done: false,
              })),
              hindsightQueryUsed: query.slice(0, 120),
              recalledMemoryIds: matchedMemories.map((m) => m.memory.id),
              modelUsed: settings.groqModel,
              memoryMode: recalled.mode,
              generatedAt: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
            };
          }
        }
      }
    } catch {
      // Fall through to deterministic Hindsight-backed synthesis
    }
  }

  const topMatch = matchedMemories[0];
  const confidence = topMatch ? Math.min(96, Math.max(76, topMatch.score)) : 54;
  const logLines = input.logsText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const errorLines = logLines.filter((l) => /error|timeout|oom|exhausted|failed|401|504/i.test(l));

  return {
    observedSymptoms: [
      `${input.service}: ${input.title}`,
      ...(errorLines.slice(0, 2).length > 0
        ? errorLines.slice(0, 2)
        : [`Anomalous latency & error surge reported in ${input.service}`]),
    ],
    possibleRootCauses: topMatch
      ? [
          {
            title: topMatch.memory.title,
            probability: confidence,
            explanation: `Recalled from ${topMatch.memory.incidentId}: ${topMatch.memory.historicalRootCause}`,
            evidence: [
              `Hindsight Memory ${topMatch.memory.id} (${topMatch.score}% match)`,
              ...(errorLines[0] ? [`Matched log signal: ${errorLines[0]}`] : []),
            ],
          },
          {
            title: `Transient Resource Contention in ${input.service}`,
            probability: 24,
            explanation: "Secondary hypothesis if upstream traffic spike exceeds autoscaler headroom.",
            evidence: ["Inspect pod CPU/memory saturation and downstream dependency latency."],
          },
        ]
      : [
          {
            title: `Unclassified Failure Pattern in ${input.service}`,
            probability: 54,
            explanation:
              "Cold-start investigation: no historical Hindsight memory matches this signature yet. Manual verification recommended before retaining lesson.",
            evidence: errorLines.slice(0, 2),
          },
        ],
    supportingEvidence: [
      ...(topMatch
        ? [
            `Hindsight ${topMatch.memory.id}: "${topMatch.memory.lessonLearned}"`,
            `Previous Resolution (${topMatch.memory.incidentId}): ${topMatch.memory.successfulResolution}`,
          ]
        : ["No prior Hindsight memory match — confidence capped at 54% until resolved & retained."]),
      ...errorLines.slice(0, 2),
    ],
    confidenceLevel: confidence,
    recommendedSteps: topMatch
      ? [
          {
            id: "step-1",
            label: `Apply proven mitigation from ${topMatch.memory.incidentId}: ${topMatch.memory.successfulResolution}`,
            command: `recallops-ctl runbook apply --memory ${topMatch.memory.id} --service ${input.service}`,
            done: false,
          },
          {
            id: "step-2",
            label: `Verify ${input.service} error rate and p99 latency stabilize`,
            command: `kubectl logs -l app=${input.service} --tail=100 | grep -i error`,
            done: false,
          },
          {
            id: "step-3",
            label: "Confirm resolution & reinforce Hindsight memory confidence",
            done: false,
          },
        ]
      : [
          {
            id: "step-1",
            label: `Inspect recent deployments and resource utilization on ${input.service}`,
            command: `kubectl rollout status deploy/${input.service} && kubectl top pods -l app=${input.service}`,
            done: false,
          },
          {
            id: "step-2",
            label: "Resolve incident and retain root-cause lesson to Hindsight Memory Bank",
            done: false,
          },
        ],
    hindsightQueryUsed: query.slice(0, 120),
    recalledMemoryIds: matchedMemories.map((m) => m.memory.id),
    modelUsed: settings.groqApiKey.trim()
      ? `${settings.groqModel} (fallback)`
      : `${settings.groqModel} (Hindsight-local mode)`,
    memoryMode: recalled.mode,
    generatedAt: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
  };
}
