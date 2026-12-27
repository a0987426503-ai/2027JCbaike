import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const outDir = path.join(root, 'qa-output');
fs.mkdirSync(outDir, { recursive: true });

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (!fs.existsSync(CHROME)) {
  console.error('Chrome not found:', CHROME);
  process.exit(1);
}

function loadSecurityHeaders() {
  const txt = fs.readFileSync(path.join(root, 'public/_headers'), 'utf8');
  const headers = {};
  let inGlobal = false;
  for (const line of txt.split(/\r?\n/)) {
    if (line.trim() === '/*') { inGlobal = true; continue; }
    if (line.startsWith('/')) { inGlobal = false; continue; }
    if (inGlobal && line.includes(':')) {
      const idx = line.indexOf(':');
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      if (k && v) headers[k] = v;
    }
  }
  return headers;
}

const secHeaders = loadSecurityHeaders();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath = filePath + '.html';
      } else if (!fs.existsSync(filePath)) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      for (const [k, v] of Object.entries(secHeaders)) {
        if (k.toLowerCase() !== 'upgrade-insecure-requests') {
          res.setHeader(k, v.replace(/;\s*upgrade-insecure-requests/gi, ''));
        }
      }
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function launchChrome() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jcb-b02-'));
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
    '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, 'about:blank',
  ]);
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    let buf = '';
    proc.stderr.on('data', (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Chrome exited early: ${code}`)); });
  });
  return { proc, wsUrl, userDataDir };
}

class CdpClient {
  constructor(wsUrl) { this.id = 0; this.pending = new Map(); this.events = []; this.wsUrl = wsUrl; }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => { this.ws.addEventListener('open', res, { once: true }); this.ws.addEventListener('error', rej, { once: true }); });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) this.events.push(msg);
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  const artDir = path.join(root, 'src/data/articles');
  const b2Arts = fs.readdirSync(artDir)
    .filter((f) => f.endsWith('.json') && parseInt(f.slice(4, 7), 10) >= 51)
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(artDir, f), 'utf8')));

  const viewports = [[320, 640], [390, 844], [1440, 900]];
  const { server, port } = await startServer();
  const origin = `http://127.0.0.1:${port}`;
  const { proc, wsUrl, userDataDir } = await launchChrome();
  const browserPort = new URL(wsUrl).port;
  const targets = await fetch(`http://127.0.0.1:${browserPort}/json/list`).then((r) => r.json());
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');

  let checks = 0;
  const overflowFailures = [];
  const consoleErrors = [];
  const pageErrors = [];
  const cspViolations = [];
  const faqIssues = [];
  const searchResults = {};

  try {
    for (const art of b2Arts) {
      const route = `/articles/${art.slug}/`;
      for (const [w, h] of viewports) {
        checks++;
        cdp.events.length = 0;
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
        await cdp.send('Page.navigate', { url: `${origin}${route}` });
        await sleep(160);

        const res = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
            const h1Count = document.querySelectorAll('h1').length;
            const faqCount = document.querySelectorAll('details').length;
            return { overflow, h1Count, faqCount, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth };
          })()`,
        });
        const v = res.result?.value || {};
        if ((v.overflow || 0) > 1) {
          overflowFailures.push({ id: art.id, route, vp: `${w}x${h}`, overflow: v.overflow, scrollW: v.scrollW, clientW: v.clientW });
        }
        if (v.h1Count !== 1 || v.faqCount < 10) {
          faqIssues.push({ id: art.id, route, vp: `${w}x${h}`, h1Count: v.h1Count, faqCount: v.faqCount });
        }
        for (const ev of cdp.events) {
          if (ev.method === 'Runtime.exceptionThrown') {
            pageErrors.push({ id: art.id, vp: `${w}x${h}`, err: ev.params?.exceptionDetails?.text || 'exception' });
          }
          if (ev.method === 'Log.entryAdded' && ev.params?.entry?.level === 'error') {
            const txt = ev.params.entry.text || '';
            if (/content security policy|refused to/i.test(txt)) cspViolations.push({ id: art.id, vp: `${w}x${h}`, txt });
            else consoleErrors.push({ id: art.id, vp: `${w}x${h}`, txt });
          }
        }
      }
    }

    // Pagefind live search check on /search/ with strict CSP
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${origin}/search/` });
    await sleep(600);
    for (const q of ['Hysteria 2', '流量倍率', 'ChatGPT', '不限时']) {
      const sRes = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          const pf = await import('/pagefind/pagefind.js');
          await pf.init();
          const r = await pf.search(${JSON.stringify(q)});
          return { count: r.results.length };
        })()`,
      });
      searchResults[q] = sRes.result?.value?.count ?? -1;
    }
    for (const ev of cdp.events) {
      if (ev.method === 'Log.entryAdded' && ev.params?.entry?.level === 'error') {
        const txt = ev.params.entry.text || '';
        if (/content security policy|refused to/i.test(txt)) cspViolations.push({ id: 'search', vp: '1440x900', txt });
      }
    }
  } finally {
    cdp.close();
    proc.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }

  const report = {
    checkedAt: new Date().toISOString(),
    articlesChecked: b2Arts.length,
    viewports: viewports.map(([w, h]) => `${w}x${h}`),
    totalChecks: checks,
    strictCspEnabled: true,
    overflowFailures,
    faqOrH1Issues: faqIssues,
    consoleErrors,
    pageErrors,
    cspViolations,
    pagefindKeywordHits: searchResults,
    status: overflowFailures.length === 0 && faqIssues.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0 && cspViolations.length === 0 && Object.values(searchResults).every((n) => n > 0) ? 'PASS' : 'FAIL',
  };
  fs.writeFileSync(path.join(outDir, 'batch02-chrome-3vp.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`CHROME 3VP (${checks}/${checks}) + CSP + PAGEFIND: ${report.status}`);
  console.log('  overflow=', overflowFailures.length, 'faq/h1=', faqIssues.length, 'consoleErr=', consoleErrors.length, 'pageErr=', pageErrors.length, 'cspViolations=', cspViolations.length);
  console.log('  pagefind=', JSON.stringify(searchResults));
  if (report.status !== 'PASS') process.exit(1);
}

run().catch((e) => { console.error(e); process.exit(1); });
