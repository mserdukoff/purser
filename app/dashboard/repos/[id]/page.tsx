import { notFound } from "next/navigation";
import { RepoSettingsForm } from "@/components/repo-settings";
import { getDashboardSession } from "@/lib/dashboard-session";
import { PREVIEW_REPO } from "@/lib/preview";
import { createClient } from "@/lib/supabase/server";
import { appUrl } from "@/lib/supabase/env";

export default async function RepoSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user, preview } = await getDashboardSession();
  const { id } = await params;

  const repo = preview
    ? id === PREVIEW_REPO.id
      ? PREVIEW_REPO
      : null
    : (
        await (await createClient())
          .from("repos")
          .select("*")
          .eq("id", id)
          .eq("user_id", user.id)
          .maybeSingle()
      ).data;

  if (!repo) notFound();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">{repo.full_name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Repo settings</p>
      </div>
      <RepoSettingsForm repo={repo} plan={user.plan} origin={appUrl()} preview={preview} />
    </div>
  );
}
