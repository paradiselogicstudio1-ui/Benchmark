import { calculateWeightedSimilarity } from "@/lib/similarity";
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

function cleanList(values: Array<string | null | undefined>) {
  return values.map((value) => value?.trim()).filter((value): value is string => Boolean(value));
}

function titleFromDescription(description: string) {
  const normalized = description.replace(/^i want to build\s+/i, "").replace(/^an?\s+/i, "");
  const words = normalized.split(/\s+/).slice(0, 7).join(" ");
  return words ? words.replace(/[.,;:]$/, "") : "New Startup Idea";
}

function inferTargetUsers(input: IdeaInput) {
  if (input.targetUsers?.length) {
    return input.targetUsers;
  }

  const lower = input.description.toLowerCase();

  if (lower.includes("research") || lower.includes("phd") || lower.includes("journal")) {
    return ["PhD students", "researchers", "professors", "academic authors"];
  }

  if (lower.includes("founder") || lower.includes("startup")) {
    return ["startup founders", "indie hackers", "product builders"];
  }

  if (lower.includes("teacher") || lower.includes("student")) {
    return ["students", "teachers", "education teams"];
  }

  return ["early adopters", "busy professionals", "small teams"];
}

export function parseIdeaDemo(input: IdeaInput): ParsedIdea {
  const lower = input.description.toLowerCase();
  const isAcademic = lower.includes("journal") || lower.includes("research") || lower.includes("phd");
  const targetUsers = inferTargetUsers(input);

  return {
    idea_title: input.title?.trim() || titleFromDescription(input.description),
    domain:
      input.domain?.trim() ||
      (isAcademic ? "Academic publishing / research productivity / AI writing assistance" : "AI productivity / workflow software"),
    target_users: targetUsers,
    problem: isAcademic
      ? "Researchers struggle to prepare manuscripts against journal-specific submission requirements."
      : "The target users need a faster way to turn a recurring workflow into a reliable, repeatable outcome.",
    value_proposition: isAcademic
      ? "Automatically checks journal compliance and gives correction suggestions before submission."
      : "Uses AI to reduce manual research, planning, and execution work for a specific user workflow.",
    core_features: isAcademic
      ? [
          "Guideline analysis",
          "Compliance checking",
          "Formatting review",
          "Submission-readiness score",
          "AI correction suggestions"
        ]
      : ["Guided intake", "AI analysis", "Benchmarking", "Recommendations", "Exportable report"],
    business_type: input.businessType?.trim() || (isAcademic ? "B2C/B2B SaaS" : "SaaS"),
    market_category: isAcademic ? "AI research productivity software" : "AI workflow intelligence software",
    keywords_for_competitor_search: isAcademic
      ? ["academic writing assistant", "journal submission checker", "research writing AI", "manuscript formatting software"]
      : ["AI productivity software", "workflow automation", "strategy generator", "SaaS benchmark tool"]
  };
}

export function getDemoCandidates(parsedIdea: ParsedIdea): SearchCandidate[] {
  const lower = `${parsedIdea.domain} ${parsedIdea.problem} ${parsedIdea.target_users.join(" ")}`.toLowerCase();
  const forceFallback = lower.includes("no competitors") || lower.includes("fallback");

  if (forceFallback) {
    return [
      {
        name: "Airtable",
        website: "https://www.airtable.com",
        description: "A flexible database and workflow platform for teams."
      },
      {
        name: "Canva",
        website: "https://www.canva.com",
        description: "A visual design platform for creators and teams."
      }
    ];
  }

  if (lower.includes("academic") || lower.includes("research") || lower.includes("journal")) {
    return [
      {
        name: "Paperpal",
        website: "https://paperpal.com",
        description: "AI writing assistant for academic authors, language checks, and manuscript improvement."
      },
      {
        name: "Trinka AI",
        website: "https://www.trinka.ai",
        description: "Grammar checker and writing assistant for academic and technical writing."
      },
      {
        name: "Writefull",
        website: "https://www.writefull.com",
        description: "Academic writing feedback and language tools for researchers and institutions."
      },
      {
        name: "SciSpace",
        website: "https://typeset.io",
        description: "Research writing, reading, citation, and paper discovery tools for academics."
      },
      {
        name: "Grammarly",
        website: "https://www.grammarly.com",
        description: "Writing assistant used by broad consumer, business, and education audiences."
      }
    ];
  }

  return [
    {
      name: "Notion AI",
      website: "https://www.notion.so/product/ai",
      description: "AI-assisted workspace for notes, documents, project context, and team knowledge."
    },
    {
      name: "Airtable AI",
      website: "https://www.airtable.com/platform/ai",
      description: "AI features embedded into structured workflows and operational databases."
    },
    {
      name: "Zapier",
      website: "https://zapier.com",
      description: "Automation platform for connecting apps and reducing repetitive operational work."
    },
    {
      name: "Jasper",
      website: "https://www.jasper.ai",
      description: "AI content and campaign platform for marketing teams."
    },
    {
      name: "Glean",
      website: "https://www.glean.com",
      description: "Enterprise AI search and assistant for internal company knowledge."
    }
  ];
}

export function analyzeDemoCompetitor(parsedIdea: ParsedIdea, candidate: SearchCandidate): CompetitorAnalysis {
  const academicScores: Record<string, [number, number, number, number]> = {
    Paperpal: [88, 90, 82, 80],
    "Trinka AI": [84, 86, 78, 74],
    Writefull: [78, 82, 72, 70],
    SciSpace: [74, 78, 68, 64],
    Grammarly: [58, 62, 54, 52]
  };

  const genericScores: Record<string, [number, number, number, number]> = {
    "Notion AI": [68, 62, 64, 58],
    "Airtable AI": [66, 60, 63, 60],
    Zapier: [64, 58, 68, 62],
    Jasper: [55, 52, 49, 45],
    Glean: [58, 56, 54, 50],
    Airtable: [32, 28, 24, 22],
    Canva: [20, 18, 14, 12]
  };

  const scoreTuple = academicScores[candidate.name] ?? genericScores[candidate.name] ?? [62, 58, 55, 52];
  const breakdown = {
    domain_similarity_score: scoreTuple[0],
    user_similarity_score: scoreTuple[1],
    problem_similarity_score: scoreTuple[2],
    feature_similarity_score: scoreTuple[3]
  };

  const targetUsers =
    candidate.name === "Grammarly"
      ? ["general writers", "students", "business users", "researchers"]
      : parsedIdea.target_users;

  return {
    competitor_name: candidate.name,
    website: candidate.website,
    competitor_type:
      candidate.name === "Grammarly"
        ? "Indirect competitor"
        : candidate.name === "Paperpal" || candidate.name === "Trinka AI" || candidate.name === "Writefull"
          ? "Indirect competitor"
          : "Future competitor",
    competitor_domain: candidate.name === "Grammarly" ? "General writing assistance" : parsedIdea.market_category,
    competitor_target_users: targetUsers,
    description: candidate.description,
    core_features: cleanList([
      "AI-assisted analysis",
      "Workflow guidance",
      candidate.name.includes("AI") ? "AI recommendations" : "Productivity tooling"
    ]),
    business_model: candidate.name === "Grammarly" ? "Freemium subscription" : "Freemium / subscription SaaS",
    pricing_strategy: "Free entry tier with paid plans for deeper usage, exports, team access, or premium guidance.",
    pricing_model: candidate.name === "Grammarly" ? "Freemium" : "Subscription / freemium",
    free_plan: candidate.name === "SciSpace" ? "Yes" : "Yes, limited",
    paid_plan: candidate.name === "Grammarly" ? "Premium subscription" : "Paid individual and team plans",
    main_promise:
      candidate.name === "Grammarly"
        ? "Improve writing quality across many contexts"
        : "Improve academic writing quality and confidence",
    positioning: `${candidate.name} positions around faster, higher-confidence work for ${targetUsers[0]}.`,
    positioning_message:
      candidate.name === "Grammarly"
        ? "Write clearly and confidently everywhere"
        : "Improve academic writing and research workflows",
    emotional_promise: candidate.name === "Grammarly" ? "Confidence" : "Submission confidence",
    trust_signals: ["Known product category", "Public website", "Established user base"],
    integrations: candidate.name === "Grammarly" ? ["Browser", "Desktop", "Docs"] : ["Web app", "Document workflow"],
    customer_feedback: [
      {
        feedback_type: "Positive feedback",
        example: "Users value quick suggestions and simple onboarding.",
        opportunity_for_your_idea: "Make the first manuscript check fast and understandable."
      },
      {
        feedback_type: "Missing feature",
        example: "General writing tools rarely handle publisher-specific submission rules.",
        opportunity_for_your_idea: "Build journal-specific compliance intelligence."
      }
    ],
    strengths: ["Clear user pain", "Low-friction onboarding", "Useful before a user commits to a paid plan"],
    weaknesses: ["May require trust-building", "Quality depends on source material", "Advanced users may need deeper controls"],
    lessons_for_our_app: "Lead with a fast first result, then make the paid path feel like a natural upgrade.",
    reason_for_score: "Demo scoring uses the spec's weighted formula against domain, users, problem, and feature overlap.",
    raw: candidate.raw,
    ...breakdown,
    final_similarity_score: calculateWeightedSimilarity(breakdown)
  };
}

function competitorName(competitors: CompetitorAnalysis[], index: number, fallback: string) {
  return competitors[index]?.competitor_name || fallback;
}

function competitorColumns(competitors: CompetitorAnalysis[], values: string[]) {
  return competitors.slice(0, 4).reduce<Record<string, string>>((acc, competitor, index) => {
    acc[competitor.competitor_name] = values[index] || "Unknown";
    return acc;
  }, {});
}

function scoreFor(competitor: CompetitorAnalysis, criteria: string) {
  const lower = criteria.toLowerCase();
  if (lower.includes("journal")) {
    return competitor.competitor_name === "Paperpal" || competitor.competitor_name === "Trinka AI" ? 2 : 1;
  }

  if (lower.includes("trust")) {
    return competitor.competitor_name === "Grammarly" ? 5 : 4;
  }

  if (lower.includes("pricing")) {
    return competitor.competitor_name === "Grammarly" ? 4 : 3;
  }

  if (lower.includes("ease")) {
    return competitor.competitor_name === "Grammarly" ? 5 : 4;
  }

  return competitor.final_similarity_score >= 80 ? 4 : competitor.final_similarity_score >= 70 ? 3 : 2;
}

export function generateDemoBenchmarkMethodology(
  parsedIdea: ParsedIdea,
  competitors: CompetitorAnalysis[],
  fallback?: FallbackStrategy
): BenchmarkMethodology {
  const topCompetitors = competitors.length ? competitors : [];
  const first = competitorName(topCompetitors, 0, "Paperpal");
  const second = competitorName(topCompetitors, 1, "Trinka AI");

  const scorecard = [
    { criteria: "Feature coverage", weight: 20, your_idea_score: 5 },
    { criteria: "Journal-specific support", weight: 20, your_idea_score: 5 },
    { criteria: "Ease of use", weight: 15, your_idea_score: 4 },
    { criteria: "Pricing attractiveness", weight: 15, your_idea_score: 4 },
    { criteria: "AI capability", weight: 15, your_idea_score: 5 },
    { criteria: "Trust and credibility", weight: 15, your_idea_score: 2 }
  ].map((item) => ({
    ...item,
    competitor_scores: topCompetitors.slice(0, 4).reduce<Record<string, number>>((acc, competitor) => {
      acc[competitor.competitor_name] = scoreFor(competitor, item.criteria);
      return acc;
    }, {})
  }));

  const competitorFinalScores = topCompetitors.slice(0, 4).map((competitor) => {
    const final_score =
      scorecard.reduce((total, row) => total + (row.competitor_scores[competitor.competitor_name] || 0) * row.weight, 0) / 100;

    return {
      product: competitor.competitor_name,
      final_score: Number(final_score.toFixed(2))
    };
  });

  const yourIdeaScore = scorecard.reduce((total, row) => total + row.your_idea_score * row.weight, 0) / 100;

  return {
    idea_sentence: `My idea is a ${parsedIdea.business_type} for ${parsedIdea.target_users.join(", ")} that helps them ${parsedIdea.problem.toLowerCase()} by using AI-based document checking and journal-specific recommendations.`,
    benchmark_goal:
      "The goal of this benchmark is to evaluate existing solutions in the market, compare their features, pricing, positioning, customer experience, strengths, weaknesses, and market gaps in order to define a competitive strategy for the new product idea.",
    personas: [
      {
        persona_name: "PhD Researcher",
        role: "Early-stage academic researcher",
        main_problem: "Needs to prepare papers according to journal guidelines",
        current_solution: "Manual checking, supervisor feedback, Grammarly, journal templates",
        pain_points: ["Time-consuming review", "Confusing guidelines", "Risk of rejection"],
        willingness_to_pay: "Medium",
        decision_factor: "Accuracy, trust, ease of use, and journal coverage"
      },
      {
        persona_name: "Professor or Lab Lead",
        role: "Senior researcher supervising papers",
        main_problem: "Needs consistent manuscript quality across students and collaborators",
        current_solution: "Manual review, editing services, internal templates",
        pain_points: ["Review bottlenecks", "Inconsistent formatting", "Limited time"],
        willingness_to_pay: "High",
        decision_factor: "Reliability, team workflow, and exportable evidence"
      },
      {
        persona_name: "University Research Office",
        role: "Academic support or library team",
        main_problem: "Needs scalable support for many researchers preparing submissions",
        current_solution: "Workshops, writing centers, publisher pages, external editors",
        pain_points: ["Hard to support every journal", "Limited staff capacity", "Need institutional trust"],
        willingness_to_pay: "High",
        decision_factor: "Compliance quality, privacy, reporting, and institutional licensing"
      }
    ],
    competitor_categories: [
      { type: "Direct competitors", meaning: "Solve the same problem in the same way", examples: ["Similar AI compliance tools"] },
      { type: "Indirect competitors", meaning: "Solve part of the same problem", examples: [first, second, "Grammarly"] },
      { type: "Manual alternatives", meaning: "Users do it themselves", examples: ["Journal checklists", "Word templates"] },
      { type: "Service alternatives", meaning: "Humans solve it for them", examples: ["Academic editing services"] },
      { type: "Future competitors", meaning: "Companies that could easily enter the market", examples: ["Elsevier", "Springer", "Nature", "AI writing platforms"] }
    ],
    search_sources: [
      { source: "Google", what_to_search: "Product names, category pages, publisher workflow solutions" },
      { source: "Product Hunt", what_to_search: "New AI tools for researchers and writing" },
      { source: "G2 / Capterra", what_to_search: "SaaS reviews and writing assistant complaints" },
      { source: "LinkedIn", what_to_search: "Startup competitors and founder positioning" },
      { source: "Reddit / Quora", what_to_search: "User complaints about journal submission and formatting" },
      { source: "YouTube", what_to_search: "Product demos and manuscript-preparation tutorials" },
      { source: "Academic websites", what_to_search: "Research tools, publisher guidelines, and writing platforms" }
    ],
    search_keywords: parsedIdea.keywords_for_competitor_search.concat([
      "manuscript compliance checker",
      "journal submission assistant",
      "academic paper formatting tool",
      "Elsevier manuscript preparation tool",
      "Springer submission checklist tool",
      "Nature paper formatting assistant"
    ]),
    competitor_list: topCompetitors.map((competitor) => ({
      competitor: competitor.competitor_name,
      website: competitor.website,
      type: competitor.competitor_type || "Indirect competitor",
      target_users: competitor.competitor_target_users.join(", "),
      main_promise: competitor.main_promise || competitor.description
    })),
    benchmark_criteria: [
      { category: "Product features", what_to_evaluate: "What the product can do" },
      { category: "AI capability", what_to_evaluate: "How intelligent or automated it is" },
      { category: "UX/UI", what_to_evaluate: "Ease of use" },
      { category: "Pricing", what_to_evaluate: "Free, subscription, usage-based, or enterprise" },
      { category: "Positioning", what_to_evaluate: "How the product describes itself" },
      { category: "Trust", what_to_evaluate: "Reviews, credibility, institutions, and reliability signals" },
      { category: "Integrations", what_to_evaluate: "Word, Google Docs, Overleaf, Zotero, and APIs" },
      { category: "Weaknesses", what_to_evaluate: "Complaints and missing features" }
    ],
    feature_matrix: [
      { label: "AI document analysis", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["Yes", "Yes", "Yes", "Yes"]) },
      { label: "Journal-specific guideline check", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["No", "Partial", "Partial", "No"]) },
      { label: "Elsevier support", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["Partial", "Partial", "No", "No"]) },
      { label: "Springer support", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["Partial", "Partial", "No", "No"]) },
      { label: "Nature support", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["No", "No", "No", "No"]) },
      { label: "Citation style check", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["Yes", "Partial", "Partial", "Yes"]) },
      { label: "Formatting check", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["Partial", "Partial", "Yes", "Partial"]) },
      { label: "Reviewer-style feedback", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["No", "Partial", "No", "No"]) },
      { label: "Word integration", your_idea: "Planned", competitors: competitorColumns(topCompetitors, ["Yes", "No", "No", "Yes"]) },
      { label: "PDF report export", your_idea: "Yes", competitors: competitorColumns(topCompetitors, ["No", "Yes", "Yes", "No"]) },
      { label: "Collaboration with supervisor", your_idea: "Planned", competitors: competitorColumns(topCompetitors, ["No", "No", "No", "No"]) }
    ],
    pricing_table: topCompetitors.map((competitor) => ({
      competitor: competitor.competitor_name,
      free_plan: competitor.free_plan || "Unknown",
      paid_plan: competitor.paid_plan || competitor.pricing_strategy,
      pricing_model: competitor.pricing_model || "Subscription",
      target_customer: competitor.competitor_target_users[0] || "Researchers"
    })),
    common_pricing_models: [
      { category: "Free trial", what_to_evaluate: "Best for early user acquisition" },
      { category: "Freemium", what_to_evaluate: "Best for a large user base" },
      { category: "Monthly subscription", what_to_evaluate: "Best for SaaS products" },
      { category: "Pay per document", what_to_evaluate: "Best for occasional manuscript checks" },
      { category: "Credit-based", what_to_evaluate: "Best for AI tools with usage costs" },
      { category: "University license", what_to_evaluate: "Best for B2B academic markets" }
    ],
    recommended_pricing: [
      { plan: "Free", price: "0 EUR", target: "Basic checks and limited words" },
      { plan: "Researcher", price: "12-19 EUR/month", target: "PhD students and researchers" },
      { plan: "Pro", price: "29-49 EUR/month", target: "Professors, labs, and heavy users" },
      { plan: "Pay-per-check", price: "5-15 EUR/document", target: "Occasional users" },
      { plan: "University license", price: "Custom", target: "Departments, libraries, and institutions" }
    ],
    positioning_table: topCompetitors.map((competitor) => ({
      competitor: competitor.competitor_name,
      main_message: competitor.positioning_message || competitor.positioning,
      emotional_promise: competitor.emotional_promise || "Confidence",
      weakness: competitor.weaknesses[0] || "Not journal-specific enough"
    })),
    possible_positioning: [
      "The AI compliance assistant that helps researchers prepare journal-ready manuscripts before submission.",
      "Reduce desk rejection risk by checking your manuscript against journal-specific requirements before submission."
    ],
    customer_feedback: [
      { feedback_type: "Positive feedback", example: "Easy to use", opportunity_for_your_idea: "Keep upload-to-report workflow simple" },
      { feedback_type: "Negative feedback", example: "Too expensive", opportunity_for_your_idea: "Offer affordable student pricing" },
      {
        feedback_type: "Missing feature",
        example: "Does not support journal-specific formatting",
        opportunity_for_your_idea: "Make journal-specific checking the core promise"
      },
      {
        feedback_type: "Trust issue",
        example: "AI suggestions are not always accurate",
        opportunity_for_your_idea: "Show guideline citations and transparent explanations"
      }
    ],
    customer_pain_points: [
      {
        pain_point: "Manual journal formatting is slow",
        evidence: "Researchers repeatedly rely on long publisher guidelines and templates.",
        opportunity_for_your_idea: "Automate guideline checking."
      },
      {
        pain_point: "Existing tools are too general",
        evidence: "Many tools focus on grammar or style rather than journal readiness.",
        opportunity_for_your_idea: "Build journal-specific intelligence."
      },
      {
        pain_point: "Researchers fear rejection",
        evidence: "Submission mistakes can delay review or trigger desk rejection.",
        opportunity_for_your_idea: "Provide a compliance score and issue report."
      },
      {
        pain_point: "Editing services are expensive",
        evidence: "Human editing can be priced per document and take days.",
        opportunity_for_your_idea: "Offer a faster AI-based alternative."
      }
    ],
    competitor_swot: topCompetitors.slice(0, 4).map((competitor) => ({
      competitor: competitor.competitor_name,
      strengths: competitor.strengths,
      weaknesses: competitor.weaknesses,
      opportunities: ["Add journal-specific compliance tools", "Expand into pre-submission readiness"],
      threats: ["Specialized AI startups", "Publisher-owned workflow tools"]
    })),
    idea_swot: {
      strengths: ["Journal-specific focus", "Clear academic use case", "Strong niche positioning", "Potential B2B university model"],
      weaknesses: ["Needs trusted data", "Requires high accuracy", "Hard to build integrations", "Needs credibility"],
      opportunities: [
        "Growing AI adoption in academia",
        "PhD students need affordable help",
        "Universities may buy licenses",
        "Journal rejection is a real pain point"
      ],
      threats: ["Publishers may build their own tools", "Strong competitors like Grammarly", "AI trust and ethics concerns", "Legal/copyright issues with journal guidelines"]
    },
    scorecard,
    final_scores: competitorFinalScores.concat([{ product: "Your Idea", final_score: Number(yourIdeaScore.toFixed(2)) }]),
    market_gaps: [
      {
        gap: "Tools are too general",
        why_it_matters: "Researchers need journal-specific help.",
        product_opportunity: "Build a journal-specific checker."
      },
      {
        gap: "No clear compliance score",
        why_it_matters: "Users do not know if the paper is ready.",
        product_opportunity: "Add manuscript readiness score."
      },
      {
        gap: "Limited publisher support",
        why_it_matters: "Each journal has different rules.",
        product_opportunity: "Create Elsevier, Springer, and Nature modules."
      },
      {
        gap: "No reviewer-style feedback",
        why_it_matters: "Users need pre-submission advice.",
        product_opportunity: "Add AI reviewer simulation."
      }
    ],
    unique_value_proposition: `For ${parsedIdea.target_users[0]} who struggle with journal-specific submission requirements, ${parsedIdea.idea_title} provides an AI-powered manuscript compliance assistant that checks papers against publisher and journal guidelines before submission. Unlike general writing tools, it focuses on journal readiness, formatting compliance, reviewer-style feedback, and submission risk reduction.`,
    differentiation_strategy: "Journal-specific compliance intelligence, not just grammar correction.",
    differentiation_options: [
      { category: "Niche focus", what_to_evaluate: "Focus only on researchers and journals" },
      { category: "Better workflow", what_to_evaluate: "Upload, check, fix, and export report" },
      { category: "Better data", what_to_evaluate: "Journal-specific guideline database" },
      { category: "Better trust", what_to_evaluate: "Transparent explanations and citations" },
      { category: "Better pricing", what_to_evaluate: "Affordable for PhD students" }
    ],
    mvp_features: [
      { priority: "Must-have", feature: "Upload DOCX/PDF", reason: "Core workflow" },
      { priority: "Must-have", feature: "Journal guideline checker", reason: "Main differentiation" },
      { priority: "Must-have", feature: "Compliance score", reason: "Clear value" },
      { priority: "Must-have", feature: "Formatting checklist", reason: "Reduces rejection risk" },
      { priority: "Must-have", feature: "AI improvement suggestions", reason: "Practical usefulness" },
      { priority: "Should-have", feature: "Citation style check", reason: "Common academic pain" },
      { priority: "Should-have", feature: "PDF report export", reason: "Useful for researchers" },
      { priority: "Later", feature: "Plagiarism checker", reason: "Expensive and complex" },
      { priority: "Later", feature: "Word plugin", reason: "Useful but not MVP" }
    ],
    mvp_workflow: [
      "User uploads manuscript.",
      "User selects publisher or journal.",
      "System analyzes structure, formatting, references, abstract, figures, tables, and word count.",
      "System gives compliance score.",
      "System highlights problems.",
      "User receives improvement suggestions.",
      "User exports a report."
    ],
    validation_methods: [
      { method: "Landing page", purpose: "Test market interest" },
      { method: "Waitlist", purpose: "Measure demand" },
      { method: "LinkedIn posts", purpose: "Collect feedback" },
      { method: "Interviews", purpose: "Deep customer insight" },
      { method: "Prototype demo", purpose: "Test usability" },
      { method: "Manual service", purpose: "Validate before automation" }
    ],
    validation_questions: [
      "How do you currently prepare papers for submission?",
      "What is the most painful part of journal submission?",
      "Have you ever had a paper rejected for formatting or guideline issues?",
      "Would you use an AI tool to check journal compliance?",
      "How much would you pay per manuscript check?",
      "Which publishers or journals are most important for you?",
      "Would you prefer monthly subscription or pay-per-document?",
      "What would make you trust this tool?"
    ],
    gtm_initial_target: fallback?.first_customer_segment || "PhD students, early-career researchers, and university research groups.",
    gtm_channels: [
      { channel: "LinkedIn", strategy: "Educational posts about journal rejection and submission mistakes" },
      { channel: "University groups", strategy: "Contact PhD communities and research offices" },
      { channel: "ResearchGate", strategy: "Share practical use cases" },
      { channel: "SEO", strategy: "Blog articles about journal guidelines" },
      { channel: "YouTube", strategy: "Short tutorials for manuscript preparation" },
      { channel: "Academic newsletters", strategy: "Partner with research communities" }
    ],
    content_ideas: [
      "Top 10 reasons manuscripts get desk rejected",
      "Elsevier manuscript checklist before submission",
      "How to prepare a paper for Springer journals",
      "Nature submission mistakes researchers should avoid",
      "AI tools every PhD student should know"
    ],
    executive_summary:
      "Existing academic writing tools mainly focus on grammar, plagiarism, or general writing support. Few solutions provide journal-specific compliance checking for publishers such as Elsevier, Springer, and Nature, creating an opportunity for an AI-powered pre-submission readiness assistant.",
    market_context:
      "The problem exists because journal guidelines are fragmented, detailed, and time-consuming to apply. AI adoption in academia, pressure to publish, and rising expectations for fast submission workflows make this a timely niche.",
    final_checklist: [
      "Define idea clearly",
      "Define target users",
      "Identify direct competitors",
      "Identify indirect competitors",
      "Analyze features",
      "Analyze pricing",
      "Analyze positioning",
      "Analyze customer reviews",
      "Build feature matrix",
      "Build pricing matrix",
      "Build SWOT analysis",
      "Score competitors",
      "Identify market gaps",
      "Define unique value proposition",
      "Define MVP",
      "Validate with users",
      "Write final benchmark report"
    ].map((step) => ({ step, done: true })),
    simple_formula:
      "Benchmark = Competitors + Features + Pricing + Positioning + User Pain Points + Market Gaps + Differentiation + MVP Decision"
  };
}

export function generateDemoBusinessStrategies(parsedIdea: ParsedIdea, competitors: CompetitorAnalysis[]): BusinessStrategy[] {
  const example = competitors[0]?.competitor_name || "a comparable SaaS product";

  return [
    {
      strategy_name: "Freemium Insight Report",
      explanation: "Offer one useful lightweight benchmark for free, then charge for deeper competitor analysis and exportable reports.",
      why_it_fits: `It lets ${parsedIdea.target_users[0]} experience the value before committing.`,
      market_example: example,
      pros: ["Fast adoption", "Clear upgrade path", "Easy to explain"],
      cons: ["Requires cost controls", "Free users may churn after one report"],
      priority: "High"
    },
    {
      strategy_name: "Paid Expert-Grade Report Packs",
      explanation: "Sell bundles of detailed reports for users validating several ideas or market angles.",
      why_it_fits: "Many early-stage users compare multiple ideas before choosing one.",
      market_example: competitors[1]?.competitor_name || example,
      pros: ["Simple pricing", "Works before subscriptions", "Useful for students and founders"],
      cons: ["Less recurring revenue", "Needs strong perceived quality"],
      priority: "High"
    },
    {
      strategy_name: "Founder Workspace Subscription",
      explanation: "Add saved history, reusable reports, and repeat analysis under a monthly plan.",
      why_it_fits: "Power users will generate reports repeatedly during discovery and positioning work.",
      market_example: competitors[2]?.competitor_name || example,
      pros: ["Recurring revenue", "Natural feature expansion", "Better retention"],
      cons: ["Needs enough repeated usage", "Requires more product depth"],
      priority: "Medium"
    },
    {
      strategy_name: "Institutional Licensing",
      explanation: "Sell access to accelerators, university entrepreneurship offices, and incubators.",
      why_it_fits: "These groups need repeatable startup validation workflows for many teams.",
      market_example: "Institutional SaaS licensing",
      pros: ["Higher contract value", "Strong distribution leverage", "Lower individual payment friction"],
      cons: ["Longer sales cycles", "More admin and reporting needs"],
      priority: "Medium"
    },
    {
      strategy_name: "API for Strategy Workflows",
      explanation: "Expose benchmark generation as an API for studios, consultants, or startup tools.",
      why_it_fits: "The workflow can become infrastructure for other idea-validation products.",
      market_example: "AI workflow APIs",
      pros: ["Scalable channel", "Higher technical moat", "Partner-led distribution"],
      cons: ["Not needed for MVP", "Requires stronger reliability guarantees"],
      priority: "Low"
    }
  ];
}

export function generateDemoGtmStrategies(parsedIdea: ParsedIdea): GtmStrategy[] {
  return [
    {
      strategy_name: "Founder Community Launch",
      channel: "LinkedIn, Indie Hackers, Reddit startup communities",
      target_segment: "Startup founders and indie hackers validating ideas",
      core_message: "Turn a raw idea into a competitor benchmark and GTM plan in minutes.",
      campaign_idea: "From idea to benchmark in 60 seconds",
      execution_steps: ["Publish example reports", "Offer free first reports", "Ask users to share their validation learnings"],
      kpi: "Ideas submitted, report completion rate, export rate",
      estimated_difficulty: "Medium"
    },
    {
      strategy_name: "University Startup Program Pilot",
      channel: "Entrepreneurship centers and accelerator cohorts",
      target_segment: "Business students and early startup teams",
      core_message: "Give every team a structured market benchmark before they build.",
      campaign_idea: "Free benchmark week for one startup cohort",
      execution_steps: ["Contact program managers", "Run a workshop", "Collect report usefulness ratings"],
      kpi: "Pilot signups, reports per cohort, satisfaction score",
      estimated_difficulty: "Medium"
    },
    {
      strategy_name: "SEO Around Competitor Research",
      channel: "Search content and comparison templates",
      target_segment: `${parsedIdea.target_users[0]} searching for validation and competitor analysis`,
      core_message: "Find similar apps, business models, and GTM strategies before building.",
      campaign_idea: "Publish benchmark examples by startup category",
      execution_steps: ["Create category report pages", "Publish templates", "Capture free report signups"],
      kpi: "Organic visits, idea submissions, free-to-repeat usage",
      estimated_difficulty: "High"
    },
    {
      strategy_name: "Product Hunt Launch",
      channel: "Product Hunt and builder newsletters",
      target_segment: "AI builders and SaaS founders",
      core_message: "Benchmark your startup idea before writing code.",
      campaign_idea: "Launch with public sample reports and free credits",
      execution_steps: ["Prepare examples", "Recruit early supporters", "Follow up with users who export reports"],
      kpi: "Launch visitors, completed reports, returning users",
      estimated_difficulty: "Medium"
    },
    {
      strategy_name: "Consultant and Mentor Referrals",
      channel: "Startup mentors, innovation consultants, fractional product leaders",
      target_segment: "Advisors who repeatedly review early ideas",
      core_message: "Standardize the first-pass benchmark report for every idea review.",
      campaign_idea: "Advisor toolkit with branded Markdown exports",
      execution_steps: ["Invite mentors", "Offer shared examples", "Track repeated report creation"],
      kpi: "Referral reports, repeat accounts, advisor conversion",
      estimated_difficulty: "Low"
    }
  ];
}

export function generateDemoFallbackStrategy(parsedIdea: ParsedIdea): FallbackStrategy {
  return {
    recommended_business_model: "Start with a narrow SaaS wedge: one clear user segment, one painful workflow, and paid access after a free validation report.",
    pricing_strategy: "Free first result, then a starter paid plan around 19 EUR/month or a small pack of report credits.",
    mvp_scope: "Build the intake form, AI analysis, a lightweight benchmark, recommended MVP, validation plan, and Markdown export.",
    first_customer_segment: parsedIdea.target_users[0] || "early adopters with urgent workflow pain",
    validation_experiment: "Interview 10 target users, generate reports manually or semi-automatically, and measure whether they would use the report to make a build/no-build decision.",
    gtm_channels: ["Founder communities", "LinkedIn content", "Direct outreach", "University entrepreneurship groups"],
    positioning_statement: `${parsedIdea.idea_title} helps ${parsedIdea.target_users[0]} validate and plan faster before investing in product development.`,
    risks: ["Market education may be required", "Users may distrust generic AI output", "The first use case must feel specific enough to be credible"],
    next_steps: ["Narrow the first segment", "Create three sample outputs", "Run concierge validation", "Ship the self-serve MVP"],
    market_education_strategy: "Use concrete before-and-after examples to show how a raw idea becomes a decision-ready strategy report."
  };
}
