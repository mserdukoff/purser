# Purser

Connect a GitHub repo. Every merged PR becomes a changelog entry you review and publish.

## Stack

Next.js App Router, Supabase (Postgres + GitHub OAuth), GitHub App webhooks, Upstash QStash, Anthropic, Stripe Checkout + Customer Portal.

Jobs use QStash instead of BullMQ so the app can deploy on Vercel without a worker process. Locally, if QStash is unset, the webhook handler runs the job with `after()`.

## Setup

1. Create a Supabase project. Enable the GitHub Auth provider (this is a GitHub **OAuth App** used only for login). Add redirect URL `https://<project-ref>.supabase.co/auth/v1/callback` on that OAuth App, and add `http://localhost:3000/auth/callback` plus your production `/auth/callback` to the Supabase redirect allow list.
2. Apply the migration in `supabase/migrations/`.
3. Register a GitHub **App** named Purser. Permissions: Contents read, Pull requests read, Metadata read. Subscribe to `pull_request`. Webhook URL: `https://<host>/api/webhooks/github`. Setup URL: `https://<host>/api/github/setup`. Generate a private key.
4. Create Stripe products **Purser Pro** and **Purser Team** (separate products, not two prices on one product). Copy the monthly price IDs. Webhook: `https://<host>/api/webhooks/stripe` for `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
5. Create an Upstash QStash token (production) and optionally Upstash Redis for public API rate limits.
6. Copy `.env.example` to `.env.local` and fill values.
7. `npm install` then `npm run dev`.

If you charge US or EU customers, enable Stripe Tax and add a registration before turning `automatic_tax` on. This app does not enable automatic tax.

## Scripts

- `npm run dev` — local Next.js
- `npm run build` — production build
- `npm test` — noise filter and webhook signature tests

## Brand

The product mark is `public/logo.svg` (naval sailing ship, navy `#032853`) with gold `#C9A227`.
