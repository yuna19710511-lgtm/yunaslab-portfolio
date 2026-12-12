/* 12/3 새 HOME — AI Lab 히어로.
   1) 네온 파티클 포털: GPU 파티클(셰이더). 마우스가 움직이면 커서 둘레로 소용돌이, 멈추면 서서히 제자리.
   2) 큐브 코어: 유리 큐브 + 안쪽 빛나는 결정. 무중력처럼 둥실, 마우스 쪽으로 부드럽게 기울어짐(패럴랙스).
   3) 다이얼: 돌리면 작업(영상·앱·음악·홈페이지·만세력)이 바뀌고, 파티클·코어 색이 실시간으로 바뀜.
   Three.js는 HOME에 들어올 때만 불러오고, 다른 페이지로 가면 멈추고 정리한다. */
(() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
  /* 12/12 WORKS 번호와 통일: 01 AI VIDEO / 02 APP·PROGRAM / 03 WEB / 04 MANSE 만세력 / 05 RECIPE 요리앱 */
  const ITEMS = [
    { tag: 'AI VIDEO', name: 'AI 영상 제작', desc: '기획부터 생성·편집까지, AI로 만드는 영상', href: '#/works/video', color: '#b48cff' },
    { tag: 'APP · PROGRAM', name: '앱·프로그램 제작', desc: '일을 줄여 주는 웹앱과 업무 도구', href: '#/works/apps', color: '#5ee1ff' },
    { tag: 'WEB', name: '홈페이지 제작', desc: '브랜드를 담은 반응형 홈페이지', href: '#/works/web/sdhaus', color: '#ffc46b' },
    { tag: 'MANSE', name: '만세력', desc: '생년월일로 보는 사주 만세력 앱', href: '#/works/manse/app', color: '#7dffb0' },
    { tag: 'RECIPE', name: '요리앱 · 냉장고 털기 AI', desc: '냉장고 재료로 요리를 찾아 주는 웹앱', href: '#/works/recipe/app', color: '#ff7ad9' },
  ];
  const STEP = 360 / ITEMS.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let threeP = null;

  /* ---------- dial (works without WebGL) ---------- */
  function setupDial(root, onChange, signal) {
    const dial = root.querySelector('.lab-dial'), svg = dial.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, r1 = i % 12 === 0 ? 78 : 84, r2 = 90;
      ticks += `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * r2}" y2="${100 - Math.cos(a) * r2}" class="${i % 12 === 0 ? 'big' : ''}"/>`;
    }
    const dots = ITEMS.map((it, i) => {
      const a = i * STEP * Math.PI / 180;
      return `<circle class="stop" data-i="${i}" cx="${100 + Math.sin(a) * 66}" cy="${100 - Math.cos(a) * 66}" r="3.2" fill="${it.color}"/>`;
    }).join('');
    svg.innerHTML = `<circle cx="100" cy="100" r="94" class="ring"/>${ticks}${dots}
      <g class="knob"><circle cx="100" cy="100" r="48" class="knob-face"/><circle cx="100" cy="100" r="48" class="knob-glow"/>
      <line x1="100" y1="60" x2="100" y2="76" class="knob-mark"/></g>`;
    const knob = svg.querySelector('.knob');
    dial.setAttribute('aria-valuemin', 1); dial.setAttribute('aria-valuemax', ITEMS.length);

    let angle = 0, target = 0, drag = null, idx = -1;
    const norm = a => ((a % 360) + 360) % 360;
    const nearest = a => Math.round(norm(a) / STEP) % ITEMS.length;
    function select(i) {
      if (i === idx) return;
      idx = i; const it = ITEMS[i];
      dial.setAttribute('aria-valuenow', i + 1); dial.setAttribute('aria-valuetext', it.name);
      svg.querySelectorAll('.stop').forEach(s => s.classList.toggle('on', +s.dataset.i === i));
      onChange(i, it);
    }
    function pointerAngle(e) {
      const r = dial.getBoundingClientRect();
      return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
    }
    dial.addEventListener('pointerdown', e => {
      drag = { start: pointerAngle(e), base: angle }; dial.setPointerCapture(e.pointerId); dial.classList.add('drag'); e.preventDefault();
    }, { signal });
    dial.addEventListener('pointermove', e => {
      if (!drag) return;
      let d = pointerAngle(e) - drag.start; d = ((d + 540) % 360) - 180;
      angle = target = drag.base + d; drag.base = angle; drag.start = pointerAngle(e);
      select(nearest(angle));
    }, { signal });
    const end = () => { if (!drag) return; drag = null; dial.classList.remove('drag'); target = Math.round(angle / STEP) * STEP; };
    dial.addEventListener('pointerup', end, { signal }); dial.addEventListener('pointercancel', end, { signal });
    const step = s => { target = Math.round(target / STEP) * STEP + s * STEP; select(nearest(target)); };
    dial.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { step(1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { step(-1); e.preventDefault(); }
      else if (e.key === 'Enter') location.hash = ITEMS[idx].href;
    }, { signal });
    let wheelT = 0;
    dial.addEventListener('wheel', e => {
      e.preventDefault(); const now = performance.now(); if (now - wheelT < 220) return; wheelT = now; step(e.deltaY > 0 ? 1 : -1);
    }, { signal, passive: false });
    svg.querySelectorAll('.stop').forEach(s => s.addEventListener('click', () => {
      const i = +s.dataset.i, cur = nearest(target); let d = i - cur;
      if (d > ITEMS.length / 2) d -= ITEMS.length; if (d < -ITEMS.length / 2) d += ITEMS.length; step(d);
    }, { signal }));
    select(0);
    return function tick() {               // eases the knob toward its snap angle
      if (!drag) angle += (target - angle) * (reduce ? 1 : .16);
      knob.setAttribute('transform', `rotate(${angle} 100 100)`);
    };
  }

  /* ---------- WebGL scene ---------- */
  const VERT = `
    uniform float uTime, uPix, uSwirl; uniform vec2 uMouse; uniform vec3 uColor;
    attribute float aR, aA, aZ, aSeed, aSize;
    varying vec3 vCol; varying float vAlpha;
    void main(){
      float r = aR + sin(uTime * 0.22 + aSeed * 6.28) * 0.05;        // 12/12 천천히 숨쉬듯 부풀었다 가라앉음
      float spin = uTime * (0.016 + 0.05 / (0.8 + aR));               // 12/12 회전 속도 약 1/3: 느리고 고르게
      float a = aA + spin;
      vec3 p = vec3(cos(a) * r, sin(a) * r * 0.92, aZ);
      p.z += sin(uTime * 0.18 + aSeed * 6.28) * 0.06;                // 12/12 앞뒤로 아주 천천히 떠다님
      // cursor vortex: rotate around the cursor, stronger when close, only while the mouse moves (uSwirl)
      vec2 d = p.xy - uMouse; float dist = length(d);
      float f = exp(-dist * dist / 1.1) * uSwirl * (0.5 + aSeed * 0.5);   // 12/12 넓고 약하게
      float th = f * 0.9; float c = cos(th), s = sin(th);
      d = mat2(c, -s, s, c) * d; d *= 1.0 + f * 0.12;
      p.xy = uMouse + d; p.z += f * 0.15;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float tw = 0.68 + 0.32 * sin(uTime * (0.3 + aSeed * 0.55) + aSeed * 40.0);   // 12/12 느린 반짝임
      gl_PointSize = aSize * uPix * (1.0 + f * 0.5) * (5.2 / -mv.z);
      float ring = exp(-pow((r - 1.55) * 2.6, 2.0));
      vCol = mix(vec3(0.92, 0.9, 1.0), uColor, clamp(ring * 0.9 + aSeed * 0.35, 0.0, 1.0));
      vAlpha = tw * (0.55 + ring * 0.85) + f * 0.25;
    }`;
  const FRAG = `
    varying vec3 vCol; varying float vAlpha;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d); a *= a;
      gl_FragColor = vec4(vCol * (1.0 + a), a * vAlpha);
    }`;

  function makeScene(THREE, host, signal) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 50);
    camera.position.set(0, 0, 6);

    /* particles */
    const small = innerWidth < 720, N = small ? 20000 : 46000;   // 12/12 별 수 늘림
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3), aR = new Float32Array(N), aA = new Float32Array(N), aZ = new Float32Array(N), aSeed = new Float32Array(N), aSize = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const u = Math.random();
      let r;
      /* 12/12 별무리를 더 넓게: 고리는 얇고 은은하게, 바깥 먼지는 화면 끝까지 넓게 */
      if (u < .36) r = 1.55 + (Math.random() + Math.random() + Math.random() - 1.5) * .42;      // portal ring (softer, wider)
      else if (u < .48) r = .3 + Math.pow(Math.random(), .7) * 1.25;                             // inner swirl
      else r = 1.8 + Math.pow(Math.random(), .85) * 8.2;                                          // outer dust: spread far
      aR[i] = r; aA[i] = Math.random() * Math.PI * 2 + r * 1.1; aZ[i] = (Math.random() - .5) * (r > 1.9 ? 4.4 : .45);
      aSeed[i] = Math.random(); aSize[i] = (u < .36 ? 1.45 : r > 1.9 ? .95 : 1.1) * (.5 + Math.random() * Math.random() * 2.0);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    [['aR', aR], ['aA', aA], ['aZ', aZ], ['aSeed', aSeed], ['aSize', aSize]].forEach(([k, v]) => g.setAttribute(k, new THREE.BufferAttribute(v, 1)));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
    const uniforms = { uTime: { value: 0 }, uPix: { value: renderer.getPixelRatio() }, uSwirl: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) }, uColor: { value: new THREE.Color(ITEMS[0].color) } };
    const pmat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const world = new THREE.Group(); scene.add(world);
    const points = new THREE.Points(g, pmat); points.rotation.x = -.18; world.add(points);

    /* the gem (AI CREATIVE CORE, home-core.js) is a DOM canvas laid over this scene; here only its coloured glow */
    const core = new THREE.Group(); core.scale.setScalar(.78); world.add(core);
    // soft glow sprite behind the core
    const gc = document.createElement('canvas'); gc.width = gc.height = 128;
    const gx = gc.getContext('2d'), grd = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(.25, 'rgba(255,255,255,.25)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    gx.fillStyle = grd; gx.fillRect(0, 0, 128, 128);
    const glowMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), color: ITEMS[0].color, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat); glow.scale.set(2.6, 2.6, 1); glow.position.z = -.4; core.add(glow);

    scene.add(new THREE.AmbientLight(0xffffff, .55));
    const key = new THREE.PointLight(0xffffff, 18, 12); key.position.set(2.2, 2.5, 3); scene.add(key);
    const tint = new THREE.PointLight(ITEMS[0].color, 14, 10); tint.position.set(-2.4, -1.4, 2); scene.add(tint);

    /* input */
    const mouse = { x: 0, y: 0, nx: 0, ny: 0, moved: 0, wx: 9, wy: 9 };
    let last = null;
    const onMove = e => {
      const r = host.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = -((e.clientY - r.top) / r.height * 2 - 1);
      if (last) mouse.moved = Math.min(.8, mouse.moved + Math.hypot(nx - last.x, ny - last.y) * 3);
      last = { x: nx, y: ny }; mouse.nx = nx; mouse.ny = ny;
      // cursor point on the particle plane (z≈0, slightly tilted plane is close enough)
      const v = new THREE.Vector3(nx, ny, .5).unproject(camera).sub(camera.position).normalize();
      const t = -camera.position.z / v.z; mouse.wx = camera.position.x + v.x * t; mouse.wy = camera.position.y + v.y * t;
    };
    addEventListener('pointermove', onMove, { signal });

    function resize() {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.position.z = w / h < .8 ? 8.6 : w / h < 1.2 ? 7.2 : 6;           // phones: pull back so the ring fits
      camera.updateProjectionMatrix();
      world.position.y = w / h < .8 ? .55 : .42;                            // 12/12 표지: 코어+포털은 위, 제목은 아래
    }
    resize(); addEventListener('resize', resize, { signal });

    const cur = new THREE.Color(ITEMS[0].color), goal = new THREE.Color(ITEMS[0].color);
    function setColor(hex) { goal.set(hex); }

    const t0 = performance.now(); let swirl = 0, mxs = 9, mys = 9;
    function frame(now) {
      const t = (now - t0) / 1000;
      uniforms.uTime.value = reduce ? 0 : t;
      mouse.moved *= .975;                                         // stops when the mouse stops
      swirl += (mouse.moved - swirl) * .03; uniforms.uSwirl.value = reduce ? 0 : swirl;
      mxs += (mouse.wx - mxs) * .04; mys += (mouse.wy - mys) * .04; uniforms.uMouse.value.set(mxs, mys);
      cur.lerp(goal, .06);
      uniforms.uColor.value.copy(cur); glowMat.color.copy(cur); tint.color.copy(cur);
      // float + tilt toward the mouse
      mouse.x += (mouse.nx - mouse.x) * .025; mouse.y += (mouse.ny - mouse.y) * .025;
      core.position.y = reduce ? 0 : Math.sin(t * .45) * .08 + Math.sin(t * .19) * .04;
      core.rotation.x = -mouse.y * .45 + (reduce ? 0 : Math.sin(t * .5) * .06);
      core.rotation.y = mouse.x * .6 + (reduce ? 0 : Math.sin(t * .31) * .08);
      points.rotation.y = mouse.x * .05; points.rotation.x = -.18 + mouse.y * .03;
      renderer.render(scene, camera);
    }
    function dispose() {
      renderer.dispose(); g.dispose(); pmat.dispose(); glowMat.map.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      renderer.domElement.remove();
    }
    function anchor() { const v = new THREE.Vector3(0, world.position.y, 0).project(camera); return [(v.x + 1) / 2 * host.clientWidth, (1 - v.y) / 2 * host.clientHeight]; }
    return { frame, setColor, dispose, anchor, mouse };
  }

  function mount(page) {
    page.dataset.lab = 1;
    const ac = new AbortController(), signal = ac.signal;
    const panel = page.querySelector('.lab-panel'), host = page.querySelector('.lab-canvas');
    let scene = null, raf = 0, alive = true;
    /* AI CREATIVE CORE gem (home-core.js, yesterday's approved core: 176 facets + neural network inside) */
    const hero = page.querySelector('.lab-hero'), gem = document.createElement('div');
    gem.className = 'lab-gem'; gem.setAttribute('aria-hidden', 'true');
    gem.innerHTML = '<div class="lab-gem-tilt"><canvas></canvas></div><span class="lab-gem-label">AI CREATIVE CORE</span>';
    hero.querySelector('.lab-canvas').after(gem);
    const tiltEl = gem.firstChild; let gemS = 0;
    const hueOf = hex => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
      if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
    function placeGem() {
      const W = hero.clientWidth, H = hero.clientHeight, S = Math.round(W < 720 ? Math.min(46, W * .12) : Math.min(104, H * .125));
      if (S !== gemS && window.YLCore) { const old = tiltEl.querySelector('canvas'), cv = document.createElement('canvas'); old.replaceWith(cv); gemS = S; YLCore(cv, S); }
      const [ax, ay] = scene ? scene.anchor() : [W / 2, H * .4];   // 12/12 표지: 3D가 뜨기 전에도 같은 자리
      const CW = Math.round(S * 2.9), CH = Math.round(S * 3.05);
      gem.style.width = CW + 'px'; gem.style.left = (ax - CW / 2) + 'px'; gem.style.top = (ay - (CH * .44 + S * .08)) + 'px';
      gem.style.setProperty('--gh', CH + 'px'); gem.style.setProperty('--lab-s', S + 'px');
    }
    placeGem(); addEventListener('resize', () => requestAnimationFrame(placeGem), { signal });
    const dialTick = setupDial(page, (i, it) => {
      page.style.setProperty('--lab', it.color);
      panel.querySelector('.lab-tag').textContent = String(i + 1).padStart(2, '0') + ' / ' + it.tag;
      panel.querySelector('.lab-name').textContent = it.name;
      panel.querySelector('.lab-desc').textContent = it.desc;
      panel.querySelector('.lab-open').href = it.href;
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
      if (scene) scene.setColor(it.color);
      let dh = hueOf(it.color) - 268; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;   // gem is violet (≈268°) → turn it to the dial colour
      gem.style.filter = `hue-rotate(${dh.toFixed(0)}deg) saturate(${Math.abs(dh) > 40 ? 1.25 : 1})`;
    }, signal);
    const loop = now => {
      if (!page.isConnected) { stop(); return; }
      dialTick(); if (scene) { scene.frame(now); const m = scene.mouse; tiltEl.style.transform = `perspective(900px) rotateX(${(m.y * 9).toFixed(2)}deg) rotateY(${(m.x * 12).toFixed(2)}deg)`; }
      raf = requestAnimationFrame(loop);
    };
    function stop() { alive = false; cancelAnimationFrame(raf); ac.abort(); if (scene) scene.dispose(); scene = null; }
    raf = requestAnimationFrame(loop);
    threeP = threeP || import(THREE_URL);
    threeP.then(THREE => {
      if (!alive) return;
      try { scene = makeScene(THREE, host, signal); scene.setColor(getComputedStyle(page).getPropertyValue('--lab').trim() || ITEMS[0].color); page.classList.add('gl'); placeGem(); }
      catch (e) { console.warn('YUNASLAB lab: WebGL unavailable', e); }
    }).catch(e => console.warn('YUNASLAB lab: three.js load failed', e));
  }

  function check() {
    const page = document.querySelector('#app > .page.lab-home');
    if (page && !page.dataset.lab) mount(page);
  }
  new MutationObserver(check).observe(document.getElementById('app'), { childList: true });
  check();
})();
