import type { EntryRow } from "@/lib/supabase/types";

export const DEMO_SLUG = "harbor";
export const DEMO_REPO = "northwind/atlas";

function entry(
  id: string,
  fields: Pick<EntryRow, "category" | "summary" | "status"> &
    Partial<Omit<EntryRow, "category" | "summary" | "status">>
): EntryRow {
  return {
    id,
    repo_id: "demo-repo",
    pr_number: fields.pr_number ?? null,
    commit_sha: fields.commit_sha ?? null,
    category: fields.category,
    summary: fields.summary,
    technical_summary: fields.technical_summary ?? null,
    raw_diff_url: fields.raw_diff_url ?? `https://github.com/${DEMO_REPO}/pull/${fields.pr_number ?? 1}`,
    status: fields.status,
    ai_confidence: fields.ai_confidence ?? null,
    version_tag: fields.version_tag ?? null,
    published_at: fields.published_at ?? null,
    created_at: fields.created_at ?? "2026-08-12T14:00:00.000Z",
  };
}

export const DEMO_PUBLISHED: EntryRow[] = [
  entry("pub-1", {
    category: "feature",
    summary: "Checkout sessions now support delayed capture, so you can authorize a card and collect later.",
    technical_summary:
      "Added `capture_method=manual` on Checkout Session create. Capture via `POST /v1/checkout/sessions/{id}/capture`.",
    status: "published",
    pr_number: 184,
    version_tag: "v2.4.0",
    published_at: "2026-08-20T16:00:00.000Z",
    created_at: "2026-08-20T15:40:00.000Z",
    ai_confidence: 0.93,
  }),
  entry("pub-2", {
    category: "fix",
    summary: "Webhook retries no longer create duplicate invoices when Stripe delivers the same event twice.",
    technical_summary:
      "Idempotency key is now `stripe_event.id`. Duplicate `invoice.paid` deliveries return the existing invoice row.",
    status: "published",
    pr_number: 181,
    version_tag: "v2.4.0",
    published_at: "2026-08-20T16:00:00.000Z",
    created_at: "2026-08-19T11:10:00.000Z",
    ai_confidence: 0.88,
  }),
  entry("pub-3", {
    category: "breaking",
    summary: "`POST /v1/orders` now requires an Idempotency-Key header. Requests without one return 400.",
    technical_summary:
      "Breaking: `POST /v1/orders` rejects missing `Idempotency-Key` with 400 `idempotency_required`. Clients must send a unique key per create.",
    status: "published",
    pr_number: 176,
    version_tag: "v2.4.0",
    published_at: "2026-08-20T16:00:00.000Z",
    created_at: "2026-08-18T09:22:00.000Z",
    ai_confidence: 0.91,
  }),
  entry("pub-4", {
    category: "improvement",
    summary: "The dashboard list view loads about 40% faster by paging payouts instead of fetching the full history.",
    technical_summary: "Payouts list now uses cursor pagination (`limit`, `starting_after`) instead of an unbounded select.",
    status: "published",
    pr_number: 169,
    version_tag: "v2.3.1",
    published_at: "2026-08-08T18:12:00.000Z",
    created_at: "2026-08-08T17:50:00.000Z",
    ai_confidence: 0.84,
  }),
  entry("pub-5", {
    category: "docs",
    summary: "Added a Go SDK quickstart covering auth, orders, and webhook verification.",
    technical_summary: "New docs page only. No API signature changes.",
    status: "published",
    pr_number: 164,
    version_tag: "v2.3.1",
    published_at: "2026-08-06T13:00:00.000Z",
    created_at: "2026-08-06T12:40:00.000Z",
    ai_confidence: 0.79,
  }),
  entry("pub-6", {
    category: "fix",
    summary: "Scheduled reports now respect the workspace timezone instead of always using UTC.",
    technical_summary: "Cron evaluator reads `workspaces.timezone`. Existing UTC schedules are unchanged until the workspace tz is set.",
    status: "published",
    pr_number: 158,
    published_at: "2026-07-29T10:04:00.000Z",
    created_at: "2026-07-29T09:50:00.000Z",
    ai_confidence: 0.86,
  }),
];

export const DEMO_PENDING: EntryRow[] = [
  entry("pend-1", {
    category: "feature",
    summary: "CSV export for payout history, including fees, net amount, and destination bank last four.",
    technical_summary: "New `GET /v1/payouts/export` returns CSV. Columns: id, amount, fee, net, bank_last4, created_at.",
    status: "pending_review",
    pr_number: 192,
    ai_confidence: 0.92,
    created_at: "2026-08-26T12:04:00.000Z",
  }),
  entry("pend-2", {
    category: "fix",
    summary: "Failed webhook deliveries now surface the HTTP status on the event row instead of a generic error.",
    technical_summary: "`webhook_events.last_status` stores the response code. UI reads that column instead of a generic `failed` flag.",
    status: "pending_review",
    pr_number: 190,
    ai_confidence: 0.81,
    created_at: "2026-08-26T09:18:00.000Z",
  }),
  entry("pend-3", {
    category: "breaking",
    summary: "Removed the legacy `sku` query param from `/v1/catalog`. Use `product_id` instead.",
    technical_summary:
      "Breaking: `GET /v1/catalog?sku=` returns 400. Use `product_id`. The `sku` column remains on products for now.",
    status: "pending_review",
    pr_number: 188,
    ai_confidence: 0.64,
    created_at: "2026-08-25T21:40:00.000Z",
  }),
];

export const EXPLORE_PAGES = [
  {
    href: "/how-it-works",
    title: "How it works",
    body: "Follow a merged PR through two drafts, Slack, and the in-app launcher.",
  },
  {
    href: "/demo",
    title: "Sample changelog",
    body: "User notes for northwind/atlas, plus a technical notes view.",
  },
  {
    href: "/demo/review",
    title: "Review queue",
    body: "Approve, edit, or discard sample drafts the way you would in the dashboard.",
  },
  {
    href: "/widget",
    title: "In-app widget",
    body: "Launcher with unread state, plus a docs-site feed snippet.",
  },
  {
    href: "/product",
    title: "What you get",
    body: "Two audiences, Slack, launcher, RSS, and plan limits in one place.",
  },
  {
    href: "/faq",
    title: "FAQ",
    body: "Read-only GitHub App, skipped PRs, Slack, and when something auto-publishes.",
  },
] as const;
