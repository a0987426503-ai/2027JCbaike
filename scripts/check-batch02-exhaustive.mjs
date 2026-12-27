import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const parentDir = path.dirname(root);
const distDir = path.join(root, 'dist');
const artDir = path.join(root, 'src/data/articles');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'project-manifest.json'), 'utf8'));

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

function norm(str) {
  return str.toLowerCase().replace(/[^\u4e00-\u9fffa-z0-9]/g, '');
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

function articlePlainText(art) {
  const parts = [
    art.title,
    art.description,
    art.summary,
    ...(art.keyTakeaways || []),
  ];
  for (const s of art.sections || []) {
    parts.push(s.heading);
    parts.push(...(s.paragraphs || []));
    parts.push(...(s.bullets || []));
    if (s.callout) parts.push(s.callout);
    if (s.table) {
      parts.push(s.table.caption || '');
      parts.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  for (const f of art.faqs || []) {
    parts.push(f.question, f.answer);
  }
  return parts.join(' ');
}

function ngrams(s, n) {
  const set = new Set();
  for (let i = 0; i <= s.length - n; i++) set.add(s.slice(i, i + n));
  return set;
}

function jaccard(a, b) {
  if (!a.size && !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

// 1. Load all 100 articles
const allFiles = fs.readdirSync(artDir).filter((f) => f.endsWith('.json')).sort();
const allArts = allFiles.map((f) => JSON.parse(fs.readFileSync(path.join(artDir, f), 'utf8')));
const b1Arts = allArts.filter((a) => parseInt(a.id.slice(4), 10) <= 50);
const b2Arts = allArts.filter((a) => parseInt(a.id.slice(4), 10) >= 51 && parseInt(a.id.slice(4), 10) <= 100);

console.log(`Loaded B1=${b1Arts.length}, B2=${b2Arts.length} articles.`);

// 2. Build 40-char exact map (step=1, NO early stop!) from ALL 50 B2 built HTML pages (Raw unstripped main text)
const b2Windows = [];
const windowToArtIds = new Map();
let totalB2Windows = 0;

for (const art of b2Arts) {
  const htmlPath = path.join(distDir, 'articles', art.slug, 'index.html');
  const rawMain = fs.existsSync(htmlPath) ? stripToMainText(fs.readFileSync(htmlPath, 'utf8')) : articlePlainText(art);
  const nStr = norm(rawMain);
  const winCount = Math.max(0, nStr.length - 40 + 1);
  totalB2Windows += winCount;
  b2Windows.push({ id: art.id, slug: art.slug, len: nStr.length, windowsChecked: winCount });
  for (let i = 0; i <= nStr.length - 40; i++) {
    const w = nStr.slice(i, i + 40);
    let arr = windowToArtIds.get(w);
    if (!arr) { arr = []; windowToArtIds.set(w, arr); }
    arr.push(art.id);
  }
}

console.log(`Built 40-char index: totalWindows(step=1)=${totalB2Windows}, uniqueWindows=${windowToArtIds.size}`);

// 3. Scan ALL 53 historical sibling sites exhaustively (no early stop!)
const excl = new Set(manifest.historicalCorpus.excludedNonBlog || []);
const siblingDirs = fs.readdirSync(parentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !excl.has(d.name))
  .map((d) => d.name)
  .sort();

const histHits = [];
const siteHitCounts = {};
let totalSiblingHtmlFiles = 0;
let totalSiblingWindowsScanned = 0;

for (const sName of siblingDirs) {
  const sPath = path.join(parentDir, sName);
  const distCandidate = path.join(sPath, 'dist');
  const publicCandidate = path.join(sPath, 'public');
  const htmlFiles = fs.existsSync(distCandidate)
    ? walkHtml(distCandidate)
    : walkHtml(sPath).filter((p) => !p.includes(`${path.sep}src${path.sep}`));
  // Also fallback to public if dist missing
  if (!htmlFiles.length && fs.existsSync(publicCandidate)) htmlFiles.push(...walkHtml(publicCandidate));

  let sHits = 0;
  for (const hf of htmlFiles) {
    totalSiblingHtmlFiles++;
    const txt = norm(stripToMainText(fs.readFileSync(hf, 'utf8')));
    if (txt.length < 40) continue;
    totalSiblingWindowsScanned += txt.length - 40 + 1;
    for (let i = 0; i <= txt.length - 40; i++) {
      const w = txt.slice(i, i + 40);
      const matched = windowToArtIds.get(w);
      if (matched) {
        for (const artId of matched) {
          sHits++;
          if (histHits.length < 500) {
            histHits.push({ artId, sibling: sName, file: path.relative(sPath, hf).replace(/\\/g, '/'), offset: i, text: w });
          }
        }
      }
    }
  }
  siteHitCounts[sName] = { htmlFiles: htmlFiles.length, hits40: sHits };
}

console.log(`Scanned ${siblingDirs.length} sibling dirs, ${totalSiblingHtmlFiles} HTML files, ${totalSiblingWindowsScanned} sibling windows. Total 40-char hits: ${histHits.length}`);

// 4. Exhaustive pairwise originality inside Batch 02 (1,225 pairs) + cross-batch vs Batch 01 (2,500 pairs)
const metaMap = new Map();
for (const a of allArts) {
  const txt = norm(articlePlainText(a));
  const headingSig = (a.sections || []).map((s) => norm(s.heading)).join('|');
  const headingSet = ngrams(headingSig, 4);
  const g8 = ngrams(txt, 8);
  const g40 = ngrams(txt, 40);
  const faqQs = new Set((a.faqs || []).map((f) => norm(f.question)));
  const faqAns8 = ngrams((a.faqs || []).map((f) => norm(f.answer)).join(' '), 8);
  metaMap.set(a.id, { id: a.id, slug: a.slug, title: a.title, primaryKeyword: a.primaryKeyword, headingSet, g8, g40, faqQs, faqAns8, len: txt.length });
}

function comparePair(x, y) {
  const titleDup = x.title === y.title;
  const kwDup = x.primaryKeyword === y.primaryKeyword;
  const hSim = jaccard(x.headingSet, y.headingSet);
  let inter8 = 0;
  for (const g of x.g8) if (y.g8.has(g)) inter8++;
  const denom8 = Math.min(x.g8.size, y.g8.size) || 1;
  const overlap8 = inter8 / denom8;
  let hits40 = 0;
  let sample40 = null;
  for (const w of x.g40) {
    if (y.g40.has(w)) {
      hits40++;
      if (!sample40) sample40 = w;
    }
  }
  let faqQOverlap = 0;
  for (const q of x.faqQs) if (y.faqQs.has(q)) faqQOverlap++;
  let faqAInter = 0;
  for (const g of x.faqAns8) if (y.faqAns8.has(g)) faqAInter++;
  const faqAOverlap = faqAInter / (Math.min(x.faqAns8.size, y.faqAns8.size) || 1);
  return { pair: `${x.id}__${y.id}`, titleDup, kwDup, headingSim: hSim, overlap8, hits40, sample40, faqQOverlap, faqAOverlap };
}

let withinPairs = 0, withinMax8 = 0, withinSum8 = 0, withinConsec40 = 0, withinTitleDups = 0, withinKwDups = 0, withinFaqQDups = 0;
const withinTop = [];
const withinHits40 = [];

for (let i = 0; i < b2Arts.length; i++) {
  for (let j = i + 1; j < b2Arts.length; j++) {
    withinPairs++;
    const r = comparePair(metaMap.get(b2Arts[i].id), metaMap.get(b2Arts[j].id));
    withinSum8 += r.overlap8;
    if (r.overlap8 > withinMax8) withinMax8 = r.overlap8;
    if (r.titleDup) withinTitleDups++;
    if (r.kwDup) withinKwDups++;
    if (r.faqQOverlap > 0) withinFaqQDups += r.faqQOverlap;
    if (r.hits40 > 0) {
      withinConsec40 += r.hits40;
      if (withinHits40.length < 100) withinHits40.push(r);
    }
    withinTop.push(r);
  }
}
withinTop.sort((a, b) => b.overlap8 - a.overlap8);

let crossPairs = 0, crossMax8 = 0, crossSum8 = 0, crossConsec40 = 0, crossTitleDups = 0, crossKwDups = 0, crossFaqQDups = 0;
const crossTop = [];
const crossHits40 = [];

for (const a of b2Arts) {
  for (const b of b1Arts) {
    crossPairs++;
    const r = comparePair(metaMap.get(a.id), metaMap.get(b.id));
    crossSum8 += r.overlap8;
    if (r.overlap8 > crossMax8) crossMax8 = r.overlap8;
    if (r.titleDup) crossTitleDups++;
    if (r.kwDup) crossKwDups++;
    if (r.faqQOverlap > 0) crossFaqQDups += r.faqQOverlap;
    if (r.hits40 > 0) {
      crossConsec40 += r.hits40;
      if (crossHits40.length < 100) crossHits40.push(r);
    }
    crossTop.push(r);
  }
}
crossTop.sort((a, b) => b.overlap8 - a.overlap8);

const exOut = {
  checkedAt: new Date().toISOString(),
  algorithm: '40-char exact normalized sliding window, step=1, exhaustive (NO early stop), Raw unstripped main text',
  articlesChecked: b2Arts.length,
  totalB2WindowsStep1: totalB2Windows,
  uniqueB2Windows40: windowToArtIds.size,
  siblingSitesScanned: siblingDirs.length,
  siblingHtmlFilesScanned: totalSiblingHtmlFiles,
  totalSiblingWindowsScanned,
  totalHistorical40CharHits: histHits.length,
  status: histHits.length === 0 ? 'PASS' : 'FAIL',
  perArticleWindows: b2Windows,
  siteHitSummary: siteHitCounts,
  sampleHits: histHits.slice(0, 50),
};

const pairOut = {
  checkedAt: new Date().toISOString(),
  withinBatch02: {
    pairsChecked: withinPairs,
    titleDuplicates: withinTitleDups,
    keywordDuplicates: withinKwDups,
    faqQuestionDuplicates: withinFaqQDups,
    avgOverlap8Pct: Number(((withinSum8 / withinPairs) * 100).toFixed(3)),
    maxOverlap8Pct: Number((withinMax8 * 100).toFixed(3)),
    consec40HitWindows: withinConsec40,
    status: withinTitleDups === 0 && withinKwDups === 0 && withinFaqQDups === 0 && withinConsec40 === 0 ? 'PASS' : 'FAIL',
    top15Pairs: withinTop.slice(0, 15).map((r) => ({
      pair: r.pair,
      overlap8Pct: Number((r.overlap8 * 100).toFixed(2)),
      headingSimPct: Number((r.headingSim * 100).toFixed(2)),
      faqAOverlapPct: Number((r.faqAOverlap * 100).toFixed(2)),
      hits40: r.hits40,
      sample40: r.sample40,
    })),
    hits40Samples: withinHits40.slice(0, 30),
  },
  crossBatch02VsBatch01: {
    pairsChecked: crossPairs,
    titleDuplicates: crossTitleDups,
    keywordDuplicates: crossKwDups,
    faqQuestionDuplicates: crossFaqQDups,
    avgOverlap8Pct: Number(((crossSum8 / crossPairs) * 100).toFixed(3)),
    maxOverlap8Pct: Number((crossMax8 * 100).toFixed(3)),
    consec40HitWindows: crossConsec40,
    status: crossTitleDups === 0 && crossKwDups === 0 && crossFaqQDups === 0 && crossConsec40 === 0 ? 'PASS' : 'FAIL',
    top15Pairs: crossTop.slice(0, 15).map((r) => ({
      pair: r.pair,
      overlap8Pct: Number((r.overlap8 * 100).toFixed(2)),
      headingSimPct: Number((r.headingSim * 100).toFixed(2)),
      faqAOverlapPct: Number((r.faqAOverlap * 100).toFixed(2)),
      hits40: r.hits40,
      sample40: r.sample40,
    })),
    hits40Samples: crossHits40.slice(0, 30),
  },
};

fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa-output/batch02-exhaustive-40char.json'), JSON.stringify(exOut, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'qa-output/batch02-pairwise-originality.json'), JSON.stringify(pairOut, null, 2) + '\n', 'utf8');

console.log(`EXHAUSTIVE 40-CHAR vs ${siblingDirs.length} SITES: ${exOut.status} | hits=${histHits.length}`);
console.log(`WITHIN B02 (${withinPairs} pairs): ${pairOut.withinBatch02.status} | avg8=${pairOut.withinBatch02.avgOverlap8Pct}% max8=${pairOut.withinBatch02.maxOverlap8Pct}% hits40=${withinConsec40}`);
console.log(`CROSS B02 vs B01 (${crossPairs} pairs): ${pairOut.crossBatch02VsBatch01.status} | avg8=${pairOut.crossBatch02VsBatch01.avgOverlap8Pct}% max8=${pairOut.crossBatch02VsBatch01.maxOverlap8Pct}% hits40=${crossConsec40}`);
if (histHits.length > 0) console.log('HIST HITS SAMPLE:', histHits.slice(0, 10));
if (withinConsec40 > 0) console.log('WITHIN 40 SAMPLES:', withinHits40.slice(0, 10));
if (crossConsec40 > 0) console.log('CROSS 40 SAMPLES:', crossHits40.slice(0, 10));
