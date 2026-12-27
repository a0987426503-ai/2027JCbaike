import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));
const distDir = path.join(root, 'dist');
const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const fmt = (n) => {
  const r = round2(n);
  return Number.isInteger(r) ? `¥${r}` : `¥${r.toFixed(2).replace(/0$/, '')}`;
};

let hqtChecked = 0;
let nonHqtChecked = 0;
let wrongDiscountHits = 0;
let annualTotalDividedMistakes = 0;

for (const p of plans) {
  if (p.cycleType === 'monthly') {
    assert(p.trafficBasis === 'monthly_reset', `Monthly plan ${p.id} MUST have trafficBasis=monthly_reset (got ${p.trafficBasis})`);
  }
  if (p.brandSlug === 'huanqiuti') {
    hqtChecked++;
    assert(p.discountPolicy === 'exclusive_80pct_reference', `HQT plan ${p.id} missing 80% policy`);
    assert(p.originalPriceCny !== 15, `Banned 15 CNY HQT plan: ${p.id}`);
    const ref = round2(p.originalPriceCny * 0.8);
    assert(ref < p.originalPriceCny, `HQT ref price not lower than orig: ${p.id}`);
  } else {
    nonHqtChecked++;
    if (p.discountPolicy !== 'original_price_only') {
      wrongDiscountHits++;
      errors.push(`Non-HQT plan wrongly discounted: ${p.id}`);
    }
  }
}

// Inspect rendered brand HTML pages to confirm zero misapplied 80% discount labels
for (const slug of fs.readdirSync(path.join(distDir, 'providers'))) {
  const htmlPath = path.join(distDir, 'providers', slug, 'index.html');
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  if (slug === 'huanqiuti') {
    assert(html.includes('8折参考价'), 'HQT page missing 8折参考价 label');
    assert(html.includes('¥15.2'), 'HQT page missing derived ¥15.2 for 轻享 ¥19');
    assert(html.includes('¥76.8'), 'HQT page missing derived ¥76.8 for 学生年付 ¥96');
    assert(html.includes('¥6.4'), 'HQT page missing derived monthly ¥6.4 for 学生年付');
    assert(html.includes('¥0.138/GB'), 'HQT page missing corrected ¥0.138/GB for 轻享 ¥15.2/110GB');
    assert(html.includes('¥0.111/GB'), 'HQT page missing corrected ¥0.111/GB for 畅游 ¥31.2/280GB');
    assert(!/¥0\.01\d\/GB/.test(html), 'HQT page still shows 12x unit-price bug!');
    assert(!/15\s*元/.test(html.replace(/15\.2/g, '')), 'HQT page hit banned 15元 pattern');
  } else {
    if (html.includes('8折参考价') || html.includes('jcb-price-strike')) {
      wrongDiscountHits++;
      errors.push(`Non-HQT brand page ${slug} wrongly displays 8折参考价 or strike price!`);
    }
  }
}

// Verify annual total traffic plans never divide traffic into monthly GB
const annualTotalChecks = [
  { slug: 'shanyue', expected: '全年共用 1024 GB', forbidden: ['85.33 GB/月', '每月 85', '85GB/月'] },
  { slug: 'muguangjiasu', expected: '全年共用 70 GB', forbidden: ['5.83 GB/月', '每月 5.8'] },
  { slug: 'lingdongyun', expected: '全年共用 70 GB', forbidden: ['5.83 GB/月', '每月 5.8'] },
];
for (const chk of annualTotalChecks) {
  const hp = path.join(distDir, 'providers', chk.slug, 'index.html');
  const html = fs.readFileSync(hp, 'utf8');
  assert(html.includes(chk.expected), `${chk.slug} missing "${chk.expected}"`);
  for (const f of chk.forbidden) {
    if (html.includes(f)) {
      annualTotalDividedMistakes++;
      errors.push(`${chk.slug} divided annual total traffic: found "${f}"`);
    }
  }
}

const report = {
  checkedAt: new Date().toISOString(),
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  huanqiutiPlansChecked: hqtChecked,
  other19PlansChecked: nonHqtChecked,
  wrongDiscountHits,
  annualTotalDividedMistakes,
  sampleHqt: {
    studentAnnual: { orig: fmt(96), ref80: fmt(76.8), monthlyRef: fmt(6.4) },
    qingxiangMonthly: { orig: fmt(19), ref80: fmt(15.2) },
  },
  errors,
};
fs.writeFileSync(path.join(root, 'qa-output/pricing-audit.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error('PRICING VERIFY FAILED:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`PRICING VERIFY PASS | hqt=${hqtChecked} others=${nonHqtChecked} wrongDiscounts=0 annualTotalMistakes=0`);
