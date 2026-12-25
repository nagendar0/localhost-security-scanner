import { readFile } from 'node:fs/promises';
import type { Finding } from '../../index.js';

export type Severity = Finding['severity'];
export type Confidence = Finding['confidence'];

export interface CheckRule {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  stage: 'passive';
  match: {
    header?: Record<string, string | null>;
    bodyContains?: string;
    negate?: boolean;
  };
  evidence: {
    extract: 'header' | 'body';
    field?: string;
  };
  remediation: string;
  confidence: Confidence;
}

export interface CheckContext {
  url: string;
  headers: Record<string, string>;
  body: string;
}

/**
 * Loads check rules from a JSON file containing an array of rule objects.
 */
export async function loadRules(filePath: string): Promise<CheckRule[]> {
  const raw = await readFile(filePath, 'utf-8');
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`Rules file must contain a JSON array: ${filePath}`);
  }
  return parsed as CheckRule[];
}

/**
 * Evaluates a passive check rule against a response context.
 */
export function evaluatePassiveRule(rule: CheckRule, ctx: CheckContext): Finding | null {
  const { match, id, title, severity, remediation, confidence, category } = rule;
  const negate = match.negate ?? false;

  // Header matching
  if (match.header) {
    for (const [headerName, expectedValue] of Object.entries(match.header)) {
      const actualValue = ctx.headers[headerName.toLowerCase()];
      const exists = actualValue !== undefined;
      const matched = negate ? !exists : exists;

      if (matched && expectedValue !== null) {
        const valueMatches = actualValue?.toLowerCase().includes(expectedValue.toLowerCase()) ?? false;
        if (valueMatches === negate) continue;
      }

      if (matched) {
        return {
          id,
          title,
          severity,
          category,
          description: `${title} ${negate ? 'found (expected absent)' : 'missing (expected present)'}`,
          evidence: {
            request: `GET ${ctx.url}`,
            response: `Headers: ${JSON.stringify(ctx.headers)}`,
            match: `Header "${headerName}" ${negate ? 'present' : 'absent'}: ${actualValue ?? 'N/A'}`,
          },
          remediation,
          confidence,
        };
      }
    }
  }

  // Body content matching
  if (match.bodyContains) {
    const matched = negate
      ? !ctx.body.includes(match.bodyContains)
      : ctx.body.includes(match.bodyContains);

    if (matched) {
      return {
        id,
        title,
        severity,
        category,
        description: `${title} ${negate ? 'found (expected absent)' : 'detected'}`,
        evidence: {
          request: `GET ${ctx.url}`,
          response: ctx.body.slice(0, 500),
          match: `Body contains "${match.bodyContains}"`,
        },
        remediation,
        confidence,
      };
    }
  }

  return null;
}

/**
 * Runs all loaded passive rules against a context.
 * Returns all matching findings.
 */
export async function runPassiveChecks(
  ctx: CheckContext,
  ruleFilePath: string
): Promise<Finding[]> {
  const rules = await loadRules(ruleFilePath);
  const findings: Finding[] = [];

  for (const rule of rules) {
    const finding = evaluatePassiveRule(rule, ctx);
    if (finding) findings.push(finding);
  }

  return findings;
}
