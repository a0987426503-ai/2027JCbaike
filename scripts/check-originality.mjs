import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const parentDir = path.dirname(root);
const distDir = path.join(root, 'dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'project-manifest.json'), 'utf8'));
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));

const THRESHOLDS = {
  normal: 0.10,
  ranking_pricing_index: 0.15,
  brand_archive: 0.20,
};

function stripToProseOnly(html) {
  let body = html;
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch) body = mainMatch[1];
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<select[\s\S]*?<\/select>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;/g, ' ')
    .replace(/\s+/g, '');
}

function stripToMainText(html) {
  let body = html;
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch) body = mainMatch[1];
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<select[\s\S]*?<\/select>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;/g, ' ')
    .replace(/\s+/g, '');
}

function normalizeForNgram(str) {
  return str
    .toLowerCase()
    .replace(/[^\u4e00-\u9fffa-z0-9]/g, '');
}

// Strict minimal objective fact token list (brand names, URLs, protocols, standard terms ONLY)
const FACT_TOKENS = [
  ...brands.map((b) => b.name),
  ...brands.map((b) => b.slug),
  ...brands.map((b) => b.couponCode).filter(Boolean),
  ...plans.map((p) => p.name),
  '2027机场百科', '2027jichangbaike.ink', '2027', '@swbl1100', 't.me/swbl1100',
  'IEPL', 'IPLC', 'BGP', 'VLESS', 'Trojan', 'Shadowsocks', 'Hysteria', 'Reality',
  'Clash', 'Verge', 'Mihomo', 'FlClash', 'Shadowrocket', 'Stash', 'sing-box', 'Hiddify',
  'v2rayN', 'v2rayNG', 'OpenClash', 'Windows', 'macOS', 'Android', 'iOS', 'Linux',
  'nofollow', 'sponsored', 'noopener', 'noreferrer', 'HQ66',
].sort((a, b) => b.length - a.length);

function stripMinimalFacts(rawNorm) {
  let out = rawNorm;
  for (const tok of FACT_TOKENS) {
    const nt = normalizeForNgram(tok);
    if (nt.length >= 2) {
      out = out.split(nt).join(' ');
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function ngrams8(normStr) {
  const set = new Set();
  for (const seg of normStr.split(/\s+/)) {
    if (seg.length < 8) continue;
    for (let i = 0; i <= seg.length - 8; i++) {
      set.add(seg.slice(i, i + 8));
    }
  }
  return set;
}

function maxConsecCharsInSegmented(normStr, targetSet) {
  let maxConsec = 0;
  for (const seg of normStr.split(/\s+/)) {
    if (seg.length < 8) continue;
    let cur = 0;
    for (let i = 0; i <= seg.length - 8; i++) {
      if (targetSet.has(seg.slice(i, i + 8))) {
        cur++;
        if (cur > maxConsec) maxConsec = cur;
      } else {
        cur = 0;
      }
    }
  }
  return maxConsec > 0 ? maxConsec + 7 : 0;
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'pagefind' || e.name === '_astro' || e.name === 'node_modules') continue;
      walkHtml(fp, out);
    } else if (e.name.endsWith('.html')) {
      out.push(fp);
    }
  }
  return out;
}

function walkMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === '.vitepress') continue;
      walkMd(fp, out);
    } else if (e.name.endsWith('.md')) {
      out.push(fp);
    }
  }
  return out;
}

function getPageType(route) {
  if (route.startsWith('/providers/') && route !== '/providers/') return 'brand_archive';
  return manifest.pageTypeRegistry[route] || 'normal';
}

function fileToRoute(fp) {
  const rel = path.relative(distDir, fp).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

// 1. Build historical corpus index (all 53 sibling blogs, read-only)
const histDirs = fs
  .readdirSync(parentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== '2027jichangbaike.ink')
  .map((d) => d.name)
  .sort();

const histRawNgrams = new Set();
const histStrictNgrams = new Set();
const histTitles = new Set();
const histFaqs = new Set();
// Track site-level 8-grams for highest-match attribution (compact sampling up to 12000 per site)
const histSitesSummary = [];
const histSiteGrams = [];

let totalHistPages = 0;
let coveredSites = 0;

for (const name of histDirs) {
  const sp = path.join(parentDir, name);
  const distPath = path.join(sp, 'dist');
  const docsPath = path.join(sp, 'docs');
  const lpPath = path.join(sp, 'local-preview');
  let files = [];
  let mode = 'none';
  if (fs.existsSync(distPath)) {
    files = walkHtml(distPath);
    mode = 'astro_dist_html';
  } else if (fs.existsSync(lpPath)) {
    files = walkHtml(lpPath);
    if (fs.existsSync(docsPath)) files = files.concat(walkMd(docsPath));
    mode = 'local_preview_and_docs';
  } else if (fs.existsSync(docsPath)) {
    files = walkMd(docsPath);
    mode = 'docs_md';
  }

  // Cap very large article sites to avoid blowing memory while covering core + wide sample
  // Include ALL root/ranking/providers/faq/tools/topics pages + up to 60 article pages
  const coreFiles = [];
  const artFiles = [];
  for (const f of files) {
    const rel = f.replace(sp, '').replace(/\\/g, '/');
    if (rel.includes('/articles/') && !rel.endsWith('/articles/index.html')) {
      artFiles.push(f);
    } else {
      coreFiles.push(f);
    }
  }
  const selected = coreFiles.concat(artFiles.slice(0, 60));
  const siteStrict = new Set();

  for (const f of selected) {
    try {
      const content = fs.readFileSync(f, 'utf8');
      const rawTxt = f.endsWith('.html') ? stripToMainText(content) : content.replace(/[#>*`|_\-]/g, ' ').replace(/\s+/g, '');
      const normRaw = normalizeForNgram(rawTxt);
      const normStrict = stripMinimalFacts(normRaw);
      const gRaw = ngrams8(normRaw);
      const gStrict = ngrams8(normStrict);
      for (const g of gRaw) histRawNgrams.add(g);
      for (const g of gStrict) {
        histStrictNgrams.add(g);
        if (siteStrict.size < 18000) siteStrict.add(g);
      }
      if (f.endsWith('.html')) {
        const tm = content.match(/<title>([\s\S]*?)<\/title>/i);
        if (tm) {
          const t = tm[1].replace(/\s*[\|—–-]\s*[^|—–-]+$/, '').trim();
          if (t.length >= 8) histTitles.add(t);
        }
        for (const fm of content.matchAll(/<summary>([\s\S]*?)<\/summary>/gi)) {
          const fq = fm[1].replace(/<[^>]+>/g, '').trim();
          if (fq.length >= 12) histFaqs.add(fq);
        }
      }
      totalHistPages++;
    } catch {
      // skip unreadable
    }
  }
  if (selected.length > 0) coveredSites++;
  histSitesSummary.push({ site: name, mode, totalFiles: files.length, scannedFiles: selected.length });
  histSiteGrams.push({ site: name, set: siteStrict });
}

// 2. Scan our own built dist/ pages
const myFiles = walkHtml(distDir).filter((f) => {
  const r = fileToRoute(f);
  return r !== '/404.html' && r !== '/search/';
});

const pageResults = [];
let zeroToleranceHits = 0;

for (const f of myFiles) {
  const route = fileToRoute(f);
  const pageType = getPageType(route);
  const threshold = THRESHOLDS[pageType] ?? 0.10;
  const html = fs.readFileSync(f, 'utf8');
  const rawTxt = stripToMainText(html);
  const normRaw = normalizeForNgram(rawTxt);
  const normStrict = stripMinimalFacts(normRaw);
  const myRawGrams = ngrams8(normRaw);
  const myStrictGrams = ngrams8(normStrict);

  const proseTxt = stripToProseOnly(html);
  const proseNorm = stripMinimalFacts(normalizeForNgram(proseTxt));
  const myProseGrams = ngrams8(proseNorm);
  let proseHits = 0;
  for (const g of myProseGrams) if (histStrictNgrams.has(g)) proseHits++;
  const proseStrictPct = myProseGrams.size > 0 ? Number(((proseHits / myProseGrams.size) * 100).toFixed(2)) : 0;

  let rawHits = 0;
  for (const g of myRawGrams) if (histRawNgrams.has(g)) rawHits++;
  let strictHits = 0;
  const hitGramSamples = [];
  for (const g of myStrictGrams) {
    if (histStrictNgrams.has(g)) {
      strictHits++;
      if (hitGramSamples.length < 5) hitGramSamples.push(g);
    }
  }

  const rawRatio = myRawGrams.size > 0 ? rawHits / myRawGrams.size : 0;
  const strictRatio = myStrictGrams.size > 0 ? strictHits / myStrictGrams.size : 0;

  // Original Strict before excluding minimal fact tokens (identical denominator to Raw 8-gram against fact-excluded corpus)
  let origStrictHits = 0;
  for (const g of myRawGrams) if (histStrictNgrams.has(g)) origStrictHits++;
  const origStrictPct = myRawGrams.size > 0 ? Number(((origStrictHits / myRawGrams.size) * 100).toFixed(2)) : 0;

  // Find top matching historical site & TRUE per-site contiguous overlap (>=40 chars from ONE site)
  let topSite = null;
  let topCount = 0;
  let topSiteSet = null;
  for (const hs of histSiteGrams) {
    let c = 0;
    for (const g of myStrictGrams) if (hs.set.has(g)) c++;
    if (c > topCount) {
      topCount = c;
      topSite = hs.site;
      topSiteSet = hs.set;
    }
  }

  const perSiteMaxConsecChars = topSiteSet ? maxConsecCharsInSegmented(normStrict, topSiteSet) : 0;

  // Union consecutive overlap reported transparently alongside per-site copy check
  const maxConsecChars = maxConsecCharsInSegmented(normStrict, histStrictNgrams);
  const has40CharCopy = perSiteMaxConsecChars >= 40;

  // Zero tolerance checks
  const tm = html.match(/<title>([\s\S]*?)<\/title>/i);
  const myTitle = tm ? tm[1].replace(/\s*[\|—–-]\s*[^|—–-]+$/, '').trim() : '';
  const dupTitle = myTitle.length >= 8 && histTitles.has(myTitle);
  const dupFaqList = [];
  for (const fm of html.matchAll(/<summary>([\s\S]*?)<\/summary>/gi)) {
    const fq = fm[1].replace(/<[^>]+>/g, '').trim();
    if (fq.length >= 12 && histFaqs.has(fq)) dupFaqList.push(fq);
  }

  if (dupTitle || dupFaqList.length > 0 || has40CharCopy) zeroToleranceHits++;

  const pass = strictRatio <= threshold && !dupTitle && dupFaqList.length === 0 && !has40CharCopy;

  pageResults.push({
    route,
    pageType,
    thresholdPct: Number((threshold * 100).toFixed(0)),
    rawPct: Number((rawRatio * 100).toFixed(2)),
    origStrictPct,
    strictPct: Number((strictRatio * 100).toFixed(2)),
    proseOnlyStrictPct: proseStrictPct,
    rawDenom: myRawGrams.size,
    strictDenom: myStrictGrams.size,
    highestSource: topSite,
    perSiteMaxConsecChars,
    unionMaxConsecChars: maxConsecChars,
    dupTitle,
    dupFaqCount: dupFaqList.length,
    sampleHits: hitGramSamples,
    pass,
  });
}

const byType = {};
for (const type of ['normal', 'ranking_pricing_index', 'brand_archive']) {
  const subset = pageResults.filter((p) => p.pageType === type);
  const failed = subset.filter((p) => !p.pass);
  const maxStrict = subset.reduce((m, x) => Math.max(m, x.strictPct), 0);
  const avgStrict = subset.length ? Number((subset.reduce((s, x) => s + x.strictPct, 0) / subset.length).toFixed(2)) : 0;
  byType[type] = {
    count: subset.length,
    thresholdPct: THRESHOLDS[type] * 100,
    failedCount: failed.length,
    avgStrictPct: avgStrict,
    maxStrictPct: maxStrict,
    status: failed.length === 0 ? 'PASS' : 'FAIL',
  };
}

const overallPass = pageResults.every((p) => p.pass) && zeroToleranceHits === 0;
const report = {
  checkedAt: new Date().toISOString(),
  algorithm: 'normalized 8-gram overlap (Raw & Strict minimal objective-fact replacement with space separator; no cross-boundary stitching)',
  thresholds: { normal: '10%', ranking_pricing_index: '15%', brand_archive: '20%' },
  corpus: {
    totalSiblingDirs: histDirs.length,
    coveredSites,
    totalHistPagesScanned: totalHistPages,
    uniqueRaw8Grams: histRawNgrams.size,
    uniqueStrict8Grams: histStrictNgrams.size,
  },
  siteStats: {
    pagesChecked: pageResults.length,
    avgRawPct: Number((pageResults.reduce((s, x) => s + x.rawPct, 0) / pageResults.length).toFixed(2)),
    avgStrictPct: Number((pageResults.reduce((s, x) => s + x.strictPct, 0) / pageResults.length).toFixed(2)),
    maxStrictPct: pageResults.reduce((m, x) => Math.max(m, x.strictPct), 0),
    zeroToleranceHits,
  },
  byType,
  overallStatus: overallPass ? 'PASS' : 'FAIL',
  pages: pageResults.sort((a, b) => b.strictPct - a.strictPct),
  historicalSites: histSitesSummary,
};

fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa-output/originality-baseline.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const md = `# 跨站原创性分层检测报告 — 2027机场百科

- **算法口径：** 规范化 8-gram 重合度（同时报告 Raw 与 Strict 最小客观事实排除值）
- **历史对照覆盖：** ${coveredSites} / ${histDirs.length} 个兄弟博客（共扫描 ${totalHistPages} 个只读页面/文档）
- **总体判定：** **${report.overallStatus}**
- **零容忍命中（标题重复 / FAQ 重复 / ≥40 连续字复制）：** **${zeroToleranceHits}**
- **全站均值：** Raw \`${report.siteStats.avgRawPct}%\` / Strict \`${report.siteStats.avgStrictPct}%\`（单页最高 Strict \`${report.siteStats.maxStrictPct}%\`）

## 分层类别汇总

| 页面类别 | 数量 | 门槛 | 平均 Strict | 最高 Strict | 超标数 | 结论 |
|:---|---:|---:|---:|---:|---:|:---:|
${Object.entries(byType).map(([k, v]) => `| \`${k}\` | ${v.count} | ≤${v.thresholdPct}% | ${v.avgStrictPct}% | ${v.maxStrictPct}% | ${v.failedCount} | ${v.status} |`).join('\n')}

## 逐页检测明细（按 Strict 降序）

| 路由 | 类别 | 门槛 | Raw | 原始 Strict | 事实排除 Strict (验收值) | 仅正文 Strict (参考) | 最高相似来源 | 单站最长连续命中字 (并集) | 状态 |
|:---|:---|---:|---:|---:|---:|---:|:---|---:|:---:|
${report.pages.map((p) => `| \`${p.route}\` | \`${p.pageType}\` | ≤${p.thresholdPct}% | ${p.rawPct}% | ${p.origStrictPct}% | **${p.strictPct}%** | ${p.proseOnlyStrictPct}% | \`${p.highestSource || '—'}\` | ${p.perSiteMaxConsecChars} (${p.unionMaxConsecChars}) | ${p.pass ? 'PASS' : 'FAIL'} |`).join('\n')}
`;
fs.writeFileSync(path.join(root, 'qa-output/originality-baseline.md'), md, 'utf8');

console.log(`ORIGINALITY ${report.overallStatus} | sites=${coveredSites}/${histDirs.length} pages=${totalHistPages} | avgRaw=${report.siteStats.avgRawPct}% avgStrict=${report.siteStats.avgStrictPct}% maxStrict=${report.siteStats.maxStrictPct}% zeroTol=${zeroToleranceHits}`);
for (const [k, v] of Object.entries(byType)) {
  console.log(`  [${k}] n=${v.count} <=${v.thresholdPct}% avg=${v.avgStrictPct}% max=${v.maxStrictPct}% fail=${v.failedCount}`);
}
if (!overallPass) {
  console.log('Failed pages:', pageResults.filter((p) => !p.pass).map((p) => `${p.route} (full=${p.strictPct}% > ${p.thresholdPct}%, proseOnly=${p.proseOnlyStrictPct}%, perSiteConsec=${p.perSiteMaxConsecChars}, dupT=${p.dupTitle}, dupF=${p.dupFaqCount})`).join('\n  '));
  process.exit(1);
}
