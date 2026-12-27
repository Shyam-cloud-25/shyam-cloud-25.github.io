/* The living DevSecOps loop: eight stages on one figure-eight track, each with the real tool and the check that runs there.
   Used by the website opening and by the film. draw(t, push) is a pure function: t is the time in seconds, push moves the S and the C
   of SEC apart to make room for the photo that stands in front of the E (0 together, 1 apart). */
window.DevLoop = (host, opt = {}) => {
  const NS = 'http://www.w3.org/2000/svg', id = 'lp' + Math.random().toString(36).slice(2, 7), icons = opt.icons || 'icons/';
  const D = 'M500 210C440 120 350 40 240 40C130 40 56 118 56 210C56 302 130 380 240 380C350 380 440 300 500 210C560 120 650 40 760 40C870 40 944 118 944 210C944 302 870 380 760 380C650 380 560 300 500 210Z';
  const S = opt.stages || DevLoop.STAGES, el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
  const svg = el('svg', { viewBox: '0 0 1000 420', class: 'lp', 'aria-hidden': 'true' }); host.append(svg);
  svg.innerHTML = `<defs><linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="40" y1="60" x2="960" y2="360"><stop offset="0" stop-color="#35e0ea"/><stop offset=".27" stop-color="#2c82ff"/><stop offset=".5" stop-color="#6a5cff"/><stop offset=".62" stop-color="#10bd86"/><stop offset="1" stop-color="#d4ee48"/></linearGradient><radialGradient id="${id}b"><stop offset="0" stop-color="#1b1450" stop-opacity=".62"/><stop offset=".5" stop-color="#1b1450" stop-opacity=".42"/><stop offset="1" stop-color="#1b1450" stop-opacity="0"/></radialGradient></defs>`;
  const P = (w, o, c = `url(#${id}a)`, x = {}) => { const e = el('path', { d: D, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-opacity': o, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...x }); svg.append(e); return e; };
  const base = [P(74, .07), P(52, .12), P(36, .42, '#0b0d22'), P(25, 1), P(2.4, .55, '#fff', { transform: 'translate(0 -8)' })], len = base[3].getTotalLength(), at = f => base[3].getPointAtLength(((f % 1) + 1) % 1 * len);
  const arrows = el('g', { fill: 'none', stroke: '#0b0d22', 'stroke-opacity': .42, 'stroke-width': 4.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); svg.append(arrows);
  for (let i = 0; i < 34; i++) { const f = i / 34, a = at(f - .002), b = at(f + .002), g = el('path', { d: 'M-5 -6.500L3 0L-5 6.500', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 57.2958).toFixed(1)})` }); arrows.append(g); }
  const comet = [[27, .22, 260], [19, .55, 190], [9, 1, 120]].map(([w, o, l]) => { const e = P(w, o, '#fff'); e._l = l; return e; });
  const words = (opt.words || [236, 764]).map((x, i) => [['DEV', 'OPS'][i], x]).map(([w, x]) => { const e = el('text', { x, y: 232, 'text-anchor': 'middle', class: 'lp-w' }, w); svg.append(e); return e; });
  const pool = el('ellipse', { cx: 500, cy: 208, rx: 150, ry: 74, fill: `url(#${id}b)`, opacity: 0 }); svg.append(pool);
  const sec = [['S', 440, opt.gap ? 500 - opt.gap : 398], ['E', 500, 500], ['C', 562, opt.gap ? 500 + opt.gap : 603]].map(([w, x, z]) => { const e = el('text', { y: 232, 'text-anchor': 'middle', class: 'lp-w lp-s', opacity: 0 }, w); svg.append(e); return { e, x, z }; });
  const r = opt.r || 35, im = r * 1.2, nodes = S.map(s => { const q = at(s.at), g = el('g', { transform: `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})` }), k = el('g'); k.append(el('circle', { r: r + 9, fill: '#0b0d22', 'fill-opacity': .5 }), el('circle', { r: r + 4.500, fill: opt.ring === 'line' ? `url(#${id}a)` : s.at < .5 ? '#36c4f5' : '#63d86f' })); const halo = el('circle', { r: r + 4.500, fill: '#fff', opacity: 0 }); k.append(halo, el('circle', { r, fill: '#fbf5e9' }), el('image', { href: icons + s.icon, x: -im / 2, y: -im / 2, width: im, height: im, preserveAspectRatio: 'xMidYMid meet' })); g.append(k);
    const [dx, dy, an] = s.label, tx = el('text', { x: dx, y: dy, 'text-anchor': an || 'middle', class: 'lp-n' }, s.name); if (opt.labels !== false) g.append(tx); svg.append(g); return { g, k, tx, halo, f: s.at }; });
  const cl = v => Math.min(1, Math.max(0, v)), back = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2), out = t => 1 - Math.pow(1 - t, 3), PERIOD = opt.period || 14;
  /* write an attribute or a style only when it has changed: most of the picture stands still most of the time */
  const put = (e, k, v) => { const c = e._was || (e._was = {}); if (c[k] !== v) { c[k] = v; e.setAttribute(k, v); } }, sty = (e, k, v) => { const c = e._was || (e._was = {}); if (c[k] !== v) { c[k] = v; e.style[k] = v; } };
  let active = -1;
  /* t: seconds since the loop started to appear */
  const draw = (t, push = 1) => {
    const g = out(cl(t / 1.5)); for (const e of base) { sty(e, 'strokeDasharray', g < 1 ? `${(len * g).toFixed(1)} ${len}` : ''); sty(e, 'visibility', t > 0 ? '' : 'hidden'); }
    sty(arrows, 'opacity', cl((t - 1.1) / .5).toFixed(3)); words.forEach((e, i) => sty(e, 'opacity', cl((t - .9 - i * .15) / .4).toFixed(3)));
    sec.forEach(({ e, x, z }, i) => { const a = cl((t - 1.15 - i * .07) / .32), k = a > 0 ? .4 + .6 * back(a) : .4; put(e, 'opacity', a.toFixed(3)); put(e, 'transform', `translate(${(x + (z - x) * push).toFixed(1)} 0) translate(0 204) scale(${k.toFixed(3)}) translate(0 -204)`); });
    put(pool, 'opacity', (cl((t - 1.05) / .3) * (1 - cl(push * 1.6))).toFixed(3));
    const f = ((t - 1.3) / PERIOD) % 1, on = t > 1.3; for (const e of comet) { sty(e, 'opacity', on ? cl((t - 1.3) / .4).toFixed(3) : '0'); sty(e, 'strokeDasharray', `${e._l} ${(len - e._l).toFixed(1)}`); sty(e, 'strokeDashoffset', (-(f * len - e._l)).toFixed(1)); }
    let best = -1, bd = 9; nodes.forEach((n, i) => { const a = .55 + i * .11, k = t < a ? 0 : back(cl((t - a) / .4)), d = ((f - n.f) % 1 + 1) % 1, hit = on && d < .115 ? 1 - Math.abs(d - .04) / .075 : 0, h = cl(hit); if (on && d < bd) { bd = d; best = i; } put(n.k, 'transform', `scale(${(k * (1 + .17 * h)).toFixed(3)})`); put(n.halo, 'opacity', h.toFixed(2)); put(n.halo, 'r', (r + 4.5 + 6 * h).toFixed(1)); sty(n.tx, 'opacity', cl((t - a - .15) / .3).toFixed(3)); });
    if (best !== active) { active = best; opt.onstage && opt.onstage(best, S[best]); } return best;
  };
  return { svg, draw, nodes, stages: S, PERIOD };
};
DevLoop.STAGES = [
  { name: 'Plan', icon: 'terraform.svg', at: .100, label: [0, -52], does: 'Terraform plans are checked by Checkov' },
  { name: 'Code', icon: 'github.svg', at: .176, label: [0, -52], does: 'Gitleaks looks for secrets in every change' },
  { name: 'Build', icon: 'docker.svg', at: .254, label: [0, 66], does: 'Multi-stage Docker images with cached layers' },
  { name: 'Test', icon: 'sonar.svg', at: .340, label: [0, 66], does: 'Unit tests and a SonarCloud quality gate' },
  { name: 'Release', icon: 'trivy.svg', at: .600, label: [0, -52], does: 'Trivy scans the image, then a person approves' },
  { name: 'Deploy', icon: 'kubernetes.svg', at: .676, label: [0, -52], does: 'The same tested image rolls out on Kubernetes' },
  { name: 'Operate', icon: 'azure.svg', at: .754, label: [0, 66], does: 'Least privilege roles and no stored passwords' },
  { name: 'Monitor', icon: 'grafana.svg', at: .840, label: [0, 66], does: 'Prometheus and Grafana watch every service' }];
