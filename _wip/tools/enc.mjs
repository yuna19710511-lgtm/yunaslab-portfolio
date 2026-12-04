// node enc.mjs <enc.html file url> <out.mp4>
import { spawn } from 'node:child_process'; import { writeFileSync, existsSync } from 'node:fs';
const [url, out] = process.argv.slice(2);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9900 + Math.floor(Math.random() * 90);
const proc = spawn(edge, ['--headless=new', `--remote-debugging-port=${port}`, '--allow-file-access-from-files', `--user-data-dir=${new URL('../.edge-temp/enc', import.meta.url).pathname.slice(1)}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 60 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const ev = async expr => { const i = ++id; const r = await new Promise(res => { pending.set(i, res); ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression: expr, awaitPromise: true, returnByValue: true } })); }); return r.result?.result?.value ?? JSON.stringify(r.result?.exceptionDetails ?? r); };
await ev(`location.href=${JSON.stringify(url)}`); await sleep(500);
for (let i = 0; i < 80 && !(await ev('!!window.READY')); i++) await sleep(250);
const res = await ev('encode()'); console.log(res);
if (String(res).startsWith('ok')) { const len = await ev('OUT.length'); const parts = [];
  for (let i = 0; i < len; i += 4e6) parts.push(Buffer.from(await ev(`chunk(${i},4e6)`), 'base64'));
  writeFileSync(out, Buffer.concat(parts)); console.log('saved', out); }
ws.close(); proc.kill(); await sleep(300); process.exit(0);
