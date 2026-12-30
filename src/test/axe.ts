import { axe } from 'jest-axe';
import { expect } from 'vitest';

/** Assert that a rendered fixture has zero axe violations. */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const results = await axe(container, {
    rules: {
      // Component fixtures render without a full page shell, so page-level
      // landmark rules do not apply. App.test.tsx checks the full page.
      region: { enabled: false },
    },
  });
  (expect(results) as unknown as { toHaveNoViolations: () => void }).toHaveNoViolations();
}
