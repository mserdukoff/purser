import { NextResponse } from "next/server";
import { getAuthUser, ensureUserProfile } from "@/lib/auth";
import { getInstallationOctokit } from "@/lib/github/app";
import { repoLimit } from "@/lib/plans";
import { uniqueSlug } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { appUrl } from "@/lib/supabase/env";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");

  const authUser = await getAuthUser();
  if (!authUser) {
    const next = `/api/github/setup?${searchParams.toString()}`;
    return NextResponse.redirect(`${appUrl()}/login?next=${encodeURIComponent(next)}`);
  }

  if (!installationId) {
    return NextResponse.redirect(`${appUrl()}/dashboard/repos?error=missing_installation`);
  }

  const profile = await ensureUserProfile(authUser);
  const admin = createAdminClient();
  const octokit = await getInstallationOctokit(Number(installationId));

  const repos: Array<{ id: number; full_name: string }> = [];
  for await (const response of octokit.paginate.iterator(
    octokit.rest.apps.listReposAccessibleToInstallation,
    { per_page: 100 }
  )) {
    for (const repo of response.data) {
      repos.push({ id: repo.id, full_name: repo.full_name });
    }
  }

  const { count } = await admin
    .from("repos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id);

  const remaining = Math.max(0, repoLimit(profile.plan) - (count ?? 0));
  if (remaining === 0 && setupAction !== "update") {
    return NextResponse.redirect(`${appUrl()}/dashboard/repos?error=plan_limit`);
  }

  let added = 0;
  for (const repo of repos) {
    const { data: existing } = await admin
      .from("repos")
      .select("id")
      .eq("user_id", profile.id)
      .eq("github_repo_id", repo.id)
      .maybeSingle();

    if (existing) {
      await admin
        .from("repos")
        .update({ github_installation_id: Number(installationId), full_name: repo.full_name })
        .eq("id", existing.id);
      continue;
    }

    if (added >= remaining) continue;

    const { error } = await admin.from("repos").insert({
      user_id: profile.id,
      github_repo_id: repo.id,
      github_installation_id: Number(installationId),
      full_name: repo.full_name,
      public_slug: uniqueSlug(repo.full_name),
    });

    if (!error) {
      added += 1;
    }
  }

  return NextResponse.redirect(`${appUrl()}/dashboard/repos?connected=${added}`);
}
