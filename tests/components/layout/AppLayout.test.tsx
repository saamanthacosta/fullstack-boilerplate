import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppLayout } from '@/components/layout/AppLayout';
import { resetUiStore, useUiStore } from '@/stores/uiStore';

function renderLayout(initialPath = '/'): void {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<p>Home content</p>} />
          <Route path="/projects" element={<p>Projects content</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('AppLayout', () => {
  beforeEach(() => {
    resetUiStore();
  });

  it('renders the header, primary navigation, and routed content', () => {
    renderLayout();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Frontend Boilerplate' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Showcase' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Home content')).toBeInTheDocument();
  });

  it('toggles and closes the mobile navigation through the Zustand store', async () => {
    const user = userEvent.setup();
    renderLayout();

    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('navigation', { name: 'Primary' })).toHaveClass('hidden');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(useUiStore.getState().mobileNavOpen).toBe(true);
    expect(screen.getByRole('navigation', { name: 'Primary' })).toHaveClass('flex');

    await user.click(screen.getByRole('link', { name: 'Projects' }));
    expect(screen.getByText('Projects content')).toBeInTheDocument();
    expect(useUiStore.getState().mobileNavOpen).toBe(false);
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
  });
});
