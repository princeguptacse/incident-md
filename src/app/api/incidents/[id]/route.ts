import { NextResponse } from "next/server";
import { retainMemory } from "@/lib/hindsight";
import { getState, saveState } from "@/lib/store";
import { IncidentStatus } from "@/types/incident";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const state = getState();
  const incident = state.incidents.find(
    (inc) => inc.id.toLowerCase() === id.toLowerCase()
  );
  if (!incident) {
    return NextResponse.json({ error: "Incident not found" }, { status: 404 });
  }
  return NextResponse.json({ incident });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await req.json()) as {
    status?: IncidentStatus;
    toggleStepId?: string;
    resolveAndRetain?: boolean;
    rootCause?: string;
    resolutionSummary?: string;
    lessonLearned?: string;
  };

  const state = getState();
  const idx = state.incidents.findIndex(
    (inc) => inc.id.toLowerCase() === id.toLowerCase()
  );
  if (idx === -1) {
    return NextResponse.json({ error: "Incident not found" }, { status: 404 });
  }

  const incident = state.incidents[idx];

  if (body.toggleStepId) {
    incident.investigation.recommendedSteps = incident.investigation.recommendedSteps.map(
      (step) => (step.id === body.toggleStepId ? { ...step, done: !step.done } : step)
    );
  }

  if (body.status) {
    incident.status = body.status;
  }

  let retainedMemory = null;

  if (body.resolveAndRetain) {
    const nowTime = new Date().toISOString().slice(11, 19);
    const nowFull = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
    incident.status = "Resolved";
    incident.resolvedAt = nowFull;
    if (!incident.mttrMinutes) {
      incident.mttrMinutes = 3.5;
      incident.mttrLabel = "3m 30s";
    }
    const rc =
      body.rootCause?.trim() ||
      incident.investigation.possibleRootCauses[0]?.title ||
      incident.title;
    const resSummary =
      body.resolutionSummary?.trim() ||
      incident.investigation.recommendedSteps[0]?.label ||
      "Applied verified mitigation runbook.";
    const lesson =
      body.lessonLearned?.trim() ||
      `${incident.service}: ${rc}. Fix: ${resSummary}`;

    incident.resolutionSummary = resSummary;
    incident.lessonLearned = lesson;
    incident.investigation.recommendedSteps = incident.investigation.recommendedSteps.map(
      (s) => ({ ...s, done: true })
    );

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
    retainedMemory = retained.memory;

    // Refresh state after retainMemory saved
    const updatedState = getState();
    const freshInc = updatedState.incidents[idx];
    freshInc.timeline.push({
      id: `t-${Date.now()}`,
      time: nowTime,
      phase: "RETAINED",
      title: `Resolved & Retained as ${retained.memory.id}`,
      detail: `Hindsight persisted lesson (${retained.mode}): "${lesson}"`,
    });
    saveState(updatedState);
    return NextResponse.json({ incident: freshInc, retainedMemory, mode: retained.mode });
  }

  state.incidents[idx] = incident;
  saveState(state);
  return NextResponse.json({ incident });
}
