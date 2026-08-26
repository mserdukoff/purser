import { NextResponse } from "next/server";
import { after } from "next/server";
import { isMergedPullRequest, verifyGitHubSignature } from "@/lib/github/webhooks";
import { enqueueProcessPr, hasQstash } from "@/lib/qstash";
import { processPullRequestJob } from "@/lib/pipeline/process-pr";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const signature = request.headers.get("x-hub-signature-256");
  if (!verifyGitHubSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const deliveryId = request.headers.get("x-github-delivery");
  if (!deliveryId) {
    return NextResponse.json({ error: "Missing delivery id" }, { status: 400 });
  }

  const eventType = request.headers.get("x-github-event") ?? "unknown";
  const admin = createAdminClient();

  const { error: insertError } = await admin.from("webhook_events").insert({
    github_delivery_id: deliveryId,
    event_type: eventType,
    processed: false,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (eventType !== "pull_request" || !isMergedPullRequest(payload)) {
    await admin
      .from("webhook_events")
      .update({ processed: true })
      .eq("github_delivery_id", deliveryId);
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { data: repo } = await admin
    .from("repos")
    .select("id")
    .eq("github_repo_id", payload.repository.id)
    .maybeSingle();

  if (!repo) {
    await admin
      .from("webhook_events")
      .update({ processed: true })
      .eq("github_delivery_id", deliveryId);
    return NextResponse.json({ ok: true, ignored: "repo not connected" });
  }

  await admin
    .from("webhook_events")
    .update({ repo_id: repo.id })
    .eq("github_delivery_id", deliveryId);

  const job = {
    repoId: repo.id,
    prNumber: payload.pull_request.number,
    commitSha: payload.pull_request.merge_commit_sha,
    deliveryId,
  };

  if (hasQstash()) {
    await enqueueProcessPr(job);
  } else {
    after(() => processPullRequestJob(job));
  }

  return NextResponse.json({ ok: true, queued: true });
}
