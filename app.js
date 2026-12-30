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
  const NAMES = { fin: 'Financial.com', oracle: 'Oracle', tcs: 'TCS' };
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
})();
