import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/components/marketing/shell";

export const metadata: Metadata = {
  title: "FAQ",
  description: "GitHub App permissions, skipped pull requests, publishing, Slack, and plans.",
};

const QUESTIONS = [
  {
    q: "Does Purser write to my repository?",
    a: "No. The GitHub App is read-only. Changelog entries live in Purser, not in a CHANGELOG.md commit. Diffs are not stored.",
  },
  {
    q: "What gets skipped?",
    a: "Dependency bumps, CI-only changes, lint, and formatting diffs are dropped by rules before any model call.",
  },
  {
    q: "Does anything publish without me?",
    a: "Not on Free. Pro and Team can auto-publish high-confidence drafts that are not breaking. Breaking changes and low-confidence drafts always wait for a person.",
  },
  {
    q: "Where do readers see the log?",
    a: "Slack on publish, an in-app launcher, a public page at /c/your-slug, RSS, and a JSON API. Pro adds technical notes at /c/your-slug/dev. Team can also post to Discord.",
  },
  {
    q: "Why a GitHub App instead of OAuth for repos?",
    a: "Install per repository, tighter read-only permissions, and GitHub handles webhook delivery. Sign-in still uses GitHub OAuth so your identity is your GitHub user.",
  },
  {
    q: "Can I use my own domain?",
    a: "Pro and Team can set a custom domain on a connected repo after you point a CNAME at Purser.",
  },
];

export default function FaqPage() {
  return (
    <MarketingShell width="narrow">
      <p className="text-sm text-muted-foreground">FAQ</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">Before you connect a repo</h1>
      <dl className="mt-12 space-y-8">
        {QUESTIONS.map((item) => (
          <div key={item.q}>
            <dt className="font-medium">{item.q}</dt>
            <dd className="mt-2 text-sm leading-6 text-muted-foreground">{item.a}</dd>
          </div>
        ))}
      </dl>
      <Link href="/setup" className="mt-12 inline-block text-sm underline">
        Setup
      </Link>
    </MarketingShell>
  );
}
