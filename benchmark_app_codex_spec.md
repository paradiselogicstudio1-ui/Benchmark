# Benchmark & GTM Strategy Generator App — Codex-Ready Product Specification

## 1. Product Name

**BenchmarkIQ**

Alternative names:
- MarketMirror
- GTMScout
- StrategyBench
- IdeaBenchmark

---

## 2. Product Vision

Build an AI-powered web app where a user writes a startup/app idea, and the system automatically generates a structured benchmark report.

The report should include:

1. Similar apps in the market, based on **app domain** and **target users**.
2. Five business strategies used by similar apps.
3. Five go-to-market strategies used by similar apps.
4. If no sufficiently similar apps are found, the system should generate a simple business strategy and GTM strategy from first principles.

The app is designed for founders, startup teams, product managers, researchers, and students who want to validate ideas and understand market positioning before building.

---

## 3. Core User Flow

### Step 1 — User Enters an Idea

The user writes a short or detailed app idea.

Example:

```text
I want to build an AI journal-compliance assistant for PhD students, researchers, and professors submitting to Elsevier, Springer, and Nature journals.
```

### Step 2 — App Extracts Key Information

The system analyzes the idea and extracts:

- App domain
- Target users
- Main problem
- Core value proposition
- Main features
- Possible competitors
- Monetization potential
- Market category

### Step 3 — Similarity Search

The system searches for similar apps using two primary dimensions:

1. **Domain similarity**
2. **User similarity**

The system should prioritize competitors that match both the same domain and the same target users.

### Step 4 — Benchmark Generation

If similar apps are found, the app generates:

- Five similar apps
- Short description of each app
- Target users
- Business model
- Pricing strategy if available
- Positioning
- Strengths
- Weaknesses
- Five business strategies inspired by these apps
- Five GTM strategies inspired by these apps

### Step 5 — Fallback Strategy

If similar apps are not found, the system should generate:

- A simple business strategy
- A simple GTM strategy
- Suggested MVP
- Suggested first users
- Suggested pricing model
- Suggested validation method

### Step 6 — Report Export

The generated benchmark should be exportable as:

- Markdown `.md`
- PDF
- DOCX in later versions

---

## 4. Target Users

### Primary Users

- Startup founders
- Indie hackers
- Product managers
- Business students
- Researchers building academic tools
- AI builders
- SaaS founders

### Secondary Users

- Accelerators
- Incubators
- Startup mentors
- University entrepreneurship offices
- Innovation consultants

---

## 5. Main Problem

Many early-stage founders have ideas but do not know:

- Whether similar products already exist
- How competitors make money
- Which business model fits their idea
- Which GTM strategy to use
- How to position the product
- How to validate the idea before building

This app solves that by transforming a raw idea into a structured benchmark and strategy report.

---

## 6. Core Features

## 6.1 Idea Input

The app should provide a simple input form where the user writes the idea.

Fields:

- Idea title, optional
- Idea description, required
- Target users, optional
- Industry/domain, optional
- Region/market, optional
- Business type, optional: SaaS, marketplace, mobile app, AI tool, B2B, B2C, B2B2C

If optional fields are empty, the AI should infer them.

---

## 6.2 Idea Understanding Engine

The system should extract structured data from the user idea.

Expected JSON output:

```json
{
  "idea_title": "AI Journal Compliance Assistant",
  "domain": "Academic publishing / research productivity / AI writing assistance",
  "target_users": ["PhD students", "researchers", "professors", "journal authors"],
  "problem": "Researchers struggle to format and check manuscripts against journal submission rules.",
  "value_proposition": "Automatically checks journal compliance and gives correction suggestions before submission.",
  "core_features": [
    "Journal guideline analysis",
    "Manuscript compliance checking",
    "Citation and formatting review",
    "Submission-readiness score",
    "AI correction suggestions"
  ],
  "business_type": "B2C/B2B SaaS",
  "market_category": "AI research productivity software"
}
```

---

## 6.3 Similarity Measurement Logic

Similarity should be based mainly on:

1. **App domain**
2. **Target users**

Secondary similarity factors:

- Main problem solved
- Product format
- Business model
- Workflow similarity
- AI usage
- Pricing segment

### Similarity Score Formula

Use a weighted score from 0 to 100.

```text
Similarity Score =
(domain_similarity * 0.40) +
(user_similarity * 0.35) +
(problem_similarity * 0.15) +
(feature_similarity * 0.10)
```

### Similarity Levels

```text
80–100 = Highly similar
60–79  = Moderately similar
40–59  = Weakly similar
0–39   = Not similar
```

### Minimum Similarity Rule

A product should be considered a similar app only if:

```text
similarity_score >= 60
```

If fewer than three apps have a score above 60, the app should activate the fallback strategy mode.

---

## 6.4 Competitor Discovery

The app should search for similar tools using:

- Web search
- Product Hunt
- G2
- Capterra
- AlternativeTo
- SaaSworthy
- App stores
- Startup directories
- Company websites
- Academic tool directories, when relevant

For MVP, this can be implemented using:

- Web search API
- LLM-based classification
- Manual competitor extraction

---

## 6.5 Benchmark Report Generator

The system should generate a benchmark report with this structure:

```markdown
# Benchmark Report: [Idea Title]

## 1. Idea Summary

## 2. Extracted Market Category

## 3. Target Users

## 4. Similarity Method

## 5. Similar Apps Found

| App | Domain | Target Users | Similarity Score | Business Model | Notes |
|---|---|---|---:|---|---|

## 6. Competitor Analysis

### Competitor 1: [Name]
- Description:
- Target users:
- Core features:
- Business model:
- Pricing:
- Strengths:
- Weaknesses:
- Lessons for our app:

## 7. Five Business Strategies From Similar Apps

## 8. Five GTM Strategies From Similar Apps

## 9. Recommended Business Strategy for This Idea

## 10. Recommended GTM Strategy for This Idea

## 11. MVP Recommendation

## 12. Validation Plan

## 13. Positioning Statement

## 14. Risks and Opportunities

## 15. Final Recommendation
```

---

## 6.6 Business Strategy Output

The app should generate five business strategies based on similar products.

Each strategy should include:

- Strategy name
- Explanation
- Why it fits the user idea
- Example from market
- Pros
- Cons
- Recommended priority

Example output:

```markdown
## Business Strategy 1: Freemium SaaS With Paid Compliance Reports

Offer a free manuscript scan with limited feedback, then charge for full compliance reports, advanced journal matching, and exportable correction checklists.

Why it fits:
This reduces friction for PhD students and researchers who want to test the tool before paying.

Priority: High
```

---

## 6.7 GTM Strategy Output

The app should generate five GTM strategies.

Each GTM strategy should include:

- Channel
- Target segment
- Message
- Campaign idea
- Execution steps
- KPI
- Estimated difficulty

Example output:

```markdown
## GTM Strategy 1: University Research Community Launch

Channel:
University research groups, PhD communities, academic LinkedIn, and faculty newsletters.

Target segment:
PhD students and early-career researchers preparing journal submissions.

Message:
Submit faster and avoid desk rejection caused by formatting and compliance mistakes.

Execution steps:
1. Create landing page.
2. Offer free compliance checks for first 100 users.
3. Contact PhD associations and research offices.
4. Publish before/after manuscript compliance examples.

KPI:
Number of uploaded manuscripts, activation rate, and paid report conversion.

Difficulty:
Medium
```

---

## 6.8 Fallback Mode

If no similar apps are found, generate a strategy using first-principles reasoning.

Fallback mode should include:

```markdown
# No Strong Similar Apps Found

Because fewer than three similar apps were identified, this report uses first-principles strategy design.

## Suggested Business Strategy

## Suggested GTM Strategy

## Suggested MVP

## Suggested First Customer Segment

## Suggested Pricing

## Suggested Validation Experiment

## Suggested Market Education Strategy
```

---

## 7. AI Agent Workflow

The app can be designed as a multi-agent system.

### Agent 1 — Idea Parser Agent

Responsibilities:

- Extract domain
- Extract users
- Extract problem
- Extract value proposition
- Extract features

### Agent 2 — Competitor Research Agent

Responsibilities:

- Search the web
- Identify similar apps
- Collect competitor data
- Remove irrelevant results

### Agent 3 — Similarity Scoring Agent

Responsibilities:

- Compare the user idea with competitors
- Score similarity
- Rank similar apps
- Decide whether benchmark mode or fallback mode should be used

### Agent 4 — Business Strategy Agent

Responsibilities:

- Analyze competitor monetization
- Generate five business strategies
- Recommend the best strategy

### Agent 5 — GTM Strategy Agent

Responsibilities:

- Analyze competitor acquisition channels
- Generate five GTM strategies
- Recommend launch channels

### Agent 6 — Report Writer Agent

Responsibilities:

- Combine all outputs
- Write a clear Markdown report
- Format for export

---

## 8. Suggested Tech Stack

### Frontend

- Next.js
- React
- Tailwind CSS
- shadcn/ui

### Backend

- Node.js with Express or Next.js API routes
- Python FastAPI as an alternative

### AI Layer

- OpenAI API
- LangChain or LangGraph for agent workflow
- Structured JSON output for extraction and scoring

### Search Layer

- SerpAPI
- Tavily
- Exa
- Bing Search API
- Google Custom Search API

### Database

- PostgreSQL
- Supabase
- Prisma ORM

### Authentication

- Clerk
- Supabase Auth
- NextAuth

### File Export

- Markdown generation
- PDF export using Playwright or Puppeteer
- DOCX export in later version

---

## 9. Database Schema

### Table: users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Table: ideas

```sql
CREATE TABLE ideas (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  title TEXT,
  description TEXT NOT NULL,
  domain TEXT,
  target_users JSONB,
  extracted_data JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Table: competitors

```sql
CREATE TABLE competitors (
  id UUID PRIMARY KEY,
  idea_id UUID REFERENCES ideas(id),
  name TEXT NOT NULL,
  website TEXT,
  domain TEXT,
  target_users JSONB,
  description TEXT,
  business_model TEXT,
  pricing TEXT,
  similarity_score NUMERIC,
  raw_data JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Table: reports

```sql
CREATE TABLE reports (
  id UUID PRIMARY KEY,
  idea_id UUID REFERENCES ideas(id),
  report_markdown TEXT NOT NULL,
  report_json JSONB,
  mode TEXT CHECK (mode IN ('benchmark', 'fallback')),
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 10. API Endpoints

### POST /api/ideas

Creates a new idea.

Request:

```json
{
  "title": "AI Journal Compliance Assistant",
  "description": "An AI tool that checks academic manuscripts against Elsevier, Springer, and Nature submission guidelines.",
  "target_users": ["PhD students", "researchers", "professors"],
  "domain": "Academic publishing"
}
```

Response:

```json
{
  "idea_id": "uuid",
  "status": "created"
}
```

---

### POST /api/benchmark/:ideaId

Runs the benchmark workflow.

Response:

```json
{
  "idea_id": "uuid",
  "mode": "benchmark",
  "similar_apps_found": 5,
  "report_id": "uuid"
}
```

---

### GET /api/reports/:reportId

Returns the generated report.

Response:

```json
{
  "report_id": "uuid",
  "markdown": "# Benchmark Report...",
  "mode": "benchmark"
}
```

---

### GET /api/reports/:reportId/download.md

Downloads the report as a Markdown file.

---

## 11. Prompt Templates

## 11.1 Idea Parser Prompt

```text
You are an expert startup analyst.

Analyze the following app idea and extract structured information.

User idea:
{{idea}}

Return only valid JSON with the following fields:
- idea_title
- domain
- target_users
- problem
- value_proposition
- core_features
- business_type
- market_category
- keywords_for_competitor_search
```

---

## 11.2 Competitor Analysis Prompt

```text
You are a market research analyst.

Analyze the following competitor and compare it with the user's app idea.

User idea:
{{idea_json}}

Competitor:
{{competitor_data}}

Return JSON with:
- competitor_name
- competitor_domain
- competitor_target_users
- description
- business_model
- pricing_strategy
- strengths
- weaknesses
- domain_similarity_score
- user_similarity_score
- problem_similarity_score
- feature_similarity_score
- final_similarity_score
- reason_for_score
```

---

## 11.3 Business Strategy Prompt

```text
You are a senior startup strategist.

Based on the user idea and the similar apps below, generate five business strategies.

User idea:
{{idea_json}}

Similar apps:
{{similar_apps_json}}

For each strategy, include:
- strategy_name
- explanation
- why_it_fits
- market_example
- pros
- cons
- priority

Return the answer in Markdown.
```

---

## 11.4 GTM Strategy Prompt

```text
You are a go-to-market strategist for early-stage SaaS and AI startups.

Based on the user idea and similar apps, generate five GTM strategies.

User idea:
{{idea_json}}

Similar apps:
{{similar_apps_json}}

For each GTM strategy, include:
- strategy_name
- channel
- target_segment
- core_message
- campaign_idea
- execution_steps
- KPI
- estimated_difficulty

Return the answer in Markdown.
```

---

## 11.5 Fallback Strategy Prompt

```text
You are a startup strategist.

No sufficiently similar apps were found for the following idea.

Idea:
{{idea_json}}

Generate a simple first-principles business and GTM strategy.

Include:
- recommended_business_model
- pricing_strategy
- MVP_scope
- first_customer_segment
- validation_experiment
- GTM_channels
- positioning_statement
- risks
- next_steps

Return the answer in Markdown.
```

---

## 12. Report Generation Logic

Pseudo-code:

```python
def generate_benchmark_report(user_idea):
    idea_json = parse_idea(user_idea)

    search_queries = generate_search_queries(
        domain=idea_json["domain"],
        target_users=idea_json["target_users"],
        keywords=idea_json["keywords_for_competitor_search"]
    )

    raw_competitors = search_competitors(search_queries)

    scored_competitors = []
    for competitor in raw_competitors:
        score = calculate_similarity(idea_json, competitor)
        if score["final_similarity_score"] >= 60:
            scored_competitors.append({
                **competitor,
                **score
            })

    scored_competitors = sorted(
        scored_competitors,
        key=lambda x: x["final_similarity_score"],
        reverse=True
    )

    top_competitors = scored_competitors[:5]

    if len(top_competitors) >= 3:
        mode = "benchmark"
        business_strategies = generate_business_strategies(idea_json, top_competitors)
        gtm_strategies = generate_gtm_strategies(idea_json, top_competitors)
        report = write_benchmark_report(
            idea_json,
            top_competitors,
            business_strategies,
            gtm_strategies
        )
    else:
        mode = "fallback"
        report = generate_fallback_report(idea_json)

    save_report(report, mode)
    return report
```

---

## 13. MVP Scope

The first version should include:

- Idea input form
- AI idea parser
- Web search integration
- Similar app detection
- Similarity score
- Five competitor benchmark table
- Five business strategies
- Five GTM strategies
- Fallback strategy mode
- Markdown report export

Do not include in MVP:

- User collaboration
- Team workspace
- Payment system
- Advanced dashboards
- PDF/DOCX export
- Chrome extension
- Real-time competitor monitoring

---

## 14. UI Pages

### Page 1 — Landing Page

Sections:

- Hero section
- Problem
- How it works
- Example benchmark
- Target users
- CTA button

CTA:

```text
Generate My Benchmark
```

---

### Page 2 — Idea Input Page

Components:

- Textarea for idea
- Optional fields
- Generate button
- Loading state

---

### Page 3 — Benchmark Report Page

Components:

- Idea summary card
- Similar apps table
- Competitor cards
- Business strategy section
- GTM strategy section
- MVP recommendation
- Export Markdown button

---

### Page 4 — Report History Page

Components:

- List of previous reports
- Search reports
- Open report
- Delete report

---

## 15. Success Metrics

### Product Metrics

- Number of ideas submitted
- Number of reports generated
- Report completion rate
- Average time to report generation
- Markdown export rate

### Business Metrics

- Free-to-paid conversion
- Cost per generated report
- Retention rate
- Number of returning users
- Number of reports per user

### Quality Metrics

- Similarity accuracy
- User satisfaction score
- Competitor relevance score
- Strategy usefulness score

---

## 16. Monetization Strategy

### Option 1 — Freemium

Free:

- 1 benchmark report per month
- Limited competitor data
- Basic GTM suggestions

Paid:

- Unlimited reports
- Detailed competitor analysis
- Export options
- Saved history
- Advanced strategy recommendations

### Option 2 — Credit-Based Pricing

Users buy credits.

Example:

```text
1 report = 1 credit
10 credits = €19
50 credits = €79
```

### Option 3 — Subscription

Example:

```text
Starter: €9/month
Pro: €29/month
Team: €79/month
```

Recommended MVP pricing:

```text
Free: 1 report
Pro: €19/month for 20 reports
```

---

## 17. Recommended First GTM Plan

### Target Segment

Start with:

- Indie hackers
- AI startup founders
- University startup programs
- Product managers
- Business students

### Launch Channels

1. LinkedIn founder content
2. Product Hunt launch
3. Reddit startup communities
4. Indie Hackers
5. University entrepreneurship groups

### First Campaign

Campaign name:

```text
From Idea to Benchmark in 60 Seconds
```

Offer:

```text
Generate your first AI-powered competitor benchmark for free.
```

---

## 18. Example Output for a User Idea

User idea:

```text
An AI journal-compliance assistant for PhD students, researchers, and professors submitting to Elsevier, Springer, and Nature journals.
```

Expected output:

```markdown
# Benchmark Report: AI Journal Compliance Assistant

## Idea Summary

This app helps academic authors check whether their manuscripts comply with journal submission guidelines before submission.

## Target Users

- PhD students
- Researchers
- Professors
- Academic authors

## Similar Apps

| App | Domain | Users | Similarity Score | Business Model |
|---|---|---|---:|---|
| Paperpal | Academic writing AI | Researchers | 82 | Freemium SaaS |
| Trinka AI | Academic grammar and writing | Researchers | 78 | Subscription SaaS |
| Writefull | Academic writing support | Researchers | 74 | Freemium / institutional |
| Typeset.io | Research writing and formatting | Researchers | 72 | SaaS |
| Grammarly | Writing assistant | General writers/researchers | 61 | Freemium SaaS |

## Five Business Strategies

1. Freemium compliance checker
2. Paid journal-specific reports
3. Institutional university licensing
4. API for publishers and journals
5. Research lab team subscriptions

## Five GTM Strategies

1. Launch in PhD communities
2. Partner with university research offices
3. SEO around journal submission guidelines
4. LinkedIn content for researchers
5. Free manuscript compliance audit campaign
```

---

## 19. Development Notes for Codex

Build this as a clean, modular web application.

Recommended structure:

```text
/src
  /app
    /page.tsx
    /idea
      /page.tsx
    /report/[id]
      /page.tsx
  /components
    IdeaForm.tsx
    ReportView.tsx
    SimilarAppsTable.tsx
    StrategyCard.tsx
    ExportMarkdownButton.tsx
  /lib
    ai.ts
    search.ts
    similarity.ts
    report.ts
    db.ts
  /api
    /ideas
    /benchmark
    /reports
```

Core implementation files:

```text
lib/ai.ts              -> LLM calls and structured extraction
lib/search.ts          -> competitor search logic
lib/similarity.ts      -> similarity scoring
lib/report.ts          -> Markdown report builder
components/IdeaForm.tsx
components/ReportView.tsx
```

---

## 20. Acceptance Criteria

The app is complete when:

- A user can enter an idea.
- The system extracts domain and users.
- The system searches for similar apps.
- The system scores similarity based on domain and users.
- The system displays up to five similar apps.
- The system generates five business strategies.
- The system generates five GTM strategies.
- If similar apps are insufficient, fallback mode is activated.
- The final report can be downloaded as `.md`.
- The code is modular and easy to extend.

---

## 21. Future Features

- PDF export
- DOCX export
- Real-time competitor monitoring
- Startup idea scoring
- TAM/SAM/SOM market estimation
- Pitch deck generation
- Business model canvas generation
- SWOT analysis
- Investor memo generation
- Team workspace
- Stripe payments
- Saved competitor database

---

## 22. Final Product Summary

BenchmarkIQ turns a raw startup idea into a structured market benchmark and GTM strategy report.

The core intelligence is based on matching the idea with existing apps through domain similarity and target-user similarity. When similar apps exist, the system learns from their business models and GTM patterns. When similar apps do not exist, it generates a simple strategy using first-principles startup reasoning.

The MVP should focus on speed, clarity, and useful Markdown reports that founders can immediately use for validation, planning, and execution.
