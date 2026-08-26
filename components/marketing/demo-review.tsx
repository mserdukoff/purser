"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DEMO_PENDING } from "@/lib/demo-data";
import type { EntryRow } from "@/lib/supabase/types";

const CATEGORY_LABEL: Record<string, string> = {
  feature: "Feature",
  fix: "Fix",
  breaking: "Breaking",
};

export function DemoReviewQueue() {
  const [pending, setPending] = useState<EntryRow[]>(DEMO_PENDING);
  const [published, setPublished] = useState<EntryRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const publishedCount = published.length;
  const remaining = pending.length;

  const headline = useMemo(() => {
    if (remaining === 0 && publishedCount === 0) {
      return "Queue is empty. Refresh the page to reset the sample drafts.";
    }
    if (remaining === 0) {
      return "All sample drafts are handled. Refresh to try again.";
    }
    return `${remaining} pending · sample data, nothing is saved`;
  }, [remaining, publishedCount]);

  function summaryFor(entry: EntryRow) {
    return drafts[entry.id] ?? entry.summary;
  }

  function approve(id: string) {
    const entry = pending.find((item) => item.id === id);
    if (!entry) return;
    setPending((list) => list.filter((item) => item.id !== id));
    setPublished((list) => [
      {
        ...entry,
        summary: summaryFor(entry),
        status: "published",
        published_at: new Date().toISOString(),
      },
      ...list,
    ]);
  }

  function discard(id: string) {
    setPending((list) => list.filter((item) => item.id !== id));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{headline}</p>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => {
              setPending(DEMO_PENDING);
              setPublished([]);
              setDrafts({});
            }}
          >
            Reset demo
          </Button>
        </div>
        {pending.map((entry) => (
          <article key={entry.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant={entry.category === "breaking" ? "destructive" : "secondary"}>
                {CATEGORY_LABEL[entry.category] ?? entry.category}
              </Badge>
              <span className="text-xs text-muted-foreground">PR #{entry.pr_number}</span>
              {entry.ai_confidence != null ? (
                <span className="text-xs text-muted-foreground">
                  {Math.round(entry.ai_confidence * 100)}% confidence
                </span>
              ) : null}
            </div>
            <Textarea
              value={summaryFor(entry)}
              onChange={(event) =>
                setDrafts((current) => ({ ...current, [entry.id]: event.target.value }))
              }
              rows={3}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" type="button" onClick={() => approve(entry.id)}>
                Approve
              </Button>
              <Button size="sm" variant="outline" type="button" onClick={() => discard(entry.id)}>
                Discard
              </Button>
            </div>
          </article>
        ))}
      </div>
      <aside className="space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Published this session
        </h2>
        {published.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-foreground/10">
            Approve a draft and it will show up here, the same way it would on your public page.
          </p>
        ) : (
          published.map((entry) => (
            <div key={entry.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <Badge variant={entry.category === "breaking" ? "destructive" : "secondary"}>
                {CATEGORY_LABEL[entry.category] ?? entry.category}
              </Badge>
              <p className="mt-2 text-sm">{entry.summary}</p>
            </div>
          ))
        )}
        <Link href="/demo" className="inline-block text-sm font-medium text-navy underline">
          See the finished sample changelog
        </Link>
      </aside>
    </div>
  );
}
