import { NextResponse } from "next/server";
import { getState, resetState } from "@/lib/store";

export async function GET() {
  const state = getState();
  return NextResponse.json({
    ...state,
    settings: {
      ...state.settings,
      hindsightApiKey: state.settings.hindsightApiKey ? "••••••••configured" : "",
      groqApiKey: state.settings.groqApiKey ? "••••••••configured" : "",
      hasHindsightKey: Boolean(state.settings.hindsightApiKey),
      hasGroqKey: Boolean(state.settings.groqApiKey),
    },
  });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { action?: string };
  if (body.action === "reset") {
    const fresh = resetState();
    return NextResponse.json({ ok: true, state: fresh });
  }
  return NextResponse.json({ ok: false, error: "Unsupported action" }, { status: 400 });
}
