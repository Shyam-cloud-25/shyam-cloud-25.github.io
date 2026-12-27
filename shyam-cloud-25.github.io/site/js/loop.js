/* The living DevSecOps loop: eight stages on one figure-eight track, each with the real tool and the check that runs there.
   Used by the website opening and by the film. draw(t) is a pure function of time in seconds. */
window.DevLoop = (host, opt = {}) => {
  const NS = 'http://www.w3.org/2000/svg', id = 'lp' + Math.random().toString(36).slice(2, 7), icons = opt.icons || 'icons/';
  const D = 'M500 210C440 120 350 40 240 40C130 40 56 118 56 210C56 302 130 380 240 380C350 380 440 300 500 210C560 120 650 40 760 40C870 40 944 118 944 210C944 302 870 380 760 380C650 380 560 300 500 210Z';
  const S = opt.stages || DevLoop.STAGES, el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
  const svg = el('svg', { viewBox: '0 0 1000 420', class: 'lp', 'aria-hidden': 'true' }); host.append(svg);
  svg.innerHTML = `<defs><linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="40" y1="60" x2="960" y2="360"><stop offset="0" stop-color="#35e0ea"/><stop offset=".27" stop-color="#2c82ff"/><stop offset=".5" stop-color="#6a5cff"/><stop offset=".62" stop-color="#10bd86"/><stop offset="1" stop-color="#d4ee48"/></linearGradient></defs>`;
  const P = (w, o, c = `url(#${id}a)`, x = {}) => { const e = el('path', { d: D, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-opacity': o, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...x }); svg.append(e); return e; };
  const base = [P(74, .07), P(52, .12), P(36, .42, '#0b0d22'), P(25, 1), P(2.4, .55, '#fff', { transform: 'translate(0 -8)' })], len = base[3].getTotalLength(), at = f => base[3].getPointAtLength(((f % 1) + 1) % 1 * len);
  const arrows = el('g', { fill: 'none', stroke: '#0b0d22', 'stroke-opacity': .42, 'stroke-width': 4.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); svg.append(arrows);
  for (let i = 0; i < 34; i++) { const f = i / 34, a = at(f - .002), b = at(f + .002), g = el('path', { d: 'M-5 -6.500L3 0L-5 6.500', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 57.2958).toFixed(1)})` }); arrows.append(g); }
  const comet = [[27, .22, 260], [19, .55, 190], [9, 1, 120]].map(([w, o, l]) => { const e = P(w, o, '#fff'); e._l = l; return e; });
  const words = [['DEV', 236], ['OPS', 764]].map(([w, x]) => { const e = el('text', { x, y: 232, 'text-anchor': 'middle', class: 'lp-w' }, w); svg.append(e); return e; });
  const r = opt.r || 35, im = r * 1.2, nodes = S.map(s => { const q = at(s.at), g = el('g', { transform: `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})` }), k = el('g'); k.append(el('circle', { r: r + 9, fill: '#0b0d22', 'fill-opacity': .5 }), el('circle', { r: r + 4.500, fill: s.ring || (s.at < .5 ? '#36c4f5' : '#63d86f') })); const halo = el('circle', { r: r + 4.500, fill: '#fff', opacity: 0 }); k.append(halo, el('circle', { r, fill: '#fbf5e9' }), el('image', { href: icons + s.icon, x: -im / 2, y: -im / 2, width: im, height: im, preserveAspectRatio: 'xMidYMid meet' })); g.append(k);
    const [dx, dy, an] = s.label, tx = el('text', { x: dx, y: dy, 'text-anchor': an || 'middle', class: 'lp-n' }, s.name); if (opt.labels !== false) g.append(tx); svg.append(g); return { g, k, tx, halo, f: s.at }; });
  const cl = v => Math.min(1, Math.max(0, v)), back = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2), out = t => 1 - Math.pow(1 - t, 3), PERIOD = opt.period || 14;
  let active = -1;
  /* t: seconds since the loop started to appear */
  const draw = t => {
    const g = out(cl(t / 1.5)); for (const e of [...base, ...comet]) if (g < 1) { if (base.includes(e)) e.style.strokeDasharray = `${len * g} ${len}`; } else if (base.includes(e) && e.style.strokeDasharray) e.style.strokeDasharray = '';
    arrows.style.opacity = cl((t - 1.1) / .5); words.forEach((e, i) => { e.style.opacity = cl((t - .9 - i * .15) / .4); });
    const f = ((t - 1.3) / PERIOD) % 1, on = t > 1.3; for (const e of comet) { e.style.opacity = on ? cl((t - 1.3) / .4) : 0; e.style.strokeDasharray = `${e._l} ${len - e._l}`; e.style.strokeDashoffset = -(f * len - e._l); }
    let best = -1, bd = 9; nodes.forEach((n, i) => { const a = .55 + i * .11, k = t < a ? 0 : back(cl((t - a) / .4)), d = ((f - n.f) % 1 + 1) % 1, hit = on && d < .115 ? 1 - Math.abs(d - .04) / .075 : 0, h = cl(hit); if (on && d < bd) { bd = d; best = i; } n.k.setAttribute('transform', `scale(${(k * (1 + .17 * h)).toFixed(3)})`); n.halo.setAttribute('opacity', h.toFixed(2)); n.halo.setAttribute('r', (r + 4.5 + 6 * h).toFixed(1)); n.tx.style.opacity = cl((t - a - .15) / .3); });
    if (best !== active) { active = best; opt.onstage && opt.onstage(best, S[best]); } return best;
  };
  return { svg, draw, nodes, stages: S, PERIOD };
};
DevLoop.STAGES = [
  { name: 'Plan', icon: 'terraform.svg', at: .100, label: [0, -52], does: 'Terraform plans are checked by Checkov' },
  { name: 'Code', icon: 'github.svg', at: .176, label: [0, -52], does: 'Gitleaks looks for secrets in every change' },
  { name: 'Build', icon: 'docker.svg', at: .254, label: [0, 66], does: 'Multi-stage Docker images with cached layers' },
  { name: 'Test', icon: 'sonar.svg', at: .340, label: [0, 66], does: 'Unit tests and a SonarQube quality gate' },
  { name: 'Release', icon: 'trivy.svg', at: .600, label: [0, -52], does: 'Trivy scans the image, then a person approves' },
  { name: 'Deploy', icon: 'kubernetes.svg', at: .676, label: [0, -52], does: 'The same tested image rolls out on Kubernetes' },
  { name: 'Operate', icon: 'azure.svg', at: .754, label: [0, 66], does: 'Least privilege roles and no stored passwords' },
  { name: 'Monitor', icon: 'grafana.svg', at: .840, label: [0, 66], does: 'Prometheus and Grafana watch every service' }];
