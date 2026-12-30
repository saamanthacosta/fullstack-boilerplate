import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function MaybeThrow({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('boom');
  return <p>Recovered content</p>;
}

describe('ErrorBoundary', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('shows the default fallback, reports the error, and resets', async () => {
    const user = userEvent.setup();
    const onError = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { rerender } = render(
      <ErrorBoundary onError={onError}>
        <MaybeThrow shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ componentStack: expect.any(String) }),
    );

    rerender(
      <ErrorBoundary onError={onError}>
        <MaybeThrow shouldThrow={false} />
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Recovered content')).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('supports a custom fallback and works without an onError handler', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const fallback = vi.fn((reset: () => void) => (
      <button type="button" onClick={reset}>
        Custom reset
      </button>
    ));

    const { rerender } = render(
      <ErrorBoundary fallback={fallback}>
        <MaybeThrow shouldThrow />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('button', { name: 'Custom reset' })).toBeInTheDocument();
    expect(fallback).toHaveBeenCalledWith(expect.any(Function));

    rerender(
      <ErrorBoundary fallback={fallback}>
        <MaybeThrow shouldThrow={false} />
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: 'Custom reset' }));
    expect(screen.getByText('Recovered content')).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
