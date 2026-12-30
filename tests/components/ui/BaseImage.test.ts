import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseImage } from '@/components/ui/BaseImage';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseImage', () => {
  it('renders a plain responsive image when ratio is auto', () => {
    const ref = createRef<HTMLImageElement>();
    render(
      h(BaseImage, {
        ref,
        src: '/a.png',
        alt: 'Example',
        rounded: 'lg',
        loading: 'eager',
        className: 'extra',
      }),
    );
    const image = screen.getByRole('img', { name: 'Example' });
    expect(ref.current).toBe(image);
    expect(image).toHaveAttribute('loading', 'eager');
    expect(image).toHaveAttribute('decoding', 'async');
    expect(image.className).toContain('h-auto');
  });

  it('wraps framed ratios with contain/cover and rounded styles', () => {
    const { rerender } = render(
      h(BaseImage, {
        src: '/b.png',
        alt: 'Framed',
        ratio: 'video',
        fit: 'contain',
        rounded: 'xl',
        wrapperClassName: 'wrap',
      }),
    );
    const image = screen.getByRole('img', { name: 'Framed' });
    expect(image.className).toContain('object-contain');
    expect(image.parentElement?.className).toContain('aspect-video');
    expect(image.parentElement?.className).toContain('rounded-xl');
    expect(image.parentElement?.className).toContain('wrap');

    for (const ratio of ['square', '4/3', '3/4', '21/9'] as const) {
      rerender(h(BaseImage, { src: '/c.png', alt: ratio, ratio, fit: 'cover' }));
      expect(screen.getByRole('img', { name: ratio }).parentElement?.className).toContain(
        'overflow-hidden',
      );
    }
    rerender(h(BaseImage, { src: '/d.png', alt: 'Rounded', ratio: 'square', rounded: 'full' }));
    expect(screen.getByRole('img', { name: 'Rounded' }).parentElement?.className).toContain(
      'rounded-full',
    );
  });

  it('supports decorative empty alt and has no axe violations', async () => {
    const { container } = render(h(BaseImage, { src: '/x.png', alt: '', ratio: 'square' }));
    await expectNoAxeViolations(container);
  });
});
