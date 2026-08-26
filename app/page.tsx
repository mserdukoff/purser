import Link from "next/link";
import { ExploreList, QueuePreview } from "@/components/marketing/product-visuals";
import { MarketingShell } from "@/components/marketing/shell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <MarketingShell>
      <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-sm text-muted-foreground">Every merge, logged.</p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-balance sm:text-[2.75rem] sm:leading-[1.15]">
            Automated Slack and in-app release updates for GitHub.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
            User notes for customers. Technical notes for developers. Read-only GitHub access.
            Competitors host a page. Purser puts the update in Slack and in the product.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              Open the app
            </Link>
            <Link href="/setup" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              Use your own repos
            </Link>
          </div>
        </div>
        <QueuePreview />
      </div>

      <section className="mt-24">
        <h2 className="text-lg font-medium">From merge to Slack</h2>
        <ol className="mt-6 max-w-xl space-y-5 text-sm leading-6">
          <li>
            <span className="font-medium">Merge.</span>{" "}
            <span className="text-muted-foreground">
              The GitHub App hears a pull request land. Contents, pull requests, and metadata are
              read-only. Purser never writes to the repo.
            </span>
          </li>
          <li>
            <span className="font-medium">Filter.</span>{" "}
            <span className="text-muted-foreground">
              Deps, CI, and formatting diffs are dropped before any model call. Diffs are not stored.
            </span>
          </li>
          <li>
            <span className="font-medium">Draft.</span>{" "}
            <span className="text-muted-foreground">
              One call writes a user note and a technical note. Breaking changes wait for review.
            </span>
          </li>
          <li>
            <span className="font-medium">Push.</span>{" "}
            <span className="text-muted-foreground">
              Approve once. Slack gets the user note. The in-app launcher lights up. A public page
              and RSS still exist if you want them.
            </span>
          </li>
        </ol>
        <Link href="/how-it-works" className="mt-6 inline-block text-sm underline">
          Full walkthrough
        </Link>
      </section>

      <section className="mt-24">
        <h2 className="mb-6 text-lg font-medium">Look around</h2>
        <ExploreList />
      </section>
    </MarketingShell>
  );
}
