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

// Clarify a bare dollar sign or USD marker. Grouping and decimal marks follow the locale.
export function presentMoney(text, locale) {
  if (!text || (text.indexOf('$') < 0 && text.indexOf('USD') < 0 && text.indexOf('＄') < 0))
    return text;
  const name = currencyDisplayName('USD', locale);
  let out = text.replace(/[（(]\s*[$＄]\s*[）)]/g, (mark) =>
    mark.includes('（') || mark.includes('）') ? '（' + name + '）' : '(' + name + ')',
  );
  out = out.replace(/([（(])\s*USD\b/g, (whole, open) => open + name);
  // A result that is only "$64.00" stays in currency-symbol form.
  if (
    /[A-Za-z\u00C0-\u024F\u0400-\u04FF\u0590-\u06FF\u0900-\u097F\u0980-\u09FF\u4E00-\u9FFF]/.test(
      out,
    )
  )
    out = out.replace(
      /(?:US)?[$＄](\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,4}))?/g,
      (full, intPart, frac) => {
        const value = Number(intPart.replaceAll(',', '') + (frac ? '.' + frac : ''));
        if (!Number.isFinite(value)) return full;
        const language = formatLocale(locale);
        const digits = frac ? frac.length : 0;
        const formatted = new Intl.NumberFormat(language, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(value);
        return formatted + '\u00a0' + name;
      },
    );
  return out;
}
