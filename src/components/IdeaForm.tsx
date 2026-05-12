"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, FileText, Loader2, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

type Stage = "idle" | "create" | "parse" | "search" | "score" | "report" | "done";

const stages: Array<{ key: Stage; label: string; icon: typeof Sparkles }> = [
  { key: "create", label: "Capture idea", icon: Sparkles },
  { key: "parse", label: "Parse market shape", icon: Sparkles },
  { key: "search", label: "Find competitors", icon: Search },
  { key: "score", label: "Score similarity", icon: CheckCircle2 },
  { key: "report", label: "Write report", icon: FileText }
];

const businessTypes = ["SaaS", "Marketplace", "Mobile app", "AI tool", "B2B", "B2C", "B2B2C"];

export function IdeaForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState(
    "I want to build an AI journal-compliance assistant for PhD students, researchers, and professors submitting to Elsevier, Springer, and Nature journals."
  );
  const [targetUsers, setTargetUsers] = useState("");
  const [domain, setDomain] = useState("");
  const [region, setRegion] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState("");

  const activeIndex = useMemo(() => stages.findIndex((item) => item.key === stage), [stage]);
  const isLoading = stage !== "idle" && stage !== "done";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStage("create");

    try {
      const ideaResponse = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          target_users: targetUsers,
          domain,
          region,
          business_type: businessType
        })
      });

      if (!ideaResponse.ok) {
        const data = await ideaResponse.json();
        throw new Error(data.error || "Could not create the idea.");
      }

      const idea = (await ideaResponse.json()) as { idea_id: string };
      setStage("parse");
      const timers = [
        window.setTimeout(() => setStage("search"), 700),
        window.setTimeout(() => setStage("score"), 1500),
        window.setTimeout(() => setStage("report"), 2300)
      ];

      const benchmarkResponse = await fetch(`/api/benchmark/${idea.idea_id}`, {
        method: "POST"
      });

      timers.forEach(window.clearTimeout);

      if (!benchmarkResponse.ok) {
        const data = await benchmarkResponse.json();
        throw new Error(data.error || "Could not generate the benchmark.");
      }

      const benchmark = (await benchmarkResponse.json()) as { report_id: string };
      setStage("done");
      router.push(`/report/${benchmark.report_id}`);
    } catch (caught) {
      setStage("idle");
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-ink">Idea title</span>
          <input
            className="focus-ring w-full rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-moss/60"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="AI Journal Compliance Assistant"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-ink">Industry/domain</span>
          <input
            className="focus-ring w-full rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-moss/60"
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            placeholder="Academic publishing"
          />
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-medium text-ink">Idea description</span>
        <textarea
          className="focus-ring min-h-44 w-full resize-y rounded-md border border-ink/15 bg-paper px-3 py-3 text-sm leading-6 text-ink placeholder:text-moss/60"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
          placeholder="Describe the app, users, problem, and value proposition."
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm font-medium text-ink">Target users</span>
          <input
            className="focus-ring w-full rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-moss/60"
            value={targetUsers}
            onChange={(event) => setTargetUsers(event.target.value)}
            placeholder="Founders, PMs"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-ink">Region/market</span>
          <input
            className="focus-ring w-full rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-moss/60"
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            placeholder="US, EU, global"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-ink">Business type</span>
          <select
            className="focus-ring w-full rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink"
            value={businessType}
            onChange={(event) => setBusinessType(event.target.value)}
          >
            <option value="">Infer from idea</option>
            {businessTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded-lg border border-ink/10 bg-paper p-4">
        <div className="grid gap-2 sm:grid-cols-5">
          {stages.map((item, index) => {
            const Icon = item.icon;
            const done = activeIndex > index || stage === "done";
            const active = activeIndex === index && isLoading;

            return (
              <div
                key={item.key}
                className={cn(
                  "flex min-h-16 items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium",
                  done
                    ? "border-moss/25 bg-mint text-ink"
                    : active
                      ? "border-coral/40 bg-white text-ink"
                      : "border-ink/10 bg-white text-moss"
                )}
              >
                {active ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {error ? <p className="rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-ink">{error}</p> : null}

      <button
        type="submit"
        disabled={isLoading}
        className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        Generate benchmark
      </button>
    </form>
  );
}
