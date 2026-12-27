import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const parentDir = path.dirname(root);
const distDir = path.join(root, 'dist');
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));

const TARGETS = [
  { route: '/providers/huanqiuti/', file: path.join(distDir, 'providers/huanqiuti/index.html'), threshold: 20 },
  { route: '/rankings/', file: path.join(distDir, 'rankings/index.html'), threshold: 15 },
  { route: '/pricing/', file: path.join(distDir, 'pricing/index.html'), threshold: 15 },
];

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

function stripTagsKeepBlocks(html) {
  let body = html;
  const mm = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mm) body = mm[1];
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

const norm = (s) => s.toLowerCase().replace(/[^\u4e00-\u9fffa-z0-9]/g, '');
const stripFacts = (s) => {
  let out = s;
  for (const t of FACT_TOKENS) {
    const nt = norm(t);
    if (nt.length >= 2) out = out.split(nt).join('');
  }
  return out;
};

// Build sample map gram -> { site, relPath } across all 53 historical blogs
const histDirs = fs.readdirSync(parentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== '2027jichangbaike.ink')
  .map((d) => d.name)
  .sort();

const gramSource = new Map();
function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'pagefind' || e.name === '_astro' || e.name === 'node_modules') continue;
      walkHtml(fp, out);
    } else if (e.name.endsWith('.html')) out.push(fp);
  }
  return out;
}

for (const name of histDirs) {
  const sp = path.join(parentDir, name);
  const dp = path.join(sp, 'dist');
  if (!fs.existsSync(dp)) continue;
  const files = walkHtml(dp).slice(0, 80);
  for (const f of files) {
    const rel = path.relative(dp, f).replace(/\\/g, '/');
    const txt = stripFacts(norm(stripTagsKeepBlocks(fs.readFileSync(f, 'utf8'))));
    for (let i = 0; i <= txt.length - 8; i++) {
      const g = txt.slice(i, i + 8);
      if (!gramSource.has(g)) gramSource.set(g, { site: name, page: '/' + rel.replace(/index\.html$/, '') });
    }
  }
}

function classifyGram(g) {
  if (/8折|参考价|参考年付|原价|一次支付|按月|重计|不限时|买断|全年|共用|合计|折合|gb/.test(g)) return 'field_or_price_unit';
  if (/套餐名称|流量配额|折算单价|计费周期|起始参考|线路标签|协议支持|公开优惠/.test(g)) return 'column_header_field';
  if (/持久化|排序|随机|结算页|实际成交|归档快照|方法论|编辑/.test(g)) return 'repeated_explanation';
  return 'redesignable_phrase';
}

const out = {};
let md = `# TASK 01-R1 原创性命中逐项归因报告\n\n`;

for (const t of TARGETS) {
  const html = fs.readFileSync(t.file, 'utf8');
  const mainTxt = stripTagsKeepBlocks(html);
  const strictTxt = stripFacts(norm(mainTxt));
  const seen = new Set();
  const hits = [];
  const buckets = { field_or_price_unit: 0, column_header_field: 0, repeated_explanation: 0, redesignable_phrase: 0 };
  const bySite = new Map();

  // Extract where hits appear (table vs prose)
  const tableHtml = [...html.matchAll(/<table[\s\S]*?<\/table>/gi)].map((m) => m[0]).join(' ');
  const tableStrict = stripFacts(norm(tableHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, '')));

  for (let i = 0; i <= strictTxt.length - 8; i++) {
    const g = strictTxt.slice(i, i + 8);
    if (seen.has(g)) continue;
    seen.add(g);
    const src = gramSource.get(g);
    if (src) {
      const cat = classifyGram(g);
      buckets[cat]++;
      bySite.set(src.site, (bySite.get(src.site) || 0) + 1);
      const inTable = tableStrict.includes(g);
      hits.push({ gram: g, category: cat, domLocation: inTable ? '<table>' : 'prose/card/infobox', histSite: src.site, histPage: src.page });
    }
  }
  const topSites = [...bySite.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const totalGrams = seen.size;
  const inTableHits = hits.filter((h) => h.domLocation === '<table>').length;
  out[t.route] = {
    thresholdPct: t.threshold,
    totalUniqueStrict8Grams: totalGrams,
    hitCount: hits.length,
    hitPctApprox: Number(((hits.length / totalGrams) * 100).toFixed(2)),
    inTableHits,
    inProseHits: hits.length - inTableHits,
    buckets,
    topHistoricalSites: topSites.map(([site, count]) => ({ site, count })),
    sampleHits: hits.slice(0, 60),
  };

  md += `## \`${t.route}\`（门槛 ≤${t.threshold}%）\n\n`;
  md += `- 唯一 Strict 8-gram 总数：**${totalGrams}**\n`;
  md += `- 命中数：**${hits.length}**（\`<table>\` 内 **${inTableHits}**，正文/卡片/信息盒 **${hits.length - inTableHits}**）\n`;
  md += `- 分类统计：价格/周期/单位字段 \`${buckets.field_or_price_unit}\`、表头/字段名 \`${buckets.column_header_field}\`、重复解释文案 \`${buckets.repeated_explanation}\`、可重设计表达 \`${buckets.redesignable_phrase}\`\n`;
  md += `- 高频历史站：${topSites.map(([s, c]) => `\`${s}\` (${c})`).join('、')}\n\n`;
  md += `| 8-gram | 分类 | 新站 DOM 位置 | 命中历史站 | 历史页面 |\n|:---|:---|:---|:---|:---|\n`;
  md += hits.slice(0, 25).map((h) => `| \`${h.gram}\` | \`${h.category}\` | \`${h.domLocation}\` | \`${h.histSite}\` | \`${h.histPage}\` |`).join('\n') + '\n\n';
}

fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa-output/r1-hit-attribution.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'qa-output/r1-hit-attribution.md'), md, 'utf8');
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { total: v.totalUniqueStrict8Grams, hits: v.hitCount, inTable: v.inTableHits, inProse: v.inProseHits, buckets: v.buckets, top3: v.topHistoricalSites.slice(0, 3) }])), null, 2));
