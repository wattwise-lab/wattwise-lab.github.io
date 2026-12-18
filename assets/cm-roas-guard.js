/* Return on ad spend guardrail. The three-input model is unchanged. */
(function (root) {
  'use strict';
  function guard(v) {
    const margin = v.m / 100;
    const roas = v.s > 0 ? v.r / v.s : null;
    const breakEven = margin > 0 ? 1 / margin : null;
    const after = v.r * margin - v.s;
    const maxSpend = v.r * margin;
    const minMargin = v.r > 0 ? (100 * v.s) / v.r : null;
    const minRevenue = margin > 0 ? v.s / margin : null;
    const safety = breakEven > 0 && roas !== null ? (roas / breakEven - 1) * 100 : null;
    const band = [0.95, 1.05].map((factor) => {
      const next = Math.min(100, Math.max(0, v.m * factor));
      const fraction = next / 100;
      return { margin: next, breakEven: fraction > 0 ? 1 / fraction : null };
    });
    return {
      roas,
      breakEven,
      after,
      maxSpend,
      minMargin,
      minRevenue,
      safety,
      losing: after < -1e-9,
      band,
    };
  }
  function stableValue(value) {
    if (Array.isArray(value)) return value.map(stableValue);
    if (value && typeof value === 'object')
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, stableValue(value[key])]),
      );
    if (typeof value === 'number')
      return Number.isFinite(value) ? Math.round(value * 1e8) / 1e8 : null;
    return value ?? null;
  }
  function receiptId(tool, body) {
    const text = JSON.stringify(stableValue({ tool, body }));
    let hash = 0xcbf29ce484222325n;
    for (let i = 0; i < text.length; i++) {
      hash ^= BigInt(text.charCodeAt(i));
      hash = BigInt.asUintN(64, hash * 0x100000001b3n);
    }
    return 'cmr-' + hash.toString(16).padStart(16, '0');
  }
  function limitDigits(value, digits, mode) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return null;
    const factor = 10 ** digits;
    const scaled = value * factor;
    const epsilon = 1e-8;
    const rounded =
      mode === 'up'
        ? Math.ceil(scaled - epsilon)
        : mode === 'down'
          ? Math.floor(scaled + epsilon)
          : Math.round(scaled);
    return rounded / factor;
  }
  function shareQuery(values, lock) {
    const params = new URLSearchParams();
    params.set('share', '1');
    params.set('lock', lock === 'spend' ? 'spend' : 'margin');
    params.set('revenue', String(values.r));
    params.set('spend', String(values.s));
    params.set('margin', String(values.m));
    return params.toString();
  }
  function parseShare(search) {
    let params;
    try {
      params = new URLSearchParams(typeof search === 'string' ? search : '');
    } catch {
      return null;
    }
    if (params.get('share') !== '1') return null;
    const values = {
      r: Number(params.get('revenue')),
      s: Number(params.get('spend')),
      m: Number(params.get('margin')),
    };
    if (![values.r, values.s, values.m].every((value) => Number.isFinite(value))) return null;
    if (values.r < 0 || values.r > 1e15) return null;
    if (values.s < 1e-12 || values.s > 1e15) return null;
    if (values.m < 0 || values.m > 100) return null;
    return { values, lock: params.get('lock') === 'spend' ? 'spend' : 'margin' };
  }
  root.CMRoasGuard = Object.freeze({ guard, receiptId, shareQuery, parseShare, limitDigits });
  const doc = root.document;
  if (!doc || doc.body?.dataset?.model !== 'return-on-ad-spend-calculator') return;
  const $ = (id) => doc.getElementById(id);
  const I = () => root.CMI18n;
  const text = (pair) => I().pick(pair);
  const num = (value, digits, min = digits) =>
    I().number(value, { minimumFractionDigits: min, maximumFractionDigits: digits });
  let lock = 'margin';
  let last = null;
  let summary = '';
  let link = '';
  const shared = parseShare(root.location.search);
  if (shared) {
    $('r').value = String(shared.values.r);
    $('s').value = String(shared.values.s);
    $('m').value = String(shared.values.m);
    lock = shared.lock;
  }
  $('cm-reset').addEventListener('click', () => {
    lock = 'margin';
  });
  function el(tag, className) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    return node;
  }
  function ensure() {
    if ($('roas-guard')) return;
    const hero = doc.querySelector('.hero');
    const panel = el('section', 'card cm-guard');
    panel.id = 'roas-guard';
    const title = el('h2');
    title.id = 'roas-guard-title';
    const group = el('div', 'lock-toggle');
    group.id = 'roas-locks';
    group.setAttribute('role', 'group');
    for (const [id, value] of [
      ['roas-lock-margin', 'margin'],
      ['roas-lock-spend', 'spend'],
    ]) {
      const button = el('button');
      button.type = 'button';
      button.id = id;
      button.addEventListener('click', () => {
        lock = value;
        if (last) draw(last);
      });
      group.append(button);
    }
    const guidance = el('p', 'cm-guard__lead');
    guidance.id = 'roas-guidance';
    guidance.setAttribute('role', 'status');
    const lever = el('p', 'cm-guard__lever');
    lever.id = 'roas-lever';
    const gauge = el('div', 'cm-guard__gauge');
    const track = el('div', 'cm-guard__track');
    track.id = 'roas-track';
    const loss = el('div', 'cm-guard__loss');
    loss.id = 'roas-loss';
    const safe = el('div', 'cm-guard__safe');
    safe.id = 'roas-safe';
    const mark = el('span', 'cm-guard__mark');
    mark.id = 'roas-mark';
    const legend = el('div', 'cm-guard__legend');
    legend.id = 'roas-legend';
    track.append(loss, safe);
    gauge.append(track, mark, legend);
    const metrics = el('dl', 'cm-expanded__results');
    metrics.id = 'roas-metrics';
    const bandTitle = el('h3');
    bandTitle.id = 'roas-band-title';
    const bandNote = el('p', 'cm-expanded__note');
    bandNote.id = 'roas-band-note';
    const band = el('dl', 'cm-expanded__results');
    band.id = 'roas-band';
    const receipt = el('div', 'cm-guard__receipt');
    const receiptTitle = el('h3');
    receiptTitle.id = 'roas-receipt-title';
    const lead = el('p', 'cm-guard__lead');
    lead.id = 'roas-receipt-lead';
    const meta = el('dl', 'cm-expanded__results');
    meta.id = 'roas-receipt-meta';
    const actions = el('div', 'cm-expanded__actions');
    const copySummary = el('button');
    copySummary.type = 'button';
    copySummary.id = 'roas-copy-summary';
    const copyLink = el('button');
    copyLink.type = 'button';
    copyLink.id = 'roas-copy-link';
    const note = el('p', 'cm-expanded__note');
    note.id = 'roas-receipt-note';
    const status = el('p', 'cm-expanded__status');
    status.id = 'roas-status';
    status.setAttribute('role', 'status');
    actions.append(copySummary, copyLink);
    receipt.append(receiptTitle, lead, meta, actions, note, status);
    panel.append(title, group, guidance, lever, gauge, metrics, bandTitle, bandNote, band, receipt);
    hero.after(panel);
    copySummary.addEventListener('click', () => copy('summary'));
    copyLink.addEventListener('click', () => copy('link'));
  }
  function receiptChip(text, kind) {
    const chip = el('span', 'receipt-chip');
    chip.dataset.kind = kind;
    if (kind === 'id' && text.startsWith('cmr-')) {
      const prefix = el('span', 'receipt-chip__prefix');
      const token = el('span', 'receipt-chip__token');
      prefix.textContent = 'cmr-';
      token.textContent = text.slice(4);
      chip.append(prefix, token);
    } else chip.textContent = text;
    return chip;
  }
  function row(label, value) {
    const box = el('div');
    const dt = el('dt');
    const dd = el('dd');
    dt.textContent = label;
    dd.textContent = value;
    box.append(dt, dd);
    return box;
  }
  function fill(id, pairs) {
    const list = $(id);
    list.replaceChildren(...pairs.map(([label, value]) => row(label, value)));
  }
  function bufferText(safety) {
    if (safety === null || !Number.isFinite(safety)) return null;
    const rounded = Math.round(safety);
    const shown = I().number(Math.abs(rounded), { maximumFractionDigits: 0 });
    if (rounded > 0) return '+' + shown + '%';
    if (rounded < 0) return '−' + shown + '%';
    return shown + '%';
  }
  function headline(values, result) {
    const buffer = bufferText(
      result.breakEven > 0 && result.roas !== null
        ? (result.roas / result.breakEven - 1) * 100
        : result.safety,
    );
    const margin = num(values.m, 2, 0);
    if (result.breakEven === null || result.roas === null || buffer === null)
      return text(
        'At 0% margin there is no finite break-even ROAS. Ad spend is not covered by contribution.|毛利率为 0 时，没有有限的保本 ROAS，贡献覆盖不了广告支出。',
      );
    const be = num(result.breakEven, 2);
    const current = num(result.roas, 2);
    return I().language === 'zh-CN'
      ? '毛利率 ' +
          margin +
          '% 时，ROAS 低于 ' +
          be +
          ' 会亏钱；当前 ' +
          current +
          '，缓冲 ' +
          buffer +
          '。'
      : 'At ' +
          margin +
          '% margin, ROAS < ' +
          be +
          ' loses money; current ' +
          current +
          ' has ' +
          buffer +
          ' buffer';
  }
  function draw(detail) {
    ensure();
    last = detail;
    $('roas-guard-title').textContent = text('Ad guardrail|广告护栏');
    $('roas-locks').setAttribute('aria-label', text('Which lever stays fixed|哪一项保持不变'));
    $('roas-lock-margin').textContent = text('Hold margin|锁定毛利率');
    $('roas-lock-spend').textContent = text('Hold ad spend|锁定广告支出');
    $('roas-lock-margin').setAttribute('aria-pressed', String(lock !== 'spend'));
    $('roas-lock-spend').setAttribute('aria-pressed', String(lock === 'spend'));
    $('roas-band-title').textContent = text('±5% margin band|毛利率 ±5% 区间');
    $('roas-band-note').textContent = text(
      'Margin moves by 5% of its current value. Each line is the break-even ROAS at that margin.|毛利率按当前值上下变动 5%。每一行是该毛利率下的保本 ROAS。',
    );
    $('roas-receipt-title').textContent = text('Ad Guardrail Receipt|广告护栏回执');
    $('roas-receipt-note').textContent = text(
      'The receipt ID repeats when these inputs and red lines match. It is a fingerprint, not a signature or a saved record. The share link contains the amounts on this page. Max ad spend is the spend that brings contribution to zero; a per-order CPA divides that ceiling by orders, which this form does not count.|输入和红线一致时，回执编号会重复。它是指纹，不是签名，也不会被保存。分享链接包含本页金额。可承受的最高广告支出是使贡献刚好为零的支出；按订单计算的 CPA 还要把这个上限除以订单数，本表不统计订单。',
    );
    $('roas-copy-summary').textContent = text('Copy summary|复制摘要');
    $('roas-copy-link').textContent = text('Copy shareable link|复制分享链接');
    if (!detail?.valid) {
      const message = text(
        'Enter a valid value within the displayed range.|请输入符合所示范围的有效值。',
      );
      $('roas-guidance').textContent = message;
      $('roas-lever').textContent = '';
      $('roas-receipt-lead').textContent = message;
      $('roas-track').removeAttribute('aria-label');
      $('roas-loss').style.width = '0%';
      fill('roas-metrics', []);
      fill('roas-band', []);
      fill('roas-receipt-meta', []);
      summary = '';
      link = '';
      delete $('roas-copy-link').dataset.shareUrl;
      delete $('roas-guard').dataset.receiptId;
      $('roas-copy-summary').disabled = true;
      $('roas-copy-link').disabled = true;
      return;
    }
    const values = detail.values;
    const result = guard(values);
    const shown = {
      breakEven: result.breakEven === null ? null : limitDigits(result.breakEven, 2, 'up'),
      maxSpend: limitDigits(result.maxSpend, 2, 'down'),
      minMargin: result.minMargin === null ? null : limitDigits(result.minMargin, 2, 'up'),
      minRevenue: result.minRevenue === null ? null : limitDigits(result.minRevenue, 2, 'up'),
    };
    const line = headline(values, { ...result, breakEven: shown.breakEven });
    const spendLine =
      lock === 'spend'
        ? text(
            'At this ad spend, keep margin ≥ {margin}, or raise attributed revenue to ≥ {revenue}.|按这笔广告支出，毛利率需 ≥ {margin}，或把归因收入提高到 ≥ {revenue}。',
          )
            .replace('{margin}', shown.minMargin === null ? '—' : num(shown.minMargin, 2) + '%')
            .replace('{revenue}', shown.minRevenue === null ? '—' : num(shown.minRevenue, 2))
        : text(
            'At this margin, keep ad spend ≤ {spend}.|按这个毛利率，广告支出需 ≤ {spend}。',
          ).replace('{spend}', shown.maxSpend === null ? '—' : num(shown.maxSpend, 2));
    $('roas-guidance').textContent = line;
    $('roas-lever').textContent = spendLine;
    $('roas-receipt-lead').textContent = line;
    const top = Math.max(result.roas || 0, result.breakEven || 0, 0.01) * 1.25;
    const lossPct = result.breakEven === null ? 100 : Math.min(100, (result.breakEven / top) * 100);
    const markPct =
      result.roas === null ? 0 : Math.min(100, (Math.max(result.roas, 0) / top) * 100);
    $('roas-loss').style.width = lossPct + '%';
    $('roas-mark').style.left = markPct + '%';
    $('roas-track').setAttribute('role', 'img');
    $('roas-track').setAttribute('aria-label', line + ' ' + spendLine);
    $('roas-legend').replaceChildren(
      ...[
        text('Loss zone|亏损区'),
        text('Break-even ROAS|保本 ROAS') +
          ' ' +
          (shown.breakEven === null ? '—' : num(shown.breakEven, 2) + '×'),
        text('Current ROAS|当前 ROAS') +
          ' ' +
          (result.roas === null ? '—' : num(result.roas, 2) + '×'),
        text('Safety margin|安全边际') + ' ' + (bufferText(result.safety) || '—'),
      ].map((label) => {
        const span = el('span');
        span.textContent = label;
        return span;
      }),
    );
    fill('roas-metrics', [
      [
        text('Max tolerable ad spend|可承受的最高广告支出'),
        shown.maxSpend === null ? '—' : num(shown.maxSpend, 2),
      ],
      [
        text('Minimum margin at this spend|这笔支出所需的最低毛利率'),
        shown.minMargin === null ? '—' : num(shown.minMargin, 2) + '%',
      ],
      [
        text('Minimum revenue at this margin|这个毛利率所需的最低收入'),
        shown.minRevenue === null ? '—' : num(shown.minRevenue, 2),
      ],
    ]);
    fill(
      'roas-band',
      result.band.map((point) => [
        text('Margin|毛利率') + ' ' + num(point.margin, 2, 0) + '%',
        point.breakEven === null
          ? text('No finite break-even|没有有限保本值')
          : num(point.breakEven, 2) + '×',
      ]),
    );
    const stamp = new Intl.DateTimeFormat(I().formatLocale || I().language || 'en', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
    const id = receiptId('return-on-ad-spend-calculator', {
      lock,
      revenue: values.r,
      spend: values.s,
      margin: values.m,
      roas: result.roas,
      breakEven: result.breakEven,
      maxSpend: result.maxSpend,
      safety: result.safety,
    });
    fill('roas-receipt-meta', [
      [text('Receipt ID|回执编号'), id],
      [text('Calculated|计算时间'), stamp],
      [
        text('Held lever|锁定项'),
        lock === 'spend' ? text('Ad spend|广告支出') : text('Margin|毛利率'),
      ],
    ]);
    const metaCells = $('roas-receipt-meta').querySelectorAll('dd');
    if (metaCells[0]) metaCells[0].replaceChildren(receiptChip(id, 'id'));
    if (metaCells[1]) metaCells[1].replaceChildren(receiptChip(stamp, 'time'));
    const url = new URL(root.location.href);
    url.hash = '';
    url.search = shareQuery(values, lock);
    link = url.href;
    summary = [
      text('Ad Guardrail Receipt|广告护栏回执'),
      text('Receipt ID|回执编号') + ': ' + id,
      text('Calculated|计算时间') + ': ' + stamp,
      text('Attributed revenue|归因收入') + ': ' + num(values.r, 2, 0),
      text('Ad spend|广告支出') + ': ' + num(values.s, 2, 0),
      text('Pre-ad contribution margin (%)|广告前贡献利润率（%）') + ': ' + num(values.m, 2, 0),
      line,
      spendLine,
      link,
    ].join('\n');
    $('roas-copy-link').dataset.shareUrl = link;
    $('roas-guard').dataset.receiptId = id;
    $('roas-copy-summary').disabled = false;
    $('roas-copy-link').disabled = false;
  }
  async function copy(kind) {
    const value = kind === 'link' ? link : summary;
    if (!value) return;
    const status = $('roas-status');
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = text(
        kind === 'link'
          ? 'Shareable link copied. Opening it restores these inputs and this receipt.|已复制分享链接。打开后会恢复这些输入和这张回执。'
          : 'Receipt summary copied.|已复制回执摘要。',
      );
    } catch {
      status.textContent = text(
        'Clipboard unavailable. Copy failed; select the receipt text instead.|剪贴板不可用。复制失败，请改从回执文字中选择。',
      );
    }
  }
  doc.addEventListener('cm:model-updated', (event) => {
    if (!event.detail || typeof event.detail !== 'object') return;
    draw(event.detail);
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
