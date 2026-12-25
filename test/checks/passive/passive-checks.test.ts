import { evaluatePassiveRule, loadRules } from '../../../src/checks/passive/check-engine';
import { expect, test } from 'vitest';

test('loadRules loads rules from JSON', async () => {
  const rules = await loadRules('src/checks/passive/rules/passive-checks.json');
  expect(rules.length).toBe(3);
});

test('evaluatePassiveRule detects missing header', async () => {
  const rules = await loadRules('src/checks/passive/rules/passive-checks.json');
  // Use rules[0] - missing X-Content-Type-Options
  const headers = { 'content-type': 'text/html' };
  const body = '<html><body>Hello</body></html>';
  const ctx = { url: 'http://localhost:3000/', headers, body };
  const finding = evaluatePassiveRule(rules[0], ctx);
  expect(finding).not.toBeNull();
  expect(finding?.id).toBe('missing-x-content-type-options');
  expect(finding?.severity).toBe('low');
});

test('evaluatePassiveRule ignores matching header', async () => {
  const rules = await loadRules('src/checks/passive/rules/passive-checks.json');
  // Use rules[1] - X-Frame-Options present
  const headers = { 'x-frame-options': 'SAMEORIGIN', 'content-type': 'text/html' };
  const body = '<html><body>Hello</body></html>';
  const ctx = { url: 'http://localhost:3000/', headers, body };
  const finding = evaluatePassiveRule(rules[1], ctx);
  expect(finding).toBeNull();
});

test('evaluatePassiveRule detects exposed file in body', async () => {
  const rules = await loadRules('src/checks/passive/rules/passive-checks.json');
  // Use rules[2] - looking for .env
  const headers = { 'content-type': 'text/html' };
  const body = '<html><body>.env exposed</body></html>';
  const ctx = { url: 'http://localhost:3000/', headers, body };
  const finding = evaluatePassiveRule(rules[2], ctx);
  expect(finding).not.toBeNull();
  expect(finding?.severity).toBe('high');
});
