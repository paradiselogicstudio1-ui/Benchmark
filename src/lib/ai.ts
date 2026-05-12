import OpenAI from "openai";
import {
  analyzeDemoCompetitor,
  generateDemoBenchmarkMethodology,
  generateDemoBusinessStrategies,
  generateDemoFallbackStrategy,
  generateDemoGtmStrategies,
  parseIdeaDemo
} from "@/lib/demo";
import { getOpenAiModel, shouldUseDemoMode } from "@/lib/env";
import { extractJsonObject } from "@/lib/json";
import { normalizeSimilarityBreakdown } from "@/lib/similarity";
import type {
  BenchmarkMethodology,
  BusinessStrategy,
  CompetitorAnalysis,
  FallbackStrategy,
  GtmStrategy,
  IdeaInput,
  ParsedIdea,
  SearchCandidate
} from "@/lib/types";

type BusinessStrategyBundle = {
  strategies: BusinessStrategy[];
  recommended_business_strategy: string;
  mvp_recommendation: string;
  validation_plan: string;
  positioning_statement: string;
  risks_and_opportunities: string[];
  final_recommendation: string;
};

type GtmStrategyBundle = {
  strategies: GtmStrategy[];
  recommended_gtm_strategy: string;
};

function openAiClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

function toStringArray(value: unknown, fallback: string[] = []) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return value
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return fallback;
}

function toStringValue(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function arrayOr<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

async function createJson<T>(system: string, user: string): Promise<T> {
  const client = openAiClient();
  const completion = await client.chat.completions.create({
    model: getOpenAiModel(),
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ]
  });

  const content = completion.choices[0]?.message.content;
  if (!content) {
    throw new Error("OpenAI returned an empty response.");
  }

  return JSON.parse(extractJsonObject(content)) as T;
}

export async function generateBenchmarkMethodology(
  idea: ParsedIdea,
  competitors: CompetitorAnalysis[],
  fallback?: FallbackStrategy
): Promise<BenchmarkMethodology> {
  const demo = generateDemoBenchmarkMethodology(idea, competitors, fallback);

  if (shouldUseDemoMode()) {
    return demo;
  }

  const generated = await createJson<Partial<BenchmarkMethodology>>(
    "You are a rigorous product strategy and benchmarking analyst. Return only valid JSON.",
    `Create a complete benchmark methodology report for this product idea using the user's requested benchmark framework.

User idea:
${JSON.stringify(idea, null, 2)}

Qualified competitors and alternatives:
${JSON.stringify(competitors, null, 2)}

If there are not enough strong competitors, still complete the framework using indirect competitors, manual alternatives, service alternatives, future competitors, and first-principles reasoning.

Return JSON with exactly these fields:
- idea_sentence
- benchmark_goal
- personas: 2-3 personas with persona_name, role, main_problem, current_solution, pain_points, willingness_to_pay, decision_factor
- competitor_categories: direct, indirect, manual alternatives, service alternatives, future competitors
- search_sources
- search_keywords
- competitor_list: 10-20 competitors or alternatives when possible, each with competitor, website, type, target_users, main_promise
- benchmark_criteria
- feature_matrix: rows with label, your_idea, competitors object
- pricing_table
- common_pricing_models
- recommended_pricing
- positioning_table
- possible_positioning
- customer_feedback
- customer_pain_points
- competitor_swot
- idea_swot
- scorecard: criteria, weight, competitor_scores, your_idea_score
- final_scores
- market_gaps
- unique_value_proposition
- differentiation_strategy
- differentiation_options
- mvp_features
- mvp_workflow
- validation_methods
- validation_questions
- gtm_initial_target
- gtm_channels
- content_ideas
- executive_summary
- market_context
- final_checklist
- simple_formula`
  );

  return {
    ...demo,
    ...generated,
    idea_sentence: toStringValue(generated.idea_sentence, demo.idea_sentence),
    benchmark_goal: toStringValue(generated.benchmark_goal, demo.benchmark_goal),
    personas: arrayOr(generated.personas, demo.personas),
    competitor_categories: arrayOr(generated.competitor_categories, demo.competitor_categories),
    search_sources: arrayOr(generated.search_sources, demo.search_sources),
    search_keywords: toStringArray(generated.search_keywords, demo.search_keywords),
    competitor_list: arrayOr(generated.competitor_list, demo.competitor_list),
    benchmark_criteria: arrayOr(generated.benchmark_criteria, demo.benchmark_criteria),
    feature_matrix: arrayOr(generated.feature_matrix, demo.feature_matrix),
    pricing_table: arrayOr(generated.pricing_table, demo.pricing_table),
    common_pricing_models: arrayOr(generated.common_pricing_models, demo.common_pricing_models),
    recommended_pricing: arrayOr(generated.recommended_pricing, demo.recommended_pricing),
    positioning_table: arrayOr(generated.positioning_table, demo.positioning_table),
    possible_positioning: toStringArray(generated.possible_positioning, demo.possible_positioning),
    customer_feedback: arrayOr(generated.customer_feedback, demo.customer_feedback),
    customer_pain_points: arrayOr(generated.customer_pain_points, demo.customer_pain_points),
    competitor_swot: arrayOr(generated.competitor_swot, demo.competitor_swot),
    idea_swot: generated.idea_swot || demo.idea_swot,
    scorecard: arrayOr(generated.scorecard, demo.scorecard),
    final_scores: arrayOr(generated.final_scores, demo.final_scores),
    market_gaps: arrayOr(generated.market_gaps, demo.market_gaps),
    unique_value_proposition: toStringValue(generated.unique_value_proposition, demo.unique_value_proposition),
    differentiation_strategy: toStringValue(generated.differentiation_strategy, demo.differentiation_strategy),
    differentiation_options: arrayOr(generated.differentiation_options, demo.differentiation_options),
    mvp_features: arrayOr(generated.mvp_features, demo.mvp_features),
    mvp_workflow: toStringArray(generated.mvp_workflow, demo.mvp_workflow),
    validation_methods: arrayOr(generated.validation_methods, demo.validation_methods),
    validation_questions: toStringArray(generated.validation_questions, demo.validation_questions),
    gtm_initial_target: toStringValue(generated.gtm_initial_target, demo.gtm_initial_target),
    gtm_channels: arrayOr(generated.gtm_channels, demo.gtm_channels),
    content_ideas: toStringArray(generated.content_ideas, demo.content_ideas),
    executive_summary: toStringValue(generated.executive_summary, demo.executive_summary),
    market_context: toStringValue(generated.market_context, demo.market_context),
    final_checklist: arrayOr(generated.final_checklist, demo.final_checklist),
    simple_formula: toStringValue(generated.simple_formula, demo.simple_formula)
  };
}

export async function parseIdea(input: IdeaInput): Promise<ParsedIdea> {
  if (shouldUseDemoMode()) {
    return parseIdeaDemo(input);
  }

  const parsed = await createJson<Record<string, unknown>>(
    "You are an expert startup analyst. Return only valid JSON.",
    `Analyze the following app idea and extract structured information.

Idea title: ${input.title || ""}
Idea description: ${input.description}
Target users: ${(input.targetUsers || []).join(", ")}
Domain: ${input.domain || ""}
Region: ${input.region || ""}
Business type: ${input.businessType || ""}

Return JSON with:
- idea_title
- domain
- target_users
- problem
- value_proposition
- core_features
- business_type
- market_category
- keywords_for_competitor_search`
  );

  const demoFallback = parseIdeaDemo(input);

  return {
    idea_title: toStringValue(parsed.idea_title, demoFallback.idea_title),
    domain: toStringValue(parsed.domain, demoFallback.domain),
    target_users: toStringArray(parsed.target_users, demoFallback.target_users),
    problem: toStringValue(parsed.problem, demoFallback.problem),
    value_proposition: toStringValue(parsed.value_proposition, demoFallback.value_proposition),
    core_features: toStringArray(parsed.core_features, demoFallback.core_features),
    business_type: toStringValue(parsed.business_type, demoFallback.business_type),
    market_category: toStringValue(parsed.market_category, demoFallback.market_category),
    keywords_for_competitor_search: toStringArray(
      parsed.keywords_for_competitor_search,
      demoFallback.keywords_for_competitor_search
    )
  };
}

export async function analyzeCompetitor(idea: ParsedIdea, candidate: SearchCandidate): Promise<CompetitorAnalysis> {
  if (shouldUseDemoMode()) {
    return analyzeDemoCompetitor(idea, candidate);
  }

  const analysis = await createJson<Record<string, unknown>>(
    "You are a market research analyst. Return only valid JSON.",
    `Analyze this competitor and compare it with the user's app idea.

User idea JSON:
${JSON.stringify(idea, null, 2)}

Competitor:
${JSON.stringify(candidate, null, 2)}

Return JSON with:
- competitor_name
- competitor_domain
- competitor_target_users
- description
- core_features
- business_model
- pricing_strategy
- positioning
- strengths
- weaknesses
- lessons_for_our_app
- domain_similarity_score
- user_similarity_score
- problem_similarity_score
- feature_similarity_score
- reason_for_score`
  );

  const breakdown = normalizeSimilarityBreakdown({
    domain_similarity_score: Number(analysis.domain_similarity_score),
    user_similarity_score: Number(analysis.user_similarity_score),
    problem_similarity_score: Number(analysis.problem_similarity_score),
    feature_similarity_score: Number(analysis.feature_similarity_score)
  });

  return {
    competitor_name: toStringValue(analysis.competitor_name, candidate.name),
    website: candidate.website,
    competitor_domain: toStringValue(analysis.competitor_domain, "Unknown"),
    competitor_target_users: toStringArray(analysis.competitor_target_users, []),
    description: toStringValue(analysis.description, candidate.description),
    core_features: toStringArray(analysis.core_features, []),
    business_model: toStringValue(analysis.business_model, "Unknown"),
    pricing_strategy: toStringValue(analysis.pricing_strategy, "Unknown"),
    positioning: toStringValue(analysis.positioning, ""),
    strengths: toStringArray(analysis.strengths, []),
    weaknesses: toStringArray(analysis.weaknesses, []),
    lessons_for_our_app: toStringValue(analysis.lessons_for_our_app, ""),
    reason_for_score: toStringValue(analysis.reason_for_score, ""),
    raw: candidate.raw,
    ...breakdown
  };
}

export async function generateBusinessStrategyBundle(
  idea: ParsedIdea,
  competitors: CompetitorAnalysis[]
): Promise<BusinessStrategyBundle> {
  if (shouldUseDemoMode()) {
    const strategies = generateDemoBusinessStrategies(idea, competitors);
    return {
      strategies,
      recommended_business_strategy: strategies[0]?.strategy_name || "Freemium Insight Report",
      mvp_recommendation:
        "Ship a focused report generator with idea parsing, competitor table, strategy sections, report history, and Markdown export.",
      validation_plan:
        "Run 10 founder interviews, generate reports for their real ideas, and measure whether the report changes their next decision.",
      positioning_statement: `${idea.idea_title} helps ${idea.target_users[0]} validate market strategy before building.`,
      risks_and_opportunities: [
        "Risk: competitor data quality depends on available public sources.",
        "Risk: users may expect deep consulting-level nuance.",
        "Opportunity: Markdown reports can become a shareable workflow artifact."
      ],
      final_recommendation:
        "Based on the benchmark, focus on a specific and painful workflow, avoid competing only as a general writing tool, and ship the differentiated MVP before expanding."
    };
  }

  const bundle = await createJson<Record<string, unknown>>(
    "You are a senior startup strategist. Return only valid JSON.",
    `Based on this user idea and similar apps, generate five business strategies.

User idea:
${JSON.stringify(idea, null, 2)}

Similar apps:
${JSON.stringify(competitors, null, 2)}

Return JSON with:
- strategies: array of five objects with strategy_name, explanation, why_it_fits, market_example, pros, cons, priority
- recommended_business_strategy
- mvp_recommendation
- validation_plan
- positioning_statement
- risks_and_opportunities
- final_recommendation`
  );

  const fallback = generateDemoBusinessStrategies(idea, competitors);

  return {
    strategies: Array.isArray(bundle.strategies) ? (bundle.strategies as BusinessStrategy[]) : fallback,
    recommended_business_strategy: toStringValue(bundle.recommended_business_strategy, fallback[0].strategy_name),
    mvp_recommendation: toStringValue(bundle.mvp_recommendation, "Build the smallest self-serve report generator first."),
    validation_plan: toStringValue(bundle.validation_plan, "Validate with target users and measure repeat report usage."),
    positioning_statement: toStringValue(
      bundle.positioning_statement,
      `${idea.idea_title} helps ${idea.target_users[0]} benchmark and validate faster.`
    ),
    risks_and_opportunities: toStringArray(bundle.risks_and_opportunities, []),
    final_recommendation: toStringValue(
      bundle.final_recommendation,
      "Focus on a specific painful workflow, benchmark the market deeply, ship the differentiated MVP, and validate willingness to pay before expanding."
    )
  };
}

export async function generateGtmStrategyBundle(
  idea: ParsedIdea,
  competitors: CompetitorAnalysis[]
): Promise<GtmStrategyBundle> {
  if (shouldUseDemoMode()) {
    const strategies = generateDemoGtmStrategies(idea);
    return {
      strategies,
      recommended_gtm_strategy: strategies[0]?.strategy_name || "Founder Community Launch"
    };
  }

  const bundle = await createJson<Record<string, unknown>>(
    "You are a go-to-market strategist for early-stage SaaS and AI startups. Return only valid JSON.",
    `Based on this user idea and similar apps, generate five GTM strategies.

User idea:
${JSON.stringify(idea, null, 2)}

Similar apps:
${JSON.stringify(competitors, null, 2)}

Return JSON with:
- strategies: array of five objects with strategy_name, channel, target_segment, core_message, campaign_idea, execution_steps, kpi, estimated_difficulty
- recommended_gtm_strategy`
  );

  const fallback = generateDemoGtmStrategies(idea);

  return {
    strategies: Array.isArray(bundle.strategies) ? (bundle.strategies as GtmStrategy[]) : fallback,
    recommended_gtm_strategy: toStringValue(bundle.recommended_gtm_strategy, fallback[0].strategy_name)
  };
}

export async function generateFallbackStrategy(idea: ParsedIdea): Promise<FallbackStrategy> {
  if (shouldUseDemoMode()) {
    return generateDemoFallbackStrategy(idea);
  }

  const fallback = await createJson<Record<string, unknown>>(
    "You are a startup strategist. Return only valid JSON.",
    `No sufficiently similar apps were found for this idea.

Idea:
${JSON.stringify(idea, null, 2)}

Generate a simple first-principles business and GTM strategy.
Return JSON with:
- recommended_business_model
- pricing_strategy
- mvp_scope
- first_customer_segment
- validation_experiment
- GTM_channels
- positioning_statement
- risks
- next_steps
- market_education_strategy`
  );

  const demoFallback = generateDemoFallbackStrategy(idea);

  return {
    recommended_business_model: toStringValue(fallback.recommended_business_model, demoFallback.recommended_business_model),
    pricing_strategy: toStringValue(fallback.pricing_strategy, demoFallback.pricing_strategy),
    mvp_scope: toStringValue(fallback.mvp_scope, demoFallback.mvp_scope),
    first_customer_segment: toStringValue(fallback.first_customer_segment, demoFallback.first_customer_segment),
    validation_experiment: toStringValue(fallback.validation_experiment, demoFallback.validation_experiment),
    gtm_channels: toStringArray(fallback.GTM_channels ?? fallback.gtm_channels, demoFallback.gtm_channels),
    positioning_statement: toStringValue(fallback.positioning_statement, demoFallback.positioning_statement),
    risks: toStringArray(fallback.risks, demoFallback.risks),
    next_steps: toStringArray(fallback.next_steps, demoFallback.next_steps),
    market_education_strategy: toStringValue(fallback.market_education_strategy, demoFallback.market_education_strategy)
  };
}
