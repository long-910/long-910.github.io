import { test as base, expect } from "@playwright/test";

/**
 * Every test: block third-party requests (analytics, comments, badges) so runs are
 * deterministic, and fail on JavaScript errors or Content-Security-Policy violations.
 */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (e) =>
          console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`),
        );
      });
      page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error" && !/Failed to load resource|net::ERR_FAILED/.test(m.text()))
          problems.push(`console: ${m.text()}`);
      });
      await use(problems);
      expect(problems, "JavaScript errors / CSP violations").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
