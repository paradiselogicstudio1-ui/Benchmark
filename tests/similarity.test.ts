import { describe, expect, it } from "vitest";
import {
  calculateWeightedSimilarity,
  isSimilar,
  selectBenchmarkMode,
  topQualifiedCompetitors
} from "@/lib/similarity";
import type { CompetitorAnalysis } from "@/lib/types";

function competitor(name: string, score: number): CompetitorAnalysis {
  return {
    competitor_name: name,
    competitor_domain: "AI productivity",
    competitor_target_users: ["founders"],
    description: "Test competitor",
    core_features: ["analysis"],
    business_model: "SaaS",
    pricing_strategy: "Subscription",
    positioning: "Test positioning",
    strengths: [],
    weaknesses: [],
    lessons_for_our_app: "Move fast",
    reason_for_score: "Test",
    domain_similarity_score: score,
    user_similarity_score: score,
    problem_similarity_score: score,
    feature_similarity_score: score,
    final_similarity_score: score
  };
}

describe("similarity", () => {
  it("applies the product spec weighted formula", () => {
    expect(
      calculateWeightedSimilarity({
        domain_similarity_score: 80,
        user_similarity_score: 70,
        problem_similarity_score: 60,
        feature_similarity_score: 50
      })
    ).toBe(71);
  });

  it("uses 60 as the minimum similarity threshold", () => {
    expect(isSimilar(59)).toBe(false);
    expect(isSimilar(60)).toBe(true);
  });

  it("selects fallback mode with fewer than three qualified competitors", () => {
    expect(selectBenchmarkMode([competitor("A", 80), competitor("B", 70)])).toBe("fallback");
  });

  it("selects benchmark mode with at least three qualified competitors", () => {
    expect(selectBenchmarkMode([competitor("A", 80), competitor("B", 70), competitor("C", 61)])).toBe("benchmark");
  });

  it("returns only qualified competitors, sorted by score", () => {
    const result = topQualifiedCompetitors([competitor("Low", 40), competitor("Best", 91), competitor("Good", 70)]);

    expect(result.map((item) => item.competitor_name)).toEqual(["Best", "Good"]);
  });
});
