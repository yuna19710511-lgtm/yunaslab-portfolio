// 영상 → 프레임 jpg + times.js (쇼츠 편집용). node vframes.mjs <vx.html?f=... 주소> <outDir>
import { spawn } from 'node:child_process'; import { writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
const [url, outDir] = process.argv.slice(2);
rmSync(outDir, { recursive: true, force: true }); mkdirSync(outDir, { recursive: true });
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9600 + Math.floor(Math.random() * 90);
const proc = spawn(edge, ['--headless=new', `--remote-debugging-port=${port}`, '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${new URL("../.edge-temp/vx", import.meta.url).pathname.slice(1)}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 60 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const ev = async expr => { const i = ++id; const r = await new Promise(res => { pending.set(i, res); ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } })); }); return r.result?.result?.value; };
await ev(`location.href=${JSON.stringify(url)}`);
for (let i = 0; i < 240 && !(await ev('!!window.DONE')); i++) await sleep(250);
const n = await ev('FR.length'), times = [];
for (let i = 0; i < n; i++) { const [t, d] = await ev(`FR[${i}]`); times.push(t); writeFileSync(`${outDir}/f${String(i).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
const meta = await ev('window.META');
writeFileSync(`${outDir}/times.js`, `window.AIT=window.AIT||{};window.AIT[${JSON.stringify(outDir.split('/').pop())}]={times:${JSON.stringify(times)},W:${meta[1]},H:${meta[2]}};`);
console.log(outDir, 'frames', n, 'dur', meta[0], meta[1] + 'x' + meta[2]);
ws.close(); proc.kill(); await sleep(300); process.exit(0);
