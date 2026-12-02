// Headless verification for Meadowbrook Garden v4 (Node 22 stdlib only).
// Serves game/, opens each ?shot= query in Chromium over CDP, collects
// console errors / failed requests, waits for window.__shotReady, and saves
// a 1280x800 screenshot per shot. Also loads the plain game once and runs
// a scripted playtest (plant, water, end day) to prove the loop works.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.CHROME ?? `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`;
const PORT = 8931;
const DIR = new URL('.', import.meta.url).pathname;
const SHOTS = JSON.parse(
  (await import('node:fs')).readFileSync(`${DIR}shots.json`, 'utf8'),
);
const OUT = `${DIR}screenshots`;

const server = spawn(process.execPath, ['serve.ts', '--port', String(PORT)], {
  cwd: DIR,
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverLog = '';
server.stdout.on('data', (d) => (serverLog += d));
server.stderr.on('data', (d) => (serverLog += d));
await sleep(1500);

const chrome = spawn(CHROME, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--remote-debugging-port=9222',
  '--window-size=1280,860',
  'about:blank',
], { stdio: 'ignore' });

async function getJson(url) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`no response from ${url}`);
}

const targets = await getJson('http://127.0.0.1:9222/json/list');
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
const failedRequests = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(`EXCEPTION: ${msg.params.exceptionDetails.text} ${msg.params.exceptionDetails.exception?.description ?? ''}`);
  } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    consoleErrors.push(`${msg.params.type.toUpperCase()}: ${msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
  } else if (msg.method === 'Network.loadingFailed') {
    failedRequests.push(msg.params.errorText);
  } else if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
    failedRequests.push(`${msg.params.response.status} ${msg.params.response.url}`);
  }
};
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res) => pending.set(id, res));
}
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });

async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
}

let failures = 0;
for (const shot of SHOTS) {
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${shot.query}` });
  let ready = false;
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try { ready = await evalJs('window.__shotReady === true'); } catch { /* retry */ }
    if (ready) break;
  }
  if (!ready) { console.log(`SHOT ${shot.name}: NOT READY`); failures++; continue; }
  const state = await evalJs('document.documentElement.dataset.gstate');
  // Canvas sits at y=12 inside the page (main padding); clip exactly it.
  const shotRes = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: 0, y: 12, width: 1280, height: 800, scale: 1 } });
  const data = shotRes.result?.data;
  if (!data) { console.log(`SHOT ${shot.name}: NO IMAGE`); failures++; continue; }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/${shot.name}`, Buffer.from(data, 'base64'));
  console.log(`SHOT ${shot.name}: ok, state=${state}`);
}

// Plain load + scripted playtest: plant a radish, water it, end the day.
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?seed=1` });
await sleep(1500);
const play = await evalJs(`(async () => {
  const m = window.__meadow;
  if (!m) return 'NO HOOK';
  const before = JSON.parse(document.documentElement.dataset.gstate);
  m.click(100, 160); // seed row 0 (radish) — select
  m.click(343, 205); // plot 0 — plant
  m.click(100, 160); m.game.selected = 'water';
  m.click(343, 205); // water plot 0
  m.endDay();
  // Wait two frames: the state snapshot on the DOM only refreshes in render().
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const after = JSON.parse(document.documentElement.dataset.gstate);
  return JSON.stringify({ before: { coins: before.coins, seeds: before.seeds, plots0: before.plots[0] }, after: { coins: after.coins, seeds: after.seeds, plots0: after.plots[0], day: after.day } });
})()`);
console.log('PLAYTEST:', play);

console.log('CONSOLE ERRORS:', consoleErrors.length ? consoleErrors : 'none');
console.log('FAILED REQUESTS:', failedRequests.length ? failedRequests : 'none');
if (consoleErrors.length || failedRequests.length) failures++;
ws.close();
chrome.kill();
server.kill();
process.exit(failures ? 1 : 0);
