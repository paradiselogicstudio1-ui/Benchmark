import { describe, expect, it } from "vitest";
import { generateDemoBenchmarkMethodology } from "@/lib/demo";
import { buildMarkdownReport, buildReportJson } from "@/lib/report";
import type { BusinessStrategy, CompetitorAnalysis, GtmStrategy, ParsedIdea } from "@/lib/types";

const idea: ParsedIdea = {
  idea_title: "AI Journal Compliance Assistant",
  domain: "Academic publishing",
  target_users: ["PhD students", "researchers"],
  problem: "Manuscripts are hard to check against journal rules.",
  value_proposition: "Checks manuscript compliance before submission.",
  core_features: ["Compliance checking", "Formatting review"],
  business_type: "SaaS",
  market_category: "AI research productivity software",
  keywords_for_competitor_search: ["journal compliance checker"]
};

const competitor: CompetitorAnalysis = {
  competitor_name: "Paperpal",
  website: "https://paperpal.com",
  competitor_domain: "AI research productivity software",
  competitor_target_users: ["researchers"],
  description: "Academic writing assistant.",
  core_features: ["Writing review"],
  business_model: "Freemium SaaS",
  pricing_strategy: "Free tier plus paid subscription",
  positioning: "Writing support for researchers",
  strengths: ["Focused"],
  weaknesses: ["Narrow"],
  lessons_for_our_app: "Lead with fast first value.",
  reason_for_score: "Strong user and domain overlap.",
  domain_similarity_score: 88,
  user_similarity_score: 90,
  problem_similarity_score: 82,
  feature_similarity_score: 80,
  final_similarity_score: 87
};

const businessStrategy: BusinessStrategy = {
  strategy_name: "Freemium Compliance Checker",
  explanation: "Offer a free scan and charge for detailed reports.",
  why_it_fits: "Researchers can test before paying.",
  market_example: "Paperpal",
  pros: ["Low friction"],
  cons: ["Needs cost controls"],
  priority: "High"
};

const gtmStrategy: GtmStrategy = {
  strategy_name: "University Research Community Launch",
  channel: "University groups",
  target_segment: "PhD students",
  core_message: "Submit faster with fewer formatting issues.",
  campaign_idea: "Free compliance checks",
  execution_steps: ["Create landing page", "Contact research offices"],
  kpi: "Reports generated",
  estimated_difficulty: "Medium"
};

describe("report builder", () => {
  it("builds the benchmark markdown structure from report JSON", () => {
    const methodology = generateDemoBenchmarkMethodology(idea, [competitor]);
    const report = buildReportJson({
      idea,
      methodology,
      mode: "benchmark",
      similarApps: [competitor],
      businessStrategies: [businessStrategy],
      gtmStrategies: [gtmStrategy],
      recommendedBusinessStrategy: businessStrategy.strategy_name,
      recommendedGtmStrategy: gtmStrategy.strategy_name,
      mvpRecommendation: "Build the report generator.",
      validationPlan: "Interview users.",
      positioningStatement: "Benchmark before building.",
      risksAndOpportunities: ["Data quality risk"],
      finalRecommendation: "Ship the focused MVP."
    });

    const markdown = buildMarkdownReport(report);

    expect(markdown).toContain("# Benchmark Report: AI Journal Compliance Assistant");
    expect(markdown).toContain("## 5. Feature Comparison");
    expect(markdown).toContain("## 9. Benchmark Scorecard");
    expect(markdown).toContain("## 14. Final Recommendation");
    expect(markdown).toContain("Benchmark = Competitors + Features + Pricing");
  });

  it("builds fallback markdown when benchmark mode is unavailable", () => {
    const fallbackStrategy = {
      recommended_business_model: "Narrow SaaS wedge",
      pricing_strategy: "Free first report, then paid",
      mvp_scope: "Idea intake and report export",
      first_customer_segment: "Founders",
      validation_experiment: "Manual reports for 10 users",
      gtm_channels: ["LinkedIn"],
      positioning_statement: "Validate before building.",
      risks: ["Market education"],
      next_steps: ["Run interviews"],
      market_education_strategy: "Show concrete examples"
    };
    const methodology = generateDemoBenchmarkMethodology(idea, [], fallbackStrategy);
    const report = buildReportJson({
      idea,
      methodology,
      mode: "fallback",
      similarApps: [],
      businessStrategies: [],
      gtmStrategies: [],
      recommendedBusinessStrategy: "Narrow SaaS wedge",
      recommendedGtmStrategy: "Founder outreach",
      mvpRecommendation: "Concierge MVP",
      validationPlan: "Run interviews",
      positioningStatement: "Validate before building.",
      risksAndOpportunities: ["Market education"],
      finalRecommendation: "Start small.",
      fallbackStrategy
    });

    expect(buildMarkdownReport(report)).toContain("# Benchmark Report: AI Journal Compliance Assistant");
  });
});
