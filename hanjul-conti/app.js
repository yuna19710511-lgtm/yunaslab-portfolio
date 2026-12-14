{
const $ = s => document.getElementById(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const GR = TABS.flatMap(t => t.g), BY = Object.fromEntries(GR.map(g => [g.k, g])), KEY = 'hanjul.v2', MAX = 600;

/* 원고지 줄머리: 고른 항목은 "카메라: 얼굴(클로즈업), ..." 처럼 원고지에 적힙니다 */
const HEAD = ['장르', '장소', '인물', '빛', '카메라', '소리'];           /* TABS 순서와 같음. 마지막 탭(화면과 길이)은 원고지에 적지 않음 */
const HEADS = [...HEAD, '주인공', '대사'], FORMAT = ['ratio', 'sec', 'cuts'];
const tabOf = k => TABS.findIndex(t => t.g.some(g => g.k === k));

/* 장르별 그림, 빛별 색 */
const PIC = {로맨스:'romance',미스터리:'mystery',휴먼:'human',코미디:'comedy','판타지·SF':'fantasy',사극:'sageuk',스릴러:'mystery',공포:'mystery',누아르:'mystery','범죄 수사':'mystery',액션:'fantasy',재난:'fantasy',동화:'fantasy',로드무비:'fantasy',여행:'fantasy',가족:'human',음식:'human',다큐멘터리:'human',광고:'comedy',뮤지컬:'romance',뮤직비디오:'romance',청춘:'romance'};
const TINT = [[/등불|촛불|모닥불/,'#f7cf86'],[/노을/,'#f4a283'],[/달빛|형광|번개|텔레비전|휴대폰/,'#93add6'],[/네온/,'#8fd8d2'],[/햇빛|낮빛/,'#f6f1cf'],[/가로등|전조등|전등/,'#eddc9a']];
const ring = '<svg class="ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" vector-effect="non-scaling-stroke" d="M58 3C25 -1 2 14 2 48S22 98 54 98 99 82 98 46 74 1 38 5"/></svg>';

const base = () => ({kind:'live', tab:0, text:EX[0][0], own:{}, fmt:{ratio:'9:16 세로', sec:'12초', cuts:'3컷'}, snap:null, txt:{}, cs:{}, cm:{}, ca:{}});
let s = base();
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v.text === 'string' && v.fmt) s = {...s, ...v}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const line = $('line'); line.value = s.text;
const rnd = a => a[Math.random() * a.length | 0];
const enOf = (k, v) => (BY[k].o.find(o => o[0] === v) || [])[1];
const label = v => TERM[v] ? `${v}(${TERM[v]})` : v;
const fmtOf = (k, f) => enOf(k, f[k]) || f[k];

/* 원고지 읽기: 줄머리가 있는 줄은 항목, 나머지는 장면 */
function find(i, item) {
  const bare = item.replace(/\s*\([^()]*\)\s*$/, '').trim();
  for (const g of TABS[i].g) {
    const o = g.o.find(o => o[0] === item || o[0] === bare) || g.o.find(o => TERM[o[0]] === item);
    if (o) return [g.k, o[0]];
    const own = (s.own[g.k] || []).find(v => v === item); if (own) return [g.k, own];
  }
  return null;
}
function read(text) {
  const r = {scene:[], pick:{}, etc:{}, hero:'', say:''};
  GR.forEach(g => r.pick[g.k] = []);
  text.split('\n').forEach(l => {
    const m = l.match(/^\s*([가-힣]+)\s*:\s*(.*)$/), i = m ? HEADS.indexOf(m[1]) : -1;
    if (i < 0) { if (l.trim()) r.scene.push(l.trim()); return; }
    if (m[1] === '주인공') { r.hero = [r.hero, m[2].trim()].filter(Boolean).join(', '); return; }
    if (m[1] === '대사') { r.say = [r.say, m[2].trim()].filter(Boolean).join(' '); return; }
    m[2].split(',').map(x => x.trim()).filter(Boolean).forEach(x => {
      const f = find(i, x);
      if (f) { if (!r.pick[f[0]].includes(f[1])) r.pick[f[0]].push(f[1]); } else (r.etc[m[1]] = r.etc[m[1]] || []).push(x);
    });
  });
  r.scene = r.scene.join(' ');
  return r;
}
/* 줄 하나를 바꿔 쓰기 (비면 줄을 지움, 없으면 순서에 맞게 끼움) */
const headAt = l => { const m = l.match(/^\s*([가-힣]+)\s*:/); return m ? HEADS.indexOf(m[1]) : -1; };
function setLine(text, head, body) {
  const L = text.replace(/\s+$/, '').split('\n'), i = HEADS.indexOf(head), at = L.findIndex(l => headAt(l) === i);
  if (at > -1) { if (body) L[at] = `${head}: ${body}`; else L.splice(at, 1); }
  else if (body) { const next = L.findIndex(l => headAt(l) > i); L.splice(next < 0 ? L.length : next, 0, `${head}: ${body}`); }
  return L.join('\n');
}
const bodyOf = (text, head) => { const l = text.split('\n').find(l => headAt(l) === HEADS.indexOf(head)); return l ? l.slice(l.indexOf(':') + 1).trim() : ''; };
function toggle(text, k, v, on) {
  const i = tabOf(k), g = BY[k], items = bodyOf(text, HEAD[i]).split(',').map(x => x.trim()).filter(Boolean);
  const mine = x => { const f = find(i, x); return f && f[0] === k ? f[1] : null; };
  let out = items.filter(x => mine(x) !== v);
  if (on) { while (out.filter(mine).length >= g.max) out.splice(out.findIndex(mine), 1); out.push(label(v)); }
  return setLine(text, HEAD[i], out.join(', '));
}
function write(t, note) {
  if (t.length > MAX) { $('need').textContent = `원고지가 가득 찼어요. ${MAX}자까지 쓸 수 있어요.`; return false; }
  if (headAt(t.split('\n')[0]) > -1) t = '\n' + t; /* 첫 줄은 장면 자리로 비워 둠 */
  line.value = s.text = t;
  let p = 0; for (const l of t.split('\n')) { if (headAt(l) > -1) break; p += l.length + 1; }
  p = Math.max(0, p - 1); line.setSelectionRange(p, p); changed(); return true;
}
function changed() { s.text = line.value; cells(); fresh(); save(); }

/* 원고지 그리기 */
let owner = [], place = [];
const cols = () => innerWidth < 560 ? 12 : 20;
/* 넓은 화면에서는 원고지 높이에 맞는 만큼 줄을 채움 */
const rows = n => { const w = $('roll'); return innerWidth > 1000 && w.clientHeight ? Math.max(5, Math.floor((w.clientHeight + 2) / (w.clientWidth / n + 6))) : 7; };
const HINT = '여기에 장면을 적어 보세요';
function cells(follow) {
  const n = cols(), v = line.value, t = v || HINT, on = document.activeElement === line, a = line.selectionStart || 0, b = line.selectionEnd || 0;
  place = []; owner = []; let c = 0;
  for (let i = 0; i < t.length; i++) {
    place[i] = c;
    if (t[i] === '\n') { const full = c % n === 0 && i > 0 && t[i - 1] !== '\n', to = full ? c : (c / n | 0) * n + n; for (; c < to; c++) owner[c] = i; } else owner[c++] = i;
  }
  place[t.length] = c;
  const max = Math.max(rows(n), Math.ceil((c + 1) / n)) * n, red = new Set();
  if (v) { let p = 0; v.split('\n').forEach(l => { if (headAt(l) > -1) for (let i = 0; i <= l.indexOf(':'); i++) red.add(p + i); p += l.length + 1; }); }
  $('cells').style.setProperty('--n', n);
  $('cells').replaceChildren(...Array.from({length:max}, (_, i) => {
    const p = owner[i] == null ? t.length : owner[i], ch = owner[i] != null && t[p] !== '\n' && place[p] === i ? t[p] : '';
    const k = [!v && 'ph', i % n === n - 1 && 'e', red.has(p) && ch && 'h', on && a !== b && ch && p >= a && p < b && 'sel', on && a === b && i === place[v ? a : 0] && 'c'];
    const e = el('i', k.filter(Boolean).join(' '), ch); e.dataset.p = v ? p : 0; if (!ch) e.dataset.x = 1; return e;
  }));
  $('cnt').textContent = `${v.length} / ${MAX}자`;
  if (follow) { const e = $('cells').querySelector('.c'), w = $('roll'); if (e) { const y = e.offsetTop, h = e.offsetHeight; if (y < w.scrollTop) w.scrollTop = y; else if (y + h > w.scrollTop + w.clientHeight) w.scrollTop = y + h - w.clientHeight + 4; } }
}

/* 실사 / 애니메이션 */
const art = (p, kind) => kind === 'ani' ? `sketch/${p}.svg` : `photo/${p}.jpg`;
function kinds() {
  document.body.classList.toggle('ani', s.kind === 'ani');
  $('kind').innerHTML = [['live','실사 영상'],['ani','애니메이션']].map(([k, n]) => `<button data-kind="${k}" aria-pressed="${s.kind === k}">${n}${ring}</button>`).join('');
}

/* 항목 고르기 */
function tabs() {
  $('tabs').innerHTML = TABS.map((t, i) => `<button role="tab" id="tab${i}" aria-controls="panel" aria-selected="${i === s.tab}" data-t="${i}">${t.t}</button>`).join('');
}
function chip(g, v, own) {
  const b = el('button'), at = BY.genre.o.findIndex(o => o[0] === v);
  b.dataset.k = g.k; b.dataset.v = v;
  if (g.k === 'genre' && at > -1 && at < 6) b.innerHTML = `<span><img src="${art(PIC[v], s.kind)}" alt="">${ring}</span>${v}`;
  else { b.textContent = v; if (TERM[v]) b.append(' ', el('small', '', `(${TERM[v]})`)); b.insertAdjacentHTML('beforeend', ring); if (own) b.title = '고른 상태에서 다시 누르면 지워져요'; }
  return b;
}
function press() {
  const r = read(line.value);
  document.querySelectorAll('#panel [data-k]').forEach(b => b.setAttribute('aria-pressed', FORMAT.includes(b.dataset.k) ? s.fmt[b.dataset.k] === b.dataset.v : r.pick[b.dataset.k].includes(b.dataset.v)));
  [['hero', r.hero], ['say', r.say]].forEach(([id, v]) => { const a = $(id); if (a && document.activeElement !== a) a.value = v; });
}
function panel() {
  const T = TABS[s.tab], P = $('panel');
  P.setAttribute('aria-labelledby', 'tab' + s.tab); P.replaceChildren();
  P.append(el('p', 'hint top', s.tab < HEAD.length ? `고르면 원고지의 "${HEAD[s.tab]}" 줄에 적혀요. 원고지에서 고치거나 지워도 돼요.` : '화면 비율과 길이는 원고지에 적지 않고 따로 정해요.'));
  const show = T.g.filter(g => !g.only || g.only === s.kind);
  if (s.kind === 'ani') show.sort((a, b) => (b.k === 'ani') - (a.k === 'ani'));
  show.forEach(g => {
    const d = el('div', 'grp'), h = el('h3', '', g.n), o = el('div', 'opts');
    h.append(el('small', '', g.max > 1 ? `${g.max}개까지` : '하나만')); d.append(h);
    let list = g.o.map(x => x[0]);
    if (g.k === 'genre') { const w = el('div', 'gen'); list.slice(0, 6).forEach(v => w.append(chip(g, v))); d.append(w); list = list.slice(6); }
    list.forEach(v => o.append(chip(g, v)));
    (s.own[g.k] || []).forEach(v => o.append(chip(g, v, 1)));
    const f = el('form', 'own'), i = el('input');
    f.dataset.own = g.k; i.id = 'own-' + g.k; i.maxLength = 60; i.autocomplete = 'off';
    i.placeholder = '직접 쓰기' + (g.hint ? ` (${g.hint})` : ''); i.setAttribute('aria-label', g.n + ' 직접 쓰기');
    f.append(i, el('button', '', '넣기')); d.append(o, f); P.append(d);
  });
  if (T.x) {
    const hero = T.x === 'hero', head = hero ? '주인공' : '대사', d = el('div', 'grp'), h = el('h3'), l = el('label', '', hero ? '주인공 모습' : '대사'), a = el('textarea');
    l.htmlFor = a.id = T.x; h.append(l); a.maxLength = 200;
    a.placeholder = hero ? '예) 어깨까지 오는 검은 단발, 남색 코트, 왼쪽 눈 밑에 작은 점' : '예) 혹시, 저 기억하세요?';
    a.oninput = () => write(setLine(line.value, head, a.value.replace(/\s*\n\s*/g, ' ').trim()));
    d.append(h, a, el('p', 'hint', hero ? '모든 컷에 똑같이 들어가요. 기준 사진을 영상 AI에 함께 넣으면 얼굴이 덜 흔들려요.' : '가장 중요한 컷에서 한국어로 말하게 돼요.'));
    hero ? P.children[0].after(d) : P.append(d);
  }
  press();
}

const picOf = r => PIC[r.pick.genre[0]] || PIC[(EX.find(x => x[0] === r.scene) || [])[2]] || 'romance';

/* 콘티: 버튼을 누른 순간의 원고지(snap)로만 그립니다 */
const now = () => JSON.stringify([s.text, s.kind, s.fmt]);
const moved = () => !s.snap || JSON.stringify([s.snap.text, s.snap.kind, s.snap.fmt]) !== now();
function fresh() { press(); $('need').textContent = ''; $('need').className = ''; }
/* 화면 둘: 쓰는 화면과 콘티 화면. 브라우저 뒤로 가기로도 돌아갑니다 */
function view() {
  const b = location.hash === '#board' && !!s.snap;
  $('write').hidden = b; $('board').hidden = !b; scrollTo(0, 0);
  if (b) { $('bt').focus({preventScroll:true}); ahead(0); } else cells();
}
addEventListener('hashchange', view);
function build() {
  if (!line.value.trim()) { $('need').textContent = '원고지가 비어 있어요. 장면을 적거나 기법을 골라 주세요.'; line.focus(); cells(); return false; }
  if ((s.auto ? [s.txt] : [s.txt, s.cs, s.cm, s.ca]).some(o => Object.keys(o).length) && !confirm('콘티에서 직접 고친 컷이 있어요. 새로 만들면 그 내용은 사라져요. 새로 만들까요?')) return false;
  s.snap = {text:line.value, kind:s.kind, fmt:{...s.fmt}}; s.txt = {}; s.cs = {}; s.cm = {}; s.ca = {}; s.auto = false;
  draw(); fresh(); save(); return true;
}
const MID = [['인물이 움직이기 시작한다.','The subject begins to move'],['작은 변화가 눈에 들어온다.','A small change becomes noticeable'],['시선이 한곳에 멈춘다.','The gaze stops on one spot'],['숨을 한 번 고른다.','A held breath before the key moment']];
function plan() {
  const r = read(s.snap.text), f = s.snap.fmt, K = k => r.pick[k].join(', '), E = k => r.pick[k].map(v => enOf(k, v) || ko(v)).join(', ');
  const sec = Math.min(120, Math.max(1, parseInt(fmtOf('sec', f)) || 12)), n = Math.min(parseInt(fmtOf('cuts', f)) || 3, sec, 12), q = sec / n | 0, left = sec % n;
  /* 장면 문장이 없으면 고른 것으로 장면을 만듭니다 */
  const etc = h => (r.etc[h] || []).join(', '), mix = (...v) => v.filter(Boolean).join(', ');
  const known = (EX.find(x => x[0] === r.scene) || [])[1];
  const ko0 = r.scene || mix(K('place'), etc('장소'), K('time'), K('who'), r.hero, etc('인물'), K('act')) || mix(K('genre'), K('mood')) || '고른 기법으로 보여 주는 한 장면';
  const en0 = r.scene ? known : mix(E('who'), ko(r.hero), ko(etc('인물')), E('act'), E('place'), ko(etc('장소')), E('time')) || (mix(E('genre'), E('mood')) ? 'One short moment that shows ' + mix(E('genre'), E('mood')) : 'One simple, natural moment with a clear subject');
  r.story = en0 || ko(ko0);
  const peak = n < 2 ? 0 : n === 2 ? 1 : n - 2, S = r.scene.split(/(?<=[.!?])\s+/).filter(Boolean), many = n > 1 && S.length >= n;
  const where = [K('place'), K('time')].filter(Boolean).join(', '), whereEn = [E('place'), E('time')].filter(Boolean).join(', ');
  const auto = i => {
    if (many) return [S.slice(Math.floor(i * S.length / n), Math.floor((i + 1) * S.length / n)).join(' ')];
    if (i === peak) return [ko0, en0];
    if (i === 0) return where || K('weather') ? [[where, K('weather')].filter(Boolean).map(x => x + '.').join(' '), 'Establish the place before anything happens: ' + [whereEn, E('weather')].filter(Boolean).join(', ')]
      : ['아직 아무 일도 일어나지 않은 처음 모습.', 'An establishing view of the same scene, just before it happens'];
    if (i === n - 1) return K('mood') ? [`여운이 남는다. ${K('mood')}.`, 'The moment has passed; hold on what is left behind with a lingering feeling of ' + E('mood')] : ['조용히 여운이 남는다.', 'The moment has passed; hold quietly on what is left behind'];
    return MID[(i - 1) % 4];
  };
  return Array.from({length:n}, (_, i) => {
    const a = auto(i), own = s.txt[i] != null && s.txt[i].trim() !== '';
    return {i, n, r, E, total:sec, sec:q + (i < left ? 1 : 0), ratio:fmtOf('ratio', f), kind:s.snap.kind, hot:i === peak, ko:own ? s.txt[i] : a[0], en:own ? null : a[1],
      name:i === peak ? '고조' : i === 0 ? '도입' : i === n - 1 ? '여운' : '전개',
      size:s.cs[i] != null ? s.cs[i] : r.pick.size[0] || '', move:s.cm[i] != null ? s.cm[i] : r.pick.move[0] || '', angle:s.ca[i] != null ? s.ca[i] : r.pick.angle[0] || ''};
  });
}
/* 콘티 그림: 고른 거리만큼 당겨 보이고, 고른 움직임대로 천천히 움직임 (분위기 참고용) */
const NEAR = {'아주 멀리':1, 멀리:1.06, 온몸:1.16, '무릎 위':1.3, '허리 위':1.5, '가슴 위':1.75, 얼굴:2.1, '눈이나 손끝':2.6, '두 사람 함께':1.35, 어깨너머로:1.6, 물건만:2.3};
const GO = {'천천히 다가가기':'in', '빠르게 다가가기':'in', '뒤에서 따라가기':'in', '천천히 멀어지기':'out', '앞에서 이끌기':'out', '옆으로 따라가기':'pan', '한 바퀴 돌기':'pan', '좌우로 둘러보기':'pan', '휙 돌리기':'pan', '위로 훑기':'up', '위로 떠오르기':'up', '아래로 훑기':'down', '손에 들고 흔들리게':'hand'};
/* 컷마다 다르게: 누를 때만 컷의 거리와 움직임을 나눠 줌. 고른 값은 컷에 그대로 보임 */
const OUT = ['편의점 앞','좁은 골목','버스 정류장','옥상','한강 공원','시장','바닷가','숲속','시골 마을','궁궐 마당','폐건물']; /* 드론은 바깥 장소에서만 */
const VARY = out => ({도입:[out ? ['아주 멀리','천천히 다가가기','하늘에서'] : ['멀리','천천히 다가가기','위에서 아래로']], 전개:[['온몸','옆으로 따라가기','바닥에서'],['허리 위','뒤에서 따라가기','뒤에서'],['무릎 위','손에 들고 흔들리게','비스듬히']], 고조:[['가슴 위','한 바퀴 돌기','눈높이']], 여운:[out ? ['멀리','위로 떠오르기','하늘에서'] : ['얼굴','천천히 멀어지기','눈높이']]});
const varied = () => [s.cs, s.cm, s.ca].some(o => Object.keys(o).length);
$('vary').onclick = () => {
  const on = varied(); s.cs = {}; s.cm = {}; s.ca = {}; s.auto = !on;
  if (!on) { let k = 0; const C = plan(), V = VARY(OUT.includes(C[0].r.pick.place[0])); C.forEach(c => { const a = V[c.name], [x, y, z] = a[c.name === '전개' ? k++ % a.length : 0]; s.cs[c.i] = x; s.cm[c.i] = y; s.ca[c.i] = z; }); }
  draw(); stale(); save();
};
function draw() {
  const C = plan(), {r, kind} = C[0], [a, b] = C[0].ratio.split(':').map(Number), light = r.pick.light.join(' ');
  $('bt').textContent = r.scene || '전체 콘티';
  $('vary').hidden = C.length < 2; $('vary').textContent = varied() ? '컷 카메라 처음대로' : '컷마다 카메라 다르게';
  $('meta').textContent = `${C[0].ratio}, ${C[0].total}초, ${C.length}컷`; let from = 0;
  $('sum').textContent = [kind === 'ani' ? '애니메이션' : '실사 영상', ...[kind === 'ani' ? 'ani' : 'look','genre','who','mood','light','tone'].map(k => r.pick[k].join(', '))].filter(Boolean).join(' / ');
  const tint = (TINT.find(t => t[0].test(light)) || [0, '#f3efe2'])[1], pic = kind === 'live' && r.pick.place[0] === '바닷가' ? 'beach' : picOf(r);
  $('cuts').replaceChildren(...C.map(c => {
    const d = el('div', 'cut'), p = el('div', 'pic'), x = el('div', 'tx'), t = el('textarea', c.hot ? 'hot' : ''), w = el('div');
    const look = () => { const z = s.cs[c.i] != null ? s.cs[c.i] : c.size, m = s.cm[c.i] != null ? s.cm[c.i] : c.move; p.style.setProperty('--z', NEAR[z] || [1,1.28,1.6,1.15][c.i % 4]); p.dataset.go = GO[m] || ''; };
    p.style.setProperty('--r', `${a}/${b}`); p.style.setProperty('--t', Math.max(3, c.sec) + 's');
    p.innerHTML = `<img src="${art(pic, kind)}" alt=""><i style="background:${tint}"></i><b>${c.i + 1}</b><span>${from}~${from += c.sec}초</span>`; look();
    t.value = c.ko; t.rows = 2; t.id = 'cut' + c.i; t.maxLength = 300; t.setAttribute('aria-label', `${c.i + 1}컷 설명`);
    t.oninput = () => { s.txt[c.i] = t.value; stale(); save(); };
    const sel = (k, v, o, none) => {
      const e = el('select'); e.id = k + c.i; e.setAttribute('aria-label', `${c.i + 1}컷, ${BY[k].n}`); e.add(new Option(none, '', false, !v));
      [...new Set([v, ...BY[k].o.map(z => z[0]), ...(s.own[k] || [])])].filter(Boolean).forEach(z => e.add(new Option(TERM[z] ? `${z} (${TERM[z]})` : z, z, false, z === v)));
      e.onchange = () => { s[o][c.i] = e.value; s.auto = false; look(); $('vary').textContent = '컷 카메라 처음대로'; stale(); save(); }; return e;
    };
    w.append(sel('size', c.size, 'cs', '거리 정하지 않음'), sel('angle', c.angle, 'ca', '각도 정하지 않음'), sel('move', c.move, 'cm', '움직임 정하지 않음'));
    x.append(el('b', '', c.name), t, w);
    d.append(p, x); return d;
  }));
  $('cuts').dataset.wide = a / b > 1.2 ? 1 : ''; $('cuts').style.setProperty('--n', C.length === 4 && a / b > 1.2 ? 2 : Math.min(C.length, 4));
  stale(true);
}
function stale(quiet) {
  run++; $('make').disabled = false; if (!quiet) ahead(900);
  if (!$('out').childElementCount) return;
  $('out').replaceChildren(); $('msg').textContent = quiet ? '' : '컷이 바뀌었어요. 프롬프트를 다시 만들어 주세요.';
}

/* 프롬프트 */
const hasKo = t => /[가-힣]/.test(t);
function prompt(c) {
  const L = [], {r, E} = c, ani = c.kind === 'ani', etc = h => ko((r.etc[h] || []).join(', '));
  const add = (h, ...v) => { v = v.filter(Boolean).join(', '); if (v) L.push(h + ': ' + v + '.'); };
  const still = c.move === '가만히', size = c.size ? enOf('size', c.size) || ko(c.size) : '';
  if (c.move) L.push('Camera movement: ' + (c.move === '위로 떠오르기' && c.angle === '하늘에서' ? 'The drone rises steadily and pulls away, starting just above the subject and ending very high, until the subject is tiny in the landscape' : MOVE[c.move] || 'The camera moves like this: ' + ko(c.move)) + '.');
  add('Shot', c.n > 1 ? `${c.i + 1} of ${c.n}` : '', c.sec + (c.sec === 1 ? ' second' : ' seconds'), c.ratio + ' frame', E(ani ? 'ani' : 'look') || (ani ? '2D animation' : 'photorealistic live-action'));
  add('Action', (c.en || ko(c.ko.replace(/[.\s]+$/, ''))), c.hot && r.scene && !EX.some(x => x[0] === r.scene) ? E('act') : '');
  if (c.n > 1 && !c.hot) add('Story context', r.story.replace(/[.\s]+(⟧?)$/, '$1'));
  add('Subject', E('who'), ko(r.hero), etc('인물'));
  add('Setting', E('place'), E('time'), E('weather'), E('era'), etc('장소'));
  add('Framing', size + (size && c.move && !still ? ' at the start' : ''), c.angle ? enOf('angle', c.angle) || ko(c.angle) : '', E('lens'), etc('카메라'));
  add('Light and color', E('light'), E('tone'), etc('빛'));
  add('Genre', E('genre'), etc('장르')); add('Mood', E('mood'));
  add('Sound', E('sound'), E('music'), etc('소리'));
  if (c.hot && r.say) L.push(`Dialogue, spoken in Korean with lips in sync: "${r.say.replace(/"/g, '')}"`);
  if (c.n > 1) L.push(ani ? 'Continuity: keep the same character design, line style, clothes, place, buildings and color palette in every shot.' : 'Continuity: keep the same face, hair, clothes, place, buildings and color grade in every shot.');
  if (c.move && !still) L.push('Important: the camera movement described in the first line must be clearly visible from the first second to the last. Do not use a static camera.');
  L.push('Avoid: ' + (ani ? 'photorealistic live-action look, ' : 'cartoon or animated look, ') + 'on-screen text, subtitles, watermarks, readable signs, logos or brand names, distorted hands or faces, extra fingers.');
  return L.join('\n');
}
async function copy(t, b) {
  let ok = true;
  try { await navigator.clipboard.writeText(t); } catch {
    const a = el('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove();
  }
  const o = b.dataset.o || (b.dataset.o = b.textContent);
  b.textContent = ok ? '복사했어요' : '복사가 막혔어요'; setTimeout(() => b.textContent = o, 1500);
}
/* 직접 쓴 한국어는 ⟦ ⟧로 표시해 두었다가 영어로 바꿉니다 */
const ko = x => x && hasKo(x) ? `⟦${x}⟧` : x;
const DONE = new Map();
const unHtml = t => { const a = el('textarea'); a.innerHTML = t.replace(/</g, '&lt;'); return a.value; };
const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('시간 초과')), ms))]);
async function byBrowser(list, wait) {
  if (!('Translator' in self)) throw new Error('없음');
  const o = {sourceLanguage:'ko', targetLanguage:'en'}, a = await Translator.availability(o);
  if (a === 'unavailable' || (!wait && a !== 'available')) throw new Error('준비 안 됨');
  const t = await limit(Translator.create(o), wait ? 90000 : 8000), r = [];
  for (const x of list) r.push(await limit(t.translate(x), 15000));
  return r;
}
async function byWeb(list) {
  const one = async x => {
    const r = await limit(fetch('https://api.mymemory.translated.net/get?langpair=ko|en&q=' + encodeURIComponent(x)), 12000), j = await r.json(), t = j.responseData && j.responseData.translatedText;
    if (+j.responseStatus !== 200 || !t || /MYMEMORY WARNING/i.test(t)) throw new Error('번역 실패');
    return unHtml(t);
  };
  const r = [];
  for (const x of list) { /* 한 번에 보낼 수 있는 길이로 나눔 */
    const bits = []; let b = '';
    x.split(/(?<=[.!?,])\s+/).flatMap(p => p.match(/[\s\S]{1,140}/g) || []).forEach(p => { if (b && (b + ' ' + p).length > 140) { bits.push(b); b = p; } else b = b ? b + ' ' + p : p; });
    if (b) bits.push(b);
    r.push((await Promise.all(bits.map(one))).join(' '));
  }
  return r;
}
let line_up = Promise.resolve(), later = 0;
const english = P => line_up = line_up.then(() => toEnglish(P));
/* 콘티 화면이 열리거나 컷을 고치면 미리 번역해 두어 버튼을 누를 때 기다리지 않게 함 */
function ahead(ms) { clearTimeout(later); later = setTimeout(() => { if (!$('board').hidden && s.snap) english(plan().map(prompt)); }, ms); }
async function toEnglish(P) {
  const all = [...new Set(P.flatMap(p => [...p.matchAll(/⟦([^⟧]*)⟧/g)].map(m => m[1])))], list = all.filter(x => !DONE.has(x));
  if (list.length) {
    let r = null;
    for (const f of [() => byBrowser(list), () => byWeb(list), () => byBrowser(list, true)]) { try { r = await f(); if (r.some(x => !x || hasKo(x))) r = null; } catch { r = null; } if (r) break; }
    if (r) list.forEach((x, i) => DONE.set(x, r[i].trim().replace(/[.\s]+$/, '')));
  }
  return P.map(p => p.replace(/⟦([^⟧]*)⟧/g, (_, x) => DONE.get(x) || x));
}
let run = 0;
$('make').onclick = async () => {
  const me = ++run, raw = plan().map(prompt), o = $('out');
  o.replaceChildren(); $('msg').textContent = raw.some(p => p.includes('⟦')) ? '영어로 옮기고 있어요.' : ''; $('make').disabled = true;
  const P = await english(raw); if (me !== run) return; $('make').disabled = false; $('msg').textContent = '';
  const C0 = plan(), all = (P.length > 1 ? `One ${C0[0].total}-second video made of ${P.length} shots, cut in this order. The same person, clothes and place continue through every shot.\n\n` : '') + P.map((p, i) => `[${i + 1}]\n${p}`).join('\n\n');
  if (P.some(p => hasKo(p.replace(/^Dialogue.*$/m, '')))) $('msg').textContent = '지금 번역이 안 돼서 한국어가 남았어요. 인터넷을 확인하고 다시 눌러 주세요.';
  const acts = el('div', 'acts'), b1 = el('button', '', '전체 복사'); b1.onclick = () => copy(all, b1); acts.append(b1);
  if (P.length > 1) o.append(el('p', 'hint', '여러 컷을 한 번에 만드는 영상 AI에는 전체 복사를 쓰세요. 인물과 장소가 이어져요. 그렇지 않은 AI에는 한 컷씩 넣으세요. 이때는 컷마다 얼굴이나 옷이 달라질 수 있어요.'));
  if (P.some(p => /^Dialogue/m.test(p))) o.append(el('p', 'hint', '대사는 인물이 한국어로 말하도록 한국어 그대로 넣었어요.'));
  o.append(acts);
  P.forEach((p, i) => {
    const d = el('div', 'pr'), f = el('details'), b = el('button', '', '복사'); b.onclick = () => copy(p, b); b.setAttribute('aria-label', `${i + 1}컷 프롬프트 복사`);
    f.open = !i; f.append(el('summary', '', `${i + 1}컷 프롬프트`), el('pre', '', p)); d.append(f, b); o.append(d);
  });
};
$('build').onclick = () => { if (!moved() || build()) location.hash = 'board'; };
$('back').onclick = () => { location.hash = 'work'; };

/* 누르기와 직접 쓰기 */
/* 휴대폰에서는 원고지가 기법 아래에 있어 가려질 수 있으니, 아래 버튼 위에 잠깐 알려 줌 */
let tell = 0;
function told(k, v, on) {
  if (innerWidth > 1000) return; const n = $('need'); n.className = 'ok'; n.textContent = `원고지 ${HEAD[tabOf(k)]} 줄에${on ? ' 적었어요' : '서 지웠어요'}: ${label(v)}`;
  clearTimeout(tell); tell = setTimeout(() => { n.textContent = ''; }, 2500);
}
/* 방금 적힌 줄이 보이게 */
function toLine(k) {
  let p = 0; for (const l of line.value.split('\n')) { if (headAt(l) === tabOf(k)) break; p += l.length + 1; }
  const e = $('cells').children[Math.min(place[Math.min(p, line.value.length)], $('cells').children.length - 1)], w = $('roll');
  if (e && w) w.scrollTop = Math.max(0, e.offsetTop - w.clientHeight / 2);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-k]'), t = e.target.closest('[data-t]'), w = e.target.closest('[data-kind]');
  if (w && s.kind !== w.dataset.kind) {
    s.kind = w.dataset.kind; s.tab = 0; let x = line.value; const gone = s.kind === 'ani' ? 'look' : 'ani';
    read(x).pick[gone].forEach(v => x = toggle(x, gone, v, false));
    kinds(); tabs(); panel(); write(x); document.querySelector(`[data-kind=${s.kind}]`).focus({preventScroll:true});
  }
  if (t) { s.tab = +t.dataset.t; tabs(); panel(); $('panel').scrollTop = 0; save(); $('tab' + s.tab).focus({preventScroll:true}); }
  if (b) {
    const {k, v} = b.dataset;
    if (FORMAT.includes(k)) { s.fmt = {...s.fmt, [k]:v}; fresh(); save(); return; }
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (write(toggle(line.value, k, v, on))) { toLine(k); told(k, v, on); }
    if (!on && (s.own[k] || []).includes(v)) { s.own[k] = s.own[k].filter(x => x !== v); b.remove(); save(); }
  }
});
$('panel').addEventListener('submit', e => {
  e.preventDefault();
  const k = e.target.dataset.own, i = e.target.querySelector('input'), g = BY[k];
  let v = i.value.trim().replace(/\s*,\s*/g, ' '); if (!v) return;
  const bad = m => { i.setCustomValidity(m); i.reportValidity(); i.oninput = () => i.setCustomValidity(''); };
  if (k === 'ratio') {
    const m = v.match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
    if (!m || !+m[1] || !+m[2] || m[1] / m[2] > 4 || m[2] / m[1] > 4) return bad('2:3처럼 적어 주세요.');
    v = +m[1] + ':' + +m[2];
  }
  if (k === 'sec' || k === 'cuts') {
    const n = parseInt(v), mx = k === 'sec' ? 120 : 12;
    if (!(n >= 1 && n <= mx)) return bad(`1부터 ${mx} 사이 숫자를 적어 주세요.`);
    v = n + (k === 'sec' ? '초' : '컷');
  }
  if (!g.o.some(o => o[0] === v)) s.own[k] = [...new Set([...(s.own[k] || []), v])];
  if (FORMAT.includes(k)) { s.fmt = {...s.fmt, [k]:v}; panel(); fresh(); save(); }
  else { const r = read(line.value); if (r.pick[k].includes(v) || write(toggle(line.value, k, v, true))) { panel(); toLine(k); told(k, v, true); } }
  $('own-' + k).focus({preventScroll:true});
});

/* 예시는 장면 문장만 바꾸고, 고른 항목 줄은 그대로 둡니다 */
let ph = Math.max(0, EX.findIndex(x => x[0] === read(s.text).scene));
const heads = t => t.split('\n').filter(l => headAt(l) > -1);
$('ex').onclick = () => { ph = (ph + 1) % EX.length; write([EX[ph][0], ...heads(line.value)].join('\n')); };
$('dice').onclick = () => {
  if (heads(line.value).length && !confirm('원고지를 모두 지우고 새로 뽑을까요?')) return;
  ph = Math.random() * EX.length | 0; const x = EX[ph]; let t = x[0];
  [['genre', x[2]], [s.kind === 'ani' ? 'ani' : 'look'], ['mood', x[7]], ['light', x[8]], ['tone'], ['size'], ['angle'], ['move'], ['lens'], ['sound', x[9]], ['music']].forEach(([k, v]) => t = toggle(t, k, v || rnd(BY[k].o)[0], true));
  write(t);
};
$('wipe').onclick = () => { write(''); line.focus({preventScroll:true}); cells(); };
$('reset').onclick = () => { if (!confirm('쓴 내용과 고른 것을 모두 지울까요?')) return; s = base(); ph = 0; line.value = s.text; kinds(); tabs(); panel(); cells(); fresh(); save(); $('out').replaceChildren(); $('msg').textContent = ''; };

/* 원고지도 보통 글상자처럼: 누르면 커서, 끌면 선택, 두 번 누르면 낱말, 세 번 누르면 전체 */
let from = null, composing = false;
line.addEventListener('compositionstart', () => composing = true);
line.addEventListener('compositionend', () => composing = false);
function spot(e) {
  const c = document.elementFromPoint(e.clientX, e.clientY), p = c && c.closest('#cells i');
  if (!p) return null;
  const b = p.getBoundingClientRect();
  return Math.min(line.value.length, +p.dataset.p + (!p.dataset.x && e.clientX > b.left + b.width / 2 ? 1 : 0));
}
$('won').addEventListener('mousedown', e => {
  if (e.button || e.target === $('roll')) return;
  e.preventDefault();
  const k = spot(e), v = line.value;
  if (composing) line.blur();
  line.focus({preventScroll:true});
  if (e.detail === 2 && k != null) {
    const p = Math.min(+e.target.dataset.p || 0, v.length), stop = c => !c || /[\s,]/.test(c); let a = p, b = p;
    while (a > 0 && !stop(v[a - 1])) a--; while (b < v.length && !stop(v[b])) b++;
    line.setSelectionRange(a, b); from = null;
  } else if (e.detail > 2) { line.select(); from = null; }
  else { const at = k == null ? v.length : k; from = e.shiftKey ? line.selectionStart : at; line.setSelectionRange(Math.min(from, at), Math.max(from, at)); }
  cells();
});
addEventListener('mousemove', e => {
  if (from == null) return; if (!(e.buttons & 1)) { from = null; return; }
  const k = spot(e); if (k != null) { line.setSelectionRange(Math.min(from, k), Math.max(from, k)); cells(); }
});
addEventListener('mouseup', () => from = null);
line.addEventListener('keydown', e => {
  if (e.isComposing || e.shiftKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault(); const want = place[line.selectionStart] + (e.key === 'ArrowUp' ? -cols() : cols());
  const z = want < 0 ? 0 : owner[want] == null ? line.value.length : owner[want]; line.setSelectionRange(z, z); cells(true);
});
document.addEventListener('selectionchange', () => { if (document.activeElement === line) cells(); });
line.addEventListener('input', () => { changed(); cells(true); });
['focus','blur'].forEach(k => line.addEventListener(k, () => cells()));
addEventListener('resize', () => cells());

/* 인트로: 영사기가 돌고 있고, 누르면 음악과 함께 시작합니다 (브라우저는 누르기 전에 소리를 막습니다) */
const intro = $('intro'), cel = $('cel'), film = $('film'), song = $('song'), whir = $('whir'), tak = $('tak'); let T = [], A = [], fade = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const roll = () => { if (!calm) film.play().catch(() => {}); };
let mute = false; try { mute = localStorage.getItem('hanjul.mute') === '1'; } catch {}
function sound() { song.muted = whir.muted = tak.muted = mute; $('mute').textContent = mute ? '소리 켜기' : '소리 끄기'; $('mute').setAttribute('aria-pressed', mute); $('mute2').textContent = $('mute').textContent; }
$('mute2').onclick = $('mute').onclick = () => { mute = !mute; try { localStorage.setItem('hanjul.mute', mute ? '1' : '0'); } catch {} sound(); };
/* 필름 띠. 순서: 빈 칸 둘, 장면 다섯, 빈 칸 둘. 숫자는 사진에서 보여 줄 높이 */
const REEL = [0, 0, ['human', 38], ['comedy', 22], ['fantasy', 30], ['sageuk', 62], ['romance', 34], 0, 0], LAST = 6, RUN = 5200;
cel.innerHTML = REEL.map((x, i) => `<div>${x ? `<img src="photo/${x[0]}.jpg" alt="" style="object-position:50% ${x[1]}%">` : ''}<small>YUNASLAB ${i + 21}</small></div>`).join('');
function reel() {
  const w = cel.children[0].offsetWidth, h = cel.offsetHeight - 108, at = i => -(i + .5) * w;
  const s = Math.max(innerWidth / (w - 26), innerHeight / h) * 1.2, zoom = 1200 * (1 - 1 / s);
  const go = (z, a, b, i) => `translateZ(${z}px) rotateZ(${a}deg) rotateY(${b}deg) translateX(${at(i)}px)`, run = (e, k, o) => A.push(e.animate(k, {duration:RUN, fill:'both', ...o}));
  run(cel, [
    {transform:go(-160, -9, 40, .6), offset:0},
    {transform:go(-120, -7, 32, 5), offset:.60, easing:'cubic-bezier(.2,.55,.35,1)'},
    {transform:go(40, 0, 0, LAST), offset:.79, easing:'cubic-bezier(.5,0,.6,.75)'},
    {transform:go(zoom, 0, 0, LAST), offset:1}]);
  /* 칸이 가운데로 올 때 장면이 앞에서 날아와 칸 안에 맺힘 */
  REEL.forEach((x, i) => { if (!x) return;
    const mid = i === LAST ? .74 : (i - .6) / 4.4 * .60, img = cel.children[i].querySelector('img');
    run(img, [{opacity:0, transform:'translateZ(420px) scale(1.25)', filter:'blur(14px) brightness(2.6)'}, {opacity:.85, offset:.45}, {opacity:1, transform:'none', filter:'blur(0) brightness(1.25)'}], {duration:620, delay:Math.max(0, mid * RUN - 560), easing:'cubic-bezier(.2,.7,.25,1)'});
  });
  const [la, lb] = intro.querySelectorAll('.leak');
  run(la, [{opacity:.2, transform:'translateX(8%)'}, {opacity:.95, offset:.35}, {opacity:.45, offset:.6}, {opacity:.8, transform:'translateX(-10%)'}]);
  run(lb, [{opacity:0, transform:'translateX(40%)'}, {opacity:.8, offset:.3}, {opacity:.15, offset:.55}, {opacity:.6, offset:.78}, {opacity:0, transform:'translateX(-45%)'}]);
  run(intro.querySelector('.glow'), [{opacity:.9}, {opacity:0, offset:.07}, {opacity:0, offset:.95}, {opacity:1}]);
}

/* 입장: 문이 열리고 객석을 지나 막이 열리면, 스크린이 배경 영상과 똑같은 자리까지 커져 그대로 이어짐 */
const IN = 2800, WALK = 4150; /* IN은 index.html의 --in과 같은 값 */
function enter() {
  const q = x => $('hall').querySelector(x), W = innerWidth, H = innerHeight, b = q('.scr').getBoundingClientRect();
  const c = Math.max(W / 1600, H / 896), k = 1600 * c / b.width, full = `translate(${W - 1600 * c - b.left * k}px,${(H - 896 * c) / 2 - b.top * k}px) scale(${k})`;
  const far = z => `translate(${W * (1 - z) / 2}px,${H * (1 - z) * .43}px) scale(${z})`;
  const run = (x, from, to, f, easing = 'ease-in-out') => A.push((typeof x === 'string' ? q(x) : x).animate(f, {delay:from, duration:to - from, fill:'both', easing}));
  run($('hall'), 380, 640, [{opacity:0}, {opacity:1}], 'linear');
  run('.doors', 640, 2150, [{transform:'scale(1)'}, {transform:'scale(1.75)'}], 'cubic-bezier(.5,0,.8,.6)');
  run('.door.l', 900, 2050, [{transform:'none'}, {transform:'rotateY(100deg)'}], 'cubic-bezier(.5,0,.3,1)');
  run('.door.r', 900, 2050, [{transform:'none'}, {transform:'rotateY(-100deg)'}], 'cubic-bezier(.5,0,.3,1)');
  run('.sign', 1000, 1500, [{opacity:1}, {opacity:0}], 'linear');
  run('.gap', 900, 2300, [{opacity:0}, {opacity:1, offset:.3}, {opacity:0}]);
  run('.house', 900, WALK - 250, [{transform:far(.8)}, {transform:far(1.12), offset:.6, easing:'cubic-bezier(.6,0,.45,1)'}, {transform:full}], 'linear');
  run('.seats', 900, WALK - 550, [{transform:'scale(.86)'}, {transform:'translateY(18%) scale(1.25)', offset:.6, easing:'ease-in'}, {transform:'translateY(150%) scale(2.6)'}], 'linear');
  ['.lamp.l', '.lamp.r'].forEach(x => run(x, 1700, 2600, [{opacity:1}, {opacity:.12}]));
  run('.drape.l', 2000, 3150, [{transform:'scaleX(1)'}, {transform:'scaleX(.1)'}]);
  run('.drape.r', 2000, 3150, [{transform:'scaleX(1)'}, {transform:'scaleX(.1)'}]);
  run('.scr img', 2150, 2900, [{opacity:.1, filter:'brightness(.5)'}, {opacity:.8, filter:'brightness(1.5)', offset:.3}, {opacity:.45, filter:'brightness(.8)', offset:.42}, {opacity:1, filter:'brightness(1)'}], 'linear');
  run('.beam', 2150, 3700, [{opacity:0}, {opacity:1, offset:.25}, {opacity:.8, offset:.7}, {opacity:0}], 'linear');
  const out = $('hall').animate([{opacity:1}, {opacity:0}], {delay:WALK - 250, duration:350, fill:'forwards'}); A.push(out);
}

/* 작업 화면으로 들어가면 영사기 소리만 줄이고, 음악은 끝까지 나오게 둠 */
/* 아이폰은 웹에서 소리 크기를 바꿀 수 없어서, 처음부터 작은 영사기 소리를 쓰고 정해진 시간 뒤에 끔 */
whir.volume = .5; const fixedVolume = whir.volume !== .5; if (fixedVolume) whir.src = 'film/projector-low.wav';
function hush() { clearInterval(fade); let n = 12; fade = setInterval(() => { whir.volume = Math.max(0, whir.volume - .02); if (!--n || !whir.volume) { clearInterval(fade); whir.pause(); } }, 60); }
const playing = () => { $('mute2').hidden = song.paused || song.ended; };
['play','pause','ended'].forEach(k => song.addEventListener(k, playing));
song.addEventListener('ended', hush);
/* 영사기 소리: 허용되면 바로, 아니면 상영 시작을 누를 때부터 */
function clack() { clearInterval(fade); whir.volume = .8; whir.play().catch(() => {}); }
function gate() { song.pause(); clack(); T.forEach(clearTimeout); T = []; $('typed').textContent = ''; intro.hidden = false; document.body.style.overflow = 'hidden'; intro.className = 'gate'; roll(); $('start').focus({preventScroll:true}); A.forEach(a => a.cancel()); A = []; }
function end() { A.forEach(a => a.cancel()); A = []; if (song.paused && !intro.hidden && intro.className === 'play') { song.play().catch(() => {}); whir.volume = .22; } T.forEach(clearTimeout); T = []; intro.className = 'done'; $('typed').textContent = ''; }
function play() {
  T.forEach(clearTimeout); T = []; A.forEach(a => a.cancel()); A = [];
  clack(); roll(); song.pause(); song.currentTime = 0; song.volume = 1;
  const music = () => { song.play().catch(() => {}); whir.volume = .22; };
  if (calm) { music(); return end(); }
  intro.className = ''; void intro.offsetWidth; intro.className = 'play'; const m = '한 줄이면, 한 장면.', D = 1500 + IN; enter();
  /* 영사기와 음악이 함께 시작. 영사기 소리는 곧 뒤로 물러남 */
  song.play().catch(() => {}); whir.volume = .12;
  /* 문밖에서는 작게, 들어가면 크게 */
  for (let i = 1; i <= 19; i++) T.push(setTimeout(() => whir.volume = .12 + i * .02, 900 + i * 70));
  /* 휴대폰은 누른 순간에 한 번 틀어 둔 소리만 나중에 낼 수 있음 */
  tak.muted = true; tak.play().then(() => { tak.pause(); tak.currentTime = 0; tak.muted = mute; }).catch(() => { tak.muted = mute; });
  for (let i = 1; i <= 14; i++) T.push(setTimeout(() => whir.volume = .5 - i * .02, IN + 500 + i * 100));
  for (let i = 0; i <= m.length; i++) T.push(setTimeout(() => $('typed').textContent = m.slice(0, i), D + 200 + i * 95));
  T.push(setTimeout(reel, D + 3400));
  T.push(setTimeout(() => { tak.currentTime = 0; tak.play().catch(() => {}); }, 4000 + IN));
  T.push(setTimeout(() => { end(); intro.classList.add('lit'); }, D + 3400 + RUN - 30));
}
$('start').onclick = play; $('skip').onclick = end; 
/* 다시 보기: 나오던 음악과 장면을 모두 멈추고 맨 처음부터 바로 상영 */
$('again').onclick = () => { gate(); play(); };
$('go').onclick = () => { hush(); intro.hidden = true; document.body.style.overflow = ''; scrollTo(0, 0); if (innerWidth > 1000) line.focus({preventScroll:true}); cells(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !intro.hidden && intro.className === 'play') end(); });
$('today').textContent = new Date().toLocaleDateString('sv-SE').replace(/-/g, '.');
sound(); roll();

kinds(); tabs(); panel(); cells();
if (s.snap) draw();
view();
if (location.hash === '#work' || location.hash === '#board') intro.hidden = true; else if (location.hash === '#cover') { gate(); end(); } else gate();
}
