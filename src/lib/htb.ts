// HackTheBox stats. The GitHub profile README (long-910/long-910) is refreshed
// daily by a workflow; read its HTB section at build time, with a static fallback.
export type HtbStats = { rank: string; global: string; userOwns: string; systemOwns: string; synced?: string };

const FALLBACK: HtbStats = { rank: "Hacker", global: "#846", userOwns: "34", systemOwns: "32" };
const README = "https://raw.githubusercontent.com/long-910/long-910/main/README.md";

let cache: Promise<HtbStats> | undefined;

export function getHtbStats(): Promise<HtbStats> {
  cache ??= (async () => {
    try {
      const res = await fetch(README, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return FALLBACK;
      const md = await res.text();
      const sec = md.split("<!--START_SECTION:htb-->")[1]?.split("<!--END_SECTION:htb-->")[0] ?? "";
      const get = (k: string) => sec.match(new RegExp(`${k}\\s*:\\s*(.+)`))?.[1]?.trim();
      const owns = get("Owns")?.match(/(\d+)\s*user\s*\/\s*(\d+)\s*system/);
      const stats: HtbStats = {
        rank: get("Rank") ?? FALLBACK.rank,
        global: get("Global") ?? FALLBACK.global,
        userOwns: owns?.[1] ?? FALLBACK.userOwns,
        systemOwns: owns?.[2] ?? FALLBACK.systemOwns,
        synced: sec.match(/synced\s+([\d-]+)/)?.[1],
      };
      return stats;
    } catch {
      return FALLBACK;
    }
  })();
  return cache;
}
