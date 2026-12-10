import { execFileSync } from "node:child_process";

/** Last commit date of a file, only if it has been changed after its first commit (like the old Jekyll hook). */
export function lastModified(filePath: string | undefined): Date | undefined {
  if (!filePath) return undefined;
  try {
    const count = Number(
      execFileSync("git", ["rev-list", "--count", "HEAD", "--", filePath], { encoding: "utf8" }).trim(),
    );
    if (!(count > 1)) return undefined;
    const iso = execFileSync("git", ["log", "-1", "--format=%cI", "--", filePath], { encoding: "utf8" }).trim();
    return iso ? new Date(iso) : undefined;
  } catch {
    return undefined;
  }
}
