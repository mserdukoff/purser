# Purser — Full Build Plan

**Product name: Purser**

## 1. Product Definition

**One-liner:** Connect a GitHub repo to Purser, and every merged PR becomes a clean, human-readable changelog entry — automatically classified, summarized, and published — with zero manual writing.

**Who it's for:** Indie developers and small engineering teams (2–15 people) who ship frequently but hate writing release notes, and currently either skip changelogs entirely or maintain them manually in a CHANGELOG.md that goes stale.

**Core value prop:** Turn "I forgot to update the changelog again" into "it's already done, just review and hit publish."

**What it is NOT:** Not a full docs platform, not a project management tool, not trying to replace GitHub Releases — Purser sits on top of them.

**Brand notes:** Navy + gold maritime palette (anchor mark), tagline candidates: "Every merge, logged." / "Your release history, on autopilot."

---

## 2. System Architecture

```
GitHub Repo
   │  (push / PR merged webhook)
   ▼
Purser Webhook Receiver (Next.js API route)
   │  verify signature → enqueue job
   ▼
Job Queue (Upstash Redis + BullMQ)
   │
   ▼
Diff Fetcher (GitHub API) ──► raw diff + commit messages + PR metadata
   │
   ▼
Noise Filter (deterministic rules, NOT AI)
   │  drops: dependency bumps, lint-only, CI config, formatting-only diffs
   ▼
LLM Classification + Summarization (single API call per PR)
   │  → { category, summary, breaking: bool, confidence }
   ▼
Postgres (draft entry, status = "pending_review")
   │
   ▼
Purser Dashboard Review Queue ──► user approves/edits ──► status = "published"
   │
   ▼
Public Purser Page (SSR) + Embeddable Widget (JS snippet) + Slack/Discord push
```

Two things to notice about this architecture: the noise filter runs in plain code *before* the LLM call (saves money, and rules-based filtering is more reliable than asking the model to judge "is this worth mentioning"), and nothing publishes without a human touch by default — this is Purser's biggest trust lever as a solo dev with no support team.

---

## 3. Database Schema

```sql
-- Users (auth via GitHub OAuth, so GitHub is the identity provider)
create table users (
  id uuid primary key default gen_random_uuid(),
  github_id bigint unique not null,
  github_login text not null,
  email text,
  plan text not null default 'free', -- free | pro | team
  stripe_customer_id text,
  created_at timestamptz default now()
);

-- Connected repositories
create table repos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  github_repo_id bigint not null,
  full_name text not null, -- "owner/repo"
  webhook_id bigint, -- GitHub's webhook ID, for management/deletion
  auto_publish boolean default false,
  slack_webhook_url text,
  discord_webhook_url text,
  public_slug text unique, -- for the public Purser page URL
  created_at timestamptz default now(),
  unique(user_id, github_repo_id)
);

-- Individual changelog entries
create table entries (
  id uuid primary key default gen_random_uuid(),
  repo_id uuid references repos(id) on delete cascade,
  pr_number int,
  commit_sha text,
  category text not null, -- feature | fix | breaking | chore | docs
  summary text not null, -- AI-generated, user-editable
  raw_diff_url text, -- link back to GitHub, not stored diff itself
  status text not null default 'pending_review', -- pending_review | published | discarded
  ai_confidence numeric,
  version_tag text, -- optional, if tied to a release
  published_at timestamptz,
  created_at timestamptz default now()
);

-- Webhook event log (debugging + dedup)
create table webhook_events (
  id uuid primary key default gen_random_uuid(),
  repo_id uuid references repos(id) on delete cascade,
  github_delivery_id text unique not null, -- GitHub sends this header; use for idempotency
  event_type text not null,
  processed boolean default false,
  received_at timestamptz default now()
);
```

Key design decision: **don't store the full diff.** Store a link back to GitHub. This keeps the DB small, sidesteps any concern about hosting someone's proprietary code, and GitHub's diff view is already good — Purser isn't trying to replace it.

---

## 4. GitHub App Setup (not OAuth App)

Register Purser as a **GitHub App**, not a plain OAuth App. Reasons:
- Fine-grained permissions (repo contents: read-only, metadata: read-only, pull requests: read-only — no write access needed at all)
- GitHub manages webhook delivery/retries for you
- Higher rate limits than OAuth tokens
- Installable per-repo, not blanket account access — this matters a lot for user trust

**Setup steps:**
1. Register "Purser" in GitHub Developer Settings — set webhook URL, permissions (Contents: Read, Pull requests: Read, Metadata: Read), subscribe to `pull_request` events.
2. Generate a private key for signing JWTs (needed to authenticate as the App, then exchange for an installation token per-repo).
3. Build the "Connect to Purser" flow: user clicks "Connect Repo" → redirected to GitHub's App installation page → picks repos → GitHub redirects back with an `installation_id`.
4. Store `installation_id` per repo, use it to mint short-lived installation access tokens for API calls (these expire hourly — cache and refresh, don't hardcode).

---

## 5. Webhook Handler Flow

```
POST /api/webhooks/github
  1. Read raw body (needed for signature verification — don't parse JSON first)
  2. Verify X-Hub-Signature-256 header against GITHUB_WEBHOOK_SECRET
  3. Check X-GitHub-Delivery header against webhook_events table (idempotency)
     — if seen before, return 200 immediately, do nothing
  4. Filter: only act on pull_request events where action = "closed" AND merged = true
  5. Insert row into webhook_events, enqueue BullMQ job with {repo_id, pr_number}
  6. Return 200 within ~2 seconds (GitHub times out and retries otherwise)
```

The queue matters here — GitHub webhooks expect a fast response, but diff fetching + an LLM call can take several seconds. Never do the heavy work synchronously inside the webhook handler.

---

## 6. Diff Processing & Classification

**Noise filter (runs before any AI call, pure code):**
- Skip if the PR touches only: `package-lock.json`, `yarn.lock`, `*.lock`, `.github/workflows/*`, files matching common lint-config patterns
- Skip if the diff is >95% whitespace/formatting changes (can detect via diffing with whitespace ignored vs. not)
- Skip if PR title matches patterns like `^chore:`, `^ci:`, `^deps:`, `bump.*version` (Dependabot PRs especially)
- Everything else proceeds to classification

**LLM call — one per PR, structured output:**

Prompt should include: PR title, PR description, list of changed files, and the actual diff (truncate very large diffs to the most substantive hunks — added/removed function signatures, not every changed line). Ask for strict JSON:

```json
{
  "category": "feature | fix | breaking | improvement | docs",
  "summary": "One sentence, plain English, no jargon, written for end users not developers",
  "is_breaking": false,
  "confidence": 0.0-1.0
}
```

Set `status = "pending_review"` always if `confidence < 0.7` or `is_breaking = true` — never auto-publish uncertain or breaking-change entries even if the user has auto-publish enabled generally. This is a cheap, important safety rail.

**Cost control:** cache classification results keyed by `commit_sha` — if the same commit somehow triggers two webhook deliveries, don't pay for two LLM calls.

---

## 7. Purser Dashboard (Review Queue)

This is where a solo dev's actual daily product work happens post-launch, so keep it simple:
- List view of pending entries, newest first, grouped by repo
- Inline edit on the summary text
- One-click Approve / Discard / Edit-and-approve
- Bulk-approve for users who trust the AI output (once they've built confidence in it)
- Settings per repo: auto-publish toggle, Slack/Discord webhook URLs, public page slug

---

## 8. Public Purser Page + Widget

- Server-rendered page at `purser.app/c/{public_slug}` (or your chosen domain) — good for SEO, fast, no client JS needed for the basic view
- Grouped by date or version tag, newest first, filterable by category (Feature/Fix/Breaking)
- Embeddable widget: a `<script>` tag customers can drop into their own site/docs, served as a small iframe or shadow-DOM component pulling from a public JSON API endpoint, with a small "Powered by Purser" badge on the free tier
- RSS feed for free — a two-hour feature and developers appreciate it disproportionately

---

## 9. Auth & Billing

- Auth: GitHub OAuth for login (separate from the GitHub App installation, though same provider)
- Billing: Stripe Checkout + Customer Portal (don't build custom billing UI — use their hosted portal for upgrades/cancellations, saves weeks)
- Tiers:
  - **Free**: 1 repo, manual publish only, "Powered by Purser" branding on public page
  - **Purser Pro ($15/mo)**: 1 repo, auto-publish option, custom domain, no branding
  - **Purser Team ($29–39/mo)**: up to 10 repos, Slack/Discord integration, priority classification queue

---

## 10. Notifications

Slack/Discord: simple incoming webhook URL stored per repo, POST a formatted message ("🚢 Purser: 3 new entries published for acme/api") on publish (not on draft creation — nobody wants Slack noise for unreviewed AI output).

---

## 11. Tech Stack (concrete choices)

| Layer | Choice | Why |
|---|---|---|
| Frontend + API | Next.js (App Router) | SSR public pages + API routes in one deploy |
| DB | Neon or Supabase Postgres | Managed, generous free tier, easy migrations |
| Queue | Upstash Redis + BullMQ | Serverless-friendly, scales to zero |
| Auth | GitHub OAuth (NextAuth or Auth.js) | Matches Purser's audience exactly |
| LLM | Claude or GPT via API | Structured JSON output mode |
| Billing | Stripe Checkout + Portal | Least custom code |
| Hosting | Vercel | Zero-config Next.js deploys, generous free tier for MVP |
| Styling | Tailwind + Shadcn | Fast, no design-system decisions to make from scratch |
| Domain | purser.app / purser.dev / purser.io (check availability) | Short, matches brand |

---

## 12. Build Timeline (14 working days, post-validation)

| Days | Focus |
|---|---|
| 1–2 | GitHub App registration ("Purser"), OAuth login, DB schema + migrations |
| 3–4 | Webhook receiver, signature verification, queue setup |
| 5–6 | Diff fetching, noise filter rules, LLM classification pipeline |
| 7 | Dashboard: repo connection flow, review queue UI |
| 8 | Public Purser page (SSR) |
| 9 | Embeddable widget + RSS feed |
| 10 | Stripe integration, plan gating |
| 11 | Slack/Discord notifications |
| 12 | Polish: empty states, error handling, onboarding copy, logo/branding pass |
| 13 | Dogfood on your own repo(s), fix what's broken |
| 14 | Deploy, soft-launch to pre-sale customers from validation phase |

---

## 13. Security Notes

- Always verify webhook signatures — never trust an unsigned payload
- Store GitHub App private key in environment secrets, never in code
- Installation tokens expire hourly — never persist them, only the `installation_id`
- Rate-limit Purser's own public API endpoints (the widget/JSON feed) to prevent abuse
- Don't store raw diffs or code content at rest — link back to GitHub instead (also reduces liability surface if a repo is private/proprietary)

---

## 14. Metrics to Track from Day One

- Time from PR merge → changelog entry drafted (should be seconds to low minutes)
- % of AI-drafted entries published without edits (proxy for classification quality)
- % of entries discarded (proxy for noise-filter miss rate — if high, tighten filters)
- Weekly active repos (not just connected — actually generating entries)

---

## 15. Branding

- **Name:** Purser (locked in)
- **Mark:** navy circular badge with gold anchor, wave lines doubling as water and log-entry lines
- **Voice:** plain, dev-to-dev, no marketing fluff — the product's whole appeal is removing effort, so copy should mirror that (short sentences, concrete verbs: "connect," "review," "publish")
- **Domain check:** verify purser.app / .dev / .io availability and trademark clearance before public launch
