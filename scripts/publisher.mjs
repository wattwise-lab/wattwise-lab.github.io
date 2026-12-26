// Only these public landing pages use the European regulations message.
// Keep tools, shared inputs, offline precaches and unknown locales on the static CSP.
const languages = new Set('en zh-CN hi es ar fr bn pt id ur ru de ja mr vi te tr'.split(' '));
const homes = new Map(
  [...languages].map((lang) => [lang === 'en' ? '/' : '/' + lang.toLowerCase() + '/', lang]),
);
const regions = new Set(
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH'.split(
    ' ',
  ),
);
export const seller = 'pub-7948395641292651';

export function consentLocale(request, country) {
  const url = new URL(request.url);
  const locale = homes.get(url.pathname);
  const params = url.searchParams;
  if (
    !locale ||
    url.origin !== 'https://calcmintly.com' ||
    request.method !== 'GET' ||
    request.headers.get('Sec-Fetch-Dest') !== 'document' ||
    params.has('lang') ||
    params.has('embed')
  )
    return null;
  // Google's documented regional message test works without a European IP.
  const preview = params.get('fc') === 'alwaysshow' && params.get('fctype') === 'gdpr';
  return regions.has(country) || preview ? locale : null;
}

export function consentResponse(html, headers, locale) {
  // The static site comes with a hash policy. Bind only verified first-party
  // bundles to the new policy and replace the intersecting meta directive.
  const meta = html.match(
    /<meta data-cm-csp="" http-equiv="Content-Security-Policy" content="([^"]+)">/,
  );
  if (
    !languages.has(locale) ||
    !meta ||
    !html.includes(' lang="' + locale + '"') ||
    !html.includes('data-cm-home') ||
    !html.includes('</head>')
  )
    return null;
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const originList =
    'https://*.googlesyndication.com https://*.doubleclick.net https://fundingchoicesmessages.google.com https://*.googleadservices.com https://www.google.com https://www.gstatic.com';
  const policy = [
    "default-src 'self'",
    "script-src 'nonce-" +
      nonce +
      "' 'strict-dynamic' https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://static.cloudflareinsights.com 'self'",
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: https://*.googleusercontent.com https://*.gstatic.com " + originList,
    "font-src 'self' https://fonts.gstatic.com",
    'connect-src https://calcmintly.com/cdn-cgi/rum https://cloudflareinsights.com https://static.cloudflareinsights.com ' +
      originList,
    "frame-src 'self' " + originList,
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "worker-src 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
  let trusted = 0;
  const marked = html.replace(/<script\b[^>]*>/g, (tag) => {
    const hash = tag.match(/ integrity="(sha256-[a-zA-Z0-9+/=]+)"/)?.[1];
    if (
      !hash ||
      !meta[1].includes("'" + hash + "'") ||
      !/ src="\/assets\/dist\/[\w.-]+\.js"/.test(tag)
    )
      return tag;
    trusted++;
    return '<script nonce="' + nonce + '"' + tag.slice(7);
  });
  if (!trusted) return null;
  // AdSense delivers the published Google CMP. No slots or ad requests are queued here.
  const tag =
    '<script nonce="' +
    nonce +
    '" async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-' +
    seller +
    '" crossorigin="anonymous"></script>';
  const body = marked.replace(meta[0], '').replace('</head>', tag + '</head>');
  const out = new Headers(headers);
  for (const name of ['ETag', 'Content-Length', 'Content-Encoding', 'Last-Modified', 'Content-MD5'])
    out.delete(name);
  out.set('Content-Security-Policy', policy);
  out.set('Cache-Control', 'private, no-store, no-transform');
  out.set('X-Content-Type-Options', 'nosniff');
  out.set('Referrer-Policy', 'no-referrer');
  out.set('X-Frame-Options', 'SAMEORIGIN');
  out.set('Strict-Transport-Security', 'max-age=31536000');
  out.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  return new Response(body, { headers: out });
}
