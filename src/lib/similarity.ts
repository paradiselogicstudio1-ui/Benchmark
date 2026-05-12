import type { CompetitorAnalysis, ReportMode, SimilarityBreakdown } from "@/lib/types";

export const MINIMUM_SIMILARITY_SCORE = 60;
export const MINIMUM_BENCHMARK_COMPETITORS = 3;

export function clampScore(score: number) {
  if (!Number.isFinite(score)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function calculateWeightedSimilarity(input: Omit<SimilarityBreakdown, "final_similarity_score">) {
  const domain = clampScore(input.domain_similarity_score);
  const users = clampScore(input.user_similarity_score);
  const problem = clampScore(input.problem_similarity_score);
  const features = clampScore(input.feature_similarity_score);

  return clampScore(domain * 0.4 + users * 0.35 + problem * 0.15 + features * 0.1);
}

export function normalizeSimilarityBreakdown(
  input: Omit<SimilarityBreakdown, "final_similarity_score"> & Partial<Pick<SimilarityBreakdown, "final_similarity_score">>
): SimilarityBreakdown {
  const normalized = {
    domain_similarity_score: clampScore(input.domain_similarity_score),
    user_similarity_score: clampScore(input.user_similarity_score),
    problem_similarity_score: clampScore(input.problem_similarity_score),
    feature_similarity_score: clampScore(input.feature_similarity_score)
  };

  return {
    ...normalized,
    final_similarity_score: calculateWeightedSimilarity(normalized)
  };
}

export function isSimilar(score: number) {
  return clampScore(score) >= MINIMUM_SIMILARITY_SCORE;
}

export function topQualifiedCompetitors(competitors: CompetitorAnalysis[], limit = 5) {
  return competitors
    .filter((competitor) => isSimilar(competitor.final_similarity_score))
    .sort((a, b) => b.final_similarity_score - a.final_similarity_score)
    .slice(0, limit);
}

export function selectBenchmarkMode(qualifiedCompetitors: CompetitorAnalysis[]): ReportMode {
  return qualifiedCompetitors.length >= MINIMUM_BENCHMARK_COMPETITORS ? "benchmark" : "fallback";
}
