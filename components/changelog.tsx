import type { EntryCategory, EntryRow } from "@/lib/supabase/types";

const CATEGORY_LABEL: Record<EntryCategory, string> = {
  feature: "Feature",
  fix: "Fix",
  breaking: "Breaking",
  improvement: "Improvement",
  docs: "Docs",
  chore: "Chore",
};

export function ChangelogList({
  entries,
  activeCategory,
  slug,
  basePath,
  audience = "user",
}: {
  entries: EntryRow[];
  activeCategory?: string;
  slug: string;
  basePath?: string;
  audience?: "user" | "technical";
}) {
  const root = basePath ?? `/c/${slug}`;
  const filtered = activeCategory
    ? entries.filter((entry) => entry.category === activeCategory)
    : entries;

  const groups = new Map<string, EntryRow[]>();
  for (const entry of filtered) {
    const stamp = entry.published_at ?? entry.created_at;
    const key = entry.version_tag || stamp.slice(0, 10);
    const list = groups.get(key) ?? [];
    list.push(entry);
    groups.set(key, list);
  }

  const filters: Array<{ value: string; label: string }> = [
    { value: "", label: "All" },
    { value: "feature", label: "Feature" },
    { value: "fix", label: "Fix" },
    { value: "breaking", label: "Breaking" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {filters.map((filter) => {
          const href = filter.value ? `${root}?category=${filter.value}` : root;
          const active = (activeCategory ?? "") === filter.value;
          return (
            <a
              key={filter.label}
              href={href}
              className={active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}
            >
              {filter.label}
            </a>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No published entries yet.</p>
      ) : null}
      {[...groups.entries()].map(([label, group]) => (
        <section key={label}>
          <h2 className="text-sm text-muted-foreground">{label}</h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {group.map((entry) => {
              const body =
                audience === "technical"
                  ? entry.technical_summary || entry.summary
                  : entry.summary;
              return (
                <li key={entry.id} className="py-4">
                  {entry.category === "breaking" ? (
                    <p className="mb-2 text-sm font-medium text-destructive">Breaking change</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">{CATEGORY_LABEL[entry.category]}</p>
                  )}
                  <p className="mt-1 leading-7">{body}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
