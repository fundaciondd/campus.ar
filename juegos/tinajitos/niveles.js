/* Niveles. Cada uno se arma con ladrillos de construcción: caja, piso, torre, techo, muro…
   x = metros desde la máquina · y = altura de la base. par = tiros para 3 estrellas. */
(function (root) {
  const REG = [
    { n: 'El valle', d: 'Mañana clara', maq: 'catapulta' },
    { n: 'La costa', d: 'Mediodía de mar', maq: 'ballesta' },
    { n: 'El bosque', d: 'Tarde dorada', maq: 'trebuchet' },
    { n: 'La montaña', d: 'Otoño con viento', maq: 'catapulta' },
    { n: 'Las islas', d: 'Noche de faroles', maq: 'trebuchet' }
  ];
  const AZAR = 10000;
  function obra() {
    const o = { bloques: [], piezas: [], fijos: [] };
    o.poli = (mat, x, y, pts) => {
      const c = root.Fisica.centro(pts);
      o.bloques.push({ mat, x: x + c[0], y: y + c[1], pts: pts.map(p => [p[0] - c[0], p[1] - c[1]]), v: false });
    };
    o.caja = (mat, x, y, w, h) => { o.poli(mat, x, y, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]); o.bloques[o.bloques.length - 1].v = h > w * 1.4; return y + h; };
    o.col = (mat, x, y, w, h, n) => { for (let i = 0; i < n; i++) o.caja(mat, x, y + h / n * i, w, h / n); return y + h; };
    const nom = { j: 'jarron', t: 'tinajito', d: 'dorado' };
    // s: letras j/t/d (jarrón, tinajito, dorado) repartidas a lo ancho
    o.pon = (s, x, y, w = 1.2) => [...s].forEach((c, i) => nom[c] && o.piezas.push({ tipo: nom[c], x: x + (s.length > 1 ? (i / (s.length - 1) - .5) * w : 0), y }));
    // un piso: columnas a los lados y losa encima. Devuelve la altura de arriba
    o.piso = (x, y, w, h, k = {}) => {
      const m = k.m || 'madera', l = k.l || m, pw = k.pw || .32, e = k.e || .28, n = k.n || (w > 3.8 ? 3 : 2);
      for (let i = 0; i < n; i++) o.col(m, x + (i / (n - 1) - .5) * (w - pw), y, pw, h, k.c || 1);
      o.caja(l, x, y + h, w + (k.al || .3), e);
      if (k.s) o.pon(k.s, x, y, k.sw || w - 1.5);
      return y + h + e;
    };
    o.techo = (x, y, w, h = 1.1, m = 'teja') => { o.poli(m, x, y, [[-w / 2, 0], [w / 2, 0], [w * .08, h], [-w * .08, h]]); return y + h; };
    o.alero = (x, y, w, h = .5, r = .7) => { o.poli('teja', x, y, [[-w / 2, 0], [w / 2, 0], [w / 2 - r, h], [-w / 2 + r, h]]); return y + h; };
    o.muro = (mat, x, y, n, f, bw = .8, bh = .45) => {
      for (let j = 0; j < f; j++) {
        if (j % 2 === 0) for (let i = 0; i < n; i++) o.caja(mat, x + (i - (n - 1) / 2) * bw, y + j * bh, bw, bh);
        else { for (let i = 0; i < n - 1; i++) o.caja(mat, x + (i - (n - 2) / 2) * bw, y + j * bh, bw, bh); for (const s of [-1, 1]) o.caja(mat, x + s * (n * bw / 2 - bw / 4), y + j * bh, bw / 2, bh); }
      }
      return y + f * bh;
    };
    o.fijo = (x, y, w, h, tipo = 'roca', b = .5) => { o.fijos.push({ tipo, x, y, w, h, pts: [[x - w / 2 - (tipo === 'isla' ? -w * .25 : b), y], [x + w / 2 + (tipo === 'isla' ? -w * .25 : b), y], [x + w / 2, y + h], [x - w / 2, y + h]] }); return y + h; };
    return o;
  }
  const P = { m: 'piedra', pw: .45, e: .35 }, L = { m: 'ladrillo', l: 'madera', pw: .4 };
  const pagoda = (o, x, y, w, n, ss, h = 1.5, m = 'madera') => {
    for (let i = 0; i < n; i++) { const a = w - i * (w - 1.9) / Math.max(1, n - 1) * .75; for (const s of [-1, 1]) o.caja(m, x + s * (a / 2 - .18), y, .36, h); if (a > 3.6) o.caja(m, x, y, .3, h); if (ss[i]) o.pon(ss[i], x, y, a - 1.5); y = o.alero(x, y + h, a + 1.3, .45, .65); }
    return o.techo(x, y, 1.5, .7);
  };
  const T = [
    // ───── El valle
    ['La casita', 1, {}, o => { const y = o.piso(18, 0, 3, 1.8, { s: 't' }); o.techo(18, y, 3.9); }],
    ['Casa de dos pisos', 1, {}, o => { let y = o.piso(19, 0, 3.2, 1.7, { s: 'j.j' }); y = o.piso(19, y, 2.8, 1.5, { s: 't' }); o.techo(19, y, 3.6); }],
    ['El palomar', 1, {}, o => { let y = 0; for (const s of ['', 'j', 't']) y = o.piso(20, y, 2.1, 1.6, { ...L, s }); o.techo(20, y, 2.9); }],
    ['Las mellizas', 3, {}, o => { for (const x of [18, 23]) { let y = o.piso(x, 0, 2.2, 1.7, { ...L, s: 'j' }); y = o.piso(x, y, 2.2, 1.5, { ...L, s: 't' }); if (x > 20) { o.caja('madera', 20.5, y, 7.4, .3); for (const q of [18, 23]) o.techo(q, y + .3, 2.6, .9); } } }],
    ['Tras el paredón', 2, {}, o => { o.muro('ladrillo', 17, 0, 2, 5); const y = o.piso(21.5, 0, 3.2, 1.9, { ...L, s: 'tjt' }); o.techo(21.5, y, 4); }],
    ['El molino', 3, {}, o => { let y = 0; for (let i = 0; i < 3; i++) { const a = 3 - i * .35; for (const s of [-1, 1]) o.caja('piedra', 21 + s * (a / 2 - .3), y, .6, 1.5); o.caja('madera', 21, y + 1.5, a + .1, .3); o.pon(['jj', 't', 'j'][i], 21, y, .8); y += 1.8; } y = o.piso(21, y, 2, 1.3, { s: 'd' }); o.techo(21, y, 2.9, 1.3); }],
    // ───── La costa
    ['El faro', 1, {}, o => { let y = 0; for (let i = 0; i < 4; i++) { const a = 2.3 - i * .22, b = a - .22; o.poli(i % 2 ? 'ladrillo' : 'piedra', 24, y, [[-a / 2, 0], [a / 2, 0], [b / 2, 1.2], [-b / 2, 1.2]]); y += 1.2; } o.caja('madera', 24, y, 2.4, .22); y += .22; y = o.piso(24, y, 1.9, 1.3, { m: 'vidrio', l: 'madera', pw: .16, e: .2, s: 't' }); o.techo(24, y, 2.4, .9); }],
    ['El muelle', 1, {}, o => { for (let i = 0; i < 4; i++) o.caja('madera', 20 + i * 2.6, 0, .3, 2.6); for (let i = 0; i < 3; i++) o.caja('madera', 21.3 + i * 2.6, 2.6, 2.58, .25); let y = o.piso(22.6, 2.85, 2.3, 1.4, { s: 't' }); o.techo(22.6, y, 3); y = o.piso(26.5, 2.85, 2, 1.4, { s: 'j' }); o.techo(26.5, y, 2.7); o.pon('j', 20.3, 2.85); }],
    ['El invernadero', 1, {}, o => { for (let i = 0; i < 4; i++) { const x = 21 + i * 2; const y = o.piso(x, 0, 1.75, 2, { m: 'vidrio', l: 'vidrio', pw: .15, e: .15, al: .1, s: 'jtjt'[i] }); if (i % 2) { const z = o.piso(x, y, 1.6, 1.3, { m: 'vidrio', l: 'madera', pw: .15, e: .16, s: 'j' }); o.techo(x, z, 2.1, .6); } } }],
    ['El acueducto', 2, {}, o => { for (let i = 0; i < 4; i++) o.col('piedra', 21 + i * 2.8, 0, .7, 2.4, 2); for (let i = 0; i < 3; i++) o.caja('piedra', 22.4 + i * 2.8, 2.4, 2.78, .4); for (let i = 0; i < 4; i++) o.caja('ladrillo', 21.3 + i * 2.6, 2.8, .45, 1.6); for (let i = 0; i < 3; i++) { o.caja('madera', 22.6 + i * 2.6, 4.4, 2.58, .35); o.pon('j', 22.6 + i * 2.6, 2.8); } o.pon('t', 23.9, 4.75); o.pon('t', 26.5, 4.75); }],
    ['Casa del acantilado', 3, {}, o => { const b = o.fijo(27, 0, 7, 3.5); let y = o.piso(25.6, b, 2.6, 1.7, { ...L, s: 'jt' , sw: .9 }); o.techo(25.6, y, 3.4); y = o.piso(29, b, 2, 1.5, { ...L, s: 'j' }); y = o.piso(29, y, 2, 1.4, { ...L, s: 'd' }); o.techo(29, y, 2.8); }],
    ['El fortín', 3, {}, o => { o.muro('piedra', 21, 0, 2, 4, .9, .5); o.muro('piedra', 29, 0, 2, 4, .9, .5); let y = o.piso(25, 0, 4.4, 1.9, { ...L, n: 3, s: 'j.t.j', sw: 3 }); y = o.piso(25, y, 3, 1.5, { ...L, s: 'jj', sw: 1 }); o.techo(25, y, 3.8); o.pon('t', 21, 2); o.pon('t', 29, 2); }],
    // ───── El bosque
    ['La pagoda chica', 1, {}, o => pagoda(o, 28, 0, 3.4, 2, ['j.j', 't'])],
    ['Portal del santuario', 1, {}, o => { for (const s of [-1, 1]) o.col('madera', 24 + s * 1.7, 0, .45, 3.4, 2); o.caja('madera', 24, 3.4, 4.6, .3); o.pon('jj', 24, 3.7, 2); o.caja('piedra', 30, 0, 4.6, .4); const y = o.piso(30, .4, 3.6, 1.9, { s: 'tdt' }); o.alero(30, y, 5, .6, 1); }],
    ['Detrás de la loma', 1, {}, o => { o.fijo(22, 0, 1.5, 4.5, 'loma', 2.6); let y = o.piso(30, 0, 3, 1.8, { ...L, s: 'tj', sw: 1.1 }); y = o.piso(30, y, 2.6, 1.5, { s: 't' }); o.techo(30, y, 3.4); }],
    ['La gran pagoda', 1, {}, o => pagoda(o, 30, 0, 4.4, 4, ['t.j.t', 'jj', 't', 'd'], 1.55)],
    ['El granero', 1, {}, o => { let y = o.piso(29, 0, 6, 2.2, { n: 4, s: 'j.t.j.t.j', sw: 4.6, pw: .3 }); y = o.piso(29, y, 4.4, 1.6, { n: 3, s: 't..t', sw: 2.4 }); o.techo(29, y, 5.6, 1.6, 'madera'); }],
    ['Castillo del claro', 2, {}, o => { for (const x of [26, 34]) { o.col('piedra', x, 0, 1.6, 3.6, 3); o.techo(x, 3.6 + .0, 2.2, 1.2); } let y = o.piso(30, 0, 5.2, 2, { ...P, n: 3, s: 'jt.tj', sw: 3.4 }); y = o.piso(30, y, 3.6, 1.6, { ...P, s: 'j.j' }); y = o.piso(30, y, 2.2, 1.4, { ...L, s: 'd' }); o.techo(30, y, 3); }],
    // ───── La montaña
    ['El puente', 2, { viento: 6 }, o => { const a = o.fijo(19, 0, 3, 3), b = o.fijo(29, 0, 3, 3); for (let i = 0; i < 2; i++) { o.caja('madera', 22.35 + i * 3.3, 0, .35, 3); } o.caja('madera', 21.0, a, 2.9, .28); o.caja('madera', 24, a, 3.05, .28); o.caja('madera', 27, a, 2.9, .28); o.pon('jtj', 24, a + .28, 4.4); let y = o.piso(29.3, b + .0, 1.6, 1.4, { ...L, s: 't' }); o.techo(29.3, y, 2.4); }],
    ['El monasterio', 3, { viento: -7 }, o => { const b = o.fijo(25, 0, 9, 2); let y = o.piso(22.6, b, 3, 1.7, { ...P, s: 'tj', sw: 1 }); o.techo(22.6, y, 3.8); y = b; for (const s of ['j', 't', 'd']) y = o.piso(27.2, y, 2.3, 1.5, { ...L, s }); o.techo(27.2, y, 3.1); }],
    ['La torre torcida', 1, { viento: 8 }, o => { let y = 0; ['jj', 't', 'j', 't', 'd'].forEach((s, i) => { y = o.piso(22 + [0, .16, .3, .18, .05][i], y, 2.4 - i * .1, 1.35, { m: i % 2 ? 'madera' : 'ladrillo', l: 'madera', pw: .36, s, sw: .8 }); }); o.techo(22, y, 2.6); }],
    ['El templo', 2, { viento: -5, maq: 'trebuchet' }, o => { o.caja('piedra', 29, 0, 8.4, .4); for (let i = 0; i < 5; i++) o.col('piedra', 29 + (i - 2) * 1.75, .4, .55, 2.7, 3); for (let i = 0; i < 4; i++) { o.caja('piedra', 29 + (i - 1.5) * 1.86, 3.1, 1.85, .4); o.pon('jttj'[i], 29 + (i - 1.5) * 1.75, .4); } o.poli('piedra', 29, 3.5, [[-3.8, 0], [3.8, 0], [.3, 1.5], [-.3, 1.5]]); }],
    ['Las terrazas', 3, { viento: 7 }, o => { ['t', 'jj', 'd'].forEach((s, i) => { const x = 19 + i * 4.3, b = i ? o.fijo(x, 0, 3.6, i * 1.7, 'roca', .25) : 0; const y = o.piso(x, b, 2.5, 1.6, { ...(i % 2 ? L : P), s, sw: .8 }); o.techo(x, y, 3.2, .9); }); }],
    ['La ciudadela', 3, { viento: -8, maq: 'trebuchet' }, o => { o.muro('piedra', 24, 0, 2, 8, .9, .5); let y = o.piso(29.5, 0, 5.4, 2, { ...P, n: 4, s: 't.j.t', sw: 3.4 }); for (const x of [28, 31]) { let z = o.piso(x, y, 2, 1.5, { ...L, s: 'j' }); z = o.piso(x, z, 1.9, 1.3, { ...L, s: x > 30 ? 'd' : 't' }); o.techo(x, z, 2.6); } }],
    // ───── Las islas
    ['La isla flotante', 1, {}, o => { const b = o.fijo(28, 4, 6, 1.6, 'isla'); let y = o.piso(28, b, 3, 1.6, { s: 't.j' }); y = o.piso(28, y, 2.4, 1.4, { s: 'j' }); o.techo(28, y, 3.2); }],
    ['La torre del reloj', 1, {}, o => { let y = o.piso(29, 0, 3.2, 2, { ...P, s: 'jj', sw: 1 }); for (const s of ['j', 't', 't']) y = o.piso(29, y, 2.3, 1.5, { ...L, s }); y = o.piso(29, y, 2.3, 1.4, { m: 'vidrio', l: 'madera', pw: .18, s: 'd' }); o.techo(29, y, 3, 1.4); }],
    ['Tres hermanas', 3, { viento: 5 }, o => { [23, 28.5, 34].forEach((x, i) => { let y = 0; for (let k = 0; k <= i + 1; k++) y = o.piso(x, y, 2.2, 1.55, { ...(k % 2 ? L : P), s: ['j', 't', 'j', 'd'][k] }); o.techo(x, y, 3); }); }],
    ['La biblioteca', 1, {}, o => { let y = 0; for (const s of ['j.t.j', 'j.j.j', 't.j.t']) y = o.piso(29, y, 5, 1.35, { n: 3, s, sw: 3.4, l: 'madera', m: 'ladrillo', pw: .36 }); o.techo(29, y, 5.8, 1.5); }],
    ['Dos islas', 2, { viento: -5 }, o => { const a = o.fijo(24, 2.6, 5, 1.4, 'isla'), b = o.fijo(33, 5, 5, 1.5, 'isla'); pagoda(o, 24, a, 2.8, 2, ['tj', 'j'], 1.4); let y = o.piso(33, b, 2.6, 1.6, { ...L, s: 'jt', sw: .9 }); y = o.piso(33, y, 2.2, 1.4, { ...L, s: 'd' }); o.techo(33, y, 3); }],
    ['El gran castillo', 3, {}, o => { o.muro('piedra', 24, 0, 2, 7, .9, .5); o.muro('ladrillo', 36.5, 0, 2, 4, .9, .5); let y = o.piso(30.5, 0, 7.4, 2.1, { ...L, n: 5, s: 'j.t.t.j', sw: 5 }); for (const x of [27.8, 33.2]) { const z = o.piso(x, y, 1.9, 1.5, { ...L, s: 'j' }); o.techo(x, z, 2.5, 1); } let z = o.piso(30.5, y, 2.8, 1.7, { ...P, s: 'jj', sw: 1 }); z = o.piso(30.5, z, 2.4, 1.5, { ...L, s: 't' }); z = o.piso(30.5, z, 2.1, 1.4, { ...L, s: 'd' }); o.techo(30.5, z, 2.9, 1.3); o.pon('t', 24, 3.5); o.pon('t', 36.5, 2); }]
  ];
  // ───── Niveles 31 a 200: el generador arma cada obra a partir de una semilla ya verificada (semillas.js)
  const LUGAR = ['del arroyo', 'de la abuela', 'del zorzal', 'del ceibo', 'de los tilos', 'del viento', 'de la loma', 'del herrero', 'del alfarero', 'de las grullas', 'del sauce', 'de la luna', 'del panadero', 'de los gatos', 'del jazmín', 'de la siesta', 'del relojero'];
  const TIPO = [
    ['La casa', 0, (o, x, d, R, S, b = 0) => { const w = 2.7 + R(), m = R() < .5 ? {} : L; let y = b; for (let k = 0; k < 1 + Math.round(d * 1.4); k++) y = o.piso(x + w / 2, y, w - k * .3, 1.6 + R() * .3, { ...m, s: S(k ? 1 : 2), sw: 1.1 }); o.techo(x + w / 2, y, w + .7); return w; }],
    ['La torre', 0, (o, x, d, R, S, b = 0) => { const w = 2.1 + R() * .3; let y = b; const n = 3 + Math.round(d * 1.6); for (let k = 0; k < n; k++) y = o.piso(x + w / 2, y, w - k * .06, 1.4 + R() * .2, { ...(R() < .3 ? P : R() < .6 ? L : {}), s: S(1, k) }); o.techo(x + w / 2, y, w + .7); return w; }],
    ['La pagoda', 1, (o, x, d, R, S, b = 0) => { const n = 2 + Math.round(d * 2), w = 3 + d * 1.2; pagoda(o, x + w / 2 + .4, b, w, n, Array.from({ length: n }, (_, k) => S(k ? 1 : 2, k)), 1.45); return w + .8; }],
    ['El vivero', 0, (o, x, d, R, S, b = 0) => { const n = 2 + Math.round(R()); for (let k = 0; k < n; k++) { const X = x + .9 + k * 2, y = o.piso(X, b, 1.75, 1.9, { m: 'vidrio', l: k % 2 ? 'vidrio' : 'madera', pw: .15, e: .16, al: .1, s: S(1) }); if (R() < .6) { const z = o.piso(X, y, 1.6, 1.3, { m: 'vidrio', l: 'madera', pw: .15, e: .16, s: S(1) }); o.techo(X, z, 2, .6); } } return n * 2; }],
    ['El templo', 1, (o, x, d, R, S) => { const n = 3 + Math.round(R()), w = n * 1.75 + .8, X = x + w / 2; for (let k = 0; k <= n; k++) o.col(R() < .4 ? 'piedra' : 'ladrillo', X + (k - n / 2) * 1.75, 0, .5, 2.4, 2); for (let k = 0; k < n; k++) { o.caja('madera', X + (k - (n - 1) / 2) * 1.86, 2.4, 1.85, .35); o.pon(S(1), X + (k - (n - 1) / 2) * 1.75, 0); } o.poli('teja', X, 2.75, [[-w * .46, 0], [w * .46, 0], [.3, 1.3], [-.3, 1.3]]); return w; }],
    ['El mirador', 2, (o, x, d, R, S) => { const w = 3.6, b = o.fijo(x + w / 2, 0, w, 1.6 + R() * 2, 'roca', .4); let y = b; for (let k = 0; k < 1 + Math.round(d + R()); k++) y = o.piso(x + w / 2, y, 2.5 - k * .2, 1.5, { ...(R() < .5 ? L : {}), s: S(k ? 1 : 2, k), sw: .9 }); o.techo(x + w / 2, y, 3.1); return w + .6; }],
    ['La isla', 2, (o, x, d, R, S) => { const w = 4.6, b = o.fijo(x + w / 2, 2 + R() * 2.6, w, 1.4, 'isla'); let y = b; for (let k = 0; k < 1 + Math.round(d + R()); k++) y = o.piso(x + w / 2, y, 2.5 - k * .2, 1.5, { ...(R() < .5 ? L : {}), s: S(k ? 1 : 2, k), sw: .9 }); o.techo(x + w / 2, y, 3.1); return w; }],
    ['El puente', 0, (o, x, d, R, S) => { const w = 7.2, h = 1.7; for (const q of [1.1, 6.1]) { let y = o.piso(x + q, 0, 2.1, h, { ...L, s: S(1) }); if (d > .4) y = o.piso(x + q, y, 2.1, 1.4, { ...L, s: S(1) }); q > 2 && (o.caja('madera', x + 3.6, y, 7.1, .3), o.pon(S(1), x + 3.6, y + .3), [1.1, 6.1].forEach(z => o.techo(x + z, y + .3, 2.5, .9))); } return w; }],
    ['El bastión', 0, (o, x, d, R, S) => { const f = 3 + Math.round(d * 2); o.muro(R() < .5 ? 'piedra' : 'ladrillo', x + .9, 0, 2, f, .9, .5); if (R() < .6) o.pon(S(1), x + .9, f * .5); const w = 3.2; let y = o.piso(x + 4.6, 0, w, 1.8, { ...L, s: S(2), sw: 1.2 }); if (R() < d + .2) y = o.piso(x + 4.6, y, 2.6, 1.5, { s: S(1) }); o.techo(x + 4.6, y, 3.8); return 6.6; }],
    ['El molino', 0, (o, x, d, R, S) => { let y = 0; const X = x + 1.5; for (let k = 0; k < 2 + Math.round(d); k++) { const a = 2.9 - k * .32; for (const s of [-1, 1]) o.caja(k % 2 ? 'ladrillo' : 'piedra', X + s * (a / 2 - .28), y, .55, 1.45); o.caja('madera', X, y + 1.45, a + .1, .3); o.pon(S(1, k), X, y); y += 1.75; } y = o.piso(X, y, 1.9, 1.3, { s: S(1, 3) }); o.techo(X, y, 2.7, 1.2); return 3; }],
    ['El galpón', 1, (o, x, d, R, S) => { const w = 5 + R(), X = x + w / 2; let y = o.piso(X, 0, w, 2, { n: 4, s: S(3), sw: w - 1.9, pw: .3 }); if (d > .3) y = o.piso(X, y, w - 1.6, 1.5, { n: 3, s: S(2), sw: w - 3.4 }); o.techo(X, y, w - .3, 1.5, 'madera'); return w; }]
  ];
  function generar(i, seed) {
    let q = (i + 1) * 8677 + seed * 50021 + 11; const R = () => (q = q * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 4; k++) R();
    const b = i - 30, d = b / 170, reg = Math.floor(b / 10) % 5, maq = ['catapulta', 'ballesta', 'trebuchet'][(i + reg) % 3], o = obra(), t = TIPO[(i * 7 + Math.floor(b / 11) + (i === 34 || i === 48 || i === 169 ? 1 : 0)) % TIPO.length]; // esos tres puentes no tenían solución limpia
    const S = (n, k = 0) => Array.from({ length: n }, () => R() < .12 + k * .06 ? 'd' : R() < .5 ? 't' : 'j').join('');
    let x = { catapulta: 16.5, ballesta: 19, trebuchet: 24 }[maq] + R() * 3; x += t[2](o, x, d, R, S);
    const mas = (R() < d * .9 ? 1 : 0) + (d > .7 && R() < .35 ? 1 : 0); for (let k = 0; k < mas; k++) { x += 1.2 + R(); x += TIPO[[0, 1, 3, 5, 6, 9][R() * 6 | 0]][2](o, x, d * .5, R, S); }
    if (o.bloques.length > 46 || x > 41) return null;
    return { i, n: t[0] + ' ' + LUGAR[(i * 5) % LUGAR.length], reg, maq, viento: b % 10 > 4 ? Math.round((R() - .5) * 18) : 0, bloques: o.bloques, piezas: o.piezas, fijos: o.fijos };
  }
  function nivel(i) {
    if (i >= AZAR) return infinito(i - AZAR + 1);
    const D = (root.SEM || {}).demo || [];
    if (i >= T.length) { const s = D[i - T.length], n = generar(i, s[0]); n.par = s[1].length; n.max = n.par + 3; n.sol = s[1]; return n; }
    const [n, par, k, f] = T[i], r = Math.floor(i / 6), o = obra(); f(o);
    return { i, n, par, max: par + 3, reg: r, maq: k.maq || REG[r].maq, viento: k.viento || 0, bloques: o.bloques, piezas: o.piezas, fijos: o.fijos, sol: ((root.SEM || {}).demo30 || [])[i] };
  }
  function infinito(s) {            // construcciones al azar, siempre las mismas para cada número
    let q = s * 7919 + 13; const R = () => (q = q * 16807 % 2147483647) / 2147483647, el = a => a[Math.floor(R() * a.length)];
    R(); R(); const o = obra(), reg = Math.floor(R() * 5), maq = el(['catapulta', 'ballesta', 'trebuchet']), n = 1 + Math.floor(R() * 3);
    let x = maq === 'trebuchet' ? 26 : 19;
    for (let i = 0; i < n; i++) {
      const w = 2 + R() * 1.4, b = R() < .3 ? o.fijo(x + w / 2, 0, w + 1.6, 1 + R() * 2.5) : 0, f = 1 + Math.floor(R() * 4); let y = b;
      for (let k = 0; k < f; k++) y = o.piso(x + w / 2, y, w - k * .12, 1.4 + R() * .4, { ...el([P, L, L, {}, k === f - 1 ? { m: 'vidrio', l: 'madera', pw: .18 } : {}]), s: w > 2.8 && k < 2 ? el(['jj', 'tj', 'jt']) : el(['j', 't', 't', k > 1 ? 'd' : 'j']), sw: 1 });
      o.techo(x + w / 2, y, w + .7); x += w + 3.2;
    }
    const par = [1, 2, 4][n - 1]; return { i: AZAR + s - 1, n: 'Obra n.º ' + s, par, max: par + 3, reg, maq, viento: Math.round((R() - .5) * 16), bloques: o.bloques, piezas: o.piezas, fijos: o.fijos, inf: s };
  }
  const api = { REG, nivel, generar, AZAR, N: 200, HECHOS: T.length };
  root.Niveles = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
