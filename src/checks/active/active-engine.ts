import type { Finding } from '../../index.js';
import { loadRules } from '../passive/check-engine.js';

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface ActiveCheckRule {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  stage: 'active';
  match: {
    context?: (ctx: CheckContext) => boolean;
    header?: Record<string, string | null>;
    bodyContains?: string;
    negate?: boolean;
  };
  evidence: {
    extract: 'response' | 'request';
    field?: string;
  };
  remediation: string;
  confidence: 'low' | 'medium' | 'high';
}

export interface CheckContext {
  url: string;
  headers: Record<string, string>;
  body: string;
  method?: string;
  timeout?: number;
  timeoutMs?: number;
}

export async function runActiveChecks(
  context: CheckContext,
  ruleFilePath: string
): Promise<Finding[]> {
  const rules = (await loadRules(ruleFilePath)) as unknown as ActiveCheckRule[];
  const findings: Finding[] = [];

  for (const rule of rules) {
    if (rule.match && rule.match.context) {
      const matches = await rule.match.context(context);
      if (matches) {
        findings.push({
          id: rule.id,
          title: rule.title,
          severity: rule.severity,
          description: `${rule.title} - ${context.url}`,
          evidence: {
            request: `${context.method || 'GET'} ${context.url}`,
            response: context.body || 'No response body captured',
            match: 'active check match',
          },
          remediation: rule.remediation,
          confidence: rule.confidence,
          category: rule.category,
        });
      }
    }
  }

  return findings;
}
