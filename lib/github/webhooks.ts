import { createHmac, timingSafeEqual } from "crypto";

export function verifyGitHubSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
) {
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return false;
  }

  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");

  const signatureBuffer = Buffer.from(signatureHeader);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(signatureBuffer, expectedBuffer);
}

export type MergedPullRequestEvent = {
  action: string;
  installation?: { id: number };
  repository: {
    id: number;
    full_name: string;
    html_url: string;
  };
  pull_request: {
    number: number;
    title: string;
    body: string | null;
    merged: boolean;
    html_url: string;
    merge_commit_sha: string | null;
    user?: { login: string };
  };
};

export function isMergedPullRequest(payload: unknown): payload is MergedPullRequestEvent {
  if (!payload || typeof payload !== "object") return false;
  const event = payload as Partial<MergedPullRequestEvent>;
  return (
    event.action === "closed" &&
    Boolean(event.pull_request) &&
    event.pull_request?.merged === true &&
    Boolean(event.repository)
  );
}
