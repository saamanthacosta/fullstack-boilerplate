import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseTypography } from '@/components/ui/BaseTypography';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseTypography', () => {
  it('maps heading variants to the requested semantic level', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(
      h(
        'div',
        null,
        h(BaseTypography, { ref, variant: 'display', level: 1 }, 'Page title'),
        h(BaseTypography, { variant: 'title', level: 2, className: 'custom' }, 'Title'),
        h(BaseTypography, { variant: 'heading', level: 3 }, 'Heading'),
      ),
    );
    const heading = screen.getByRole('heading', { level: 1, name: 'Page title' });
    expect(ref.current).toBe(heading);
    expect(screen.getByRole('heading', { level: 2, name: 'Title' }).className).toContain('custom');
    expect(screen.getByRole('heading', { level: 3, name: 'Heading' })).toBeInTheDocument();
  });

  it('renders label, body, lead, caption, and eyebrow variants with custom elements', () => {
    render(
      h(
        'div',
        null,
        h(BaseTypography, { variant: 'label', htmlFor: 'field' }, 'Field label'),
        h('input', { id: 'field', 'aria-label': 'Field' }),
        h(BaseTypography, { variant: 'body', as: 'span' }, 'Inline body'),
        h(BaseTypography, { variant: 'lead', as: 'div' }, 'Lead copy'),
        h(BaseTypography, { variant: 'caption', as: 'span' }, 'Caption'),
        h(BaseTypography, { variant: 'eyebrow' }, 'Eyebrow'),
      ),
    );
    const label = screen.getByText('Field label');
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveAttribute('for', 'field');
    expect(screen.getByText('Inline body').tagName).toBe('SPAN');
    expect(screen.getByText('Lead copy').tagName).toBe('DIV');
    expect(screen.getByText('Caption').tagName).toBe('SPAN');
    expect(screen.getByText('Eyebrow').tagName).toBe('P');
  });

  it('defaults body variants to paragraphs', () => {
    const { container } = render(h(BaseTypography, { variant: 'body' }, 'Default body'));
    expect(container.firstElementChild?.tagName).toBe('P');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h(
        'div',
        null,
        h(BaseTypography, { variant: 'title', level: 2 }, 'Section'),
        h(BaseTypography, { variant: 'body' }, 'Body copy.'),
      ),
    );
    await expectNoAxeViolations(container);
  });
});
