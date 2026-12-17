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

const STATE_FILE = path.join(process.cwd(), ".recallops-state.json");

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

export function getState(): RecallOpsState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf-8");
      const parsed = JSON.parse(raw) as RecallOpsState;
      if (parsed && Array.isArray(parsed.incidents) && Array.isArray(parsed.memories)) {
        memoryFallbackState = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback to in-memory store if filesystem read fails
  }

  if (!memoryFallbackState) {
    memoryFallbackState = createInitialState();
    saveState(memoryFallbackState);
  }
  return memoryFallbackState;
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
