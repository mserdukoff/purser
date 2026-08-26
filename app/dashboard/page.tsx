import { ReviewQueue } from "@/components/review-queue";
import { getDashboardSession } from "@/lib/dashboard-session";
import { PREVIEW_ENTRIES, PREVIEW_PENDING, PREVIEW_REPO } from "@/lib/preview";
import { createClient } from "@/lib/supabase/server";
import type { EntryRow, RepoRow } from "@/lib/supabase/types";

function QueueStats({ entries }: { entries: EntryRow[] }) {
  const pending = entries.filter((entry) => entry.status === "pending_review").length;
  const published = entries.filter((entry) => entry.status === "published").length;
  const discarded = entries.filter((entry) => entry.status === "discarded").length;

  return (
    <p className="text-sm text-muted-foreground">
      {pending} pending · {published} published · {discarded} discarded
    </p>
  );
}

export default async function DashboardPage() {
  const { user, preview } = await getDashboardSession();

  let repos: RepoRow[] = [];
  let entries: EntryRow[] = [];

  if (preview) {
    repos = [PREVIEW_REPO];
    entries = PREVIEW_ENTRIES;
  } else {
    const supabase = await createClient();
    const { data: repoRows } = await supabase
      .from("repos")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    repos = repoRows ?? [];
    const repoIds = repos.map((repo) => repo.id);
    const { data: allEntries } = repoIds.length
      ? await supabase
          .from("entries")
          .select("*")
          .in("repo_id", repoIds)
          .order("created_at", { ascending: false })
      : { data: [] };
    entries = allEntries ?? [];
  }

  const pending = entries.filter((entry) => entry.status === "pending_review");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Review</h1>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Edit the user note and technical note, then approve. Discard noise the filter missed.
        </p>
        <div className="mt-3">
          <QueueStats entries={entries} />
        </div>
      </div>
      <ReviewQueue entries={pending} repos={repos} plan={user.plan} preview={preview} />
    </div>
  );
}
