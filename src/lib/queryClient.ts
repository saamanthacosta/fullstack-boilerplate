/**
 * Shared TanStack Query defaults. Framework-agnostic so React Query and Vue
 * Query each construct their own QueryClient with the same settings.
 */
export const queryClientOptions = {
  queries: {
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  },
  mutations: {
    retry: 0,
  },
};
