import { describe, expect, it } from 'vitest';
import { queryClientOptions } from '@/lib/queryClient';

describe('queryClientOptions', () => {
  it('exports the shared TanStack Query defaults', () => {
    expect(queryClientOptions.queries.staleTime).toBe(30_000);
    expect(queryClientOptions.queries.retry).toBe(1);
    expect(queryClientOptions.queries.refetchOnWindowFocus).toBe(false);
    expect(queryClientOptions.mutations.retry).toBe(0);
  });
});
