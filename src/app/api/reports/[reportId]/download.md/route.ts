import { prisma } from "@/lib/db";

export const runtime = "nodejs";

function safeFilename(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function GET(_request: Request, context: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await context.params;
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: { idea: true }
  });

  if (!report) {
    return new Response("Report not found.", { status: 404 });
  }

  const filename = `${safeFilename(report.idea.title || "benchmark-report") || "benchmark-report"}.md`;

  return new Response(report.reportMarkdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
