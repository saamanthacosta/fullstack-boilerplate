import { QueryClient } from '@tanstack/react-query';
import { queryClientOptions } from './queryClient';

/** React QueryClient using the shared defaults. */
export function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: queryClientOptions });
}
