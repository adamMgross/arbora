import { test as base, type Page } from '@playwright/test';

export { expect, type Locator, type Page } from '@playwright/test';

export const test = base.extend<{ violations: string[] }>({
  violations: [
    async ({ context }, use) => {
      const violations: string[] = [];
      await context.exposeBinding('reportViolation', (_source, violation: string) => violations.push(violation));
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) =>
          (globalThis as unknown as { reportViolation(v: string): void }).reportViolation(
            `${e.effectiveDirective} blocked ${e.blockedURI} on ${e.documentURI}`,
          ),
        );
      });
      context.on('console', (message) => {
        if (/content security policy/i.test(message.text())) violations.push(message.text());
      });
      await use(violations);
      await Promise.all(context.pages().map((page: Page) => page.evaluate(() => undefined)));
      base.expect(violations).toEqual([]);
    },
    { auto: true },
  ],
});
