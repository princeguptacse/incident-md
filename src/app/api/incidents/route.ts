import { NextResponse } from "next/server";
import { investigateIncidentWithAI } from "@/lib/hindsight";
import { getState, saveState } from "@/lib/store";
import { EnvironmentId, Incident, Severity } from "@/types/incident";

export async function GET() {
  const state = getState();
  return NextResponse.json({ incidents: state.incidents });
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    title: string;
    service: string;
    environment?: EnvironmentId;
    severity?: Severity;
    description: string;
    rawLogs: string;
  };

  const state = getState();
  const nextNum = String(state.incidents.length + 1).padStart(3, "0");
  const id = `INC-${nextNum}`;
  const nowTime = new Date().toISOString().slice(11, 19);
  const nowFull = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

  const logs = body.rawLogs
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => ({
      id: `l-${Date.now()}-${i}`,
      timestamp: `${nowTime}.${String(100 + i * 37).slice(0, 3)}`,
      level: /error|exception|timeout|oom|exhausted|failed/i.test(line)
        ? ("ERROR" as const)
        : /warn|retry|limit|slow/i.test(line)
          ? ("WARN" as const)
          : ("INFO" as const),
      service: body.service,
      traceId: `tr-${Math.random().toString(16).slice(2, 9)}`,
      message: line,
      highlight: /error|timeout|oom|exhausted|failed/i.test(line),
    }));

  const investigation = await investigateIncidentWithAI({
    incidentId: id,
    title: body.title,
    service: body.service,
    description: body.description,
    logsText: body.rawLogs,
  });

  const hasRecall = investigation.recalledMemoryIds.length > 0;
  const newIncident: Incident = {
    id,
    number: nextNum,
    title: body.title,
    service: body.service,
    environment: body.environment || "production-us-east",
    severity: body.severity || "SEV-1",
    status: "Investigating",
    detectedAt: nowFull,
    mttrLabel: hasRecall ? "~3m 30s est." : "Investigating...",
    description: body.description,
    impactSummary: `Automated alert on ${body.service} (${body.environment || "production-us-east"}).`,
    errorRate: body.severity === "SEV-1" ? "14.8%" : "6.2%",
    p99Latency: body.severity === "SEV-1" ? "3,940 ms" : "1,120 ms",
    affectedUsers: body.severity === "SEV-1" ? "~8,400 sessions" : "~1,200 sessions",
    logs,
    timeline: [
      {
        id: `t-${Date.now()}-1`,
        time: nowTime,
        phase: "DETECTED",
        title: `Incident ${id} Triggered`,
        detail: `${body.service} crossed SLO threshold.`,
      },
      {
        id: `t-${Date.now()}-2`,
        time: nowTime,
        phase: "RECALL",
        title: hasRecall
          ? `Hindsight Recalled ${investigation.recalledMemoryIds.join(", ")}`
          : "Hindsight Cold-Start (No Prior Match)",
        detail: hasRecall
          ? `Found historical pattern with ${investigation.confidenceLevel}% confidence.`
          : "No prior matching incident in bank; diagnosing from raw telemetry.",
      },
      {
        id: `t-${Date.now()}-3`,
        time: nowTime,
        phase: "DIAGNOSIS",
        title: `AI Root Cause Ready (${investigation.confidenceLevel}% Confidence)`,
        detail: investigation.possibleRootCauses[0]?.title || "Awaiting engineer review.",
      },
    ],
    investigation,
    relatedIncidentIds: state.memories
      .filter((m) => investigation.recalledMemoryIds.includes(m.id))
      .map((m) => m.incidentId),
  };

  state.incidents = [newIncident, ...state.incidents];
  saveState(state);

  return NextResponse.json({ incident: newIncident }, { status: 201 });
}
