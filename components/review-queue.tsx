"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { bulkApprove, setEntryStatus } from "@/app/actions/entries";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { canUseTechnical } from "@/lib/plans";
import type { EntryCategory, EntryRow, Plan, RepoRow } from "@/lib/supabase/types";

const CATEGORY_LABEL: Record<EntryCategory, string> = {
  feature: "Feature",
  fix: "Fix",
  breaking: "Breaking",
  improvement: "Improvement",
  docs: "Docs",
  chore: "Chore",
};

export function ReviewQueue({
  entries,
  repos,
  plan,
  preview = false,
}: {
  entries: EntryRow[];
  repos: RepoRow[];
  plan: Plan;
  preview?: boolean;
}) {
  const repoMap = useMemo(
    () => Object.fromEntries(repos.map((repo) => [repo.id, repo])),
    [repos]
  );
  const [localEntries, setLocalEntries] = useState(entries);
  const [selected, setSelected] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [technicalDrafts, setTechnicalDrafts] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const visible = preview ? localEntries : entries;
  const technicalEnabled = canUseTechnical(plan);

  const grouped = useMemo(() => {
    const groups = new Map<string, EntryRow[]>();
    for (const entry of visible) {
      const list = groups.get(entry.repo_id) ?? [];
      list.push(entry);
      groups.set(entry.repo_id, list);
    }
    return groups;
  }, [visible]);

  function fieldsFor(entry: EntryRow) {
    return {
      summary: drafts[entry.id] ?? entry.summary,
      technicalSummary: technicalDrafts[entry.id] ?? entry.technical_summary ?? "",
    };
  }

  function finish(ids: string[]) {
    if (preview) {
      setLocalEntries((current) => current.filter((entry) => !ids.includes(entry.id)));
      setSelected([]);
      toast.success("Updated in this session");
      return;
    }
    startTransition(async () => {
      if (ids.length > 1) {
        const result = await bulkApprove(ids);
        if ("error" in result && result.error) toast.error(result.error);
        else {
          toast.success("Updated");
          setSelected([]);
        }
        return;
      }
      const entry = visible.find((item) => item.id === ids[0]);
      if (!entry) return;
      const result = await setEntryStatus(entry.id, "published", fieldsFor(entry));
      if ("error" in result && result.error) toast.error(result.error);
      else {
        toast.success("Updated");
        setSelected([]);
      }
    });
  }

  function discard(id: string) {
    if (preview) {
      setLocalEntries((current) => current.filter((entry) => entry.id !== id));
      toast.success("Discarded in this session");
      return;
    }
    startTransition(async () => {
      const result = await setEntryStatus(id, "discarded");
      if ("error" in result && result.error) toast.error(result.error);
      else toast.success("Updated");
    });
  }

  if (visible.length === 0) {
    return (
      <div className="border-t border-border py-12">
        <h2 className="text-base font-medium">Nothing to review</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Merged pull requests land here after Purser filters noise and drafts a summary.
        </p>
        <Link href="/dashboard/repos" className="mt-4 inline-block text-sm underline">
          Connect a repo
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{visible.length} pending</p>
        <Button
          disabled={selected.length === 0 || pending}
          onClick={() => finish(selected)}
        >
          Approve selected ({selected.length})
        </Button>
      </div>
      {[...grouped.entries()].map(([repoId, repoEntries]) => {
        const repo = repoMap[repoId];
        return (
          <section key={repoId}>
            <h2 className="mb-1 text-sm text-muted-foreground">{repo?.full_name ?? "Unknown repo"}</h2>
            <ul className="divide-y divide-border border-y border-border">
              {repoEntries.map((entry) => (
                <li key={entry.id} className="py-5">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      className="mt-1"
                      checked={selected.includes(entry.id)}
                      onCheckedChange={(checked) => {
                        setSelected((current) =>
                          checked
                            ? [...current, entry.id]
                            : current.filter((id) => id !== entry.id)
                        );
                      }}
                    />
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                        <span
                          className={
                            entry.category === "breaking"
                              ? "font-medium text-destructive"
                              : "text-muted-foreground"
                          }
                        >
                          {CATEGORY_LABEL[entry.category]}
                        </span>
                        {entry.pr_number ? (
                          <span className="text-muted-foreground">#{entry.pr_number}</span>
                        ) : null}
                        {entry.ai_confidence != null ? (
                          <span className="text-muted-foreground">
                            {Math.round(Number(entry.ai_confidence) * 100)}%
                          </span>
                        ) : null}
                      </div>
                      {entry.category === "breaking" ? (
                        <p className="border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                          Breaking change. This will not auto-publish.
                        </p>
                      ) : null}
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">User note</p>
                        <Textarea
                          value={drafts[entry.id] ?? entry.summary}
                          onChange={(event) =>
                            setDrafts((current) => ({ ...current, [entry.id]: event.target.value }))
                          }
                          rows={2}
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Technical note</p>
                        {technicalEnabled ? (
                          <Textarea
                            value={
                              technicalDrafts[entry.id] ?? entry.technical_summary ?? ""
                            }
                            onChange={(event) =>
                              setTechnicalDrafts((current) => ({
                                ...current,
                                [entry.id]: event.target.value,
                              }))
                            }
                            rows={3}
                          />
                        ) : (
                          <div className="border border-border bg-muted/40 px-3 py-2">
                            <p className="text-sm leading-6 text-muted-foreground">
                              {entry.technical_summary || "Drafted on publish. Upgrade to edit and ship it."}
                            </p>
                            <Link href="/pricing" className="mt-2 inline-block text-xs underline">
                              Technical notes are on Pro
                            </Link>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          disabled={pending}
                          onClick={() =>
                            preview
                              ? finish([entry.id])
                              : startTransition(async () => {
                                  const result = await setEntryStatus(
                                    entry.id,
                                    "published",
                                    fieldsFor(entry)
                                  );
                                  if ("error" in result && result.error) toast.error(result.error);
                                  else toast.success("Published");
                                })
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={pending}
                          onClick={() => discard(entry.id)}
                        >
                          Discard
                        </Button>
                        {entry.raw_diff_url ? (
                          <a
                            href={entry.raw_diff_url}
                            className="text-sm text-muted-foreground underline"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Pull request
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
