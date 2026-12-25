import { describe, it, expect } from 'vitest';
import { probe } from './probe.js';

// Test against a dead port on localhost (expected to fail/timeout)
describe('probe (dead target)', () => {
  it('returns isUp=false for unreachable localhost port', async () => {
    // Use a closed port on localhost - should fail quickly
    const result = await probe('http://localhost:59999', { timeout: 1000 });
    expect(result.isUp).toBe(false);
  });

  it('rejects non-localhost target', async () => {
    await expect(probe('http://example.com', { timeout: 1000 })).rejects.toThrow();
  });
});
