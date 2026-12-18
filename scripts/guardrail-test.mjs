import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const sandbox = () => ({ URLSearchParams, URL });
const merchantContext = sandbox();
vm.runInNewContext(
  await fs.readFile(new URL('assets/cm-merchant-model-v2.js', root), 'utf8'),
  merchantContext,
);
const M = merchantContext.CMMerchant;
const roasContext = sandbox();
vm.runInNewContext(
  await fs.readFile(new URL('assets/cm-roas-guard.js', root), 'utf8'),
  roasContext,
);
const R = roasContext.CMRoasGuard;

function near(actual, expected) {
  assert.ok(
    Math.abs(actual - expected) <= Math.max(1e-8, Math.abs(expected) * 1e-9),
    actual + ' ≠ ' + expected,
  );
}

const base = M.guardrail(M.DEFAULTS, 'USD');
assert.equal(base.ok, true);
assert.equal(base.meetsTarget, true);
assert.equal(base.losing, false);
assert.equal(base.ordersMissing, false);
near(base.maxAd, 33.5);
assert.equal(base.maxAdDisplay, 33.5);
assert.ok(base.minPrice !== null && base.minPrice <= M.DEFAULTS.price);
assert.ok(base.minPrice > 0);
const priced = M.calculate({ ...M.DEFAULTS, price: base.minPrice });
assert.equal(priced.ok, true);
assert.ok(priced.adHeadroom >= -1e-9, 'rounded price still meets the target');
const under = M.calculate({ ...M.DEFAULTS, price: base.minPrice - 0.01 });
assert.equal(under.ok, true);
assert.ok(under.adHeadroom < 0, 'one cent under the red line misses the target');

const losing = M.guardrail({ ...M.DEFAULTS, adCost: 80 }, 'USD');
assert.equal(losing.losing, true);
assert.equal(losing.meetsTarget, false);
assert.equal(losing.maxAdDisplay, 33.5);
near(losing.breakEvenAd, 48.5);

const adUp = base.sensitivity.adCost.up;
near(adUp.input, 19.8);
near(adUp.monthlyProfit, 3050 - 180);
assert.equal(adUp.meetsTarget, true);
near(base.sensitivity.price.down.input, 90);
near(base.sensitivity.refundRate.down.input, 4.5);
near(base.sensitivity.refundRate.up.input, 5.5);

const body = {
  currency: 'USD',
  lock: 'price',
  inputs: M.DEFAULTS,
  maxAd: base.maxAd,
  minPrice: base.minPrice,
  breakEvenAd: base.breakEvenAd,
  monthlyProfit: base.monthlyProfit,
};
const id = M.receiptId('merchant-profit-planner', body);
assert.equal(M.receiptId('merchant-profit-planner', { ...body }), id);
assert.notEqual(M.receiptId('merchant-profit-planner', { ...body, lock: 'ad' }), id);
assert.match(id, /^cmr-[0-9a-f]{16}$/);
const query = M.shareParams(M.DEFAULTS, 'price', 'USD');
const parsed = M.parseShare('?' + query);
assert.equal(parsed.lock, 'price');
assert.equal(parsed.currency, 'USD');
for (const key of Object.keys(M.FIELDS)) assert.equal(parsed.inputs[key], M.DEFAULTS[key], key);
assert.equal(M.parseShare('?currency=USD'), null);
assert.equal(M.parseShare('?share=1&price=nope'), null);
const heavyFixed = M.guardrail({ ...M.DEFAULTS, fixedCost: 4000 }, 'USD');
assert.equal(heavyFixed.losing, true);
near(heavyFixed.monthlyProfit, -650);
const inverse = { ...M.DEFAULTS, refundRate: 100, refundShipping: 0, shippingCharged: 100 };
const ceiling = M.guardrail(inverse, 'USD');
assert.equal(ceiling.priceBoundKind, 'max');
assert.ok(ceiling.priceBound !== null && ceiling.priceBound < 2000);
assert.equal(M.calculate({ ...inverse, price: ceiling.priceBound }).adHeadroom >= -1e-9, true);
assert.ok(M.calculate({ ...inverse, price: 2000 }).monthlyProfit < 0);
assert.equal(R.limitDigits(33.334, 2, 'up'), 33.34);
assert.equal(R.limitDigits(33.33, 2, 'up'), 33.33);
assert.equal(R.limitDigits(3800.009, 2, 'down'), 3800);
assert.equal(R.limitDigits(100 / 38, 2, 'up'), 2.64);

const sample = R.guard({ r: 10000, s: 10000 / 3.1, m: 38 });
near(sample.roas, 3.1);
near(sample.breakEven, 100 / 38);
near(sample.safety, 17.8);
assert.equal(Math.round(sample.safety), 18);
assert.equal(sample.losing, false);
near(sample.band[0].margin, 36.1);
near(sample.band[1].margin, 39.9);
near(sample.band[0].breakEven, 1 / 0.361);
near(sample.band[1].breakEven, 1 / 0.399);

const defaults = R.guard({ r: 10000, s: 2000, m: 40 });
near(defaults.roas, 5);
near(defaults.breakEven, 2.5);
near(defaults.after, 2000);
near(defaults.maxSpend, 4000);
near(defaults.minMargin, 20);
near(defaults.minRevenue, 5000);
near(defaults.safety, 100);
assert.equal(defaults.losing, false);
near(defaults.band[0].margin, 38);
near(defaults.band[0].breakEven, 1 / 0.38);
near(defaults.band[1].margin, 42);
near(defaults.band[1].breakEven, 1 / 0.42);
const zero = R.guard({ r: 10000, s: 2000, m: 0 });
assert.equal(zero.breakEven, null);
assert.equal(zero.losing, true);
const roasId = R.receiptId('return-on-ad-spend-calculator', {
  lock: 'margin',
  revenue: 10000,
  spend: 2000,
  margin: 40,
  roas: defaults.roas,
  breakEven: defaults.breakEven,
  maxSpend: defaults.maxSpend,
  safety: defaults.safety,
});
assert.equal(
  R.receiptId('return-on-ad-spend-calculator', {
    safety: defaults.safety,
    maxSpend: defaults.maxSpend,
    breakEven: defaults.breakEven,
    roas: defaults.roas,
    margin: 40,
    spend: 2000,
    revenue: 10000,
    lock: 'margin',
  }),
  roasId,
);
const roasQuery = R.shareQuery({ r: 10000, s: 2000, m: 40 }, 'margin');
const roasParsed = R.parseShare(roasQuery);
assert.equal(roasParsed.values.r, 10000);
assert.equal(roasParsed.values.s, 2000);
assert.equal(roasParsed.values.m, 40);
assert.equal(roasParsed.lock, 'margin');
assert.equal(R.parseShare('?revenue=1'), null);

const copyRoot = new URL('assets/merchant-i18n/', root);
const dictionaries = {};
for (const name of await fs.readdir(copyRoot)) {
  if (!name.endsWith('.js')) continue;
  const context = { window: {} };
  vm.runInNewContext(await fs.readFile(new URL(name, copyRoot), 'utf8'), context);
  Object.assign(dictionaries, context.window.CMMerchantCopy);
}
const englishKeys = Object.keys(dictionaries.en).sort().join('\n');
assert.equal(Object.keys(dictionaries).length, 20);
for (const [lang, copy] of Object.entries(dictionaries)) {
  assert.equal(Object.keys(copy).sort().join('\n'), englishKeys, lang + ' merchant copy keys');
  for (const key of Object.keys(dictionaries.en)) {
    if (Array.isArray(dictionaries.en[key])) {
      assert.equal(Array.isArray(copy[key]), true, lang + ' ' + key);
      assert.equal(copy[key].length, dictionaries.en[key].length, lang + ' ' + key);
      continue;
    }
    assert.equal(
      typeof copy[key] === 'string' && copy[key].trim().length > 0,
      true,
      lang + ' ' + key,
    );
    for (const token of ['{ad}', '{price}', '{be}', '{n}', '{lo}', '{hi}', '{name}']) {
      if (String(dictionaries.en[key]).includes(token))
        assert.ok(String(copy[key]).includes(token), lang + ' ' + key + ' ' + token);
    }
  }
}

console.log(
  'Guardrail math PASS: merchant red lines, ±10% band, ROAS 2.63/3.10 buffer, receipt IDs.',
);
