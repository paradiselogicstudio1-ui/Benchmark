export type ReportMode = "benchmark" | "fallback";

export type IdeaInput = {
  title?: string | null;
  description: string;
  targetUsers?: string[] | null;
  domain?: string | null;
  region?: string | null;
  businessType?: string | null;
};

export type ParsedIdea = {
  idea_title: string;
  domain: string;
  target_users: string[];
  problem: string;
  value_proposition: string;
  core_features: string[];
  business_type: string;
  market_category: string;
  keywords_for_competitor_search: string[];
};

export type SearchCandidate = {
  name: string;
  website?: string;
  description: string;
  source?: string;
  raw?: unknown;
};

export type SimilarityBreakdown = {
  domain_similarity_score: number;
  user_similarity_score: number;
  problem_similarity_score: number;
  feature_similarity_score: number;
  final_similarity_score: number;
};

export type CompetitorAnalysis = SimilarityBreakdown & {
  competitor_name: string;
  website?: string;
  competitor_type?: string;
  competitor_domain: string;
  competitor_target_users: string[];
  description: string;
  core_features: string[];
  business_model: string;
  pricing_strategy: string;
  pricing_model?: string;
  free_plan?: string;
  paid_plan?: string;
  main_promise?: string;
  positioning: string;
  positioning_message?: string;
  emotional_promise?: string;
  trust_signals?: string[];
  integrations?: string[];
  customer_feedback?: CustomerFeedback[];
  strengths: string[];
  weaknesses: string[];
  lessons_for_our_app: string;
  reason_for_score: string;
  raw?: unknown;
};

export type BusinessStrategy = {
  strategy_name: string;
  explanation: string;
  why_it_fits: string;
  market_example: string;
  pros: string[];
  cons: string[];
  priority: "High" | "Medium" | "Low" | string;
};

export type GtmStrategy = {
  strategy_name: string;
  channel: string;
  target_segment: string;
  core_message: string;
  campaign_idea: string;
  execution_steps: string[];
  kpi: string;
  estimated_difficulty: "Low" | "Medium" | "High" | string;
};

export type FallbackStrategy = {
  recommended_business_model: string;
  pricing_strategy: string;
  mvp_scope: string;
  first_customer_segment: string;
  validation_experiment: string;
  gtm_channels: string[];
  positioning_statement: string;
  risks: string[];
  next_steps: string[];
  market_education_strategy: string;
};

export type UserPersona = {
  persona_name: string;
  role: string;
  main_problem: string;
  current_solution: string;
  pain_points: string[];
  willingness_to_pay: string;
  decision_factor: string;
};

export type CompetitorCategory = {
  type: string;
  meaning: string;
  examples: string[];
};

export type SearchSource = {
  source: string;
  what_to_search: string;
};

export type CompetitorListItem = {
  competitor: string;
  website?: string;
  type: string;
  target_users: string;
  main_promise: string;
};

export type BenchmarkCriterion = {
  category: string;
  what_to_evaluate: string;
};

export type MatrixRow = {
  label: string;
  your_idea: string;
  competitors: Record<string, string>;
};

export type PricingRow = {
  competitor: string;
  free_plan: string;
  paid_plan: string;
  pricing_model: string;
  target_customer: string;
};

export type PricingModelRecommendation = {
  plan: string;
  price: string;
  target: string;
};

export type PositioningRow = {
  competitor: string;
  main_message: string;
  emotional_promise: string;
  weakness: string;
};

export type CustomerFeedback = {
  feedback_type: string;
  example: string;
  opportunity_for_your_idea?: string;
};

export type PainPoint = {
  pain_point: string;
  evidence: string;
  opportunity_for_your_idea: string;
};

export type SwotRow = {
  competitor: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
};

export type IdeaSwot = {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
};

export type ScorecardCriterion = {
  criteria: string;
  weight: number;
  competitor_scores: Record<string, number>;
  your_idea_score: number;
};

export type ProductScore = {
  product: string;
  final_score: number;
};

export type MarketGap = {
  gap: string;
  why_it_matters: string;
  product_opportunity: string;
};

export type MvpFeature = {
  priority: string;
  feature: string;
  reason: string;
};

export type ValidationMethod = {
  method: string;
  purpose: string;
};

export type GtmChannel = {
  channel: string;
  strategy: string;
};

export type ChecklistItem = {
  step: string;
  done: boolean;
};

export type BenchmarkMethodology = {
  idea_sentence: string;
  benchmark_goal: string;
  personas: UserPersona[];
  competitor_categories: CompetitorCategory[];
  search_sources: SearchSource[];
  search_keywords: string[];
  competitor_list: CompetitorListItem[];
  benchmark_criteria: BenchmarkCriterion[];
  feature_matrix: MatrixRow[];
  pricing_table: PricingRow[];
  common_pricing_models: BenchmarkCriterion[];
  recommended_pricing: PricingModelRecommendation[];
  positioning_table: PositioningRow[];
  possible_positioning: string[];
  customer_feedback: CustomerFeedback[];
  customer_pain_points: PainPoint[];
  competitor_swot: SwotRow[];
  idea_swot: IdeaSwot;
  scorecard: ScorecardCriterion[];
  final_scores: ProductScore[];
  market_gaps: MarketGap[];
  unique_value_proposition: string;
  differentiation_strategy: string;
  differentiation_options: BenchmarkCriterion[];
  mvp_features: MvpFeature[];
  mvp_workflow: string[];
  validation_methods: ValidationMethod[];
  validation_questions: string[];
  gtm_initial_target: string;
  gtm_channels: GtmChannel[];
  content_ideas: string[];
  executive_summary: string;
  market_context: string;
  final_checklist: ChecklistItem[];
  simple_formula: string;
};

export type ReportJson = {
  title: string;
  mode: ReportMode;
  generated_at: string;
  idea: ParsedIdea;
  methodology: BenchmarkMethodology;
  similar_apps: CompetitorAnalysis[];
  business_strategies: BusinessStrategy[];
  gtm_strategies: GtmStrategy[];
  recommended_business_strategy: string;
  recommended_gtm_strategy: string;
  mvp_recommendation: string;
  validation_plan: string;
  positioning_statement: string;
  risks_and_opportunities: string[];
  final_recommendation: string;
  fallback_strategy?: FallbackStrategy;
};

export type BenchmarkWorkflowResponse = {
  idea_id: string;
  mode: ReportMode;
  similar_apps_found: number;
  report_id: string;
};
