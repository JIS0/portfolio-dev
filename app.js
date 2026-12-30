(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  $('#pdf').onclick = () => print();

  // Career map: choose a job or a skill, see the work behind it
  const MAP = {
    tcs: ['TCS, 2019 to 2021', 'Critical incidents and data workflows for Virgin Media. The work ran on Python, Ab Initio and Oracle SQL.', ['sql'], '#tcs'],
    oracle: ['Oracle, 2021 to 2024', 'Sales software used by more than 100,000 customers. I added Java and moved slow logic into PL/SQL.', ['sql', 'java'], '#oracle'],
    fin: ['Financial.com, 2024 to now', 'Spring Boot services for a market platform used by banks, plus ownership of the whole release cycle.', ['java', 'rel'], '#fin'],
    ai: ['With AI, 2026', 'Android apps, web apps, AI services and agent tools, built by directing AI coding tools.', ['android', 'web', 'py', 'agent'], '#ai'],
    sql: ['SQL and databases', 'Oracle SQL and Netezza at TCS, PL/SQL at Oracle, and MySQL and MariaDB at Financial.com.', ['sql'], '#experience'],
    java: ['Java and Spring Boot', 'From Oracle’s sales software to the services I build now at Financial.com.', ['java'], '#fin'],
    rel: ['Releases and Kubernetes', 'Image builds, ArgoCD, Jenkins and Rancher, from the first build to delivery across environments.', ['rel'], '#fin'],
    android: ['Android apps', 'FieldMon controls two real cameras from a phone. Play By Ear trains your ear and listens to you sing.', ['android'], '#fieldmon'],
    web: ['Web apps', 'SwarSadhana is live and works offline. DSA Skill Tracker had a React dashboard.', ['web'], '#swar'],
    py: ['AI services', 'Clipscribe runs vision and speech models on my own server to describe video.', ['py'], '#clip'],
    agent: ['Agent tools and MCP', 'Connectors that let Claude work with FieldMon and Play By Ear, and skills that teach it my workflows.', ['agent'], '#ai']
  };
  const graph = $('.graph'), detail = $('#detail'), start = detail.innerHTML;
  let current = null;
  const pick = k => {
    current = k === current ? null : k;
    const m = MAP[current];
    graph.classList.toggle('has', !!m);
    $$('.pick').forEach(g => g.setAttribute('aria-pressed', g.dataset.k === current));
    $$('[data-l]', graph).forEach(e => e.classList.toggle('graph-off', !!m && !m[2].includes(e.dataset.l)));
    // Chosen branches go on top and draw themselves again
    const top = m ? m[2] : ['sql', 'java', 'rel'];
    $$('svg', graph).forEach(svg => top.forEach(l => svg.insertBefore($(`path[data-l=${l}]`, svg), $('.pick', svg))));
    detail.innerHTML = m ? `<b>${m[0]}</b><p>${m[1]} <a href="${m[3]}">See more</a></p>` : start;
  };
  $$('.pick').forEach(g => {
    g.onclick = () => pick(g.dataset.k);
    g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.k); } };
  });

  // Skills: show where each one was used
  const NAMES = { fin: 'Financial.com', oracle: 'Oracle', tcs: 'TCS', homelab: 'My homelab' };
  const nameOf = id => NAMES[id] || $('#' + id + ' h3').textContent;
  $$('.skills li').forEach(li => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = li.textContent; b.setAttribute('aria-pressed', 'false');
    li.replaceChildren(b);
    b.onclick = () => {
      const on = b.getAttribute('aria-pressed') === 'true';
      $$('.skills button').forEach(x => x.setAttribute('aria-pressed', 'false'));
      $$('.where').forEach(w => w.replaceChildren());
      if (on) return;
      b.setAttribute('aria-pressed', 'true');
      const links = li.dataset.in.split(' ').map(id => `<a href="#${id}">${nameOf(id)}</a>`);
      $('.where', li.closest('div')).innerHTML = `${b.textContent}: ${links.join(', ')}`;
    };
  });

  // Homelab: send a request down the cable and see which machine answers
  const SAY = {
    'tunnel dell': 'It comes in through the tunnel, then the Dell reads the file from its disk.',
    acer: 'My Mac sends the clip over the home network, and a vision model on the Predator’s graphics card describes it.'
  };
  const net = $('.net'), told = $('.try p');
  let trip = 0;
  $$('.try button').forEach(b => b.onclick = async () => {
    const id = ++trip, stops = b.dataset.r.split(' ').map(n => $(`[data-n=${n}]`, net));
    $$('.packet', net).forEach(p => p.remove());
    $$('li', net).forEach(l => l.classList.remove('on'));
    told.textContent = SAY[b.dataset.r];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stops.forEach(s => s.classList.add('on'));
    const down = innerWidth <= 760, end = b.dataset.r === 'acer' ? (down ? net.clientHeight : net.clientWidth) - 8 : 0;
    const p = document.createElement('li');
    p.className = 'packet'; p.setAttribute('aria-hidden', 'true'); net.append(p);
    let at = down ? [0, end] : [end, 0];
    const to = async q => {
      const far = Math.hypot(q[0] - at[0], q[1] - at[1]), t = v => `translate(${v[0]}px,${v[1]}px)`;
      await p.animate([{ transform: t(at) }, { transform: t(q) }], { duration: Math.max(120, far * 1.6), fill: 'forwards' }).finished;
      at = q;
    };
    for (const s of stops) {
      const on = down ? [0, s.offsetTop + s.firstElementChild.offsetHeight / 2 - 4] : [s.offsetLeft + s.offsetWidth / 2 - 4, 0], tip = down ? [24, on[1]] : [on[0], 40];
      await to(on); await to(tip);
      if (id !== trip) return;
      s.classList.add('on');
      if (s !== stops[stops.length - 1]) await to(on);
    }
    p.remove();
  });

  // One question from Play By Ear
  const NOTES = [['do', 0], ['re', 2], ['mi', 4], ['fa', 5], ['so', 7]];
  const go = $('.ear .go'), say = $('.ear .say'), ans = $('.ear .ans');
  let ctx, target = null, last = null, done = true;
  const tone = (semi, at) => {
    [[1, .22], [2, .07], [3, .03]].forEach(([n, vol]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
      o.frequency.value = 261.63 * 2 ** (semi / 12) * n;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + 1);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.05);
    });
  };
  go.onclick = async () => {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    await ctx.resume();
    if (done) {
      do target = NOTES[Math.floor(Math.random() * NOTES.length)]; while (target === last);
      last = target; done = false;
      $$('button', ans).forEach(b => { b.disabled = false; b.className = ''; });
    }
    say.textContent = ''; go.textContent = 'Play again';
    tone(0, .05); tone(target[1], .95);
  };
  NOTES.forEach(n => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = n[0]; b.disabled = true;
    b.onclick = () => {
      if (done) return;
      tone(n[1], 0);
      if (n === target) {
        done = true; b.className = 'yes'; go.textContent = 'New question';
        $$('button', ans).forEach(x => { if (x !== b) x.disabled = true; });
        say.textContent = `Yes, that was ${n[0]}.`;
      } else { b.disabled = true; say.textContent = `Not ${n[0]}. Go ${target[1] > n[1] ? 'higher' : 'lower'}.`; go.focus({ preventScroll: true }); }
    };
    ans.append(b);
  });

  // Mosaic: a field of tiles that turns from cobalt to apricot, with pixel art built on the same grid
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SPR = JSON.parse($('#sprites').textContent);
  const INK = { K: '#14172b', W: '#ffffff', B: '#2447d8', O: '#ee7a3c' };
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const STOPS = [[0, 32, 64, 205], [.34, 40, 78, 226], [.52, 128, 152, 246], [.66, 255, 226, 208], [1, 255, 158, 100]];
  const LUT = Array.from({ length: 128 }, (_, i) => {
    const t = i / 127, k = Math.max(1, STOPS.findIndex(s => s[0] >= t)), a = STOPS[k - 1], b = STOPS[k], f = (t - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map(c => a[c] + (b[c] - a[c]) * f);
  });
  const mosaic = (canvas, opts) => {
    const g = canvas.getContext('2d'), host = canvas.parentElement;
    let w, h, c, cols, rows, trail, ripples = [], stage, raf = 0, last = 0, seen = false, box;
    let from = null, to = opts.sprite ? 'rocket' : null, began = -1e9;
    const size = () => {
      const r = host.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height; c = w < 760 ? 16 : 24;
      canvas.width = w * d; canvas.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(w / c); rows = Math.ceil(h / c); trail = new Float32Array(cols * rows);
      const t = $(opts.text, host).getBoundingClientRect();
      box = { side: w > 1040, x: t.right - r.left, y: t.bottom - r.top };
      if (opts.sprite) { const s = $('.stage', host).getBoundingClientRect(); stage = [Math.round((s.left - r.left) / c), Math.round((s.top - r.top) / c)]; }
      paint(performance.now());
    };
    const paint = now => {
      const T = calm.matches ? 0 : now / 1000, dt = Math.min(.1, (now - last) / 1000); last = now;
      ripples = ripples.filter(p => now - p.t < 1400);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const px = (x + .5) * c, py = (y + .5) * c, i = y * cols + x, r = hash(x, y);
        // How far this tile is past the text, so words always sit on solid cobalt
        const p = box.side ? (px - box.x + (py / h - .5) * 180) / Math.max(260, (w - box.x) * .9) : (py - box.y - 8 + (px / w - .5) * 60) / Math.max(200, (h - box.y) * .6);
        let v = .3 + p * .7 + (r - .5) * .22 * Math.min(1, Math.max(0, p * 3 + .5)) + Math.sin(T * .8 + x * .35 + y * .22) * .035 + Math.sin(T * 1.7 + r * 6.3) * .03;
        if (p < 0) v = Math.min(v, .33);
        v = Math.max(.02 + r * .3, Math.min(1, v));
        trail[i] = Math.max(0, trail[i] - dt * 1.6);
        let glow = trail[i];
        for (const q of ripples) { const a = (now - q.t) / 1400, e = Math.abs(Math.hypot(px - q.x, py - q.y) - a * 420); if (e < c * 1.4) glow = Math.max(glow, (1 - a) * .8); }
        const k = LUT[Math.round(v * 127)], m = glow * (p < .1 ? .17 : .5);
        g.fillStyle = `rgb(${k.map(n => Math.round(n + (255 - n) * m)).join()})`;
        g.fillRect(x * c, y * c, c, c);
      }
      g.fillStyle = 'rgba(255,255,255,.07)';
      for (let x = 1; x < cols; x++) g.fillRect(x * c, 0, 1, h);
      for (let y = 1; y < rows; y++) g.fillRect(0, y * c, w, 1);
      if (to) for (let i = 0; i < 256; i++) {
        const X = i % 16, Y = i >> 4, a = from ? SPR[from][i] : '.', b = SPR[to][i];
        const t = Math.min(1, Math.max(0, (now - began - hash(X, Y) * 420 - (15 - Y) * 14) / 340));
        const ch = a === b || t >= .5 ? b : a, s = a === b ? 1 : Math.abs(t - .5) * 2;
        if (ch === '.') continue;
        g.fillStyle = INK[ch]; const z = c * s, o = (c - z) / 2;
        g.fillRect((stage[0] + X) * c + o, (stage[1] + Y) * c + o, z, z);
      }
    };
    const loop = now => { raf = requestAnimationFrame(loop); if (now - last > 32) paint(now); };
    const run = () => { cancelAnimationFrame(raf); raf = 0; if (seen && !calm.matches && !document.hidden) raf = requestAnimationFrame(loop); else if (w) paint(performance.now()); };
    new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(host);
    new ResizeObserver(size).observe(host);
    document.addEventListener('visibilitychange', run); calm.addEventListener('change', run);
    host.addEventListener('pointermove', e => {
      const r = host.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, R = 3;
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const X = Math.floor(mx / c) + x, Y = Math.floor(my / c) + y, f = 1 - Math.hypot(x, y) / (R + .5);
        if (f > 0 && X >= 0 && Y >= 0 && X < cols && Y < rows) trail[Y * cols + X] = Math.max(trail[Y * cols + X], f);
      }
    });
    host.addEventListener('pointerdown', e => { const r = host.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }); });
    document.fonts && document.fonts.ready.then(size);
    return k => { if (k === to) return; from = to; to = k; began = calm.matches ? -1e9 : performance.now(); if (!raf) paint(performance.now()); };
  };
  mosaic($('#mosaic2'), { text: '.big' });
  const show = mosaic($('#mosaic'), { text: '.hero-text', sprite: true });
  const minis = $$('.minis button'), cap = $('#cap'), pause = $('#pause');
  let at = 0, auto = !calm.matches;
  const choose = i => {
    at = i; show(minis[i].dataset.s);
    minis.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    cap.textContent = minis[i].getAttribute('aria-label'); cap.href = minis[i].dataset.h;
  };
  const setAuto = on => { auto = on; pause.textContent = on ? 'Pause' : 'Play'; };
  minis.forEach((b, i) => b.onclick = () => { choose(i); setAuto(false); });
  pause.onclick = () => setAuto(!auto);

  // Roles: tiles cover the old title and clear to show the new one, while the mosaic draws its picture
  const tabs = $$('.roles button'), now = $('.now'), titles = $$('.now > span'), abouts = $$('.about p');
  let intro = [], swap, rest = 0;
  const role = i => {
    if (tabs[i].getAttribute('aria-pressed') === 'true' && !titles[i].matches('.off')) { show(tabs[i].dataset.s); label(i); return; }
    tabs.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    abouts.forEach((p, j) => p.classList.toggle('off', i !== j));
    show(tabs[i].dataset.s); label(i); rest = performance.now() + 4000;
    const flip = () => titles.forEach((s, j) => s.classList.toggle('off', i !== j));
    clearTimeout(swap); $$('.bits').forEach(b => b.remove());
    if (calm.matches) return flip();
    const bits = document.createElement('span'), w = now.offsetWidth + 12, h = now.offsetHeight + 4, z = 13;
    bits.className = 'bits'; bits.setAttribute('aria-hidden', 'true');
    for (let y = 0; y * z < h; y++) for (let x = 0; x * z < w; x++) {
      const t = document.createElement('i'), r = Math.random();
      t.style.cssText = `left:${x * z}px;top:${y * z}px;background:${r < .5 ? '#2447d8' : r < .75 ? '#8fa6ff' : r < .9 ? '#ffa26b' : '#fff'}`;
      t.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.04)', offset: .3 }, { transform: 'scale(1.04)', offset: .65 }, { transform: 'scale(0)' }], { duration: 620, delay: x * z / w * 90 + r * 40, fill: 'both' });
      bits.append(t);
    }
    now.append(bits);
    // Every tile is closed between 316 and 403 ms, so the title changes unseen
    swap = setTimeout(() => { flip(); swap = setTimeout(() => bits.remove(), 420); }, 360);
  };
  const label = i => {
    minis.forEach(b => b.setAttribute('aria-pressed', 'false'));
    cap.textContent = tabs[i].dataset.c; cap.href = tabs[i].dataset.h;
  };
  const stopIntro = () => { intro.forEach(clearTimeout); intro = []; };
  tabs.forEach((b, i) => b.onclick = () => { stopIntro(); setAuto(false); role(i); });
  minis.forEach(b => b.addEventListener('click', stopIntro));
  pause.addEventListener('click', stopIntro);

  setInterval(() => { if (auto && !intro.length && performance.now() > rest && !document.hidden && scrollY < innerHeight && !$('.made').matches(':hover,:focus-within')) choose((at + 1) % minis.length); }, 3200);
  setAuto(auto); role(0);
  // On arrival, run through the three roles once and settle on the first
  if (!calm.matches) intro = [[1, 1100], [2, 2600], [0, 4100]].map(([i, t], n) => setTimeout(() => { role(i); if (n === 2) intro = []; }, t));

  // Phone layout: keep the pixel edge exactly where cobalt meets apricot
  const pair = $('.pair');
  new ResizeObserver(() => pair.style.setProperty('--split', pair.children[0].offsetHeight + 'px')).observe(pair);
})();
