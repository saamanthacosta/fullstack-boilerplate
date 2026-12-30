import { createElement, createRef } from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseCard, BaseCardBody, BaseCardFooter, BaseCardHeader } from '@/components/ui/BaseCard';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseCard', () => {
  it('renders header, body, and footer slots with semantic elements', () => {
    const ref = createRef<HTMLElement>();
    render(
      h(
        BaseCard,
        {
          ref,
          as: 'article',
          header: h('h2', null, 'Card title'),
          footer: h('button', { type: 'button' }, 'Action'),
          className: 'extra',
        },
        h('p', null, 'Card body'),
      ),
    );
    const article = screen.getByRole('article');
    expect(ref.current).toBe(article);
    expect(within(article).getByRole('heading', { name: 'Card title' })).toBeInTheDocument();
    expect(within(article).getByText('Card body')).toBeInTheDocument();
    expect(article.querySelector('header')).not.toBeNull();
    expect(article.querySelector('footer')).not.toBeNull();
    expect(article.className).toContain('extra');
  });

  it('supports section roots and div slots, and omits absent slots', () => {
    const { rerender, container } = render(h(BaseCard, { as: 'section' }, 'Section body'));
    expect(container.querySelector('section')).not.toBeNull();
    expect(container.querySelector('header')).toBeNull();
    expect(container.querySelector('footer')).toBeNull();

    rerender(h(BaseCard, { header: 'Header', footer: 'Footer' }));
    expect(container.querySelector('header')).toBeNull();
    expect(container.firstElementChild?.children).toHaveLength(2);
  });

  it('exports ref-forwarding header, body, and footer subcomponents', () => {
    const headerRef = createRef<HTMLElement>();
    const bodyRef = createRef<HTMLDivElement>();
    const footerRef = createRef<HTMLElement>();
    render(
      h(
        'div',
        null,
        h(BaseCardHeader, { ref: headerRef, as: 'header', className: 'h' }, 'Header'),
        h(BaseCardBody, { ref: bodyRef, className: 'b' }, 'Body'),
        h(BaseCardFooter, { ref: footerRef, as: 'footer', className: 'f' }, 'Footer'),
      ),
    );
    expect(headerRef.current?.tagName).toBe('HEADER');
    expect(bodyRef.current?.className).toContain('b');
    expect(footerRef.current?.tagName).toBe('FOOTER');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h(BaseCard, { header: h('h2', null, 'Title'), footer: 'Footer' }, h('p', null, 'Body')),
    );
    await expectNoAxeViolations(container);
  });
});
