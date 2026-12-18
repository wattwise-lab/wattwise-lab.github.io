window.CMI18n = (() => {
  'use strict';
  const languages = {
    en: 'English',
    'zh-CN': '简体中文',
    hi: 'हिन्दी',
    es: 'Español',
    ar: 'العربية',
    fr: 'Français',
    bn: 'বাংলা',
    pt: 'Português',
    id: 'Bahasa Indonesia',
    ur: 'اردو',
    ru: 'Русский',
    de: 'Deutsch',
    ja: '日本語',
    pcm: 'Nigerian Pidgin',
    mr: 'मराठी',
    vi: 'Tiếng Việt',
    te: 'తెలుగు',
    sw: 'Kiswahili',
    ha: 'Hausa',
    tr: 'Türkçe',
  };
  const supported = Object.keys(languages),
    normalize = (x) =>
      supported.includes(x)
        ? x
        : /^zh/i.test(x || '')
          ? 'zh-CN'
          : supported.includes(String(x || '').split('-')[0])
            ? x.split('-')[0]
            : null;
  let stored;
  try {
    stored = localStorage.getItem('calcmintly-language-v2');
  } catch {}
  const params = new URLSearchParams(location.search),
    pathLocale = location.pathname.split('/')[1];
  let lang =
    normalize(params.get('lang')) ||
    window.CMLocaleRoutes?.normalize(pathLocale) ||
    (document.documentElement.hasAttribute('data-cm-localized-routes') &&
      normalize(document.documentElement.lang)) ||
    normalize(stored) ||
    normalize(navigator.language) ||
    'en';
  const originalText = new WeakMap(),
    appliedText = new WeakMap(),
    originalAttrs = new WeakMap(),
    missing = new Set(),
    loads = new Map(),
    compiled = new Map(),
    memo = new Map();
  const oldEn = window.CMLegacyCopy?.en || {},
    reverse = new Map(Object.entries(oldEn).map(([zh, en]) => [en, zh]));
  const explicitKeys = new Map(
    Object.entries(window.CMUiCopy?.en || {})
      .filter(([, value]) => typeof value === 'string')
      .map(([key, value]) => [value, key]),
  );
  const moneyCodes = new Set(['USD', 'EUR', 'JPY', 'TWD', 'GBP', 'CNY', 'INR', 'CAD', 'AUD']);
  const moneyNames = new Map();
  function formatLocale(locale = lang) {
    return locale === 'pcm' ? 'en-NG' : locale;
  }
  function translationsReady() {
    return lang === 'en' || Boolean(window.CMTranslations?.[lang]);
  }
  function currencyDisplayName(code, locale = lang) {
    const language = formatLocale(locale);
    const key = language + ':' + code;
    if (moneyNames.has(key)) return moneyNames.get(key);
    let name = code;
    try {
      name =
        new Intl.DisplayNames(language, { type: 'currency', fallback: 'code' }).of(code) || code;
    } catch {}
    moneyNames.set(key, name);
    return name;
  }
  // Keep in step with scripts/money-locale.mjs. ドル on money labels means US dollars.
  function normalizeJaDollars(text) {
    if (lang !== 'ja' || !text || !text.includes('ドル')) return text;
    return text
      .replaceAll('（ドル）', '（米ドル）')
      .replaceAll('(ドル)', '(米ドル)')
      .replaceAll('名目ドル', '名目米ドル')
      .replaceAll('将来ドル', '将来米ドル')
      .replace(/([\d}\s])ドル/g, (full, mark) => mark + '米ドル');
  }
  function moneyPhrase(intPart, frac, name) {
    const value = Number(String(intPart).replaceAll(',', '') + (frac ? '.' + frac : ''));
    if (!Number.isFinite(value)) return null;
    const digits = frac ? frac.length : 0;
    return (
      new Intl.NumberFormat(formatLocale(), {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value) +
      '\u00a0' +
      name
    );
  }
  // Dollar amounts on this site are US dollars. A trailing "$" is the same amount.
  function presentMoney(text) {
    if (!text) return text;
    let out = normalizeJaDollars(text);
    if (out.indexOf('$') < 0 && out.indexOf('USD') < 0 && out.indexOf('＄') < 0) return out;
    const name = currencyDisplayName('USD');
    out = out.replace(/[（(]\s*[$＄]\s*[）)]/g, (mark) =>
      mark.includes('（') || mark.includes('）') ? '（' + name + '）' : '(' + name + ')',
    );
    out = out.replace(/([（(])\s*USD\b/g, (whole, open) => open + name);
    // A result that is only "$64.00" stays in currency-symbol form.
    if (!/^(?:US)?[$＄]\d[\d,.]*$/.test(out.trim())) {
      const amount = (full, intPart, frac) => moneyPhrase(intPart, frac, name) || full;
      out = out.replace(/(?:US)?[$＄](\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,4}))?/g, amount);
      out = out.replace(
        /(?<![\p{L}])(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,4}))?[ \t\u00a0\u202f]*(?:US)?[$＄](?!\d)/gu,
        amount,
      );
    }
    return out;
  }
  function ensureTranslations(locale = lang) {
    if (locale === 'en' || window.CMTranslations?.[locale]) return Promise.resolve();
    if (loads.has(locale)) return loads.get(locale);
    const path = window.CMTranslationAssets?.[locale];
    if (!path) return Promise.resolve();
    const promise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = path;
      const integrity = window.CMTranslationIntegrity?.[locale];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.async = true;
      script.onload = () => {
        compiled.delete(locale);
        memo.delete(locale);
        if (lang === locale) {
          apply();
          translateTree(document.body);
          document.dispatchEvent(
            new CustomEvent('cm:translations', { detail: { language: locale } }),
          );
        }
        resolve();
      };
      script.onerror = () => {
        loads.delete(locale);
        script.remove();
        resolve();
      };
      document.head.append(script);
    });
    loads.set(locale, promise);
    return promise;
  }
  function dictionary() {
    const raw = window.CMTranslations?.[lang];
    if (!raw) return null;
    if (!compiled.has(lang))
      compiled.set(lang, {
        messages: raw.messages,
        templates: (raw.templates || []).map((x) => ({ ...x, regex: new RegExp(x.pattern, 'u') })),
      });
    return compiled.get(lang);
  }
  function t(key, values = {}) {
    const resolved = key === 'count' && Number(values.count) === 1 ? 'countOne' : key;
    let s =
      window.CMUiCopy?.[lang]?.[resolved] ??
      window.CMHomeCopy?.[lang]?.[resolved] ??
      window.CMUiCopy?.en?.[resolved] ??
      window.CMHomeCopy?.en?.[resolved] ??
      key;
    for (const [k, v] of Object.entries(values)) s = s.replaceAll('{' + k + '}', String(v));
    return s;
  }
  function translate(source) {
    if (!source || !source.trim()) return source;
    if (/^(?:https?:\/\/\S+|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(source.trim())) return source;
    const text = source.trim().replace(/\s+/g, ' '),
      pad = source.match(/^\s*/)[0],
      tail = source.match(/\s*$/)[0];
    let value;
    const explicit = explicitKeys.get(text);
    if (explicit) value = window.CMUiCopy?.[lang]?.[explicit];
    const data = dictionary();
    if (!value && data) {
      value = data.messages[text];
      if (!value && lang !== 'en') {
        if (!memo.has(lang)) memo.set(lang, new Map());
        const cache = memo.get(lang);
        if (cache.has(text)) value = cache.get(text);
        else {
          for (const template of data.templates) {
            const match = template.regex.exec(text);
            if (!match) continue;
            const parts = Object.fromEntries(
              template.indices.map((index, k) => [index, match[k + 1]]),
            );
            value = template.target.replace(/\{(\d+)\}/g, (whole, index) => parts[index] ?? whole);
            break;
          }
          if (cache.size > 5000) cache.clear();
          cache.set(text, value || null);
        }
      }
    }
    if (!value && lang === 'zh-CN' && /[\u3400-\u9fff]/.test(source)) return source;
    if (!value) {
      const key = reverse.get(text) || text;
      value = window.CMLegacyCopy?.[lang]?.[key];
    }
    if (!value && window.CMFieldCopy) value = window.CMFieldCopy[lang]?.[text];
    if (!value && lang !== 'en' && /[A-Za-z]{3}/.test(text)) missing.add(text);
    return presentMoney(pad + (value || text) + tail);
  }
  function pick(pair) {
    const [en, zh] = String(pair).split('|');
    return lang === 'zh-CN' ? zh || en : translate(en);
  }
  function message(source, values) {
    return pick(source).replace(/\{(\d+)\}/g, (whole, index) =>
      values[index] === undefined ? whole : String(values[index]),
    );
  }
  function number(value, options = {}) {
    const small = Number.isFinite(value) && value !== 0 && Math.abs(value) < 0.000001,
      large = Number.isFinite(value) && Math.abs(value) >= 1e16;
    return new Intl.NumberFormat(lang === 'pcm' ? 'en-NG' : lang, {
      ...(small || large ? { notation: 'scientific' } : {}),
      ...options,
    }).format(Object.is(value, -0) ? 0 : value);
  }
  function currency(value, code = 'USD', options = {}) {
    const locale = formatLocale();
    try {
      if (options.currencyDisplay) {
        return new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: code,
          ...options,
        }).format(value);
      }
      const digits = {};
      for (const key of [
        'minimumFractionDigits',
        'maximumFractionDigits',
        'minimumSignificantDigits',
        'maximumSignificantDigits',
        'notation',
      ])
        if (options[key] !== undefined) digits[key] = options[key];
      if (
        digits.minimumFractionDigits === undefined &&
        digits.maximumFractionDigits === undefined &&
        !digits.notation
      ) {
        digits.minimumFractionDigits = 2;
        digits.maximumFractionDigits = 2;
      }
      return (
        new Intl.NumberFormat(locale, digits).format(Object.is(value, -0) ? 0 : value) +
        '\u00a0' +
        currencyDisplayName(code, locale)
      );
    } catch {
      return String(value) + ' ' + code;
    }
  }
  function toolName(tool) {
    return tool?.names?.[lang] || translate(tool?.name || '');
  }
  function toolDescription(tool) {
    return tool?.descriptions?.[lang] || translate(tool?.description || '');
  }
  function searchText(tool) {
    return [
      toolName(tool),
      toolDescription(tool),
      tool.name,
      tool.description,
      ...Object.values(tool.names || {}),
      ...Object.values(tool.descriptions || {}),
      tool.keywords,
      tool.slug,
    ]
      .filter(Boolean)
      .join(' ');
  }
  function unit(source, value = 2) {
    const money = String(source).match(/^([A-Z]{3})(?:\/(?:month|year|hour|call|order))?$/);
    if (money && moneyCodes.has(money[1])) {
      const name = currencyDisplayName(money[1]);
      if (source === money[1]) return name;
      const composed = CMData.unit(source, value, lang, translate, t);
      if (composed.startsWith(money[1] + '/')) return name + composed.slice(money[1].length);
      return name;
    }
    return CMData.unit(source, value, lang, translate, t);
  }

  function url(path, locale = lang) {
    if (document.documentElement.hasAttribute('data-cm-localized-routes') && window.CMLocaleRoutes)
      return window.CMLocaleRoutes.url(path, locale, location.origin);
    const u = new URL(path, location.origin);
    if (u.origin !== location.origin || /^(mailto|tel):/.test(path)) return path;
    const bits = u.pathname.split('/').filter(Boolean);
    if (bits.length === 0 || (bits.length === 1 && supported.includes(bits[0]))) {
      u.pathname = locale === 'en' ? '/' : '/' + locale + '/';
      u.searchParams.delete('lang');
    } else u.searchParams.set('lang', locale);
    return u.pathname + u.search + u.hash;
  }
  function updateMetadata() {
    if (!translationsReady()) return;
    const body = document.body;
    if (!body?.hasAttribute('data-cm-page-name') || !window.CMMetadata) return;
    const preferredName = window.CMCatalog?.find((tool) => tool.name === body.dataset.cmPageName)
      ?.names?.[lang];
    const metadata =
      lang === 'en'
        ? { title: body.dataset.cmTitleEn, description: body.dataset.cmDescriptionEn }
        : body.dataset.cmPageKind === 'info'
          ? {
              title: translate(body.dataset.cmTitleEn),
              description: translate(body.dataset.cmDescriptionEn),
            }
          : window.CMMetadata.forPage(
              preferredName || translate(body.dataset.cmPageName),
              translate(body.dataset.cmPagePurpose),
              translate,
              lang,
            );
    if (metadata.title) document.title = metadata.title;
    for (const element of document.querySelectorAll(
      'meta[property="og:title"],meta[name="twitter:title"]',
    ))
      element.content = metadata.title;
    if (metadata.description)
      for (const element of document.querySelectorAll(
        'meta[name=description],meta[property="og:description"],meta[name="twitter:description"]',
      ))
        element.content = metadata.description;
    const canonicalPath = body.dataset.cmCanonicalPath || location.pathname;
    const canonical = 'https://calcmintly.com' + url(canonicalPath, lang).split('?')[0];
    const canonicalLink = document.querySelector('link[rel=canonical]');
    if (canonicalLink) canonicalLink.href = canonical;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = canonical;
    for (const link of document.querySelectorAll('link[rel=alternate][hreflang]')) {
      const alternate = link.getAttribute('hreflang');
      link.href =
        'https://calcmintly.com' +
        url(location.pathname, alternate === 'x-default' ? 'en' : alternate).split('?')[0];
    }
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.content = lang.replace('-', '_');
    for (const script of document.querySelectorAll('script[data-cm-schema-source]')) {
      const schema = JSON.parse(script.dataset.cmSchemaSource);
      function localize(value, key) {
        if (Array.isArray(value)) return value.map((x) => localize(x, key));
        if (value && typeof value === 'object')
          return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, k)]));
        if (typeof value !== 'string' || key.startsWith('@')) return value;
        if (
          ['url', 'item', 'mainEntityOfPage'].includes(key) &&
          value.startsWith('https://calcmintly.com')
        )
          return (
            'https://calcmintly.com' +
            url(value.replace('https://calcmintly.com', location.origin), lang)
          );
        return ['name', 'description', 'text'].includes(key) ? translate(value) : value;
      }
      const localized = localize(schema, '');
      if (['WebApplication', 'SoftwareApplication', 'WebSite'].includes(schema['@type']))
        localized.inLanguage = lang;
      const result = JSON.stringify(localized).replaceAll('<', '\\u003c');
      if (script.textContent !== result) script.textContent = result;
    }
  }
  function options(select) {
    select.replaceChildren(...supported.map((l) => new Option(languages[l], l)));
    select.value = lang;
    select.setAttribute('aria-label', t('language'));
  }
  function apply(root = document) {
    document.documentElement.lang = lang;
    document.documentElement.dir = ['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr';
    const tools = new Map((window.CMCatalog || []).map((tool) => [tool.slug, tool]));
    root.querySelectorAll?.('[data-cm-tool-slug]').forEach((element) => {
      const tool = tools.get(element.dataset.cmToolSlug);
      if (tool) element.textContent = toolName(tool);
    });
    root.querySelectorAll?.('[data-cm-i18n]').forEach((e) => (e.textContent = t(e.dataset.cmI18n)));
    if (translationsReady())
      root
        .querySelectorAll?.('[data-cm-pair]')
        .forEach((e) => (e.textContent = pick(e.dataset.cmPair)));
    root
      .querySelectorAll?.('[data-cm-placeholder]')
      .forEach((e) => (e.placeholder = t(e.dataset.cmPlaceholder)));
    root
      .querySelectorAll?.('[data-cm-label]')
      .forEach((e) => e.setAttribute('aria-label', t(e.dataset.cmLabel)));
    root.querySelectorAll?.('[data-cm-href]').forEach((a) => (a.href = url(a.dataset.cmHref)));
    if (document.documentElement.hasAttribute('data-cm-localized-routes'))
      root.querySelectorAll?.('a[href]:not([data-cm-href]):not([download])').forEach((a) => {
        const href = a.getAttribute('href');
        if (href && !href.startsWith('#')) a.href = url(href);
      });
    root.querySelectorAll?.('[data-cm-language]').forEach(options);
    root.querySelectorAll?.('[data-cm-value]').forEach((element) => {
      const value = Number(element.dataset.cmValue),
        digits = Number(element.dataset.cmSignificantDigits),
        fractionDigits = Number(element.dataset.cmFractionDigits);
      if (Number.isFinite(value))
        element.textContent =
          number(value, {
            ...(Number.isInteger(fractionDigits) && fractionDigits >= 0 && fractionDigits <= 4
              ? { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }
              : {
                  maximumSignificantDigits:
                    Number.isInteger(digits) && digits >= 1 && digits <= 21 ? digits : 12,
                  ...(element.dataset.cmNotation === 'scientific'
                    ? { notation: 'scientific' }
                    : {}),
                }),
          }) + (element.dataset.cmUnit ? ' ' + unit(element.dataset.cmUnit, value) : '');
    });
  }
  function bidiParts(source) {
    if (!/[0-9٠-٩۰-۹]/.test(source)) return [{ text: source, ltr: false }];
    const digits = '[0-9٠-٩۰-۹]',
      amount = '[+\\-−]?' + digits + '+(?:[.,٫٬]' + digits + '+)*(?:[eE][+\\-−]?' + digits + '+)?',
      unitAtom = '(?:[A-Za-zµμΩ°%][A-Za-zµμΩ°%²³⁻¹·]*[23]?|\\([A-Za-zµμΩ°%²³⁻¹·]+\\))',
      unit = unitAtom + '(?:/' + unitAtom + ')*',
      quantity = amount + '(?:[ \\t\\u00a0]*' + unit + ')?',
      operand = '(?:\\([ \\t]*)?' + quantity + '(?:[ \\t]*\\))?',
      operator = '[=≈≠<>≤≥+−×÷*/^\\-]',
      expression = new RegExp(
        '(?<![A-Za-z0-9٠-٩۰-۹_])' + operand + '(?:[ \\t]*' + operator + '[ \\t]*' + operand + ')*',
        'gu',
      ),
      binary = new RegExp(quantity + '[ \\t]*' + operator + '[ \\t]*' + quantity, 'u'),
      legacyUnits = new Set(
        'ft ft² ft³ in in² in³ yd yd² yd³ mi mi² lb lbs oz mg cm² cm³ mm³ km² L mL ml gal qt pt ha acre acres mu ac min h'.split(
          ' ',
        ),
      ),
      knownUnit = (value) =>
        CMData.isUnitSymbol(value) ||
        legacyUnits.has(value) ||
        (value.includes('/') &&
          value.split('/').every((part) => CMData.isUnitSymbol(part) || legacyUnits.has(part))),
      parts = [];
    let cursor = 0;
    for (const match of source.matchAll(expression)) {
      const text = match[0],
        units = [...text.matchAll(new RegExp(unit, 'gu'))];
      if (
        /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(text) ||
        (!binary.test(text) && !units.some((entry) => knownUnit(entry[0])))
      )
        continue;
      if (match.index > cursor) parts.push({ text: source.slice(cursor, match.index), ltr: false });
      parts.push({ text, ltr: true });
      cursor = match.index + text.length;
    }
    if (cursor < source.length || !parts.length)
      parts.push({ text: source.slice(cursor), ltr: false });
    return parts;
  }
  function legacyMathParent(parent) {
    return Boolean(
      parent?.closest('.cm-tool [data-cm-section]') &&
      !parent.closest(
        '.cm-expanded,.hero,form,input,select,textarea,button,output,script,style,noscript,code,pre,time,bdi,[data-cm-no-translate],[data-cm-value],.big,.metric',
      ),
    );
  }
  function renderBidiSource(wrapper) {
    const value = translate(wrapper.getAttribute('data-cm-bidi-source')),
      parts = ['ar', 'ur'].includes(lang) ? bidiParts(value) : [{ text: value, ltr: false }],
      children = [...wrapper.childNodes];
    if (
      children.length === parts.length &&
      parts.every((part, index) => {
        const child = children[index];
        return part.ltr
          ? child.nodeType === Node.ELEMENT_NODE &&
              child.tagName === 'BDI' &&
              child.getAttribute('dir') === 'ltr' &&
              child.childNodes.length === 1 &&
              child.firstChild.nodeType === Node.TEXT_NODE &&
              child.textContent === part.text
          : child.nodeType === Node.TEXT_NODE && child.textContent === part.text;
      })
    )
      return;
    wrapper.replaceChildren(
      ...parts.map((part) => {
        if (!part.ltr) return document.createTextNode(part.text);
        const span = document.createElement('bdi');
        span.setAttribute('dir', 'ltr');
        span.textContent = part.text;
        return span;
      }),
    );
  }
  function translateTree(root) {
    if (!translationsReady()) return;
    const managed = [...(root.querySelectorAll?.('[data-cm-bidi-source]') || [])];
    if (root.matches?.('[data-cm-bidi-source]')) managed.unshift(root);
    for (const wrapper of managed)
      if (legacyMathParent(wrapper.parentElement)) renderBidiSource(wrapper);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const replacements = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (
        !parent ||
        parent.closest(
          'script,style,noscript,code,pre,textarea,[data-cm-no-translate],[data-cm-tool-slug],[data-cm-i18n],[data-cm-pair],[data-t],.kp-value,.kp-expression,.metric strong',
        )
      )
        continue;
      let original = originalText.get(node);
      if (!original || (appliedText.has(node) && appliedText.get(node) !== node.textContent)) {
        original = parent.hasAttribute('data-cm-source')
          ? parent.getAttribute('data-cm-source')
          : node.textContent;
        originalText.set(node, original);
      }
      const value = translate(original);
      if (
        ['ar', 'ur'].includes(lang) &&
        legacyMathParent(parent) &&
        !parent.closest('[dir="ltr"]') &&
        bidiParts(value).some((part) => part.ltr)
      ) {
        replacements.push({ node, original });
        continue;
      }
      if (node.textContent !== value) node.textContent = value;
      appliedText.set(node, value);
    }
    // Replacing after traversal preserves the walker's next text node and later paragraphs.
    for (const { node, original } of replacements) {
      const wrapper = document.createElement('span');
      wrapper.setAttribute('data-cm-bidi-source', original);
      wrapper.setAttribute('data-cm-no-translate', '');
      renderBidiSource(wrapper);
      node.replaceWith(wrapper);
    }
    root.querySelectorAll?.('[placeholder],[aria-label],[alt]').forEach((el) => {
      if (el.matches('[data-cm-language],[data-cm-placeholder],[data-cm-label],[data-aria]'))
        return;
      let originals = originalAttrs.get(el);
      if (!originals) {
        originals = {
          placeholder:
            el.getAttribute('data-cm-source-placeholder') ?? el.getAttribute('placeholder'),
          'aria-label':
            el.getAttribute('data-cm-source-aria-label') ?? el.getAttribute('aria-label'),
          alt: el.getAttribute('data-cm-source-alt') ?? el.getAttribute('alt'),
        };
        originalAttrs.set(el, originals);
      }
      for (const [k, v] of Object.entries(originals))
        if (v !== null) el.setAttribute(k, translate(v));
    });
  }
  function setLanguage(value, { navigate = false } = {}) {
    const next = normalize(value);
    if (!next) return;
    lang = next;
    try {
      localStorage.setItem('calcmintly-language-v2', lang);
    } catch {}
    if (navigate) {
      location.assign(url(location.href, lang));
      return;
    }
    const u = new URL(location.href);
    if (document.documentElement.hasAttribute('data-cm-localized-routes')) {
      const path = url(location.href, lang);
      history.replaceState(history.state, '', path);
    } else if (!supported.includes(u.pathname.split('/')[1])) {
      u.searchParams.set('lang', lang);
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }
    apply();
    document.dispatchEvent(new CustomEvent('cm:language', { detail: { language: lang } }));
    ensureTranslations(lang);
  }
  function observe() {
    const root = document.querySelector('main,.wrap') || document.body;
    let queued = false;
    const observer = new MutationObserver((records) => {
      if (
        queued ||
        !records.some((record) => {
          const node =
            record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
          if (!node) return false;
          return !node.closest?.(
            'script,style,code,pre,textarea,input,[data-cm-no-translate],[data-cm-i18n],[data-cm-pair],[data-cm-value],.kp-value,.kp-expression',
          );
        })
      )
        return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        translateTree(root);
      });
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    translateTree(root);
  }
  apply();
  ensureTranslations(lang);
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', observe, { once: true });
  else observe();
  return {
    languages,
    supported,
    normalize,
    get language() {
      return lang;
    },
    get formatLocale() {
      return lang === 'pcm' ? 'en-NG' : lang;
    },
    currency,
    toolName,
    toolDescription,
    searchText,
    t,
    translate,
    pick,
    message,
    number,
    unit,
    url,
    options,
    updateMetadata,
    apply,
    translateTree,
    setLanguage,
    ensureTranslations,
    missing,
  };
})();
