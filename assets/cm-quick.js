(() => {
  'use strict';
  const panel = document.querySelector('.cm-quick');
  const engine = window.CMKeypad;
  const pocket = new engine.Pocket();
  const input = panel.querySelector('#quick-expression');
  const history = panel.querySelector('ol');
  const modes = [...panel.querySelectorAll('[data-mode]')];
  let science = false,
    value = 0,
    fresh = false,
    error = '',
    scienceHistory = [];
  const output = panel.querySelector('output');
  const decimal =
    new Intl.NumberFormat(window.CMI18n.formatLocale)
      .formatToParts(1.1)
      .find((p) => p.type === 'decimal')?.value || '.';
  panel.querySelector('[data-key="."]').textContent = decimal;
  const symbols = (s) => s.replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−');
  function render() {
    const raw = science ? String(value) : pocket.entry;
    const digits =
      !science && !pocket.replace && !/e/i.test(raw) ? (raw.split('.')[1] || '').length : 0;
    output.textContent =
      error || pocket.error
        ? window.CMI18n.t(
            error === 'division' || pocket.error === 'division' ? 'division' : 'invalidExpression',
          )
        : window.CMI18n.number(
            Number(raw),
            digits
              ? { minimumFractionDigits: Math.min(15, digits), maximumFractionDigits: 15 }
              : { maximumSignificantDigits: 15 },
          ) + (!science && raw.endsWith('.') ? decimal : '');
    output.dataset.length =
      error || pocket.error || output.textContent.length > 14
        ? 'long'
        : output.textContent.length > 9
          ? 'medium'
          : 'short';
    panel.querySelector('small').textContent = science ? '°' : symbols(pocket.expression);
    const rows = science ? scienceHistory : pocket.history;
    history.replaceChildren(
      ...rows.map((row) => {
        const li = document.createElement('li');
        li.textContent =
          symbols(row.expression) +
          ' ' +
          window.CMI18n.number(Number(row.result), { maximumSignificantDigits: 15 });
        return li;
      }),
    );
    panel.querySelector('#quick-empty').hidden = !!rows.length;
  }
  modes.forEach((link) =>
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const next = link.dataset.mode === 'scientific';
      if (next === science) return;
      if (next) {
        if (pocket.error) pocket.clear();
        value = Number(pocket.entry);
        input.value = pocket.entry;
        fresh = true;
      } else {
        pocket.clear();
        pocket.entry = String(value);
      }
      science = next;
      error = '';
      input.hidden = !next;
      panel.querySelector('.quick-functions').hidden = !next;
      modes.forEach((a) => a.setAttribute('aria-current', String(a === link)));
      panel.querySelector('h1').textContent = link.textContent;
      render();
    }),
  );
  function press(k) {
    if (!science) {
      pocket.input(k);
      render();
      return;
    }
    let expr = input.value;
    if (k === 'AC' || k === 'CE') {
      expr = '';
      value = 0;
      fresh = false;
    } else if (k === '=') {
      try {
        value = engine.scientific(
          window.CMData.expression(expr, window.CMI18n.formatLocale),
          true,
          value,
        );
        scienceHistory.unshift({ expression: expr + ' =', result: value });
        scienceHistory = scienceHistory.slice(0, 20);
        expr = String(value);
        fresh = true;
        error = '';
      } catch (e) {
        error = e.message;
      }
      input.value = expr;
      render();
      return;
    } else if (k === 'back') {
      expr = expr.slice(0, -1);
      fresh = false;
    } else if (k === 'sign') {
      expr = '-(' + (expr || '0') + ')';
      fresh = false;
    } else {
      if (fresh && !['+', '-', '*', '/', '^', '%'].includes(k)) expr = '';
      expr += k;
      fresh = false;
    }
    input.value = expr.slice(0, 500);
    error = '';
    render();
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-key]');
    if (b) press(b.dataset.key);
  });
  input.addEventListener('input', () => {
    fresh = false;
    error = '';
    render();
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.target === input) {
      if (e.key === 'Enter') {
        e.preventDefault();
        press('=');
      }
      return;
    }
    if (e.target !== document.body && !panel.contains(e.target)) return;
    if (e.target.closest('a,button,summary') && e.key === 'Enter') return;
    const key = window.CMData.expression(e.key, window.CMI18n.formatLocale);
    const k = /^[0-9.+*/%=-]$/.test(key)
      ? key
      : { Enter: '=', Backspace: 'back', Escape: 'AC', Delete: 'CE' }[e.key];
    if (k) {
      e.preventDefault();
      press(k);
    }
  });
  render();
})();
