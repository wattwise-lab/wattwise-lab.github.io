// Locale labels for amounts that are already in US dollars.
// The numeric value is never converted to another currency.
const MONEY_CODES = new Set(['USD', 'EUR', 'JPY', 'TWD', 'GBP', 'CNY', 'INR', 'CAD', 'AUD']);

export function formatLocale(locale) {
  return locale === 'pcm' ? 'en-NG' : locale || 'en';
}

export function currencyDisplayName(code, locale) {
  const language = formatLocale(locale);
  try {
    return new Intl.DisplayNames(language, { type: 'currency', fallback: 'code' }).of(code) || code;
  } catch {
    return code;
  }
}

export function formatMoney(value, code, locale, fractionDigits) {
  const language = formatLocale(locale);
  const digits =
    Number.isInteger(fractionDigits) && fractionDigits >= 0 && fractionDigits <= 4
      ? { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  const formatted = new Intl.NumberFormat(language, digits).format(
    Object.is(value, -0) ? 0 : value,
  );
  return formatted + '\u00a0' + currencyDisplayName(code, language);
}

export function isMoneyCode(code) {
  return MONEY_CODES.has(code);
}

// Japanese money copy sometimes says ドル for US dollars. Katakana words such as
// アイドル, バンドル, キャンドル and ヘッドルーム contain the same characters and stay.
export function normalizeJaDollars(text) {
  if (!text || !text.includes('ドル')) return text;
  return text
    .replaceAll('（ドル）', '（米ドル）')
    .replaceAll('(ドル)', '(米ドル)')
    .replaceAll('名目ドル', '名目米ドル')
    .replaceAll('将来ドル', '将来米ドル')
    .replace(/([\d}\s])ドル/g, (full, mark) => mark + '米ドル');
}

function moneyPhrase(intPart, frac, locale, name) {
  const value = Number(String(intPart).replaceAll(',', '') + (frac ? '.' + frac : ''));
  if (!Number.isFinite(value)) return null;
  const digits = frac ? frac.length : 0;
  return (
    new Intl.NumberFormat(formatLocale(locale), {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value) +
    '\u00a0' +
    name
  );
}

// Clarify a bare dollar sign or USD marker. Grouping and decimal marks follow the locale.
// A trailing "$" after the digits is the same US-dollar amount as a leading "$".
export function presentMoney(text, locale) {
  if (!text) return text;
  let out = locale === 'ja' ? normalizeJaDollars(text) : text;
  if (out.indexOf('$') < 0 && out.indexOf('USD') < 0 && out.indexOf('＄') < 0) return out;
  const name = currencyDisplayName('USD', locale);
  out = out.replace(/[（(]\s*[$＄]\s*[）)]/g, (mark) =>
    mark.includes('（') || mark.includes('）') ? '（' + name + '）' : '(' + name + ')',
  );
  out = out.replace(/([（(])\s*USD\b/g, (whole, open) => open + name);
  // A result that is only "$64.00" stays in currency-symbol form.
  if (!/^(?:US)?[$＄]\d[\d,.]*$/.test(out.trim())) {
    const amount = (full, intPart, frac) => moneyPhrase(intPart, frac, locale, name) || full;
    out = out.replace(/(?:US)?[$＄](\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,4}))?/g, amount);
    out = out.replace(
      /(?<![\p{L}])(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,4}))?[ \t\u00a0\u202f]*(?:US)?[$＄](?!\d)/gu,
      amount,
    );
  }
  return out;
}
