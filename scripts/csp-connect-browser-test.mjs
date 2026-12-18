/* Chromium check for the Cloudflare RUM connect-src path.
   CSP3 ignores the query when matching a path source, so
   https://calcmintly.com/cdn-cgi/rum allows POST https://calcmintly.com/cdn-cgi/rum?
   and does not allow other paths on that host. */
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import { load } from 'cheerio';

const headers = await fs.readFile(new URL('../_headers', import.meta.url), 'utf8');
const headerCsp = headers.match(/^\/\*\n(?: {2}.*\n)*? {2}Content-Security-Policy: ([^\n]+)/m)[1];
const pageConnect =
  'connect-src https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com';
assert.equal(headerCsp.match(/connect-src [^;]+/)[0], pageConnect);
assert.doesNotMatch(headerCsp, /script-src-elem/);

const metaCsp = load(await fs.readFile(new URL('../index.html', import.meta.url), 'utf8'))(
  'meta[data-cm-csp]',
).attr('content');
assert.equal(metaCsp.match(/connect-src [^;]+/)[0], pageConnect);
const elementSources = metaCsp.split('; ').find((part) => part.startsWith('script-src-elem '));
assert.equal(elementSources.includes("'self'"), false);
assert.equal(elementSources.includes('strict-dynamic'), false);

const html =
  '<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' +
  metaCsp.replaceAll('&', '&amp;').replaceAll('"', '&quot;') +
  '"></head><body></body></html>';
const server = http.createServer((req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': headerCsp,
  });
  res.end(html);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
try {
  await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'domcontentloaded' });
  const report = await page.evaluate(async () => {
    const violations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      violations.push({ directive: event.effectiveDirective, blocked: event.blockedURI });
    });
    async function connectBlocked(url, init) {
      const start = violations.length;
      try {
        await fetch(url, { ...init, signal: AbortSignal.timeout(1500) });
      } catch {
        /* A CSP block, CORS failure, or network error all reject. */
      }
      const deadline = performance.now() + 200;
      while (performance.now() < deadline) {
        if (violations.slice(start).some((item) => item.directive === 'connect-src')) return true;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      return false;
    }
    const post = { method: 'POST', body: '{}', mode: 'no-cors' };
    const beaconStart = violations.length;
    const beaconQueued = navigator.sendBeacon('https://calcmintly.com/cdn-cgi/rum?', '{}');
    await new Promise((resolve) => setTimeout(resolve, 200));
    const beaconBlocked = violations
      .slice(beaconStart)
      .some((item) => item.directive === 'connect-src');
    const script = await new Promise((resolve) => {
      const start = violations.length;
      const tag = document.createElement('script');
      tag.src = '/assets/tool-desk.js';
      const finish = (loaded) =>
        resolve({
          loaded,
          directives: violations.slice(start).map((item) => item.directive),
        });
      tag.onload = () => finish(true);
      tag.onerror = () => finish(false);
      document.head.appendChild(tag);
    });
    return {
      postRumQuery: await connectBlocked('https://calcmintly.com/cdn-cgi/rum?', post),
      postRum: await connectBlocked('https://calcmintly.com/cdn-cgi/rum', post),
      postRumToken: await connectBlocked('https://calcmintly.com/cdn-cgi/rum?token=1', post),
      beaconQueued,
      beaconBlocked,
      postTrace: await connectBlocked('https://calcmintly.com/cdn-cgi/trace', post),
      postSibling: await connectBlocked('https://calcmintly.com/cdn-cgi/rumor', post),
      postNested: await connectBlocked('https://calcmintly.com/cdn-cgi/rum/extra', post),
      postRoot: await connectBlocked('https://calcmintly.com/', post),
      postSameOrigin: await connectBlocked(location.origin + '/cdn-cgi/rum?', post),
      postInsights: await connectBlocked('https://cloudflareinsights.com/cdn-cgi/rum', post),
      script,
    };
  });
  console.log(JSON.stringify({ browser: browser.version(), ...report }, null, 2));
  assert.equal(report.postRumQuery, false, 'POST /cdn-cgi/rum? is allowed');
  assert.equal(report.postRum, false, 'POST /cdn-cgi/rum is allowed');
  assert.equal(report.postRumToken, false, 'CSP3 ignores the query string');
  assert.equal(report.beaconQueued, true, 'sendBeacon to /cdn-cgi/rum? is queued');
  assert.equal(report.beaconBlocked, false, 'sendBeacon is not a connect-src violation');
  assert.equal(report.postTrace, true, '/cdn-cgi/trace stays blocked');
  assert.equal(report.postSibling, true, '/cdn-cgi/rumor stays blocked');
  assert.equal(report.postNested, true, '/cdn-cgi/rum/extra stays blocked');
  assert.equal(report.postRoot, true, 'the site origin stays blocked');
  assert.equal(report.postSameOrigin, true, 'same-origin fetch stays blocked');
  assert.equal(report.postInsights, false, 'cloudflareinsights.com stays allowed');
  assert.equal(report.script.loaded, false, 'unhashed /assets/tool-desk.js stays blocked');
  assert.ok(
    report.script.directives.includes('script-src-elem'),
    'tool-desk.js violates script-src-elem: ' + report.script.directives.join(','),
  );
  console.log('Chromium CSP RUM connect-src PASS ' + browser.version());
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
