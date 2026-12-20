import { describe, expect, it } from "vitest";
import { LANGS } from "../../src/i18n";
import { OG_PAGES, ogPage } from "../../src/lib/og-pages";
import { renderOg, titleSize } from "../../src/lib/og";

// Rough width in full-width characters (ASCII counts as half): a lead line holds about 34.
const width = (s: string) => [...s].reduce((w, c) => w + (c.charCodeAt(0) < 0x80 ? 0.55 : 1), 0);

describe("social preview cards for pages", () => {
  it("has home, About and Certifications cards in every language", () => {
    for (const l of LANGS)
      for (const id of ["home", "about", "certifications"]) {
        const card = OG_PAGES[`${id}-${l}`];
        expect(card, `${id}-${l}`).toBeDefined();
        expect(card.lang).toBe(l);
      }
  });

  it("keeps titles and leads short enough for the card", () => {
    for (const [id, card] of Object.entries(OG_PAGES)) {
      expect(width(card.title), id).toBeLessThanOrEqual(30);
      expect(width(card.lead ?? ""), id).toBeLessThanOrEqual(68);
    }
  });

  it("builds the image URL", () => {
    expect(ogPage("home-en")).toBe("/og/pages/home-en.png");
  });

  it("uses a smaller title when the card has a lead", () => {
    expect(titleSize("短いタイトル", true)).toBeLessThan(titleSize("短いタイトル"));
  });

  it("renders a 1200x630 PNG with Chinese text", async () => {
    const res = await renderOg(OG_PAGES["about-zh"]);
    const png = new Uint8Array(await res.arrayBuffer());
    expect(res.headers.get("Content-Type")).toBe("image/png");
    const view = new DataView(png.buffer);
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([1200, 630]);
  });
});
