import { HistoryList, type HistoryItem } from "@/components/HistoryList";
import { prisma } from "@/lib/db";

export default async function HistoryPage() {
  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: { idea: true }
  });

  const items: HistoryItem[] = reports.map((report) => ({
    report_id: report.id,
    title: report.idea.title || "Untitled idea",
    description: report.idea.description,
    mode: report.mode,
    created_at: report.createdAt.toISOString()
  }));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase text-coral">Saved reports</p>
        <h1 className="mt-2 text-3xl font-semibold text-ink">Report History</h1>
        <p className="mt-2 text-sm leading-6 text-moss">Search, open, or delete locally generated benchmark reports.</p>
      </div>
      <HistoryList reports={items} />
    </main>
  );
}
