(() => {
  'use strict';
  const I = window.CMI18n,
    C = window.CMHomeCopy,
    $ = (id) => document.getElementById(id);
  if (!I || !C || !$('cm-home-grid')) return;
  const priority = [
    'basic-calculator',
    'scientific-calculator',
    'percentage-calculator',
    'loan-calculator',
    'mortgage-calculator',
    'bmi-calculator',
    'age-calculator',
    'unit-converter',
  ];
  const clean = (s) =>
    String(s)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[’'−‐–-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const name = (x) => x.names?.[I.language] || I.translate(x.name),
    domain = (d) => C[I.language]?.domains[d] || C.en.domains[d] || d;
  let page = 1,
    selected = 'all',
    query = $('cm-home-search').value,
    all = null;
  const size = () => (matchMedia('(max-width:639px)').matches ? 6 : 12);
  function remember(list) {
    all = [...list].sort(
      (a, b) =>
        (priority.includes(a.slug) ? priority.indexOf(a.slug) : a.priority || 999) -
        (priority.includes(b.slug) ? priority.indexOf(b.slug) : b.priority || 999),
    );
  }
  function ready() {
    if (all) return Promise.resolve();
    return window.CMCatalogLoad().then(remember);
  }
  function match(x) {
    if (selected === 'all') return true;
    if (selected === 'Dates') return /date|time|age-calculator|countdown|workday/.test(x.slug);
    if (selected === 'Home')
      return (
        [
          'paint-calculator',
          'concrete-calculator',
          'square-area-calculator',
          'rent-vs-buy-calculator',
        ].includes(x.slug) || x.domain === 'Home and Everyday'
      );
    return x.domain === selected;
  }
  function draw() {
    if (!all) return;
    const words = clean(query).split(' ').filter(Boolean),
      rows = all.filter(
        (x) =>
          match(x) &&
          words.every((w) => clean([I.searchText(x), domain(x.domain)].join(' ')).includes(w)),
      );
    if (words.length) {
      const rank = (tool) => {
        const title = clean(name(tool)),
          term = clean(query);
        return title === term ? 0 : title.startsWith(term) ? 1 : title.includes(term) ? 2 : 3;
      };
      rows.sort((a, b) => rank(a) - rank(b));
    }
    showMatches(rows);
    const n = size(),
      pages = Math.max(1, Math.ceil(rows.length / n));
    page = Math.min(pages, Math.max(1, page));
    const start = (page - 1) * n,
      frag = document.createDocumentFragment();
    for (const x of rows.slice(start, start + n)) {
      const a = document.createElement('a');
      a.className = 'cm-directory__tool';
      a.href = I.url('/' + x.slug);
      const d = document.createElement('small');
      d.textContent = domain(x.domain);
      const h = document.createElement('h3');
      h.textContent = name(x);
      h.lang = I.language;
      const p = document.createElement('p');
      p.textContent = x.descriptions?.[I.language] || I.translate(x.description);
      a.append(d, h, p);
      frag.append(a);
    }
    if (!rows.length) {
      const p = document.createElement('p');
      p.textContent = I.t('none');
      frag.append(p);
    }
    $('cm-home-grid').replaceChildren(frag);
    $('cm-home-position').textContent =
      I.t(rows.length === 1 ? 'countOne' : 'count', {
        start: I.number(rows.length ? start + 1 : 0),
        end: I.number(Math.min(start + n, rows.length)),
        count: I.number(rows.length),
      }) +
      ' · ' +
      I.number(page) +
      '/' +
      I.number(pages);
    $('cm-home-prev').disabled = page === 1;
    $('cm-home-next').disabled = page === pages;
    document
      .querySelectorAll('[data-cm-category]')
      .forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cmCategory === selected)));
    I.apply();
  }
  const field = $('cm-home-search'),
    matches = $('cm-home-matches'),
    search = field.closest('[role=search]');
  function showMatches(rows) {
    matches.replaceChildren();
    for (const tool of rows.slice(0, 6)) {
      const a = document.createElement('a');
      a.href = I.url('/' + tool.slug);
      a.textContent = name(tool);
      matches.append(a);
    }
    if (!rows.length) {
      const message = document.createElement('p');
      message.setAttribute('role', 'status');
      message.textContent = I.t('none') + ' · ' + I.t('try');
      matches.append(message);
    }
    matches.hidden = !query.trim() || document.activeElement !== field;
  }
  function runSearch() {
    ready()
      .then(draw)
      .catch(() => {
        const fallback = document.createElement('a');
        fallback.href = I.url('/directory');
        fallback.textContent = I.t('all');
        matches.replaceChildren(fallback);
        matches.hidden = document.activeElement !== field;
      });
  }
  field.addEventListener('input', () => {
    query = field.value;
    selected = 'all';
    page = 1;
    runSearch();
  });
  field.addEventListener('focus', (event) => {
    if (query.trim() && !matches.contains(event.relatedTarget)) runSearch();
  });
  search.addEventListener('focusout', (event) => {
    if (!search.contains(event.relatedTarget)) matches.hidden = true;
  });
  search.addEventListener('keydown', (event) => {
    if (matches.hidden || event.isComposing) return;
    const links = [...matches.querySelectorAll('a')];
    if (event.key === 'Escape') {
      event.preventDefault();
      field.focus();
      matches.hidden = true;
    } else if (event.key === 'Enter' && event.target === field && links[0]) {
      event.preventDefault();
      links[0].click();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && links.length) {
      event.preventDefault();
      const index = links.indexOf(event.target);
      const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? links.length - 1 : index - 1;
      (links[next] || field).focus();
    }
  });
  document.querySelectorAll('[data-cm-category]').forEach((b) =>
    b.addEventListener('click', () => {
      selected = b.dataset.cmCategory;
      page = 1;
      ready()
        .then(draw)
        .catch(() => {});
    }),
  );
  $('cm-home-prev').addEventListener('click', () => {
    page--;
    ready()
      .then(() => {
        draw();
        $('cm-home-grid').scrollIntoView({ block: 'start' });
        $('cm-home-heading').focus({ preventScroll: true });
      })
      .catch(() => {});
  });
  $('cm-home-next').addEventListener('click', () => {
    page++;
    ready()
      .then(() => {
        draw();
        $('cm-home-grid').scrollIntoView({ block: 'start' });
        $('cm-home-heading').focus({ preventScroll: true });
      })
      .catch(() => {});
  });
  let mobile = size() === 6;
  addEventListener('resize', () => {
    if (mobile !== (size() === 6)) {
      mobile = !mobile;
      page = 1;
      if (all) draw();
    }
  });
  document.addEventListener('cm:language', () => {
    if (all) draw();
  });
  document.addEventListener('cm:translations', () => {
    if (all) draw();
  });
  const params = new URLSearchParams(location.search),
    aliases = {
      数学: 'Math and Time',
      金融: 'Finance',
      健康: 'Health',
      日期: 'Dates',
      换算: 'Converters',
      商业: 'Business',
      科技: 'Digital and Technology',
      生活: 'Home and Everyday',
      家居: 'Home',
      出行: 'Home and Everyday',
      教育: 'Math and Time',
      科学: 'Science',
    };
  selected = aliases[params.get('category')] || params.get('domain') || 'all';
  query = params.get('q') || query;
  $('cm-home-search').value = query;
  if (query || selected !== 'all')
    ready()
      .then(draw)
      .catch(() => {});
})();
