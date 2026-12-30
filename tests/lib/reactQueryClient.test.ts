import { describe, expect, it } from 'vitest';
import { createQueryClient } from '@/lib/reactQueryClient';

describe('createQueryClient', () => {
  it('returns a React QueryClient with the shared defaults', () => {
    const client = createQueryClient();
    const defaults = client.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(30_000);
    expect(defaults.queries?.retry).toBe(1);
    expect(defaults.queries?.refetchOnWindowFocus).toBe(false);
    expect(defaults.mutations?.retry).toBe(0);
    expect(createQueryClient()).not.toBe(client);
  });
});
