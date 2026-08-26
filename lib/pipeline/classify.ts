import Anthropic from "@anthropic-ai/sdk";
import type { ChangedFile } from "@/lib/github/diff";
import { changedFileList, truncateDiff } from "@/lib/github/diff";
import type { EntryCategory } from "@/lib/supabase/types";

export type Classification = {
  category: EntryCategory;
  summary: string;
  technical_summary: string;
  is_breaking: boolean;
  confidence: number;
};

const CATEGORIES: EntryCategory[] = [
  "feature",
  "fix",
  "breaking",
  "chore",
  "docs",
  "improvement",
];

export function stripConventionalPrefix(title: string) {
  return title.replace(/^[a-z]+(\([^)]+\))?:\s*/i, "").trim() || title;
}

export function parseClassification(raw: string): Classification | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]) as Partial<Classification>;
    if (!parsed.category || !CATEGORIES.includes(parsed.category as EntryCategory)) {
      return null;
    }
    if (typeof parsed.summary !== "string" || !parsed.summary.trim()) {
      return null;
    }
    const technical =
      typeof parsed.technical_summary === "string" ? parsed.technical_summary.trim() : "";
    return {
      category: parsed.category as EntryCategory,
      summary: parsed.summary.trim(),
      technical_summary: technical,
      is_breaking: Boolean(parsed.is_breaking) || parsed.category === "breaking",
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0)),
    };
  } catch {
    return null;
  }
}

export function fallbackClassification(title: string): Classification {
  const summary = stripConventionalPrefix(title);
  return {
    category: "improvement",
    summary,
    technical_summary: summary,
    is_breaking: false,
    confidence: 0.3,
  };
}

export async function classifyPullRequest(input: {
  title: string;
  body: string | null;
  files: ChangedFile[];
}): Promise<Classification> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return fallbackClassification(input.title);
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = `You write two changelog notes from one pull request.

1. summary: one sentence, benefit-led, no jargon, for end users (e.g. "Page load speed is now twice as fast").
2. technical_summary: what changed in the code or API, including migration steps if any. If is_breaking is true, the technical note must name the break.

PR title: ${input.title}
PR description:
${input.body ?? "(none)"}

Changed files:
${changedFileList(input.files).join("\n")}

Diff (truncated; prefer function signatures and substantive hunks):
${truncateDiff(input.files)}

Return strict JSON only:
{"category":"feature|fix|breaking|improvement|docs","summary":"one sentence, benefit-led, no jargon","technical_summary":"what changed in the code/API, migration if any","is_breaking":false,"confidence":0.0}`;

  const message = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5-20250929",
    max_tokens: 800,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("\n");

  const parsed = parseClassification(text);
  if (!parsed) return fallbackClassification(input.title);
  if (!parsed.technical_summary) {
    parsed.technical_summary = stripConventionalPrefix(input.title);
  }
  return parsed;
}
