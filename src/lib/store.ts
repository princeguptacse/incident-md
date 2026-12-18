import fs from "fs";
import path from "path";
import {
  DEFAULT_SETTINGS,
  SEED_INCIDENTS,
  SEED_MEMORIES,
  SEED_RETRIEVAL_EVENTS,
  SEED_RUNBOOKS,
  SEED_SERVICES,
} from "@/data/seed";
import {
  Incident,
  IntegrationSettings,
  MemoryEntry,
  MemoryRetrievalEvent,
  Runbook,
  ServiceHealth,
} from "@/types/incident";

export interface RecallOpsState {
  incidents: Incident[];
  memories: MemoryEntry[];
  retrievalEvents: MemoryRetrievalEvent[];
  services: ServiceHealth[];
  runbooks: Runbook[];
  settings: IntegrationSettings;
}

const BUNDLED_STATE_FILE = path.join(process.cwd(), ".recallops-state.json");
const STATE_FILE = process.env.VERCEL
  ? path.join("/tmp", ".recallops-state.json")
  : BUNDLED_STATE_FILE;

function createInitialState(): RecallOpsState {
  return {
    incidents: structuredClone(SEED_INCIDENTS),
    memories: structuredClone(SEED_MEMORIES),
    retrievalEvents: structuredClone(SEED_RETRIEVAL_EVENTS),
    services: structuredClone(SEED_SERVICES),
    runbooks: structuredClone(SEED_RUNBOOKS),
    settings: { ...DEFAULT_SETTINGS },
  };
}

let memoryFallbackState: RecallOpsState | null = null;

function readStateFile(filePath: string): RecallOpsState | null {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as RecallOpsState;
      if (parsed && Array.isArray(parsed.incidents) && Array.isArray(parsed.memories)) {
        return parsed;
      }
    }
  } catch {
    // Ignore read errors and fall back
  }
  return null;
}

function applyEnvDefaults(state: RecallOpsState): RecallOpsState {
  if (!state.settings.hindsightApiKey && process.env.HINDSIGHT_API_KEY) {
    state.settings.hindsightApiKey = process.env.HINDSIGHT_API_KEY.trim();
  }
  if (process.env.HINDSIGHT_BASE_URL) {
    state.settings.hindsightBaseUrl = process.env.HINDSIGHT_BASE_URL.trim();
  } else if (state.settings.hindsightBaseUrl === "https://api.hindsight.vectorize.io") {
    state.settings.hindsightBaseUrl = "https://api.hindsight.ai";
  }
  if (process.env.HINDSIGHT_BANK_ID) {
    state.settings.hindsightBankId = process.env.HINDSIGHT_BANK_ID.trim();
  }
  if (!state.settings.groqApiKey && process.env.GROQ_API_KEY) {
    state.settings.groqApiKey = process.env.GROQ_API_KEY.trim();
  }
  if (
    process.env.GROQ_MODEL === "qwen/qwen3-32b" ||
    process.env.GROQ_MODEL === "openai/gpt-oss-120b"
  ) {
    state.settings.groqModel = process.env.GROQ_MODEL;
  }
  return state;
}

export function getState(): RecallOpsState {
  const active = readStateFile(STATE_FILE);
  if (active) {
    memoryFallbackState = applyEnvDefaults(active);
    return memoryFallbackState;
  }

  if (STATE_FILE !== BUNDLED_STATE_FILE) {
    const bundled = readStateFile(BUNDLED_STATE_FILE);
    if (bundled) {
      return saveState(applyEnvDefaults(bundled));
    }
  }

  if (!memoryFallbackState) {
    memoryFallbackState = applyEnvDefaults(createInitialState());
    saveState(memoryFallbackState);
  }
  return applyEnvDefaults(memoryFallbackState);
}

export function saveState(next: RecallOpsState): RecallOpsState {
  memoryFallbackState = next;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(next, null, 2), "utf-8");
  } catch {
    // Non-fatal in read-only environments
  }
  return next;
}

export function resetState(): RecallOpsState {
  const fresh = createInitialState();
  return saveState(fresh);
}
