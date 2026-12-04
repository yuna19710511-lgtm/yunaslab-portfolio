// Render favicon.svg to PNG sizes via Edge headless (CDP), then pack favicon.ico (16/32/48).
// Usage: node make-icons.mjs <siteRoot> <serverBase>
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';
const [root, base] = process.argv.slice(2);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9850 + Math.floor(Math.random() * 100);
const proc = spawn(edge, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${new URL(`../.edge-temp/cdp${port}`, import.meta.url).pathname.slice(1)}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.navigate', { url: base + '/_wip/layout_preview/blank.html' }); await sleep(1500);
const sizes = [16, 32, 48, 180, 192, 512];
const expr = `Promise.all(${JSON.stringify(sizes)}.map(n => new Promise(r => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, n, n); r(c.toDataURL('image/png')); }; im.src = '/favicon.svg?' + Date.now(); })))`;
const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
const png = {}; res.result.result.value.forEach((d, i) => { png[sizes[i]] = Buffer.from(d.split(',')[1], 'base64'); });
writeFileSync(`${root}/apple-touch-icon.png`, png[180]);
writeFileSync(`${root}/icon-192.png`, png[192]);
writeFileSync(`${root}/icon-512.png`, png[512]);
writeFileSync(`${root}/favicon-32.png`, png[32]);
for (const n of [16, 32, 48]) writeFileSync(`K:/clade/yunaslab-portfolio/_wip/layout_preview/shots/fav_${n}.png`, png[n]);
// ICO with embedded PNGs
const list = [16, 32, 48], head = Buffer.alloc(6 + 16 * list.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(list.length, 4);
let off = head.length; list.forEach((n, i) => { const b = png[n], o = 6 + i * 16; head[o] = n; head[o + 1] = n; head[o + 2] = 0; head[o + 3] = 0; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(off, o + 12); off += b.length; });
writeFileSync(`${root}/favicon.ico`, Buffer.concat([head, ...list.map(n => png[n])]));
console.log('icons ok', Object.fromEntries(sizes.map(n => [n, png[n].length])));
ws.close(); proc.kill(); await sleep(300); process.exit(0);
