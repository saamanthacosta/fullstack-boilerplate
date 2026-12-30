import { createElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('expectNoAxeViolations', () => {
  it('passes for an accessible fixture', async () => {
    const { container } = render(h('main', null, h('h1', null, 'Accessible page')));
    await expectNoAxeViolations(container);
  });

  it('fails for a fixture with an axe violation', async () => {
    const { container } = render(h('img', { src: '/x.png' }));
    await expect(expectNoAxeViolations(container)).rejects.toThrow();
  });
});
