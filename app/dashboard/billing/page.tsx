import { getDashboardSession } from "@/lib/dashboard-session";
import { PLAN_LIMITS } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function BillingPage() {
  const { user, preview } = await getDashboardSession();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Billing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Current plan: {PLAN_LIMITS[user.plan].label}
        </p>
        <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
          Free includes basic Slack. Pro adds technical notes, auto-publish, and an unbranded
          launcher. Team adds more repos and Discord.
        </p>
      </div>
      <p className="max-w-lg text-sm leading-6 text-muted-foreground">
        Checkout and the customer portal are hosted by Stripe. Cancel or change plans there.
      </p>
      {preview ? (
        <p className="text-sm">
          Stripe is not connected in preview.{" "}
          <Link href="/setup" className="underline">
            See setup
          </Link>
        </p>
      ) : user.plan === "free" ? (
        <div className="flex flex-wrap gap-3">
          <form action="/api/stripe/checkout" method="POST">
            <input type="hidden" name="plan" value="pro" />
            <Button type="submit">Upgrade to Pro — $15/mo</Button>
          </form>
          <form action="/api/stripe/checkout" method="POST">
            <input type="hidden" name="plan" value="team" />
            <Button type="submit" variant="outline">
              Upgrade to Team — $29/mo
            </Button>
          </form>
        </div>
      ) : (
        <form action="/api/stripe/portal" method="POST">
          <Button type="submit">Manage billing</Button>
        </form>
      )}
    </div>
  );
}
