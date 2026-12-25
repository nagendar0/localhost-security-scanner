import { scan } from '../../src/index.js';
import { expect, test, vi } from 'vitest';
import * as probe from '../../src/probe/probe.js';
import * as crawler from '../../src/crawl/crawler.js';

test('End-to-end scan simulation with mocked dependencies', async () => {
  // Mock probe and crawl to simulate a vulnerability
  vi.spyOn(probe, 'probe').mockResolvedValue({
    target: new URL('http://localhost:3000'),
    isUp: true,
    serverMetadata: {
      header: { 'x-powered-by': 'Express' },
      technologyFingerprints: ['express']
    }
  });

  vi.spyOn(crawler, 'crawl').mockResolvedValue({
    pages: new Set(['http://localhost:3000/']),
    forms: [],
    apiRoutes: [],
    endpointClues: []
  });

  // We need to actually integrate the engines into src/index.ts for this to be a true E2E
  // But for now, we verify that the scan function can be called and returns the expected shape
  const result = await scan({ target: 'http://localhost:3000' });
  
  expect(result.target).toBe('http://localhost:3000');
  expect(result.findings).toBeInstanceOf(Array);
});
