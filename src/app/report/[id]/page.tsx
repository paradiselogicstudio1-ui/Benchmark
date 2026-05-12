import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import { prisma } from "@/lib/db";
import { safeJsonParse } from "@/lib/json";
import type { ReportJson } from "@/lib/types";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await prisma.report.findUnique({
    where: { id }
  });

  if (!report) {
    notFound();
  }

  const reportJson = safeJsonParse<ReportJson | null>(report.reportJson, null);

  if (!reportJson) {
    notFound();
  }

  return <ReportView report={reportJson} markdown={report.reportMarkdown} reportId={report.id} />;
}
