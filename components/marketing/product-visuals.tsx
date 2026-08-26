import Link from "next/link";
import { DEMO_PENDING, DEMO_PUBLISHED, DEMO_REPO } from "@/lib/demo-data";

const CATEGORY: Record<string, string> = {
  feature: "Feature",
  fix: "Fix",
  breaking: "Breaking",
  improvement: "Improvement",
  docs: "Docs",
};

export function QueuePreview() {
  return (
    <div className="border border-border">
      <div className="flex items-baseline justify-between border-b border-border px-4 py-3">
        <p className="text-sm">{DEMO_REPO}</p>
        <p className="text-sm text-muted-foreground">{DEMO_PENDING.length} pending</p>
      </div>
      <ul className="divide-y divide-border">
        {DEMO_PENDING.map((entry) => (
          <li key={entry.id} className="px-4 py-4">
            <p className="text-sm text-muted-foreground">
              {CATEGORY[entry.category]} · #{entry.pr_number} ·{" "}
              {Math.round((entry.ai_confidence ?? 0) * 100)}%
            </p>
            <p className="mt-2 text-sm leading-6">{entry.summary}</p>
            {entry.category === "breaking" && entry.technical_summary ? (
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{entry.technical_summary}</p>
            ) : null}
            <p className="mt-3 text-sm text-muted-foreground">Approve · Discard</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChangelogPreview() {
  return (
    <div className="border border-border">
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm">{DEMO_REPO}</p>
      </div>
      <ul className="divide-y divide-border">
        {DEMO_PUBLISHED.slice(0, 3).map((entry) => (
          <li key={entry.id} className="px-4 py-4">
            <p
              className={
                entry.category === "breaking"
                  ? "text-sm font-medium text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {entry.category === "breaking" ? "Breaking change" : CATEGORY[entry.category]}
            </p>
            <p className="mt-1 text-sm leading-6">{entry.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function KeepSkip() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div>
        <p className="text-sm font-medium">Kept</p>
        <ul className="mt-3 space-y-2 text-sm leading-6">
          <li>Add CSV export for payouts</li>
          <li>Fix duplicate invoice on webhook retry</li>
        </ul>
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">Skipped</p>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
          <li>chore: bump lodash</li>
          <li>ci: tweak lint rules</li>
        </ul>
      </div>
    </div>
  );
}

export function ExploreList() {
  const pages = [
    { href: "/dashboard", title: "Review queue", body: "Approve user and technical drafts." },
    { href: "/demo", title: "Sample changelog", body: "User notes, then switch to technical notes." },
    { href: "/widget", title: "In-app launcher", body: "Unread badge in the corner of the product." },
    { href: "/how-it-works", title: "How it works", body: "Merge, filter, two drafts, Slack, widget." },
  ];

  return (
    <ul className="divide-y divide-border border-y border-border">
      {pages.map((page) => (
        <li key={page.href}>
          <Link href={page.href} className="block py-4 hover:text-muted-foreground">
            <p className="font-medium text-foreground">{page.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{page.body}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
