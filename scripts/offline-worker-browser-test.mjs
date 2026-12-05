/* Real-worker offline checks. The page registers the hashed /assets/dist worker. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const workerNames = fs
  .readdirSync('assets/dist')
  .filter((name) => /^cm-offline-worker\.[a-f0-9]{12}\.js$/.test(name));
assert.equal(workerNames.length, 1, workerNames.join(','));
const workerURL = '/assets/dist/' + workerNames[0];
const engine = process.env.BROWSER || 'chromium';
const port = Number(process.env.OFFLINE_PORT || 4174);
const base = `http://127.0.0.1:${port}`;
const offlineFlag = `/tmp/cm-offline-${port}`;
const type = { chromium, firefox, webkit }[engine];
assert.ok(type, 'Unknown engine');

function startServer() {
  fs.rmSync(offlineFlag, { force: true });
  const child = spawn('python3', ['scripts/preview-server.py'], {
    env: { ...process.env, PORT: String(port), OFFLINE_FLAG: offlineFlag },
    stdio: 'ignore',
  });
  return child;
}

function setOffline(offline) {
  if (offline) fs.writeFileSync(offlineFlag, '1');
  else fs.rmSync(offlineFlag, { force: true });
}

function stopServer(child) {
  if (!child || child.killed) return Promise.resolve();
  return new Promise((resolve) => {
    child.once('exit', () => resolve());
    child.kill('SIGTERM');
  });
}

async function waitForPort() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      await new Promise((resolve, reject) => {
        const socket = net.connect(port, '127.0.0.1', () => {
          socket.end();
          resolve();
        });
        socket.on('error', reject);
      });
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error('Preview server did not start');
}

async function controlled(page) {
  await page.waitForFunction(
    (url) => navigator.serviceWorker.controller?.scriptURL.endsWith(url),
    workerURL,
  );
}

async function cacheHas(page, path) {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    const found = await page.evaluate(async (url) => {
      const name = (await globalThis.caches.keys()).find((key) =>
        key.startsWith('calcmintly-shell-'),
      );
      if (!name) return false;
      const cache = await globalThis.caches.open(name);
      return Boolean(await cache.match(url));
    }, path);
    if (found) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('Not in the worker cache: ' + path);
}

let server = startServer();
const browser = await type.launch({ headless: true });
try {
  await waitForPort();
  const workerResponse = await fetch(base + workerURL);
  const workerBody = await workerResponse.text();
  assert.equal(workerResponse.status, 200);
  assert.equal(workerResponse.headers.get('service-worker-allowed'), '/');
  assert.match(workerResponse.headers.get('content-type') || '', /javascript/);
  assert.match(workerBody, /^\/\* CalcMintly offline shell/);
  assert.match(workerBody, /addEventListener\('fetch'/);
  assert.doesNotMatch(workerBody.slice(0, 32), /<!DOCTYPE html/i);
  const context = await browser.newContext();
  const page = await context.newPage();
  const loan = await page.goto(base + '/loan-calculator', { waitUntil: 'load' });
  assert.equal(loan.status(), 200);
  await controlled(page);

  // Firefox and WebKit still complete a worker fetch while the context is
  // offline. The preview drops the connection when this flag file exists.
  setOffline(true);
  const offlineLoan = await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(offlineLoan.status(), 200);
  assert.match(await page.locator('h1').innerText(), /Loan/i);
  assert.doesNotMatch(await page.locator('body').innerText(), /not available offline/);
  const missing = await page.goto(base + '/about', { waitUntil: 'domcontentloaded' });
  assert.equal(missing.status(), 503, await page.locator('body').innerText());
  const missingText = await page.locator('body').innerText();
  assert.match(missingText, /This page is not available offline/);
  assert.doesNotMatch(missingText, /Selected calculators/);
  assert.equal(new URL(page.url()).pathname, '/about');
  const frenchOffline = await page.goto(base + '/fr/contact', { waitUntil: 'domcontentloaded' });
  assert.equal(frenchOffline.status(), 503, await page.locator('body').innerText());
  assert.equal(new URL(page.url()).pathname, '/fr/contact');
  const frenchText = await page.locator('body').innerText();
  assert.match(frenchText, /hors ligne/);
  assert.doesNotMatch(frenchText, /This page is not available offline/);
  assert.doesNotMatch(frenchText, /Selected calculators/);

  setOffline(false);
  await page.goto(base + '/zh-cn/loan-calculator', { waitUntil: 'load' });
  await controlled(page);
  assert.match(await page.locator('label[for="prin"]').innerText(), /贷款本金 \(美元\)/);
  await cacheHas(page, '/zh-cn/bmi-calculator');
  setOffline(true);
  const cachedBmi = await page.goto(base + '/zh-cn/bmi-calculator', {
    waitUntil: 'domcontentloaded',
  });
  assert.equal(cachedBmi.status(), 200);
  assert.match(await page.locator('h1').innerText(), /身体质量指数/);
  assert.doesNotMatch(await page.locator('body').innerText(), /not available offline/);

  setOffline(false);
  await page.goto(base + '/quadratic-equation-calculator', { waitUntil: 'load' });
  await controlled(page);
  await page.waitForFunction(() =>
    /\d/.test(globalThis.document.querySelector('#result')?.textContent || ''),
  );
  const modelSrc = await page
    .locator('script[src*="quadratic-equation-calculator-1."]')
    .getAttribute('src');
  assert.ok(modelSrc);
  await cacheHas(page, modelSrc);
  setOffline(true);
  const offlineQuadratic = await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(offlineQuadratic.status(), 200);
  await page.waitForFunction(() =>
    /\d/.test(globalThis.document.querySelector('#result')?.textContent || ''),
  );
  setOffline(false);
  await page.evaluate(() => {
    localStorage.setItem('calcmintly-usage-opt-in-v1', 'yes');
    localStorage.setItem('calcmintly-local-usage-v1', JSON.stringify({ 'loan-calculator': 3 }));
  });
  await page.goto(base + '/ranking', { waitUntil: 'load' });
  assert.equal(await page.locator('#cm-usage-toggle').isChecked(), true);
  assert.equal(await page.locator('#cm-ranking-mode option[value=local]').isDisabled(), false);
  assert.equal(await page.locator('script[src*="cm-catalog-v3"]').count(), 0);
  await page.locator('#cm-ranking-next').click();
  await page.waitForFunction(() => (globalThis.CMCatalog || []).length === 500);
  assert.match(await page.locator('#cm-ranking-position').innerText(), /26/);

  await context.close();

  setOffline(false);
  const delayed = await browser.newContext({ viewport: { width: 375, height: 900 } });
  // WebKit does not expose this script to the route while the worker controls the
  // page. The checks above already used the real worker. Chromium and Firefox
  // keep it registered here too.
  if (engine === 'webkit')
    await delayed.addInitScript(() => {
      navigator.serviceWorker.register = () => Promise.resolve();
    });
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await delayed.route('**/assets/dist/fr.*.js', async (route) => {
    await gate;
    await route.continue();
  });
  const search = await delayed.newPage();
  await search.goto(base + '/basic-calculator', { waitUntil: 'networkidle' });
  if (engine === 'webkit')
    assert.equal(await search.evaluate(() => Boolean(navigator.serviceWorker.controller)), false);
  else await controlled(search);
  await search.locator('#cm-site-language').selectOption('fr');
  await search.locator('[data-cm-command-open]').click();
  await search.locator('#cm-command-query').fill('conduite');
  await search.waitForFunction(() => globalThis.CMCatalog.length === 500);
  const target = search.locator('.cm-command-results a[href="/fr/pipe-flow-speed-calculator"]');
  assert.equal(await target.count(), 0, 'Delayed dictionary is not yet available');
  release();
  await target.waitFor();
  await delayed.close();
} finally {
  setOffline(false);
  await stopServer(server);
  await browser.close();
}

console.log(engine + ' offline worker PASS');
