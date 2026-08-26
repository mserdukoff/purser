import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/components/marketing/shell";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Setup",
  description: "How to run Purser against your own GitHub repos.",
};

export default function SetupPage() {
  const configured = isSupabaseConfigured();

  return (
    <MarketingShell width="narrow">
      <p className="text-sm text-muted-foreground">Setup</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">See the real product</h1>
      <p className="mt-4 text-base leading-7 text-muted-foreground">
        Marketing pages and the current dashboard use sample pull requests. They look like the
        product, but they are not wired to GitHub until you add credentials.
      </p>

      <section className="mt-12 space-y-3">
        <h2 className="text-lg font-medium">1. Open the app now</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Review, Repos, and Billing all work with sample data. Approve and discard only last until
          you refresh.
        </p>
        <Link href="/dashboard" className="inline-block text-sm underline">
          Open the review queue
        </Link>
      </section>

      <section className="mt-12 space-y-3">
        <h2 className="text-lg font-medium">2. Sign in with your GitHub user</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Copy <code className="text-foreground">.env.example</code> to{" "}
          <code className="text-foreground">.env.local</code>. Create a Supabase project, enable the
          GitHub Auth provider, apply <code className="text-foreground">supabase/migrations/</code>,
          and restart <code className="text-foreground">npm run dev</code>. Then{" "}
          <Link href="/login" className="underline">
            sign in
          </Link>
          . {configured ? "Supabase keys are present in this environment." : "Those keys are not set yet."}
        </p>
      </section>

      <section className="mt-12 space-y-3">
        <h2 className="text-lg font-medium">3. Connect a repo and merge a PR</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Register a GitHub App (read contents, pull requests, metadata; subscribe to{" "}
          <code className="text-foreground">pull_request</code>). Point the webhook at your public
          host, or use a tunnel such as ngrok to <code className="text-foreground">/api/webhooks/github</code>.
          Add <code className="text-foreground">ANTHROPIC_API_KEY</code> so drafts get summaries.
          Locally, if QStash is unset, jobs run after the webhook returns.
        </p>
      </section>

      <p className="mt-12 text-sm leading-6 text-muted-foreground">
        Full env list is in <code className="text-foreground">.env.example</code> and the README.
        Stripe is only required to test upgrades.
      </p>
    </MarketingShell>
  );
}
