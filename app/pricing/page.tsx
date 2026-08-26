import type { Metadata } from "next";
import Link from "next/link";
import { getSignedIn, MarketingShell } from "@/components/marketing/shell";
import { buttonVariants } from "@/components/ui/button";
import { PLAN_LIMITS } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Start free with Slack. Upgrade for technical notes and an unbranded in-app widget.",
};

const TIERS = [
  {
    plan: "free" as const,
    blurb: "One repo. User notes. Basic Slack (title and link). Branded launcher.",
    cta: "Start free",
    href: "/login",
  },
  {
    plan: "pro" as const,
    blurb: "User and technical notes, auto-publish, unbranded launcher, Slack with the full user note.",
    cta: "Upgrade to Pro",
    href: "/dashboard/billing",
  },
  {
    plan: "team" as const,
    blurb: "Up to 10 repos. Discord. Same multi-audience generation and widget.",
    cta: "Upgrade to Team",
    href: "/dashboard/billing",
  },
];

export default async function PricingPage() {
  const signedIn = await getSignedIn();

  return (
    <MarketingShell>
      <h1 className="text-3xl font-medium tracking-tight">Pricing</h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
        Slack is the habit. Paid unlocks two audiences and a launcher that looks like yours.
      </p>
      <div className="mt-12 divide-y divide-border border-y border-border">
        {TIERS.map((tier) => (
          <div key={tier.plan} className="grid gap-4 py-8 sm:grid-cols-[8rem_1fr_auto] sm:items-baseline">
            <p className="font-medium">{PLAN_LIMITS[tier.plan].label}</p>
            <p className="text-sm leading-6 text-muted-foreground">{tier.blurb}</p>
            <div className="sm:text-right">
              <p className="text-lg font-medium">{PLAN_LIMITS[tier.plan].price}</p>
              <Link
                href={signedIn ? tier.href : "/login"}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}
              >
                {tier.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </MarketingShell>
  );
}
