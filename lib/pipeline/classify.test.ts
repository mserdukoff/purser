import { describe, expect, it } from "vitest";
import {
  fallbackClassification,
  parseClassification,
  stripConventionalPrefix,
} from "@/lib/pipeline/classify";

describe("parseClassification", () => {
  it("parses user and technical fields", () => {
    const result = parseClassification(
      `{"category":"feature","summary":"Exports finish twice as fast.","technical_summary":"Paged the payouts query and added an index on created_at.","is_breaking":false,"confidence":0.9}`
    );
    expect(result).toMatchObject({
      category: "feature",
      summary: "Exports finish twice as fast.",
      technical_summary: "Paged the payouts query and added an index on created_at.",
      is_breaking: false,
      confidence: 0.9,
    });
  });

  it("forces breaking when category is breaking", () => {
    const result = parseClassification(
      `{"category":"breaking","summary":"Orders now require an idempotency key.","technical_summary":"POST /v1/orders returns 400 without Idempotency-Key.","is_breaking":false,"confidence":0.8}`
    );
    expect(result?.is_breaking).toBe(true);
  });

  it("allows missing technical_summary and fills empty string", () => {
    const result = parseClassification(
      `{"category":"fix","summary":"Invoices no longer duplicate.","is_breaking":false,"confidence":0.7}`
    );
    expect(result?.technical_summary).toBe("");
  });

  it("returns null for invalid JSON or missing summary", () => {
    expect(parseClassification("not json")).toBeNull();
    expect(
      parseClassification(`{"category":"feature","summary":"","is_breaking":false,"confidence":0.5}`)
    ).toBeNull();
  });
});

describe("fallbackClassification", () => {
  it("strips conventional prefixes and copies into both fields", () => {
    const result = fallbackClassification("feat: add CSV export");
    expect(stripConventionalPrefix("feat: add CSV export")).toBe("add CSV export");
    expect(result.summary).toBe("add CSV export");
    expect(result.technical_summary).toBe("add CSV export");
    expect(result.confidence).toBe(0.3);
  });
});
