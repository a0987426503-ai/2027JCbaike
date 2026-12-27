import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const parentDir = path.dirname(root);
const distDir = path.join(root, 'dist');

function extractFingerprint(dir, isSelf = false) {
  const indexHtml = path.join(dir, 'dist', 'index.html');
  const lpHtml = path.join(dir, 'local-preview', 'index.html');
  const lpRoot = path.join(dir, 'local-preview.html');
  const target = isSelf
    ? path.join(distDir, 'index.html')
    : fs.existsSync(indexHtml)
      ? indexHtml
      : fs.existsSync(lpHtml)
        ? lpHtml
        : fs.existsSync(lpRoot)
          ? lpRoot
          : null;

  if (!target || !fs.existsSync(target)) return null;
  const html = fs.readFileSync(target, 'utf8');

  // CSS tokens & colors from src/styles or inline <style>
  let cssText = '';
  const styleDir = isSelf ? path.join(root, 'src/styles') : path.join(dir, 'src/styles');
  if (fs.existsSync(styleDir)) {
    for (const f of fs.readdirSync(styleDir).filter((x) => x.endsWith('.css'))) {
      try { cssText += fs.readFileSync(path.join(styleDir, f), 'utf8') + '\n'; } catch {}
    }
  }
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    cssText += m[1] + '\n';
  }

  const varNames = new Set([...cssText.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1].toLowerCase()));
  const hexColors = new Set([...cssText.matchAll(/#([0-9a-f]{6})\b/gi)].map((m) => m[1].toLowerCase()));
  const classNames = new Set();
  for (const m of html.matchAll(/class=["']([^"']+)["']/gi)) {
    for (const cls of m[1].split(/\s+/)) {
      if (cls.trim().length >= 3) classNames.add(cls.trim().toLowerCase());
    }
  }
  const tagSeq = [...html.matchAll(/<\/?([a-z][a-z0-9]*)\b/gi)]
    .map((m) => m[1].toLowerCase())
    .filter((t) => !['meta', 'link', 'script', 'style', 'path', 'line', 'circle', 'rect', 'g', 'defs'].includes(t))
    .slice(0, 120);
  const tagBigrams = new Set();
  for (let i = 0; i < tagSeq.length - 2; i++) {
    tagBigrams.add(`${tagSeq[i]}>${tagSeq[i + 1]}>${tagSeq[i + 2]}`);
  }

  const fonts = new Set();
  for (const m of cssText.matchAll(/font-family:\s*([^;}{]+)/gi)) {
    for (const f of m[1].split(',')) {
      const clean = f.replace(/["']/g, '').trim().toLowerCase();
      if (clean && !['sans-serif', 'serif', 'monospace', 'system-ui', 'ui-monospace', '-apple-system'].includes(clean)) {
        fonts.add(clean);
      }
    }
  }

  return {
    source: target,
    varNames,
    hexColors,
    classNames,
    tagBigrams,
    fonts,
    hasGridSections: (html.match(/<section\b/gi) || []).length,
  };
}

function jaccard(a, b) {
  if (!a.size && !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

const mine = extractFingerprint(root, true);
if (!mine) throw new Error('Missing self dist/index.html');

const histDirs = fs
  .readdirSync(parentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== '2027jichangbaike.ink')
  .map((d) => d.name)
  .sort();

const results = [];
for (const name of histDirs) {
  const fp = extractFingerprint(path.join(parentDir, name), false);
  if (!fp) {
    results.push({ site: name, status: 'unreadable', scorePct: 0 });
    continue;
  }
  const classSim = jaccard(mine.classNames, fp.classNames);
  const varSim = jaccard(mine.varNames, fp.varNames);
  const colorSim = jaccard(mine.hexColors, fp.hexColors);
  const domSim = jaccard(mine.tagBigrams, fp.tagBigrams);
  const fontSim = jaccard(mine.fonts, fp.fonts);

  // Weighted composite structural/visual fingerprint similarity
  const score = classSim * 0.30 + varSim * 0.25 + colorSim * 0.20 + domSim * 0.15 + fontSim * 0.10;
  results.push({
    site: name,
    status: 'compared',
    scorePct: Number((score * 100).toFixed(2)),
    dims: {
      classPrefixJaccardPct: Number((classSim * 100).toFixed(2)),
      cssVarJaccardPct: Number((varSim * 100).toFixed(2)),
      paletteHexJaccardPct: Number((colorSim * 100).toFixed(2)),
      domTrigramJaccardPct: Number((domSim * 100).toFixed(2)),
      fontJaccardPct: Number((fontSim * 100).toFixed(2)),
    },
  });
}

const compared = results.filter((r) => r.status === 'compared').sort((a, b) => b.scorePct - a.scorePct);
const maxPct = compared[0]?.scorePct || 0;
const avgPct = compared.length ? Number((compared.reduce((s, r) => s + r.scorePct, 0) / compared.length).toFixed(2)) : 0;
const pass = maxPct <= 10.0;

const report = {
  checkedAt: new Date().toISOString(),
  algorithm: 'Weighted Jaccard fingerprint: class(0.30) + cssVars(0.25) + hexPalette(0.20) + domTrigram(0.15) + font(0.10)',
  thresholdPct: 10,
  totalSiblingDirs: histDirs.length,
  comparedSites: compared.length,
  avgSimilarityPct: avgPct,
  maxSimilarityPct: maxPct,
  top10: compared.slice(0, 10),
  overallStatus: pass ? 'PASS' : 'FAIL',
  allSites: compared,
  note: '自动化 DOM/CSS/令牌指纹检测不替代人工截图并排审查；最终结论须结合 Top 10 并排对比截图复核。',
};

fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa-output/visual-diff.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const md = `# 跨站模板与视觉指纹检测报告 — 2027机场百科

- **算法与权重：** Class Jaccard (30%) + CSS 变量 (25%) + 色板 Hex (20%) + DOM 三元组 (15%) + 字体栈 (10%)
- **对照覆盖：** ${compared.length} / ${histDirs.length} 个历史博客
- **门槛：** ≤ **10.00%**
- **平均值：** \`${avgPct}%\`
- **最高值：** \`${maxPct}%\`（对比站点：\`${compared[0]?.site || '—'}\`）
- **算法门禁判定：** **${report.overallStatus}**

## 最相似 Top 10 历史站点

| 排名 | 历史站点 | 综合相似度 | Class | CSS 变量 | 色板 Hex | DOM 结构 | 字体 |
|---:|:---|---:|---:|---:|---:|---:|---:|
${report.top10.map((r, i) => `| ${i + 1} | \`${r.site}\` | **${r.scorePct}%** | ${r.dims.classPrefixJaccardPct}% | ${r.dims.cssVarJaccardPct}% | ${r.dims.paletteHexJaccardPct}% | ${r.dims.domTrigramJaccardPct}% | ${r.dims.fontJaccardPct}% |`).join('\n')}
`;
fs.writeFileSync(path.join(root, 'qa-output/visual-diff.md'), md, 'utf8');
console.log(`VISUAL DIFF ${report.overallStatus} | compared=${compared.length}/${histDirs.length} avg=${avgPct}% max=${maxPct}% top=${compared[0]?.site}`);
if (!pass) process.exit(1);
