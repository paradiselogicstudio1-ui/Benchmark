import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.toLowerCase().trim();

  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: { idea: true }
  });

  const normalized = reports.map((report) => ({
    report_id: report.id,
    idea_id: report.ideaId,
    title: report.idea.title || "Untitled idea",
    description: report.idea.description,
    mode: report.mode,
    created_at: report.createdAt.toISOString()
  }));

  const filtered = query
    ? normalized.filter((report) =>
        `${report.title} ${report.description} ${report.mode}`.toLowerCase().includes(query)
      )
    : normalized;

  return NextResponse.json({ reports: filtered });
}
