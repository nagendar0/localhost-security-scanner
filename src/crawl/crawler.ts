import { validateTarget } from '../safety/validator.js';

export interface CrawlInventory {
  pages: Set<string>;
  links?: Set<string>;
  forms: { url: string; method: string; fields: string[] }[];
  apiRoutes: { url: string; method: string }[];
  endpointClues: string[];
}

export interface CrawlOptions {
  maxPages?: number;
  maxDepth?: number;
  maxTime?: number;
  maxConcurrency?: number;
}

const DEFAULTS: Required<CrawlOptions> = {
  maxPages: 10,
  maxDepth: 5,
  maxTime: 60_000,
  maxConcurrency: 4,
};
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const DESTRUCTIVE_URL = /(?:^|[\/_?&=.-])(logout|logoff|signout|delete|remove|destroy|terminate)(?:$|[\/_?&=.-])/i;

function normalized(url: URL): string {
  url.hash = '';
  if ((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443')) url.port = '';
  return url.toString();
}

function extractAttribute(tag: string, attribute: string): string | undefined {
  const escaped = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function resolveUrl(value: string, base: string): string | undefined {
  try {
    const parsed = new URL(value, base);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    return normalized(parsed);
  } catch {
    return undefined;
  }
}

function collectLinks(html: string, base: string): string[] {
  const links: string[] = [];
  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = extractAttribute(match[0], 'href');
    const resolved = href && resolveUrl(href, base);
    if (resolved) links.push(resolved);
  }
  return links;
}

function collectForms(html: string, base: string): CrawlInventory['forms'] {
  const forms: CrawlInventory['forms'] = [];
  for (const match of html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form\s*>/gi)) {
    const attributes = match[1];
    const action = extractAttribute(attributes, 'action') ?? base;
    const url = resolveUrl(action, base);
    if (!url || DESTRUCTIVE_URL.test(url)) continue;
    const method = (extractAttribute(attributes, 'method') ?? 'GET').toUpperCase();
    const fields: string[] = [];
    for (const control of match[2].matchAll(/<(?:input|select|textarea|button)\b[^>]*>/gi)) {
      const name = extractAttribute(control[0], 'name');
      if (name) fields.push(name);
    }
    forms.push({ url, method, fields: [...new Set(fields)] });
  }
  return forms;
}

async function fetchPage(url: string, origin: string, deadline: number): Promise<{ url: string; response: Response } | undefined> {
  let current = url;
  const hops = new Set<string>([current]);
  for (let redirects = 0; redirects <= 10; redirects += 1) {
    if (Date.now() >= deadline) return undefined;
    // Guard every hop, then enforce the crawl's exact origin boundary.
    let guardedOrigin: string;
    try {
      guardedOrigin = await validateTarget(current);
    } catch {
      return undefined;
    }
    if (guardedOrigin !== origin) return undefined;
    const response = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(Math.max(1, deadline - Date.now())) });
    if (!REDIRECT_STATUSES.has(response.status)) return { url: current, response };
    const location = response.headers.get('location');
    if (!location) return { url: current, response };
    const next = resolveUrl(location, current);
    if (!next || hops.has(next) || DESTRUCTIVE_URL.test(next)) return undefined;
    // A redirect outside the original origin is refused before another request.
    if (new URL(next).origin !== origin) return undefined;
    hops.add(next);
    current = next;
  }
  return undefined;
}

/** Crawl same-origin pages only. Forms are inventoried and never submitted. */
export async function crawl(target: string, options: CrawlOptions = {}): Promise<CrawlInventory> {
  const config = { ...DEFAULTS, ...options };
  for (const [name, value] of Object.entries(config)) {
    const min = name === 'maxDepth' ? 0 : 1;
    if (!Number.isFinite(value) || value < min) {
      throw new RangeError(`${name} must be a finite number >= ${min}`);
    }
  }
  config.maxPages = Math.floor(config.maxPages);
  config.maxDepth = Math.floor(config.maxDepth);
  config.maxConcurrency = Math.floor(config.maxConcurrency);

  const origin = await validateTarget(target);
  const seed = resolveUrl(target, origin);
  if (!seed || new URL(seed).origin !== origin) throw new Error('Target must be an HTTP(S) URL on the validated origin');
  const inventory: CrawlInventory = { pages: new Set(), links: new Set(), forms: [], apiRoutes: [], endpointClues: [] };
  const deadline = Date.now() + config.maxTime;
  const seen = new Set<string>();
  const queued = new Set<string>();
  let frontier: Array<{ url: string; depth: number }> = [{ url: seed, depth: 0 }];
  queued.add(seed);

  while (frontier.length && inventory.pages.size < config.maxPages && Date.now() < deadline) {
    const batch = frontier.splice(0, Math.min(config.maxConcurrency, config.maxPages - inventory.pages.size));
    const results = await Promise.all(batch.map(async (item) => {
      if (item.depth > config.maxDepth || seen.has(item.url)) return undefined;
      seen.add(item.url);
      return { item, result: await fetchPage(item.url, origin, deadline) };
    }));
    const discovered: Array<{ url: string; depth: number }> = [];
    for (const entry of results) {
      if (!entry?.result) continue;
      const { item, result } = entry;
      seen.add(result.url);
      queued.add(result.url);
      inventory.pages.add(result.url);
      inventory.links?.add(result.url);
      if (!result.response.ok) continue;
      const contentType = result.response.headers.get('content-type') ?? '';
      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) continue;
      const html = await result.response.text();
      const foundLinks = collectLinks(html, result.url);
      for (const link of foundLinks) {
        inventory.links?.add(link);
        if (new URL(link).origin !== origin) {
          if (!inventory.endpointClues.includes(link)) inventory.endpointClues.push(link);
          continue;
        }
        if (DESTRUCTIVE_URL.test(link)) continue;
        if (item.depth < config.maxDepth && !queued.has(link)) {
          queued.add(link);
          discovered.push({ url: link, depth: item.depth + 1 });
        }
      }
      const forms = collectForms(html, result.url);
      for (const form of forms) {
        const key = `${form.method} ${form.url} ${form.fields.join(',')}`;
        if (!inventory.forms.some((f) => `${f.method} ${f.url} ${f.fields.join(',')}` === key)) {
          inventory.forms.push(form);
        }
        if (!inventory.apiRoutes.some((route) => route.url === form.url && route.method === form.method)) {
          inventory.apiRoutes.push({ url: form.url, method: form.method });
        }
      }
    }
    frontier.push(...discovered);
  }
  return inventory;
}
