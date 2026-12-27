import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const SITE_ORIGIN = 'https://2027jichangbaike.ink';

const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      walkHtml(full, out);
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function fileToRoute(filePath) {
  const rel = path.relative(distDir, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const htmlFiles = walkHtml(distDir);
const routeSet = new Set();
const indexableUrls = new Set();
const titles = new Map();
const h1Audit = [];
const faqAudit = [];
let renderedFaqPairsTotal = 0;
let faqPagesChecked = 0;
let brokenLinks = [];
const inboundCounts = new Map();

const BANNED_VISIBLE = [
  '试生产', '首轮10篇', '首批试生产', '批次编号', '分片', 'Shard',
  '内部QA', '待验收', '验收中', '生产中', '草稿待发布',
  '待核实', '尚未核实', '资料缺失', '证据不足', '未知', '不确定', '尚未确认', '信息不完整', '无法确认', '待验证', '内部审核中',
  '@ace668811',
];

const SENSITIVE_PATTERNS = [
  /D:\\公司赞助/i,
  /C:\\Users\\Administrator/i,
  /localhost:\d+/i,
  /jichangxuan2027\.click/i,
  /jiedianku2027\.top/i,
  /2027tizibang\.top/i,
  /2027tiziceping\.homes/i,
  /kexuetizi2027\.click/i,
  /tizijiasu2027\.top/i,
  /jichangjiasu2027\.homes/i,
  /jichangcc2027\.click/i,
];

const REPEATED_COMM_BOX = ['披露提示', '结算提示', '佣金回报', '八折参考额', '原价保留', '折扣计算'];

for (const fp of htmlFiles) {
  const route = fileToRoute(fp);
  routeSet.add(route);
  inboundCounts.set(route, inboundCounts.get(route) || 0);
}

for (const fp of htmlFiles) {
  const route = fileToRoute(fp);
  const html = fs.readFileSync(fp, 'utf8');
  const visible = stripTags(html);

  const isNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
  const is404 = route === '/404.html';
  if (!isNoindex && !is404) {
    indexableUrls.add(`${SITE_ORIGIN}${route}`);
  }

  // Title uniqueness
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  assert(title.length > 0, `Missing <title> on ${route}`);
  if (titles.has(title)) {
    errors.push(`Duplicate title on ${route} & ${titles.get(title)}: ${title}`);
  } else {
    titles.set(title, route);
  }

  // Canonical
  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const canonical = canonMatch ? canonMatch[1] : '';
  assert(canonical === `${SITE_ORIGIN}${route}`, `Canonical mismatch on ${route}: ${canonical}`);

  // Single H1
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1Text = h1Matches[0] ? stripTags(h1Matches[0][1]) : '';
  assert(h1Matches.length === 1 && h1Text.length > 0, `H1 count=${h1Matches.length} on ${route}`);
  h1Audit.push({ route, title, h1: h1Text, h1Count: h1Matches.length, canonical, indexable: !isNoindex && !is404 });

  // Header nav check (Articles & FAQ visible in desktop and mobile)
  assert(html.includes('href="/articles/"'), `Missing /articles/ nav link on ${route}`);
  assert(html.includes('href="/faq/"'), `Missing /faq/ nav link on ${route}`);

  // Footer check (>=7 sections, @swbl1100 present, zero RSS/Sitemap foreground)
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i);
  assert(Boolean(footerMatch), `Missing <footer> on ${route}`);
  if (footerMatch) {
    const fHtml = footerMatch[0];
    const sectionCount = (fHtml.match(/<section\b/gi) || []).length;
    assert(sectionCount >= 7, `Footer sections=${sectionCount} (<7) on ${route}`);
    assert(fHtml.includes('@swbl1100') && fHtml.includes('https://t.me/swbl1100'), `Missing @swbl1100 in footer on ${route}`);
    assert(!/rss\.xml|sitemap/i.test(fHtml), `RSS/Sitemap leaked in footer on ${route}`);
    assert(!/网站地图|站点地图|\bRSS\b/i.test(stripTags(fHtml)), `RSS/Sitemap text leaked in footer on ${route}`);
  }

  // Whole visible page RSS/Sitemap zero hits (skip technical head/canonical/robots)
  const bodyMatch = html.match(/<body[\s\S]*?<\/body>/i);
  const bodyVisible = bodyMatch ? stripTags(bodyMatch[0]) : visible;
  assert(!/网站地图|站点地图|RSS\s*订阅|RSS\s*Feed|sitemap\.xml|sitemap-index\.xml/i.test(bodyVisible), `Foreground RSS/Sitemap leak on ${route}`);

  // Banned visible words
  for (const w of BANNED_VISIBLE) {
    if (bodyVisible.includes(w)) {
      errors.push(`Banned visible term "${w}" on ${route}`);
    }
  }
  // Check standalone English PASS/FAIL/BLOCKED badges
  if (/\b(PASS|FAIL|BLOCKED)\b/.test(bodyVisible)) {
    errors.push(`Internal status token PASS/FAIL/BLOCKED visible on ${route}`);
  }

  // Repeated commercial box phrases
  for (const p of REPEATED_COMM_BOX) {
    if (bodyVisible.includes(p)) {
      errors.push(`Disallowed commercial prompt term "${p}" visible on ${route}`);
    }
  }

  // Sensitive info leak scan
  for (const re of SENSITIVE_PATTERNS) {
    if (re.test(html)) {
      errors.push(`Sensitive/historical leak ${re} on ${route}`);
    }
  }

  // Brand topic nav ban
  assert(!/环球梯专题|环球梯专栏|环球梯专区|环球梯推荐中心/.test(bodyVisible), `Banned single-brand topic nav on ${route}`);

  // Affiliate URL check on brand pages
  if (route === '/providers/jilianyun/') {
    assert(html.includes('https://vipmjj01.jlyvipaff.com/#/?code=jwCMOvQO'), 'Jilianyun page missing 2026-12-20 affiliate URL');
    assert(html.includes('rel="nofollow sponsored noopener noreferrer"'), 'Jilianyun page missing sponsored rel');
  }
  if (route === '/providers/guangnianti/') {
    assert(html.includes('https://gnt001.gntvipaff.cc/#/?code=bB9oEFva'), 'Guangnianti page missing 2026-12-20 affiliate URL');
  }

  // FAQ DOM <-> JSON-LD 1:1 parity check
  const detailsItems = [...html.matchAll(/<details[^>]*class="jcb-faq-item"[^>]*>[\s\S]*?<summary>([\s\S]*?)<\/summary>[\s\S]*?<div class="jcb-faq-answer">([\s\S]*?)<\/div>[\s\S]*?<\/details>/gi)];
  const domFaqs = detailsItems.map((m) => ({
    q: stripTags(m[1].replace(/<span class="jcb-tag[\s\S]*?<\/span>/i, '')),
    a: stripTags(m[2]),
  }));
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  let ldFaq = null;
  for (const lb of ldBlocks) {
    try {
      const obj = JSON.parse(lb[1]);
      if (obj['@type'] === 'FAQPage') ldFaq = obj;
    } catch (e) {
      errors.push(`Invalid JSON-LD on ${route}: ${e.message}`);
    }
  }
  if (domFaqs.length > 0 || ldFaq) {
    faqPagesChecked++;
    renderedFaqPairsTotal += domFaqs.length;
    const ldItems = ldFaq?.mainEntity || [];
    const exactMatch =
      domFaqs.length === ldItems.length &&
      domFaqs.every((d, i) => d.q === ldItems[i]?.name && d.a === ldItems[i]?.acceptedAnswer?.text);
    assert(exactMatch, `FAQ DOM/JSON-LD parity FAILED on ${route} (dom=${domFaqs.length}, ld=${ldItems.length})`);
    faqAudit.push({ route, domCount: domFaqs.length, ldCount: ldItems.length, parity: exactMatch });
  }

  // Internal link check
  const hrefMatches = [...html.matchAll(/href=["'](\/[^"'#?]*)/gi)];
  for (const hm of hrefMatches) {
    const target = hm[1];
    if (
      target.startsWith('/_astro/') ||
      target.startsWith('/pagefind/') ||
      target.endsWith('.svg') ||
      target.endsWith('.css') ||
      target.endsWith('.js') ||
      target.endsWith('.xml') ||
      target.endsWith('.txt')
    ) continue;
    const norm = target === '/' ? '/' : target.endsWith('/') ? target : `${target}/`;
    if (!routeSet.has(norm) && !fs.existsSync(path.join(distDir, target))) {
      brokenLinks.push(`${route} -> ${target}`);
    } else if (norm !== route) {
      inboundCounts.set(norm, (inboundCounts.get(norm) || 0) + 1);
    }
  }
}

assert(brokenLinks.length === 0, `Broken internal links: ${brokenLinks.slice(0, 10).join(', ')}`);

// Orphan check (exclude / and /404.html and /search/)
const orphans = [];
for (const r of routeSet) {
  if (r === '/' || r === '/404.html' || r === '/search/') continue;
  if ((inboundCounts.get(r) || 0) === 0) orphans.push(r);
}
assert(orphans.length === 0, `Orphan routes: ${orphans.join(', ')}`);

// Sitemap 100% bidirectional verification
const smIndexPath = path.join(distDir, 'sitemap-index.xml');
assert(fs.existsSync(smIndexPath), 'Missing dist/sitemap-index.xml');
const smUrls = [];
const subFiles = [];
if (fs.existsSync(smIndexPath)) {
  const idxXml = fs.readFileSync(smIndexPath, 'utf8');
  for (const m of idxXml.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
    const loc = m[1].trim();
    const fname = loc.replace(`${SITE_ORIGIN}/`, '');
    subFiles.push(fname);
    const sp = path.join(distDir, fname);
    assert(fs.existsSync(sp), `Missing child sitemap: ${sp}`);
    if (fs.existsSync(sp)) {
      const subXml = fs.readFileSync(sp, 'utf8');
      for (const sm of subXml.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
        smUrls.push(sm[1].trim());
      }
    }
  }
}
const smSet = new Set(smUrls);
const duplicates = smUrls.length - smSet.size;
const missing = [...indexableUrls].filter((u) => !smSet.has(u));
const extra = [...smSet].filter((u) => !indexableUrls.has(u));
const invalidDomain = [...smSet].filter((u) => !u.startsWith(`${SITE_ORIGIN}/`));

assert(missing.length === 0, `Sitemap missing (${missing.length}): ${missing.slice(0, 5).join(', ')}`);
assert(extra.length === 0, `Sitemap extra (${extra.length}): ${extra.slice(0, 5).join(', ')}`);
assert(duplicates === 0, `Sitemap duplicates: ${duplicates}`);
assert(invalidDomain.length === 0, `Sitemap invalid domain: ${invalidDomain.join(', ')}`);

// Machine endpoints check
for (const ep of ['robots.txt', 'llms.txt', 'llms-full.txt', 'rss.xml', '_headers', '_redirects']) {
  assert(fs.existsSync(path.join(distDir, ep)), `Missing dist/${ep}`);
}

const outDir = path.join(root, 'qa-output');
fs.mkdirSync(outDir, { recursive: true });

const qaVerify = {
  checkedAt: new Date().toISOString(),
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  totalHtmlFiles: htmlFiles.length,
  indexableCount: indexableUrls.size,
  sitemap: {
    subFiles,
    sitemapUrlCount: smSet.size,
    missing,
    extra,
    duplicates,
    invalidDomain,
    coveragePct: indexableUrls.size ? Number(((indexableUrls.size - missing.length) / indexableUrls.size * 100).toFixed(2)) : 0,
  },
  h1CountVerified: h1Audit.length,
  faqPagesChecked,
  renderedFaqPairsTotal,
  brokenLinksCount: brokenLinks.length,
  orphans,
  errors,
};

fs.writeFileSync(path.join(outDir, 'qa-verify.json'), JSON.stringify(qaVerify, null, 2) + '\n', 'utf8');
fs.writeFileSync(
  path.join(outDir, 'sitemap-audit.md'),
  `# Sitemap 双向集合核对报告 — 2027机场百科\n\n- 正式域名：\`${SITE_ORIGIN}/\`\n- 子 Sitemap：${subFiles.map((f) => `\`${f}\``).join(', ')}\n- 应索引 URL 数：**${indexableUrls.size}**\n- Sitemap 去重 URL 数：**${smSet.size}**\n- \`missing\`：**${missing.length}**\n- \`extra\`：**${extra.length}**\n- \`duplicates\`：**${duplicates}**\n- \`invalidDomain\`：**${invalidDomain.length}**\n- 本地覆盖率：**${qaVerify.sitemap.coveragePct}%**\n- 公网线上实检：NOT_RUN（尚未授权部署）\n- Bing 发现/抓取/收录：NOT_RUN（尚未上线及提交）\n`,
  'utf8',
);
const homeFaqCount = faqAudit.find((x) => x.route === '/')?.domCount || 0;
const centerFaqCount = faqAudit.find((x) => x.route === '/faq/')?.domCount || 0;
const brandFaqPages = faqAudit.filter((x) => x.route.startsWith('/providers/') && x.route !== '/providers/');
const brandFaqTotal = brandFaqPages.reduce((s, x) => s + x.domCount, 0);
const articleFaqPages = faqAudit.filter((x) => x.route.startsWith('/articles/') && x.route !== '/articles/');
const articleFaqTotal = articleFaqPages.reduce((s, x) => s + x.domCount, 0);
const breakdownParts = [
  `首页 ${homeFaqCount}`,
  `问答中心 ${centerFaqCount}`,
  `${brandFaqPages.length} 个品牌页合计 ${brandFaqTotal}`,
];
if (articleFaqPages.length > 0) {
  breakdownParts.push(`${articleFaqPages.length} 个文章页合计 ${articleFaqTotal}`);
}
fs.writeFileSync(
  path.join(outDir, 'faq-audit.md'),
  `# FAQ 审计报告 — 2027机场百科\n\n- 含 FAQ 的页面数：**${faqPagesChecked}**\n- 跨页面实际渲染 FAQ pair 总数：**${renderedFaqPairsTotal}**（${breakdownParts.join(' + ')} = ${renderedFaqPairsTotal}）\n- DOM 与 \`FAQPage\` JSON-LD 逐条 1:1 一致：**${faqAudit.every((x) => x.parity) ? 'PASS' : 'FAIL'}**\n\n| 路由 | DOM 条数 | JSON-LD 条数 | 一致 |\n|:---|---:|---:|:---:|\n${faqAudit.map((x) => `| \`${x.route}\` | ${x.domCount} | ${x.ldCount} | ${x.parity ? 'PASS' : 'FAIL'} |`).join('\n')}\n`,
  'utf8',
);

if (errors.length > 0) {
  console.error('QA VERIFY FAILED:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`QA VERIFY PASS | pages=${htmlFiles.length} indexable=${indexableUrls.size} sitemap=${smSet.size} faqPairs=${renderedFaqPairsTotal} broken=0 orphans=0`);
