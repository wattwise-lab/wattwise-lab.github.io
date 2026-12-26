import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Never publish this as /sw.js: the Kiswahili locale is the directory /sw/, and
// Cloudflare Pages serves that directory for /sw.js.
// Never publish a root *.js file: this host does not serve them (404 or 403).
// Never put the worker under /assets/ outside dist: those files 403.
// An unhashed /assets/dist/cm-offline-worker.js is also omitted from the public
// asset set. The file that is served uses the same 12-character content hash as
// the other /assets/dist scripts. The hash is not written into this source, or
// the filename and the bytes would depend on each other.

export const offlineMessages = {
  en: {
    title: 'Offline | CalcMintly',
    heading: 'This page is not available offline',
    body: 'Open the CalcMintly home page. The keypad and the eight everyday calculators stay available after they have been loaded once. Another language is stored after you open that language.',
    home: 'Open CalcMintly',
  },
  'zh-CN': {
    title: '离线 | CalcMintly',
    heading: '此页面在离线时不可用',
    body: '请打开 CalcMintly 首页。键盘计算器和八个常用计算器在加载过一次后仍可使用。其他语言会在你打开该语言后保存。',
    home: '打开 CalcMintly',
  },
  hi: {
    title: 'ऑफ़लाइन | CalcMintly',
    heading: 'यह पृष्ठ ऑफ़लाइन उपलब्ध नहीं है',
    body: 'CalcMintly का मुखपृष्ठ खोलें। कीपैड और आठ रोज़मर्रा के कैलकुलेटर एक बार लोड होने के बाद उपलब्ध रहते हैं। कोई अन्य भाषा उसे खोलने के बाद सहेजी जाती है।',
    home: 'CalcMintly खोलें',
  },
  es: {
    title: 'Sin conexión | CalcMintly',
    heading: 'Esta página no está disponible sin conexión',
    body: 'Abra la página de inicio de CalcMintly. El teclado y las ocho calculadoras habituales siguen disponibles después de cargarse una vez. Otro idioma se guarda después de abrirlo.',
    home: 'Abrir CalcMintly',
  },
  ar: {
    title: 'دون اتصال | CalcMintly',
    heading: 'هذه الصفحة غير متاحة دون اتصال',
    body: 'افتح صفحة CalcMintly الرئيسية. تبقى لوحة المفاتيح والآلات الحاسبة الثماني اليومية متاحة بعد تحميلها مرة واحدة. تُحفظ لغة أخرى بعد فتحها.',
    home: 'فتح CalcMintly',
  },
  fr: {
    title: 'Hors ligne | CalcMintly',
    heading: 'Cette page n’est pas disponible hors ligne',
    body: 'Ouvrez la page d’accueil de CalcMintly. Le clavier et les huit calculatrices courantes restent disponibles après un premier chargement. Une autre langue est enregistrée après que vous l’avez ouverte.',
    home: 'Ouvrir CalcMintly',
  },
  bn: {
    title: 'অফলাইন | CalcMintly',
    heading: 'এই পৃষ্ঠা অফলাইনে পাওয়া যায় না',
    body: 'CalcMintly-এর প্রথম পাতা খুলুন। কীপ্যাড এবং আটটি দৈনন্দিন ক্যালকুলেটর একবার লোড হলে পরেও থাকে। অন্য ভাষা সেটি খোলার পর সংরক্ষিত হয়।',
    home: 'CalcMintly খুলুন',
  },
  pt: {
    title: 'Offline | CalcMintly',
    heading: 'Esta página não está disponível offline',
    body: 'Abra a página inicial do CalcMintly. O teclado e as oito calculadoras do dia a dia continuam disponíveis depois de carregados uma vez. Outro idioma fica guardado depois de o abrir.',
    home: 'Abrir CalcMintly',
  },
  id: {
    title: 'Luring | CalcMintly',
    heading: 'Halaman ini tidak tersedia saat luring',
    body: 'Buka beranda CalcMintly. Papan tombol dan delapan kalkulator harian tetap tersedia setelah dimuat sekali. Bahasa lain disimpan setelah Anda membukanya.',
    home: 'Buka CalcMintly',
  },
  ur: {
    title: 'آف لائن | CalcMintly',
    heading: 'یہ صفحہ آف لائن دستیاب نہیں',
    body: 'CalcMintly کا ابتدائی صفحہ کھولیں۔ کی پیڈ اور آٹھ روزمرہ کیلکولیٹر ایک بار لوڈ ہونے کے بعد دستیاب رہتے ہیں۔ کوئی اور زبان اسے کھولنے کے بعد محفوظ ہوتی ہے۔',
    home: 'CalcMintly کھولیں',
  },
  ru: {
    title: 'Офлайн | CalcMintly',
    heading: 'Эта страница недоступна офлайн',
    body: 'Откройте главную страницу CalcMintly. Клавиатура и восемь повседневных калькуляторов остаются доступны после первой загрузки. Другой язык сохраняется после того, как вы его откроете.',
    home: 'Открыть CalcMintly',
  },
  de: {
    title: 'Offline | CalcMintly',
    heading: 'Diese Seite ist offline nicht verfügbar',
    body: 'Öffnen Sie die Startseite von CalcMintly. Tastatur und die acht Alltagsrechner bleiben verfügbar, nachdem sie einmal geladen wurden. Eine weitere Sprache wird gespeichert, nachdem Sie sie geöffnet haben.',
    home: 'CalcMintly öffnen',
  },
  ja: {
    title: 'オフライン | CalcMintly',
    heading: 'このページはオフラインでは利用できません',
    body: 'CalcMintly のホームを開いてください。キーパッドと八つの日常電卓は、一度読み込むとオフラインでも使えます。他の言語は、その言語を開いた後に保存されます。',
    home: 'CalcMintly を開く',
  },
  pcm: {
    title: 'Offline | CalcMintly',
    heading: 'Dis page no dey available offline',
    body: 'Open CalcMintly home page. The keypad and the eight everyday calculators still dey after you don load dem once. Another language dey save after you open that language.',
    home: 'Open CalcMintly',
  },
  mr: {
    title: 'ऑफलाइन | CalcMintly',
    heading: 'हे पान ऑफलाइन उपलब्ध नाही',
    body: 'CalcMintly चे मुख्य पान उघडा. कीपॅड आणि आठ रोजची कॅल्क्युलेटर एकदा लोड झाल्यावर उपलब्ध राहतात. दुसरी भाषा ती उघडल्यावर साठवली जाते.',
    home: 'CalcMintly उघडा',
  },
  vi: {
    title: 'Ngoại tuyến | CalcMintly',
    heading: 'Trang này không dùng được khi ngoại tuyến',
    body: 'Hãy mở trang chủ CalcMintly. Bàn phím và tám máy tính thường dùng vẫn dùng được sau khi đã tải một lần. Ngôn ngữ khác được lưu sau khi bạn mở ngôn ngữ đó.',
    home: 'Mở CalcMintly',
  },
  te: {
    title: 'ఆఫ్‌లైన్ | CalcMintly',
    heading: 'ఈ పేజీ ఆఫ్‌లైన్‌లో అందుబాటులో లేదు',
    body: 'CalcMintly మొదటి పేజీని తెరవండి. కీప్యాడ్ మరియు ఎనిమిది రోజువారీ కాలిక్యులేటర్లు ఒకసారి లోడ్ అయిన తర్వాత అందుబాటులో ఉంటాయి. మరో భాషను తెరిచిన తర్వాత అది భద్రమవుతుంది.',
    home: 'CalcMintly తెరవండి',
  },
  sw: {
    title: 'Nje ya mtandao | CalcMintly',
    heading: 'Ukurasa huu haupatikani nje ya mtandao',
    body: 'Fungua ukurasa wa kwanza wa CalcMintly. Kibodi na vikokotoo nane vya kila siku hubaki baada ya kupakiwa mara moja. Lugha nyingine huhifadhiwa baada ya kuifungua.',
    home: 'Fungua CalcMintly',
  },
  ha: {
    title: 'Ba tare da intanet ba | CalcMintly',
    heading: 'Wannan shafi ba ya samuwa ba tare da intanet ba',
    body: 'Buɗe shafin farko na CalcMintly. Kibod da kalkuleta guda takwas na yau da kullum suna nan bayan an loda su sau ɗaya. Wani harshe yana ajiye bayan ka buɗe shi.',
    home: 'Buɗe CalcMintly',
  },
  tr: {
    title: 'Çevrimdışı | CalcMintly',
    heading: 'Bu sayfa çevrimdışı kullanılamaz',
    body: 'CalcMintly ana sayfasını açın. Tuş takımı ve sekiz günlük hesap makinesi bir kez yüklendikten sonra kullanılabilir kalır. Başka bir dil, o dili açtıktan sonra saklanır.',
    home: 'CalcMintly’yi aç',
  },
};

// The requested page's locale wins. A language already opened on this device is next.
// Accept-Language is used only when neither is known. English remains the fallback.
export function chooseOfflineLocale(pathname, acceptLanguage, visitedLocale, copy) {
  const table = copy || {};
  const segment =
    String(pathname || '')
      .split('/')
      .filter(Boolean)[0] || '';
  const lower = segment.toLowerCase();
  const fromPath = lower === 'zh-cn' ? 'zh-CN' : Object.hasOwn(table, segment) ? segment : '';
  if (fromPath) return fromPath;
  if (visitedLocale && Object.hasOwn(table, visitedLocale)) return visitedLocale;
  const ranks = [];
  for (const part of String(acceptLanguage || '').split(',')) {
    const [raw, ...params] = part.trim().split(';');
    const tag = raw.trim().toLowerCase();
    if (!tag || tag === '*') continue;
    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split('=');
      if (key === 'q') q = Number(value);
    }
    if (Number.isFinite(q)) ranks.push([tag, q]);
  }
  ranks.sort((a, b) => b[1] - a[1]);
  for (const [tag] of ranks) {
    if (tag === 'zh-cn' || tag === 'zh' || tag.startsWith('zh-')) return 'zh-CN';
    const primary = tag.split('-')[0];
    if (Object.hasOwn(table, tag)) return tag;
    if (Object.hasOwn(table, primary)) return primary;
  }
  return 'en';
}

const pinned = [
  'basic-calculator',
  'scientific-calculator',
  'percentage-calculator',
  'loan-calculator',
  'mortgage-calculator',
  'bmi-calculator',
  'age-calculator',
  'unit-converter',
];

function collectAssets(html) {
  const found = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\/[^"?#]+)"/g)) {
    const path = match[1];
    if (path.startsWith('/assets/dist/')) {
      const file = path.split('/').pop();
      // Language packs are large. A visited page caches its own pack at runtime.
      if (
        /^(?:zh-CN|hi|es|ar|fr|bn|pt|id|ur|ru|de|ja|pcm|mr|vi|te|sw|ha|tr)\.[a-f0-9]{12}\.js$/.test(
          file,
        )
      )
        continue;
      // The full catalog is loaded only when search needs it.
      if (file.startsWith('cm-catalog-v3.')) continue;
      found.add(path);
    } else if (
      path === '/favicon.svg' ||
      path === '/favicon.ico' ||
      path === '/apple-touch-icon.png' ||
      path === '/manifest.webmanifest'
    )
      found.add(path);
  }
  return found;
}

export async function writeServiceWorker(root) {
  // Precache the English shell only. Locale pages are stored after they are opened,
  // so the first visit does not download every translated route at once.
  const pages = new Set([
    '/',
    '/manifest.webmanifest',
    '/favicon.svg',
    '/favicon.ico',
    '/apple-touch-icon.png',
    ...pinned.map((slug) => '/' + slug),
  ]);
  const assets = new Set();
  for (const page of pages) {
    if (
      page.startsWith('/assets') ||
      page.startsWith('/favicon') ||
      page.startsWith('/apple') ||
      page.startsWith('/manifest')
    )
      continue;
    const file =
      page === '/'
        ? 'index.html'
        : page.endsWith('/')
          ? page.slice(1) + 'index.html'
          : page.slice(1) + '.html';
    const html = await fs.readFile(new URL(file, root), 'utf8');
    for (const asset of collectAssets(html)) assets.add(asset);
  }
  const precache = [...new Set([...pages, ...assets])].sort();
  const version = createHash('sha256').update(precache.join('\n')).digest('hex').slice(0, 12);
  const source = `/* CalcMintly offline shell. Generated by scripts/render-offline.mjs. */
const VERSION = ${JSON.stringify('calcmintly-shell-' + version)};
const PRECACHE = ${JSON.stringify(precache)};
const PINNED = ${JSON.stringify(pinned)};
const LOCALE_PREFIX = {
  en: '',
  'zh-CN': 'zh-cn',
  hi: 'hi',
  es: 'es',
  ar: 'ar',
  fr: 'fr',
  bn: 'bn',
  pt: 'pt',
  id: 'id',
  ur: 'ur',
  ru: 'ru',
  de: 'de',
  ja: 'ja',
  pcm: 'pcm',
  mr: 'mr',
  vi: 'vi',
  te: 'te',
  sw: 'sw',
  ha: 'ha',
  tr: 'tr',
};
const KNOWN = new Set();
const localeJobs = new Map();
const OFFLINE_COPY = ${JSON.stringify(offlineMessages)};
let visitedLocale = '';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)));
      const cache = await caches.open(VERSION);
      for (const request of await cache.keys()) {
        const path = new URL(request.url).pathname;
        if (isShellAsset(path)) KNOWN.add(path);
      }
      await self.clients.claim();
    })(),
  );
});

function isLanguagePack(pathname) {
  return /^\\/assets\\/dist\\/(?:zh-CN|[a-z]{2})\\.[a-f0-9]{12}\\.js$/.test(pathname);
}

function isCatalog(pathname) {
  return pathname.includes('/cm-catalog');
}

function isShellAsset(pathname) {
  return pathname.startsWith('/assets/dist/') && !isLanguagePack(pathname) && !isCatalog(pathname);
}

async function fromNetwork(request) {
  const response = await fetch(request);
  // Keep the clean static precache for offline use. Never replay a consent response or its nonce.
  if (response && response.ok && response.type === 'basic' && !response.headers.get('Cache-Control')?.includes('no-store')) {
    const cache = await caches.open(VERSION);
    await cache.put(request, response.clone());
  }
  return response;
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

${chooseOfflineLocale.toString()}

function offlineDocument(request) {
  const locale = chooseOfflineLocale(
    new URL(request.url).pathname,
    request.headers.get('accept-language'),
    visitedLocale,
    OFFLINE_COPY,
  );
  const copy = OFFLINE_COPY[locale] || OFFLINE_COPY.en;
  const dir = locale === 'ar' || locale === 'ur' ? 'rtl' : 'ltr';
  return new Response(
    '<!DOCTYPE html><html lang="' +
      locale +
      '" dir="' +
      dir +
      '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      escapeHtml(copy.title) +
      '</title><body style="font:16px/1.5 system-ui,sans-serif;margin:24px"><h1>' +
      escapeHtml(copy.heading) +
      '</h1><p>' +
      escapeHtml(copy.body) +
      '</p><p><a href="/">' +
      escapeHtml(copy.home) +
      '</a></p></body></html>',
    {
      status: 503,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Language': locale,
      },
    },
  );
}

async function networkFirst(request) {
  const cache = await caches.open(VERSION);
  const path = new URL(request.url).pathname;
  try {
    return await fromNetwork(request);
  } catch {
    // Firefox does not match a navigation to an entry stored with cache.add.
    const cached =
      (await cache.match(request)) ||
      (await cache.match(path)) ||
      (await cache.match(request, { ignoreSearch: true }));
    if (cached) return cached;
    return offlineDocument(request);
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(VERSION);
  const path = new URL(request.url).pathname;
  const cached = (await cache.match(request)) || (await cache.match(path));
  if (cached) return cached;
  return fromNetwork(request);
}

async function rememberPath(path) {
  if (!isShellAsset(path) || KNOWN.has(path)) return;
  const cache = await caches.open(VERSION);
  await cache.add(path);
  KNOWN.add(path);
}

async function cacheDocument(path) {
  const cache = await caches.open(VERSION);
  if (!(await cache.match(path))) await cache.add(path);
  const stored = await cache.match(path);
  if (!stored) return false;
  const html = await stored.text();
  const assets = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\\/assets\\/dist\\/[^"?#]+)"/g)) assets.add(match[1]);
  for (const asset of assets) await rememberPath(asset);
  return true;
}

function cacheLocale(locale) {
  if (localeJobs.has(locale)) return localeJobs.get(locale);
  const prefix = LOCALE_PREFIX[locale];
  if (prefix === undefined) return Promise.resolve();
  const root = prefix ? '/' + prefix : '';
  const paths = [root + '/', ...PINNED.map((slug) => root + '/' + slug)];
  const job = (async () => {
    let stored = 0;
    for (const path of paths) {
      try {
        if (await cacheDocument(path)) stored += 1;
      } catch {
        /* The next path still gets a chance. */
      }
    }
    if (!stored) throw new Error('locale cache missed');
  })();
  localeJobs.set(locale, job);
  job.catch(() => localeJobs.delete(locale));
  return job;
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;
  if (data.type === 'cache-page' && typeof data.url === 'string') {
    let parsed;
    try {
      parsed = new URL(data.url);
    } catch {
      return;
    }
    if (parsed.origin !== self.location.origin) return;
    event.waitUntil(cacheDocument(parsed.pathname + parsed.search).catch(() => {}));
    return;
  }
  if (data.type === 'cache-locale' && typeof data.locale === 'string') {
    if (!Object.prototype.hasOwnProperty.call(LOCALE_PREFIX, data.locale)) return;
    if (Object.prototype.hasOwnProperty.call(OFFLINE_COPY, data.locale)) visitedLocale = data.locale;
    event.waitUntil(cacheLocale(data.locale));
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || /^\\/assets\\/dist\\/cm-offline-worker\\.[a-f0-9]{12}\\.js$/.test(url.pathname)) return;
  if (request.mode === 'navigate' && request.destination === 'document') {
    event.respondWith(networkFirst(request));
    return;
  }
  // Language packs, catalogs and embedded frames stay on the page request.
  // A shell asset is served from cache only after it has been stored. The first
  // request stays on the page so a test can delay it, and is stored afterward.
  if (request.destination === 'iframe' || !isShellAsset(url.pathname)) return;
  if (!KNOWN.has(url.pathname)) {
    event.waitUntil(rememberPath(url.pathname).catch(() => {}));
    return;
  }
  event.respondWith(cacheFirst(request));
});
`;
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 12);
  const filename = 'cm-offline-worker.' + hash + '.js';
  const workerPath = '/assets/dist/' + filename;
  await fs.rm(new URL('sw.js', root), { force: true });
  await fs.rm(new URL('cm-offline-worker.js', root), { force: true });
  await fs.rm(new URL('assets/dist/cm-offline-worker.js', root), { force: true });
  const dist = new URL('assets/dist/', root);
  for (const name of await fs.readdir(dist)) {
    if (/^cm-offline-worker\.[a-f0-9]{12}\.js$/.test(name) && name !== filename)
      await fs.rm(new URL(name, dist), { force: true });
  }
  await fs.writeFile(new URL(filename, dist), source);
  await writeWorkerHeaders(root, workerPath);
  return { version, count: precache.length, path: workerPath, relative: 'assets/dist/' + filename };
}

async function writeWorkerHeaders(root, workerPath) {
  const file = new URL('_headers', root);
  let text = await fs.readFile(file, 'utf8');
  const block =
    workerPath +
    "\n  ! Content-Security-Policy\n  ! Cache-Control\n  Service-Worker-Allowed: /\n  Content-Security-Policy: default-src 'self'; script-src 'self'; script-src-attr 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'; upgrade-insecure-requests\n  Cache-Control: public, max-age=0, must-revalidate\n";
  const existing = /^\/assets\/dist\/cm-offline-worker(?:\.[a-f0-9]{12})?\.js\n(?: {2}.*\n)*/m;
  if (existing.test(text)) text = text.replace(existing, block);
  else {
    const anchor =
      '/assets/dist/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n';
    if (!text.includes(anchor)) throw new Error('Missing /assets/dist/* cache rule in _headers');
    text = text.replace(anchor, anchor + block);
  }
  await fs.writeFile(file, text);
}
