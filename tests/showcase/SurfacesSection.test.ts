import { createElement } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SurfacesSection } from '@/showcase/SurfacesSection';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('SurfacesSection', () => {
  it('renders cards, images, badges, alerts, loading states, and tooltips', async () => {
    const user = userEvent.setup();
    render(h(SurfacesSection));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Cards, media, and status that read clearly in both themes',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Abstract geometric composition/ })).toBeInTheDocument();
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
    expect(screen.getByText('Loading projects')).toBeInTheDocument();

    await user.hover(screen.getByRole('button', { name: 'Copy project link' }));
    await waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Copy project link'));
  });

  it('has no axe violations', async () => {
    const { container } = render(h(SurfacesSection));
    await expectNoAxeViolations(container);
  });
});
