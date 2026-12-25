import { renderTerminalReport, renderJsonReport } from '../../src/report/reporter';
import { Finding } from '../../src/index';
import { expect, test } from 'vitest';

const mockFindings: Finding[] = [{
  id: 'test-1',
  title: 'Test Finding',
  severity: 'low',
  description: 'Description',
  evidence: { request: 'REQ', response: 'RES', match: 'MATCH' },
  remediation: 'Remediation',
  confidence: 'high',
  category: 'Test'
}];

test('renders terminal report', () => {
  expect(renderTerminalReport(mockFindings)).toContain('[LOW] Test Finding: Description');
});

test('renders json report', () => {
  expect(JSON.parse(renderJsonReport(mockFindings))).toEqual(mockFindings);
});
