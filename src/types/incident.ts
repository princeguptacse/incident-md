export type Severity = "SEV-1" | "SEV-2" | "SEV-3" | "SEV-4";
export type IncidentStatus = "Active" | "Investigating" | "Resolved";
export type EnvironmentId = "production-us-east" | "production-ap-south" | "staging-eu-west";
export type MemoryType = "experience" | "world_fact" | "mental_model";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "ERROR" | "WARN" | "INFO";
  service: string;
  traceId: string;
  message: string;
  highlight?: boolean;
}

export interface TimelineEvent {
  id: string;
  time: string;
  phase: "DETECTED" | "LOGS" | "RECALL" | "DIAGNOSIS" | "MITIGATION" | "RETAINED";
  title: string;
  detail: string;
}

export interface RootCauseHypothesis {
  title: string;
  probability: number;
  explanation: string;
  evidence: string[];
}

export interface AIInvestigation {
  observedSymptoms: string[];
  possibleRootCauses: RootCauseHypothesis[];
  supportingEvidence: string[];
  confidenceLevel: number;
  recommendedSteps: {
    id: string;
    label: string;
    command?: string;
    done: boolean;
  }[];
  hindsightQueryUsed: string;
  recalledMemoryIds: string[];
  modelUsed: string;
  memoryMode: "hindsight-cloud" | "hindsight-local";
  generatedAt: string;
}

export interface Incident {
  id: string;
  number: string;
  title: string;
  service: string;
  environment: EnvironmentId;
  severity: Severity;
  status: IncidentStatus;
  detectedAt: string;
  resolvedAt?: string;
  mttrMinutes?: number;
  mttrLabel: string;
  description: string;
  impactSummary: string;
  errorRate: string;
  p99Latency: string;
  affectedUsers: string;
  logs: LogEntry[];
  timeline: TimelineEvent[];
  investigation: AIInvestigation;
  relatedIncidentIds: string[];
  lessonLearned?: string;
  resolutionSummary?: string;
}

export interface MemoryEntry {
  id: string;
  incidentId: string;
  service: string;
  type: MemoryType;
  title: string;
  historicalRootCause: string;
  successfulResolution: string;
  lessonLearned: string;
  confidence: number;
  relevance: number;
  retrievalCount: number;
  createdAt: string;
  lastRecalledAt?: string;
  tags: string[];
  mttrBefore?: string;
  mttrAfter?: string;
}

export interface MemoryRetrievalEvent {
  id: string;
  timestamp: string;
  operation: "RETAIN" | "RECALL" | "REFLECT";
  incidentId: string;
  memoryId?: string;
  query: string;
  relevanceScore?: number;
  latencyMs: number;
  outcome: string;
}

export interface ServiceHealth {
  name: string;
  environment: EnvironmentId;
  status: "Healthy" | "Degraded" | "Critical";
  uptime: string;
  p99Latency: string;
  errorRate: string;
  memoryNodes: number;
  lastIncidentId: string;
}

export interface Runbook {
  id: string;
  title: string;
  service: string;
  linkedMemoryIds: string[];
  linkedIncidentIds: string[];
  successRate: number;
  executions: number;
  avgTimeSaved: string;
  triggerPattern: string;
  steps: {
    title: string;
    command: string;
    note: string;
  }[];
  updatedAt: string;
}

export interface IntegrationSettings {
  hindsightBaseUrl: string;
  hindsightApiKey: string;
  hindsightBankId: string;
  groqApiKey: string;
  groqModel: "openai/gpt-oss-120b" | "qwen/qwen3-32b";
}
