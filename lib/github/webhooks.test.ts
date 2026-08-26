import { createHmac } from "crypto";
import { verifyGitHubSignature, isMergedPullRequest } from "@/lib/github/webhooks";
import { describe, expect, it } from "vitest";

describe("verifyGitHubSignature", () => {
  it("accepts a matching sha256 HMAC", () => {
    const body = '{"ok":true}';
    const secret = "test-secret";
    const signature = "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyGitHubSignature(body, signature, secret)).toBe(true);
  });

  it("rejects a missing or wrong signature", () => {
    expect(verifyGitHubSignature("{}", null, "secret")).toBe(false);
    expect(verifyGitHubSignature("{}", "sha256=deadbeef", "secret")).toBe(false);
  });
});

describe("isMergedPullRequest", () => {
  it("only matches closed and merged pull requests", () => {
    expect(
      isMergedPullRequest({
        action: "closed",
        repository: { id: 1, full_name: "acme/api", html_url: "https://github.com/acme/api" },
        pull_request: { number: 12, title: "Add login", body: "", merged: true, html_url: "", merge_commit_sha: "abc" },
      })
    ).toBe(true);

    expect(
      isMergedPullRequest({
        action: "closed",
        repository: { id: 1, full_name: "acme/api", html_url: "" },
        pull_request: { number: 12, title: "Add login", body: "", merged: false, html_url: "", merge_commit_sha: null },
      })
    ).toBe(false);

    expect(isMergedPullRequest({ action: "opened" })).toBe(false);
  });
});
