import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const root = process.cwd();
const parentDir = path.dirname(root);
const outDir = path.join(root, 'qa-output');
const histDirOut = path.join(outDir, 'historical-screenshots');
fs.mkdirSync(histDirOut, { recursive: true });

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const visualDiff = JSON.parse(fs.readFileSync(path.join(outDir, 'visual-diff.json'), 'utf8'));
const top10Sites = visualDiff.top10.map((x) => x.site);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
};

function findExistingHomepageShot(siteDir, isMobile) {
  for (const sub of ['qa-output', 'qa', 'reports', 'docs']) {
    const sp = path.join(siteDir, sub);
    if (!fs.existsSync(sp)) continue;
    const found = [];
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const f = path.join(d, e.name);
        if (e.isDirectory() && !e.name.includes('historical')) walk(f);
        else if (e.isFile() && e.name.toLowerCase().endsWith('.png')) found.push(f);
      }
    };
    walk(sp);
    const match = found.find((f) => {
      const b = path.basename(f).toLowerCase();
      const homeHit = b.includes('home') || b.includes('index') || b.startsWith('01-');
      const mobHit = b.includes('390') || b.includes('375') || b.includes('mobile');
      const deskHit = b.includes('1440') || b.includes('desktop');
      return homeHit && (isMobile ? mobHit : deskHit);
    });
    if (match) return match;
  }
  return null;
}

function startStaticServer(dir) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent((req.url || '/').split('?')[0]);
      let fp = path.join(dir, u === '/' ? 'index.html' : u);
      if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
      if (!fs.existsSync(fp)) { res.statusCode = 404; res.end('404'); return; }
      const ext = path.extname(fp).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function launchChrome() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jcb-hist-'));
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    '--disable-dev-shm-usage', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank',
  ]);
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), 15000);
    let buf = '';
    proc.stderr.on('data', (c) => {
      buf += c.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
  });
  return { proc, wsUrl, userDataDir };
}

class CdpClient {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data.toString());
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message)); else res(m.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function renderSheet(cdp, outPath, title, selfDesk, selfMob, rows) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;padding:24px;font-family:"Microsoft YaHei",sans-serif;background:#F0F4F4;color:#12262A;}
    h1{font-size:20px;margin:0 0 16px;}
    .grid{display:grid;gap:18px;}
    .row{background:#fff;border:1px solid #CEDDDD;border-radius:6px;padding:12px;}
    .hdr{display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:8px;}
    .pair{display:grid;grid-template-columns:1fr 1fr 220px 220px;gap:10px;align-items:start;}
    .cell{border:1px solid #DCE5E5;border-radius:4px;overflow:hidden;background:#fafafa;}
    .cap{font-size:11px;padding:4px 6px;background:#EAF1F0;color:#354E52;}
    img{display:block;width:100%;height:auto;max-height:280px;object-fit:cover;object-position:top;}
  </style></head><body>
  <h1>${title}</h1>
  <div class="grid">
    ${rows.map((r) => `
      <div class="row">
        <div class="hdr"><span>${r.label}</span><span>指纹相似度：${r.scorePct}%</span></div>
        <div class="pair">
          <div class="cell"><div class="cap">本站 2027机场百科 (1440×900)</div><img src="file:///${selfDesk.replace(/\\/g, '/')}"></div>
          <div class="cell"><div class="cap">${r.site} (1440×900)</div><img src="file:///${r.desk.replace(/\\/g, '/')}"></div>
          <div class="cell"><div class="cap">本站 (390×844)</div><img src="file:///${selfMob.replace(/\\/g, '/')}"></div>
          <div class="cell"><div class="cap">${r.site} (390×844)</div><img src="file:///${r.mob.replace(/\\/g, '/')}"></div>
        </div>
      </div>`).join('')}
  </div></body></html>`;
  const tmpHtml = path.join(outDir, '_sheet_tmp.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1520, height: 1850, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `file:///${tmpHtml.replace(/\\/g, '/')}` });
  await sleep(600);
  const s = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(outPath, Buffer.from(s.data, 'base64'));
  fs.unlinkSync(tmpHtml);
}

async function main() {
  const { proc, wsUrl, userDataDir } = await launchChrome();
  const browserPort = new URL(wsUrl).port;
  const targets = await fetch(`http://127.0.0.1:${browserPort}/json/list`).then((r) => r.json());
  const cdp = new CdpClient((targets.find((t) => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');

  const allDirs = fs.readdirSync(parentDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== '2027jichangbaike.ink')
    .map((d) => d.name)
    .sort();

  const inventory = [];
  let reused = 0, captured = 0, failed = 0;

  try {
    for (const site of allDirs) {
      const sp = path.join(parentDir, site);
      const distPath = path.join(sp, 'dist');
      const lpPath = path.join(sp, 'local-preview');
      const lpFile = path.join(sp, 'local-preview.html');
      const serveDir = fs.existsSync(path.join(distPath, 'index.html'))
        ? distPath
        : fs.existsSync(path.join(lpPath, 'index.html'))
          ? lpPath
          : null;

      const dOut = path.join(histDirOut, `${site}-1440x900.png`);
      const mOut = path.join(histDirOut, `${site}-390x844.png`);

      // Reuse existing verified PNG if present for both desktop & mobile
      const exDesk = findExistingHomepageShot(sp, false);
      const exMob = findExistingHomepageShot(sp, true);
      if (exDesk && exMob) {
        fs.copyFileSync(exDesk, dOut);
        fs.copyFileSync(exMob, mOut);
        reused++;
        inventory.push({ site, source: 'reused_existing_png', desktop: `historical-screenshots/${site}-1440x900.png`, mobile: `historical-screenshots/${site}-390x844.png` });
        continue;
      }

      if (serveDir) {
        const { srv, port } = await startStaticServer(serveDir);
        try {
          await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
          await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
          await sleep(250);
          const sd = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(dOut, Buffer.from(sd.data, 'base64'));

          await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
          await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
          await sleep(200);
          const sm = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(mOut, Buffer.from(sm.data, 'base64'));
          captured++;
          inventory.push({ site, source: 'captured_readonly_local_server', desktop: `historical-screenshots/${site}-1440x900.png`, mobile: `historical-screenshots/${site}-390x844.png` });
        } catch (e) {
          failed++;
          inventory.push({ site, source: 'failed', reason: e.message });
        } finally {
          srv.close();
        }
      } else if (fs.existsSync(lpFile)) {
        try {
          await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
          await cdp.send('Page.navigate', { url: `file:///${lpFile.replace(/\\/g, '/')}` });
          await sleep(250);
          const sd = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(dOut, Buffer.from(sd.data, 'base64'));

          await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
          await sleep(200);
          const sm = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(mOut, Buffer.from(sm.data, 'base64'));
          captured++;
          inventory.push({ site, source: 'captured_local_preview_html', desktop: `historical-screenshots/${site}-1440x900.png`, mobile: `historical-screenshots/${site}-390x844.png` });
        } catch (e) {
          failed++;
          inventory.push({ site, source: 'failed', reason: e.message });
        }
      } else {
        failed++;
        inventory.push({ site, source: 'no_renderable_index' });
      }
    }

    // Build Top 1-5 and Top 6-10 side-by-side comparison sheets
    const selfDesk = path.join(outDir, 'screenshots', 'home-1440x900.png');
    const selfMob = path.join(outDir, 'screenshots', 'home-390x844.png');
    const topRows = visualDiff.top10.map((entry, idx) => ({
      label: `#${idx + 1} 最相似：${entry.site}`,
      site: entry.site,
      scorePct: entry.scorePct,
      desk: path.join(histDirOut, `${entry.site}-1440x900.png`),
      mob: path.join(histDirOut, `${entry.site}-390x844.png`),
    })).filter((r) => fs.existsSync(r.desk) && fs.existsSync(r.mob));

    await renderSheet(cdp, path.join(outDir, 'top1-5-side-by-side.png'), '2027机场百科 vs 最相似历史站 Top 1–5 并排视觉对照', selfDesk, selfMob, topRows.slice(0, 5));
    await renderSheet(cdp, path.join(outDir, 'top6-10-side-by-side.png'), '2027机场百科 vs 最相似历史站 Top 6–10 并排视觉对照', selfDesk, selfMob, topRows.slice(5, 10));
  } finally {
    cdp.close();
    proc.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }

  fs.writeFileSync(path.join(outDir, 'historical-screenshot-coverage.json'), JSON.stringify({
    generatedAt: new Date().toISOString(),
    totalSiblingDirs: allDirs.length,
    reused,
    captured,
    failed,
    top10Compared: top10Sites,
    inventory,
  }, null, 2) + '\n', 'utf8');
  console.log(`HISTORICAL SHOTS DONE | total=${allDirs.length} reused=${reused} captured=${captured} failed=${failed}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
