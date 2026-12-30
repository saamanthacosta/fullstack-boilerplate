// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { parseServerEnv, resolveDatabaseUrl } from '../../server/env';

describe('server environment', () => {
  it('applies defaults when values are missing', () => {
    expect(parseServerEnv({})).toEqual({
      NODE_ENV: 'development',
      PORT: 8787,
      DATABASE_URL: 'file:./server/dev.db',
    });
  });

  it('coerces and validates explicit values', () => {
    expect(
      parseServerEnv({ NODE_ENV: 'production', PORT: '3000', DATABASE_URL: 'file:./tmp/test.db' }),
    ).toEqual({ NODE_ENV: 'production', PORT: 3000, DATABASE_URL: 'file:./tmp/test.db' });
    expect(() => parseServerEnv({ PORT: '0' })).toThrow();
    expect(() => parseServerEnv({ PORT: 'abc' })).toThrow();
    expect(() => parseServerEnv({ NODE_ENV: 'staging' })).toThrow();
  });

  it('resolves relative sqlite paths against the working directory', () => {
    expect(resolveDatabaseUrl('file:./server/dev.db', '/repo')).toBe('file:/repo/server/dev.db');
    expect(resolveDatabaseUrl('file:/tmp/existing.db', '/repo')).toBe('file:/tmp/existing.db');
    expect(resolveDatabaseUrl(':memory:', '/repo')).toBe(':memory:');
  });
});
