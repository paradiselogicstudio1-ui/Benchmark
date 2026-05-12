import type {
  BenchmarkMethodology,
  BusinessStrategy,
  CompetitorAnalysis,
  FallbackStrategy,
  GtmStrategy,
  ParsedIdea,
  ReportJson,
  ReportMode
} from "@/lib/types";

type BuildReportInput = {
  idea: ParsedIdea;
  methodology: BenchmarkMethodology;
  mode: ReportMode;
  similarApps: CompetitorAnalysis[];
  businessStrategies: BusinessStrategy[];
  gtmStrategies: GtmStrategy[];
  recommendedBusinessStrategy: string;
  recommendedGtmStrategy: string;
  mvpRecommendation: string;
  validationPlan: string;
  positioningStatement: string;
  risksAndOpportunities: string[];
  finalRecommendation: string;
  fallbackStrategy?: FallbackStrategy;
};

function list(items: string[]) {
  return items.length ? items.map((item) => `- ${item}`).join("\n") : "- Not available";
}

function numbered(items: string[]) {
  return items.length ? items.map((item, index) => `${index + 1}. ${item}`).join("\n") : "1. Not available";
}

function tableCell(value: string | number | boolean | undefined) {
  return String(value ?? "Not available").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function table(headers: string[], rows: Array<Array<string | number | boolean | undefined>>) {
  if (!rows.length) {
    return "Not available";
  }

  const head = `| ${headers.map(tableCell).join(" | ")} |`;
  const divider = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map((row) => `| ${row.map(tableCell).join(" | ")} |`).join("\n");

  return `${head}\n${divider}\n${body}`;
}

function featureMatrix(methodology: BenchmarkMethodology) {
  const competitorNames = Array.from(
    new Set(methodology.feature_matrix.flatMap((row) => Object.keys(row.competitors)))
  ).slice(0, 5);

  return table(
    ["Feature", "Your Idea", ...competitorNames],
    methodology.feature_matrix.map((row) => [
      row.label,
      row.your_idea,
      ...competitorNames.map((name) => row.competitors[name] || "Unknown")
    ])
  );
}

function scorecard(methodology: BenchmarkMethodology) {
  const competitorNames = Array.from(
    new Set(methodology.scorecard.flatMap((row) => Object.keys(row.competitor_scores)))
  ).slice(0, 5);

  return table(
    ["Criteria", "Weight", ...competitorNames, "Your Idea"],
    methodology.scorecard.map((row) => [
      row.criteria,
      `${row.weight}%`,
      ...competitorNames.map((name) => row.competitor_scores[name] ?? "N/A"),
      row.your_idea_score
    ])
  );
}

function swotBlock(title: string, values: string[]) {
  return `**${title}**\n${list(values)}`;
}

function ideaSwot(methodology: BenchmarkMethodology) {
  return [
    swotBlock("Strengths", methodology.idea_swot.strengths),
    swotBlock("Weaknesses", methodology.idea_swot.weaknesses),
    swotBlock("Opportunities", methodology.idea_swot.opportunities),
    swotBlock("Threats", methodology.idea_swot.threats)
  ].join("\n\n");
}

export function buildReportJson(input: BuildReportInput): ReportJson {
  return {
    title: `Benchmark Report: ${input.idea.idea_title}`,
    mode: input.mode,
    generated_at: new Date().toISOString(),
    idea: input.idea,
    methodology: input.methodology,
    similar_apps: input.similarApps,
    business_strategies: input.businessStrategies,
    gtm_strategies: input.gtmStrategies,
    recommended_business_strategy: input.recommendedBusinessStrategy,
    recommended_gtm_strategy: input.recommendedGtmStrategy,
    mvp_recommendation: input.mvpRecommendation,
    validation_plan: input.validationPlan,
    positioning_statement: input.positioningStatement,
    risks_and_opportunities: input.risksAndOpportunities,
    final_recommendation: input.finalRecommendation,
    fallback_strategy: input.fallbackStrategy
  };
}

export function buildMarkdownReport(report: ReportJson) {
  const methodology = report.methodology;

  return `# ${report.title}

## 1. Executive Summary

${methodology.executive_summary}

## 2. Product Idea Overview

**Clear idea sentence**

${methodology.idea_sentence}

**Benchmark goal**

${methodology.benchmark_goal}

**Product name:** ${report.idea.idea_title}

**Target users:** ${report.idea.target_users.join(", ")}

**Problem:** ${report.idea.problem}

**Solution:** ${report.idea.value_proposition}

**Core value:** ${report.idea.core_features.join(", ")}

### Target User Personas

${methodology.personas
  .map(
    (persona) => `#### ${persona.persona_name}

- Role: ${persona.role}
- Main problem: ${persona.main_problem}
- Current solution: ${persona.current_solution}
- Pain points: ${persona.pain_points.join(", ")}
- Willingness to pay: ${persona.willingness_to_pay}
- Decision factor: ${persona.decision_factor}`
  )
  .join("\n\n")}

## 3. Market Context

${methodology.market_context}

## 4. Competitor Landscape

### Competitor Categories

${table(
  ["Type", "Meaning", "Examples"],
  methodology.competitor_categories.map((category) => [category.type, category.meaning, category.examples.join(", ")])
)}

### Sources to Search

${table(
  ["Source", "What to search"],
  methodology.search_sources.map((source) => [source.source, source.what_to_search])
)}

### Search Keywords

${list(methodology.search_keywords)}

### Competitor List

${table(
  ["Competitor", "Website", "Type", "Target users", "Main promise"],
  methodology.competitor_list.map((item) => [
    item.competitor,
    item.website || "Not available",
    item.type,
    item.target_users,
    item.main_promise
  ])
)}

### Benchmark Criteria

${table(
  ["Category", "What to evaluate"],
  methodology.benchmark_criteria.map((criterion) => [criterion.category, criterion.what_to_evaluate])
)}

## 5. Feature Comparison

${featureMatrix(methodology)}

## 6. Pricing Comparison

${table(
  ["Competitor", "Free plan", "Paid plan", "Pricing model", "Target customer"],
  methodology.pricing_table.map((item) => [
    item.competitor,
    item.free_plan,
    item.paid_plan,
    item.pricing_model,
    item.target_customer
  ])
)}

### Common Pricing Models

${table(
  ["Model", "Best for"],
  methodology.common_pricing_models.map((model) => [model.category, model.what_to_evaluate])
)}

### Recommended Pricing Logic

${table(
  ["Plan", "Price", "Target"],
  methodology.recommended_pricing.map((plan) => [plan.plan, plan.price, plan.target])
)}

## 7. Customer Pain Points

### Feedback to Extract

${table(
  ["Feedback type", "Example", "Opportunity"],
  methodology.customer_feedback.map((feedback) => [
    feedback.feedback_type,
    feedback.example,
    feedback.opportunity_for_your_idea || "Not available"
  ])
)}

### Pain Point Table

${table(
  ["Pain point", "Evidence", "Opportunity for your idea"],
  methodology.customer_pain_points.map((pain) => [pain.pain_point, pain.evidence, pain.opportunity_for_your_idea])
)}

## 8. SWOT Analysis

### Competitor SWOT

${table(
  ["Competitor", "Strengths", "Weaknesses", "Opportunities", "Threats"],
  methodology.competitor_swot.map((swot) => [
    swot.competitor,
    swot.strengths.join(", "),
    swot.weaknesses.join(", "),
    swot.opportunities.join(", "),
    swot.threats.join(", ")
  ])
)}

### Your Idea SWOT

${ideaSwot(methodology)}

## 9. Benchmark Scorecard

${scorecard(methodology)}

### Weighted Scores

${table(
  ["Product", "Final score"],
  methodology.final_scores.map((score) => [score.product, score.final_score])
)}

## 10. Market Gaps

${table(
  ["Gap", "Why it matters", "Product opportunity"],
  methodology.market_gaps.map((gap) => [gap.gap, gap.why_it_matters, gap.product_opportunity])
)}

## 11. Differentiation Strategy

### Unique Value Proposition

${methodology.unique_value_proposition}

### Recommended Differentiation

${methodology.differentiation_strategy}

### Differentiation Options

${table(
  ["Strategy", "Meaning"],
  methodology.differentiation_options.map((option) => [option.category, option.what_to_evaluate])
)}

## 12. MVP Recommendation

${table(
  ["Priority", "Feature", "Reason"],
  methodology.mvp_features.map((feature) => [feature.priority, feature.feature, feature.reason])
)}

### MVP Workflow

${numbered(methodology.mvp_workflow)}

## 13. Go-to-Market Recommendation

**Initial target:** ${methodology.gtm_initial_target}

${table(
  ["Channel", "Strategy"],
  methodology.gtm_channels.map((channel) => [channel.channel, channel.strategy])
)}

### Content Ideas

${numbered(methodology.content_ideas)}

### Validation Methods

${table(
  ["Method", "Purpose"],
  methodology.validation_methods.map((method) => [method.method, method.purpose])
)}

### Questions to Ask Users

${numbered(methodology.validation_questions)}

## 14. Final Recommendation

${report.final_recommendation}

### Final Practical Checklist

${table(
  ["Step", "Done"],
  methodology.final_checklist.map((item) => [item.step, item.done ? "Yes" : "No"])
)}

### Simple Benchmark Formula

${methodology.simple_formula}
`;
}
