/* Dibujo: paisajes pintados, materiales, máquinas y personajes. Todo a mano en canvas 2D. */
(function (root) {
  const TAU = Math.PI * 2;
  const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const PAL = [
    { cielo: ['#2f86d6', '#7cc3ee', '#dff3ee'], nube: ['#a9c6e6', '#e3eef8', '#ffffff'], lejos: ['#8fc3d2', '#7fb9a8', '#6fae7c'], arbol: ['#2f6b46', '#4c9150', '#8cc25a'], pasto: ['#8fce58', '#4f9a45', '#2f6e3c'], flor: ['#fff', '#ffd84d', '#ff8fa0'], luz: 'rgba(255,250,215,.0)' },
    { cielo: ['#1c78cf', '#5fbcec', '#d9f4f4'], nube: ['#9cc4ea', '#e6f3fb', '#ffffff'], lejos: ['#2b8fc4', '#1f79b0', '#5aa98a'], arbol: ['#2a6a52', '#3f9160', '#85c566'], pasto: ['#b5d76a', '#6fae4c', '#3d7d43'], flor: ['#fff', '#ff7f6e', '#ffe27a'], luz: 'rgba(255,255,255,0)', mar: 1 },
    { cielo: ['#5f8fc0', '#f3c58c', '#ffe9b8'], nube: ['#c78f95', '#f6c9a0', '#fff0cf'], lejos: ['#a9a894', '#7f9a72', '#587f52'], arbol: ['#25503a', '#467a3f', '#a7ac45'], pasto: ['#b9c14f', '#6b9340', '#355f35'], flor: ['#fff3c9', '#ffb648', '#f2795a'], luz: 'rgba(255,176,80,.13)', bosque: 1 },
    { cielo: ['#4a86bd', '#a7cfe0', '#f3ecd8'], nube: ['#a3b6cf', '#dfe7ee', '#ffffff'], lejos: ['#8ea6c4', '#8a9a9a', '#a98a58'], arbol: ['#8a3d2a', '#cf6b30', '#f2ae48'], pasto: ['#d8bd5e', '#a88d42', '#6d6034'], flor: ['#fff', '#e0573e', '#ffd27a'], luz: 'rgba(255,220,170,.06)', nieve: 1 },
    { cielo: ['#10204f', '#2b4a86', '#6f86ad'], nube: ['#2c4478', '#4c679d', '#8fa6cd'], lejos: ['#3b5588', '#2d476f', '#24405a'], arbol: ['#142f3e', '#1f4a4c', '#3c7563'], pasto: ['#3f7a62', '#24524c', '#16353d'], flor: ['#bfe3ff', '#ffe39a', '#c9b6ff'], luz: 'rgba(22,36,92,.24)', noche: 1 }
  ];

  const mezcla = (a, b, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
  // Follaje a pinceladas: cada copa es una nube de toques, claros arriba a la izquierda y fríos abajo
  function masa(g, ps, c, R = azar(3)) {
    g.fillStyle = c[0]; g.beginPath(); for (const p of ps) { g.moveTo(p[0] + p[2] * .93, p[1]); g.arc(p[0], p[1], p[2] * .93, 0, TAU); } g.fill();
    const orden = ps.slice().sort((a, b) => a[1] - b[1]);
    for (const p of orden) {
      const r = p[2], d = Math.max(1.6, Math.min(r * .13, 7)), n = Math.min(210, 26 + r * r / (d * d) * 1.5 | 0);
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, k = Math.sqrt(R()) * 1.04, x = Math.cos(a) * k, y = Math.sin(a) * k, l = (-x * .5 - y * .87) * .62 + (R() - .5) * .5 + .02;
        g.fillStyle = l < -.12 ? mezcla(c[0], c[1], Math.max(0, .35 + l)) : l < .3 ? mezcla(c[1], c[2], Math.max(0, l * 1.1)) : mezcla(c[2], '#fff6b8', Math.min(.42, (l - .3) * .8));
        g.beginPath(); g.ellipse(p[0] + x * r, p[1] + y * r, d * (.7 + R() * .7), d * (.42 + R() * .35), -.5 + (R() - .5) * 1.4, 0, TAU); g.fill();
      }
    }
  }
  // Cúmulos: lóbulos de muchos tamaños, cada uno con su propia luz y sombra
  function nube(G, x, y, w, c, R) {
    const m = w * .2, cv = lienzo(w + m * 2, w * .72), g = cv.getContext('2d'), cx = cv.width / 2, base = cv.height * .86, n = 4 + R() * 3 | 0, torres = [];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; torres.push([cx + (t - .5) * w * .72, w * (.1 + Math.sin(t * Math.PI) * .24 * (.55 + R() * .6)), w * (.1 + R() * .07)]); }
    const ps = [];
    for (const [tx, th, tr] of torres) for (let j = 0; j < 46; j++) { const k = R(), an = (R() - .5) * 2, ancho = tr * (1.75 - k * 1.05); ps.push([tx + an * ancho, base - th * k * (1 - an * an * .35), w * (.016 + R() * R() * .06) * (1.25 - k * .35)]); }
    for (let i = 0; i < 40; i++) { const t = R() - .5; ps.push([cx + t * w * 1.02, base - R() * w * .035 * (1 - Math.abs(t)), w * (.012 + R() * .03) * (1.2 - Math.abs(t))]); }
    ps.sort((a, b) => a[1] - a[2] - (b[1] - b[2]));
    for (const [px, py, r] of ps) {
      const alt = Math.min(1, Math.max(0, (base - py) / (w * .26))), q = g.createRadialGradient(px - r * .38, py - r * .45, r * .1, px, py, r);
      q.addColorStop(0, mezcla(c[1], c[2], .35 + alt * .65)); q.addColorStop(.6, mezcla(c[1], c[2], .1 + alt * .8)); q.addColorStop(1, mezcla(c[0], c[1], .62 + alt * .3)); g.fillStyle = q; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
    }
    g.globalCompositeOperation = 'source-atop'; let q = g.createLinearGradient(0, base - w * .14, 0, base + w * .03); q.addColorStop(0, c[0] + '00'); q.addColorStop(1, c[0]); g.globalAlpha = .6; g.fillStyle = q; g.fillRect(0, 0, cv.width, cv.height);
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; q = g.createLinearGradient(0, base - w * .012, 0, base + w * .045); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, cv.width, cv.height);
    const W = G.canvas.width; for (const o of [-W, 0, W]) G.drawImage(cv, x - cv.width / 2 + o, y - base);   // se repite para que la deriva no tenga costura
  }
  function arbol(g, x, y, s, c, R) {
    g.strokeStyle = '#5b4232'; g.lineCap = 'round'; g.lineWidth = s * .09; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .04, y - s * .3, x - s * .02, y - s * .6); g.stroke();
    const ps = []; for (let i = 0; i < 13; i++) { const a = R() * TAU, r = R() * s * .33; ps.push([x + Math.cos(a) * r, y - s * .72 + Math.sin(a) * r * .75, s * (.13 + R() * .11)]); }
    masa(g, ps, c, R);
  }
  function cerros(g, w, h, y0, amp, col, col2, R, f) {
    const a = R() * 9, b = R() * 9, Y = x => y0 - amp * (.5 + .32 * Math.sin(x / w * 5.2 + a) + .18 * Math.sin(x / w * 12.5 + b));
    const q = g.createLinearGradient(0, y0 - amp, 0, y0 + amp * .7); q.addColorStop(0, col); q.addColorStop(1, col2);
    g.fillStyle = q; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, Y(x)); g.lineTo(w, h); g.fill(); g.save(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 420; i++) { const x = R() * w, y = Y(x) + R() * R() * amp * 1.5, l = 10 + R() * 34; g.globalAlpha = .1 + R() * .12; g.strokeStyle = R() > .45 ? '#f6f4c0' : col2; g.lineWidth = 1.5 + R() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y - 3, x + l, y + 2 + R() * 4); g.stroke(); } g.restore(); if (f) f(Y);
  }
  // Capas de fondo para un tamaño de ventana. hor = altura del horizonte en px
  function fondo(reg, w, h, hor) {
    const P = PAL[reg], R = azar(reg * 977 + 31), M = 1.3, W = w * M, U = Math.max(320, Math.min(h, w)), capas = [];
    let c = lienzo(w, h), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, hor);
    P.cielo.forEach((k, i) => q.addColorStop([0, .58, 1][i], k)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (P.noche) {
      for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(255,248,220,${.2 + R() * .8})`; g.beginPath(); g.arc(R() * w, R() * hor * .85, .4 + R() * 1.2, 0, TAU); g.fill(); }
      const mx = w * .78, my = hor * .24, r = U * .075; const hg = g.createRadialGradient(mx, my, r, mx, my, r * 4.5); hg.addColorStop(0, 'rgba(255,240,190,.4)'); hg.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = hg; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(mx, my, r, 0, TAU); g.fill(); g.fillStyle = '#f0dba6'; for (const [a, b, s] of [[-.3, -.2, .2], [.25, .3, .26], [.3, -.35, .12]]) { g.beginPath(); g.arc(mx + a * r, my + b * r, r * s, 0, TAU); g.fill(); }
    }
    if (P.bosque) { const sx = w * .72, sy = hor * .78, sg = g.createRadialGradient(sx, sy, 0, sx, sy, U * .7); sg.addColorStop(0, 'rgba(255,250,215,1)'); sg.addColorStop(.09, 'rgba(255,240,180,.9)'); sg.addColorStop(1, 'rgba(255,215,130,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
    capas.push({ c, k: 0, z: 0 });
    // nubes: dos capas que derivan
    for (const [k, n, s] of [[.05, 4, .34], [.1, 3, .72]]) {
      c = lienzo(W * 1.4, hor); g = c.getContext('2d');
      for (let i = 0; i < n; i++) { const cw = U * s * (.8 + R() * .7); nube(g, (i + .5) / n * c.width + (R() - .5) * 60, k < .08 ? hor * (.5 + R() * .34) : hor * (.24 + R() * .32), cw, P.nube, R); }
      capas.push({ c, k, z: .1, nube: k < .08 ? 2.2 : 5 });
    }
    // lejanía
    c = lienzo(W, h); g = c.getContext('2d');
    if (P.nieve) {
      for (let i = 0; i < 5; i++) {
        const x = (i + .3 + R() * .4) / 5 * W, H = U * (.3 + R() * .22), b = H * .95;
        g.fillStyle = P.lejos[0]; g.beginPath(); g.moveTo(x - b, hor); g.quadraticCurveTo(x - b * .3, hor - H * .5, x, hor - H); g.quadraticCurveTo(x + b * .35, hor - H * .55, x + b, hor); g.fill();
        g.fillStyle = '#7389ab'; g.beginPath(); g.moveTo(x, hor - H); g.quadraticCurveTo(x + b * .35, hor - H * .55, x + b, hor); g.lineTo(x + b * .1, hor); g.lineTo(x + b * .14, hor - H * .5); g.fill();
        g.fillStyle = '#fbfaf5'; g.beginPath(); g.moveTo(x, hor - H); g.lineTo(x - b * .21, hor - H * .7); g.lineTo(x - b * .1, hor - H * .74); g.lineTo(x - b * .04, hor - H * .62); g.lineTo(x + b * .05, hor - H * .75); g.lineTo(x + b * .13, hor - H * .66); g.lineTo(x + b * .17, hor - H * .75); g.fill();
      }
      cerros(g, W, h, hor * 1.0, U * .16, '#c7a765', '#94864c', R);
    } else if (P.mar) {
      const y = hor * .86; q = g.createLinearGradient(0, y, 0, hor * 1.1); q.addColorStop(0, '#2f9fd0'); q.addColorStop(1, '#1c6fae'); g.fillStyle = q; g.fillRect(0, y, W, h);
      g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 90; i++) { const t = R(); g.fillRect(R() * W, y + 3 + t * hor * .16, 6 + t * 26, 1 + t * 1.4); }
      g.fillStyle = '#6fae9c'; g.beginPath(); g.moveTo(W * .05, y); g.quadraticCurveTo(W * .12, y - U * .09, W * .2, y - U * .05); g.quadraticCurveTo(W * .27, y - U * .07, W * .33, y); g.fill();
      for (const [x, s] of [[.52, 1], [.8, .6]]) { const X = W * x, Y = y + U * .03 * s, S = U * .055 * s; g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - S * 2); g.quadraticCurveTo(X + S * 1.1, Y - S, X + S * 1.1, Y - S * .1); g.fill(); g.fillStyle = '#f0dcc0'; g.beginPath(); g.moveTo(X - 2, Y); g.lineTo(X - 2, Y - S * 1.6); g.lineTo(X - S * .7, Y - S * .1); g.fill(); g.fillStyle = '#b5503c'; g.beginPath(); g.moveTo(X - S, Y); g.lineTo(X + S * 1.2, Y); g.lineTo(X + S * .8, Y + S * .35); g.lineTo(X - S * .6, Y + S * .35); g.fill(); }
    } else { cerros(g, W, h, hor * .98, U * .3, P.lejos[0], P.lejos[1], R); if (P.noche) { g.fillStyle = '#ffd98a'; for (let i = 0; i < 26; i++) { g.globalAlpha = .5 + R() * .5; g.beginPath(); g.arc(W * (.1 + R() * .8), hor * (.9 + R() * .06), 1 + R() * 1.3, 0, TAU); g.fill(); } g.globalAlpha = 1; } }
    capas.push({ c, k: .16, z: .25 });
    // cerros cercanos con arboledas
    c = lienzo(W, h); g = c.getContext('2d');
    cerros(g, W, h, hor * 1.02, U * (P.mar ? .07 : .17), P.lejos[2], P.pasto[1], R, Y => {
      for (let i = 0; i < 9; i++) { const x = R() * W, s = U * (.05 + R() * .05), ps = []; for (let j = 0; j < 6; j++) ps.push([x + (j - 2.5) * s * .55, Y(x) + s * .2 - R() * s * .4, s * (.35 + R() * .3)]); masa(g, ps, P.arbol, R); }
      g.strokeStyle = 'rgba(255,255,220,.16)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = R() * W, y = Y(x) + 8 + R() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 4, x + 44, y + 2); g.stroke(); }
    });
    if (P.bosque) for (let i = 0; i < 9; i++) arbol(g, (i + R() * .8) / 9 * W, hor * 1.02, U * (.34 + R() * .22), P.arbol, R);
    else for (let i = 0; i < 5; i++) arbol(g, (i + R()) / 5 * W, hor * 1.01, U * (.12 + R() * .1), P.arbol, R);
    capas.push({ c, k: .34, z: .5 });
    return capas;
  }

  // Texturas de materiales: 128 px = 2 m
  const TX = 64, tex = {};
  const COL = { piedra: ['#b9b6a8', '#8f8f88', '#e4e0cf', '#5e5f60'], ladrillo: ['#c9714f', '#a75539', '#eba17c', '#6f3a2c'], madera: ['#c08c55', '#97663a', '#e6bb80', '#5f3f28'], teja: ['#3f6f8c', '#2c546e', '#7fb0c4', '#22394b'], vidrio: ['rgba(168,222,226,.5)', 'rgba(255,255,255,.6)', '#f4ffff', '#5f9aa3'] };
  function texturas(ctx) {
    const R = azar(77);
    for (const m in COL) {
      const c = lienzo(TX * 2, TX * 2), g = c.getContext('2d'), K = COL[m]; g.fillStyle = K[0]; if (m !== 'vidrio') g.fillRect(0, 0, 128, 128);
      if (m === 'piedra') { for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? K[1] : K[2]; g.globalAlpha = .1 + R() * .16; g.beginPath(); g.ellipse(R() * 128, R() * 128, 4 + R() * 15, 3 + R() * 7, R() * 3, 0, TAU); g.fill(); } g.globalAlpha = .28; g.fillStyle = '#76925c'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(R() * 128, R() * 128, 2 + R() * 6, 0, TAU); g.fill(); } }
      if (m === 'ladrillo') { g.globalAlpha = .6; g.fillStyle = '#e6c3a0'; for (let j = 0; j < 8; j++) { g.fillRect(0, j * 16, 128, 1.6); for (let i = 0; i < 4; i++) g.fillRect(i * 32 + (j % 2) * 16, j * 16, 1.6, 16); } g.globalAlpha = .2; for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? K[1] : K[2]; g.fillRect((R() * 4 | 0) * 32 + 2, (R() * 8 | 0) * 16 + 2, 13, 13); } }
      if (m === 'madera') { for (let i = 0; i < 15; i++) { g.strokeStyle = i % 3 ? K[1] : K[2]; g.globalAlpha = .28 + R() * .3; g.lineWidth = 1 + R() * 1.6; const y = i * 8.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 4 * R(), 85, y - 4 * R(), 128, y); g.stroke(); } }
      if (m === 'teja') { for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { g.fillStyle = K[1]; g.globalAlpha = .55; g.beginPath(); g.arc(i * 16 + (j % 2) * 8 + 8, j * 14.2, 8, 0, Math.PI); g.lineWidth = 2; g.strokeStyle = K[1]; g.stroke(); g.globalAlpha = .2 * R(); g.fillStyle = K[2]; g.fill(); } }
      if (m === 'vidrio') { g.fillStyle = K[0]; g.fillRect(0, 0, 128, 128); g.fillStyle = K[1]; g.globalAlpha = .55; for (const x of [10, 74]) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 40, 0); g.lineTo(x + 54, 0); g.lineTo(x + 14, 128); g.fill(); } }
      tex[m] = ctx.createPattern(c, 'repeat');
    }
  }
  const trazo = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  function bloque(g, u, a, s, noche) {   // en metros, ya trasladado y rotado
    const K = COL[u.mat], p = tex[u.mat], m = new DOMMatrix();
    m.translateSelf(-u.uv[0], -u.uv[1]); if (u.vert) m.rotateSelf(90); m.scaleSelf(1 / TX, 1 / TX); p.setTransform(m);
    trazo(g, u.pts); g.fillStyle = p; g.fill();
    if (u.mat !== 'vidrio') { g.fillStyle = u.tono > .5 ? `rgba(255,240,200,${(u.tono - .5) * .3})` : `rgba(40,30,70,${(.5 - u.tono) * .3})`; g.fill(); }
    // aristas: claras las que miran a la luz, oscuras las demás
    const w = Math.max(.035, 1.4 / s), n = u.pts.length, lx = -.45, ly = .89, ca = Math.cos(a), sa = Math.sin(a); g.lineJoin = 'round'; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const q = u.pts[i], r = u.pts[(i + 1) % n], ex = r[0] - q[0], ey = r[1] - q[1], L = Math.hypot(ex, ey) || 1, nx = ey / L, ny = -ex / L, d = (nx * ca - ny * sa) * lx + (nx * sa + ny * ca) * ly;
      const o = w * 1.3; g.lineWidth = w * 1.7; g.globalAlpha = d > .2 ? .75 : .4; g.strokeStyle = d > .2 ? K[2] : K[1];
      if (L > .12) { g.beginPath(); g.moveTo(q[0] - nx * o + ex / L * o, q[1] - ny * o + ey / L * o); g.lineTo(r[0] - nx * o - ex / L * o, r[1] - ny * o - ey / L * o); g.stroke(); }
    }
    g.globalAlpha = 1; trazo(g, u.pts); g.lineWidth = w; g.strokeStyle = K[3]; g.stroke();
    if (u.dmg > .3) { const R = azar(1 + (u.tono * 9999 | 0)); g.lineWidth = w * .9; g.strokeStyle = K[3]; g.beginPath(); for (let k = 0; k < (u.dmg > .65 ? 3 : 1); k++) { let v = u.pts[R() * n | 0], x = v[0] * .9, y = v[1] * .9; g.moveTo(x, y); for (let j = 1; j < 4; j++) g.lineTo(x * (1 - j * .28) + (R() - .5) * .15, y * (1 - j * .28) + (R() - .5) * .15); } g.stroke(); }
  }
  function pieza(g, tipo, t, susto, fase) {   // en metros, origen en el centro
    const O = '#4a2f26'; g.lineWidth = .035; g.strokeStyle = O; g.lineJoin = 'round';
    if (tipo === 'tinajito') {
      const b = susto ? Math.sin(t * 34 + fase) * .014 : 0; g.save(); g.translate(b, 0);
      g.beginPath(); g.moveTo(-.2, -.42); g.quadraticCurveTo(-.36, -.2, -.29, .06); g.quadraticCurveTo(-.24, .22, 0, .23); g.quadraticCurveTo(.24, .22, .29, .06); g.quadraticCurveTo(.36, -.2, .2, -.42); g.closePath();
      const q = g.createLinearGradient(-.3, .2, .3, -.4); q.addColorStop(0, '#f3a878'); q.addColorStop(1, '#c4633f'); g.fillStyle = q; g.fill(); g.stroke();
      g.strokeStyle = '#fbe3c0'; g.lineWidth = .04; g.beginPath(); for (let i = 0; i <= 8; i++) g[i ? 'lineTo' : 'moveTo'](-.27 + i * .0675, i % 2 ? -.2 : -.27); g.stroke();
      g.fillStyle = '#3f7f7a'; g.strokeStyle = O; g.lineWidth = .035; g.beginPath(); g.moveTo(-.33, .15); g.quadraticCurveTo(0, .06, .33, .15); g.quadraticCurveTo(.12, .27, .07, .42); g.quadraticCurveTo(0, .47, -.07, .42); g.quadraticCurveTo(-.12, .27, -.33, .15); g.fill(); g.stroke();
      const pes = (t * .4 + fase) % 3 < .07 && !susto; g.fillStyle = '#2c1b18';
      for (const x of [-.11, .11]) { g.beginPath(); if (susto) { g.fillStyle = '#fff'; g.arc(x, .01, .065, 0, TAU); g.fill(); g.fillStyle = '#2c1b18'; g.beginPath(); g.arc(x - .012, .01, .028, 0, TAU); } else g.ellipse(x, .01, .033, pes ? .008 : .045, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(214,64,52,.45)'; for (const x of [-.19, .19]) { g.beginPath(); g.arc(x, -.07, .042, 0, TAU); g.fill(); }
      g.strokeStyle = '#2c1b18'; g.lineWidth = .025; g.beginPath(); if (susto) g.ellipse(0, -.11, .03, .042, 0, 0, TAU); else g.arc(0, -.05, .05, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.restore(); return;
    }
    const d = tipo === 'dorado', q = g.createLinearGradient(-.28, .2, .28, -.3); d ? (q.addColorStop(0, '#fff0a8'), q.addColorStop(.5, '#f0b93a'), q.addColorStop(1, '#b9761d')) : (q.addColorStop(0, '#ffffff'), q.addColorStop(1, '#bcd0de'));
    g.beginPath(); g.moveTo(-.15, -.4); g.bezierCurveTo(-.34, -.2, -.33, .12, -.11, .22); g.lineTo(-.1, .3); g.lineTo(-.16, .4); g.lineTo(.16, .4); g.lineTo(.1, .3); g.lineTo(.11, .22); g.bezierCurveTo(.33, .12, .34, -.2, .15, -.4); g.closePath(); g.fillStyle = q; g.fill(); g.stroke();
    g.strokeStyle = d ? '#a5561d' : '#2a5fa5'; g.lineWidth = .04; g.beginPath(); g.moveTo(-.12, .25); g.lineTo(.12, .25); g.moveTo(-.2, -.25); g.quadraticCurveTo(0, -.29, .2, -.25); g.stroke();
    g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.moveTo(0, -.03); g.quadraticCurveTo(Math.cos(a) * .08, -.03 + Math.sin(a) * .13, Math.cos(a + .3) * .15, -.03 + Math.sin(a + .3) * .13); } g.stroke();
    if (d) { const k = .5 + .5 * Math.sin(t * 3 + fase); g.fillStyle = `rgba(255,255,235,${k})`; const s = .1 + k * .07; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? s * .22 : s; g[i ? 'lineTo' : 'moveTo'](.17 + Math.cos(a) * r, .2 + Math.sin(a) * r); } g.fill(); }
  }
  function fijo(g, f, reg) {
    const P = PAL[reg], R = azar(5 + (f.x * 10 | 0)), x0 = f.x - f.w / 2, x1 = f.x + f.w / 2, top = f.y + f.h, c = reg === 4 ? ['#93a2bd', '#4a5a80', '#c3d0e2'] : ['#b7a98c', '#87795f', '#ddd0ae'];
    if (f.tipo === 'loma') { trazo(g, f.pts); const q = g.createLinearGradient(0, top, 0, 0); q.addColorStop(0, P.pasto[0]); q.addColorStop(1, P.pasto[1]); g.fillStyle = q; g.fill(); }
    else {
      trazo(g, f.pts); const q = g.createLinearGradient(f.x, top, f.x, f.y); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fill(); g.strokeStyle = reg === 4 ? '#2a3759' : '#5f543f'; g.lineWidth = .06; g.lineJoin = 'round'; g.stroke();
      g.save(); g.clip(); g.fillStyle = c[1]; g.globalAlpha = .5; for (let i = 0; i < 8; i++) { const x = x0 + R() * f.w, y = f.y + R() * f.h * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .5 + R(), y + .1); g.lineTo(x + .4 + R() * .6, y - .3 - R() * .5); g.fill(); } g.fillStyle = c[2]; for (let i = 0; i < 6; i++) { const x = x0 + R() * f.w * .8, y = f.y + R() * f.h; g.fillRect(x, y, .4 + R(), .07); } g.restore();
      if (f.tipo === 'isla') { g.strokeStyle = P.arbol[1]; g.lineWidth = .06; for (let i = 0; i < 9; i++) { const x = x0 + f.w * (.2 + R() * .6); g.beginPath(); g.moveTo(x, f.y + .2); g.quadraticCurveTo(x + .2, f.y - .5, x - .1, f.y - .6 - R() * 1.2); g.stroke(); } }
    }
    const e = f.tipo === 'loma' ? 0 : .0; g.fillStyle = P.pasto[0]; g.beginPath(); g.moveTo(x0 - .08, top + .02); g.lineTo(x1 + .08, top + .02);
    for (let x = x1 + .08; x > x0 - .1; x -= .28) g.quadraticCurveTo(x - .07, top - .22 - R() * .22, x - .28, top - .1); g.fill();
  }
  // Máquinas. ang en radianes, p potencia 0..1, f: avance de la animación (null = cargada)
  const viga = (g, x0, y0, x1, y1, w, c = '#a87243') => { g.lineCap = 'round'; g.strokeStyle = '#4f3322'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = c; g.lineWidth = w - .07; g.stroke(); g.strokeStyle = 'rgba(255,226,170,.5)'; g.lineWidth = w * .18; const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * w * .2, ny = (x1 - x0) / L * w * .2, s = ny < 0 ? -1 : 1; g.beginPath(); g.moveTo(x0 + nx * s, y0 + ny * s); g.lineTo(x1 + nx * s, y1 + ny * s); g.stroke(); };
  const rueda = (g, x, y, r) => { g.fillStyle = '#8a5a34'; g.strokeStyle = '#4f3322'; g.lineWidth = .08; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#c99a62'; g.lineWidth = .05; g.beginPath(); g.arc(x, y, r * .72, 0, TAU); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72); } g.stroke(); g.fillStyle = '#5d6470'; g.beginPath(); g.arc(x, y, r * .2, 0, TAU); g.fill(); };
  function bala(g, u, x, y, a) {
    g.save(); g.translate(x, y); g.rotate(a || 0);
    if (u.largo) { const L = u.largo / 2; viga(g, -L, 0, L * .62, 0, .15, u.c); g.fillStyle = '#5d6470'; g.strokeStyle = '#2e333c'; g.lineWidth = .04; g.beginPath(); g.moveTo(L * 1.1, 0); g.lineTo(L * .55, .17); g.lineTo(L * .68, 0); g.lineTo(L * .55, -.17); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f3ead6'; g.beginPath(); g.moveTo(-L, 0); g.lineTo(-L - .14, .17); g.lineTo(-L + .3, .17); g.lineTo(-L + .45, 0); g.lineTo(-L + .3, -.17); g.lineTo(-L - .14, -.17); g.fill(); g.stroke(); }
    else { const r = u.r; const q = g.createRadialGradient(-r * .35, r * .4, r * .1, 0, 0, r); q.addColorStop(0, '#fff'); q.addColorStop(.25, u.c); q.addColorStop(1, '#3f3c46'); g.fillStyle = q; g.strokeStyle = '#33303a'; g.lineWidth = .05; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.lineWidth = .03; g.globalAlpha = .5; g.beginPath(); g.moveTo(-r * .3, -r * .1); g.lineTo(0, -r * .3); g.lineTo(r * .2, -r * .15); g.stroke(); }
    g.restore();
  }
  function maquina(g, maq, ang, p, f, u) {
    const M = root.Fisica.MAQ[maq], [px, py] = M.piv, L = M.L, carga = f === null || f < 1;
    if (maq === 'ballesta') {
      viga(g, -1.1, .35, 0, 1.6, .24); viga(g, 1, .35, 0, 1.6, .24); viga(g, -1.4, .45, 1.3, .45, .26); rueda(g, -1, .42, .42); rueda(g, .95, .42, .42);
      g.save(); g.translate(px, py); g.rotate(ang); const t = p * .95 * (f === null ? 1 : Math.max(0, 1 - f * 3)), ax = .95;
      viga(g, -1.35, -.1, 1.3, -.1, .24); g.strokeStyle = '#4f3322'; g.lineWidth = .17; g.beginPath(); g.moveTo(ax - .35 - t * .25, 1.15 - t * .15); g.quadraticCurveTo(ax + .28, .55, ax, 0); g.quadraticCurveTo(ax + .28, -.55, ax - .35 - t * .25, -1.15 + t * .15); g.stroke(); g.strokeStyle = '#c4573f'; g.lineWidth = .09; g.stroke();
      g.strokeStyle = '#fbf3df'; g.lineWidth = .045; g.beginPath(); g.moveTo(ax - .35 - t * .25, 1.15 - t * .15); g.lineTo(ax - .4 - t, 0); g.lineTo(ax - .35 - t * .25, -1.15 + t * .15); g.stroke();
      if (carga && (f === null || f < .3)) bala(g, u, ax - .4 - t + u.largo / 2 + .1, .06, 0); g.restore(); return;
    }
    const fin = ang + Math.PI / 2; // brazo perpendicular a la salida
    if (maq === 'catapulta') {
      const ini = Math.PI + .02 - (1 - p) * .55, k = f === null ? 0 : f < 1 ? f * f : 1, a = ini + (fin - ini) * k, bx = px + Math.cos(a) * L, by = py + Math.sin(a) * L;
      viga(g, -2.4, .55, 1.7, .55, .32); viga(g, .9, .6, .15, 2.5, .24); viga(g, -.8, .6, .1, 2.5, .24);
      viga(g, px, py, bx, by, .24, '#c48d54'); g.fillStyle = '#7d4f2c'; g.strokeStyle = '#4f3322'; g.lineWidth = .06; g.save(); g.translate(bx, by); g.rotate(a - Math.PI / 2); g.beginPath(); g.arc(0, 0, .36, Math.PI * .5, Math.PI * 1.5); g.closePath(); g.restore();
      if (carga) for (let i = 0; i < (u.x || 1); i++) bala(g, u, bx + (i - ((u.x || 1) - 1) / 2) * .2, by + .16 + (i === 1 ? .15 : 0));
      g.save(); g.translate(bx, by); g.rotate(a - Math.PI); g.beginPath(); g.arc(0, .16, .42, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fill(); g.stroke(); g.restore();
      g.fillStyle = '#e4cf9f'; g.strokeStyle = '#6f5636'; g.lineWidth = .05; g.beginPath(); g.arc(px, py, .34, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) { const b = a + i * .8; g.moveTo(px - Math.cos(b) * .32, py - Math.sin(b) * .32); g.lineTo(px + Math.cos(b) * .32, py + Math.sin(b) * .32); } g.stroke();
      rueda(g, -1.8, .5, .5); rueda(g, 1.2, .5, .5); return;
    }
    const ini = Math.PI + .72, k = f === null ? 0 : f < 1 ? f * f : 1, a = ini + (fin - ini) * k, bx = px + Math.cos(a) * L, by = py + Math.sin(a) * L, cx = px - Math.cos(a) * 1.25, cy = py - Math.sin(a) * 1.25, s = .55 + p * .6;
    viga(g, -2.3, .3, 2.3, .3, .34); viga(g, -1.7, .35, 0, 4.7, .26); viga(g, 1.7, .35, 0, 4.7, .26); viga(g, -.95, 2.3, .95, 2.3, .2);
    viga(g, cx, cy, bx, by, .24, '#c48d54'); g.strokeStyle = '#4f3322'; g.lineWidth = .07; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - .5); g.stroke();
    g.fillStyle = '#7d4f2c'; g.beginPath(); g.moveTo(cx - s * .6, cy - .45); g.lineTo(cx + s * .6, cy - .45); g.lineTo(cx + s * .48, cy - .45 - s); g.lineTo(cx - s * .48, cy - .45 - s); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#9a9a98'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx - s * .42 + i * s * .28, cy - .42, s * .19, 0, TAU); g.fill(); }
    g.fillStyle = '#5d6470'; g.beginPath(); g.arc(px, py, .2, 0, TAU); g.fill(); g.stroke();
    if (carga) { for (let i = 0; i < (u.x || 1); i++) bala(g, u, bx + (i - ((u.x || 1) - 1) / 2) * .3, by - .1 + (i === 1 ? .2 : 0)); g.strokeStyle = '#e9d9b0'; g.lineWidth = .06; g.beginPath(); g.arc(bx, by - .1, .44, Math.PI, TAU); g.stroke(); }
  }
  root.Arte = { PAL, COL, fondo, texturas, bloque, pieza, fijo, maquina, bala, azar, masa, TAU };
})(window);
