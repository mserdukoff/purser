export type ChangedFile = {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string;
};

export function truncateDiff(files: ChangedFile[], maxChars = 12000) {
  const hunks: string[] = [];
  let used = 0;

  for (const file of files) {
    if (!file.patch) continue;
    const header = `FILE ${file.filename}\n`;
    const remaining = maxChars - used - header.length;
    if (remaining <= 0) break;
    const body = file.patch.slice(0, remaining);
    hunks.push(header + body);
    used += header.length + body.length;
  }

  return hunks.join("\n\n");
}

export function changedFileList(files: ChangedFile[]) {
  return files.map((file) => file.filename);
}
