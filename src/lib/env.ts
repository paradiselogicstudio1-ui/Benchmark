type RuntimeEnv = {
  [key: string]: string | undefined;
  DEMO_MODE?: string;
  OPENAI_API_KEY?: string;
  TAVILY_API_KEY?: string;
};

export function isEnabled(value?: string) {
  return ["1", "true", "yes", "on"].includes((value ?? "").toLowerCase());
}

export function shouldUseDemoMode(env: RuntimeEnv = process.env) {
  if (isEnabled(env.DEMO_MODE)) {
    return true;
  }

  return !env.OPENAI_API_KEY || !env.TAVILY_API_KEY;
}

export function getOpenAiModel() {
  return process.env.OPENAI_MODEL || "gpt-4o-mini";
}
