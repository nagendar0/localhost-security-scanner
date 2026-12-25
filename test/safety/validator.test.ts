import { describe, it, expect } from 'vitest';
import { isLocalhost, validateTarget } from '../../src/safety/validator';

describe('isLocalhost', () => {
  it('allows correct origins', async () => {
    expect(await isLocalhost('http://localhost:3000')).toBe(true);
    expect(await isLocalhost('http://127.0.0.1:8080')).toBe(true);
    expect(await isLocalhost('http://[::1]:9000')).toBe(true);
  });

  it('rejects invalid origins', async () => {
    expect(await isLocalhost('http://example.com')).toBe(false);
    expect(await isLocalhost('http://192.168.1.1')).toBe(false);
    expect(await isLocalhost('https://google.com')).toBe(false);
  });
});

describe('validateTarget', () => {
  it('throws on invalid origins', async () => {
    await expect(validateTarget('http://evil.com')).rejects.toThrow();
  });
  
  it('returns origin for valid origins', async () => {
    expect(await validateTarget('http://localhost:3000')).toBe('http://localhost:3000');
  });
});
