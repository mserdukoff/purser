import type { Metadata } from "next";
import Link from "next/link";
import { ChangelogList } from "@/components/changelog";
import { MarketingShell } from "@/components/marketing/shell";
import { DEMO_PUBLISHED, DEMO_REPO, DEMO_SLUG } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Sample changelog",
  description: "A sample Purser public page for northwind/atlas.",
};

export default async function DemoChangelogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  return (
    <MarketingShell width="narrow">
      <p className="text-sm text-muted-foreground">
        Sample data for {DEMO_REPO}.{" "}
        <Link href="/dashboard" className="text-foreground underline">
          Open the review queue
        </Link>
      </p>
      <header className="mt-8 mb-10">
        <h1 className="text-3xl font-medium tracking-tight">{DEMO_REPO}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          User notes.{" "}
          <Link href="/demo/dev" className="underline">
            Technical notes
          </Link>
        </p>
      </header>
      <ChangelogList
        entries={DEMO_PUBLISHED}
        activeCategory={category}
        slug={DEMO_SLUG}
        basePath="/demo"
      />
    </MarketingShell>
  );
}
