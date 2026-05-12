import { NextResponse } from "next/server";
import { runBenchmarkWorkflow } from "@/lib/workflow";

export const runtime = "nodejs";

export async function POST(_request: Request, context: { params: Promise<{ ideaId: string }> }) {
  try {
    const { ideaId } = await context.params;
    const result = await runBenchmarkWorkflow(ideaId);

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate benchmark.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
