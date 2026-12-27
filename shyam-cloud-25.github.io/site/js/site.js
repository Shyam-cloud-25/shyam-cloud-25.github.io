/* Behaviour of the portfolio: the opening loop, videos that play only while they are visible, replays, tabs and walkthroughs. */
{
  const root = document.documentElement, body = document.body, up = body.dataset.up || '', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.800v12.400L14 8z" fill="currentColor"/></svg>', PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.600v12H3zM9.400 2H13v12H9.400z" fill="currentColor"/></svg>';
  let still = calm; try { still = still || localStorage.getItem('still') === '1'; } catch { }

  /* top bar */
  const bar = $('.top'), burger = $('.burger');
  if (bar) {
    const solid = () => bar.classList.toggle('solid', scrollY > 30); solid(); addEventListener('scroll', solid, { passive: true });
    const menu = on => { bar.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
    burger.addEventListener('click', () => menu(!bar.classList.contains('open')));
    $('nav', bar).addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });
  }

  /* headings spring open when they come into view */
  const pops = $$('.pop');
  if (!calm && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); e.target.classList.add('go'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .5 });
    pops.forEach(h => { if (h.getBoundingClientRect().top > innerHeight) h.classList.add('wait'); seen.observe(h); });
  }

  /* still pictures of the recordings arrive shortly before they are needed */
  const soon = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: on }) => { if (on) { v.poster = v.dataset.poster; soon.unobserve(v); } }), { rootMargin: '900px 0px' });
  $$('video[data-poster]').forEach(v => soon.observe(v));

  /* short silent recordings: loaded and played only while they are on screen */
  const shown = new Set(), held = new WeakSet();
  const go = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!still && !held.has(v)) v.play().catch(() => { }); };
  const watch = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: on }) => { if (on) { shown.add(v); go(v); } else { shown.delete(v); v.pause(); } }), { threshold: .3 });
  $$('video[data-src]').forEach(v => watch.observe(v));

  /* the living loop around the photo */
  const host = $('.hero .loop'), now = $('.stage-now'), hold = $('[data-still]');
  if (host && window.DevLoop) {
    const small = matchMedia('(max-width:900px)').matches, face = $('.disc img', now), name = $('.t b', now), does = $('.t span', now);
    const lp = DevLoop(host, { icons: up + 'logos/', r: small ? 50 : 35, labels: !small, period: 22, onstage: (i, s) => { if (!s) return; face.src = up + 'logos/' + s.icon; name.textContent = s.name; does.textContent = s.does; } });
    let t = still ? 3.4 : 0, last = 0, run = false, vis = true;
    const tick = n => { if (!run) return; t += Math.min(.05, (n - last) / 1000 || 0); last = n; lp.draw(t); requestAnimationFrame(tick); };
    const set = () => { const want = vis && !still && !document.hidden; if (want && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } else if (!want) run = false; };
    lp.draw(t); new IntersectionObserver(([e]) => { vis = e.isIntersecting; set(); }).observe($('.hero')); document.addEventListener('visibilitychange', set); addEventListener('still', set); set();
    /* a little depth when the pointer moves */
    if (!calm && matchMedia('(hover:hover) and (min-width:901px)').matches) { const hero = $('.hero'), sky = $('.sky', hero), land = $('.land', hero), fig = $('.figure', hero); hero.addEventListener('pointermove', e => { if (still) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; sky.style.transform = `translate(${x * -8}px,${y * -5}px)`; land.style.transform = `translate(${x * -18}px,${y * -9}px)`; fig.style.transform = `translate(${x * 12}px,${Math.max(0, y * 6)}px)`; }); }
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

  /* project panels slide over one another, but only where each one fits on the screen */
  const deck = $('.projects .wrap'), panels = $$('.panel');
  if (deck && panels.length) { const fit = () => deck.classList.toggle('stack', innerWidth >= 1080 && Math.max(...panels.map(p => p.offsetHeight)) + 78 + 50 < innerHeight); fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
    /* keyboard: a panel that others have slid over comes back into view when something in it gets the focus */
    deck.addEventListener('focusin', e => { const p = e.target.closest('.panel'); if (!p || !deck.classList.contains('stack') || !e.target.matches(':focus-visible')) return; deck.classList.remove('stack'); const y = p.getBoundingClientRect().top + scrollY; deck.classList.add('stack'); scrollTo({ top: y - 84, behavior: 'instant' }); }); }

  /* project panels turn towards the pointer */
  if (!calm && matchMedia('(hover:hover) and (min-width:901px)').matches) $$('.panel').forEach(p => { const s = $('.screen', p); p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); s.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .75) * -5 + 'deg'); s.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -4 + 'deg'); }); p.addEventListener('pointerleave', () => { s.style.removeProperty('--ry'); s.style.removeProperty('--rx'); }); });

  /* copy the email address */
  $$('[data-copy]').forEach(b => { const was = b.textContent; b.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(b.dataset.copy); } catch { ok = false; } b.textContent = ok ? 'Copied' : b.dataset.copy; setTimeout(() => { b.textContent = was; }, 2200); }); });

  /* the link to the publishing pipeline only makes sense on the live address */
  const pipe = $('#pipe'); if (pipe && location.hostname.endsWith('github.io')) pipe.hidden = false;
}
