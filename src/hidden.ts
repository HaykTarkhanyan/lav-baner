import { readFileSync } from "node:fs";

export const HIDDEN_FILE = "src/data/hidden.txt";
export const PICKS_FILE = "src/data/picks.txt";
export const LINKS_FILE = "src/data/links.txt";

// The ids in a list file, in file order (comments and blank lines skipped).
export function readIds(path: string): string[] {
  return readFileSync(path, "utf-8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

export function readHiddenIds(): Set<string> {
  return new Set(readIds(HIDDEN_FILE));
}

// The "Start here" row on the home page.
export function readPickIds(): string[] {
  return readIds(PICKS_FILE);
}

// links.txt: one group of linked ids per line, a trailing "# note" ignored.
// Returns the groups with their line numbers, for error messages.
export function readLinkGroups(): { line: number; ids: string[] }[] {
  return readFileSync(LINKS_FILE, "utf-8")
    .split(/\r?\n/)
    .map((text, i) => ({ line: i + 1, ids: text.split("#")[0].trim().split(/\s+/).filter(Boolean) }))
    .filter((g) => g.ids.length > 0);
}
