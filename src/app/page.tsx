import { AlertCircle, Database, Search, Sparkles } from "lucide-react";
import { IdeaForm } from "@/components/IdeaForm";
import { shouldUseDemoMode } from "@/lib/env";

export default function HomePage() {
  const demoMode = shouldUseDemoMode();

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-panel sm:p-6">
        <div className="mb-6 max-w-3xl">
          <p className="mb-2 text-sm font-semibold uppercase text-coral">BenchmarkIQ</p>
          <h1 className="text-3xl font-semibold leading-tight text-ink sm:text-4xl">Turn a raw startup idea into a benchmark report.</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-moss">
            Enter an idea, get similar apps, similarity scores, business strategies, GTM strategies, and a Markdown report ready to use.
          </p>
        </div>
        <IdeaForm />
      </section>

      <aside className="space-y-4">
        <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-panel">
          <h2 className="text-base font-semibold text-ink">Workflow</h2>
          <div className="mt-4 space-y-3 text-sm text-moss">
            <div className="flex gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 text-coral" aria-hidden="true" />
              <span>Extract domain, users, problem, value proposition, and market category.</span>
            </div>
            <div className="flex gap-3">
              <Search className="mt-0.5 h-4 w-4 text-gold" aria-hidden="true" />
              <span>Discover comparable tools with Tavily or seeded demo data.</span>
            </div>
            <div className="flex gap-3">
              <Database className="mt-0.5 h-4 w-4 text-moss" aria-hidden="true" />
              <span>Persist ideas, competitors, reports, and report history in local SQLite.</span>
            </div>
          </div>
        </div>

        {demoMode ? (
          <div className="rounded-lg border border-gold/35 bg-[#fff7df] p-4 text-sm leading-6 text-ink">
            <div className="flex gap-2 font-semibold">
              <AlertCircle className="mt-0.5 h-4 w-4 text-gold" aria-hidden="true" />
              Demo mode active
            </div>
            <p className="mt-2 text-moss">
              Add OpenAI and Tavily keys to `.env.local` and set `DEMO_MODE=false` to use live AI research.
            </p>
          </div>
        ) : null}
      </aside>
    </main>
  );
}
