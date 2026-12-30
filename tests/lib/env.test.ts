import { describe, expect, it } from 'vitest';
import { env, parseClientEnv } from '@/lib/env';

describe('client environment', () => {
  it('applies safe defaults', () => {
    expect(parseClientEnv({})).toEqual({ apiUrl: '', useMocks: false, dev: false });
  });

  it('normalises valid values', () => {
    expect(
      parseClientEnv({
        VITE_API_URL: 'https://api.example.com/',
        VITE_USE_MOCKS: 'true',
        DEV: true,
      }),
    ).toEqual({
      apiUrl: 'https://api.example.com',
      useMocks: true,
      dev: true,
    });
    expect(parseClientEnv({ VITE_API_URL: 'http://localhost:8787///' }).apiUrl).toBe(
      'http://localhost:8787',
    );
  });

  it('rejects malformed values', () => {
    expect(() => parseClientEnv({ VITE_API_URL: 'not a url' })).toThrow('VITE_API_URL');
    expect(() => parseClientEnv({ VITE_USE_MOCKS: 'yes' })).toThrow();
  });

  it('exposes the parsed import.meta.env', () => {
    expect(env.apiUrl).toBe('');
    expect(env.useMocks).toBe(false);
  });
});
