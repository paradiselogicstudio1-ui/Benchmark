import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { safeJsonParse } from "@/lib/json";
import type { ReportJson } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await context.params;
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: { idea: true }
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  return NextResponse.json({
    report_id: report.id,
    idea_id: report.ideaId,
    markdown: report.reportMarkdown,
    mode: report.mode,
    report_json: safeJsonParse<ReportJson | null>(report.reportJson, null),
    created_at: report.createdAt.toISOString()
  });
}

export async function DELETE(_request: Request, context: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await context.params;

  await prisma.report.delete({
    where: { id: reportId }
  });

  return NextResponse.json({ status: "deleted" });
}
