import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ShowcaseSection } from '@/showcase/ShowcaseSection';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('ShowcaseSection', () => {
  it('renders a labelled section with index, eyebrow, title, description, and children', async () => {
    const { container } = render(
      h(
        ShowcaseSection,
        {
          id: 'demo',
          index: '01',
          eyebrow: 'Foundations',
          title: 'Demo section',
          description: 'Demo description.',
        },
        h('p', null, 'Child content'),
      ),
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Demo section' })).toBeInTheDocument();
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('Foundations')).toBeInTheDocument();
    expect(screen.getByText('Child content')).toBeInTheDocument();
    expect(container.querySelector('section#demo')).toHaveAttribute(
      'aria-labelledby',
      'demo-title',
    );
    await expectNoAxeViolations(container);
  });
});
