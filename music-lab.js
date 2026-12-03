/* 12/3 AI 음악 감상실 — 턴테이블
   - LP판이 천천히 돈다. 플레이리스트에 마우스를 올리면 라벨이 그 커버로 바뀌고 톤암이 내려오며 빨라진다.
   - LP판을 손(마우스·손가락)으로 돌리면 한 칸(STEP도)마다 다음/이전 플레이리스트로 넘어간다 → "이 플레이리스트 듣기"로 들어감.
   - ‹ › 버튼으로도 넘길 수 있다. 목록의 해당 줄도 함께 밝아진다.
   (톤암 직접 조작은 12/3 사용자 판단으로 뺌 — 장식으로만 움직임)
   페이지를 떠나면 멈춘다. 동작 줄이기 설정이면 회전하지 않는다. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IDLE = 10, PLAY = 120, STEP = 50;            // deg/s idle, deg/s playing, degrees of hand-turn per playlist

  function mount(page) {
    page.dataset.mu = 1;
    const ac = new AbortController(), signal = ac.signal;
    const deck = page.querySelector('.mu-deck'), vinyl = page.querySelector('.mu-vinyl'), disc = page.querySelector('.mu-disc');
    const label = page.querySelector('.mu-label img'), now = page.querySelector('.mu-now strong'), go = page.querySelector('.mu-go');
    const rows = [...page.querySelectorAll('.mu-row[data-cover]')];
    let angle = 0, speed = IDLE, target = IDLE, drag = null, shown = null, sel = -1, hover = null;

    function show(row, spin) {
      deck.classList.toggle('on', !!spin); target = spin ? PLAY : IDLE;
      if (!row || row === shown) return;
      shown = row;
      if (label.getAttribute('src') !== row.dataset.cover) {
        disc.classList.remove('swap'); void disc.offsetWidth; disc.classList.add('swap');
        setTimeout(() => { label.src = row.dataset.cover; deck.style.setProperty('--cover', `url('${row.dataset.cover}')`); }, 180);
      }
      now.textContent = row.dataset.name; go.href = row.getAttribute('href');
      rows.forEach(r => r.classList.toggle('sel', r === row && sel >= 0));
    }
    const refresh = () => hover ? show(hover, true) : sel >= 0 ? show(rows[sel], true) : show(rows[0], false);
    function pick(i) { sel = ((i % rows.length) + rows.length) % rows.length; shown = null; refresh(); }

    rows.forEach(r => {
      r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = r; refresh(); } }, { signal });
      r.addEventListener('focus', () => { hover = r; refresh(); }, { signal });
      r.addEventListener('blur', () => { hover = null; refresh(); }, { signal });
    });
    page.querySelector('.mu-list').addEventListener('pointerleave', () => { hover = null; refresh(); }, { signal });
    page.querySelectorAll('.mu-step').forEach(b => b.addEventListener('click', () => pick((sel < 0 ? 0 : sel) + +b.dataset.step), { signal }));

    // hand-turning the record: every STEP degrees moves to the next / previous playlist
    const ang = e => { const r = vinyl.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    vinyl.addEventListener('pointerdown', e => {
      drag = { a: ang(e), t: performance.now(), turned: 0, base: sel < 0 ? 0 : sel, moved: false };
      vinyl.setPointerCapture(e.pointerId); vinyl.classList.add('drag'); e.preventDefault();
    }, { signal });
    vinyl.addEventListener('pointermove', e => {
      if (!drag) return; const a = ang(e), t = performance.now();
      let d = a - drag.a; d = ((d + 540) % 360) - 180;
      angle += d; drag.turned += d; speed = d / Math.max(.008, (t - drag.t) / 1000); drag.a = a; drag.t = t;
      const n = Math.round(drag.turned / STEP);
      if (n !== 0 || drag.moved) { drag.moved = true; const i = drag.base + n; if ((((i % rows.length) + rows.length) % rows.length) !== sel) pick(i); }
    }, { signal });
    const end = () => { if (!drag) return; drag = null; vinyl.classList.remove('drag'); };
    vinyl.addEventListener('pointerup', end, { signal }); vinyl.addEventListener('pointercancel', end, { signal });

    refresh();
    let prev = performance.now();
    function loop(t) {
      if (!page.isConnected) { ac.abort(); return; }
      const dt = Math.min(.05, (t - prev) / 1000); prev = t;
      if (!drag && !reduce) { speed += (target - speed) * Math.min(1, dt * 2.2); angle += speed * dt; }
      disc.style.transform = `rotate(${angle % 360}deg)`;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function check() { const page = document.querySelector('#app > .page.music-ed'); if (page && !page.dataset.mu) mount(page); }
  new MutationObserver(check).observe(document.getElementById('app'), { childList: true });
  check();
})();
