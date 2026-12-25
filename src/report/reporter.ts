import { Finding } from '../index.js';

export function renderTerminalReport(findings: Finding[]): string {
  if (findings.length === 0) return 'No findings found.';
  return findings.map(f => `[${f.severity.toUpperCase()}] ${f.title}: ${f.description}`).join('\n');
}

export function renderJsonReport(findings: Finding[]): string {
  return JSON.stringify(findings, null, 2);
}

export function renderHtmlReport(findings: Finding[]): string {
  return `<html><body><h1>Findings</h1><ul>${findings.map(f => `<li>[${f.severity}] ${f.title}: ${f.description}</li>`).join('')}</ul></body></html>`;
}
