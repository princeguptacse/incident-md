import { NextResponse } from "next/server";
import { syncSeedMemoriesToCloud } from "@/lib/hindsight";
import { getState, saveState } from "@/lib/store";
import { IntegrationSettings } from "@/types/incident";

export async function GET() {
  const state = getState();
  return NextResponse.json({
    hindsightBaseUrl: state.settings.hindsightBaseUrl,
    hindsightBankId: state.settings.hindsightBankId,
    groqModel: state.settings.groqModel,
    hasHindsightKey: Boolean(state.settings.hindsightApiKey),
    hasGroqKey: Boolean(state.settings.groqApiKey),
  });
}

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<IntegrationSettings>;
  const state = getState();

  state.settings = {
    hindsightBaseUrl: body.hindsightBaseUrl?.trim() || state.settings.hindsightBaseUrl,
    hindsightBankId: body.hindsightBankId?.trim() || state.settings.hindsightBankId,
    hindsightApiKey:
      body.hindsightApiKey !== undefined
        ? body.hindsightApiKey.trim()
        : state.settings.hindsightApiKey,
    groqApiKey:
      body.groqApiKey !== undefined ? body.groqApiKey.trim() : state.settings.groqApiKey,
    groqModel:
      body.groqModel === "qwen/qwen3-32b" || body.groqModel === "openai/gpt-oss-120b"
        ? body.groqModel
        : state.settings.groqModel,
  };

  saveState(state);

  const syncResult = state.settings.hindsightApiKey.trim()
    ? await syncSeedMemoriesToCloud()
    : { synced: 0, mode: "hindsight-local" as const };

  return NextResponse.json({
    ok: true,
    hasHindsightKey: Boolean(state.settings.hindsightApiKey),
    hasGroqKey: Boolean(state.settings.groqApiKey),
    hindsightBaseUrl: state.settings.hindsightBaseUrl,
    hindsightBankId: state.settings.hindsightBankId,
    groqModel: state.settings.groqModel,
    syncedMemories: syncResult.synced,
    hindsightMode: syncResult.mode,
  });
}
