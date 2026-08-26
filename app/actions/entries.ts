"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { notifyPublished } from "@/lib/notify";
import { canAutoPublish, canNotify, canNotifyDiscord, canUseCustomDomain } from "@/lib/plans";
import { createClient } from "@/lib/supabase/server";
import { slugifyRepo } from "@/lib/slug";

export async function updateEntrySummary(entryId: string, summary: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("entries")
    .update({ summary: summary.trim() })
    .eq("id", entryId);
  if (error) {
    return { error: error.message };
  }
  revalidatePath("/dashboard");
  return { ok: true, userId: user.id };
}

export async function setEntryStatus(
  entryId: string,
  status: "published" | "discarded",
  fields?: { summary?: string; technicalSummary?: string }
) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: entry, error: loadError } = await supabase
    .from("entries")
    .select("*")
    .eq("id", entryId)
    .single();

  if (loadError || !entry) {
    return { error: loadError?.message ?? "Entry not found" };
  }

  const { data: repo } = await supabase
    .from("repos")
    .select("*")
    .eq("id", entry.repo_id)
    .single();

  const { error } = await supabase
    .from("entries")
    .update({
      status,
      summary: fields?.summary?.trim() || entry.summary,
      technical_summary:
        fields?.technicalSummary?.trim() || entry.technical_summary,
      published_at: status === "published" ? new Date().toISOString() : null,
    })
    .eq("id", entryId);

  if (error) {
    return { error: error.message };
  }

  if (status === "published" && repo) {
    const category = entry.category;
    await notifyPublished({
      plan: user.plan,
      fullName: repo.full_name,
      publicSlug: repo.public_slug,
      count: 1,
      summary: fields?.summary?.trim() || entry.summary,
      category,
      isBreaking: category === "breaking",
      slackWebhookUrl: repo.slack_webhook_url,
      discordWebhookUrl: repo.discord_webhook_url,
    });
  }

  revalidatePath("/dashboard");
  if (repo) {
    revalidatePath(`/c/${repo.public_slug}`);
    revalidatePath(`/c/${repo.public_slug}/dev`);
  }
  return { ok: true };
}

export async function bulkApprove(entryIds: string[]) {
  const results = await Promise.all(entryIds.map((id) => setEntryStatus(id, "published")));
  const failed = results.find((result) => result && "error" in result && result.error);
  return failed ?? { ok: true, count: entryIds.length };
}

export async function updateRepoSettings(
  repoId: string,
  input: {
    auto_publish: boolean;
    slack_webhook_url: string;
    discord_webhook_url: string;
    public_slug: string;
    custom_domain: string;
  }
) {
  const user = await requireUser();
  const supabase = await createClient();

  const slug = slugifyRepo(input.public_slug);
  const { error } = await supabase
    .from("repos")
    .update({
      auto_publish: input.auto_publish && canAutoPublish(user.plan),
      slack_webhook_url: canNotify(user.plan) ? input.slack_webhook_url.trim() || null : null,
      discord_webhook_url: canNotifyDiscord(user.plan)
        ? input.discord_webhook_url.trim() || null
        : null,
      public_slug: slug,
      custom_domain: canUseCustomDomain(user.plan)
        ? input.custom_domain.trim() || null
        : null,
    })
    .eq("id", repoId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/repos/${repoId}`);
  revalidatePath(`/c/${slug}`);
  return { ok: true };
}

export async function deleteRepo(repoId: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("repos").delete().eq("id", repoId).eq("user_id", user.id);
  if (error) {
    return { error: error.message };
  }
  revalidatePath("/dashboard/repos");
  return { ok: true };
}
