import type { Plan } from "@/lib/supabase/types";
import { canNotify, canNotifyDiscord, canNotifyFull } from "@/lib/plans";

export type NotifyInput = {
  plan: Plan;
  fullName: string;
  publicSlug: string;
  count?: number;
  summary?: string | null;
  category?: string | null;
  isBreaking?: boolean;
  slackWebhookUrl: string | null;
  discordWebhookUrl: string | null;
};

export function changelogUrl(publicSlug: string) {
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${origin}/c/${publicSlug}`;
}

export function buildNotifyText(input: NotifyInput) {
  const pageUrl = changelogUrl(input.publicSlug);

  if (!canNotifyFull(input.plan)) {
    return `Purser: ${input.fullName} published an update\n${pageUrl}\nvia Purser`;
  }

  const lines: string[] = [];
  if (input.isBreaking) {
    lines.push("Breaking change");
  }
  if (input.category) {
    lines.push(input.category);
  }
  if (input.summary?.trim()) {
    lines.push(input.summary.trim());
  } else {
    const count = input.count ?? 1;
    lines.push(
      `${count} new ${count === 1 ? "entry" : "entries"} published for ${input.fullName}`
    );
  }
  lines.push(pageUrl);
  return lines.join("\n");
}

export async function notifyPublished(input: NotifyInput) {
  if (!canNotify(input.plan)) return;

  const text = buildNotifyText(input);

  const posts: Promise<unknown>[] = [];
  if (input.slackWebhookUrl) {
    posts.push(
      fetch(input.slackWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })
    );
  }
  if (canNotifyDiscord(input.plan) && input.discordWebhookUrl) {
    posts.push(
      fetch(input.discordWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      })
    );
  }

  await Promise.allSettled(posts);
}
