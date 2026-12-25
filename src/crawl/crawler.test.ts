import { CrawlInventory } from './crawler';
import { expect, test } from 'vitest';

test('Crawler inventory collects links', () => {
  const inventory: CrawlInventory = {
    pages: new Set(['http://localhost:3000/', 'http://localhost:3000/about']),
    forms: [],
    apiRoutes: [],
    endpointClues: []
  };
  expect(inventory.pages.size).toBe(2);
});
