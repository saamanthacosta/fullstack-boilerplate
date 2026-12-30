import { createElement } from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { FoundationsSection } from '@/showcase/FoundationsSection';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('FoundationsSection', () => {
  it('renders typography, swatches, breakpoints, and the theme panel', () => {
    window.innerWidth = 1024;
    render(h(ThemeProvider, null, h(FoundationsSection)));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Type, color, and breakpoints that scale together',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Calm interfaces, built once.')).toBeInTheDocument();
    expect(screen.getByText('background')).toBeInTheDocument();
    expect(screen.getByText('desktop dialog')).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Color mode' })).toBeInTheDocument();
    expect(screen.getAllByText('current').length).toBeGreaterThan(0);
  });

  it('updates the active breakpoint on resize', () => {
    window.innerWidth = 1024;
    render(h(ThemeProvider, null, h(FoundationsSection)));
    expect(screen.getByText('desktop dialog')).toBeInTheDocument();
    act(() => {
      window.innerWidth = 600;
      window.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByText('mobile / tablet drawer')).toBeInTheDocument();
    expect(screen.getByText('sm')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(h(ThemeProvider, null, h(FoundationsSection)));
    await expectNoAxeViolations(container);
  });
});
