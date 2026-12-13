const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const OdiaEngine = require('../src/engine.js');

const ROOT = path.resolve(__dirname, '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// 1. Verify every single word in BANKS (letters, words, conjuncts) is 100% typable via OdiaEngine
const gameHtml = fs.readFileSync(path.join(ROOT, 'odia-typing-game.html'), 'utf8');
const bankMatch = gameHtml.match(/const BANKS = (\{[\s\S]*?\});/);
assert.ok(bankMatch, 'BANKS not found in odia-typing-game.html');
const BANKS = eval('(' + bankMatch[1] + ')');

for (const mode of ['letters', 'words', 'conjuncts']) {
  for (const w of BANKS[mode]) {
    const steps = OdiaEngine.plan(w);
    let st = OdiaEngine.createState();
    for (const s of steps) st = OdiaEngine.applyKey(st, s.k, s.sh);
    assert.strictEqual(st.out, w, `Game word "${w}" (${mode}) not typable! Got "${st.out}"`);
  }
}
console.log(`PASS: All ${BANKS.letters.length + BANKS.words.length + BANKS.conjuncts.length} Odia game words are 100% typable.`);

// 2. Real Chrome CDP gameplay test
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };
function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const rel = (req.url || '/').split('?')[0].replace(/^\//, '') || 'index.html';
      const fp = path.join(ROOT, rel);
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = await startServer();
  const baseUrl = `http://127.0.0.1:${srv.address().port}`;
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-game-'));
  const dbgPort = 9298;
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${dbgPort}`, `--user-data-dir=${userData}`, 'about:blank'
  ], { stdio: 'ignore' });

  let ws;
  try {
    let target = null;
    for (let i = 0; i < 30; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${dbgPort}/json/list`)).json();
        target = list.find((t) => t.type === 'page');
        if (target) break;
      } catch {}
      await sleep(200);
    }
    if (!target) throw new Error('Chrome did not start');
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id); pending.delete(m.id);
        m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const mid = ++id; pending.set(mid, { resolve, reject });
      ws.send(JSON.stringify({ id: mid, method, params }));
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `${baseUrl}/odia-typing-game.html` });
    for (let i = 0; i < 40; i++) {
      const rs = await send('Runtime.evaluate', { expression: 'typeof startGame', returnByValue: true });
      if (rs.result.value === 'function') break;
      await sleep(250);
    }

    // Test Odia Letters + Odia Conjuncts + Pause/Resume + Game Over
    const res = await send('Runtime.evaluate', {
      awaitPromise: true,
      expression: `(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        startGame();
        await wait(250);
        const w1 = words[0]?.txt;
        if (!w1) throw new Error('No word spawned in letters mode');
        for (const step of OdiaEngine.plan(w1)) {
          gInput.dispatchEvent(new KeyboardEvent('keydown', { key: step.sh ? step.k.toUpperCase() : step.k, shiftKey: step.sh, bubbles: true, cancelable: true }));
        }
        const scoreAfterLetters = score;
        const comboAfterLetters = combo;

        // Switch to conjuncts mode
        setGameMode('conjuncts', document.querySelectorAll('.mode-btn')[2]);
        await wait(250);
        const w2 = words[0]?.txt;
        if (!w2) throw new Error('No word spawned in conjuncts mode');
        for (const step of OdiaEngine.plan(w2)) {
          gInput.dispatchEvent(new KeyboardEvent('keydown', { key: step.sh ? step.k.toUpperCase() : step.k, shiftKey: step.sh, bubbles: true, cancelable: true }));
        }
        const scoreAfterConj = score;

        // Test Pause / Resume
        togglePause();
        const pausedState = paused;
        togglePause();
        const resumedState = paused;

        // Test English mode via input
        setGameMode('english', document.querySelectorAll('.mode-btn')[3]);
        await wait(250);
        const w3 = words[0]?.txt;
        if (!w3) throw new Error('No word spawned in english mode');
        gInput.value = w3;
        gInput.dispatchEvent(new Event('input', { bubbles: true }));
        const scoreAfterEng = score;

        // Test Game Over trigger
        lives = 1;
        words[0] = words[0] || { txt: 'test', y: 0, speed: 30, el: document.createElement('div') };
        words[0].y = arena.clientHeight;
        await wait(120);
        const gameOverVisible = !overlay.classList.contains('hidden');

        return { w1, scoreAfterLetters, comboAfterLetters, w2, scoreAfterConj, pausedState, resumedState, w3, scoreAfterEng, gameOverVisible };
      })()`,
      returnByValue: true
    });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    const out = res.result.value;
    console.log('GAMEPLAY BACKTEST:', JSON.stringify(out));
    assert.strictEqual(out.scoreAfterLetters, 10, 'Letters mode should score 10');
    assert.strictEqual(out.comboAfterLetters, 2, 'Combo should increment to 2');
    assert.strictEqual(out.scoreAfterConj, 10, 'Conjuncts mode should score 10');
    assert.strictEqual(out.pausedState, true, 'Pause should set paused=true');
    assert.strictEqual(out.resumedState, false, 'Resume should set paused=false');
    assert.strictEqual(out.scoreAfterEng, 10, 'English mode should score 10');
    assert.strictEqual(out.gameOverVisible, true, 'Game over overlay should show when lives reach 0');
    console.log('PASS: Full end-to-end Word Rain gameplay backtest passed!');
  } finally {
    if (ws) ws.close();
    chrome.kill('SIGKILL');
    srv.close();
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
  }
})();
