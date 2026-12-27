import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const outDir = path.join(root, 'qa-output');
const shotDir = path.join(outDir, 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (!fs.existsSync(CHROME)) {
  console.error('Chrome not found:', CHROME);
  process.exit(1);
}

// Parse CSP & security headers from public/_headers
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

function startServer(baseDir, withSecHeaders = true) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(baseDir, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath = filePath + '.html';
      } else if (!fs.existsSync(filePath)) {
        res.statusCode = 404;
        const nf = path.join(baseDir, '404.html');
        if (fs.existsSync(nf)) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          fs.createReadStream(nf).pipe(res);
          return;
        }
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      if (withSecHeaders) {
        for (const [k, v] of Object.entries(secHeaders)) {
          if (k.toLowerCase() !== 'upgrade-insecure-requests') {
            res.setHeader(k, v.replace(/;\s*upgrade-insecure-requests/gi, ''));
          }
        }
      }
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function launchChrome() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jcb-cdp-'));
  const proc = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ]);
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    let buf = '';
    proc.stderr.on('data', (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early: ${code}`));
    });
  });
  return { proc, wsUrl, userDataDir };
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function run() {
  const { server, port } = await startServer(distDir, true);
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

  const viewports = [
    [320, 640], [375, 812], [390, 844], [430, 932],
    [768, 1024], [1024, 768], [1440, 900], [1920, 1080],
  ];

  const keyRoutes = [
    { slug: 'home', path: '/' },
    { slug: 'rankings', path: '/rankings/' },
    { slug: 'providers', path: '/providers/' },
    { slug: 'provider-huanqiuti', path: '/providers/huanqiuti/' },
    { slug: 'provider-dalaoyun', path: '/providers/dalaoyun/' },
    { slug: 'pricing', path: '/pricing/' },
    { slug: 'articles', path: '/articles/' },
    { slug: 'article-framework', path: '/articles/2027-airport-selection-framework/' },
    { slug: 'article-comparison', path: '/articles/huanqiuti-vs-dalaoyun-plan-comparison/' },
    { slug: 'article-yunjixiexian', path: '/articles/provider-dossier-yunjixiexian-analysis/' },
    { slug: 'article-tun', path: '/articles/system-proxy-vs-tun-mode-deep-dive/' },
    { slug: 'faq', path: '/faq/' },
    { slug: 'search', path: '/search/' },
    { slug: 'tool-calc', path: '/tools/cost-calculator/' },
    { slug: 'tool-compare', path: '/tools/compare/' },
    { slug: 'contact', path: '/contact/' },
  ];

  const overflowFailures = [];
  const h1Failures = [];
  const consoleErrors = [];
  const pageErrors = [];
  const screenshots = [];
  const interactions = {};

  try {
    // 1. Multi-viewport overflow & H1 check
    for (const r of keyRoutes) {
      for (const [w, h] of viewports) {
        cdp.events.length = 0;
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
        await cdp.send('Page.navigate', { url: `${origin}${r.path}` });
        await sleep(350);

        const evalRes = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
            const h1s = Array.from(document.querySelectorAll('h1'));
            const h1 = h1s[0];
            const h1Vis = h1 ? (() => {
              const st = getComputedStyle(h1);
              const rect = h1.getBoundingClientRect();
              return st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0 && rect.width > 0 && rect.height > 0 && h1.innerText.trim().length > 0;
            })() : false;
            return { overflow, h1Count: h1s.length, h1Vis };
          })()`,
        });
        const data = evalRes.result?.value || {};
        if (data.overflow > 0) overflowFailures.push({ route: r.path, viewport: `${w}x${h}`, overflowPx: data.overflow });
        if (data.h1Count !== 1 || !data.h1Vis) h1Failures.push({ route: r.path, viewport: `${w}x${h}`, ...data });

        for (const ev of cdp.events) {
          if (ev.method === 'Runtime.exceptionThrown') pageErrors.push({ route: r.path, w, msg: ev.params?.exceptionDetails?.text });
          if (ev.method === 'Log.entryAdded' && ev.params?.entry?.level === 'error') {
            consoleErrors.push({ route: r.path, w, msg: ev.params.entry.text });
          }
        }

        // Capture desktop 1440x900 & mobile 390x844 screenshots
        if (w === 1440 || w === 390) {
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
          const fname = `${r.slug}-${w}x${h}.png`;
          fs.writeFileSync(path.join(shotDir, fname), Buffer.from(shot.data, 'base64'));
          screenshots.push({ route: r.path, viewport: `${w}x${h}`, file: `screenshots/${fname}` });
        }
      }
    }

    // Also capture actual footer desktop screenshot (instant scroll to bypass smooth-scroll delay)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${origin}/` });
    await sleep(350);
    await cdp.send('Runtime.evaluate', { expression: `document.querySelector('footer').scrollIntoView({ behavior: 'instant', block: 'end' });` });
    await sleep(300);
    const fShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, 'footer-1440x900.png'), Buffer.from(fShot.data, 'base64'));
    screenshots.push({ route: '/#footer', viewport: '1440x900', file: 'screenshots/footer-1440x900.png' });

    // Mobile drawer interaction check
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cdp.send('Page.navigate', { url: `${origin}/` });
    await sleep(300);
    const drawerRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const btn = document.querySelector('[data-jcb-menu-toggle]');
        btn.click();
        const drawer = document.querySelector('[data-jcb-mobile-drawer]');
        const text = drawer.innerText;
        return { open: drawer.classList.contains('is-open'), hasArticles: text.includes('文章目录'), hasFaq: text.includes('问答中心') };
      })()`,
    });
    interactions.mobileDrawer = drawerRes.result?.value;
    const dShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, 'home-nav-open-390x844.png'), Buffer.from(dShot.data, 'base64'));
    screenshots.push({ route: '/#mobile-nav-open', viewport: '390x844', file: 'screenshots/home-nav-open-390x844.png' });

    // Pagefind search check under real CSP headers
    cdp.events.length = 0;
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${origin}/search/?q=环球梯` });
    await sleep(1200);
    const pfRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const txt = document.querySelector('#jcb-pagefind-search')?.innerText || '';
        return { hasResults: txt.includes('环球梯') || txt.includes('找到'), sampleLen: txt.length };
      })()`,
    });
    const cspErrors = cdp.events.filter((e) => e.method === 'Log.entryAdded' && /content security policy|csp|compileerror|wasm/i.test(e.params?.entry?.text || ''));
    interactions.pagefindSearch = { ...pfRes.result?.value, cspViolations: cspErrors.length };

    // Cost calculator interaction check
    await cdp.send('Page.navigate', { url: `${origin}/tools/cost-calculator/` });
    await sleep(300);
    const calcRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const cyc = document.getElementById('cc-cycle');
        cyc.value = 'annual_total';
        cyc.dispatchEvent(new Event('change'));
        document.getElementById('cc-price').value = '109';
        document.getElementById('cc-gb').value = '70';
        document.getElementById('cc-gb').dispatchEvent(new Event('input'));
        return {
          total: document.getElementById('cc-out-total').textContent,
          monthly: document.getElementById('cc-out-monthly').textContent,
          note: document.getElementById('cc-out-note').textContent,
        };
      })()`,
    });
    interactions.costCalculator = calcRes.result?.value;

    // Coupon copy check on Huanqiuti page
    await cdp.send('Page.navigate', { url: `${origin}/providers/huanqiuti/` });
    await sleep(300);
    const faqAndCopyRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const faq = document.querySelector('.jcb-faq-item');
        if (faq) faq.querySelector('summary').click();
        const btn = document.querySelector('[data-copy-code]');
        if (btn) btn.click();
        return { faqOpened: Boolean(faq && faq.open), copyBtnText: btn ? btn.textContent : null };
      })()`,
    });
    interactions.faqAndCopy = faqAndCopyRes.result?.value;
  } finally {
    cdp.close();
    proc.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }

  const passed =
    overflowFailures.length === 0 &&
    h1Failures.length === 0 &&
    consoleErrors.length === 0 &&
    pageErrors.length === 0 &&
    Boolean(interactions.mobileDrawer?.open && interactions.mobileDrawer?.hasArticles && interactions.mobileDrawer?.hasFaq) &&
    Boolean(interactions.pagefindSearch?.hasResults && interactions.pagefindSearch?.cspViolations === 0);

  const report = {
    checkedAt: new Date().toISOString(),
    simulatedCspHeaders: true,
    viewportsChecked: viewports.map(([w, h]) => `${w}x${h}`),
    routesChecked: keyRoutes.length,
    totalViewportChecks: keyRoutes.length * viewports.length,
    overflowFailures,
    h1Failures,
    consoleErrors,
    pageErrors,
    interactions,
    screenshotsCount: screenshots.length,
    screenshots,
    status: passed ? 'PASS' : 'FAIL',
  };
  fs.writeFileSync(path.join(outDir, 'browser-qa.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`BROWSER QA ${report.status} | checks=${report.totalViewportChecks} overflow=${overflowFailures.length} h1Fail=${h1Failures.length} consoleErr=${consoleErrors.length} pageErr=${pageErrors.length} cspViol=${interactions.pagefindSearch?.cspViolations} shots=${screenshots.length}`);
  if (!passed) {
    console.log(JSON.stringify({ overflowFailures, h1Failures, consoleErrors, pageErrors, interactions }, null, 2));
    process.exit(1);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
