import { getDemoCandidates } from "@/lib/demo";
import { shouldUseDemoMode } from "@/lib/env";
import type { ParsedIdea, SearchCandidate } from "@/lib/types";

type TavilyResult = {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
};

type TavilyResponse = {
  results?: TavilyResult[];
};

export function generateSearchQueries(idea: ParsedIdea) {
  const users = idea.target_users.slice(0, 2).join(" ");
  const keywords = idea.keywords_for_competitor_search.slice(0, 3);

  return [
    `${idea.market_category} tools for ${users}`,
    `${idea.domain} software competitors`,
    ...keywords.map((keyword) => `${keyword} alternatives`)
  ].slice(0, 5);
}

function normalizeCandidateName(title?: string, url?: string) {
  const fromTitle = title?.split(/[|-]/)[0]?.trim();
  if (fromTitle && fromTitle.length <= 60) {
    return fromTitle;
  }

  if (!url) {
    return "Unknown competitor";
  }

  try {
    return new URL(url).hostname.replace(/^www\./, "").split(".")[0] || "Unknown competitor";
  } catch {
    return "Unknown competitor";
  }
}

function dedupeCandidates(candidates: SearchCandidate[]) {
  const seen = new Set<string>();

  return candidates.filter((candidate) => {
    const key = (candidate.website || candidate.name).toLowerCase();
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

async function tavilySearch(query: string): Promise<SearchCandidate[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error("TAVILY_API_KEY is not configured.");
  }

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "basic",
      include_answer: false,
      include_raw_content: false,
      max_results: 5
    })
  });

  if (!response.ok) {
    throw new Error(`Tavily search failed with ${response.status}.`);
  }

  const data = (await response.json()) as TavilyResponse;

  return (data.results ?? []).map((result) => ({
    name: normalizeCandidateName(result.title, result.url),
    website: result.url,
    description: result.content || result.title || "No description available.",
    source: "tavily",
    raw: result
  }));
}

export async function discoverCompetitors(idea: ParsedIdea) {
  if (shouldUseDemoMode()) {
    return getDemoCandidates(idea);
  }

  const queries = generateSearchQueries(idea);
  const candidateGroups = await Promise.all(queries.map((query) => tavilySearch(query)));

  return dedupeCandidates(candidateGroups.flat()).slice(0, 10);
}
