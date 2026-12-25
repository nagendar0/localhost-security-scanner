import { isLocalhost } from '../../src/safety/validator';
import { expect, test } from 'vitest';

// Simulating a request boundary that checks the target
async function checkRequestBoundary(urlStr: string): Promise<boolean> {
  return await isLocalhost(urlStr);
}

test('Request boundary blocks external redirect targets', async () => {
  const initialTarget = 'http://localhost:3000';
  
  // Simulated redirect to an external site
  const redirectTarget = 'http://example.com/login';
  
  // Boundary check
  expect(await checkRequestBoundary(initialTarget)).toBe(true);
  expect(await checkRequestBoundary(redirectTarget)).toBe(false);
});

test('Request boundary blocks discovered out-of-scope endpoints', async () => {
  const discoveredUrl = 'http://192.168.1.100/admin';
  expect(await checkRequestBoundary(discoveredUrl)).toBe(false);
});
