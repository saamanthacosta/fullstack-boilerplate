import { createElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '@/test/axe';
import { ICONS, type IconName } from '@/components/ui/icons';
import { BaseIcon } from '@/components/ui/BaseIcon';

const h = createElement as (...args: any[]) => any;

describe('icon registry', () => {
  it('registers every required icon through the central registry', async () => {
    const names = Object.keys(ICONS) as IconName[];
    expect(names).toContain('Check');
    expect(names).toContain('X');
    expect(names).toContain('Palette');
    for (const name of names) {
      const { container, unmount } = render(h(BaseIcon, { name }));
      expect(container.querySelector('svg')).not.toBeNull();
      unmount();
    }
    const { container } = render(h(BaseIcon, { name: 'Info' }));
    await expectNoAxeViolations(container);
  });
});
