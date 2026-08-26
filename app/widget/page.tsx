import type { Metadata } from "next";
import Link from "next/link";
import { ChangelogPreview } from "@/components/marketing/product-visuals";
import { MarketingShell } from "@/components/marketing/shell";
import { WidgetDemo } from "@/components/widget-demo";
import { DEMO_SLUG } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "In-app widget",
  description: "A launcher that shows product updates inside your app, plus a docs-site feed.",
};

const LAUNCHER = `<script src="https://purser.dev/widget.js" data-slug="harbor" async></script>`;
const FEED = `<script src="https://purser.dev/widget.js" data-slug="harbor" data-mode="feed" async></script>`;

export default function WidgetPage() {
  return (
    <MarketingShell>
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground">Embed</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">
            Put the update in the product, not on a page nobody opens.
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            The default snippet is a launcher with an unread badge. Use data-mode=&quot;feed&quot; for a
            docs-site list. Free plans include a Purser mark. Pro and Team drop it.
          </p>
          <p className="mt-6 text-sm font-medium">In-app launcher</p>
          <pre className="mt-2 overflow-x-auto border border-border bg-muted p-4 text-sm">
            <code>{LAUNCHER}</code>
          </pre>
          <p className="mt-6 text-sm font-medium">Docs feed</p>
          <pre className="mt-2 overflow-x-auto border border-border bg-muted p-4 text-sm">
            <code>{FEED}</code>
          </pre>
          <Link href="/demo" className="mt-6 inline-block text-sm underline">
            Sample changelog
          </Link>
        </div>
        <div>
          <ChangelogPreview />
          <p className="mt-4 text-sm text-muted-foreground">
            Open the launcher in the corner of this page to try it on sample data.
          </p>
        </div>
      </div>
      <WidgetDemo slug={DEMO_SLUG} />
    </MarketingShell>
  );
}
