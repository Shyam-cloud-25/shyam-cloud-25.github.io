/* Behaviour of the portfolio: the opening, everything that follows the scroll, videos that play only while they are visible,
   replays, tabs and walkthroughs. No library, no tracking. */
{
  const root = document.documentElement, body = document.body, up = body.dataset.up || '', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.800v12.400L14 8z" fill="currentColor"/></svg>', PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.600v12H3zM9.400 2H13v12H9.400z" fill="currentColor"/></svg>';
  const layer = (host, name) => { const i = document.createElement('i'); i.className = name; i.setAttribute('aria-hidden', 'true'); host.prepend(i); return i; };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, part = (v, a, b) => clamp((v - a) / (b - a)), soft = k => k * k * (3 - 2 * k);
  let still = calm; try { still = still || localStorage.getItem('still') === '1'; } catch { }

  /* One clock for everything that is tied to the scroll. goal() says where a value should be, draw() puts it on the page.
     The value glides to its goal, so a turn of the mouse wheel never makes a jump. The clock sleeps when nothing moves. */
  const follow = (() => {
    const L = []; let run = false, last = 0;
    const tick = n => { const dt = clamp((n - last) / 1000, .001, .5); last = n; let busy = false; for (const f of L) { const g = f.goal(), d = g - f.v; if (f.v !== g) { f.v = Math.abs(d) < f.tiny ? g : f.v + d * (1 - Math.exp(-dt / f.lag)); busy = true; f.draw(f.v, true); } else if (f.busy) f.draw(f.v, false); f.busy = f.v !== g; busy = busy || f.busy; } if (busy) requestAnimationFrame(tick); else run = false; };
    const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
    addEventListener('scroll', wake, { passive: true });
    const size = () => { for (const f of L) { f.size && f.size(); f.v = f.goal(); f.draw(f.v, false); } }; let w = 0;
    new ResizeObserver(() => { cancelAnimationFrame(w); w = requestAnimationFrame(size); }).observe(body); addEventListener('resize', size);
    return { wake, add(f) { Object.assign(f, { v: 0, lag: f.lag || .09, tiny: f.tiny || .0005 }); f.size && f.size(); f.v = f.goal(); f.draw(f.v, false); L.push(f); return f; } };
  })();

  /* top bar */
  const bar = $('.top'), burger = $('.burger');
  if (bar) {
    const first = $('.hero'), solid = () => bar.classList.toggle('solid', scrollY > (first ? Math.max(30, first.offsetHeight - innerHeight * .5) : 30)); solid(); addEventListener('scroll', solid, { passive: true });
    const menu = on => { bar.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
    burger.addEventListener('click', () => menu(!bar.classList.contains('open')));
    $('nav', bar).addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });
  }

  /* still pictures of the recordings arrive shortly before they are needed */
  const soon = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: on }) => { if (on) { v.poster = v.dataset.poster; soon.unobserve(v); } }), { rootMargin: '900px 0px' });
  $$('video[data-poster]').forEach(v => soon.observe(v));

  /* ---------- the career line ---------- */
  const road = $('.road');
  if (road && !calm) {
    const exp = $('.exp'), ride = $('.ride', exp), title = $('.ride-head', exp), rail = $('.rail', road), lit = $('.lit', road), glow = $('.lit svg', road), rider = $('.rider', road), dawn = $('.ride-sky', exp), year = $('.years i', exp), bits = $$('.bit .card', road), list = $('.jobs', road), stops = $$('.stop', road).sort((a, b) => a.dataset.at - b.dataset.at), jobs = stops.filter(s => s.matches('.job'));
    const across = matchMedia('(min-width:1000px) and (min-height:640px)'), G = {}, done = layer(road, 'ridden'); $$('.card ul', road).forEach(u => $$('li', u).forEach((l, i) => l.style.setProperty('--i', i)));
    const size = () => {
      G.on = across.matches; [road, rider, dawn, year, lit, glow, done].forEach(e => { e.style.transform = ''; });
      if (!G.on) { exp.style.removeProperty('--go'); stops.forEach(s => { s.style.transform = ''; }); G.top = list.getBoundingClientRect().top + scrollY; G.h = list.offsetHeight; done.style.height = G.h - 16 + 'px'; G.at = jobs.map(j => [j, j.offsetTop + 24]); return; }
      const W = ride.clientWidth, H = ride.clientHeight, pad = Math.max(W * .05, 20), low = H < 760, jw = low ? clamp(W * .39, 430, 580) : clamp(W * .335, 400, 560); exp.classList.toggle('low', low); road.style.setProperty('--jw', jw + 'px');
      const tall = jobs.map(j => $('.card', j).offsetHeight), end = H - 42 - Math.max(...bits.map(b => b.offsetHeight)) - 20, box = year.parentElement, top = Math.max(title.offsetTop + title.offsetHeight, box.offsetTop + box.offsetHeight) + (low ? 6 : 16), y3 = Math.min(Math.max(top + tall[2] + 46, H * .56), end), st = clamp((end - y3) / 2, 0, 74), u = jw + W * (low ? .11 : .15);
      const x0 = pad + 40, x1 = x0 + Math.max(W * .13, 170), x2 = x1 + u, x3 = x2 + u, X = [x0, x1, x1 + u * .57, x2, x2 + u * .37, x2 + u * .72, x3], Y = [y3 + 2 * st, y3 + 2 * st, y3 + 2 * st, y3 + st, y3 + st, y3 + st, y3], world = Math.ceil(x3 + jw + W * .05), pan = world - W, c1 = x2 - 78 - st, c2 = x3 - 78 - st;
      const yAt = x => x < c1 ? Y[0] : x < c1 + st ? Y[0] - (x - c1) : x < c2 ? Y[3] : x < c2 + st ? Y[3] - (x - c2) : Y[6], r = Math.min(16, st / 2), d = r * .7071;
      const line = `M-60 ${Y[0]}H${c1 - r}Q${c1} ${Y[0]} ${c1 + d} ${Y[0] - d}L${c1 + st - d} ${Y[3] + d}Q${c1 + st} ${Y[3]} ${c1 + st + r} ${Y[3]}H${c2 - r}Q${c2} ${Y[3]} ${c2 + d} ${Y[3] - d}L${c2 + st - d} ${Y[6] + d}Q${c2 + st} ${Y[6]} ${c2 + st + r} ${Y[6]}H${world + W}`;
      const paint = (e, n, body) => { e.setAttribute('viewBox', `0 0 ${world} ${H}`); e.innerHTML = `<defs><linearGradient id="rg${n}" gradientUnits="userSpaceOnUse" x1="0" x2="${world}"><stop stop-color="#35e0ea"/><stop offset=".24" stop-color="#3f8cff"/><stop offset=".48" stop-color="#9a6bff"/><stop offset=".72" stop-color="#ff6fb5"/><stop offset="1" stop-color="#ffc08a"/></linearGradient></defs><g fill="none" stroke-linejoin="round">${body}</g>`; }, stroke = (c, w, o = 1, x = '') => `<path d="${line}" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}"${x}/>`;
      paint(rail, 1, stroke('url(#rg1)', 250, .1) + stroke('url(#rg1)', 150, .12) + stroke('url(#rg1)', 72, .2) + stroke('#0b0d28', 30, .55)); paint(glow, 2, stroke('url(#rg2)', 22) + stroke('#fff', 3.5, .6, ' transform="translate(0 -5.500)"'));
      stops.forEach((s, i) => { s.style.transform = `translate(${X[i].toFixed(1)}px,${Y[i].toFixed(1)}px)`; }); const len = Math.max(pan * 1.3, H * 1.15); road.style.setProperty('--world', world + 'px'); exp.style.setProperty('--go', len + 'px');
      Object.assign(G, { W, X, yAt, pan, len, x0, x3, world, top: exp.getBoundingClientRect().top + scrollY, early: -.42 * H / len, from: -.3 * H / len, turn: [x1 + u * .3, x2 + u * .16, x3 - 90] });
    };
    const draw = v => {
      if (!G.on) { const q = clamp(v); done.style.transform = `scaleY(${q.toFixed(4)})`; rider.style.transform = `translateY(${(q * (G.h - 56)).toFixed(1)}px)`; G.at.forEach(([j, y]) => { if (v > 0 && q * G.h >= y - 14) j.classList.add('hit'); }); return; }
      const q = part(v, G.from, .95), x = lerp(G.x0, G.x3, q), cam = clamp(x - G.W * .4, 0, G.pan);
      road.style.transform = `translate3d(${(-cam).toFixed(1)}px,0,0)`; rider.style.transform = `translate(${x.toFixed(1)}px,${G.yAt(x).toFixed(1)}px)`; const cut = (G.world - x).toFixed(1); lit.style.transform = `translate3d(${-cut}px,0,0)`; glow.style.transform = `translate3d(${cut}px,0,0)`; dawn.style.transform = `translate3d(${(-q * G.W).toFixed(1)}px,0,0)`;
      year.style.transform = `translateY(${(-G.turn.reduce((n, at) => n + soft(part(x, at - 70, at + 70)), 0)).toFixed(3)}em)`; if (v > G.early) stops.forEach((s, i) => { if (x >= G.X[i] - 6) s.classList.add('hit'); });
    };
    follow.add({ lag: .12, goal: () => G.on ? clamp((scrollY - G.top) / G.len, -1, 1) : clamp((scrollY + innerHeight * .68 - G.top) / G.h, -.2, 1), size, draw });
  }

  /* short silent recordings: loaded and played only while they are on screen */
  const shown = new Set(), held = new WeakSet();
  const go = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!still && !held.has(v)) v.play().catch(() => { }); };
  const watch = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: on }) => { if (on) { shown.add(v); go(v); } else { shown.delete(v); v.pause(); } }), { threshold: .3 });
  $$('video[data-src]').forEach(v => watch.observe(v));

  /* ---------- the opening ---------- */
  const hero = $('.hero'), hold = $('[data-still]');
  /* wrap every word of a text, so that words can arrive one after the other */
  const words = el => { const W = [], T = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), N = []; while (T.nextNode()) N.push(T.currentNode); for (const n of N) { const f = document.createDocumentFragment(); n.data.split(/(\s+)/).forEach(x => { if (!x) return; if (/^\s+$/.test(x)) { f.append(' '); return; } const w = document.createElement('span'); w.className = 'w'; w.textContent = x; W.push(w); f.append(w); }); n.replaceWith(f); } return W; };
  if (hero && window.DevLoop) {
    const pin = $('.pin', hero), lines = $$('.ln', hero), figs = $$('.figure', hero), host = $('.loop', hero), sky = $('.sky', hero), land = $('.land', hero), sun = $('.sun', hero), side = $('.side', hero), now = $('.stage-now', hero), what = $('.what', hero);
    const wide = matchMedia('(min-width:901px)'), film = matchMedia('(min-width:901px) and (prefers-reduced-motion:no-preference)'), face = $('.disc img', now), name = $('.t b', now), does = $('.t span', now), W = calm ? [] : words(what), G = { on: false }, S = { p: 0, x: 0, y: 0 }, late = scrollY > 60 || still;
    /* the loop */
    const lp = DevLoop(host, { icons: up + 'logos/', r: wide.matches ? 35 : 50, labels: wide.matches, words: matchMedia('(max-width:600px)').matches ? [230, 794] : null, period: 22, onstage: (i, s) => { if (!s) return; face.src = up + 'logos/' + s.icon; name.textContent = s.name; does.textContent = s.does; } });
    const LOOP = 1, POP = 2.86, spring = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
    let t = late ? 6 : -1, last = 0, run = false, vis = true, lead = null; const paint = () => lp.draw(t - LOOP, t < POP ? 0 : spring(clamp((t - POP) / .55)));
    /* during the entrance the loop reads its time from the entrance itself (the animation of the photo), so both stay together on a busy computer */
    const tick = n => { if (!run) return; const c = t < 3.62 && lead && lead.playState !== 'idle' ? +lead.currentTime / 1000 : -1; t = c >= 0 ? Math.max(t, c) : t + clamp((n - last) / 1000, 0, t < 4 ? 9 : .05); last = n; paint(); if (t > 3.6) hero.classList.add('done'); requestAnimationFrame(tick); };
    const set = () => { const want = vis && t >= 0 && !document.hidden && !still; if (want && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } else if (!want) run = false; };
    const start = () => { if (hero.classList.contains('go')) return; hero.classList.add('go'); if (late) hero.classList.add('skip-in', 'done'); else { t = 0; lead = ($('.shyam', hero).getAnimations?.() || []).find(a => a.animationName === 'step-out'); } paint(); set(); };
    paint(); if (late) start(); else { document.fonts.load('800 60px "Mona Sans"', 'S').then(start, start); setTimeout(start, 900); }
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; set(); }).observe(hero); document.addEventListener('visibilitychange', set);
    /* paused in the middle of the entrance: show its end */
    addEventListener('still', () => { if (still && t < 4) { hero.classList.add('go', 'skip-in', 'done'); lead = null; t = 6; paint(); } set(); });
    /* the way from the poster to the final state */
    const place = () => { if (!G.on) return; const { p, x, y } = S, g = soft(part(p, 0, .5)), q = 1 - g;
      /* the first line sinks to its place; the second drops below it first and then passes behind the photo to the left */
      [[soft(part(p, 0, .44)), soft(part(p, 0, .44))], [soft(part(p, .04, .54)), soft(part(p, 0, .3))]].forEach(([k, d], i) => { const A = G.A[i]; lines[i].style.transform = `translate(${(A.x * (1 - k)).toFixed(1)}px,${(A.y * (1 - d)).toFixed(1)}px) scale(${lerp(G.k, 1, k).toFixed(4)})`; });
      figs.forEach((f, i) => { f.style.transform = `translate(${(lerp(G.from, G.to, g) + x * (i ? 14 : 5)).toFixed(1)}px,${(Math.max(0, y * 6)).toFixed(1)}px) scale(${lerp(1, G.f, g).toFixed(4)})`; }); host.style.transform = `scale(${lerp(1, G.l, g).toFixed(4)})`;
      sun.style.transform = `translate(${(G.sx * q + x * -5).toFixed(1)}px,0)`; sky.style.transform = `translate(${(G.W * .012 * q + x * -9).toFixed(1)}px,${(y * -5).toFixed(1)}px)`; land.style.transform = `translate(${(G.W * .025 * q + x * -18).toFixed(1)}px,${(y * -9 + p * -10).toFixed(1)}px)`; side.style.opacity = g.toFixed(3); };
    const steps = [[$('.role', hero), .3], [$('.creed', hero), .4], [what, .46], [$('.pin .btns'), .8], [now, .36]];
    const move = on => pin.classList.toggle('moving', on), draw = (p, on) => { S.p = p; if (!G.on) return; move(on); place(); hero.classList.toggle('moved', p > .015); steps.forEach(([e, k]) => e.classList.toggle('on', p >= k)); W.forEach((w, i) => w.classList.toggle('on', p >= .48 + .29 * i / W.length)); };
    const size = () => {
      G.on = film.matches; [...lines, ...figs, host, sun, sky, land].forEach(e => { e.style.transform = ''; }); side.style.opacity = ''; host.style.width = ''; figs.forEach(f => f.style.removeProperty('--H'));
      if (!G.on) return; const P = pin.getBoundingClientRect(), H = P.height, w = P.width, L = lines.map(l => l.getBoundingClientRect()), pad = Math.max(w * .05, 20), at = () => { const f = figs[1].getBoundingClientRect(); return { x: f.left - P.left + f.width / 2, h: f.height }; };
      /* the name: one line across the top */
      const gap = parseFloat(getComputedStyle(lines[0]).fontSize) * .27, tw = L[0].width + gap + L[1].width, k = Math.min((w - 2 * pad) / tw, H * .15 / L[0].height, 1.7), y0 = 60 + H * .008, end = y0 + L[0].height * k * .86;
      /* the photo fills the height below it, the loop the width around it. Both are laid out in this large size and only ever made smaller, which keeps them sharp. */
      const B = at(), HA = Math.min((H - end - Math.max(24, H * .04)) / .966, w * .66), cy = H - HA * .616, u = Math.min((cy - end - 8) / 246, w * .86 / 1000); figs.forEach(f => f.style.setProperty('--H', HA.toFixed(1) + 'px')); host.style.width = (u * 1000).toFixed(1) + 'px'; const A = at();
      Object.assign(G, { W: w, k, f: B.h / A.h, l: 1.3734 * HA / (u * 1000), from: w / 2 - A.x, to: B.x - A.x, sx: w / 2 - (sun.offsetLeft + sun.offsetWidth / 2), A: [{ x: (w - tw * k) / 2 - (L[0].left - P.left), y: y0 - (L[0].top - P.top) }, { x: (w - tw * k) / 2 + (L[0].width + gap) * k - (L[1].left - P.left), y: y0 - (L[1].top - P.top) }], len: hero.offsetHeight - H });
    };
    follow.add({ lag: .1, goal: () => G.on ? clamp(scrollY / G.len) : 0, size, draw });
    /* a little depth when the pointer moves */
    if (!calm && matchMedia('(hover:hover) and (min-width:901px)').matches) { const T = { x: 0, y: 0 }; for (const c of ['x', 'y']) follow.add({ lag: .22, tiny: .002, goal: () => still ? 0 : T[c], draw: (v, on) => { S[c] = v; if (G.on) { move(on); place(); } } }); hero.addEventListener('pointermove', e => { T.x = e.clientX / innerWidth - .5; T.y = e.clientY / innerHeight - .5; follow.wake(); }); }
    $('.cue', hero).addEventListener('click', e => { e.preventDefault(); scrollTo({ top: G.len * .96, behavior: 'smooth' }); });
    /* keyboard: a button that has not arrived yet comes into view when it gets the focus */
    $('.words', hero).addEventListener('focusin', () => { if (G.on && scrollY < G.len * .8) scrollTo({ top: G.len * .92, behavior: 'instant' }); });
  }
  if (hold) {
    const paint = () => { hold.innerHTML = still ? PLAY : PAUSE; hold.setAttribute('aria-label', still ? 'Play all motion' : 'Pause all motion'); root.classList.toggle('still', still); }; paint();
    hold.addEventListener('click', () => { still = !still; try { localStorage.setItem('still', still ? '1' : '0'); } catch { } paint(); shown.forEach(v => still ? v.pause() : go(v)); dispatchEvent(new Event('still')); });
  }

  /* tabs */
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('[role=tab]', box), open = (b, focus) => { tabs.forEach(x => { const on = x === b, p = document.getElementById(x.getAttribute('aria-controls')); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; p.hidden = !on; }); if (focus) b.focus({ preventScroll: true }); };
    tabs.forEach((b, i) => { b.addEventListener('click', () => { open(b); const l = b.parentElement; if (l.scrollWidth > l.clientWidth + 4) l.scrollTo({ left: b.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); }); b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], n = d ? tabs[(i + d + tabs.length) % tabs.length] : e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[tabs.length - 1] : null; if (n) { e.preventDefault(); open(n, true); } }); });
  });

  /* replays: every step jumps to its moment, and the step on screen is marked */
  $$('[data-replay]').forEach(box => {
    const v = $('video', box), B = $$('.beats button', box), T = B.map(b => +b.dataset.t), btn = $('[data-hold]', box);
    const mark = () => { const t = v.currentTime, end = v.duration || T[T.length - 1] + 3; let i = 0; T.forEach((x, j) => { if (t >= x - .05) i = j; }); B.forEach((b, j) => { b.setAttribute('aria-current', j === i); b.style.setProperty('--k', j < i ? 1 : j > i ? 0 : Math.min(1, Math.max(0, (t - T[j]) / ((T[j + 1] ?? end) - T[j])))); }); };
    v.addEventListener('timeupdate', mark); mark(); const icon = () => { btn.innerHTML = (v.paused ? PLAY : PAUSE) + `<span>${v.paused ? 'Play' : 'Pause'} replay</span>`; }; v.addEventListener('play', icon); v.addEventListener('pause', icon); icon();
    btn.addEventListener('click', () => { if (v.paused) { held.delete(v); if (!v.src) v.src = v.dataset.src; v.play().catch(() => { }); } else { held.add(v); v.pause(); } });
    B.forEach((b, i) => b.addEventListener('click', () => { if (!v.src) v.src = v.dataset.src; const jump = () => { v.currentTime = T[i] + .02; mark(); }; if (v.readyState) jump(); else v.addEventListener('loadedmetadata', jump, { once: true }); held.delete(v); if (!calm) v.play().catch(() => { }); const r = v.getBoundingClientRect(); if (r.bottom < 120 || r.top > innerHeight - 120) v.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }));
  });

  /* full project video in a window */
  const dlg = $('#watch');
  if (dlg) {
    const v = $('video', dlg), shut = () => { v.pause(); v.removeAttribute('src'); v.load(); shown.forEach(go); };
    $$('[data-watch]').forEach(b => b.addEventListener('click', () => { $('span', dlg).textContent = b.dataset.title; v.poster = `${up}img/poster-${b.dataset.watch}.webp`; v.src = `${up}video/p${b.dataset.watch}.mp4`; shown.forEach(x => x.pause()); dlg.showModal(); v.play().catch(() => { }); }));
    $('.x', dlg).addEventListener('click', () => dlg.close()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); dlg.addEventListener('close', shut);
  }

  /* the project video: one large button first, the player's own controls once it runs */
  const film = $('#film'), start = $('.start');
  if (film && start) { film.controls = false; const live = () => { const mine = [start, $('[data-play]')].includes(document.activeElement); start.hidden = true; film.controls = true; if (mine) film.focus({ preventScroll: true }); }; film.addEventListener('play', live, { once: true }); start.addEventListener('click', () => film.play().catch(live)); $('[data-play]').addEventListener('click', () => { film.play().catch(live); film.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }); }

  /* chapters under the project video */
  if (film) { const B = $$('.chap button'), T = B.map(b => +b.dataset.t), row = $('.chap'); let cur = -1; const mark = () => { let i = -1; T.forEach((x, j) => { if (film.currentTime >= x - .2) i = j; }); if (i === cur) return; cur = i; B.forEach((b, j) => b.setAttribute('aria-current', j === i)); if (B[i]) row.scrollTo({ left: B[i].offsetLeft - 60, behavior: calm ? 'auto' : 'smooth' }); }; film.addEventListener('timeupdate', mark); film.addEventListener('seeking', mark); B.forEach((b, i) => b.addEventListener('click', () => { const jump = () => { film.currentTime = T[i]; }; if (film.readyState) jump(); else film.addEventListener('loadedmetadata', jump, { once: true }); film.play().catch(() => { }); })); }

  /* walkthrough: the picture stays in place, changes with the text, and either moves in on the part that matters or moves back from it */
  const walk = $('[data-walk]');
  if (walk && 'IntersectionObserver' in window) {
    const box = $('.stagebox', walk), steps = $$('.steps>li', walk); walk.classList.add('live');
    const fr = steps.map(li => { const f = document.createElement('div'), m = document.createElement('div'), im = $('img', li).cloneNode(); f.className = 'fr'; m.className = 'im'; im.alt = ''; im.loading = 'lazy'; m.append(im); f.append(m); f.style.setProperty('--x', li.dataset.x + '%'); f.style.setProperty('--y', li.dataset.y + '%'); f.style.setProperty('--z', li.dataset.z); if ('out' in li.dataset) f.classList.add('pull'); box.append(f); return f; });
    const tag = document.createElement('div'); tag.className = 'where'; tag.innerHTML = '<b></b><i>' + '<s></s>'.repeat(steps.length) + '</i>'; box.append(tag); const dots = $$('s', tag); let cur = -1, timer = 0;
    const show = i => { if (i === cur) return; cur = i; clearTimeout(timer); steps.forEach((s, j) => s.classList.toggle('on', j === i)); fr.forEach((f, j) => { f.classList.toggle('on', j === i); f.classList.remove('zoom'); }); tag.firstChild.textContent = `Step ${i + 1} of ${steps.length}`; dots.forEach((d, j) => d.classList.toggle('on', j <= i)); timer = setTimeout(() => fr[i].classList.add('zoom'), calm ? 0 : 900); }; show(0);
    const near = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) show(steps.indexOf(e.target)); }), { rootMargin: '-49% 0px -50% 0px' }); steps.forEach(s => near.observe(s));
  }

  /* project panels slide over one another, but only where each one fits on the screen; the one below steps back */
  const deck = $('.projects .wrap'), panels = $$('.panel');
  if (deck && panels.length) {
    const G = {}, veil = calm ? [] : panels.map(p => layer(p, 'veil')), films = panels.map(p => $('video', p)), was = []; let stuck = false;
    const size = () => { deck.classList.remove('stack'); G.y = panels.map(p => { let y = 0, e = p; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }); G.h = panels.map(p => p.offsetHeight); stuck = innerWidth >= 1080 && Math.max(...G.h) + 78 + 50 < innerHeight; deck.classList.toggle('stack', stuck); };
    const draw = s => { const H = innerHeight, n = panels.length; if (s < G.y[0] - H * 1.3 || s > G.y[n - 1] + G.h[n - 1] + H) return; const at = i => stuck ? Math.max(G.y[i] - s, 78 + i * 10) : G.y[i] - s;
      panels.forEach((p, i) => { const come = soft(part(H - (G.y[i] - s), 0, H * .8)), over = stuck && i < n - 1 ? clamp(1 - (at(i + 1) - 88 - i * 10) / G.h[i]) : 0; const k = (lerp(stuck ? 1 : .94, 1, come) * lerp(1, .945, over)).toFixed(4), d = (over * .5).toFixed(3); if (was[i] === k + d) return; was[i] = k + d; p.style.scale = k; p.style.willChange = over && over < 1 ? 'transform' : ''; veil[i].style.opacity = d; veil[i].style.visibility = over ? 'visible' : 'hidden';
        /* a recording that another card covers does not have to play */
        const v = films[i], under = over > .5; if (under === held.has(v)) return; if (under) { held.add(v); v.pause(); } else { held.delete(v); if (shown.has(v)) go(v); } }); };
    if (calm) { size(); addEventListener('resize', size); document.fonts?.ready.then(size); } else follow.add({ lag: .06, tiny: .5, goal: () => scrollY, size, draw });
    /* keyboard: a panel that others have slid over comes back into view when something in it gets the focus */
    deck.addEventListener('focusin', e => { const p = e.target.closest('.panel'); if (!p || !stuck || !e.target.matches(':focus-visible')) return; scrollTo({ top: G.y[panels.indexOf(p)] - 84, behavior: 'instant' }); });
  }

  /* ---------- everything arrives while the visitor scrolls ---------- */
  if (!calm && !still && 'IntersectionObserver' in window) {
    /* headings: letter by letter */
    const heads = new Set(), reveal = h => { heads.delete(h); rise.unobserve(h); h.classList.remove('wait'); }, rise = new IntersectionObserver(L => { let some = false; L.forEach(({ target: h, isIntersecting: on }) => { if (!on || !heads.has(h)) return; some = true; reveal(h); h.classList.add('go'); }); if (some) passed(); }, { rootMargin: '0px 0px -12% 0px', threshold: .3 });
    $$('.pop,.sec-h,.duo h2').forEach(h => { const t = h.textContent, a = document.createElement('span'), b = document.createElement('span'); let i = 0; a.className = 'sr'; a.textContent = t; b.setAttribute('aria-hidden', 'true'); t.split(' ').forEach((w, n) => { if (n) b.append(' '); const W = document.createElement('span'); W.className = 'wd'; for (const c of w) { const x = document.createElement('span'); x.className = 'ch'; x.style.setProperty('--i', i++); x.textContent = c; W.append(x); } b.append(W); }); h.replaceChildren(a, b); h.classList.add('pop-in', 'wait'); heads.add(h); rise.observe(h); });
    /* the rest: which parts, how they arrive, and the pause between neighbours in seconds */
    const phone = !matchMedia('(min-width:901px)').matches, line = !matchMedia('(min-width:1000px) and (min-height:640px)').matches;
    const plan = [['.band header .lead,.invite' + (phone ? ',.what' : ''), 'words', .02], ['.panel .sign,.next .sign', 'roll'], ['.panel h3,.panel .say', 'up', .09], ['.panel .ticks li', 'left', .1], ['.panel .logos .disc', 'pop', .05], ['.panel .btns,.projects .note', 'up'], ['.panel .screen', 'swing'],
      ['.wk-list button', 'left', .06], ['.wk-pane .film,.mon .film,.cinema .player,.arch .scroll', 'open'], ['.wk-pane .txt,.wk-pane .seen', 'up', .1], ['.replay:not(.flip) .side', 'left'], ['.replay.flip .side', 'right'], ['.replay h3', 'up'], ['.beats button', 'up', .09], ['.solved>li>*', 'up', .1], ['.eyes button', 'right', .1],
      ['.kit h3', 'left'], ['.kit .tool,.used li', 'pop', .04], ['.tools .key>span', 'up', .05], ['.ways>*,.out .three p', 'pop', .1], ['.contact .btns,.used .more,.arch figcaption,.duo p', 'up', .08], ['.chap button', 'up', .045], ['.next>:not(.sign)', 'left', .08], ['.foot p', 'up', .07],
      ...(phone ? [['.role,.creed,.pin .btns', 'up', .1]] : []), ...(line ? [['.also .stop', 'pop', .09]] : []), ...(matchMedia('(min-width:1000px)').matches ? [] : [['.steps .pic', 'open'], ['.steps h3,.steps p,.steps .vals', 'up', .08]])];
    const kind = new Map(), all = $$(plan.map(p => p[0]).join(',')), rank = new Map(all.map((e, i) => [e, i])), wait = new Set();
    plan.forEach(([q, type, gap = .07], n) => $$(q).forEach(e => { if (!kind.has(e)) kind.set(e, { type, gap, n }); }));
    const there = e => { wait.delete(e); io.unobserve(e); e.classList.remove('rv', 'in', 'rv-' + kind.get(e).type); e.style.removeProperty('--d'); };
    const arrive = L => {
      const now = L.filter(e => wait.has(e)).sort((a, b) => rank.get(a) - rank.get(b)); if (!now.length) return; const nth = new Map();
      for (const e of now) { const k = kind.get(e), key = e.parentElement, i = nth.get(key) || 0; nth.set(key, i + 1); wait.delete(e); io.unobserve(e); e.style.setProperty('--d', Math.min(.75, i * k.gap).toFixed(3) + 's'); e.classList.add('in'); const last = k.type === 'words' ? $$('.w', e).pop() : e, end = v => { if (v.target !== e && k.type !== 'words') return; if (k.type === 'words' && v.target !== last) return; e.removeEventListener('animationend', end); there(e); }; e.addEventListener('animationend', end); }
      passed();
    }, io = new IntersectionObserver(L => arrive(L.filter(e => e.isIntersecting).map(e => e.target)), { rootMargin: '0px 0px -8% 0px' });
    /* parts that a jump or a fast scroll has passed over are simply there when the visitor comes back to them */
    const gone = e => { const r = e.getBoundingClientRect(); return r.bottom < 0 && (r.width || r.height); }, passed = () => { for (const e of [...wait]) if (gone(e)) there(e); for (const h of [...heads]) if (gone(h)) reveal(h); };
    let idle = 0; addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(() => { passed(); if (scrollY + innerHeight > root.scrollHeight - 8) arrive([...wait].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight; })); }, 160); }, { passive: true });
    const above = all.map(e => e.getBoundingClientRect().bottom < -40 && e.offsetParent);
    all.forEach((e, i) => { const k = kind.get(e); if (above[i] || getComputedStyle(e).display === 'none') return; if (k.type === 'words') words(e).forEach((w, n) => w.style.setProperty('--i', n)); wait.add(e); e.classList.add('rv', 'rv-' + k.type); io.observe(e); });
    /* motion paused: whatever is still waiting, or on its way, is simply there */
    addEventListener('still', () => { if (!still) return; $$('.rv').forEach(there); [...heads].forEach(reveal); $$('.pop-in.go').forEach(h => h.classList.remove('go')); });
    /* coloured sections open from a narrower sheet to the full width */
    const sheets = $$('.work,.tools,.out,.used').map(e => ({ e, i: layer(e, 'sheet') })); sheets.forEach(o => o.e.classList.add('sheeted')); if (sheets.length) follow.add({ lag: .06, tiny: .5, goal: () => scrollY, size: () => sheets.forEach(o => { o.y = o.e.getBoundingClientRect().top + scrollY; }), draw: s => sheets.forEach(o => { const k = soft(part(innerHeight - (o.y - s), 0, innerHeight * .75)).toFixed(3); if (k === o.k) return; o.k = k; o.i.style.transform = `scaleX(${lerp(.9, 1, k).toFixed(4)})`; o.i.style.borderRadius = `${((1 - k) * 90).toFixed(1)}px ${((1 - k) * 90).toFixed(1)}px 0 0`; }) });
  }

  /* project panels turn towards the pointer */
  if (!calm && matchMedia('(hover:hover) and (min-width:901px)').matches) $$('.panel').forEach(p => { const s = $('.screen', p); p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); s.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .75) * -5 + 'deg'); s.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -4 + 'deg'); }); p.addEventListener('pointerleave', () => { s.style.removeProperty('--ry'); s.style.removeProperty('--rx'); }); });

  /* copy the email address or the phone number */
  $$('[data-copy]').forEach(b => { const was = b.textContent; b.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(b.dataset.copy); } catch { ok = false; } b.textContent = ok ? 'Copied' : b.dataset.copy; setTimeout(() => { b.textContent = was; }, 2200); }); });

  /* the link to the security checks only makes sense on the live address */
  const pipe = $('#pipe'); if (pipe && location.hostname.endsWith('github.io')) pipe.hidden = false;
  window.ready = true;
}

/* preview only: the PDF files are part of the website folder, not of this preview */
{
  const note = document.createElement('p'); note.setAttribute('role', 'status');
  note.style.cssText = 'position:fixed;left:50%;bottom:26px;z-index:99;margin:0;padding:15px 24px;border-radius:99px;background:#fbf5e9;color:#0b0d22;font-weight:700;font-size:17px;line-height:1.3;box-shadow:0 18px 50px -12px rgba(0,0,0,.7);transform:translate(-50%,calc(100% + 40px));transition:transform .35s;max-width:92vw;text-align:center';
  document.body.append(note); let t = 0;
  document.addEventListener('click', e => { if (!e.target.closest('[data-file]')) return; e.preventDefault(); note.textContent = 'This PDF opens on the published website.'; note.style.transform = 'translate(-50%,0)'; clearTimeout(t); t = setTimeout(() => { note.style.transform = 'translate(-50%,calc(100% + 40px))'; }, 3200); });
}
