import type { Metadata } from "next";
import Link from "next/link";
import {
  ChangelogPreview,
  KeepSkip,
  QueuePreview,
} from "@/components/marketing/product-visuals";
import { MarketingShell } from "@/components/marketing/shell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Read-only GitHub access, two audience drafts, then Slack and an in-app launcher on publish.",
};

const STEPS = [
  {
    title: "You merge a pull request",
    body: "The GitHub App is installed on the repo with read-only Contents, Pull requests, and Metadata. When a PR lands on the default branch, GitHub sends a webhook. Purser verifies the signature and never writes back to the repo.",
  },
  {
    title: "Noise is dropped before any model runs",
    body: "Dependency bumps, CI config, and formatting-only diffs are skipped with plain rules. The remaining diff is used in memory and is not stored. The database keeps a link to the pull request.",
    visual: <KeepSkip />,
  },
  {
    title: "Two drafts wait in Review",
    body: "One model call writes a user note and a technical note, plus a category and confidence score. Breaking changes and low-confidence drafts never auto-publish. Free plans always publish by hand.",
    visual: <QueuePreview />,
  },
  {
    title: "Publish pushes Slack and the in-app launcher",
    body: "Free Slack posts a title and a link. Pro posts the user note, with a breaking callout when needed. The launcher reads the public feed. A changelog page and RSS remain for people who still want a URL.",
    visual: <ChangelogPreview />,
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingShell>
      <div className="max-w-2xl">
        <p className="text-sm text-muted-foreground">How it works</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">
          A merge becomes a user note and a technical note. Slack and the widget fire when you
          publish.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Purser sits on top of GitHub. It does not replace Releases, and it does not write to your
          repo. Diffs are not stored.
        </p>
      </div>
      <div className="mt-16 space-y-16">
        {STEPS.map((step, index) => (
          <section
            key={step.title}
            className={step.visual ? "grid items-start gap-8 lg:grid-cols-2" : "max-w-2xl"}
          >
            <div>
              <p className="text-sm text-muted-foreground">{index + 1}</p>
              <h2 className="mt-1 text-lg font-medium">{step.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.body}</p>
            </div>
            {"visual" in step ? step.visual : null}
          </section>
        ))}
      </div>
      <div className="mt-16 flex flex-wrap gap-3">
        <Link href="/dashboard" className={cn(buttonVariants())}>
          Open the review queue
        </Link>
        <Link href="/demo" className={cn(buttonVariants({ variant: "outline" }))}>
          Sample changelog
        </Link>
      </div>
    </MarketingShell>
  );
}
