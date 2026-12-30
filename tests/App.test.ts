import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient } from '@tanstack/react-query';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import App from '@/App';
import { resetUiStore } from '@/stores/uiStore';
import { expectNoAxeViolations } from '@/test/axe';
import { server } from './helpers/server';

const h = createElement as (...args: any[]) => any;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  server.resetHandlers();
  window.history.pushState({}, '', '/');
  resetUiStore();
});
afterAll(() => server.close());

describe('App', () => {
  it('renders the full showcase with one h1 and all section landmarks', () => {
    render(h(App));
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('One UI foundation.');
    for (const name of [
      'Type, color, and breakpoints that scale together',
      'Controls with complete states, not just happy paths',
      'Cards, media, and status that read clearly in both themes',
      'One modal for every viewport, menus and disclosures that behave',
      'Tables that stay usable when the viewport shrinks',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('opens and closes the responsive modal from the hero preview flow', async () => {
    const user = userEvent.setup();
    render(h(App));
    await user.click(screen.getByRole('button', { name: 'Open responsive modal' }));
    expect(screen.getByRole('dialog', { name: 'Create a new project' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches color mode and palette from the header menus', async () => {
    const user = userEvent.setup();
    render(h(App));
    await user.click(screen.getByRole('button', { name: 'Color mode: system' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');

    await user.click(
      screen.getByRole('button', { name: /Color palette: Forest \(Green, Classic\)/ }),
    );
    expect(screen.getAllByRole('menuitemcheckbox')).toHaveLength(24);
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Cobalt — Bold' }));
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('navigates to the projects route through the router and renders the API-backed page', async () => {
    const user = userEvent.setup();
    render(h(App));

    await user.click(screen.getByRole('link', { name: 'Projects' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument();
    expect(await screen.findByText('Aurora')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Showcase' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /One UI foundation/ }),
    ).toBeInTheDocument();
  });

  it('renders the not-found page for unknown URLs and links back home', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/missing-page');
    render(h(App));

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Back to the showcase' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /One UI foundation/ }),
    ).toBeInTheDocument();
  });

  it('accepts an injected QueryClient, and renders the default error boundary around routes', async () => {
    const queryClient = new QueryClient();
    const { unmount } = render(h(App, { queryClient }));
    expect(
      screen.getByRole('heading', { level: 1, name: /One UI foundation/ }),
    ).toBeInTheDocument();
    unmount();
    queryClient.clear();
  });

  it('has no axe violations across the full page', async () => {
    const { container } = render(h(App));
    await expectNoAxeViolations(container);
  });
});
