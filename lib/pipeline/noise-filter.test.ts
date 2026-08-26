import { shouldSkipPr, whitespaceOnlyRatio } from "@/lib/pipeline/noise-filter";
import { describe, expect, it } from "vitest";

describe("shouldSkipPr", () => {
  it("skips chore and dependabot-style titles", () => {
    expect(shouldSkipPr({ title: "chore: tidy lint", files: [] }).skip).toBe(true);
    expect(shouldSkipPr({ title: "ci: bump workflow", files: [] }).skip).toBe(true);
    expect(shouldSkipPr({ title: "deps: bump lodash", files: [] }).skip).toBe(true);
    expect(shouldSkipPr({ title: "chore(deps): bump left-pad from 1.0 to 1.1", files: [] }).skip).toBe(true);
    expect(shouldSkipPr({ title: "Bump actions/checkout from 4 to 5", files: [] }).skip).toBe(true);
  });

  it("skips PRs that only touch lockfiles, workflows, and lint configs", () => {
    const result = shouldSkipPr({
      title: "Update deps",
      files: [
        { filename: "package-lock.json", status: "modified", additions: 12, deletions: 4 },
        { filename: ".github/workflows/ci.yml", status: "modified", additions: 2, deletions: 1 },
        { filename: ".eslintrc.json", status: "modified", additions: 1, deletions: 1 },
      ],
    });
    expect(result.skip).toBe(true);
    expect(result.reason).toBe("paths");
  });

  it("keeps PRs that also change application code", () => {
    const result = shouldSkipPr({
      title: "Add billing portal",
      files: [
        { filename: "package-lock.json", status: "modified", additions: 4, deletions: 1 },
        { filename: "app/billing/page.tsx", status: "added", additions: 40, deletions: 0, patch: "+export default function Page() {}" },
      ],
    });
    expect(result.skip).toBe(false);
  });

  it("skips formatting-only diffs", () => {
    const patch = ["@@ -1,3 +1,3 @@", "-  foo", "+  foo  ", "-bar", "+bar "].join("\n");
    expect(
      whitespaceOnlyRatio([
        { filename: "src/a.ts", status: "modified", additions: 2, deletions: 2, patch },
      ])
    ).toBeGreaterThan(0.95);

    expect(
      shouldSkipPr({
        title: "Format files",
        files: [{ filename: "src/a.ts", status: "modified", additions: 2, deletions: 2, patch }],
      }).reason
    ).toBe("whitespace");
  });
});
