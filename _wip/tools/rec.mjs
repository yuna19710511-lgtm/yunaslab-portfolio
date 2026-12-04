// 랜딩페이지를 자동으로 스크롤하며 화면을 녹화(CDP screencast) → 프레임 jpg + 시간표 저장
// node rec.mjs <url> <outDir> [headless 0|1]
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
const [url, outDir, headless = '1'] = process.argv.slice(2);
rmSync(outDir, { recursive: true, force: true }); mkdirSync(outDir, { recursive: true });
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const port = 9800 + Math.floor(Math.random() * 100);
const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${new URL("../.edge-temp/rec", import.meta.url).pathname.slice(1)}`, '--window-size=1280,860', '--hide-scrollbars', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'];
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
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(6000);
await send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
await sleep(500); rec = true;
// 투어: 페이지 안에서 부드럽게 스크롤
const tour = `(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
  const go = (to, ms) => new Promise(res => { const from = scrollY, t0 = performance.now();
    const f = now => { const t = Math.min(1, (now - t0) / ms); scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' }); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const center = sel => { const e = document.querySelector(sel), b = e.getBoundingClientRect(); return scrollY + b.top + b.height/2 - innerHeight/2; };
  const top = sel => scrollY + document.querySelector(sel).getBoundingClientRect().top;
  await sleep(3500);                                    // 첫 화면
  await go(top('.ai'), 1800); await sleep(1800);        // 타이핑은 그만
  await go(center('.demo-photo .demo-vis'), 1500); await sleep(6200);   // 사진 인식
  await go(center('.demo-voice .demo-vis'), 1500); await sleep(9800);   // 말로 입력 + 고치기
  const s = document.getElementById('sim'), s0 = s.offsetTop, s1 = s0 + s.offsetHeight - innerHeight;
  await go(s0, 1500); await sleep(600);
  await go(s1, 20000); await sleep(2500);               // 3D 재단 → 책장 완성
  await go(top('.outro'), 1600); await sleep(3500);     // 마무리
  return 1; })()`;
await send('Runtime.evaluate', { expression: tour, awaitPromise: true });
rec = false; await send('Page.stopScreencast');
writeFileSync(`${outDir}/times.json`, JSON.stringify(frames));
const dur = frames.at(-1) - frames[0]; console.log('frames', frames.length, 'sec', dur.toFixed(1), 'fps', (frames.length / dur).toFixed(1));
ws.close(); proc.kill(); await sleep(300); process.exit(0);
