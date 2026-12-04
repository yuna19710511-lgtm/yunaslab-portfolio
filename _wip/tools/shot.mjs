// Minimal CDP screenshot/measure tool (Edge headless). Usage:
//   node shot.mjs <url> <width> <height> <out.png|-> [mobile 0|1] [fullPage 0|1] [evalJS]
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';

const [url, w, h, out, mobile = '0', full = '0', evalJs = ''] = process.argv.slice(2);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`,
  (process.env.NOFILEACCESS ? '--disable-features=none' : '--allow-file-access-from-files'), `--user-data-dir=${new URL(`../.edge-temp/cdp${port}`, import.meta.url).pathname.slice(1)}`, '--window-size=1400,1000', 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); target = list.find(t => t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

const W = +w, H = +h, mob = mobile === '1';
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: +(process.env.DPR || 1), mobile: mob });
if (mob) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
if (process.env.REDUCE) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(+(process.env.WAIT || 3500));
if (evalJs) {
  const r = await send('Runtime.evaluate', { expression: evalJs, returnByValue: true, awaitPromise: true });
  console.log(JSON.stringify(r.result?.result?.value ?? r.result));
}
if (out !== '-') {
  let clip;
  if (full === '1') {
    const m = await send('Page.getLayoutMetrics');
    const ch = Math.ceil(m.result.cssContentSize.height);
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: ch, deviceScaleFactor: 1, mobile: mob });
    await sleep(600);
  }
  // CLIPSEL=<css selector> → crop to that element (CLIPPAD = extra px around it)
  let cl;
  if (process.env.CLIPSEL) {
    const expr = `(()=>{const b=document.querySelector(${JSON.stringify(process.env.CLIPSEL)}).getBoundingClientRect();const p=${+(process.env.CLIPPAD || 0)};return {x:b.x+scrollX-p,y:b.y+scrollY-p,width:b.width+2*p,height:b.height+2*p,scale:1}})()`;
    cl = (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.result.value;
  }
  const jpg = /\.jpe?g$/i.test(out);
  const s = await send('Page.captureScreenshot', { ...(jpg ? { format: 'jpeg', quality: 92 } : { format: 'png' }), captureBeyondViewport: false, ...(cl ? { clip: cl } : {}) });
  writeFileSync(out, Buffer.from(s.result.data, 'base64'));
}
ws.close(); proc.kill();
await sleep(300);
process.exit(0);

