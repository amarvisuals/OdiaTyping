const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PAGES = [
  'index.html', 'learn.html', 'odia-typing-test.html', 'guide.html',
  'about.html', 'contact.html', 'odia-typing-government-exam.html',
  'odia-inscript-typing.html', 'odia-conjuncts.html', 'odia-dtp-online.html',
  'odia-inscript-vs-akruti.html', 'akruti-odia-keyboard-layout-pdf.html',
  'odia-typing-speed-tips.html', 'how-to-reach-40-wpm-english-typing.html',
  'guides.html', 'osssc-junior-assistant-typing-test-guide.html',
  'akruti-to-unicode-odia-typing-guide.html', '500-common-odia-words-typing-practice.html',
  'odia-typing-game.html', 'english-typing.html', 'english-typing-test.html', 'privacy.html', 'terms.html'
];
const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 }
];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain'
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\//, '');
      let fp = path.join(ROOT, rel);
      if (!fs.existsSync(fp) && fs.existsSync(fp + '.html')) fp += '.html';
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = rej;
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { this.ws.close(); }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = await startServer();
  const port = srv.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-odia-'));
  const dbgPort = 9295;
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${dbgPort}`, `--user-data-dir=${userData}`, 'about:blank'
  ], { stdio: 'ignore' });

  let cdp;
  try {
    let targets = null;
    for (let i = 0; i < 30; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${dbgPort}/json/list`);
        const list = await r.json();
        const page = list.find((t) => t.type === 'page');
        if (page) { targets = page; break; }
      } catch {}
      await sleep(200);
    }
    if (!targets) throw new Error('Chrome CDP did not start');
    cdp = new CDP(targets.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    const issues = [];
    for (const vp of VIEWPORTS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 600
      });
      for (const p of PAGES) {
        cdp.events.length = 0;
        await cdp.send('Page.navigate', { url: `${baseUrl}/${p}` });
        await sleep(550);
        const evalRes = await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            const docW = document.documentElement.scrollWidth;
            const winW = window.innerWidth;
            const brokenImgs = [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
            const offenders = [];
            if (docW > winW) {
              for (const el of document.querySelectorAll('*')) {
                const r = el.getBoundingClientRect();
                if (r.right > winW + 2 && r.width > 0) {
                  offenders.push((el.tagName + (el.id ? '#'+el.id : '') + (el.className && typeof el.className === 'string' ? '.'+el.className.trim().split(/\\s+/).join('.') : '')).slice(0, 60) + ' (right:' + Math.round(r.right) + ')');
                  if (offenders.length >= 4) break;
                }
              }
            }
            return { docW, winW, overflow: docW - winW, brokenImgs, offenders };
          })()`,
          returnByValue: true
        });
        const v = evalRes.result.value;
        const jsErrs = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.text);
        if (v.overflow > 0 || v.brokenImgs.length || jsErrs.length) {
          issues.push({ page: p, viewport: vp.name, ...v, jsErrs });
          console.log(`ISSUE [${vp.name} ${vp.width}px] ${p}: overflow=${v.overflow}px brokenImgs=${JSON.stringify(v.brokenImgs)} jsErrs=${JSON.stringify(jsErrs)} offenders=${JSON.stringify(v.offenders)}`);
        } else {
          console.log(`OK    [${vp.name} ${vp.width}px] ${p}`);
        }
      }
    }

    // Interactive functional checks on desktop
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${baseUrl}/learn.html` });
    await sleep(500);
    const learnRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const s1 = OdiaEngine.applyKey(OdiaEngine.createState(), 'k', true);
        const s2 = OdiaEngine.applyKey(OdiaEngine.applyKey(OdiaEngine.createState(), 'b', false), '7', true);
        openLevelCheck();
        const modalOpen = document.getElementById('lvlModal').classList.contains('open');
        closeLevelCheck();
        return { kShift: s1.out, reph: s2.out, modalOpen };
      })()`,
      returnByValue: true
    });
    console.log('INTERACTIVE learn.html:', JSON.stringify(learnRes.result.value));

    await cdp.send('Page.navigate', { url: `${baseUrl}/guide.html` });
    await sleep(500);
    const guideRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const keys = document.querySelectorAll('#guide-kb .rk').length;
        const firstKey = document.querySelector('#guide-kb .rk:not(.sp-key)');
        if (firstKey) firstKey.click();
        const insp = document.getElementById('kb-inspector').textContent;
        return { keys, insp };
      })()`,
      returnByValue: true
    });
    console.log('INTERACTIVE guide.html:', JSON.stringify(guideRes.result.value));

    await cdp.send('Page.navigate', { url: `${baseUrl}/odia-typing-test.html` });
    await sleep(500);
    const certRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        lastResult = { wpm: 34, acc: 96, dur: 60, date: 'December 13, 2026' };
        document.getElementById('certName').value = 'Test Student';
        generateCert('png');
        const src = document.getElementById('cert-img').src || '';
        return { isPng: src.startsWith('data:image/png'), visible: document.getElementById('cert-prev').style.display };
      })()`,
      returnByValue: true
    });
    console.log('INTERACTIVE odia-typing-test.html:', JSON.stringify(certRes.result.value));

    await cdp.send('Page.navigate', { url: `${baseUrl}/odia-inscript-typing.html` });
    await sleep(500);
    const insRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const ev = new KeyboardEvent('keydown', { key: '}', shiftKey: true, bubbles: true, cancelable: true });
        document.getElementById('ins-box').dispatchEvent(ev);
        return { out: document.getElementById('ins-box').value };
      })()`,
      returnByValue: true
    });
    console.log('INTERACTIVE odia-inscript-typing.html:', JSON.stringify(insRes.result.value));

    await cdp.send('Page.navigate', { url: `${baseUrl}/odia-typing-game.html` });
    await sleep(500);
    const gameRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        startGame();
        const active = !document.getElementById('overlay').classList.contains('hidden');
        const pillCount = document.querySelectorAll('.word-pill').length;
        return { active, pillCount };
      })()`,
      returnByValue: true
    });
    console.log('INTERACTIVE odia-typing-game.html:', JSON.stringify(gameRes.result.value));

    await cdp.send('Page.navigate', { url: `${baseUrl}/english-typing.html` });
    await sleep(500);
    const engRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const keys = document.querySelectorAll('#ekb .ek').length;
        const lessons = document.querySelectorAll('#estrip .lcard').length;
        return { keys, lessons };
      })()`,
      returnByValue: true
    });
    console.log('INTERACTIVE english-typing.html:', JSON.stringify(engRes.result.value));

    console.log(`SUMMARY: ${issues.length} viewport/page issues found.`);
    process.exitCode = issues.length ? 1 : 0;
  } finally {
    if (cdp) cdp.close();
    chrome.kill('SIGKILL');
    srv.close();
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
  }
})();
