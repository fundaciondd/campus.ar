/* Sección 2: choque elástico entre esferas, visto desde arriba. Unidades SI.
   Golpe: J = F·Δt (Δt = 10 ms) → v = J/m. Choque entre esferas perfectamente elástico (e = 1).
   Frenado: a = μ·g. Baranda y piedras devuelven el 85 % de la velocidad normal. */
(function (root) {
  const G = 9.81, W = 4, H = 2.4, R0 = .1, RH = .16, TC = .01, DT = 1 / 240, EB = .85;
  const MATB = { madera: { n: 'Madera', d: 720 }, marmol: { n: 'Mármol', d: 2700 }, hierro: { n: 'Hierro', d: 7800 } };
  const masa = m => 4 / 3 * Math.PI * R0 ** 3 * MATB[m].d;
  // rapidez máxima con la que una esfera cae en un agujero en lugar de pasar por encima
  const VCAE = (2 * RH - R0) * Math.sqrt(G / (2 * R0));
  const TAPA = [
    ['De frente', 'Medí la fuerza'], ['Al agujero', 'Ni corto ni largo'], ['Masas distintas', 'Madera, mármol y hierro'], ['De costado', 'Elegí el ángulo'], ['Entre piedras', 'Esquivá o rebotá'],
    ['Barro', 'Frena mucho más'], ['Con baranda', 'Usá el rebote'], ['En cadena', 'Tres esferas'], ['Pozos', 'Que no caiga la otra'], ['La gran cancha', 'Todo junto']
  ];
  function mesa(n) { return { B: n.bolas.map(b => ({ x: b.x, y: b.y, vx: 0, vy: 0, m: masa(b.mat), mat: b.mat, hoyo: -1, rec: 0, vmax: 0 })), n, t: 0, ev: [] }; }
  const golpear = (s, ang, F) => { const v = F * TC / s.B[0].m; s.B[0].vx = v * Math.cos(ang * Math.PI / 180); s.B[0].vy = v * Math.sin(ang * Math.PI / 180); };
  function pasoM(s) {
    const n = s.n, B = s.B; let mueve = false; s.t += DT;
    for (const b of B) {
      if (b.hoyo >= 0) continue; let v = Math.hypot(b.vx, b.vy); if (!v) continue;
      let mu = n.mu; for (const c of n.barro) if ((b.x - c.x) ** 2 + (b.y - c.y) ** 2 < c.r * c.r) mu = .3;
      const nv = Math.max(0, v - mu * G * DT); b.vx *= nv / v; b.vy *= nv / v; if (!nv) continue; mueve = true;
      b.x += b.vx * DT; b.y += b.vy * DT; b.rec += nv * DT; b.vmax = Math.max(b.vmax, nv);
      const reb = (nx, ny, pen) => { b.x += nx * pen; b.y += ny * pen; const k = b.vx * nx + b.vy * ny; if (k < 0) { b.vx -= (1 + EB) * k * nx; b.vy -= (1 + EB) * k * ny; s.ev.push({ t: 'baranda', x: b.x - nx * R0, y: b.y - ny * R0, v: -k }); } };
      if (b.x < R0) reb(1, 0, R0 - b.x); if (b.x > W - R0) reb(-1, 0, b.x - W + R0); if (b.y < R0) reb(0, 1, R0 - b.y); if (b.y > H - R0) reb(0, -1, b.y - H + R0);
      for (const o of n.obst) { const ex = o.x2 - o.x, ey = o.y2 - o.y, L = ex * ex + ey * ey, k = L ? Math.max(0, Math.min(1, ((b.x - o.x) * ex + (b.y - o.y) * ey) / L)) : 0, dx = b.x - o.x - ex * k, dy = b.y - o.y - ey * k, d = Math.hypot(dx, dy), m = R0 + o.r; if (d < m && d > 0) reb(dx / d, dy / d, m - d); }
      for (let h = 0; h < n.hoyos.length; h++) { const q = n.hoyos[h], d = Math.hypot(b.x - q.x, b.y - q.y); if (d < RH && Math.hypot(b.vx, b.vy) < VCAE * Math.sqrt(1 - (d / RH) ** 2)) { b.hoyo = h; b.vx = b.vy = 0; s.ev.push({ t: 'hoyo', x: q.x, y: q.y }); } }
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.hoyo >= 0 || b.hoyo >= 0) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R0 || !d) continue;
      const nx = dx / d, ny = dy / d, pen = 2 * R0 - d, M = a.m + b.m; a.x -= nx * pen * b.m / M; a.y -= ny * pen * b.m / M; b.x += nx * pen * a.m / M; b.y += ny * pen * a.m / M;
      const k = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (k <= 0) continue; const J = 2 * k * a.m * b.m / M; // conserva momento y energía
      a.vx -= J / a.m * nx; a.vy -= J / a.m * ny; b.vx += J / b.m * nx; b.vy += J / b.m * ny; if (b.v0 === undefined) b.v0 = Math.hypot(b.vx, b.vy); s.ev.push({ t: 'choque', x: a.x + nx * R0, y: a.y + ny * R0, v: k, J }); mueve = true;
    }
    return mueve;
  }
  function gano(s) {
    const n = s.n, b = s.B[s.B.length - 1]; if (n.trampas && s.B[0].hoyo >= 0) return false;
    if (n.meta === 'zona') return b.hoyo < 0 && Math.hypot(b.x - n.zona.x, b.y - n.zona.y) < n.zona.r; return b.hoyo === 0;
  }
  function correr(n, ang, F) { const s = mesa(n); golpear(s, ang, F); let i = 0; while (pasoM(s) && i++ < 3600) if (s.B[s.B.length - 1].hoyo >= 0 && !n.trampas) break; return s; }

  function generar(i, seed) {
    let q = (i + 1) * 7331 + seed * 104729 + 17; const R = () => (q = q * 16807 % 2147483647) / 2147483647, U = (a, b) => a + R() * (b - a), el = a => a[R() * a.length | 0], r2 = x => Math.round(x * 100) / 100; for (let k = 0; k < 4; k++) R();
    const e = Math.floor(i / 20), f = (i % 20) / 19, g = e === 9, n = { i, etapa: e, reg: e % 5, mu: el(f < .3 ? [.06] : [.05, .06, .08]), bolas: [], hoyos: [], barro: [], obst: [], fijo: e < 3, meta: 'hoyo' };
    if (e === 0 || (e === 2 && i % 2) || (e === 5 && i % 3 === 0)) n.meta = 'zona';
    const mats = ['madera', 'marmol', 'hierro'], m1 = e < 2 || (e === 3 && f < .5) ? 'marmol' : el(mats), nb = e === 7 || (g && i % 2) ? 3 : 2, P = [];
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), libre = (p, d) => P.every(z => dist(z, p) > d + (z.r || 0)), dentro = (p, m) => p.x > m && p.x < W - m && p.y > m && p.y < H - m;
    const pon = (m, d) => { for (let k = 0; k < 60; k++) { const p = { x: r2(U(m, W - m)), y: r2(U(m, H - m)) }; if (libre(p, d)) return p; } return null; };
    const mat = j => j ? (e === 2 ? el(mats.filter(z => z !== m1)) : e < 2 || (e === 3 && f < .5) ? 'marmol' : g ? el(mats) : m1) : m1;
    let meta;
    if (n.fijo) {
      const a = e === 0 && f < .3 ? 0 : U(-.5, .5) + (R() < .5 ? Math.PI : 0), d1 = U(.5, 1), d2 = U(.6 + f * .3, 1.2 + f * 1), p = { x: 0, y: 0 }, b = { x: Math.cos(a) * d1, y: Math.sin(a) * d1 }, c = { x: Math.cos(a) * (d1 + d2), y: Math.sin(a) * (d1 + d2) };
      const ox = U(.3 - Math.min(0, c.x), W - .3 - Math.max(0, c.x)), oy = U(.3 - Math.min(0, c.y), H - .3 - Math.max(0, c.y)); for (const z of [p, b, c]) { z.x += ox; z.y += oy; }
      if (![p, b, c].every(z => dentro(z, .28))) return null; n.bolas = [{ ...p, mat: m1 }, { ...b, mat: mat(1) }]; meta = c; n.ang = (a * 180 / Math.PI + 360) % 360; P.push(p, b, c);
    } else {
      const c = { x: r2(U(.3, W - .3)), y: r2(U(.3, H - .3)) }; meta = c; P.push(c);
      let u = c; const cad = []; for (let k = nb - 1; k >= 0; k--) { let p; for (let t = 0; t < 40; t++) { const a = U(0, 6.283), d = U(.5, k ? 1.3 : 1.5); p = { x: r2(u.x + Math.cos(a) * d), y: r2(u.y + Math.sin(a) * d) }; if (dentro(p, .3) && libre(p, .4)) break; p = null; } if (!p) return null; P.push(p); cad.unshift(p); u = p; }
      n.bolas = cad.map((p, j) => ({ ...p, mat: mat(j) }));
    }
    if (n.meta === 'zona') n.zona = { x: meta.x, y: meta.y, r: e === 0 ? .24 - f * .09 : .2 }; else n.hoyos.push({ x: meta.x, y: meta.y });
    const medio = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }), ult = n.bolas[n.bolas.length - 1];
    if (e === 4 || g) for (let k = 0; k < 2 + Math.round(f * 3); k++) { const p = pon(.25, .42); if (p) { const o = { x: p.x, y: p.y, x2: p.x, y2: p.y, r: r2(U(.09, .17)) }; n.obst.push(o); P.push(o); } }
    if (e === 6 || (g && i % 3 === 0)) { const p = medio(ult, meta, .5), a = Math.atan2(meta.y - ult.y, meta.x - ult.x) + Math.PI / 2, l = U(.16, .3); n.obst.push({ x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l, x2: p.x - Math.cos(a) * l, y2: p.y - Math.sin(a) * l, r: .055 }); if (dist(ult, meta) < .75) return null; }
    if (e === 5 || (g && i % 4 === 1)) for (let k = 0; k < 1 + Math.round(f * 2); k++) { const p = k ? { x: U(.4, 3.6), y: U(.4, 2) } : medio(ult, meta, U(.35, .6)); n.barro.push({ x: r2(p.x), y: r2(p.y), r: r2(U(.2, .36)) }); }
    if (e === 8 || (g && i % 4 === 2)) { n.trampas = true; for (let k = 0; k < 2 + Math.round(f * 2); k++) { const p = pon(.25, .42); if (p) { n.hoyos.push(p); P.push(p); } } if (n.hoyos.length < 2) return null; }
    n.m1 = masa(m1); const mx = n.m1 * 4.2 / TC; n.pf = mx > 3000 ? 20 : mx > 900 ? 5 : 2; n.fmax = Math.floor(mx / n.pf) * n.pf; n.fmin = n.pf * Math.round(n.fmax * .08 / n.pf);
    return n;
  }
  // busca tiros ganadores y mide cuánto margen dejan
  function resolver(n) {
    const redF = F => Math.round(F / n.pf) * n.pf, ok = (a, F) => F >= n.fmin && F <= n.fmax && gano(correr(n, a, F));
    if (n.fijo) { const H = []; for (let F = n.fmin; F <= n.fmax; F += n.pf) if (ok(n.ang, F)) H.push(F); if (H.length < 3) return null; let best = [0, 0], a = 0; for (let k = 0; k < H.length; k++) { if (k && H[k] - H[k - 1] > n.pf) a = k; if (k - a >= best[1] - best[0]) best = [a, k]; } if (best[1] - best[0] < 3) return null; return { a: n.ang, F: H[(best[0] + best[1]) >> 1], pasa: H.length / ((n.fmax - n.fmin) / n.pf) }; }
    let mejor = null, tot = 0, c = 0; const cand = [];
    for (let a = 0; a < 360; a += 1) { // solo ángulos en los que la primera toca a otra
      const u = correrToca(n, a); if (!u) continue; for (let k = 1; k <= 14; k++) { c++; const F = redF(n.fmin + (n.fmax - n.fmin) * k / 14); if (ok(a, F)) { tot++; cand.push([a, F]); } } }
    for (let z = 0; z < Math.min(14, cand.length); z++) { const [a, F] = cand[Math.floor(z * cand.length / Math.min(14, cand.length))]; let p = 0; for (const da of [-.5, -.25, 0, .25, .5]) for (const df of [-.04, 0, .04]) if (ok(a + da, redF(F * (1 + df)))) p++; if (!mejor || p > mejor.p) mejor = { a, F, p }; }
    return mejor && mejor.p >= 8 ? { a: mejor.a, F: mejor.F, pasa: tot / (360 * 14), p: mejor.p } : null;
  }
  function correrToca(n, a) { const s = mesa(n); golpear(s, a, n.fmax); for (let k = 0; k < 700; k++) { s.ev.length = 0; pasoM(s); if (s.ev.some(e => e.t === 'choque')) return true; if (s.B[0].hoyo >= 0) return false; } return false; }

  const api = { W, H, R0, RH, TC, DT, G, MATB, masa, VCAE, TAPA, mesa, golpear, pasoM, gano, correr, generar, resolver };
  root.Choque = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
