import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';

/** Shared MSW node server for component tests that call the API client. */
export const server = setupServer(...handlers);
