import type { Metadata } from "next";
import Link from "next/link";
import { ChangelogList } from "@/components/changelog";
import { MarketingShell } from "@/components/marketing/shell";
import { DEMO_PUBLISHED, DEMO_REPO, DEMO_SLUG } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Sample technical notes",
  description: "Developer-facing changelog copy for the northwind/atlas sample.",
};

export default async function DemoTechnicalPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  return (
    <MarketingShell width="narrow">
      <p className="text-sm text-muted-foreground">
        Sample technical notes for {DEMO_REPO}.
      </p>
      <header className="mt-8 mb-10">
        <h1 className="text-3xl font-medium tracking-tight">{DEMO_REPO}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Technical notes.{" "}
          <Link href="/demo" className="underline">
            User notes
          </Link>
        </p>
      </header>
      <ChangelogList
        entries={DEMO_PUBLISHED}
        activeCategory={category}
        slug={DEMO_SLUG}
        basePath="/demo/dev"
        audience="technical"
      />
    </MarketingShell>
  );
}
