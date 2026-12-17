import { NextResponse } from "next/server";
import { recallMemories, reflectMemories, retainMemory } from "@/lib/hindsight";
import { getState } from "@/lib/store";
import { MemoryType } from "@/types/incident";

export async function GET() {
  const state = getState();
  return NextResponse.json({
    memories: state.memories,
    retrievalEvents: state.retrievalEvents,
  });
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    operation: "recall" | "retain" | "reflect";
    query?: string;
    service?: string;
    incidentId?: string;
    title?: string;
    type?: MemoryType;
    historicalRootCause?: string;
    successfulResolution?: string;
    lessonLearned?: string;
    tags?: string[];
  };

  if (body.operation === "recall") {
    const res = await recallMemories(body.query || "", {
      service: body.service,
      incidentId: body.incidentId || "MEMORY-CENTER",
      topK: 5,
    });
    return NextResponse.json(res);
  }

  if (body.operation === "reflect") {
    const res = await reflectMemories(body.query || "");
    return NextResponse.json(res);
  }

  if (body.operation === "retain") {
    if (!body.title || !body.lessonLearned) {
      return NextResponse.json(
        { error: "title and lessonLearned are required" },
        { status: 400 }
      );
    }
    const res = await retainMemory({
      incidentId: body.incidentId || "INC-MANUAL",
      service: body.service || "checkout-api",
      type: body.type || "experience",
      title: body.title,
      historicalRootCause: body.historicalRootCause || body.title,
      successfulResolution: body.successfulResolution || "Applied documented mitigation",
      lessonLearned: body.lessonLearned,
      confidence: 92,
      relevance: 90,
      tags: body.tags || [body.service || "sre", "manual-entry"],
    });
    return NextResponse.json(res, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid operation" }, { status: 400 });
}
