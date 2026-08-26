import type { ChangedFile } from "@/lib/github/diff";

const SKIP_EXACT = new Set([
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lock",
  "bun.lockb",
  "composer.lock",
  "Gemfile.lock",
  "poetry.lock",
  "Cargo.lock",
]);

const SKIP_SUFFIXES = [".lock"];

const LINT_CONFIG_PATTERNS = [
  /^\.eslintrc(\..+)?$/,
  /^eslint\.config\.(js|cjs|mjs|ts)$/,
  /^\.prettierrc(\..+)?$/,
  /^prettier\.config\.(js|cjs|mjs|ts)$/,
  /^\.editorconfig$/,
  /^\.stylelintrc(\..+)?$/,
];

const SKIP_TITLE = [
  /^chore:/i,
  /^ci:/i,
  /^deps:/i,
  /^bump\s+/i,
  /bump.*version/i,
  /^chore\(deps\)/i,
];

function basename(path: string) {
  return path.split("/").pop() ?? path;
}

export function isSkippedPath(filename: string) {
  const name = basename(filename);
  if (SKIP_EXACT.has(name)) return true;
  if (filename.startsWith(".github/workflows/")) return true;
  if (SKIP_SUFFIXES.some((suffix) => name.endsWith(suffix))) return true;
  return LINT_CONFIG_PATTERNS.some((pattern) => pattern.test(name));
}

export function titleLooksLikeNoise(title: string) {
  return SKIP_TITLE.some((pattern) => pattern.test(title.trim()));
}

export function whitespaceOnlyRatio(files: ChangedFile[]) {
  let total = 0;
  let whitespace = 0;

  for (const file of files) {
    const patch = file.patch;
    if (!patch) {
      total += file.additions + file.deletions;
      continue;
    }

    const added: string[] = [];
    const removed: string[] = [];
    let lineCount = 0;

    for (const line of patch.split("\n")) {
      if (line.startsWith("+++") || line.startsWith("---")) continue;
      if (line.startsWith("+")) {
        added.push(line.slice(1).replace(/\s+/g, ""));
        lineCount += 1;
      } else if (line.startsWith("-")) {
        removed.push(line.slice(1).replace(/\s+/g, ""));
        lineCount += 1;
      }
    }

    total += lineCount;
    if (lineCount > 0 && added.join("\n") === removed.join("\n")) {
      whitespace += lineCount;
    }
  }

  if (total === 0) return 0;
  return whitespace / total;
}

export type NoiseFilterInput = {
  title: string;
  files: ChangedFile[];
};

export function shouldSkipPr({ title, files }: NoiseFilterInput) {
  if (titleLooksLikeNoise(title)) {
    return { skip: true, reason: "title" as const };
  }

  if (files.length > 0 && files.every((file) => isSkippedPath(file.filename))) {
    return { skip: true, reason: "paths" as const };
  }

  if (whitespaceOnlyRatio(files) > 0.95) {
    return { skip: true, reason: "whitespace" as const };
  }

  return { skip: false, reason: null };
}
