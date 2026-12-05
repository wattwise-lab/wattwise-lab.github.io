(() => {
  'use strict';
  const I = window.CMI18n,
    $ = (id) => document.getElementById(id);
  let catalog = window.CMCatalog || [];
  function catalogReady() {
    return catalog.length >= 500;
  }
  function adoptCatalog() {
    if (Array.isArray(window.CMCatalog) && window.CMCatalog.length >= 500)
      catalog = window.CMCatalog;
  }
  function ensureCatalog() {
    adoptCatalog();
    if (catalogReady()) return Promise.resolve(catalog);
    if (!window.CMCatalogLoad) return Promise.reject(new Error('catalog'));
    return window.CMCatalogLoad().then((list) => {
      catalog = list;
      return list;
    });
  }
  let page = 1;
  const size = 25;
  const pair = (value) => I.pick(value),
    name = (x) => x.names?.[I.language] || I.translate(x.name),
    domain = (x) => window.CMHomeCopy?.[I.language]?.domains?.[x.domain] || I.translate(x.domain);
  function syncUsage() {
    const enabled = Boolean(window.CMLocalUsage?.enabled());
    const toggle = $('cm-usage-toggle');
    const mode = $('cm-ranking-mode');
    const local = mode?.querySelector('[value=local]');
    if (toggle) toggle.checked = enabled;
    if (local) local.disabled = !enabled;
    if (!enabled && mode?.value === 'local') {
      mode.value = 'editorial';
      return true;
    }
    return false;
  }
  function draw() {
    syncUsage();
    const query = $('cm-ranking-search').value.trim().toLocaleLowerCase(),
      category = $('cm-ranking-category').value,
      mode = $('cm-ranking-mode').value,
      counts = window.CMLocalUsage.read();
    let rows = catalog.filter(
      (x) =>
        (category === 'all' || x.domain === category) &&
        (!query ||
          [x.name, ...Object.values(x.names || {}), name(x), x.keywords, x.description, domain(x)]
            .join(' ')
            .toLocaleLowerCase()
            .includes(query)),
    );
    rows.sort((a, b) =>
      mode === 'local'
        ? (counts[b.slug] || 0) - (counts[a.slug] || 0) || a.priority - b.priority
        : a.priority - b.priority,
    );
    if (mode === 'local') rows = rows.filter((x) => counts[x.slug]);
    const pages = Math.max(1, Math.ceil(rows.length / size));
    page = Math.min(page, pages);
    const list = $('cm-ranking-list');
    list.replaceChildren();
    for (const x of rows.slice((page - 1) * size, page * size)) {
      const li = document.createElement('li'),
        rank = document.createElement('span'),
        body = document.createElement('div'),
        link = document.createElement('a'),
        p = document.createElement('p'),
        small = document.createElement('small'),
        add = document.createElement('a');
      rank.className = 'cm-ranking__number';
      rank.textContent = mode === 'local' ? String(counts[x.slug]) : String(x.priority);
      rank.setAttribute(
        'aria-label',
        pair(
          mode === 'local' ? 'Device visits|本机使用访问次数' : 'Selection priority|编选优先级',
        ) +
          ' ' +
          rank.textContent,
      );
      link.href = I.url('/' + x.slug);
      link.textContent = name(x);
      p.textContent = x.descriptions?.[I.language] || I.translate(x.description);
      small.textContent = domain(x);
      add.className = 'cm-ranking__add';
      add.href = I.url('/workspace?add=' + x.slug);
      add.textContent = I.t('addWorkspace');
      body.append(small, link, p);
      li.append(rank, body, add);
      list.append(li);
    }
    $('cm-ranking-empty').hidden = rows.length > 0;
    $('cm-ranking-position').textContent =
      (rows.length ? (page - 1) * size + 1 : 0) +
      '–' +
      Math.min(page * size, rows.length) +
      ' / ' +
      rows.length;
    $('cm-ranking-prev').disabled = page === 1;
    $('cm-ranking-next').disabled = page === pages;
  }
  function fillCategories() {
    const category = $('cm-ranking-category'),
      current = category.value;
    category.replaceChildren(
      new Option(I.t('all'), 'all'),
      ...[...new Set(catalog.map((x) => x.domain))].map(
        (d) => new Option(window.CMHomeCopy?.[I.language]?.domains?.[d] || I.translate(d), d),
      ),
    );
    category.value = [...category.options].some((option) => option.value === current)
      ? current
      : 'all';
  }
  function show(resetPage) {
    if (resetPage) page = 1;
    ensureCatalog()
      .then(() => {
        fillCategories();
        draw();
      })
      .catch(() => {});
  }
  $('cm-ranking-search').addEventListener('input', () => show(true));
  for (const id of ['cm-ranking-category', 'cm-ranking-mode'])
    $(id).addEventListener('change', () => show(true));
  $('cm-ranking-category').addEventListener('focus', () => {
    if (!catalogReady()) show(false);
  });
  $('cm-ranking-prev').addEventListener('click', () => {
    page--;
    show(false);
    $('cm-ranking-list').focus();
  });
  $('cm-ranking-next').addEventListener('click', () => {
    page++;
    show(false);
    $('cm-ranking-list').focus();
  });
  $('cm-usage-toggle').addEventListener('change', () => {
    if (!window.CMLocalUsage.set($('cm-usage-toggle').checked)) {
      $('cm-usage-status').textContent = pair(
        'This browser could not save the preference.|此浏览器无法保存该偏好。',
      );
      syncUsage();
    }
  });
  function localize() {
    I.apply();
    I.translateTree(document.querySelector('main'));
    syncUsage();
    if (!catalogReady()) return;
    fillCategories();
    draw();
  }
  document.addEventListener('cm:language', localize);
  document.addEventListener('cm:translations', localize);
  document.addEventListener('cm:usage', () => {
    syncUsage();
    if (catalogReady()) draw();
  });
  localize();
})();
