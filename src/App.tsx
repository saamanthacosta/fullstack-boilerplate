import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { createQueryClient } from '@/lib/reactQueryClient';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { AppRoutes } from '@/routes';

export interface AppProps {
  /** Optional pre-built QueryClient (useful for tests and SSR). */
  queryClient?: QueryClient;
}

export default function App({ queryClient }: AppProps = {}) {
  const [client] = useState(() => queryClient ?? createQueryClient());

  return (
    <ThemeProvider>
      <QueryClientProvider client={client}>
        <ErrorBoundary>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ErrorBoundary>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
