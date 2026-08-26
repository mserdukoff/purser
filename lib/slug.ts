export function slugifyRepo(fullName: string) {
  const base = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "repo";
}

export function uniqueSlug(fullName: string) {
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${slugifyRepo(fullName)}-${suffix}`;
}
