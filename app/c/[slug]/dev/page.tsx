import { notFound } from "next/navigation";
import { ChangelogList } from "@/components/changelog";
import { PoweredBy } from "@/components/powered-by";
import { canUseTechnical, showBranding } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Plan } from "@/lib/supabase/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `${slug} technical notes` };
}

export default async function TechnicalChangelogPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { slug } = await params;
  const { category } = await searchParams;

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    notFound();
  }

  const { data: repo } = await admin
    .from("repos")
    .select("id, full_name, public_slug, user_id")
    .eq("public_slug", slug)
    .maybeSingle();

  if (!repo) notFound();

  const { data: owner } = await admin.from("users").select("plan").eq("id", repo.user_id).single();
  const plan = (owner?.plan ?? "free") as Plan;
  if (!canUseTechnical(plan)) notFound();

  const { data: entries } = await admin
    .from("entries")
    .select("*")
    .eq("repo_id", repo.id)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return (
    <div className="mx-auto min-h-full w-full max-w-2xl px-4 py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-medium tracking-tight">{repo.full_name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Technical notes.{" "}
          <a href={`/c/${slug}`} className="underline">
            User notes
          </a>
        </p>
      </header>
      <ChangelogList
        entries={entries ?? []}
        activeCategory={category}
        slug={slug}
        basePath={`/c/${slug}/dev`}
        audience="technical"
      />
      {showBranding(plan) ? <PoweredBy /> : null}
    </div>
  );
}
