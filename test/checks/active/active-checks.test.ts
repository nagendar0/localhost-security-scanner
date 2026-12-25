import { runActiveChecks } from '../../../src/checks/active/active-engine';
import { loadRules } from '../../../src/checks/passive/check-engine';
import { expect, test } from 'vitest';

test('runActiveChecks returns empty array when no rules match', async () => {
  const context = {
    url: 'http://localhost:3000/',
    headers: { 'content-type': 'text/html' },
    body: '<html><body>Hello World</body></html>',
    method: 'GET',
    timeout: 5000,
    timeoutMs: 5000,
  };

  const findings = await runActiveChecks(context, 'src/checks/passive/rules/passive-checks.json');
  expect(findings).toEqual([]);
});