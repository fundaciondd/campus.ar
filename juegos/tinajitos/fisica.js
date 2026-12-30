/* Física del juego. Todo en unidades SI: metros, kilogramos, segundos, joules.
   Motor de cuerpos rígidos: Planck.js (Box2D). */
(function (root) {
  const pl = root.planck || require('planck');
  const V = (x, y) => pl.Vec2(x, y);
  const G = 9.81, DT = 1 / 60;
  const PROF = 0.5;               // profundidad de cada bloque (m), para pasar de área a volumen
  const AIRE = 1.225, CD = 0.47;  // densidad del aire (kg/m³) y coeficiente de arrastre de una esfera

  // d: densidad real (kg/m³) · e: energía de fractura por kilo (J/kg) · f: fricción · r: rebote
  const MAT = {
    piedra:   { d: 2400, e: 14, f: .65, r: .04 },
    ladrillo: { d: 1800, e: 12, f: .70, r: .04 },
    madera:   { d: 600,  e: 48, f: .50, r: .10 },
    teja:     { d: 1900, e: 10, f: .55, r: .04 },
    vidrio:   { d: 2500, e: 3,  f: .40, r: .02 }
  };
  const PIEZA = {
    jarron:  { pts: 100, m: 9,  e: 5, crush: 2000, w: .56, h: .80 },
    tinajito:{ pts: 250, m: 12, e: 5.5, crush: 2400, w: .62, h: .84 },
    dorado:  { pts: 500, m: 14, e: 6, crush: 2800, w: .56, h: .86 }
  };
  const esfera = (r, d) => 4 / 3 * Math.PI * r ** 3 * d;
  const MAQ = {
    catapulta: {
      n: 'Catapulta', ctrl: 'Torsión', piv: [0, 1.35], L: 3, ang: [10, 78], min: .3, mBrazo: 25,
      // resorte de torsión: E = ½·κ·φ²
      energia: p => .5 * 36000 * (p * 1.9) ** 2 * .65,
      dato: p => Math.round(p * 109) + '°',
      mun: [
        { n: 'Caliza', r: .25, m: esfera(.25, 2300), c: '#d8cdb4' },
        { n: 'Granito', r: .30, m: esfera(.30, 2700), c: '#8d8f97' },
        { n: 'Racimo', r: .18, m: esfera(.18, 2700), x: 3, c: '#a5876b' }
      ]
    },
    ballesta: {
      n: 'Ballesta', ctrl: 'Tensado', piv: [0, 1.7], L: 1.3, ang: [-8, 45], min: .25, mBrazo: 8,
      // arco: E = ½·F·d
      energia: p => .5 * (95000 * p) * (.95 * p) * .7,
      dato: p => Math.round(p * 95) + ' cm',
      mun: [
        { n: 'Virote', r: .11, m: 35, largo: 1.7, c: '#a9794a' },
        { n: 'Virote de hierro', r: .12, m: 80, largo: 1.7, c: '#5d6470' }
      ]
    },
    trebuchet: {
      n: 'Trebuchet', ctrl: 'Contrapeso', piv: [0, 4.6], L: 4.4, ang: [25, 80], min: .15, mBrazo: 80,
      // contrapeso que cae: E = M·g·h
      energia: p => 9000 * p * G * 3 * .6,
      dato: p => (p * 9).toFixed(1).replace('.', ',') + ' t',
      mun: [
        { n: 'Granito', r: .32, m: esfera(.32, 2700), c: '#8d8f97' },
        { n: 'Hierro', r: .30, m: esfera(.30, 7800), c: '#4d525c' },
        { n: 'Racimo', r: .22, m: esfera(.22, 2700), x: 3, c: '#a5876b' }
      ]
    }
  };
  function disparo(maq, ang, p, mi) {
    const M = MAQ[maq], u = M.mun[mi], a = ang * Math.PI / 180, mt = u.m * (u.x || 1);
    const v = Math.sqrt(2 * M.energia(p) / (mt + M.mBrazo));
    // el brazo suelta la carga cuando está perpendicular a la dirección de salida
    const o = maq === 'ballesta'
      ? [M.piv[0] + M.L * Math.cos(a), M.piv[1] + M.L * Math.sin(a)]
      : [M.piv[0] - M.L * Math.sin(a), M.piv[1] + M.L * Math.cos(a)];
    return { v, vx: v * Math.cos(a), vy: v * Math.sin(a), x: o[0], y: o[1], m: mt, E: .5 * mt * v * v, u };
  }
  const arrastre = (vx, vy, r, viento) => {
    const rx = vx - viento, s = Math.hypot(rx, vy), k = -.5 * AIRE * CD * Math.PI * r * r * s;
    return [k * rx, k * vy];
  };
  function trayectoria(maq, ang, p, mi, viento, tMax) {
    const d = disparo(maq, ang, p, mi), out = [[d.x, d.y]];
    let { x, y, vx, vy } = d;
    for (let t = 0; t < tMax && y > 0; t += DT) {
      const f = arrastre(vx, vy, d.u.r, viento);
      vx += f[0] / d.u.m * DT; vy += (f[1] / d.u.m - G) * DT;
      x += vx * DT; y += vy * DT; out.push([x, y]);
    }
    return out;
  }

  const area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  function centro(P) {
    let a = 0, x = 0, y = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }
    return [x / (3 * a), y / (3 * a)];
  }
  function cortar(P, c, ang) {            // parte un polígono convexo con una recta
    const nx = -Math.sin(ang), ny = Math.cos(ang), A = [], B = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const dp = (p[0] - c[0]) * nx + (p[1] - c[1]) * ny, dq = (q[0] - c[0]) * nx + (q[1] - c[1]) * ny;
      (dp >= 0 ? A : B).push(p);
      if (dp * dq < 0) { const t = dp / (dp - dq), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; A.push(m); B.push(m); }
    }
    return [A, B].filter(q => q.length > 2 && area(q) > 1e-4);
  }

  class Sim {
    constructor(nivel) {
      this.nivel = nivel; this.viento = nivel.viento || 0;
      this.ev = []; this.t = 0; this.golpes = []; this.armado = false; this.proy = []; this.seed = 7;
      this.w = new pl.World({ gravity: V(0, -G), allowSleep: true });
      const suelo = this.w.createBody();
      suelo.createFixture(new pl.Box(100, 2, V(40, -2)), { friction: .8 });
      suelo.setUserData({ k: 'suelo' });
      for (const s of nivel.fijos) {
        const b = this.w.createBody(); b.createFixture(new pl.Polygon(s.pts.map(p => V(p[0], p[1]))), { friction: .8 });
        b.setUserData({ k: 'suelo' });
      }
      this.bloques = []; this.piezas = [];
      for (const q of nivel.bloques) this.bloque(q.mat, q.pts, q.x, q.y, 0, [0, 0], 0, q.v);
      for (const q of nivel.piezas) this.pieza(q);
      this.masa0 = this.bloques.reduce((s, b) => s + b.getMass(), 0);
      this.w.on('begin-contact', c => this.toca(c));
      this.w.on('post-solve', (c, im) => this.aplasta(c, im));
      for (let i = 0; i < 100; i++) this.w.step(DT, 10, 8);
      for (const b of this.bloques) { b.getUserData().p0 = b.getPosition().clone(); b.setLinearVelocity(V(0, 0)); b.setAngularVelocity(0); }
      this.armado = true; this.golpes = [];
    }
    rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
    bloque(mat, pts, x, y, a, uv, gen, vert) {
      const M = MAT[mat], b = this.w.createBody({ type: 'dynamic', position: V(x, y), angle: a });
      b.createFixture(new pl.Polygon(pts.map(p => V(p[0], p[1]))), { density: M.d * PROF, friction: M.f, restitution: M.r });
      b.setUserData({ k: 'bloque', mat, pts, uv, gen, vert, dmg: 0, tono: this.rnd(), area: area(pts), t: this.t });
      this.bloques.push(b); return b;
    }
    pieza(q) {
      const P = PIEZA[q.tipo], w = P.w / 2, h = P.h / 2;
      const b = this.w.createBody({ type: 'dynamic', position: V(q.x, q.y + h) });
      const pts = [[-w * .62, -h], [w * .62, -h], [w, -h * .35], [w * .92, h * .25], [w * .45, h], [-w * .45, h], [-w * .92, h * .25], [-w, -h * .35]];
      b.createFixture(new pl.Polygon(pts.map(p => V(p[0], p[1]))), { density: P.m / area(pts), friction: .6, restitution: .05 });
      b.setUserData({ k: 'pieza', tipo: q.tipo, dmg: 0, fase: this.rnd() * 9 }); this.piezas.push(b);
    }
    // Choque: energía cinética relativa disponible, E = ½·μ·v² (μ = masa reducida)
    toca(c) {
      if (!this.armado) return;
      const A = c.getFixtureA().getBody(), B = c.getFixtureB().getBody();
      const wm = c.getWorldManifold(null); if (!wm || !wm.points || !wm.points.length) return;
      const p = wm.points[0], n = wm.normal, a = A.getLinearVelocityFromWorldPoint(p), b = B.getLinearVelocityFromWorldPoint(p);
      const vn = Math.abs((b.x - a.x) * n.x + (b.y - a.y) * n.y); if (vn < .6) return;
      const ma = A.getMass(), mb = B.getMass(), mu = ma && mb ? ma * mb / (ma + mb) : ma || mb;
      this.golpes.push([A, B, .5 * mu * vn * vn, p.x, p.y, vn]);
    }
    aplasta(c, im) {
      if (!this.armado) return;
      for (const f of [c.getFixtureA(), c.getFixtureB()]) {
        const u = f.getBody().getUserData();
        if (u.k === 'pieza') { const F = ((im.normalImpulses[0] || 0) + (im.normalImpulses[1] || 0)) / DT; if (F > PIEZA[u.tipo].crush) u.dmg = 1e9; }
      }
    }
    disparar(maq, ang, p, mi) {
      const d = disparo(maq, ang, p, mi), n = d.u.x || 1; this.proy = this.proy.filter(b => b.getUserData().vivo);
      for (let i = 0; i < n; i++) {
        const k = i - (n - 1) / 2, b = this.w.createBody({ type: 'dynamic', bullet: true, position: V(d.x + k * .05, d.y + k * .42), angle: ang * Math.PI / 180 });
        const sh = d.u.largo ? new pl.Polygon([V(-d.u.largo / 2, -d.u.r), V(d.u.largo * .32, -d.u.r), V(d.u.largo / 2, 0), V(d.u.largo * .32, d.u.r), V(-d.u.largo / 2, d.u.r)]) : new pl.Circle(d.u.r);
        const S = d.u.largo ? d.u.largo * .9 * 2 * d.u.r : Math.PI * d.u.r ** 2;
        b.createFixture(sh, { density: d.u.m / S, friction: .6, restitution: .12 });
        b.setLinearVelocity(V(d.vx * (1 + k * .035), d.vy * (1 + k * .035)));
        b.setUserData({ k: 'proy', u: d.u, vivo: true, vuelo: true, t0: this.t }); this.proy.push(b);
      }
      this.quieto = 0; this.tDisp = this.t; return d;
    }
    paso() {
      for (const b of this.proy) {
        const u = b.getUserData(), v = b.getLinearVelocity();
        if (u.vuelo) {
          const f = arrastre(v.x, v.y, u.u.r, this.viento); b.applyForceToCenter(V(f[0], f[1]), true);
          if (u.u.largo) b.setAngle(Math.atan2(v.y, v.x));  // las plumas alinean el virote
        } else if (!u.u.largo) b.setAngularVelocity(b.getAngularVelocity() * .985); // rodadura sobre pasto
      }
      this.w.step(DT, 10, 8); this.t += DT;
      const g = this.golpes; this.golpes = []; const rotos = new Map();
      for (const [A, B, E, x, y, vn] of g) {
        for (const [b, o] of [[A, B], [B, A]]) {
          const u = b.getUserData(); if (!u || u.muerto) continue;
          if (u.k === 'proy') { if (u.vuelo) { u.vuelo = false; this.ev.push({ t: 'impacto', x, y, E, vn, mat: o.getUserData().mat }); } continue; }
          if (u.k === 'suelo') continue;
          const m = b.getMass(), lim = u.k === 'pieza' ? PIEZA[u.tipo].e : MAT[u.mat].e * (1 + u.gen * .9), e = E * (o.getUserData().k === 'proy' || u.k === 'pieza' ? .95 : .6) / m;
          if (e > lim * .12) u.dmg += e / lim;
          if (u.dmg >= 1) rotos.set(b, [x, y]);
        }
        if (E > 250) this.ev.push({ t: 'golpe', x, y, E, vn, mat: (A.getUserData().mat || B.getUserData().mat) });
      }
      for (const [b, p] of rotos) if (b.getUserData().k === 'bloque') this.romper(b, p);
      for (const b of this.piezas.slice()) {
        const u = b.getUserData(), p = b.getPosition();
        if (u.dmg >= 1 || p.x > 75 || p.x < -15 || p.y < -3) {
          this.ev.push({ t: 'pieza', tipo: u.tipo, x: p.x, y: p.y, pts: PIEZA[u.tipo].pts });
          this.piezas.splice(this.piezas.indexOf(b), 1); this.w.destroyBody(b);
        }
      }
      if (this.bloques.length > 230) for (const b of this.bloques.slice()) {
        const u = b.getUserData(); if (u.gen && u.area < .09 && this.t - u.t > 5) { this.quitar(b); if (this.bloques.length < 200) break; }
      }
    }
    quitar(b) { const i = this.bloques.indexOf(b); if (i >= 0) this.bloques.splice(i, 1); b.getUserData().muerto = true; this.w.destroyBody(b); }
    romper(b, p) {
      const u = b.getUserData(); if (u.muerto) return;
      const l = b.getLocalPoint(V(p[0], p[1])), xs = u.pts.map(q => q[0]), ys = u.pts.map(q => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
      const c = [l.x * .7 + (this.rnd() - .5) * w * .2, l.y * .7 + (this.rnd() - .5) * h * .2];
      let P = [u.pts]; const r = () => (this.rnd() - .5) * .7;
      const corta = (c, a) => { P = P.flatMap(q => cortar(q, c, a)); };
      if (w > 2.2 * h) { corta(c, Math.PI / 2 + r()); corta([c[0] + (c[0] > (x0 + x1) / 2 ? -1 : 1) * w * .3, c[1]], Math.PI / 2 + r()); }
      else if (h > 2.2 * w) { corta(c, r()); corta([c[0], c[1] + (c[1] > (y0 + y1) / 2 ? -1 : 1) * h * .3], r()); }
      else { const a = this.rnd() * 3; corta(c, a); corta(c, a + 1.3 + r()); }
      if (u.mat === 'vidrio') corta([c[0] * .3, c[1] * .3], this.rnd() * 3);
      const pos = b.getPosition().clone(), ang = b.getAngle(), M = MAT[u.mat]; let perd = 0;
      const piezas = P.map(q => { const k = centro(q); return { k, q: q.map(s => [s[0] - k[0], s[1] - k[1]]), a: area(q), wp: b.getWorldPoint(V(k[0], k[1])), v: b.getLinearVelocityFromWorldPoint(b.getWorldPoint(V(k[0], k[1]))) }; });
      const om = b.getAngularVelocity(), min = u.mat === 'vidrio' ? .05 : .03;
      this.quitar(b);
      for (const z of piezas) {
        if (z.a < min || u.gen > 1 || (this.bloques.length > 260)) { perd += z.a; continue; }
        const nb = this.bloque(u.mat, z.q, z.wp.x, z.wp.y, ang, [u.uv[0] + z.k[0], u.uv[1] + z.k[1]], u.gen + 1, u.vert);
        nb.setLinearVelocity(z.v.clone()); nb.setAngularVelocity(om); nb.getUserData().tono = u.tono; nb.getUserData().roto = true;
      }
      this.ev.push({ t: 'rotura', mat: u.mat, x: pos.x, y: pos.y, w, h, area: u.area, perd, M });
    }
    // porcentaje de la masa original que se rompió o se movió de su lugar
    demolicion() {
      let ok = 0; for (const b of this.bloques) { const u = b.getUserData(), p = b.getPosition(); if (!u.roto && u.p0 && Math.hypot(p.x - u.p0.x, p.y - u.p0.y) < .5) ok += b.getMass(); }
      return Math.max(0, Math.min(1, 1 - ok / this.masa0));
    }
    asentado() {
      if (this.t - this.tDisp < 1.2) return false;
      if (this.proy.some(b => b.getUserData().vuelo && b.getPosition().x < 80) && this.t - this.tDisp < 9) return false;
      let mx = 0; for (const L of [this.bloques, this.piezas]) for (const b of L) if (b.isAwake()) { const v = b.getLinearVelocity(); mx = Math.max(mx, Math.hypot(v.x, v.y) + Math.abs(b.getAngularVelocity()) * .3); }
      this.quieto = mx < .12 ? this.quieto + 1 : 0;
      return this.quieto > 20 || this.t - this.tDisp > 12;
    }
  }
  const api = { Sim, MAT, MAQ, PIEZA, disparo, trayectoria, DT, G, centro, area };
  root.Fisica = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
