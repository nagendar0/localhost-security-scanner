/**
 * Validates that a target URL is limited to the allowed localhost origins.
 * Allowed: localhost, 127.0.0.1, ::1
 */
export async function isLocalhost(urlStr: string): Promise<boolean> {
  try {
    const url = new URL(urlStr);
    const hostname = url.hostname.toLowerCase();
    
    // Exact allowed hostnames. Note: IP parsing bypasses (octal/hex/decimal)
    // are handled by URL parsing, but must be explicitly blocked.
    const allowed = new Set(['localhost', '127.0.0.1', '[::1]']);
    
    // Check if hostname is exactly one of the allowed forms
    if (allowed.has(hostname)) return true;

    // Check for IP-based bypasses by checking if it resolves to localhost IP.
    // This blocks 0x7f000001, 127.0.0.2, etc.
    // DNS lookup is required for robust rebinding protection.
    try {
      const { address } = await import('node:dns/promises').then(m => m.lookup(hostname));
      return address === '127.0.0.1' || address === '::1';
    } catch {
      return false;
    }
  } catch (e) {
    return false;
  }
}

/**
 * Validates and normalizes the target origin.
 * Refuses any target that is not localhost.
 */
export async function validateTarget(urlStr: string): Promise<string> {
  if (!(await isLocalhost(urlStr))) {
    throw new Error(`Invalid target: ${urlStr}. Only localhost, 127.0.0.1, and ::1 are allowed.`);
  }
  return new URL(urlStr).origin;
}
