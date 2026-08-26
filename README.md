<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo-on-dark.svg" />
    <img src="public/logo.svg" alt="Purser" width="92" />
  </picture>
</p>

<h1 align="center">Purser</h1>

<p align="center">
  <strong>Every merge, logged.</strong>
</p>

<p align="center">
  Automated Slack and in-app release updates for GitHub.<br />
  User notes for customers. Technical notes for developers.<br />
  Read-only GitHub access. Diffs are never stored.
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> ·
  <a href="#stack">Stack</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#plans">Plans</a>
</p>

---

Connect a repository. Purser turns each merged pull request into a changelog draft you review, then pushes the update to Slack and an in-app launcher — not only a page nobody visits.

## How it works

1. **Merge.** A read-only GitHub App hears a pull request land on the default branch. Purser never writes to the repo.
2. **Filter.** Dependency bumps, CI config, and formatting-only diffs are dropped *before* any model call.
3. **Draft.** One Claude call writes a customer-facing note and a technical note, plus a category and confidence score. Breaking changes wait for a person.
4. **Push.** Approve once. Slack gets the user note. The in-app widget lights up. A public page, RSS feed, and JSON API remain if you still want a URL.

Technical notes live at `/c/{slug}/dev` on Pro and Team.

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router) |
| Database & auth | Supabase Postgres + GitHub OAuth |
| Git | GitHub App webhooks (Contents, PRs, Metadata: read) |
| Jobs | Upstash QStash (or `after()` locally) |
| Model | Anthropic |
| Billing | Stripe Checkout + Customer Portal |

Jobs use QStash so the app can deploy on Vercel without a worker process. Locally, if QStash is unset, the webhook handler runs the job with `after()`.

## Getting started

```bash
cp .env.example .env.local
npm install
npm run dev
```

Without credentials, marketing pages and the dashboard run on sample data.

### 1. Supabase

Create a project and enable the GitHub Auth provider (a GitHub **OAuth App**, used only for login).

- OAuth App callback: `https://<project-ref>.supabase.co/auth/v1/callback`
- Supabase redirect allow list: `http://localhost:3000/auth/callback` and your production `/auth/callback`

Apply migrations in `supabase/migrations/`.

### 2. GitHub App

Register an app named **Purser**.

- **Permissions:** Contents read, Pull requests read, Metadata read
- **Events:** `pull_request`
- **Webhook:** `https://<host>/api/webhooks/github`
- **Setup URL:** `https://<host>/api/github/setup`

Generate a private key. Store only the `installation_id` — installation tokens are minted per request and expire.

### 3. Stripe

Create separate products **Purser Pro** and **Purser Team**. Copy the monthly price IDs.

Webhook: `https://<host>/api/webhooks/stripe`

Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.

This app does not enable Stripe Tax. If you charge US or EU customers, add a registration before turning `automatic_tax` on.

### 4. Everything else

- Upstash QStash token (production)
- Optional Upstash Redis for public API rate limits
- `ANTHROPIC_API_KEY`

Fill `.env.local` from `.env.example`.

## Scripts

| Command | |
| --- | --- |
| `npm run dev` | Local Next.js |
| `npm run build` | Production build |
| `npm test` | Noise filter, classification parser, notify copy, webhook signatures |

## Plans

| | Price | What you get |
| --- | --- | --- |
| **Free** | $0 | 1 repo, user notes, basic Slack, branded launcher |
| **Pro** | $15/mo | User + technical notes, auto-publish, unbranded launcher, full Slack copy |
| **Team** | $29/mo | Up to 10 repos, Discord, same multi-audience push |

Nothing publishes without review unless auto-publish is on, confidence is high, and the change is not breaking.

## Widget

In-app launcher (unread badge, last published notes):

```html
<script src="https://<host>/widget.js" data-slug="your-slug" async></script>
```

Docs-site feed (embedded list):

```html
<script src="https://<host>/widget.js" data-slug="your-slug" data-mode="feed" async></script>
```
