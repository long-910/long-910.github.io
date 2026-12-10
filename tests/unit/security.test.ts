import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { inlineScriptHashes, policy } from "../../scripts/csp.mjs";
import { ldJson } from "../../src/lib/jsonld";

const sha = (s: string) => createHash("sha256").update(s).digest("base64");

describe("CSP", () => {
  it("hashes inline scripts but not external or data scripts", () => {
    const html = [
      "<script>a()</script>",
      '<script type="module">b()</script>',
      '<script src="/x.js"></script>',
      '<script type="application/ld+json">{"a":1}</script>',
    ].join("");
    expect([...inlineScriptHashes(html)].sort()).toEqual([sha("a()"), sha("b()")].sort());
  });

  it("does not allow unsafe-inline or unsafe-eval scripts", () => {
    const p = policy(new Set(["abc"]));
    const script = p.split("; ").find((d) => d.startsWith("script-src"))!;
    expect(script).toContain("'sha256-abc'");
    expect(script).not.toContain("'unsafe-inline'");
    expect(script).not.toMatch(/'unsafe-eval'/);
    expect(p).toContain("object-src 'none'");
  });
});

describe("JSON-LD", () => {
  it("cannot break out of the script element", () => {
    expect(ldJson({ t: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
