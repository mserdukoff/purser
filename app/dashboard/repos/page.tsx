import Link from "next/link";
import { getDashboardSession } from "@/lib/dashboard-session";
import { githubInstallUrl } from "@/lib/github/app";
import { PLAN_LIMITS, repoLimit } from "@/lib/plans";
import { PREVIEW_REPO } from "@/lib/preview";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RepoRow } from "@/lib/supabase/types";

export default async function ReposPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; connected?: string }>;
}) {
  const { user, preview } = await getDashboardSession();
  const params = await searchParams;

  let repos: RepoRow[] = [];
  if (preview) {
    repos = [PREVIEW_REPO];
  } else {
    const supabase = await createClient();
    const { data } = await supabase
      .from("repos")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    repos = data ?? [];
  }

  const used = repos.length;
  const limit = repoLimit(user.plan);
  const canConnect = !preview && used < limit;
  let installHref = "/setup";
  if (!preview) {
    try {
      installHref = githubInstallUrl(user.id);
    } catch {
      installHref = "/dashboard/repos?error=github_app";
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Repos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {used} of {limit} on {PLAN_LIMITS[user.plan].label}
          </p>
        </div>
        {canConnect ? (
          <a href={installHref} className={cn(buttonVariants())}>
            Connect repo
          </a>
        ) : preview ? (
          <Link href="/setup" className={cn(buttonVariants({ variant: "outline" }))}>
            Connect GitHub
          </Link>
        ) : (
          <Link href="/dashboard/billing" className={cn(buttonVariants({ variant: "outline" }))}>
            Upgrade for more
          </Link>
        )}
      </div>
      {params.error === "plan_limit" ? (
        <p className="text-sm text-destructive">Plan limit reached. Upgrade to connect more repos.</p>
      ) : null}
      {params.error === "github_app" ? (
        <p className="text-sm text-destructive">Set GITHUB_APP_SLUG to enable the connect flow.</p>
      ) : null}
      {params.connected ? (
        <p className="text-sm">Connected {params.connected} repo(s).</p>
      ) : null}
      <ul className="divide-y divide-border border-y border-border">
        {repos.map((repo) => (
          <li key={repo.id} className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="font-medium">{repo.full_name}</p>
              <p className="text-sm text-muted-foreground">/c/{repo.public_slug}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <Link href={preview ? "/demo" : `/c/${repo.public_slug}`} className="text-muted-foreground hover:text-foreground">
                Changelog
              </Link>
              <Link href={`/dashboard/repos/${repo.id}`} className="text-muted-foreground hover:text-foreground">
                Settings
              </Link>
            </div>
          </li>
        ))}
      </ul>
      {used === 0 ? (
        <p className="text-sm leading-6 text-muted-foreground">
          Install the Purser GitHub App on a repo. Merged PRs then land in Review.
        </p>
      ) : null}
    </div>
  );
}
