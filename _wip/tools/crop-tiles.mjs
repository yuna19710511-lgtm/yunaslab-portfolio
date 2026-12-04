// Cut Midjourney 2x2 grids into 4 tiles each (webp) via Edge headless canvas.
// Usage: node crop-tiles.mjs <serverBase> <urlPathOfFolder> <outDir> <file1> <file2> ...
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
const [base, folder, outDir, ...files] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9700 + Math.floor(Math.random() * 100);
const proc = spawn(edge, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${new URL(`../.edge-temp/cdp${port}`, import.meta.url).pathname.slice(1)}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.navigate', { url: base + '/_wip/layout_preview/blank.html' }); await sleep(1200);
let n = 0;
for (const f of files) {
  const expr = `new Promise(r => { const im = new Image(); im.onload = () => { const w = im.naturalWidth / 2, h = im.naturalHeight / 2, out = [];
    for (const [x, y] of [[0,0],[1,0],[0,1],[1,1]]) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x * w, y * h, w, h, 0, 0, w, h); out.push(c.toDataURL('image/webp', .9)); }
    r(out); }; im.onerror = () => r('ERR'); im.src = ${JSON.stringify(folder + '/' + encodeURIComponent(f))}; })`;
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  const v = res.result.result.value; if (v === 'ERR') { console.log('load error', f); continue; }
  for (const d of v) { n++; writeFileSync(`${outDir}/qr_${n}.webp`, Buffer.from(d.split(',')[1], 'base64')); }
}
console.log('tiles', n);
ws.close(); proc.kill(); await sleep(300); process.exit(0);
