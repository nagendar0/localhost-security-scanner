import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, test } from 'vitest';
import { crawl } from './crawler';

interface RequestRecord {
  method: string;
  path: string;
}

interface FixtureSite {
  origin: string;
  requests: RequestRecord[];
  close: () => Promise<void>;
}

type RouteHandler = (pathname: string) => { status: number; headers?: Record<string, string>; body?: string };

const open: FixtureSite[] = [];

afterEach(async () => {
  await Promise.all(open.splice(0).map((site) => site.close()));
});

function startFixture(handler: RouteHandler): Promise<FixtureSite> {
  const requests: RequestRecord[] = [];
  const server: Server = createServer((req, res) => {
    const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');
    requests.push({ method: req.method ?? 'GET', path: parsed.pathname + parsed.search });
    const result = handler(parsed.pathname);
    res.writeHead(result.status, { 'content-type': 'text/html; charset=utf-8', ...result.headers });
    res.end(result.body ?? '');
  });
  const { promise, resolve, reject } = Promise.withResolvers<FixtureSite>();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address() as AddressInfo;
    const { promise: closed, resolve: done, reject: fail } = Promise.withResolvers<void>();
    const site: FixtureSite = {
      origin: `http://127.0.0.1:${port}`,
      requests,
      close: () => {
        server.close((err) => (err ? fail(err) : done()));
        return closed;
      },
    };
    open.push(site);
    resolve(site);
  });
  return promise;
}

test('follows same-origin links, skips destructive URLs, and records forms without submitting them', async () => {
  const site = await startFixture((pathname) => {
    if (pathname === '/') {
      return {
        status: 200,
        body: `<!doctype html><html><body>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/account/logout">Logout</a>
          <a href="/items/delete?id=1">Delete</a>
          <a href="https://example.com/outside">Outside</a>
          <form action="/search" method="get"><input name="q"><input type="submit" name="go"></form>
          <form action="/login" method="post"><input name="user"><input name="pass" type="password"></form>
        </body></html>`,
      };
    }
    if (pathname === '/about') {
      return { status: 200, body: '<html><body><a href="/about/team">Team</a><a href="/">Home</a></body></html>' };
    }
    if (pathname === '/about/team') {
      return { status: 200, body: '<html><body><p>team</p></body></html>' };
    }
    if (pathname === '/contact') {
      return { status: 200, body: '<html><body><form action="/contact" method="post"><textarea name="message"></textarea></form></body></html>' };
    }
    return { status: 404, body: 'missing' };
  });

  const inventory = await crawl(`${site.origin}/`);

  expect([...inventory.pages].sort()).toEqual([
    `${site.origin}/`,
    `${site.origin}/about`,
    `${site.origin}/about/team`,
    `${site.origin}/contact`,
  ].sort());
  expect(inventory.links?.has(`${site.origin}/account/logout`)).toBe(true);
  expect(inventory.links?.has(`${site.origin}/items/delete?id=1`)).toBe(true);
  expect(inventory.links?.has('https://example.com/outside')).toBe(true);
  expect(inventory.forms).toEqual(expect.arrayContaining([
    { url: `${site.origin}/search`, method: 'GET', fields: ['q', 'go'] },
    { url: `${site.origin}/login`, method: 'POST', fields: ['user', 'pass'] },
    { url: `${site.origin}/contact`, method: 'POST', fields: ['message'] },
  ]));
  expect(site.requests.every((r) => r.method === 'GET')).toBe(true);
  expect(site.requests.some((r) => r.path.includes('logout') || r.path.includes('delete') || r.path === '/search' || r.path === '/login')).toBe(false);
});

test('avoids link loops and fetches each URL at most once', async () => {
  const site = await startFixture((pathname) => {
    if (pathname === '/') return { status: 200, body: '<html><body><a href="/a">A</a><a href="/a#frag">A frag</a></body></html>' };
    if (pathname === '/a') return { status: 200, body: '<html><body><a href="/b">B</a><a href="/a">self</a></body></html>' };
    if (pathname === '/b') return { status: 200, body: '<html><body><a href="/a">back</a><a href="/">home</a></body></html>' };
    return { status: 404, body: 'missing' };
  });

  const inventory = await crawl(`${site.origin}/`, { maxPages: 10, maxTime: 5_000 });

  expect([...inventory.pages].sort()).toEqual([
    `${site.origin}/`,
    `${site.origin}/a`,
    `${site.origin}/b`,
  ].sort());
  expect(site.requests.map((r) => r.path).sort()).toEqual(['/', '/a', '/b']);
});

test('records external links without fetching them', async () => {
  const external = await startFixture(() => ({ status: 200, body: '<html><body>outside</body></html>' }));
  const site = await startFixture((pathname) => {
    if (pathname === '/') {
      return {
        status: 200,
        body: `<html><body><a href="/inside">Inside</a><a href="${external.origin}/offsite">Offsite</a><a href="https://example.com/public">Public</a></body></html>`,
      };
    }
    if (pathname === '/inside') {
      return { status: 200, body: `<html><body><a href="https://example.com/public">Dup</a></body></html>` };
    }
    return { status: 404, body: 'missing' };
  });

  const inventory = await crawl(`${site.origin}/`);

  expect(inventory.pages.has(`${site.origin}/`)).toBe(true);
  expect(inventory.pages.has(`${site.origin}/inside`)).toBe(true);
  expect(inventory.links?.has(`${external.origin}/offsite`)).toBe(true);
  expect(inventory.links?.has('https://example.com/public')).toBe(true);
  expect(inventory.endpointClues).toEqual([`${external.origin}/offsite`, 'https://example.com/public']);
  expect(external.requests).toHaveLength(0);
});

test('refuses a redirect to an external host', async () => {
  const external = await startFixture(() => ({ status: 200, body: '<html><body>phished</body></html>' }));
  const site = await startFixture((pathname) => {
    if (pathname === '/') return { status: 200, body: '<html><body><a href="/leave">Leave</a><a href="/stay">Stay</a></body></html>' };
    if (pathname === '/leave') return { status: 302, headers: { location: `${external.origin}/phished` } };
    if (pathname === '/stay') return { status: 200, body: '<html><body><p>stayed</p></body></html>' };
    return { status: 404, body: 'missing' };
  });

  const inventory = await crawl(`${site.origin}/`);

  expect(inventory.pages.has(`${site.origin}/`)).toBe(true);
  expect(inventory.pages.has(`${site.origin}/stay`)).toBe(true);
  expect(inventory.pages.has(`${site.origin}/leave`)).toBe(false);
  expect(inventory.pages.has(`${external.origin}/phished`)).toBe(false);
  expect(external.requests).toHaveLength(0);
});

test('stops once maxPages is reached on a site larger than the page limit', async () => {
  const site = await startFixture((pathname) => {
    if (pathname === '/') {
      const links = Array.from({ length: 20 }, (_, i) => `<a href="/p${i + 1}">P${i + 1}</a>`).join('');
      return { status: 200, body: `<html><body>${links}</body></html>` };
    }
    const page = pathname.match(/^\/p(\d+)$/);
    if (page) return { status: 200, body: `<html><body><p>page ${page[1]}</p></body></html>` };
    return { status: 404, body: 'missing' };
  });

  const inventory = await crawl(`${site.origin}/`, { maxPages: 3, maxConcurrency: 2, maxTime: 5_000 });

  expect(inventory.pages.size).toBe(3);
  expect(site.requests).toHaveLength(3);
  expect(inventory.pages.has(`${site.origin}/`)).toBe(true);
});

test('respects maxDepth=0 by crawling only the seed page', async () => {
  const site = await startFixture((pathname) => {
    if (pathname === '/') return { status: 200, body: '<html><body><a href="/child">Child</a></body></html>' };
    return { status: 200, body: '<html><body>child</body></html>' };
  });

  const inventory = await crawl(`${site.origin}/`, { maxDepth: 0 });

  expect([...inventory.pages]).toEqual([`${site.origin}/`]);
  expect(inventory.links?.has(`${site.origin}/child`)).toBe(true);
  expect(site.requests.map((r) => r.path)).toEqual(['/']);
});
