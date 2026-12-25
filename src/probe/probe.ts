import { validateTarget } from '../safety/validator.js';

export interface ProbeResult {
  target: string;
  isUp: boolean;
  serverMetadata?: {
    headers: Record<string, string>;
    technologyFingerprints: string[];
  };
  error?: string;
}

/**
 * Bounded probe: checks if a localhost target is live.
 * Enforces localhost-only scope and uses configurable timeout.
 */
export async function probe(target: string, options?: { timeout?: number }): Promise<ProbeResult> {
  const validatedTarget = await validateTarget(target);
  const timeoutMs = options?.timeout ?? 5000;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(validatedTarget, {
      signal: controller.signal,
      redirect: 'manual', // do not follow redirects
    });

    clearTimeout(timer);

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    const fingerprints: string[] = [];
    const server = headers['server'];
    if (server) fingerprints.push(server);

    return {
      target: validatedTarget,
      isUp: true,
      serverMetadata: {
        headers,
        technologyFingerprints: fingerprints,
      },
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      target: validatedTarget,
      isUp: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
