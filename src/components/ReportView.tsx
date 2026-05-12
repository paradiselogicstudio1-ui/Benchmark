import Link from "next/link";
import { Download, ExternalLink, FileText } from "lucide-react";
import type { BenchmarkCriterion, MatrixRow, ReportJson, SwotRow } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-panel">
      <h2 className="mb-4 text-lg font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function MiniTable({ headers, rows }: { headers: string[]; rows: Array<Array<React.ReactNode>> }) {
  if (!rows.length) {
    return <p className="text-sm text-moss">Not available</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead className="text-xs uppercase text-moss">
          <tr className="border-b border-ink/10">
            {headers.map((header) => (
              <th key={header} className="py-3 pr-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-b border-ink/10 last:border-0">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="max-w-[340px] align-top py-3 pr-3 text-moss first:font-semibold first:text-ink">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CriterionTable({ criteria }: { criteria: BenchmarkCriterion[] }) {
  return (
    <MiniTable
      headers={["Category", "What to evaluate"]}
      rows={criteria.map((criterion) => [criterion.category, criterion.what_to_evaluate])}
    />
  );
}

function ListBlock({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm leading-6 text-moss">
      {items.map((item) => (
        <li key={item}>- {item}</li>
      ))}
    </ul>
  );
}

function FeatureMatrix({ rows }: { rows: MatrixRow[] }) {
  const competitors = Array.from(new Set(rows.flatMap((row) => Object.keys(row.competitors)))).slice(0, 5);

  return (
    <MiniTable
      headers={["Feature", "Your Idea", ...competitors]}
      rows={rows.map((row) => [row.label, row.your_idea, ...competitors.map((name) => row.competitors[name] || "Unknown")])}
    />
  );
}

function SwotTable({ rows }: { rows: SwotRow[] }) {
  return (
    <MiniTable
      headers={["Competitor", "Strengths", "Weaknesses", "Opportunities", "Threats"]}
      rows={rows.map((row) => [
        row.competitor,
        row.strengths.join(", "),
        row.weaknesses.join(", "),
        row.opportunities.join(", "),
        row.threats.join(", ")
      ])}
    />
  );
}

export function ReportView({ report, markdown, reportId }: { report: ReportJson; markdown: string; reportId: string }) {
  const methodology = report.methodology;
  const scoreCompetitors = Array.from(new Set(methodology.scorecard.flatMap((row) => Object.keys(row.competitor_scores)))).slice(0, 5);

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-ink/10 bg-white p-5 shadow-panel">
        <div>
          <p className="text-sm font-semibold uppercase text-coral">
            {report.mode === "benchmark" ? "Full benchmark report" : "First-principles benchmark"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight text-ink">{report.title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-moss">{methodology.executive_summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-moss"
            href={`/api/reports/${reportId}/download.md`}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Markdown
          </a>
          <Link
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-mint"
            href="/history"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            History
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Section title="Product Idea Overview">
            <div className="space-y-4 text-sm leading-6 text-moss">
              <p className="rounded-md border border-ink/10 bg-paper p-3 text-ink">{methodology.idea_sentence}</p>
              <p>
                <strong className="text-ink">Benchmark goal:</strong> {methodology.benchmark_goal}
              </p>
              <p>
                <strong className="text-ink">Market context:</strong> {methodology.market_context}
              </p>
            </div>
          </Section>

          <Section title="Target User Personas">
            <div className="grid gap-4 md:grid-cols-2">
              {methodology.personas.map((persona) => (
                <article key={persona.persona_name} className="rounded-lg border border-ink/10 bg-paper p-4 text-sm leading-6">
                  <h3 className="font-semibold text-ink">{persona.persona_name}</h3>
                  <p className="mt-2 text-moss">{persona.role}</p>
                  <dl className="mt-3 space-y-2 text-moss">
                    <div>
                      <dt className="font-semibold text-ink">Problem</dt>
                      <dd>{persona.main_problem}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-ink">Current solution</dt>
                      <dd>{persona.current_solution}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-ink">Decision factor</dt>
                      <dd>{persona.decision_factor}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </Section>

          <Section title="Competitor Landscape">
            <div className="space-y-5">
              <MiniTable
                headers={["Type", "Meaning", "Examples"]}
                rows={methodology.competitor_categories.map((category) => [
                  category.type,
                  category.meaning,
                  category.examples.join(", ")
                ])}
              />
              <MiniTable
                headers={["Competitor", "Website", "Type", "Target users", "Main promise"]}
                rows={methodology.competitor_list.map((item) => [
                  item.competitor,
                  item.website ? (
                    <a className="inline-flex items-center gap-1 text-coral hover:text-ink" href={item.website} target="_blank" rel="noreferrer">
                      Website <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    "Not available"
                  ),
                  item.type,
                  item.target_users,
                  item.main_promise
                ])}
              />
            </div>
          </Section>

          <Section title="Benchmark Criteria">
            <CriterionTable criteria={methodology.benchmark_criteria} />
          </Section>

          <Section title="Feature Comparison Matrix">
            <FeatureMatrix rows={methodology.feature_matrix} />
          </Section>

          <Section title="Pricing Comparison">
            <div className="space-y-5">
              <MiniTable
                headers={["Competitor", "Free plan", "Paid plan", "Pricing model", "Target customer"]}
                rows={methodology.pricing_table.map((item) => [
                  item.competitor,
                  item.free_plan,
                  item.paid_plan,
                  item.pricing_model,
                  item.target_customer
                ])}
              />
              <MiniTable
                headers={["Plan", "Price", "Target"]}
                rows={methodology.recommended_pricing.map((plan) => [plan.plan, plan.price, plan.target])}
              />
            </div>
          </Section>

          <Section title="Positioning and Feedback">
            <div className="space-y-5">
              <MiniTable
                headers={["Competitor", "Main message", "Emotional promise", "Weakness"]}
                rows={methodology.positioning_table.map((item) => [
                  item.competitor,
                  item.main_message,
                  item.emotional_promise,
                  item.weakness
                ])}
              />
              <MiniTable
                headers={["Pain point", "Evidence", "Opportunity"]}
                rows={methodology.customer_pain_points.map((pain) => [
                  pain.pain_point,
                  pain.evidence,
                  pain.opportunity_for_your_idea
                ])}
              />
            </div>
          </Section>

          <Section title="SWOT Analysis">
            <div className="space-y-5">
              <SwotTable rows={methodology.competitor_swot} />
              <MiniTable
                headers={["Strengths", "Weaknesses", "Opportunities", "Threats"]}
                rows={[
                  [
                    methodology.idea_swot.strengths.join(", "),
                    methodology.idea_swot.weaknesses.join(", "),
                    methodology.idea_swot.opportunities.join(", "),
                    methodology.idea_swot.threats.join(", ")
                  ]
                ]}
              />
            </div>
          </Section>

          <Section title="Benchmark Scorecard">
            <div className="space-y-5">
              <MiniTable
                headers={["Criteria", "Weight", ...scoreCompetitors, "Your Idea"]}
                rows={methodology.scorecard.map((row) => [
                  row.criteria,
                  `${row.weight}%`,
                  ...scoreCompetitors.map((name) => row.competitor_scores[name] ?? "N/A"),
                  row.your_idea_score
                ])}
              />
              <MiniTable
                headers={["Product", "Final score"]}
                rows={methodology.final_scores.map((score) => [score.product, score.final_score])}
              />
            </div>
          </Section>

          <Section title="Market Gaps and Differentiation">
            <div className="space-y-5">
              <MiniTable
                headers={["Gap", "Why it matters", "Product opportunity"]}
                rows={methodology.market_gaps.map((gap) => [gap.gap, gap.why_it_matters, gap.product_opportunity])}
              />
              <div className="rounded-lg border border-ink/10 bg-paper p-4 text-sm leading-6 text-moss">
                <p>
                  <strong className="text-ink">UVP:</strong> {methodology.unique_value_proposition}
                </p>
                <p className="mt-3">
                  <strong className="text-ink">Differentiation:</strong> {methodology.differentiation_strategy}
                </p>
              </div>
            </div>
          </Section>

          <Section title="MVP Recommendation">
            <div className="space-y-5">
              <MiniTable
                headers={["Priority", "Feature", "Reason"]}
                rows={methodology.mvp_features.map((feature) => [feature.priority, feature.feature, feature.reason])}
              />
              <ListBlock items={methodology.mvp_workflow} />
            </div>
          </Section>

          <Section title="GTM and Validation">
            <div className="space-y-5">
              <p className="text-sm leading-6 text-moss">
                <strong className="text-ink">Initial target:</strong> {methodology.gtm_initial_target}
              </p>
              <MiniTable
                headers={["Channel", "Strategy"]}
                rows={methodology.gtm_channels.map((channel) => [channel.channel, channel.strategy])}
              />
              <MiniTable
                headers={["Method", "Purpose"]}
                rows={methodology.validation_methods.map((method) => [method.method, method.purpose])}
              />
            </div>
          </Section>

          <Section title="Markdown Report">
            <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-md border border-ink/10 bg-ink p-4 text-xs leading-6 text-paper">
              {markdown}
            </pre>
          </Section>
        </div>

        <aside className="space-y-5">
          <Section title="Idea Summary">
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-ink">Market category</dt>
                <dd className="mt-1 text-moss">{report.idea.market_category}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Target users</dt>
                <dd className="mt-1 text-moss">{report.idea.target_users.join(", ")}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Business type</dt>
                <dd className="mt-1 text-moss">{report.idea.business_type}</dd>
              </div>
            </dl>
          </Section>

          <Section title="Search Keywords">
            <ListBlock items={methodology.search_keywords.slice(0, 10)} />
          </Section>

          <Section title="Positioning">
            <ListBlock items={methodology.possible_positioning} />
          </Section>

          <Section title="Content Ideas">
            <ListBlock items={methodology.content_ideas} />
          </Section>

          <Section title="Checklist">
            <div className="space-y-2 text-sm text-moss">
              {methodology.final_checklist.map((item) => (
                <div key={item.step} className="flex items-center justify-between gap-3 rounded-md border border-ink/10 bg-paper px-3 py-2">
                  <span>{item.step}</span>
                  <span className="text-xs font-semibold text-coral">{item.done ? "Done" : "Open"}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Formula">
            <p className="text-sm leading-6 text-moss">{methodology.simple_formula}</p>
          </Section>
        </aside>
      </div>
    </main>
  );
}
