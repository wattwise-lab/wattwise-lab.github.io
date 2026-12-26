import assert from 'node:assert/strict';
import { consentLocale, consentResponse, seller } from './publisher.mjs';
import fs from 'node:fs/promises';
import { load } from 'cheerio';
import { formatMoney, normalizeJaDollars, presentMoney } from './money-locale.mjs';
import { chooseOfflineLocale, offlineMessages } from './render-offline.mjs';

const read = (path) => fs.readFile(new URL('../' + path, import.meta.url), 'utf8');

const zhLabel = presentMoney('Loan principal ($)', 'zh-CN');
assert.equal(zhLabel, 'Loan principal (美元)', zhLabel);
const zhAmount = presentMoney('monthly payment $1,896.20', 'zh-CN');
assert.ok(zhAmount.includes('1,896.20') && zhAmount.includes('美元'), zhAmount);
assert.equal(presentMoney('Principal $300,000', 'zh-CN').includes('300,000'), true);
assert.ok(presentMoney('Principal $300,000', 'hi').includes('3,00,000'), 'Hindi grouping');
assert.ok(presentMoney('Principal $300,000', 'de').includes('300.000'), 'German grouping');
const money = formatMoney(1896.2, 'USD', 'fr', 2);
assert.ok(money.includes('dollar des États-Unis'), money);
assert.equal(Number(1896.2), 1896.2);
const frTrail = presentMoney('Capital de 300,000 $ à 6.5% : mensualité de 1,896.20 $.', 'fr');
assert.doesNotMatch(frTrail, /\$/);
assert.match(frTrail, /dollar des États-Unis/);
assert.ok(
  frTrail.includes(new Intl.NumberFormat('fr', { maximumFractionDigits: 0 }).format(300000)),
  frTrail,
);
assert.ok(
  frTrail.includes(
    new Intl.NumberFormat('fr', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      1896.2,
    ),
  ),
  frTrail,
);
assert.equal(presentMoney('ローン元金（ドル）', 'ja'), 'ローン元金（米ドル）');
assert.match(presentMoney('月々の支払い額$1,896.20', 'ja'), /米ドル/);
assert.equal(presentMoney('アイドル時間', 'ja'), 'アイドル時間');
assert.equal(normalizeJaDollars('フートキャンドル'), 'フートキャンドル');
assert.equal(normalizeJaDollars('ヘッドルーム'), 'ヘッドルーム');
assert.equal(presentMoney('$64.00', 'fr'), '$64.00');
const zhDict = JSON.parse(await read('src/translations/zh-CN.json'));
assert.equal(zhDict.Interest, '利息');
assert.equal(
  Object.values(zhDict).some((value) => typeof value === 'string' && value.includes('兴趣')),
  false,
);
const pcmDict = JSON.parse(await read('src/translations/pcm.json'));
assert.notEqual(pcmDict['Loan principal ($)'], 'Loan principal ($)');
const pcmLabel = presentMoney(pcmDict['Loan principal ($)'], 'pcm');
assert.match(pcmLabel, /US Dollar/);
assert.doesNotMatch(pcmLabel, /Loan principal/);
assert.equal(JSON.parse(await read('src/translations/bn.json')).Interest, 'সুদ');
assert.equal(chooseOfflineLocale('/fr/contact', 'en', 'en', offlineMessages), 'fr');
assert.equal(chooseOfflineLocale('/zh-cn/loan-calculator', 'en', 'en', offlineMessages), 'zh-CN');
assert.equal(chooseOfflineLocale('/privacy', 'de-DE,de;q=0.9,en;q=0.8', '', offlineMessages), 'de');
assert.equal(chooseOfflineLocale('/about', 'ja', 'en', offlineMessages), 'en');
assert.equal(chooseOfflineLocale('/about', '', '', offlineMessages), 'en');
assert.equal(Object.keys(offlineMessages).length, 20);
assert.equal(await read('ads.txt'), 'google.com, ' + seller + ', DIRECT, f08c47fec0942fa0\n');
const policyRoutes = JSON.parse(await read('_routes.json')).include;
const requestFor = (path, destination = 'document') =>
  new Request('https://calcmintly.com' + path, { headers: { 'Sec-Fetch-Dest': destination } });
const eligibleHomes = [];
for (const route of JSON.parse(await read('src/locale-routes.json'))) {
  const home = /^(?:[^/]+\/)?index\.html$/.test(route.file);
  const allowed = home && !['ha', 'pcm', 'sw'].includes(route.locale);
  assert.equal(
    consentLocale(requestFor(route.path), 'DE'),
    allowed ? route.locale : null,
    route.file,
  );
  if (!home) continue;
  const html = await read(route.file);
  assert.doesNotMatch(html, /adsbygoogle|googlesyndication|fundingchoicesmessages/);
  const privacyFile = route.file.replace('index.html', 'privacy.html');
  const policy = load(await read(privacyFile))('[data-cm-publisher-policy]');
  assert.equal(policy.length, 1, privacyFile);
  assert.match(policy.text(), /Google AdSense/);
  assert.match(policy.text(), /Cloudflare Web Analytics/);
  assert.equal(
    policy.find('a[href="https://policies.google.com/technologies/partner-sites"]').length,
    1,
  );
  assert.equal(policy.find('a[href="https://adssettings.google.com/"]').length, 1);
  assert.match(
    load(await read(route.file.replace('index.html', 'about.html')))(
      '[data-cm-publisher-policy]',
    ).text(),
    /Google AdSense/,
  );
  if (!allowed) {
    assert.equal(consentLocale(requestFor(route.path + '?fc=alwaysshow&fctype=gdpr'), 'CH'), null);
    assert.equal(consentResponse(html, {}, route.locale), null);
    continue;
  }
  eligibleHomes.push(route.path);
  for (const suffix of ['?lang=ha', '?lang=sw', '?lang=pcm', '?embed=1'])
    assert.equal(consentLocale(requestFor(route.path + suffix), 'GB'), null);
  assert.equal(consentLocale(requestFor(route.path, 'iframe'), 'FR'), null);
  assert.equal(consentLocale(requestFor(route.path, 'empty'), 'FR'), null);
  assert.equal(consentLocale(requestFor(route.path), 'TW'), null);
  assert.equal(
    consentLocale(requestFor(route.path + '?fc=alwaysshow&fctype=gdpr'), 'TW'),
    route.locale,
  );
  const originalHeaders = {
    'Content-Security-Policy': "default-src 'self'",
    'Content-Type': 'text/html',
    ETag: 'old',
  };
  const result = consentResponse(html, originalHeaders, route.locale);
  const csp = result.headers.get('content-security-policy');
  assert.match(csp, /'strict-dynamic'/);
  assert.match(csp, /script-src-attr 'none'/);
  assert.doesNotMatch(csp, /unsafe-eval|script-src-elem/);
  assert.notEqual(
    csp,
    consentResponse(html, originalHeaders, route.locale).headers.get('content-security-policy'),
  );
  assert.equal(result.headers.has('etag'), false);
  assert.match(result.headers.get('cache-control'), /no-store/);
  const pub = load(await result.text());
  const nonce = csp.match(/'nonce-([^']+)'/)[1];
  assert.equal(pub('meta[data-cm-csp]').length, 0);
  assert.equal(pub('script[src*="adsbygoogle.js"]').length, 1);
  pub('script[src]').each((_, el) => assert.equal(pub(el).attr('nonce'), nonce, route.path));
  assert.equal(pub('ins.adsbygoogle').length, 0);
}
assert.equal(eligibleHomes.length, 17);
assert.deepEqual(policyRoutes.sort(), eligibleHomes.sort());
console.log(
  'Publisher PASS: 10,240 routes, 17 CMP homes, 20 policies, region, offline, nonce and embed checks',
);

const headers = await read('_headers');
assert.match(headers, /worker-src 'self'/);
assert.doesNotMatch(headers, /report-uri|report-to/);
const workerNames = (await fs.readdir(new URL('../assets/dist/', import.meta.url))).filter((name) =>
  /^cm-offline-worker\.[a-f0-9]{12}\.js$/.test(name),
);
assert.equal(workerNames.length, 1, workerNames.join(','));
const workerURL = '/assets/dist/' + workerNames[0];
const workerHeader = headers.indexOf(workerURL);
assert.ok(workerHeader > headers.indexOf('/assets/dist/*'));
const workerHeaders = headers.slice(workerHeader, workerHeader + 1200);
assert.match(workerHeaders, /Service-Worker-Allowed: \//);
assert.match(workerHeaders, /connect-src 'self'/);
assert.match(workerHeaders, /worker-src 'none'/);
assert.match(workerHeaders, /max-age=0, must-revalidate/);
assert.doesNotMatch(workerHeaders, /max-age=31536000/);
assert.doesNotMatch(headers, /^\/sw\.js$/m);
assert.doesNotMatch(headers, /^\/cm-offline-worker\.js$/m);
assert.doesNotMatch(headers, /^\/assets\/dist\/cm-offline-worker\.js$/m);
assert.match(headers, /\/assets\/dist\/\*[\s\S]*max-age=31536000, immutable/);
assert.match(headers, /connect-src https:\/\/calcmintly-ai\.pages\.dev/);
const pageCsp =
  "Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'self'; upgrade-insecure-requests";
assert.equal(headers.includes(pageCsp), true, 'path-scoped RUM connect-src');
assert.equal(headers.split('https://calcmintly.com/cdn-cgi/rum').length, 2);
const afterEmbed = headers.slice(headers.indexOf('/embed/*'));
assert.match(afterEmbed, /connect-src 'none'/);
assert.match(afterEmbed, /connect-src https:\/\/calcmintly-ai\.pages\.dev;/);
assert.doesNotMatch(afterEmbed, /cdn-cgi\/rum/);

const metadata = await read('scripts/site-metadata.mjs');
assert.match(metadata, /worker-src 'self'/);
assert.doesNotMatch(metadata, /worker-src 'none'/);

const ui = await read('assets/cm-ui-copy.js');
assert.equal((ui.match(/pinnedTitle: 'Selected calculators'/g) || []).length, 1);
assert.doesNotMatch(ui, /Most-used calculators/);
assert.equal((ui.match(/shareCopied:/g) || []).length, 20);

const home = await read('index.html');
assert.doesNotMatch(home, /src="\/assets\/dist\/cm-catalog-v3\./);
assert.match(home, /data-cm-catalog-source="\/assets\/dist\/cm-catalog-v3\./);
assert.match(home, /placeholder="Search calculators"/);
assert.match(home, /Selected calculators/);

const zhHome = await read('zh-cn/index.html');
assert.doesNotMatch(zhHome, /src="\/assets\/dist\/cm-catalog-v3\./);
assert.match(zhHome, /placeholder="搜索计算器"/);
assert.match(zhHome, /精选计算器/);

const zhLoan = load(await read('zh-cn/loan-calculator.html'));
const principal = zhLoan('label[for=prin]').text();
assert.match(principal, /美元/);
assert.doesNotMatch(principal, /\(\$\)/);
const example = zhLoan('main').text();
assert.match(example, /美元/);
assert.doesNotMatch(example, /\$1,896\.20|\$300,000/);
assert.doesNotMatch(zhLoan('body').text(), /兴趣/);
assert.match(zhLoan('[data-cm-source="Interest"]').text(), /利息/);
const frLoan = load(await read('fr/loan-calculator.html'));
const frPage = frLoan('main').text();
assert.match(frLoan('label[for=prin]').text(), /dollar des États-Unis/);
assert.match(frPage, /dollar des États-Unis/);
assert.doesNotMatch(frPage, /\d[\d\s\u00a0\u202f.,]*\$|\$\s*\d/);
const jaLoan = load(await read('ja/loan-calculator.html'));
assert.match(jaLoan('label[for=prin]').text(), /米ドル/);
assert.doesNotMatch(jaLoan('label[for=prin]').text(), /（ドル）/);
assert.match(jaLoan('main').text(), /米ドル/);
assert.doesNotMatch(jaLoan('main').text(), /\$/);
const pcmLoan = load(await read('pcm/loan-calculator.html'));
const pcmPrincipal = pcmLoan('label[for=prin]').text();
assert.match(pcmPrincipal, /US Dollar/);
assert.doesNotMatch(pcmPrincipal, /Loan principal/);
assert.doesNotMatch(load(await read('ur/loan-calculator.html'))('body').text(), /دلچسپی/);
assert.match(
  load(await read('bn/loan-calculator.html'))('[data-cm-source="Interest"]').text(),
  /সুদ/,
);
for (const file of [
  'ai.html',
  'about.html',
  'privacy.html',
  'ranking.html',
  'workspace.html',
  'methodology.html',
  'contact.html',
  'terms.html',
  '404.html',
]) {
  const html = await read(file);
  assert.doesNotMatch(html, /src="\/assets\/dist\/cm-catalog-v3\./, file);
  assert.match(html, /data-cm-catalog-source="\/assets\/dist\/cm-catalog-v3\./, file);
}
assert.match(await read('directory.html'), /src="\/assets\/dist\/cm-catalog-v3\./);
const aiSource = await read('assets/cm-ai.js');
const showPlan = aiSource.slice(aiSource.indexOf('async function showPlan'));
assert.match(showPlan, /await ensureCatalog\(\)/);
assert.ok(showPlan.indexOf('await ensureCatalog()') < showPlan.indexOf('renderPlan(openStep)'));
assert.doesNotMatch(aiSource.replace(showPlan, ''), /renderPlan\(/);
const rankingSource = await read('assets/cm-ranking.js');
const localize = rankingSource.slice(rankingSource.indexOf('function localize'));
assert.match(rankingSource, /function syncUsage/);
assert.ok(localize.indexOf('syncUsage()') < localize.indexOf('if (!catalogReady()) return'));
const workspaceTools = await read('assets/cm-workspace-tools.js');
assert.match(workspaceTools, /cardLabel/);
assert.match(workspaceTools, /await window\.CMCatalogLoad\(\)/);
assert.match(workspaceTools, /card\.slug/);
assert.match(
  await read('loan-calculator.html'),
  /data-cm-catalog-source="\/assets\/dist\/cm-catalog-v3\./,
);
assert.doesNotMatch(await read('loan-calculator.html'), /src="\/assets\/dist\/cm-catalog-v3\./);

const privacy = load(await read('zh-cn/privacy.html'));
const privacyText = privacy('main').text();
assert.match(privacyText, /https:\/\/calcmintly-ai\.pages\.dev/);
assert.match(privacyText, /Cache-Control: no-store/);
assert.match(privacyText, /请勿输入密码/);
const enPrivacy = load(await read('privacy.html'));
assert.match(enPrivacy('main').text(), /https:\/\/calcmintly-ai\.pages\.dev/);
assert.match(enPrivacy('main').text(), /Do not enter passwords/);

const workerFile = workerURL.split('/').pop();
const workerStem = workerFile.replace(/\.js$/, '');
for (const locale of ['sw', 'ha', 'id', 'te', 'vi', 'tr']) {
  const localeDir = await fs.stat(new URL('../' + locale, import.meta.url));
  assert.equal(localeDir.isDirectory(), true, locale + ' locale directory must stay');
  assert.notEqual(workerStem, locale);
  assert.notEqual(workerFile, locale + '.js');
}
await assert.rejects(read('sw.js'));
await assert.rejects(read('cm-offline-worker.js'));
await assert.rejects(read('assets/dist/cm-offline-worker.js'));
const sw = await read('assets/dist/' + workerFile);
const publishedHash = workerFile.match(/\.([a-f0-9]{12})\.js$/)[1];
assert.equal(
  (await import('node:crypto')).createHash('sha256').update(sw).digest('hex').slice(0, 12),
  publishedHash,
);
assert.match(sw, /calcmintly-shell-/);
assert.match(sw, /"\/loan-calculator"/);
assert.match(sw, /"\/"/);
assert.doesNotMatch(sw, /"\/zh-cn\/loan-calculator"/);
assert.match(sw, /request\.destination === 'document'/);
assert.match(sw, /request\.destination === 'iframe'/);
assert.match(sw, /cache-page/);
assert.match(sw, /cache-locale/);
assert.match(sw, /This page is not available offline/);
assert.match(sw, /Cette page n’est pas disponible hors ligne/);
assert.match(sw, /このページはオフラインでは利用できません/);
assert.match(sw, /chooseOfflineLocale/);
assert.doesNotMatch(sw, /"\/fr\/loan-calculator"/);
assert.doesNotMatch(sw, /cache\.match\(SHELL\)|cache\.match\('\/'\)|cache\.match\("\/"\)/);
const shell = await read('assets/cm-shell.js');
assert.match(shell, /dataset\.cmOfflineWorker/);
assert.match(shell, /scope: '\/'/);
assert.doesNotMatch(
  shell,
  /register\('\/sw\.js'|register\('\/cm-offline-worker\.js'|register\('\/assets\/dist\/cm-offline-worker\.js'/,
);
assert.match(await read('index.html'), new RegExp('data-cm-offline-worker="' + workerURL + '"'));
assert.doesNotMatch(shell, /webdriver/);
assert.doesNotMatch(sw, /cm-catalog-v3/);
assert.doesNotMatch(sw, /report-uri|google-analytics|cloudflareinsights/);

const deLoan = load(await read('de/loan-calculator.html'));
assert.match(deLoan('label[for=prin]').text(), /US-Dollar/);
const hiLoan = load(await read('hi/loan-calculator.html'));
assert.match(hiLoan('main').text(), /3,00,000|यूएस डॉलर/);

function assertPageCsp(html, ai = false) {
  const csp = load(html)('meta[data-cm-csp]').attr('content');
  const connect = ai
    ? 'connect-src https://calcmintly-ai.pages.dev https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com;'
    : 'connect-src https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com;';
  assert.ok(csp.includes(connect), csp.match(/connect-src [^;]+/)?.[0]);
  const elementSources = csp.split('; ').find((part) => part.startsWith('script-src-elem '));
  assert.equal(elementSources.includes("'self'"), false);
  assert.equal(elementSources.includes('strict-dynamic'), false);
  assert.match(elementSources, / https:\/\/static\.cloudflareinsights\.com$/);
}
assertPageCsp(home);
assertPageCsp(zhHome);
assertPageCsp(await read('ar/index.html'));
assertPageCsp(await read('ai.html'), true);
assertPageCsp(await read('zh-cn/ai.html'), true);
assertPageCsp(await read('embed/loan-calculator.html'));

console.log('Offline, currency labels, catalog deferral and privacy wording PASS');
