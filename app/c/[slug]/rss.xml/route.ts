import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const admin = createAdminClient();
  const { data: repo } = await admin
    .from("repos")
    .select("id, full_name, public_slug")
    .eq("public_slug", slug)
    .maybeSingle();

  if (!repo) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { data: entries } = await admin
    .from("entries")
    .select("*")
    .eq("repo_id", repo.id)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(50);

  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const items = (entries ?? [])
    .map((entry) => {
      const date = entry.published_at ?? entry.created_at;
      return `<item>
        <title>${escapeXml(entry.summary)}</title>
        <link>${origin}/c/${slug}</link>
        <guid isPermaLink="false">${entry.id}</guid>
        <category>${escapeXml(entry.category)}</category>
        <pubDate>${new Date(date).toUTCString()}</pubDate>
      </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(repo.full_name)} changelog</title>
    <link>${origin}/c/${slug}</link>
    <description>Purser changelog for ${escapeXml(repo.full_name)}</description>
    ${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=120",
    },
  });
}
