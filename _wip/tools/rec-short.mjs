// 일잘툴 쇼츠용 세로 녹화: 랜딩페이지의 한 장면을 녹화 → 프레임 jpg + times.js + layout.json(확대할 위치)
// node rec-short.mjs <url> <outDir> <scene: photo|voice|sim> [headless 0|1]
//   photo·voice = 폰 화면 비율 400×866 CSS ×2.5 (폰 목업 안에 들어감), sim = 405×720 ×(8/3) → 1080×1920 전체 화면
// 자막·컷 편집·색 보정은 shorts/enc-short.html이 함.
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
const [url, outDir, scene, headless = '1'] = process.argv.slice(2);
rmSync(outDir, { recursive: true, force: true }); mkdirSync(outDir, { recursive: true });
const [W, H, DPR] = scene === 'sim' ? [405, 720, 8 / 3] : [400, 866, 2.5];
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9700 + Math.floor(Math.random() * 90);
// --force-device-scale-factor 없으면 화면 캡처가 CSS 크기(절반 해상도)로 나옴
const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${new URL("../.edge-temp/rec", import.meta.url).pathname.slice(1)}`, `--window-size=${W + 40},${H + 120}`, `--force-device-scale-factor=${DPR}`, '--hide-scrollbars', '--no-first-run', 'about:blank'];
if (headless === '1') args.unshift('--headless=new');
const proc = spawn(edge, args, { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 60 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); const frames = [];
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
let rec = false;
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Page.screencastFrame') { const { data, metadata, sessionId } = m.params;
    if (rec) { const n = frames.length; writeFileSync(`${outDir}/f${String(n).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64')); frames.push(metadata.timestamp); }
    send('Page.screencastFrameAck', { sessionId }); } };
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(6000);
// 숨김: 메뉴 줄(전부) / 3D의 AI 패널·숫자·단계 글(자막이 대신함) / 장면 앞뒤 섹션과 설명 글(자리는 유지)
const css = '.nav{display:none!important}' + ({
  sim: '.sim .hud,.sim .readout,.sim .steps,.sim .progress{display:none!important}',
  photo: '.demo-voice,.demo-photo .demo-txt,.ai-head,.outro,.foot{visibility:hidden}.sim{display:none!important}',
  voice: '.demo-photo,.demo-voice .demo-txt,.ai-head,.outro,.foot{visibility:hidden}.sim{display:none!important}',
}[scene] || '');
await send('Runtime.evaluate', { expression: `document.head.insertAdjacentHTML('beforeend','<style>${css}</style>'); scrollTo({top:0,behavior:'instant'}); 1` });
await sleep(800);
await send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: Math.round(W * DPR), maxHeight: Math.round(H * DPR), everyNthFrame: 1 });
await sleep(400);
const helpers = `const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
  const go = (to, ms) => new Promise(res => { const from = scrollY, t0 = performance.now();
    const f = now => { const t = Math.min(1, (now - t0) / ms); scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' }); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const fit = (sel, extra = 0) => { const e = document.querySelector(sel), b = e.getBoundingClientRect(), h = b.height + extra;
    return scrollY + b.top - Math.max(8, (innerHeight - h) / 2); };
  // 확대할 요소 위치(기기 픽셀) — 마지막 상태 기준
  const rects = sels => Object.fromEntries(Object.entries(sels).map(([k, s]) => { const e = document.querySelector(s); if (!e) return [k, null];
    const b = e.getBoundingClientRect(), d = devicePixelRatio; return [k, [b.x * d, b.y * d, b.width * d, b.height * d].map(Math.round)]; }));`;
const tours = {
  photo: `(async () => { ${helpers}
    await sleep(6400);
    return rects({ photo: '.demo-photo .photo', result: '.demo-photo .result', warn: '.demo-photo tbody tr.warn', rows: '.demo-photo tbody' }); })()`,
  voice: `(async () => { ${helpers}
    await sleep(8600);
    return rects({ mic: '.demo-voice .mic', speech: '.demo-voice .speech', result: '.demo-voice .result', row2: '.demo-voice .vlist li:nth-child(2)' }); })()`,
  sim: `(async () => { ${helpers}
    const s = document.getElementById('sim'), s0 = s.offsetTop, s1 = s0 + s.offsetHeight - innerHeight;
    await sleep(900);
    await go(s1, 14500); await sleep(1600);
    return {}; })()`,
};
const pre = { photo: `fit('.demo-photo .demo-vis', 170)`, voice: `fit('.demo-voice .demo-vis', 150)`, sim: `document.getElementById('sim').offsetTop` }[scene];
await send('Runtime.evaluate', { expression: `(() => { ${helpers}; scrollTo({ top: ${pre}, behavior: 'instant' }); return 1; })()` });
await sleep(60);
rec = true;
const r = await send('Runtime.evaluate', { expression: tours[scene], awaitPromise: true, returnByValue: true });
rec = false; await send('Page.stopScreencast');
const layout = { W: Math.round(W * DPR), H: Math.round(H * DPR), ...(r.result?.result?.value || {}) };
writeFileSync(`${outDir}/times.js`, `window.TIMES=${JSON.stringify(frames)};window.LAYOUT=${JSON.stringify(layout)};`);
const dur = frames.at(-1) - frames[0]; console.log(scene, 'frames', frames.length, 'sec', dur.toFixed(1), 'fps', (frames.length / dur).toFixed(1), JSON.stringify(layout));
ws.close(); proc.kill(); await sleep(300); process.exit(0);
