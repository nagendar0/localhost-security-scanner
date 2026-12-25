import path from 'node:path';
import { validateTarget } from './safety/validator.js';
import { probe } from './probe/probe.js';
import { crawl } from './crawl/crawler.js';
import { runPassiveChecks } from './checks/passive/check-engine.js';
import { runActiveChecks } from './checks/active/active-engine.js';

const RULES_PATH = path.join(__dirname, '../src/checks/passive/rules/passive-checks.json');

export interface ScanOptions {
  target: string;
  timeout?: number;
}

export interface Finding {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  description: string;
  evidence: { request: string; response: string; match: string };
  remediation: string;
  confidence: 'low' | 'medium' | 'high';
}

export interface ScanResult {
  target: string;
  startTime: Date;
  endTime: Date;
  findings: Finding[];
}

/**
 * Main entry point for the scanner API.
 */
export async function scan(options: ScanOptions): Promise<ScanResult> {
  const validatedTarget = await validateTarget(options.target);
  const startTime = new Date();
  
  const findings: Finding[] = [];
  
  // 1. Probe
  const probeResult = await probe(validatedTarget);
  if (probeResult.isUp) {
    // 2. Crawl
    const inventory = await crawl(validatedTarget);
    
    // 3. Passive Checks
    const context = {
      url: validatedTarget,
      headers: probeResult.serverMetadata?.headers ?? {},
      body: '' // Crawler would fetch bodies; placeholder
    };
    const passiveFindings = await runPassiveChecks(context, RULES_PATH);
    findings.push(...passiveFindings);

    // 4. Active Checks
    const activeFindings = await runActiveChecks(context, RULES_PATH);
    findings.push(...activeFindings);
  }
  
  const endTime = new Date();
  
  return {
    target: validatedTarget,
    startTime,
    endTime,
    findings,
  };
}
