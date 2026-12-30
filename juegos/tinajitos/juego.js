/* Bucle del juego, cámara, controles, efectos y sonido. */
{
  const $ = i => document.getElementById(i), F = Fisica, A = Arte, N = Niveles, { MAQ, MAT, PIEZA } = F;
  const cv = $('c'), g = cv.getContext('2d'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let guard = { mejor: {}, mudo: false };
  try { Object.assign(guard, JSON.parse(localStorage.getItem('tinajitos') || '{}')); } catch (e) {}
  if (!guard.v) { // v1 guardaba las obras al azar desde el 30; ahora esos números son niveles
    for (const k of Object.keys(guard.mejor)) if (+k >= 30) { guard.mejor[N.AZAR + +k - 30] = guard.mejor[k]; delete guard.mejor[k]; } guard.v = 2; }
  const guardar = () => { try { localStorage.setItem('tinajitos', JSON.stringify(guard)); } catch (e) {} };

  let sec = Math.min(2, Math.max(0, guard.sec | 0)), K = null; const clave = i => ['', 'c', 'p'][sec] + i;
  let sim, niv, usoPista = false, serie = [], estado = 'menu', ang = 35, pot = .6, mi = 0, tiros = 0, pts = 0, rotas = 0, anim = null, W, H, dpr, q, capas = [], gy, cam = { x: 10, s: 20 }, vista = 'todo', zoomMano = false;
  let tr = 0, lento = 0, acum = 0, ult = 0, rastro = [], previo = [], part = [], carteles = [], finEn = 0, esc = { x0: 0, x1: 0, top: 0 };

  // ───── Sonido sintetizado
  let ac, ruido;
  const audio = () => { if (ac || guard.mudo) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) {} };
  let voces = 0;
  function golpe(f, dur, vol, tipo = 'lowpass', Q = 1) {
    if (!ac || guard.mudo || voces > 14) return; voces++; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime;
    s.buffer = ruido; b.type = tipo; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(40, f * .35), t + dur); b.Q.value = Q; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(b).connect(v).connect(ac.destination); s.start(t, Math.random() * .5, dur); s.onended = () => voces--;
  }
  function nota(f, dur, vol, ret = 0, tipo = 'sine') { if (!ac || guard.mudo) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + ret; o.type = tipo; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + dur); }
  const SON = { piedra: v => golpe(420, .4, .5 * v), ladrillo: v => golpe(750, .3, .42 * v), teja: v => golpe(1500, .2, .3 * v, 'bandpass', 2), madera: v => { golpe(900, .14, .5 * v, 'bandpass', 5); golpe(300, .2, .4 * v); }, vidrio: v => { for (let i = 0; i < 4; i++) nota(2100 + Math.random() * 3200, .25, .05 * v, i * .03); golpe(5200, .22, .22 * v, 'highpass'); } };

  // ───── Vista
  let lat = 0; const hb = () => lat ? 0 : (estado === 'menu' ? $('menu') : $('panel')).offsetHeight; // lat: ancho del panel cuando va al costado
  function medir() {
    W = innerWidth; H = innerHeight; document.body.classList.toggle('lado', sec > 0 && estado !== 'menu'); lat = estado !== 'menu' && $('panel').offsetTop === 0 ? $('panel').offsetWidth : 0; dpr = Math.min(devicePixelRatio || 1, 2); q = Math.min(dpr, 1.5);
    cv.width = W * dpr; cv.height = H * dpr; gy = H - hb() - Math.min(46, H * .06);
    if (niv && sec !== 1) capas = A.fondo(niv.reg, W * q, H * q, (gy - 6) * q);
  }
  function encuadre(v) {
    const alto = gy - (estado === 'menu' ? 20 : lat ? 62 : 76), a = v === 'todo' ? [esc.izq ?? -4.6, esc.x1 + (sec === 2 ? 1 : 2.5)] : [esc.x0 - 3, esc.x1 + 3], w = a[1] - a[0];
    const s = Math.min((W - lat) / w, alto / (esc.top + (v === 'todo' ? 1.6 : 1)), 62); return { x: (a[0] + a[1]) / 2, s };
  }
  const aPx = (x, y) => sec === 1 ? K.map(x, y) : [X(x), Y(y)];
  const X = x => (x - cam.x) * cam.s + (W - lat) / 2, Y = y => gy - y * cam.s;

  // ───── Partida
  function cargar(i, menu) {
    usoPista = false; serie = []; K = Secc[sec]; $('aviso').hidden = true; $('bZoom').hidden = sec === 1;
    if (sec) {
      sim = null; estado = menu ? 'menu' : 'apunta'; part = []; carteles = []; lento = 0; zoomMano = false; vista = 'todo'; K.cargar(i, api); niv = { i, reg: K.n.reg, viento: 0 }; esc = K.esc || { x0: 0, x1: 1, top: 1 };
      $('menu').hidden = $('titulo').hidden = !menu; $('hud').hidden = $('panel').hidden = !!menu; $('fin').hidden = true; if (!menu) { cartas(); ui(); datos(); } medir(); cam = encuadre('todo'); return;
    }
    niv = N.nivel(i); sim = new F.Sim(niv); estado = menu ? 'menu' : 'apunta';
    K = null; const M = MAQ[niv.maq]; tiros = pts = rotas = 0; mi = 0; ang = niv.maq === 'ballesta' ? 14 : niv.maq === 'catapulta' ? 35 : 45; pot = niv.maq === 'trebuchet' ? .45 : .6;
    rastro = []; previo = []; part = []; carteles = []; anim = null; finEn = 0; lento = 0; zoomMano = false; vista = 'todo';
    esc = { x0: 1e9, x1: 0, top: 0 }; for (const b of sim.bloques) for (const p of b.getUserData().pts) { const r = b.getWorldPoint(planck.Vec2(p[0], p[1])); esc.x0 = Math.min(esc.x0, r.x); esc.x1 = Math.max(esc.x1, r.x); esc.top = Math.max(esc.top, r.y); }
    if (niv.maq === 'trebuchet') esc.top = Math.max(esc.top, 9);
    $('menu').hidden = $('titulo').hidden = !menu; $('hud').hidden = $('panel').hidden = !!menu; $('fin').hidden = true;
    if (!menu) {
      $('mun').innerHTML = M.mun.map((u, j) => `<button data-m="${j}">${u.n}<small>${u.x ? u.x + ' × ' : ''}${Math.round(u.m)} kg</small></button>`).join('');
      $('rA').min = M.ang[0]; $('rA').max = M.ang[1]; $('rP').min = M.min * 100; $('rP').max = 100; $('lP').textContent = M.ctrl; ui();
    }
    medir(); cam = encuadre('todo'); if (!menu) datos();
  }
  const cartas = () => { $('mun').innerHTML = K.cartas().map(c => `<div>${c[0]}<small>${c[1]}</small></div>`).join(''); };
  const aviso = (t, s = 4) => { document.documentElement.style.setProperty('--hh', $('hud').offsetHeight + 4 + 'px'); $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { $('aviso').hidden = true; }, s * 1000); };
  function datos() {
    if (sec) { $('nNivel').textContent = (niv.i + 1) + '. ' + K.nom; $('nDatos').textContent = K.hud(); return; }
    const v = niv.viento, q = sim.piezas.length; $('nNivel').textContent = (niv.inf ? '' : (niv.i + 1) + '. ') + niv.n;
    $('nDatos').textContent = `Tiros: ${tiros} de ${niv.max} · Meta: ${niv.par} · ${q === 1 ? 'Queda 1' : 'Quedan ' + q}` + (v ? ` · Viento ${Math.abs(v)} m/s ${v > 0 ? '→' : '←'}` : '');
  }
  const num = (n, d = 0) => n.toLocaleString('es-AR', { maximumFractionDigits: d, minimumFractionDigits: d });
  function ui() {
    if (sec) {
      const a = K.rA(), p = K.rP(); for (const [e, q] of [['A', a], ['P', p]]) { const x = $('r' + e); x.min = q.min; x.max = q.max; x.step = q.step; x.value = q.v; $('v' + e).textContent = q.t; } $('lP').textContent = p.l; $('cA').classList.toggle('fijo', !!a.fijo); $('rA').disabled = !!a.fijo; $('cA').querySelectorAll('button').forEach(b => { b.disabled = !!a.fijo; });
      $('dat').textContent = K.dat(); $('fuego').disabled = estado !== 'apunta'; return;
    }
    $('cA').classList.remove('fijo'); $('rA').disabled = false; $('cA').querySelectorAll('button').forEach(b => { b.disabled = false; }); $('rA').step = .5; $('rP').step = 1;
    const M = MAQ[niv.maq]; ang = Math.max(M.ang[0], Math.min(M.ang[1], ang)); pot = Math.max(M.min, Math.min(1, pot));
    $('rA').value = ang; $('rP').value = Math.round(pot * 100); $('vA').textContent = num(ang, ang % 1 ? 1 : 0) + '°'; $('vP').textContent = M.dato(pot);
    const d = F.disparo(niv.maq, ang, pot, mi); $('dat').textContent = `${M.n}: ${num(d.v, 1)} m/s, ${num(d.m)} kg, ${num(d.E / 1000)} kJ`;
    [...$('mun').children].forEach((b, j) => b.setAttribute('aria-pressed', j === mi));
    $('fuego').disabled = estado !== 'apunta';
  }
  function fuego() {
    if (estado !== 'apunta') return; audio(); $('aviso').hidden = true;
    if (sec) { if (K.fuego()) { estado = 'vuela'; ui(); datos(); } return; }
    serie.push([ang, pot, mi]); estado = 'vuela'; anim = 0; tiros++; previo = rastro; rastro = []; zoomMano = false; vista = 'todo'; ui(); datos();
    golpe(niv.maq === 'ballesta' ? 1400 : 500, .3, .5, 'bandpass', 3); nota(niv.maq === 'ballesta' ? 180 : 95, .3, .3, 0, 'triangle');
  }
  function terminar() {
    const total = niv.piezas.length, quedan = sim.piezas.length, gana = !quedan, casi = !gana && rotas / total >= .7, dem = sim.demolicion();
    let e = gana ? (tiros <= niv.par ? 3 : tiros === niv.par + 1 ? 2 : 1) : casi ? 1 : 0, bD = Math.round(dem * 100) * 5, bT = gana ? (niv.max - tiros) * 300 : 0, tit = gana ? (e === 3 ? '¡Demolición perfecta!' : '¡Todo abajo!') : casi ? 'Casi todo abajo' : 'Quedaron en pie';
    if (usoPista) e = Math.min(2, e);
    cerrar({ tit, e, filas: [[`Piezas rotas: ${total - quedan} de ${total}`, pts], [`Demolición: ${Math.round(dem * 100)} %`, bD], [`Tiros usados: ${tiros}`, bT]] });
  }
  function cerrar({ tit, e, filas }) {
    const tot = filas.reduce((a, f) => a + f[1], 0), m = guard.mejor[clave(niv.i)] || { e: 0, p: 0 }, rec = e && tot > m.p;
    if (e) { guard.mejor[clave(niv.i)] = { e: Math.max(e, m.e), p: Math.max(tot, m.p) }; guardar(); }
    estado = 'fin'; $('fTit').textContent = tit; $('aviso').hidden = true;
    $('fEst').innerHTML = estrellas(e, '#e9dcb8'); $('fPts').textContent = num(tot) + (rec && m.p ? ' ¡Récord!' : ''); $('fPts').style.fontSize = rec && m.p ? '32px' : '';
    $('fDet').innerHTML = filas.map(r => `<dt>${r[0]}</dt><dd>${r[1] ? num(r[1]) : ''}</dd>`).join('');
    $('fSig').hidden = !e || (niv.i === 199); $('fRe').className = e ? '' : 'rojo'; $('fin').hidden = false; (e ? $('fSig') : $('fRe')).focus({ preventScroll: true });
    if (e) [523, 659, 784, 1047].slice(0, e + 1).forEach((f, i) => nota(f, .5, .13, i * .13, 'triangle'));
  }
  const EST = c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.200l1.400-7L2 9.400l7-.8z"/></svg>`, estrellas = (e, off) => [0, 1, 2].map(i => EST(i < e ? '#ffb92e' : off)).join('');
  const ROM = ['', ' II', ' III', ' IV', ' V'], GD = [...N.REG.map((r, k) => ({ n: r.n, d: r.d, a: k * 6, b: k * 6 + 6, reg: k })), ...Array.from({ length: 17 }, (_, k) => ({ n: N.REG[k % 5].n + ROM[1 + (k / 5 | 0)], d: N.REG[k % 5].d, a: 30 + k * 10, b: 40 + k * 10, reg: k % 5 }))];
  function menu() {
    const sig = [...Array(200).keys()].find(i => !guard.mejor[clave(i)]) ?? 0; cargar(sig, true); $('menu').scrollTop = 0;
    const hechos = p => Object.keys(guard.mejor).filter(k => p ? k[0] === p : +k < 200).length; [...$('secs').children].forEach((b, k) => { b.setAttribute('aria-pressed', k === sec); b.querySelector('small').textContent = hechos(['', 'c', 'p'][k]) + ' de 200'; });
    $('lema').textContent = ['Tirá abajo la obra entera con la menor cantidad de tiros.', 'Medí la fuerza en newtons para que el choque lleve la esfera a su lugar.', 'Seguí las cuerdas y rompé la traba que abre la jaula.'][sec]; $('comoes').textContent = ['Arrastrá hacia atrás sobre el paisaje para apuntar, como con una gomera, y afiná con los controles. Rompé todos los jarrones y tinajitos: si llegás a la meta de tiros, tres estrellas.', 'El golpe dura 10 milisegundos: velocidad = fuerza × 0,01 ÷ masa. Los choques entre esferas son elásticos y el piso frena según μ. Tres estrellas si sale al primer intento.', 'Cada pesa está sostenida por una cuña roja. Rompé la que corresponde: la pesa cae y su cuerda levanta la jaula, si tiene fuerza suficiente. Una polea móvil multiplica la fuerza.'][sec];
    $('bJugar').textContent = sig ? 'Seguir: nivel ' + (sig + 1) : 'Jugar'; $('bJugar').onclick = () => { audio(); cargar(sig); }; $('bAzar').hidden = sec > 0;
    $('regs').innerHTML = (sec ? K.grupos : GD).map(r => `<section><h2>${r.n}<span>${r.d}</span></h2><div class="niv" style="--c:${['#3f8f4a', '#2577b0', '#a0672a', '#b04d2c', '#4a63a8'][r.reg]}">${Array.from({ length: r.b - r.a }, (_, j) => { const i = r.a + j, m = guard.mejor[clave(i)]; return `<button data-n="${i}" aria-label="Nivel ${i + 1}${m ? ', ' + m.e + ' estrellas' : ''}">${i + 1}${m ? `<span class="est">${estrellas(m.e, 'rgba(0,0,0,.28)')}</span>` : ''}</button>`; }).join('')}</div></section>`).join('');
  }
  function pista() {
    if (estado !== 'apunta') return; usoPista = true; if (sec) return K.ayuda();
    const S = niv.sol, k = serie.length; if (!S) return aviso('Las obras al azar no tienen pista.'); if (k >= S.length || serie.some((t, j) => t.join() !== S[j].join())) return aviso('La pista vale desde el primer tiro. Empezá de nuevo el nivel y pedila otra vez.', 5);
    [ang, pot, mi] = S[k]; ui(); aviso(S.length > 1 ? `Pista: tiro ${k + 1} de ${S.length}. Ya quedó apuntado, disparalo así.` : 'Pista: ya quedó apuntado, disparalo así.', 5);
  }

  // ───── Efectos
  const polvo = (x, y, n, r, c) => { for (let i = 0; i < n; i++) part.push({ k: 0, x: x + (Math.random() - .5) * r, y: y + (Math.random() - .5) * r * .6, vx: (Math.random() - .5) * 2.4, vy: Math.random() * 1.4, r: r * (.25 + Math.random() * .4), t: 0, d: .9 + Math.random() * 1.1, c }); };
  const astillas = (x, y, n, c, v = 4, s = .1) => { for (let i = 0; i < n; i++) part.push({ k: 1, x, y, vx: (Math.random() - .5) * v * 2, vy: Math.random() * v, r: s * (.5 + Math.random()), a: Math.random() * 6, w: (Math.random() - .5) * 14, t: 0, d: 1 + Math.random() * .8, c: Array.isArray(c) ? c[Math.random() * c.length | 0] : c }); };
  const estallido = (x, y) => { for (let i = 0; i < 3; i++) astillas(x, y, 12, ['#ffd35c', '#ff8fa0', '#fff', '#8fd3a0', '#8fd3ee'], sec === 1 ? 1.1 : 4.5, sec === 1 ? .035 : .13); [659, 880].forEach((f, i) => nota(f, .35, .13, i * .1, 'triangle')); };
  const api = { polvo, astillas, estallido, golpe, nota, son: (m, v) => SON[m](v), aviso, cerrar, listo: () => { estado = 'apunta'; ui(); datos(); } };
  const TIERRA = { piedra: '#e7e1cf', ladrillo: '#eec6ab', madera: '#ecd6ae', teja: '#c9dadd', vidrio: '#e8fbfb' };
  function eventos() {
    for (const e of sim.ev) {
      if (e.t === 'impacto') { polvo(e.x, e.y, 5, .8, '#f6eedb'); if (e.mat && !calmo && !lento) lento = .55; golpe(160, .4, .7); }
      if (e.t === 'golpe') { const v = Math.min(1, Math.sqrt(e.E) / 160); if (v > .16) { (SON[e.mat] || SON.piedra)(v * .7); polvo(e.x, e.y, 1 + v * 3, .3 + v * .6, TIERRA[e.mat] || '#e9e2c6'); } }
      if (e.t === 'rotura') { SON[e.mat](.9); const c = A.COL[e.mat]; astillas(e.x, e.y, Math.min(16, 5 + e.area * 9), e.mat === 'vidrio' ? ['#e9ffff', '#a8dee2'] : [c[0], c[1], c[2]], 4, e.mat === 'madera' ? .14 : .1); polvo(e.x, e.y, 3 + e.area * 2, .5 + Math.sqrt(e.area) * .5, TIERRA[e.mat]); }
      if (e.t === 'pieza') { pts += e.pts; rotas++; carteles.push({ x: e.x, y: e.y + .5 + carteles.filter(c => c.t < .8).length * 30 / cam.s, t: 0, s: '+' + e.pts }); astillas(e.x, e.y, 16, e.tipo === 'jarron' ? ['#fff', '#cfe0ea', '#2a5fa5'] : e.tipo === 'dorado' ? ['#ffe68a', '#f0b93a', '#fff'] : ['#e58d5e', '#c4633f', '#3f7f7a'], 5, .12); SON.teja(1); const f = 660 + rotas * 70; nota(f, .4, .14, .02, 'triangle'); nota(f * 1.5, .5, .1, .1, 'triangle'); datos(); }
    }
    sim.ev.length = 0;
  }
  const rnd = A.azar(99), motas = Array.from({ length: 34 }, () => [rnd(), rnd(), rnd(), rnd()]);
  const matas = Array.from({ length: 260 }, () => [rnd() * 120 - 40, rnd(), rnd(), rnd()]);
  let halo;
  const hacerHalo = () => { halo = document.createElement('canvas'); halo.width = halo.height = 64; const c = halo.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,208,120,.75)'); r.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); };

  // ───── Dibujo
  function pintar(t) {
    const P = A.PAL[niv.reg], b0 = encuadre('todo'), s = cam.s; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (sec === 1) { K.pintar(g, W, H, dpr, t, estado === 'menu' ? ($('titulo').offsetHeight || 0) + 4 : $('hud').offsetHeight + 4, H - hb() - 6, lat); efectos(P); goma(); return; }
    for (const L of capas) {
      const w = L.c.width / q, h = L.c.height / q, z = 1 + (Math.max(1, cam.s / b0.s) - 1) * L.z * .45, hor = gy - 6;
      let dx = -Math.max(-W * .14, Math.min(W * .14, (cam.x - b0.x) * b0.s * L.k));
      if (L.nube) { const v = (niv.viento < 0 ? -1 : 1) * L.nube * (1 + Math.abs(niv.viento) * .35), per = w; let o = ((dx + t * v) % per + per) % per; for (const k of [o - per, o]) if (k < W && k + w > 0) g.drawImage(L.c, k, 0, w + 1, h); continue; }
      g.drawImage(L.c, W / 2 - w / 2 * z + dx, hor - hor * z, w * z, h * z);
    }
    // pradera
    const q1 = g.createLinearGradient(0, gy, 0, H); q1.addColorStop(0, P.pasto[0]); q1.addColorStop(.35, P.pasto[1]); q1.addColorStop(1, P.pasto[2]); g.fillStyle = q1; g.fillRect(0, gy - 1, W, H - gy + 1);
    g.lineCap = 'round'; const vien = Math.sin(t * 1.3) * .5 + niv.viento * .12;
    const hierba = del => { for (const m of matas) { if ((m[1] < .55) === del) continue; const x = X(m[0]); if (x < -20 || x > W + 20) continue; const y = del ? gy + 3 + m[2] * 26 : gy + 1, e = Math.max(5, s * .3) * (.6 + m[3] * .8) * (del ? 1.25 : 1), k = (Math.sin(t * 1.6 + m[0]) * .25 + vien * .22) * e; g.strokeStyle = P.pasto[m[3] > .5 ? 0 : 1]; g.lineWidth = Math.max(1.2, e * .12); g.beginPath(); for (const o of [-.45, 0, .4]) { g.moveTo(x + o * e * .5, y); g.quadraticCurveTo(x + o * e * .7, y - e * .6, x + o * e * 1.3 + k, y - e * (1 - Math.abs(o) * .5)); } g.stroke(); if (del && m[1] > .8) { g.fillStyle = P.flor[m[2] * 3 | 0]; const fx = x + k, fy = y - e, r = e * .13; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.moveTo(fx + Math.cos(a) * r + r * .8, fy + Math.sin(a) * r); g.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * .8, 0, 7); } g.fill(); g.fillStyle = '#f2b233'; g.beginPath(); g.arc(fx, fy, r * .6, 0, 7); g.fill(); } } };
    for (let i = 0; i < 26; i++) { const m = matas[i * 7], x = X(m[0]), y = gy + 6 + m[1] * (H - gy), l = s * (1 + m[2] * 3); g.globalAlpha = .16; g.fillStyle = m[3] > .5 ? '#ffffc8' : P.pasto[2]; g.beginPath(); g.ellipse(x, y, l, 2 + m[3] * 4, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    hierba(false);
    const mundo = () => g.setTransform(dpr * s, 0, 0, -dpr * s, dpr * X(0), dpr * gy), px = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (sec) { g.fillStyle = P.luz; g.fillRect(0, 0, W, H); mundo(); K.mundo(g, t, s, aPx, dpr); px(); efectos(P); hierba(true); goma(); return; }
    mundo(); for (const f of niv.fijos) A.fijo(g, f, niv.reg);
    // sombras apoyadas en el pasto
    g.fillStyle = 'rgba(20,40,50,.2)'; g.beginPath(); g.ellipse((esc.x0 + esc.x1) / 2 + .6, -.06, (esc.x1 - esc.x0) / 2 + 1, .2, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(.2, -.06, 2.9, .2, 0, 0, 7); g.fill();
    A.maquina(g, niv.maq, ang * Math.PI / 180, pot, anim, MAQ[niv.maq].mun[mi]);
    if (P.noche) { g.globalCompositeOperation = 'lighter'; for (const b of sim.piezas) { const p = b.getPosition(), r = 1.5 + Math.sin(t * 2 + p.x) * .1; g.drawImage(halo, p.x - r, p.y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over'; }
    const susto = estado === 'vuela';
    const pone = (b, f) => { const p = b.getPosition(); g.save(); g.translate(p.x, p.y); g.rotate(b.getAngle()); f(b.getUserData()); g.restore(); };
    for (const b of sim.piezas) pone(b, u => A.pieza(g, u.tipo, t, susto, u.fase));
    for (const b of sim.bloques) pone(b, u => A.bloque(g, u, b.getAngle(), s));
    const chico = Math.max(1, 4.5 / (s * .28));
    for (const b of sim.proy) pone(b, u => { if (!u.u.largo) g.scale(chico, chico); A.bala(g, u.u, 0, 0, 0); });
    px();
    // rastros y puntería
    g.fillStyle = P.noche ? '#dfe9ff' : '#fffdf2'; const punto = (p, r, a) => { g.globalAlpha = a; g.beginPath(); g.arc(X(p[0]), Y(p[1]), r, 0, 7); g.fill(); };
    if (estado === 'apunta') {
      rastro.forEach((p, i) => i % 5 === 0 && punto(p, 1.7, .55));
      const T = F.trayectoria(niv.maq, ang, pot, mi, niv.viento, 8), lim = esc.x0 * (niv.reg < 2 ? .68 : .5);
      for (const [c, m] of [['#fff8e4', 1.6], ['#e2492c', 0]]) { g.fillStyle = c; T.forEach((p, i) => { if (i % 5 === 2 && p[0] < lim) punto(p, Math.max(2, 4.2 - p[0] * .1) + m, 1); }); }
    } else rastro.forEach((p, i) => i % 3 === 0 && punto(p, 2.2, .75));
    g.globalAlpha = 1;
    particulas();
    g.globalAlpha = 1; hierba(true);
    // aire: polen, hojas o luciérnagas
    for (const m of motas) {
      if (niv.reg === 0 && m[3] < .6 || niv.reg === 1) continue; const v = 8 + m[2] * 16 + niv.viento * 9, x = ((m[0] * W * 1.2 + t * v) % (W * 1.1) + W * 1.1) % (W * 1.1) - 20, y = (m[1] * gy + Math.sin(t * .8 + m[2] * 9) * 18 + (niv.reg === 3 ? t * 14 * (1 + m[3]) : 0)) % gy;
      if (P.noche) { const r = 5 + 5 * Math.sin(t * 2 + m[2] * 20); if (r > 0) g.drawImage(halo, x - r, gy - m[1] * gy * .4 - r, r * 2, r * 2); }
      else if (niv.reg === 3) { g.fillStyle = P.arbol[1 + (m[2] * 2 | 0)]; g.save(); g.translate(x, y); g.rotate(t * (1 + m[3]) + m[2] * 9); g.beginPath(); g.ellipse(0, 0, 5, 2.4, 0, 0, 7); g.fill(); g.restore(); }
      else { g.globalAlpha = .6; g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(x, y, 1 + m[2] * 1.5, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
    g.fillStyle = P.luz; g.fillRect(0, 0, W, H);
    letreros(); goma();
  }
  function particulas() {
    const s = sec === 1 ? K.v.s : cam.s;
    for (const p of part) {
      const k = p.t / p.d, [x, y] = aPx(p.x, p.y);
      if (p.k === 0) { const r = p.r * s * (.6 + k * 1.1); g.globalAlpha = (1 - k) * .72; g.fillStyle = p.c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = (1 - k) * .5; g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(x - r * .25, y - r * .28, r * .55, 0, 7); g.fill(); }
      else { const r = p.r * s; g.globalAlpha = Math.min(1, (1 - k) * 3); g.fillStyle = p.c; g.beginPath(); for (let i = 0; i < 3; i++) { const a = p.a + i * 2.1; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * (i ? .7 : 1.4)); } g.fill(); }
    }
    g.globalAlpha = 1;
  }
  function letreros() {
    g.textAlign = 'center'; for (const c of carteles) { g.globalAlpha = Math.min(1, (1.5 - c.t) * 2); g.font = `400 ${Math.round(26 + Math.min(1, c.t * 6) * 6)}px "Darumadrop One",Mali,sans-serif`; const x = Math.max(40, Math.min(W - 40, X(c.x))), y = Y(c.y) - c.t * 46; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#12383f'; g.strokeText(c.s, x, y); g.fillStyle = '#ffd35c'; g.fillText(c.s, x, y); } g.globalAlpha = 1;
  }
  const efectos = () => { particulas(); letreros(); };
  function goma() {
    if (arr && arr.on) { g.strokeStyle = 'rgba(255,248,228,.9)'; g.lineWidth = 3; g.setLineDash([2, 8]); g.beginPath(); g.moveTo(arr.x, arr.y); g.lineTo(arr.cx, arr.cy); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd35c'; for (const p of [[arr.x, arr.y, 6], [arr.cx, arr.cy, 11]]) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); } }
  }

  // ───── Bucle
  function moverPart(dt) {
    for (const p of part) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k) { if (sec !== 1) p.vy -= 9.81 * dt; else { p.vx *= .95; p.vy *= .95; } p.a += p.w * dt; if (sec !== 1 && p.y < .05) { p.y = .05; p.vx *= .6; p.vy = 0; p.w = 0; } } else { p.vx = p.vx * .97 + niv.viento * .004; p.vy *= .97; } }
    part = part.filter(p => p.t < p.d); if (part.length > 420) part.splice(0, part.length - 420);
    for (const c of carteles) c.t += dt; carteles = carteles.filter(c => c.t < 1.5);
  }
  function avanzar(dt) {
    if (sec) { if (estado !== 'menu') K.paso(dt); moverPart(dt); const e = encuadre(vista), f = 1 - Math.exp(-dt * 3.4); cam.x += (e.x - cam.x) * f; cam.s += (e.s - cam.s) * f; return; }
    let k = 1; if (lento > 0) { lento -= dt; k = .3; }
    if (anim !== null && anim < 1) { anim += dt / (niv.maq === 'trebuchet' ? .55 : niv.maq === 'catapulta' ? .28 : .1); if (anim >= 1) { sim.disparar(niv.maq, ang, pot, mi); anim = niv.maq === 'ballesta' ? .35 : 1; anim = Math.max(anim, 1); } }
    acum = Math.min(acum + dt * k, .08);
    while (acum >= F.DT) {
      acum -= F.DT; if (estado === 'menu' || (estado === 'apunta' && !sim.proy.length)) continue;
      sim.paso(); const b = sim.proy[sim.proy.length > 2 && MAQ[niv.maq].mun[mi].x ? sim.proy.length - 2 : sim.proy.length - 1];
      if (estado === 'vuela' && anim >= 1 && b && b.getUserData().vuelo) { const p = b.getPosition(); rastro.push([p.x, p.y]); if (!zoomMano && p.x > esc.x0 * .45) vista = 'obra'; }
      eventos();
      if (estado === 'vuela' && anim >= 1) {
        if (!sim.piezas.length && !finEn) finEn = sim.t + 1.6;
        const listo = sim.asentado();
        if (finEn ? sim.t > finEn : listo) {
          for (const p of sim.proy) if (sim.piezas.length && p.getPosition().x < esc.x0 - 2) p.getUserData().vivo = false;
          if (!sim.piezas.length || tiros >= niv.max) terminar(); else { estado = 'apunta'; anim = null; vista = 'todo'; zoomMano = false; ui(); }
        }
      }
    }
    moverPart(dt * k);
    const e = encuadre(estado === 'fin' ? 'obra' : vista), f = 1 - Math.exp(-dt * 3.4); cam.x += (e.x - cam.x) * f; cam.s += (e.s - cam.s) * f;
  }
  function cuadro(ms) { const t = ms / 1000, dt = Math.min(.05, t - ult || .016); ult = t; if (niv) { avanzar(dt); pintar(calmo ? 0 : t); } requestAnimationFrame(cuadro); }

  // ───── Entradas
  let arr = null;
  cv.addEventListener('pointerdown', e => { audio(); if (estado !== 'apunta') return; cv.setPointerCapture(e.pointerId); arr = { x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, on: false }; });
  cv.addEventListener('pointermove', e => {
    if (!arr) return; arr.cx = e.clientX; arr.cy = e.clientY; const dx = arr.x - e.clientX, dy = e.clientY - arr.y, L = Math.hypot(dx, dy); if (L < 16 && !arr.on) return; arr.on = true;
    if (sec) { K.arrastre(dx, dy, W, H); ui(); return; }
    if (dx > 0 || dy > 0) { ang = Math.round(Math.atan2(dy, Math.max(1, dx)) * 360 / Math.PI) / 2; pot = Math.round(L / Math.min(260, Math.min(W, H) * .5) * 100) / 100; ui(); }
  });
  const suelta = () => { arr = null; }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  $('rA').oninput = e => { if (sec) K.pon(+e.target.value, +$('rP').value); else ang = +e.target.value; ui(); }; $('rP').oninput = e => { if (sec) { const a = K.ang; K.pon(a, +e.target.value); } else pot = e.target.value / 100; ui(); };
  const mover = d => { const s = d[1] === '+' ? 1 : -1; if (sec) { if (d[0] !== 'a' || !K.rA().fijo) K.mover(d[0], s); return ui(); } d[0] === 'a' ? ang += s * .5 : pot += s * .01; ui(); };
  let rep; document.querySelectorAll('[data-d]').forEach(b => { b.onpointerdown = () => { mover(b.dataset.d); clearInterval(rep); let n = 0; rep = setInterval(() => ++n > 5 && mover(b.dataset.d), 60); }; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mover(b.dataset.d); } }; });
  for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, () => clearInterval(rep));
  $('mun').onclick = e => { const b = e.target.closest('[data-m]'); if (b && !sec && estado === 'apunta') { mi = +b.dataset.m; ui(); } };
  $('fuego').onclick = fuego; $('bPista').onclick = pista; $('secs').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { audio(); sec = +b.dataset.s; guard.sec = sec; guardar(); menu(); } }; $('bMenu').onclick = menu; $('bRe').onclick = $('fRe').onclick = () => cargar(niv.i); $('fSig').onclick = () => cargar(niv.i + 1);
  $('bZoom').onclick = () => { zoomMano = true; vista = vista === 'todo' ? 'obra' : 'todo'; };
  $('bAzar').onclick = () => cargar(N.AZAR + Math.floor(Math.random() * 900));
  $('regs').onclick = e => { const b = e.target.closest('[data-n]'); if (b) { audio(); cargar(+b.dataset.n); } };
  const iconSon = () => document.querySelectorAll('.bSon').forEach(b => { b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${guard.mudo ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'}</svg>`; b.setAttribute('aria-pressed', !guard.mudo); });
  document.querySelectorAll('.bSon').forEach(b => b.onclick = () => { guard.mudo = !guard.mudo; guardar(); iconSon(); audio(); });
  addEventListener('keydown', e => {
    if (estado !== 'apunta' || e.target.closest('button,input')) return; const k = { ArrowUp: 'a+', ArrowDown: 'a-', ArrowRight: 'p+', ArrowLeft: 'p-' }[e.key];
    if (k) { e.preventDefault(); mover(k); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fuego(); } else if (!sec && /^[123]$/.test(e.key) && MAQ[niv.maq].mun[e.key - 1]) { mi = e.key - 1; ui(); }
  });
  new ResizeObserver(() => { if (!niv) return; medir(); if (K) K.fondo = null; cam = encuadre(vista); }).observe(document.body);

  A.texturas(g); hacerHalo(); iconSon();
  const h = window.claude?.hot; h?.snapshot?.(() => ({ i: estado === 'menu' ? null : niv.i, sec }));
  const empezar = d => { if (d && d.sec >= 0) sec = d.sec; menu(); if (d && Number.isInteger(d.i)) cargar(d.i); requestAnimationFrame(cuadro); };
  h?.ready ? h.ready(empezar) : empezar(h?.data);
  window.__juego = { ir: (s, i) => { sec = s; cargar(i); }, K: () => K, pista, cargar, menu, fuego, poner: (a, p, m) => { ang = a; pot = p; mi = m; ui(); }, ver: () => ({ estado, tiros, pts, quedan: sim ? sim.piezas.length : null }) };
}
