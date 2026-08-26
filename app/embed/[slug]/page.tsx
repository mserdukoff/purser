import { ChangelogList } from "@/components/changelog";
import { PoweredBy } from "@/components/powered-by";
import { showBranding } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Plan } from "@/lib/supabase/types";
import { notFound } from "next/navigation";

export default async function EmbedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = createAdminClient();
  const { data: repo } = await admin
    .from("repos")
    .select("id, full_name, public_slug, user_id")
    .eq("public_slug", slug)
    .maybeSingle();
  if (!repo) notFound();

  const { data: owner } = await admin.from("users").select("plan").eq("id", repo.user_id).single();
  const { data: entries } = await admin
    .from("entries")
    .select("*")
    .eq("repo_id", repo.id)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(20);

  return (
    <div className="bg-transparent p-3">
      <p className="mb-3 text-sm text-muted-foreground">{repo.full_name}</p>
      <ChangelogList entries={entries ?? []} slug={slug} />
      {showBranding((owner?.plan ?? "free") as Plan) ? <PoweredBy /> : null}
    </div>
  );
}
