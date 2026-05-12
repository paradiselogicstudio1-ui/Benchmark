import { describe, expect, it } from "vitest";
import { shouldUseDemoMode } from "@/lib/env";

describe("environment mode", () => {
  it("uses demo mode when forced", () => {
    expect(
      shouldUseDemoMode({
        DEMO_MODE: "true",
        OPENAI_API_KEY: "openai",
        TAVILY_API_KEY: "tavily"
      })
    ).toBe(true);
  });

  it("uses demo mode when keys are missing", () => {
    expect(
      shouldUseDemoMode({
        DEMO_MODE: "false",
        OPENAI_API_KEY: "",
        TAVILY_API_KEY: "tavily"
      })
    ).toBe(true);
  });

  it("uses real mode when keys are present and demo mode is disabled", () => {
    expect(
      shouldUseDemoMode({
        DEMO_MODE: "false",
        OPENAI_API_KEY: "openai",
        TAVILY_API_KEY: "tavily"
      })
    ).toBe(false);
  });
});
