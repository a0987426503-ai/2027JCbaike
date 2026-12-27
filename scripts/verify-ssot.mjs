import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));
const hqt = JSON.parse(fs.readFileSync(path.join(root, 'src/data/huanqiuti-ssot.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(root, 'src/data/rankings.lock.json'), 'utf8'));
const brandFaqs = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brand-faqs.json'), 'utf8'));
const siteFaqs = JSON.parse(fs.readFileSync(path.join(root, 'src/data/site-faqs.json'), 'utf8'));

const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

assert(brands.length === 20, `Expected 20 brands, got ${brands.length}`);
assert(plans.length === 78, `Expected 78 plans, got ${plans.length}`);
assert(hqt.tiers.length === 10, `Expected 10 HQT tiers, got ${hqt.tiers.length}`);

// Fixed rankings
const byRank = new Map(brands.map((b) => [b.rank, b]));
assert(byRank.get(1)?.slug === 'huanqiuti', 'Rank 1 must be huanqiuti');
assert(byRank.get(2)?.slug === 'dalaoyun', 'Rank 2 must be dalaoyun');
assert(byRank.get(3)?.slug === 'yunjixiexian', 'Rank 3 must be yunjixiexian');
assert(byRank.get(7)?.slug === 'shanyue', 'Rank 7 must be shanyue');
assert(byRank.get(8)?.slug === 'jilianyun', 'Rank 8 must be jilianyun');
assert(byRank.get(9)?.slug === 'guangsuyun', 'Rank 9 must be guangsuyun');

const g46 = new Set([byRank.get(4)?.slug, byRank.get(5)?.slug, byRank.get(6)?.slug]);
assert(
  g46.size === 3 && g46.has('shenxingjiasu') && g46.has('liulianyun') && g46.has('shandianshu'),
  'Ranks 4-6 must contain exactly shenxingjiasu, liulianyun, shandianshu',
);

// Lock matches brands
assert(lock.lockedOrder.length === 20, 'rankings.lock.json must have 20 entries');
for (const entry of lock.lockedOrder) {
  assert(byRank.get(entry.rank)?.slug === entry.slug, `Lock mismatch at rank ${entry.rank}`);
}

// 2026-12-20 affiliate URL overrides exact character check
const jly = brands.find((b) => b.slug === 'jilianyun');
const gnt = brands.find((b) => b.slug === 'guangnianti');
assert(
  jly?.affiliateUrl === 'https://vipmjj01.jlyvipaff.com/#/?code=jwCMOvQO',
  `Jilianyun URL mismatch: ${jly?.affiliateUrl}`,
);
assert(
  gnt?.affiliateUrl === 'https://gnt001.gntvipaff.cc/#/?code=bB9oEFva',
  `Guangnianti URL mismatch: ${gnt?.affiliateUrl}`,
);

// Legacy old URLs zero hits
const allJsonText = JSON.stringify({ brands, plans, hqt, brandFaqs, siteFaqs });
assert(!allJsonText.includes('haozevpn.jlyvipaff.com'), 'Legacy Jilianyun URL leaked!');
assert(!allJsonText.includes('PQhPFDhO'), 'Legacy Guangnianti code leaked!');

// Historical 23-only brands isolation
for (const banned of ['二猫云', '瞬云', '云图', '鲲鹏加速', '星岛梦']) {
  assert(!allJsonText.includes(banned), `Historical archive brand leaked: ${banned}`);
}

// 15 CNY HQT ban
const hqtPlans = plans.filter((p) => p.brandSlug === 'huanqiuti');
assert(hqtPlans.length === 10, `Expected 10 HQT plans in plans.json, got ${hqtPlans.length}`);
for (const p of hqtPlans) {
  assert(p.originalPriceCny !== 15, `Banned 15 CNY HQT plan found: ${p.name}`);
}

// Null integrity (19 null officialUrl, 6 null couponCode)
const nullOff = brands.filter((b) => b.officialUrl === null).length;
const nullCoup = brands.filter((b) => b.couponCode === null).length;
assert(nullOff === 19, `Expected 19 null officialUrl, got ${nullOff}`);
assert(nullCoup === 6, `Expected 6 null couponCode, got ${nullCoup}`);
assert(brands.find((b) => b.slug === 'guangsuyun')?.officialUrl === 'https://gscloud.icu/', 'Guangsuyun officialUrl mismatch');

// Discount policy isolation
for (const b of brands) {
  const expected = b.slug === 'huanqiuti' ? 'exclusive_80pct_reference' : 'original_price_only';
  assert(b.discountPolicy === expected, `Wrong discountPolicy on brand ${b.slug}: ${b.discountPolicy}`);
}
for (const p of plans) {
  const expected = p.brandSlug === 'huanqiuti' ? 'exclusive_80pct_reference' : 'original_price_only';
  assert(p.discountPolicy === expected, `Wrong discountPolicy on plan ${p.id}: ${p.discountPolicy}`);
}

// FAQ checks
const allFaqs = [...siteFaqs, ...brandFaqs];
const qSet = new Set();
const dupQuestions = [];
let minHan = 9999;
for (const f of allFaqs) {
  const qNorm = f.question.trim();
  if (qSet.has(qNorm)) dupQuestions.push(qNorm);
  qSet.add(qNorm);
  const han = (f.answer.match(/[\u4e00-\u9fff]/g) || []).length;
  if (han < minHan) minHan = han;
  assert(han >= 50, `FAQ ${f.id} answer too short (${han} han chars < 50)`);
}
assert(dupQuestions.length === 0, `Duplicate FAQ questions: ${dupQuestions.join('; ')}`);
assert(brandFaqs.length === 200, `Expected 200 brand FAQs, got ${brandFaqs.length}`);
assert(siteFaqs.length === 24, `Expected 24 site FAQs, got ${siteFaqs.length}`);

// Check every brand has 10 FAQs
for (const b of brands) {
  const cnt = brandFaqs.filter((f) => f.brandSlug === b.slug).length;
  assert(cnt === 10, `Brand ${b.slug} has ${cnt} FAQs (expected 10)`);
}

// Banned negative & internal terms check inside public JSON data
const BANNED = ['待核实', '尚未核实', '资料缺失', '证据不足', '未知', '不确定', '尚未确认', '信息不完整', '无法确认', '待验证', '内部审核中', '试生产', '首轮10篇', '分片', 'Shard', 'PASS', 'FAIL', 'BLOCKED', '@ace668811'];
for (const term of BANNED) {
  assert(!allJsonText.includes(term), `Banned term "${term}" found in SSOT/FAQ JSON!`);
}

fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
const report = {
  checkedAt: new Date().toISOString(),
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  counts: {
    brands: brands.length,
    plans: plans.length,
    huanqiutiTiers: hqtPlans.length,
    nullOfficialUrls: nullOff,
    nullCouponCodes: nullCoup,
    siteFaqs: siteFaqs.length,
    brandFaqs: brandFaqs.length,
    uniqueFaqsTotal: qSet.size,
    minFaqHanChars: minHan,
  },
  errors,
};
fs.writeFileSync(path.join(root, 'qa-output/ssot-audit.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error('SSOT VERIFY FAILED:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`SSOT VERIFY PASS | brands=20 plans=78 hqt=10 faqs=${qSet.size} minHan=${minHan} nullOff=19 nullCoup=6`);
