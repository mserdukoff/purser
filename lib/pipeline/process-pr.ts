import { changedFileList } from "@/lib/github/diff";
import { getInstallationOctokit } from "@/lib/github/app";
import type { ChangedFile } from "@/lib/github/diff";
import { classifyPullRequest, type Classification } from "@/lib/pipeline/classify";
import { shouldSkipPr } from "@/lib/pipeline/noise-filter";
import { canAutoPublish } from "@/lib/plans";
import { notifyPublished } from "@/lib/notify";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EntryCategory, EntryStatus, Plan } from "@/lib/supabase/types";

async function cachedClassification(commitSha: string | null) {
  if (!commitSha) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("classification_cache")
    .select("*")
    .eq("commit_sha", commitSha)
    .maybeSingle();
  if (!data) return null;
  return {
    category: data.category as EntryCategory,
    summary: data.summary,
    technical_summary: data.technical_summary ?? data.summary,
    is_breaking: data.is_breaking,
    confidence: Number(data.confidence),
  } satisfies Classification;
}

async function storeClassification(commitSha: string | null, result: Classification) {
  if (!commitSha) return;
  const admin = createAdminClient();
  await admin.from("classification_cache").upsert({
    commit_sha: commitSha,
    category: result.category,
    summary: result.summary,
    technical_summary: result.technical_summary,
    is_breaking: result.is_breaking,
    confidence: result.confidence,
  });
}

export async function processPullRequestJob(input: {
  repoId: string;
  prNumber: number;
  commitSha: string | null;
  deliveryId: string;
}) {
  const admin = createAdminClient();
  const { data: repo, error: repoError } = await admin
    .from("repos")
    .select("*")
    .eq("id", input.repoId)
    .single();

  if (repoError || !repo) {
    throw new Error(`Repo not found: ${input.repoId}`);
  }

  const { data: ownerRow } = await admin
    .from("users")
    .select("plan")
    .eq("id", repo.user_id)
    .single();

  const ownerPlan: Plan = ownerRow?.plan ?? "free";
  const [owner, name] = repo.full_name.split("/");
  const octokit = await getInstallationOctokit(repo.github_installation_id);

  const { data: pr } = await octokit.rest.pulls.get({
    owner,
    repo: name,
    pull_number: input.prNumber,
  });

  const files: ChangedFile[] = [];
  for await (const response of octokit.paginate.iterator(octokit.rest.pulls.listFiles, {
    owner,
    repo: name,
    pull_number: input.prNumber,
    per_page: 100,
  })) {
    for (const file of response.data) {
      files.push({
        filename: file.filename,
        status: file.status,
        additions: file.additions,
        deletions: file.deletions,
        patch: file.patch,
      });
    }
  }

  const noise = shouldSkipPr({ title: pr.title, files });
  const commitSha = input.commitSha ?? pr.merge_commit_sha;

  if (noise.skip) {
    await admin
      .from("webhook_events")
      .update({ processed: true })
      .eq("github_delivery_id", input.deliveryId);
    return { skipped: true, reason: noise.reason };
  }

  const classified =
    (await cachedClassification(commitSha)) ??
    (await classifyPullRequest({
      title: pr.title,
      body: pr.body,
      files,
    }));

  await storeClassification(commitSha, classified);

  const shouldPublish =
    repo.auto_publish &&
    canAutoPublish(ownerPlan) &&
    classified.confidence >= 0.7 &&
    !classified.is_breaking;

  const status: EntryStatus = shouldPublish ? "published" : "pending_review";

  const { error: insertError } = await admin.from("entries").insert({
    repo_id: repo.id,
    pr_number: input.prNumber,
    commit_sha: commitSha,
    category: classified.is_breaking ? "breaking" : classified.category,
    summary: classified.summary,
    technical_summary: classified.technical_summary,
    raw_diff_url: pr.html_url,
    status,
    ai_confidence: classified.confidence,
    published_at: shouldPublish ? new Date().toISOString() : null,
  });

  if (insertError) {
    throw insertError;
  }

  if (shouldPublish) {
    await notifyPublished({
      plan: ownerPlan,
      fullName: repo.full_name,
      publicSlug: repo.public_slug,
      count: 1,
      summary: classified.summary,
      category: classified.is_breaking ? "breaking" : classified.category,
      isBreaking: classified.is_breaking,
      slackWebhookUrl: repo.slack_webhook_url,
      discordWebhookUrl: repo.discord_webhook_url,
    });
  }

  await admin
    .from("webhook_events")
    .update({ processed: true })
    .eq("github_delivery_id", input.deliveryId);

  return { skipped: false, status, files: changedFileList(files) };
}
