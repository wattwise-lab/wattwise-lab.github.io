import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { load } from 'cheerio';
const root = new URL('../', import.meta.url),
  read = (f) => fs.readFile(new URL(f, root), 'utf8'),
  ctx = { window: {} };
vm.runInNewContext(await read('assets/cm-catalog-v3.js'), ctx);
const catalog = ctx.window.CMCatalog;
assert.equal(catalog.length, 500);
assert.equal(new Set(catalog.map((t) => t.slug)).size, 500);
assert.deepEqual(
  [...catalog.map((t) => t.priority)].sort((a, b) => a - b),
  Array.from({ length: 500 }, (_, k) => k + 1),
);
const manifest = JSON.parse(await read('src/asset-manifest.json')),
  mapped = new Map(Object.entries(manifest).map(([source, path]) => [path, source])),
  files = [
    ...catalog.map((t) => t.slug + '.html'),
    ...[
      'index',
      'ai',
      'directory',
      'workspace',
      'ranking',
      'about',
      'methodology',
      'privacy',
      'terms',
      'contact',
      'updates',
      '404',
    ].map((x) => x + '.html'),
  ],
  failures = [],
  titles = new Set(),
  descriptions = new Set();
for (const [source, output] of Object.entries(manifest)) {
  assert.ok(!source.startsWith('assets/dist/'), 'Generated assets cannot become source inputs');
  assert.equal(
    output
      .split('/')
      .at(-1)
      .replace(/\.[a-f0-9]{12}(?=\.(?:js|css)$)/, ''),
    source.split('/').at(-1),
    'Asset fingerprints retain the original source basename',
  );
}
let scriptCount = 0;
for (const file of files) {
  try {
    const html = await read(file),
      $ = load(html),
      slug = file === 'index.html' ? '' : file.slice(0, -5);
    assert.equal($('h1').length, 1, 'one h1');
    assert.equal($('main#main-content').length, 1, 'one semantic main');
    assert.equal($('meta[charset]').attr('charset'), 'utf-8');
    assert.ok(html.indexOf('charset=') < 1024, 'early encoding declaration');
    assert.equal($('meta[name=viewport]').length, 1);
    assert.equal($('link[rel=canonical]').attr('href'), 'https://calcmintly.com/' + slug);
    assert.equal($('.cm-site-header').length, 1, 'one header');
    assert.equal($('.cm-site-footer').length, 1, 'one footer');
    const relatedLinks = $('.cm-expanded__related a')
      .map((_, element) => $(element).attr('href'))
      .get();
    assert.equal(new Set(relatedLinks).size, relatedLinks.length, 'unique related tools');
    for (const href of relatedLinks) {
      assert.notEqual(href, '/' + slug, 'related tools exclude the current calculator');
      assert.ok(
        catalog.some((tool) => href === '/' + tool.slug),
        'related calculator exists',
      );
    }
    if (slug === 'bond-yield-calculator')
      assert.ok(relatedLinks.includes('/bond-duration-calculator'), 'related bond analysis');
    if (slug === 'inflation-calculator') {
      assert.equal($('#inf').attr('min'), '-100', 'native validation allows deflation');
      assert.equal($('#inf').attr('step'), 'any', 'fractional inflation rates remain usable');
    }
    if (
      [
        'unit-converter',
        'data-storage-converter',
        'area-converter',
        'speed-converter',
        'volume-converter',
        'temperature-converter',
        'weight-converter',
      ].includes(slug)
    ) {
      for (const [id, pair] of [
        ['from', 'From unit|原单位'],
        ['to', 'To unit|目标单位'],
      ]) {
        const control = $('#' + id),
          label = control.prev('label');
        assert.equal(control.length, 1, 'one unit selector #' + id);
        assert.equal(label.length, 1, 'unit selector has an adjacent label');
        assert.equal($('label[for="' + id + '"]').length, 1, 'one associated unit label');
        assert.equal(label.attr('for'), id, 'unit label targets its selector');
        assert.equal(label.attr('data-cm-pair'), pair, 'unit label uses the translated key');
        assert.equal(label.text(), pair.split('|')[0], 'English unit label');
      }
    }
    if (slug === 'net-revenue-retention-calculator') {
      assert.ok(
        relatedLinks.includes('/customer-churn-rate-calculator'),
        'related customer retention',
      );
      assert.ok(catalog.some((tool) => tool.slug === 'net-salary-calculator'));
      assert.ok(
        !relatedLinks.includes('/net-salary-calculator'),
        'net alone does not relate salary',
      );
    }
    if (slug === 'race-time-prediction-calculator') {
      assert.ok(relatedLinks.includes('/running-splits-calculator'), 'related running pace');
      assert.ok(catalog.some((tool) => tool.slug === 'jump-height-flight-time-calculator'));
      assert.ok(
        !relatedLinks.includes('/jump-height-flight-time-calculator'),
        'time alone does not relate jumping',
      );
    }
    if (slug === 'hash-collision-probability-calculator') {
      assert.ok(
        relatedLinks.includes('/random-password-entropy-calculator'),
        'related hash entropy',
      );
      assert.ok(
        relatedLinks.includes('/random-search-time-calculator'),
        'related search-space model',
      );
      assert.equal(catalog.find((tool) => tool.slug === slug).domain, 'Digital and Technology');
    }
    if (slug === 'directory') {
      assert.equal($('.category[data-domain="Digital and Technology"] small').text(), '25');
      assert.equal(
        $('#category-mobile option[value="Digital and Technology"]').text(),
        'Digital and Technology · 25',
      );
    }
    assert.equal($('[data-cm-language] option').length, 20);
    assert.equal(
      $('[onclick],[oninput],[onchange],a[href^="javascript:"]').length,
      0,
      'no inline handlers',
    );
    assert.equal($('script[src*="_next"],link[href*="_next"]').length, 0, 'no old router');
    const csp = $('meta[data-cm-csp]').attr('content');
    assert.ok(csp.includes("'strict-dynamic'"), 'hashed script policy');
    const connect =
      file === 'ai.html'
        ? 'connect-src https://calcmintly-ai.pages.dev https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com'
        : 'connect-src https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com';
    assert.ok(csp.includes(connect + ';'), 'Cloudflare RUM connect-src ' + file);
    assert.match(
      csp,
      /^default-src 'self'; script-src .+ 'strict-dynamic' 'self' https:\/\/static\.cloudflareinsights\.com; script-src-elem .+ https:\/\/static\.cloudflareinsights\.com; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; .+; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'self'$/,
      'unchanged CSP directives ' + file,
    );
    const elementSources = csp.split('; ').find((part) => part.startsWith('script-src-elem '));
    assert.ok(elementSources, 'script-src-elem');
    assert.equal(elementSources.includes("'self'"), false, 'script-src-elem excludes self');
    assert.equal(
      elementSources.includes('strict-dynamic'),
      false,
      'script-src-elem excludes strict-dynamic',
    );
    assert.equal(
      elementSources.includes('https://calcmintly.com'),
      false,
      'script-src-elem excludes the page origin',
    );
    const title = $('title').text(),
      description = $('meta[name=description]').attr('content');
    assert.ok(
      title.length >= 50 && title.length <= 60,
      'title length ' + title.length + ' ' + title,
    );
    assert.ok(
      description.length >= 150 && description.length <= 160,
      'description length ' + description.length,
    );
    assert.ok(!titles.has(title), 'unique title');
    assert.ok(!descriptions.has(description), 'unique description');
    titles.add(title);
    descriptions.add(description);
    const metaKeys = $('meta[name],meta[property]')
      .map((_, e) => $(e).attr('name') || $(e).attr('property'))
      .get();
    assert.equal(new Set(metaKeys).size, metaKeys.length, 'deduplicated metadata');
    const ids = $('[id]')
      .map((_, e) => $(e).attr('id'))
      .get();
    assert.equal(new Set(ids).size, ids.length, 'unique element IDs');
    const sources = $('script[src]')
        .map((_, e) => $(e).attr('src'))
        .get(),
      styles = $('link[rel=stylesheet]')
        .map((_, e) => $(e).attr('href'))
        .get();
    assert.equal(new Set(sources).size, sources.length, 'deduplicated scripts');
    assert.equal(new Set(styles).size, styles.length, 'deduplicated styles');
    for (const element of $('script[src],link[rel=stylesheet],img[src]').toArray()) {
      const e = $(element),
        path = (e.attr('src') || e.attr('href')).split('?')[0];
      assert.ok(path.startsWith('/'), 'self-hosted asset');
      const bytes = await fs.readFile(new URL(path.slice(1), root));
      if (element.tagName === 'script') {
        assert.equal(
          e.attr('integrity'),
          'sha256-' + createHash('sha256').update(bytes).digest('base64'),
          'script integrity',
        );
        scriptCount++;
      }
      if (mapped.has(path))
        assert.match(path, /\.[a-f0-9]{12}\.(?:js|css)$/, 'fingerprinted output');
    }
    for (const script of $('script[type="application/ld+json"]').toArray()) {
      const schema = JSON.parse($(script).html());
      assert.equal(schema['@context'], 'https://schema.org');
    }
    if (catalog.some((t) => t.slug === slug)) {
      assert.ok(
        $('script[type="application/ld+json"]')
          .toArray()
          .some((e) =>
            ['WebApplication', 'SoftwareApplication'].includes(JSON.parse($(e).html())['@type']),
          ),
        'calculator schema',
      );
      assert.equal($('.wrap,.kp-wrap').length, 1, 'one calculator wrapper');
      if (!$('body').attr('data-model')) {
        const evidence = $('.cm-formula-meta'),
          version = evidence.find('code[data-cm-formula-version]'),
          sources = JSON.parse(version.attr('data-cm-formula-sources') || 'null'),
          hash = createHash('sha256');
        assert.equal(evidence.length, 1, 'one legacy/keypad formula evidence record');
        assert.ok(Array.isArray(sources) && sources.length > 1, 'formula sources declared');
        assert.deepEqual(sources, [...new Set(sources)].sort(), 'unique sorted formula sources');
        for (const source of sources) {
          assert.match(source, /^assets\/[a-zA-Z0-9/_-]+\.js$/, 'local formula source');
          hash
            .update(source + '\0')
            .update(await read(source))
            .update('\0');
        }
        assert.equal(
          version.text(),
          hash.digest('hex').slice(0, 12),
          'formula version matches sources',
        );
        assert.equal(
          evidence.find('time').attr('datetime'),
          '2026-10-31',
          'recorded example verification date',
        );
        assert.equal(
          evidence.find('time').text(),
          '2026-10-31',
          'visible example verification date',
        );
      }
    }
  } catch (error) {
    failures.push({ file, error: error.message });
  }
}
const home = load(await read('index.html'));
assert.equal(home('.cm-pinned__tool').length, 8);
assert.equal(home('.cm-originals__tool').length, 3);
for (const [key, path] of Object.entries(manifest))
  assert.ok((await fs.stat(new URL(path.slice(1), root))).size > 0, key);
const version = JSON.parse(await read('release-version.json'));
assert.equal(version.catalogTools, 500);
assert.equal(version.locales, 20);
if (process.argv.includes('--strict-i18n')) {
  const coverage = JSON.parse(await read('src/translation-coverage.json'));
  for (const [lang, value] of Object.entries(coverage))
    assert.equal(value.missing, 0, lang + ' translation coverage');
}
if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exitCode = 1;
} else
  console.log(
    'Release structure PASS: ' +
      files.length +
      ' English pages; 500 unique tools; 20 locale controls; metadata, schemas, assets and ' +
      scriptCount +
      ' integrity references checked.',
  );
