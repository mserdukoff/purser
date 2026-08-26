import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/rate-limit";
import { showBranding } from "@/lib/plans";
import { DEMO_PUBLISHED, DEMO_REPO, DEMO_SLUG } from "@/lib/demo-data";
import type { Plan } from "@/lib/supabase/types";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET",
};

function demoFeed() {
  return NextResponse.json(
    {
      repo: { full_name: DEMO_REPO, public_slug: DEMO_SLUG },
      branding: true,
      entries: DEMO_PUBLISHED.map((entry) => ({
        id: entry.id,
        category: entry.category,
        summary: entry.summary,
        version_tag: entry.version_tag,
        published_at: entry.published_at,
        created_at: entry.created_at,
      })),
    },
    { headers: { ...CORS, "Cache-Control": "public, s-maxage=60" } }
  );
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "anon";
  if (!(await rateLimit(`public:${ip}`))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: CORS });
  }

  const { slug } = await context.params;

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    if (slug === DEMO_SLUG) return demoFeed();
    return NextResponse.json({ error: "Not found" }, { status: 404, headers: CORS });
  }

  const { data: repo } = await admin
    .from("repos")
    .select("id, full_name, public_slug, user_id")
    .eq("public_slug", slug)
    .maybeSingle();

  if (!repo) {
    if (slug === DEMO_SLUG) return demoFeed();
    return NextResponse.json({ error: "Not found" }, { status: 404, headers: CORS });
  }

  const { data: owner } = await admin.from("users").select("plan").eq("id", repo.user_id).single();
  const { data: entries } = await admin
    .from("entries")
    .select("id, category, summary, version_tag, published_at, created_at")
    .eq("repo_id", repo.id)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(50);

  return NextResponse.json(
    {
      repo: { full_name: repo.full_name, public_slug: repo.public_slug },
      branding: showBranding((owner?.plan ?? "free") as Plan),
      entries: entries ?? [],
    },
    { headers: { ...CORS, "Cache-Control": "public, s-maxage=60" } }
  );
}
