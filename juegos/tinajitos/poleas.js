/* Sección 3: circuitos de poleas. Una traba sostiene cada pesa; al romperla, la pesa cae y tira de su cuerda.
   Jaula de masa m con cuerdas de ventaja k (1, 2 o 3) y pesas M:  a = g·(Σk·M − m) / (m + Σk²·M) */
(function (root) {
  const G = 9.81, DT = 1 / 120, RP = .28, X0 = 4.2, X1 = 15.4, TOPE = 10;
  const TAPA = [
    ['Seguí la cuerda', 'Dos circuitos'], ['Tres cuerdas', 'Se empiezan a cruzar'], ['Todas iguales', 'Cuerdas del mismo color'], ['El enredo', 'Cuatro circuitos'], ['¿Cuál alcanza?', 'Compará los kilos'],
    ['Polea móvil', 'Duplica la fuerza'], ['El cerrojo', 'Dos trabas'], ['Sumar fuerzas', 'Una sola no puede'], ['Escudos', 'Tiro por arriba'], ['El gran mecanismo', 'Todo junto']
  ];
  const BICHO = ['conejo', 'paloma', 'grillo', 'sapo', 'tortuga', 'erizo'];
  const TIRO = { x: .9, y: 1.75, m: .3, r: .025, vmax: 27, a0: -5, a1: 80, p0: .35 };
  // recta tangente a dos círculos con la cuerda dejando cada centro a su lado (s = +1 izquierda, −1 derecha)
  function tangente(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, ra = a.r * a.s, rb = b.r * b.s, c = Math.max(-1, Math.min(1, (ra - rb) / d)), q = Math.sqrt(1 - c * c), ux = dx / d, uy = dy / d;
    // normal a la izquierda de la dirección de la cuerda
    const nx = ux * c - uy * q, ny = uy * c + ux * q; return [[a.x - nx * ra, a.y - ny * ra], [b.x - nx * rb, b.y - ny * rb]];
  }
  function cuerda(N) {
    N.forEach((p, i) => { if (!p.r || !i || i === N.length - 1) { p.s = 1; if (!p.r) p.r = 0; return; } if (p.sf) { p.s = p.sf; return; } const a = N[i - 1], b = N[i + 1]; p.s = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x) >= 0 ? 1 : -1; });
    const out = []; for (let i = 0; i < N.length - 1; i++) out.push(tangente(N[i], N[i + 1])); return out;
  }
  // nodos de la cuerda c con la pesa bajada z metros
  function nodos(n, c, z) {
    const N = [], u = z / c.k, py = c.sal.tipo === 'jaula' ? n.jaula.y + n.jaula.h : c.sal.y, y = py + u, x = c.sal.x, p1 = c.pol[0];
    if (c.k === 1) N.push({ x, y, r: 0 });
    if (c.k === 2) N.push({ x: x - .22, y: p1.y - 1.1, r: 0, ancla: 1 }, { x, y: y + .42, r: .22, sf: 1, movil: 1 });
    if (c.k === 3) N.push({ x: x - .62, y, r: 0 }, { x: x - .42, y: p1.y - 1.15, r: .2, sf: -1, chica: 1 }, { x, y: y + .42, r: .22, sf: 1, movil: 1 });
    for (const p of c.pol) N.push({ x: p.x, y: p.y, r: RP, fija: 1 }); N.push({ x: c.pesa.x, y: c.pesa.y + .5 - z, r: 0 }); return N;
  }
  function generar(i, seed) {
    let q = (i + 1) * 9176 + seed * 65537 + 29; const R = () => (q = q * 16807 % 2147483647) / 2147483647, U = (a, b) => a + R() * (b - a), el = a => a[R() * a.length | 0]; for (let k = 0; k < 4; k++) R();
    const e = Math.floor(i / 20), f = i > 196 ? .58 : (i % 20) / 19, ultimo = e === 9, n = { i, etapa: e, reg: e % 5, bicho: BICHO[(i * 5 + e) % 6], cuerdas: [], escudos: [], colores: e < 2 || (e > 3 && e < 8 && f < .4) };
    // qué hay en la punta de cada cuerda
    let S; const dec = k => Array.from({ length: k }, (_, j) => ({ t: ['campana', 'balde', 'farol'][(j + i) % 3] }));
    const m = 5 * Math.round(U(6, 12)); n.jaula = { x: 13.2, y: .5, w: 2.1, h: 1.55, m };
    const c5 = x => Math.max(5, 5 * Math.round(x / 5)), modo = ultimo ? [4, 5, 6, 7][i % 4] : e;
    if (modo < 4 || modo === 8) S = [{ t: 'jaula', k: 1, M: c5(m * 1.6), ok: 1 }, ...dec([1, 2, 2, 3, 0, 0, 0, 0, 2 + (f > .5)][modo])];
    if (modo === 4) S = [{ t: 'jaula', k: 1, M: c5(m * 1.5), ok: 1 }, { t: 'jaula', k: 1, M: c5(m * U(.4, .75)) }, ...(f > .45 ? [{ t: 'jaula', k: 1, M: c5(m * U(.3, .8)) }] : dec(1))];
    if (modo === 5) S = [{ t: 'jaula', k: f > .5 ? el([2, 3]) : 2, M: c5(m * .75), ok: 1 }, { t: 'jaula', k: 1, M: c5(m * .8) }, ...dec(1 + (f > .6))];
    if (modo === 6) S = [{ t: 'jaula', k: 1, M: c5(m * 1.6), ok: 1 }, { t: 'cerrojo', k: 1, M: 20, ok: 1 }, ...dec(1 + (f > .5))];
    if (modo === 7) S = [{ t: 'jaula', k: 1, M: c5(m * .7), ok: 1 }, { t: 'jaula', k: f > .5 ? 2 : 1, M: c5(m * (f > .5 ? .35 : .7)), ok: 1 }, { t: 'jaula', k: 1, M: c5(m * .2) }, ...dec(f > .6 ? 1 : 0)];
    n.cerrojo = S.some(s => s.t === 'cerrojo'); if (ultimo && S.length < 5 && !n.cerrojo) S.push(...dec(1));
    // comprobación: solo el conjunto marcado alcanza (con ese número de trabas o menos)
    const J = S.filter(s => s.t === 'jaula'), need = J.filter(s => s.ok).length; let sirven = 0; for (let b = 1; b < 1 << J.length; b++) { const T = J.filter((_, j) => b >> j & 1); if (T.length <= need && T.reduce((a, s) => a + s.k * s.M, 0) > m * 1.02) sirven++; } if (sirven !== 1 || J.filter(s => s.ok).reduce((a, s) => a + s.k * s.M, 0) < m * 1.12) return null;
    n.pide = S.filter(s => s.ok).length; n.max = n.pide + 3;
    // lugares: pesas a la izquierda, salidas a la derecha
    const N = S.length, orden = S.map((_, j) => j); for (let k = N - 1; k > 0; k--) { const j = R() * (k + 1) | 0; [orden[k], orden[j]] = [orden[j], orden[k]]; }
    let jj = 0, dd = 0; const nj = J.length, PO = [], seg = [];
    const dseg = (p, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], L = ex * ex + ey * ey || 1, k = Math.max(0, Math.min(1, ((p.x - a[0]) * ex + (p.y - a[1]) * ey) / L)); return Math.hypot(p.x - a[0] - ex * k, p.y - a[1] - ey * k); };
    for (let j = 0; j < N; j++) {
      const s = S[j], sl = orden[j], c = { id: j, k: s.k || 1, ok: !!s.ok, M: s.M || el([10, 15, 20, 25]), pol: [], sal: null, pesa: null };
      if (s.t === 'jaula') c.sal = { tipo: 'jaula', x: n.jaula.x + (nj > 1 ? (jj++ / (nj - 1) - .5) * 1.7 : 0) }; else if (s.t === 'cerrojo') c.sal = { tipo: 'cerrojo', x: n.jaula.x + 1.55, y: 2.6 }; else c.sal = { tipo: s.t, x: [11.4, 10.45, 14.9][dd] + U(-.08, .08), y: [U(2.6, 3.3), U(4.2, 4.8), U(3.3, 4)][dd++], m: 4 };
      const px = X0 + .7 + sl * (4.5 / Math.max(2, N - 1)) + U(-.15, .15), py = U(3.1, 5.4) + (c.k > 1 ? .3 : 0); c.pesa = { x: px, y: py, w: .5 + Math.min(.42, c.M / 160), h: .5 }; if (n.cuerdas.some(o => Math.abs(o.pesa.x - px) < .85)) return null;
      const extra = [0, 1, 1 + (R() < .5), 1 + (R() < .5), 1, 1, 1, 1, 1, 1 + (R() < .4)][e] + (e === 0 && f > .5 ? 1 : 0); let bien = false;
      for (let t = 0; t < 90 && !bien; t++) {
        const sx = c.k > 1 ? c.sal.x + .22 - RP : c.sal.x - RP, ps = [{ x: sx, y: U(c.k > 1 ? 5.2 : Math.max(5, (c.sal.y || 0) + 1.6), 9) }]; let mal = false;
        for (let k = 0; k < extra; k++) ps.push({ x: U(X0 + .6, X1 - .6), y: U(5.6, 9.4) }); ps.push({ x: px + (R() < .5 ? -RP : RP), y: U(py + 1.3, 9.2) });
        for (let a = 0; a < ps.length; a++) { for (let b = a + 1; b < ps.length; b++) if (Math.hypot(ps[a].x - ps[b].x, ps[a].y - ps[b].y) < 1.15) mal = true; for (const o of PO) if (Math.hypot(ps[a].x - o.x, ps[a].y - o.y) < .85) mal = true; }
        if (mal) continue; c.pol = ps; const nn = nodos(n, c, 0), sg = cuerda(nn);
        for (let a = 1; a < nn.length - 1; a++) if (nn[a].fija) { const A = sg[a - 1], B = sg[a], u = [A[1][0] - A[0][0], A[1][1] - A[0][1]], v = [B[1][0] - B[0][0], B[1][1] - B[0][1]], co = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)); if (co > .9) mal = true; }
        // que ninguna cuerda pase por encima de una polea ajena
        for (const S1 of sg) { for (const o of PO) if (dseg(o, ...S1) < .42) mal = true; for (const p of n.cuerdas) if (dseg({ x: p.pesa.x, y: p.pesa.y }, ...S1) < .6) mal = true; }
        for (const S1 of seg) for (const p of ps) if (dseg(p, ...S1) < .42) mal = true; for (const S1 of seg) if (dseg({ x: px, y: py }, ...S1) < .6) mal = true;
        for (let a = 0; a < sg.length && !mal; a++) for (let b = 0; b < ps.length; b++) { const off = nn.length - ps.length - 1 + b; if (a !== off && a !== off - 1 && dseg(ps[b], ...sg[a]) < .4) mal = true; }
        if (!mal) { bien = true; PO.push(...ps); seg.push(...sg); }
      }
      if (!bien) return null; n.cuerdas.push(c);
    }
    if (e === 8 || ultimo) { const T = n.cuerdas.filter(c => c.ok), c = T[0]; n.escudos.push({ x: c.pesa.x - U(.8, 1.1), y: c.pesa.y - .95, w: .16, h: U(.9, 1.3) }); if (f > .5) { const o = n.cuerdas[n.cuerdas.length - 1]; n.escudos.push({ x: o.pesa.x - .85, y: o.pesa.y - .9, w: .16, h: 1 }); } for (const s of n.escudos) for (const d of n.cuerdas) if (Math.abs(d.pesa.x - s.x) < d.pesa.w / 2 + .15) return null; }
    return n;
  }
  function estado(n) { return { n, z: n.cuerdas.map(() => 0), v: n.cuerdas.map(() => 0), roto: n.cuerdas.map(() => false), u: 0, vu: 0, cer: !!n.cerrojo, libre: false, giro: n.cuerdas.map(() => 0), av: [] }; }
  const traba = c => ({ x: c.pesa.x, y: c.pesa.y - .16 });
  const caida = c => c.pesa.y - .35;
  function pasoS(s) {  // dinámica de pesas, cuerdas y jaula
    const n = s.n; let mueve = false, sum = 0, den = n.jaula.m;
    n.cuerdas.forEach((c, j) => { if (!s.roto[j] || c.sal.tipo !== 'jaula') return; if (s.z[j] < caida(c)) { sum += c.k * c.M; den += c.k * c.k * c.M; } });
    const lim = Math.min(...n.cuerdas.map((c, j) => c.sal.tipo === 'jaula' && s.roto[j] && c.k * c.M > 0 ? caida(c) / c.k : 9), 2.2);
    if (sum > n.jaula.m && !s.cer && s.u < lim) { s.vu += G * (sum - n.jaula.m) / den * DT; s.u = Math.min(lim, s.u + s.vu * DT); mueve = true; if (s.u >= .85 && !s.libre) { s.libre = true; s.av.push({ t: 'libre' }); } if (s.u >= lim) { s.vu = 0; s.av.push({ t: 'tope', x: n.jaula.x, y: 3 }); } }
    n.cuerdas.forEach((c, j) => {
      if (c.sal.tipo === 'jaula') { if (s.roto[j]) { s.z[j] = Math.max(s.z[j], s.u * c.k); } return; }
      if (!s.roto[j]) return; const mo = c.sal.tipo === 'cerrojo' ? 6 : 4, tope = Math.min(caida(c), c.pol[0].y - c.sal.y - .75);
      if (s.z[j] < tope) { s.v[j] += G * (c.M - mo) / (c.M + mo) * DT; s.z[j] = Math.min(tope, s.z[j] + s.v[j] * DT); mueve = true; if (c.sal.tipo === 'cerrojo' && s.z[j] > .5 && s.cer) { s.cer = false; s.av.push({ t: 'cerrojo', j }); } if (s.z[j] >= tope) { s.v[j] = 0; s.av.push({ t: c.sal.tipo, j, x: c.sal.x, y: c.sal.y + tope }); } }
    }); return mueve;
  }
  const lanzar = (ang, p) => { const a = ang * Math.PI / 180, v = TIRO.vmax * p; return { x: TIRO.x + .8 * Math.cos(a), y: TIRO.y + .8 * Math.sin(a), vx: v * Math.cos(a), vy: v * Math.sin(a) }; };
  function vuela(b) { const v = Math.hypot(b.vx, b.vy), k = .5 * 1.225 * .47 * Math.PI * TIRO.r ** 2 * v / TIRO.m; b.vx -= k * b.vx * DT; b.vy -= (k * b.vy + G) * DT; b.x += b.vx * DT; b.y += b.vy * DT; }
  function choca(s, b) {  // qué toca la punta del virote
    const n = s.n; for (let j = 0; j < n.cuerdas.length; j++) { const c = n.cuerdas[j]; if (!s.roto[j]) { const t = traba(c); if (Math.hypot(b.x - t.x, b.y - t.y) < .27) return { t: 'traba', j }; } const y = c.pesa.y - s.z[j]; if (Math.abs(b.x - c.pesa.x) < c.pesa.w / 2 && b.y > y && b.y < y + .5) return { t: 'pesa', j }; }
    for (const q of n.escudos) if (Math.abs(b.x - q.x) < q.w / 2 + .05 && b.y > q.y && b.y < q.y + q.h) return { t: 'escudo' };
    const J = n.jaula; if (Math.abs(b.x - J.x) < J.w / 2 && b.y > J.y + s.u && b.y < J.y + J.h + s.u) return { t: 'jaula' }; if (b.y < .05) return { t: 'suelo' }; if (b.x > 24) return { t: 'lejos' }; return null;
  }
  const tiroSeco = (s, ang, p) => { const b = lanzar(ang, p); for (let i = 0; i < 900; i++) { vuela(b); const h = choca(s, b); if (h) return h; } return null; };
  function resolver(n) {  // un tiro con margen para cada traba necesaria
    const s = estado(n), out = []; for (let j = 0; j < n.cuerdas.length; j++) { if (!n.cuerdas[j].ok) continue; let bien = null; const da = (a, p) => { const h = tiroSeco(s, a, p); return h && h.t === 'traba' && h.j === j; };
      for (let p = 1; p >= .4 && !bien; p -= .05) for (let a = 0; a <= 78; a += .5) if (da(a, p) && da(a + .5, p) && da(a, p - .01)) { bien = [a, Math.round(p * 100) / 100]; break; } if (!bien) return null; out.push([j, ...bien]); s.roto[j] = true; for (let k = 0; k < 900 && pasoS(s); k++); }
    return s.libre ? out : null;
  }
  const api = { G, DT, RP, X0, X1, TAPA, TIRO, BICHO, cuerda, nodos, generar, estado, pasoS, lanzar, vuela, choca, resolver, traba, caida };
  root.Poleas = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
