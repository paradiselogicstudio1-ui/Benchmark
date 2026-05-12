"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Trash2 } from "lucide-react";

export type HistoryItem = {
  report_id: string;
  title: string;
  description: string;
  mode: string;
  created_at: string;
};

export function HistoryList({ reports }: { reports: HistoryItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return reports;
    }

    return reports.filter((report) =>
      `${report.title} ${report.description} ${report.mode}`.toLowerCase().includes(normalized)
    );
  }, [query, reports]);

  async function deleteReport(reportId: string) {
    setDeleting(reportId);
    await fetch(`/api/reports/${reportId}`, {
      method: "DELETE"
    });
    setDeleting(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="focus-ring w-full rounded-md border border-ink/15 bg-white py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-moss/60"
          placeholder="Search report history"
        />
      </label>

      {filtered.length ? (
        <div className="grid gap-3">
          {filtered.map((report) => (
            <article key={report.report_id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-ink/10 bg-white p-4 shadow-panel">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/report/${report.report_id}`} className="font-semibold text-ink hover:text-coral">
                    {report.title}
                  </Link>
                  <span className="rounded-md bg-mint px-2 py-1 text-xs font-semibold text-moss">{report.mode}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-moss">{report.description}</p>
                <p className="mt-2 text-xs text-moss">{new Date(report.created_at).toLocaleString()}</p>
              </div>
              <button
                type="button"
                className="focus-ring inline-flex min-h-9 items-center justify-center rounded-md border border-ink/15 bg-white px-3 text-sm font-semibold text-ink hover:bg-mint disabled:opacity-60"
                onClick={() => deleteReport(report.report_id)}
                disabled={deleting === report.report_id}
                aria-label={`Delete ${report.title}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-ink/10 bg-white p-8 text-center text-sm text-moss shadow-panel">
          No reports match your search.
        </div>
      )}
    </div>
  );
}
