import {
  analyzeCompetitor,
  generateBenchmarkMethodology,
  generateBusinessStrategyBundle,
  generateFallbackStrategy,
  generateGtmStrategyBundle,
  parseIdea
} from "@/lib/ai";
import { prisma } from "@/lib/db";
import { stringifyJson } from "@/lib/json";
import { buildMarkdownReport, buildReportJson } from "@/lib/report";
import { discoverCompetitors } from "@/lib/search";
import { selectBenchmarkMode, topQualifiedCompetitors } from "@/lib/similarity";
import type { BenchmarkWorkflowResponse, CompetitorAnalysis, IdeaInput } from "@/lib/types";

function parseStoredTargetUsers(value: string | null) {
  if (!value) {
    return null;
  }

  return value
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toIdeaInput(idea: {
  title: string | null;
  description: string;
  targetUsers: string | null;
  domain: string | null;
  region: string | null;
  businessType: string | null;
}): IdeaInput {
  return {
    title: idea.title,
    description: idea.description,
    targetUsers: parseStoredTargetUsers(idea.targetUsers),
    domain: idea.domain,
    region: idea.region,
    businessType: idea.businessType
  };
}

async function scoreCandidates(ideaInput: Awaited<ReturnType<typeof parseIdea>>, candidates: Awaited<ReturnType<typeof discoverCompetitors>>) {
  const results = await Promise.allSettled(candidates.slice(0, 10).map((candidate) => analyzeCompetitor(ideaInput, candidate)));

  return results
    .filter((result): result is PromiseFulfilledResult<CompetitorAnalysis> => result.status === "fulfilled")
    .map((result) => result.value);
}

async function saveCompetitors(ideaId: string, competitors: CompetitorAnalysis[]) {
  await prisma.competitor.deleteMany({
    where: { ideaId }
  });

  await Promise.all(
    competitors.map((competitor) =>
      prisma.competitor.create({
        data: {
          ideaId,
          name: competitor.competitor_name,
          website: competitor.website,
          domain: competitor.competitor_domain,
          targetUsers: stringifyJson(competitor.competitor_target_users),
          description: competitor.description,
          coreFeatures: stringifyJson(competitor.core_features),
          businessModel: competitor.business_model,
          pricing: competitor.pricing_strategy,
          positioning: competitor.positioning,
          strengths: stringifyJson(competitor.strengths),
          weaknesses: stringifyJson(competitor.weaknesses),
          domainSimilarityScore: competitor.domain_similarity_score,
          userSimilarityScore: competitor.user_similarity_score,
          problemSimilarityScore: competitor.problem_similarity_score,
          featureSimilarityScore: competitor.feature_similarity_score,
          similarityScore: competitor.final_similarity_score,
          reasonForScore: competitor.reason_for_score,
          rawData: stringifyJson(competitor.raw ?? {})
        }
      })
    )
  );
}

export async function runBenchmarkWorkflow(ideaId: string): Promise<BenchmarkWorkflowResponse> {
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId }
  });

  if (!idea) {
    throw new Error("Idea not found.");
  }

  const parsedIdea = await parseIdea(toIdeaInput(idea));
  await prisma.idea.update({
    where: { id: ideaId },
    data: {
      title: idea.title || parsedIdea.idea_title,
      domain: parsedIdea.domain,
      targetUsers: parsedIdea.target_users.join(", "),
      businessType: parsedIdea.business_type,
      extractedData: stringifyJson(parsedIdea)
    }
  });

  const candidates = await discoverCompetitors(parsedIdea);
  const scoredCompetitors = await scoreCandidates(parsedIdea, candidates);
  const qualifiedCompetitors = topQualifiedCompetitors(scoredCompetitors, 5);
  const mode = selectBenchmarkMode(qualifiedCompetitors);

  await saveCompetitors(ideaId, qualifiedCompetitors);

  if (mode === "benchmark") {
    const businessBundle = await generateBusinessStrategyBundle(parsedIdea, qualifiedCompetitors);
    const gtmBundle = await generateGtmStrategyBundle(parsedIdea, qualifiedCompetitors);
    const methodology = await generateBenchmarkMethodology(parsedIdea, qualifiedCompetitors);
    const reportJson = buildReportJson({
      idea: parsedIdea,
      methodology,
      mode,
      similarApps: qualifiedCompetitors,
      businessStrategies: businessBundle.strategies,
      gtmStrategies: gtmBundle.strategies,
      recommendedBusinessStrategy: businessBundle.recommended_business_strategy,
      recommendedGtmStrategy: gtmBundle.recommended_gtm_strategy,
      mvpRecommendation: businessBundle.mvp_recommendation,
      validationPlan: businessBundle.validation_plan,
      positioningStatement: businessBundle.positioning_statement,
      risksAndOpportunities: businessBundle.risks_and_opportunities,
      finalRecommendation: businessBundle.final_recommendation
    });

    const report = await prisma.report.create({
      data: {
        ideaId,
        mode,
        reportJson: stringifyJson(reportJson),
        reportMarkdown: buildMarkdownReport(reportJson)
      }
    });

    return {
      idea_id: ideaId,
      mode,
      similar_apps_found: qualifiedCompetitors.length,
      report_id: report.id
    };
  }

  const fallback = await generateFallbackStrategy(parsedIdea);
  const methodology = await generateBenchmarkMethodology(parsedIdea, qualifiedCompetitors, fallback);
  const reportJson = buildReportJson({
    idea: parsedIdea,
    methodology,
    mode,
    similarApps: qualifiedCompetitors,
    businessStrategies: [],
    gtmStrategies: [],
    recommendedBusinessStrategy: fallback.recommended_business_model,
    recommendedGtmStrategy: fallback.gtm_channels.join(", "),
    mvpRecommendation: fallback.mvp_scope,
    validationPlan: fallback.validation_experiment,
    positioningStatement: fallback.positioning_statement,
    risksAndOpportunities: fallback.risks,
    finalRecommendation: fallback.next_steps.join(" "),
    fallbackStrategy: fallback
  });

  const report = await prisma.report.create({
    data: {
      ideaId,
      mode,
      reportJson: stringifyJson(reportJson),
      reportMarkdown: buildMarkdownReport(reportJson)
    }
  });

  return {
    idea_id: ideaId,
    mode,
    similar_apps_found: qualifiedCompetitors.length,
    report_id: report.id
  };
}
