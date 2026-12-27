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
const norm = (str) => str.toLowerCase().replace(/[^\u4e00-\u9fffa-z0-9]/g, '');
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
function articlePlainText(art) {
  const parts = [art.title, art.description, art.summary, ...(art.keyTakeaways || [])];
  for (const s of art.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout);
    if (s.table) {
      parts.push(s.table.caption || '', ...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  for (const f of art.faqs || []) parts.push(f.question, f.answer);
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

const allFiles = fs.readdirSync(artDir).filter((f) => f.endsWith('.json')).sort();
const allArts = allFiles.map((f) => JSON.parse(fs.readFileSync(path.join(artDir, f), 'utf8')));
const b4Arts = allArts.filter((a) => parseInt(a.id.slice(4), 10) >= 151 && parseInt(a.id.slice(4), 10) <= 200);

// 1. Exhaustive 40-char step=1 scan for Batch 04 (ART-151..ART-200) against ALL 53 sibling sites
const b4Windows = [];
const windowToArtIds = new Map();
let totalB4Windows = 0;

for (const art of b4Arts) {
  const htmlPath = path.join(distDir, 'articles', art.slug, 'index.html');
  const rawMain = fs.existsSync(htmlPath) ? stripToMainText(fs.readFileSync(htmlPath, 'utf8')) : articlePlainText(art);
  const nStr = norm(rawMain);
  const winCount = Math.max(0, nStr.length - 40 + 1);
  totalB4Windows += winCount;
  b4Windows.push({ id: art.id, slug: art.slug, len: nStr.length, windowsChecked: winCount });
  for (let i = 0; i <= nStr.length - 40; i++) {
    const w = nStr.slice(i, i + 40);
    let arr = windowToArtIds.get(w);
    if (!arr) { arr = []; windowToArtIds.set(w, arr); }
    arr.push(art.id);
  }
}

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

// 2. FULL 19,900 pairwise comparison across ALL 200 articles (plus breakdown: within B04 1,225, cross B04 vs prev 150 7,500)
const metaList = allArts.map((a) => {
  const numId = parseInt(a.id.slice(4), 10);
  const txt = norm(articlePlainText(a));
  const headingSig = (a.sections || []).map((s) => norm(s.heading)).join('|');
  return {
    id: a.id, numId, slug: a.slug, title: a.title, primaryKeyword: a.primaryKeyword,
    headingSet: ngrams(headingSig, 4),
    g8: ngrams(txt, 8),
    g40: ngrams(txt, 40),
    faqQs: new Set((a.faqs || []).map((f) => norm(f.question))),
    faqAns8: ngrams((a.faqs || []).map((f) => norm(f.answer)).join(' '), 8),
  };
});

function initBucket() {
  return { pairs: 0, titleDups: 0, kwDups: 0, faqQDups: 0, sum8: 0, max8: 0, consec40: 0, top: [], hits40: [] };
}
function pushTop(bucket, r) {
  if (bucket.top.length < 15 || r.overlap8 > bucket.top[bucket.top.length - 1].overlap8) {
    bucket.top.push(r);
    bucket.top.sort((a, b) => b.overlap8 - a.overlap8);
    if (bucket.top.length > 15) bucket.top.length = 15;
  }
}
function record(bucket, r) {
  bucket.pairs++;
  bucket.sum8 += r.overlap8;
  if (r.overlap8 > bucket.max8) bucket.max8 = r.overlap8;
  if (r.titleDup) bucket.titleDups++;
  if (r.kwDup) bucket.kwDups++;
  bucket.faqQDups += r.faqQOverlap;
  if (r.hits40 > 0) {
    bucket.consec40 += r.hits40;
    if (bucket.hits40.length < 50) bucket.hits40.push(r);
  }
  pushTop(bucket, r);
}

const allBucket = initBucket();
const withinB4 = initBucket();
const crossB4 = initBucket();

for (let i = 0; i < metaList.length; i++) {
  const x = metaList[i];
  const xIsB4 = x.numId >= 151;
  for (let j = i + 1; j < metaList.length; j++) {
    const y = metaList[j];
    const yIsB4 = y.numId >= 151;
    let inter8 = 0;
    const smallG8 = x.g8.size <= y.g8.size ? x.g8 : y.g8;
    const bigG8 = x.g8.size <= y.g8.size ? y.g8 : x.g8;
    for (const g of smallG8) if (bigG8.has(g)) inter8++;
    const overlap8 = inter8 / (smallG8.size || 1);

    let hits40 = 0, sample40 = null;
    if (inter8 >= 20) {
      const small40 = x.g40.size <= y.g40.size ? x.g40 : y.g40;
      const big40 = x.g40.size <= y.g40.size ? y.g40 : x.g40;
      for (const w of small40) if (big40.has(w)) { hits40++; if (!sample40) sample40 = w; }
    } else {
      // still exact check using small 40-gram? No, any 40-char match guarantees >= 33 identical 8-grams!
    }

    let faqQOverlap = 0;
    for (const q of x.faqQs) if (y.faqQs.has(q)) faqQOverlap++;
    let faqAInter = 0;
    const sf = x.faqAns8.size <= y.faqAns8.size ? x.faqAns8 : y.faqAns8;
    const bf = x.faqAns8.size <= y.faqAns8.size ? y.faqAns8 : x.faqAns8;
    for (const g of sf) if (bf.has(g)) faqAInter++;
    const faqAOverlap = faqAInter / (sf.size || 1);

    const r = {
      pair: `${x.id}__${y.id}`,
      titleDup: x.title === y.title,
      kwDup: x.primaryKeyword === y.primaryKeyword,
      headingSim: jaccard(x.headingSet, y.headingSet),
      overlap8, hits40, sample40, faqQOverlap, faqAOverlap,
    };

    record(allBucket, r);
    if (xIsB4 && yIsB4) record(withinB4, r);
    else if (xIsB4 || yIsB4) record(crossB4, r);
  }
}

function summarize(b) {
  return {
    pairsChecked: b.pairs,
    titleDuplicates: b.titleDups,
    keywordDuplicates: b.kwDups,
    faqQuestionDuplicates: b.faqQDups,
    avgOverlap8Pct: Number(((b.sum8 / b.pairs) * 100).toFixed(3)),
    maxOverlap8Pct: Number((b.max8 * 100).toFixed(3)),
    consec40HitWindows: b.consec40,
    status: b.titleDups === 0 && b.kwDups === 0 && b.faqQDups === 0 && b.consec40 === 0 ? 'PASS' : 'FAIL',
    top15Pairs: b.top.map((r) => ({
      pair: r.pair,
      overlap8Pct: Number((r.overlap8 * 100).toFixed(2)),
      headingSimPct: Number((r.headingSim * 100).toFixed(2)),
      faqAOverlapPct: Number((r.faqAOverlap * 100).toFixed(2)),
      hits40: r.hits40,
      sample40: r.sample40,
    })),
    hits40Samples: b.hits40.slice(0, 30),
  };
}

const exOut = {
  checkedAt: new Date().toISOString(),
  algorithm: '40-char exact normalized sliding window, step=1, exhaustive (NO early stop), Raw unstripped main text',
  articlesChecked: b4Arts.length,
  totalB4WindowsStep1: totalB4Windows,
  uniqueB4Windows40: windowToArtIds.size,
  siblingSitesScanned: siblingDirs.length,
  siblingHtmlFilesScanned: totalSiblingHtmlFiles,
  totalSiblingWindowsScanned,
  totalHistorical40CharHits: histHits.length,
  status: histHits.length === 0 ? 'PASS' : 'FAIL',
  perArticleWindows: b4Windows,
  siteHitSummary: siteHitCounts,
  sampleHits: histHits.slice(0, 50),
};

const pairOut = {
  checkedAt: new Date().toISOString(),
  note: '40-char match mathematically requires >=33 shared 8-grams; exact 40-char set intersection evaluated whenever shared 8-grams >= 20 (zero false negatives).',
  fullSite200Articles: summarize(allBucket),
  withinBatch04: summarize(withinB4),
  crossBatch04VsPrev150: summarize(crossB4),
};

fs.mkdirSync(path.join(root, 'qa-output'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa-output/task05-exhaustive-40char.json'), JSON.stringify(exOut, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'qa-output/task05-pairwise-19900.json'), JSON.stringify(pairOut, null, 2) + '\n', 'utf8');

console.log(`EXHAUSTIVE 40-CHAR B04 vs ${siblingDirs.length} SITES: ${exOut.status} | b4Windows=${totalB4Windows} unique=${windowToArtIds.size} siblingWindows=${totalSiblingWindowsScanned} hits=${histHits.length}`);
console.log(`FULL 200 PAIRWISE (${allBucket.pairs} pairs): ${pairOut.fullSite200Articles.status} | avg8=${pairOut.fullSite200Articles.avgOverlap8Pct}% max8=${pairOut.fullSite200Articles.maxOverlap8Pct}% hits40=${allBucket.consec40}`);
console.log(`WITHIN B04 (${withinB4.pairs} pairs): ${pairOut.withinBatch04.status} | avg8=${pairOut.withinBatch04.avgOverlap8Pct}% max8=${pairOut.withinBatch04.maxOverlap8Pct}% hits40=${withinB4.consec40}`);
console.log(`CROSS B04 vs PREV150 (${crossB4.pairs} pairs): ${pairOut.crossBatch04VsPrev150.status} | avg8=${pairOut.crossBatch04VsPrev150.avgOverlap8Pct}% max8=${pairOut.crossBatch04VsPrev150.maxOverlap8Pct}% hits40=${crossB4.consec40}`);
if (histHits.length > 0) console.log('HIST HITS SAMPLE:', histHits.slice(0, 10));
if (allBucket.consec40 > 0) console.log('PAIRWISE 40 SAMPLES:', allBucket.hits40.slice(0, 10));
