import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/** Browser service worker used by `maybeEnableMocks` in dev mode. */
export const worker = setupWorker(...handlers);
