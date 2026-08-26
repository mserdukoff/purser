import type { Metadata } from "next";
import Link from "next/link";
import { ChangelogPreview, QueuePreview } from "@/components/marketing/product-visuals";
import { MarketingShell } from "@/components/marketing/shell";
import { PLAN_LIMITS } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Product",
  description: "User notes, technical notes, Slack push, and an in-app launcher from merged PRs.",
};

export default function ProductPage() {
  return (
    <MarketingShell>
      <div className="max-w-2xl">
        <p className="text-sm text-muted-foreground">Product</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">
          Two audiences. One merge. The update lands where people already are.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Purser turns a merged GitHub pull request into a user-facing release note and a technical
          note, then pushes to Slack and an in-app widget. You keep editorial control.
        </p>
      </div>

      <section className="mt-16 grid items-start gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-medium">Review queue</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Edit the customer note and the developer note. Approve it, or throw it out. Breaking
            changes never auto-publish.
          </p>
          <Link href="/dashboard" className="mt-4 inline-block text-sm underline">
            Open Review
          </Link>
        </div>
        <QueuePreview />
      </section>

      <section className="mt-16 grid items-start gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-medium">Push, then host</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Slack on every plan. An in-app launcher with unread state. A public page at /c/your-slug
            for users, and /c/your-slug/dev for technical notes on Pro.
          </p>
          <Link href="/widget" className="mt-4 inline-block text-sm underline">
            Widget snippet
          </Link>
        </div>
        <ChangelogPreview />
      </section>

      <section className="mt-16 max-w-2xl">
        <h2 className="text-lg font-medium">Plans</h2>
        <ul className="mt-6 space-y-4 text-sm leading-6">
          <li>
            <span className="font-medium">{PLAN_LIMITS.free.label}.</span>{" "}
            <span className="text-muted-foreground">
              One repo, user notes, basic Slack, branded launcher.
            </span>
          </li>
          <li>
            <span className="font-medium">{PLAN_LIMITS.pro.label}.</span>{" "}
            <span className="text-muted-foreground">
              User and technical notes, auto-publish, unbranded launcher, Slack with the full user
              note.
            </span>
          </li>
          <li>
            <span className="font-medium">{PLAN_LIMITS.team.label}.</span>{" "}
            <span className="text-muted-foreground">
              Up to 10 repos, Discord, same multi-audience push.
            </span>
          </li>
        </ul>
        <Link href="/pricing" className="mt-6 inline-block text-sm underline">
          Pricing
        </Link>
      </section>
    </MarketingShell>
  );
}
