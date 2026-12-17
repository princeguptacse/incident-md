import { NextResponse } from "next/server";
import { investigateIncidentWithAI } from "@/lib/hindsight";
import { getState, saveState } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    incidentId?: string;
    title?: string;
    service?: string;
    description?: string;
    logsText?: string;
  };

  const state = getState();

  if (body.incidentId) {
    const idx = state.incidents.findIndex((i) => i.id === body.incidentId);
    if (idx === -1) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }
    const inc = state.incidents[idx];
    const logsText = inc.logs.map((l) => `[${l.level}] ${l.service}: ${l.message}`).join("\n");
    const investigation = await investigateIncidentWithAI({
      incidentId: inc.id,
      title: inc.title,
      service: inc.service,
      description: inc.description,
      logsText,
    });
    const refreshed = getState();
    refreshed.incidents[idx].investigation = investigation;
    saveState(refreshed);
    return NextResponse.json({ investigation, incident: refreshed.incidents[idx] });
  }

  const investigation = await investigateIncidentWithAI({
    incidentId: "SANDBOX",
    title: body.title || "Ad-hoc Telemetry Investigation",
    service: body.service || "checkout-api",
    description: body.description || "Interactive AI investigation run.",
    logsText: body.logsText || "",
  });

  return NextResponse.json({ investigation });
}
