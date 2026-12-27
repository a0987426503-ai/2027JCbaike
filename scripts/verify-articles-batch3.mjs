import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const artDir = path.join(root, 'src/data/articles');
const plan = JSON.parse(fs.readFileSync(path.join(root, 'docs/articles-plan-200.json'), 'utf8')).items;
const siteFaqs = JSON.parse(fs.readFileSync(path.join(root, 'src/data/site-faqs.json'), 'utf8'));
const brandFaqs = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brand-faqs.json'), 'utf8'));
const faqCenter = JSON.parse(fs.readFileSync(path.join(root, 'src/data/faq-center.json'), 'utf8'));

const EXPECTED_COUNT = 150;
const BATCH_START = 101;
const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

const files = fs.existsSync(artDir) ? fs.readdirSync(artDir).filter((f) => f.endsWith('.json')).sort() : [];
assert(files.length === EXPECTED_COUNT, `Expected ${EXPECTED_COUNT} article JSON files, got ${files.length}`);

const expectedSlots = plan.slice(0, EXPECTED_COUNT);
const baseFaqQs = new Set([...siteFaqs, ...brandFaqs, ...faqCenter].map((f) => f.question.trim()));
const newFaqQs = new Set();
const newTitles = new Set();
const newSlugs = new Set();
const newKeywords = new Set();
const seenIds = new Set();
const globalOpeners = new Map();
const globalClosers = new Map();

const BANNED_VISIBLE = [
  '试生产', '首轮10篇', '首批试生产', '批次编号', '分片', 'Shard',
  'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12', 'S13', 'S14', 'S15',
  'ART-00', 'ART-01', 'ART-02', 'ART-03', 'ART-04', 'ART-05', 'ART-06', 'ART-07', 'ART-08', 'ART-09',
  'ART-10', 'ART-11', 'ART-12', 'ART-13', 'ART-14', 'ART-15',
  '内部QA', '待验收', '验收中', '生产中', '草稿待发布',
  '待核实', '尚未核实', '资料缺失', '证据不足', '未知', '不确定', '尚未确认', '信息不完整', '无法确认', '待验证', '内部审核中',
  '@ace668811', '披露提示', '结算提示', '佣金回报', '八折参考额', '原价保留', '折扣计算',
  '环球梯专题', '环球梯专栏', '环球梯专区', '环球梯推荐中心',
  '网站地图', '站点地图', 'RSS',
  '二猫云', '瞬云', '云图', '鲲鹏加速', '星岛梦', 'haozevpn.jlyvipaff.com', 'PQhPFDhO',
  '亲测跑满', '实测下载', '实测延迟', '保证永不跑路', '绝对不会掉线', '100%永不', '口碑评分', '用户实测反馈',
];

const reportItems = [];
let totalArticleFaqs = 0;
let newBatchFaqs = 0;
let minFaqHan = 9999;
let b3MinFaqHan = 9999;

const smPath = path.join(distDir, 'sitemap-0.xml');
const smXml = fs.existsSync(smPath) ? fs.readFileSync(smPath, 'utf8') : '';

const knownSlugs = new Set(files.map((f) => JSON.parse(fs.readFileSync(path.join(artDir, f), 'utf8')).slug));
const brandsData = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const validStaticRoutes = new Set([
  '/', '/rankings/', '/pricing/', '/providers/', '/articles/', '/faq/',
  '/tools/', '/tools/cost-calculator/', '/tools/compare/', '/tools/budget-finder/', '/tools/client-matrix/',
  '/topics/', '/topics/clients/', '/topics/protocols/', '/topics/billing/', '/topics/risks/',
  '/methodology/', '/disclosure/', '/about/', '/privacy/', '/disclaimer/', '/contact/',
  ...brandsData.map((b) => `/providers/${b.slug}/`),
  ...[...knownSlugs].map((s) => `/articles/${s}/`),
]);

for (let i = 0; i < files.length; i++) {
  const art = JSON.parse(fs.readFileSync(path.join(artDir, files[i]), 'utf8'));
  const numId = parseInt(art.id.slice(4), 10);
  const slot = expectedSlots.find((s) => s.id === art.id);
  assert(Boolean(slot), `Unexpected article id ${art.id} not in first ${EXPECTED_COUNT} slots`);
  if (slot) {
    assert(art.slug === slot.slug, `${art.id}: slug mismatch (${art.slug} vs ${slot.slug})`);
    assert(art.title === slot.title, `${art.id}: title mismatch`);
    assert(art.primaryKeyword === slot.primaryKeyword, `${art.id}: primaryKeyword mismatch (${art.primaryKeyword} vs ${slot.primaryKeyword})`);
    assert(art.volume === slot.volume, `${art.id}: volume mismatch`);
  }
  assert(!seenIds.has(art.id), `Duplicate article id ${art.id}`);
  seenIds.add(art.id);
  assert(!newTitles.has(art.title), `Duplicate title ${art.title}`);
  newTitles.add(art.title);
  assert(!newSlugs.has(art.slug), `Duplicate slug ${art.slug}`);
  newSlugs.add(art.slug);
  assert(!newKeywords.has(art.primaryKeyword), `Duplicate keyword ${art.primaryKeyword}`);
  newKeywords.add(art.primaryKeyword);

  assert(/^\d{4}-\d{2}-\d{2}$/.test(art.datePublished), `${art.id}: invalid datePublished`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(art.dateModified), `${art.id}: invalid dateModified`);
  assert(Array.isArray(art.sections) && art.sections.length >= 3, `${art.id}: need >=3 sections`);
  assert(Array.isArray(art.faqs) && art.faqs.length === 10, `${art.id}: need exactly 10 FAQs, got ${art.faqs?.length}`);
  assert(Array.isArray(art.internalLinks) && art.internalLinks.length >= 3, `${art.id}: need >=3 internalLinks`);
  for (const lk of art.internalLinks || []) {
    assert(validStaticRoutes.has(lk.href), `${art.id}: invalid internalLink href ${lk.href}`);
  }

  const bodyJson = JSON.stringify({
    title: art.title,
    description: art.description,
    summary: art.summary,
    keyTakeaways: art.keyTakeaways,
    sections: art.sections,
    faqs: art.faqs.map((f) => ({ q: f.question, a: f.answer })),
  });
  for (const term of BANNED_VISIBLE) {
    assert(!bodyJson.includes(term), `${art.id}: banned term "${term}" found`);
  }
  assert(!/\b(PASS|FAIL|BLOCKED)\b/.test(bodyJson), `${art.id}: internal status token found`);

  if (bodyJson.includes('环球梯')) {
    const cleaned = bodyJson.replace(/¥\s*15\.2/g, '');
    const matches15 = [...cleaned.matchAll(/(?<!\.)¥\s*15(?![\d.])/g)];
    if (matches15.length > 0 && numId >= BATCH_START) {
      errors.push(`${art.id}: standalone ¥15 found`);
    }
  }

  let bodyHan = 0;
  for (const s of art.sections || []) {
    const sTxt = [s.heading, ...(s.paragraphs || []), ...(s.bullets || []), s.callout || ''].join('');
    bodyHan += (sTxt.match(/[\u4e00-\u9fff]/g) || []).length;
  }

  let artMinHan = 9999;
  for (const f of art.faqs || []) {
    totalArticleFaqs++;
    if (numId >= BATCH_START) newBatchFaqs++;
    const q = f.question.trim();
    assert(!baseFaqQs.has(q), `${art.id}/${f.id}: FAQ duplicates baseline FAQ: ${q}`);
    assert(!newFaqQs.has(q), `${art.id}/${f.id}: FAQ duplicates another article FAQ: ${q}`);
    newFaqQs.add(q);
    const han = (f.answer.match(/[\u4e00-\u9fff]/g) || []).length;
    artMinHan = Math.min(artMinHan, han);
    minFaqHan = Math.min(minFaqHan, han);
    if (numId >= BATCH_START) b3MinFaqHan = Math.min(b3MinFaqHan, han);
    assert(han >= 50, `${art.id}/${f.id}: FAQ answer only ${han} Han chars (<50)`);
    const op = f.answer.replace(/[^\u4e00-\u9fff]/g, '').slice(0, 6);
    const cl = f.answer.replace(/[^\u4e00-\u9fff]/g, '').slice(-8);
    if (op.length >= 6) globalOpeners.set(op, (globalOpeners.get(op) || 0) + 1);
    if (cl.length >= 8) globalClosers.set(cl, (globalClosers.get(cl) || 0) + 1);
  }

  const distHtmlPath = path.join(distDir, 'articles', art.slug, 'index.html');
  let ldTypes = [];
  let hasLastmod = false;
  let hasCanonical = false;
  if (fs.existsSync(distHtmlPath)) {
    const html = fs.readFileSync(distHtmlPath, 'utf8');
    const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    for (const lb of ldBlocks) {
      const obj = JSON.parse(lb[1]);
      ldTypes.push(obj['@type']);
    }
    const urlEsc = `https://2027jichangbaike.ink/articles/${art.slug}/`;
    hasCanonical = html.includes(`<link rel="canonical" href="${urlEsc}">`) || html.includes(`<link rel="canonical" href="${urlEsc}"/>`);
    assert(hasCanonical, `${art.id}: missing canonical ${urlEsc}`);
    assert(ldTypes.includes('Article'), `${art.id}: missing Article JSON-LD`);
    assert(ldTypes.includes('BreadcrumbList'), `${art.id}: missing BreadcrumbList JSON-LD`);
    assert(ldTypes.includes('FAQPage'), `${art.id}: missing FAQPage JSON-LD`);
    assert(html.includes(`发布 ${art.datePublished}`) && html.includes(`修订 ${art.dateModified}`), `${art.id}: visible dates missing`);
    const smMatch = smXml.match(new RegExp(`<loc>${urlEsc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>(?:<lastmod>([^<]+)</lastmod>)?`));
    hasLastmod = Boolean(smMatch && smMatch[1] && smMatch[1].startsWith(art.dateModified));
    assert(hasLastmod, `${art.id}: sitemap missing matching lastmod (${art.dateModified}) for ${urlEsc}`);
  } else {
    assert(false, `Missing built HTML: ${distHtmlPath}`);
  }

  reportItems.push({
    id: art.id,
    slug: art.slug,
    url: `/articles/${art.slug}/`,
    title: art.title,
    primaryKeyword: art.primaryKeyword,
    articleType: art.articleType,
    volume: art.volume,
    sectionsCount: art.sections.length,
    bodyHanChars: bodyHan,
    faqCount: art.faqs.length,
    minFaqHan: artMinHan,
    internalLinksCount: art.internalLinks.length,
    datePublished: art.datePublished,
    dateModified: art.dateModified,
    jsonLdTypes: ldTypes,
    canonicalOk: hasCanonical,
    sitemapLastmodOk: hasLastmod,
  });
}

for (const later of plan.slice(EXPECTED_COUNT)) {
  assert(!newSlugs.has(later.slug), `Slug collides with later slot ${later.id}`);
  assert(!newTitles.has(later.title), `Title collides with later slot ${later.id}`);
  assert(!newKeywords.has(later.primaryKeyword), `Keyword collides with later slot ${later.id}`);
}

const topOp = [...globalOpeners.entries()].filter(([, v]) => v > 2).sort((a, b) => b[1] - a[1]).slice(0, 15);
const topCl = [...globalClosers.entries()].filter(([, v]) => v > 2).sort((a, b) => b[1] - a[1]).slice(0, 15);

const out = {
  checkedAt: new Date().toISOString(),
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  batch3Total: files.length,
  newBatchArticles: files.filter((f) => parseInt(f.slice(4, 7), 10) >= BATCH_START).length,
  totalPlanned: plan.length,
  remainingPlanned: plan.length - files.length,
  totalArticleFaqs,
  newBatchFaqs,
  uniqueTotalFaqsWithBaseline: new Set([...baseFaqQs, ...newFaqQs]).size,
  minArticleFaqHan: minFaqHan,
  batch3MinFaqHan: b3MinFaqHan,
  repeated6CharOpenersOver2: topOp,
  repeated8CharClosersOver2: topCl,
  articles: reportItems,
  errors,
};
fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa-output/batch03-audit.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error('BATCH 3 VERIFY FAILED:\n' + errors.slice(0, 60).map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`BATCH3 VERIFY PASS | articles=${files.length}/200 new=${out.newBatchArticles} articleFaqs=${totalArticleFaqs} newFaqs=${newBatchFaqs} minHan=${minFaqHan} b3MinHan=${b3MinFaqHan} uniqueTotalWithBaseline=${out.uniqueTotalFaqsWithBaseline}`);
