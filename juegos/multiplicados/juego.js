// MULTIPLICADOS: el juego. Las fórmulas y los mundos están en formulas.js.
{
const $ = (i) => document.getElementById(i);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ANCHO = 10, MAXV = 300, MAXR = 160;
const RITMOS = { tranquilo: .6, normal: 1, veloz: 1.35 };

// ---------- Progreso guardado ----------
const CLAVE = "multiplicados-v1";
let guardado = { estrellas: {}, record: {}, ritmo: "normal", sonido: true };
try { guardado = Object.assign(guardado, JSON.parse(localStorage.getItem(CLAVE) || "{}")); } catch (e) {}
if (!RITMOS[guardado.ritmo]) guardado.ritmo = "normal";
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) {} };

// ---------- Sonido ----------
let audio = null;
function nota(frec, dur = .12, tipo = "triangle", vol = .12, espera = 0) {
  if (!guardado.sonido) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + espera, o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = frec;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch (e) {}
}
const acorde = (l, paso = .08) => l.forEach((f, i) => nota(f, .2, "triangle", .12, i * paso));

// ---------- Escena ----------
const lienzo = $("lienzo");
let motor;
try { motor = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true }); }
catch (e) {
  document.querySelector("#inicio .lema").textContent = "Este navegador no puede mostrar gráficos 3D. Probá con otro navegador o dispositivo.";
  throw e;
}
motor.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
const escena = new THREE.Scene();
escena.fog = new THREE.Fog(0xffffff, 55, 125);
const camara = new THREE.PerspectiveCamera(50, 1, .1, 220);
escena.add(new THREE.HemisphereLight(0xffffff, 0xb8a890, 1.75));
const sol = new THREE.DirectionalLight(0xffffff, 1.45); sol.position.set(-6, 12, 7); escena.add(sol);
const mat = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));

// Une geometrías simples en una sola.
function unir(l) {
  const p = [], n = [];
  for (const g0 of l) { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  return g;
}
const gTorso = unir([
  new THREE.CapsuleGeometry(.16, .26, 3, 8).translate(0, .6, 0),
  new THREE.SphereGeometry(.18, 10, 8).translate(0, 1.07, 0),
  new THREE.CapsuleGeometry(.055, .24, 2, 5).rotateZ(.5).translate(.23, .62, 0),
  new THREE.CapsuleGeometry(.055, .24, 2, 5).rotateZ(-.5).translate(-.23, .62, 0),
]);
const gPierna = new THREE.CapsuleGeometry(.075, .24, 2, 6).translate(0, -.18, 0);
const gSombra = new THREE.CircleGeometry(.27, 10).rotateX(-Math.PI / 2);
const mSombra = new THREE.MeshBasicMaterial({ color: 0x1c2040, transparent: true, opacity: .2, depthWrite: false });

const O = new THREE.Object3D(), C = new THREE.Color();
function multitud(max, color, variar) {
  const m = mat(0xffffff), partes = [gTorso, gPierna, gPierna].map((g) => new THREE.InstancedMesh(g, m, max));
  const sombra = new THREE.InstancedMesh(gSombra, mSombra, max);
  for (const x of [...partes, sombra]) { x.frustumCulled = false; x.count = 0; escena.add(x); }
  for (const x of partes) for (let i = 0; i < max; i++) x.setColorAt(i, C.set(color).offsetHSL(0, 0, variar * ((i * 7 % 5) / 4 - .5)));
  return {
    // l: lista de { x, z, y, fase }; giro: hacia dónde miran; vel: cuánto mueven las piernas
    poner(l, giro, t, vel) {
      const n = Math.min(l.length, max);
      for (let i = 0; i < n; i++) {
        const a = l[i], f = Math.sin(t * 15 + a.fase), y = (a.y || 0) + Math.abs(f) * .07 * vel;
        O.scale.setScalar(1); O.rotation.set(-.12 * vel, giro, 0, "YXZ"); O.position.set(a.x, y, a.z); O.updateMatrix(); partes[0].setMatrixAt(i, O.matrix);
        for (const k of [1, -1]) {
          O.rotation.set(f * .95 * k * vel, giro, 0, "YXZ"); O.position.set(a.x + k * .09, y + .4, a.z); O.updateMatrix();
          partes[k > 0 ? 1 : 2].setMatrixAt(i, O.matrix);
        }
        O.rotation.set(0, 0, 0); O.position.set(a.x, .03, a.z); O.updateMatrix(); sombra.setMatrixAt(i, O.matrix);
      }
      for (const x of [...partes, sombra]) { x.count = n; x.instanceMatrix.needsUpdate = true; }
    },
  };
}
const mios = multitud(MAXV, 0xe95648, .1), ellos = multitud(MAXR * 2, 0x39346a, .08);

// Chispas: cuando alguien desaparece y en los festejos.
const MAXC = 260, chispas = [];
const mallaChispas = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .16, .16), mat(0xffffff), MAXC);
mallaChispas.frustumCulled = false; mallaChispas.count = 0; mallaChispas.setColorAt(0, C.set(0xffffff)); escena.add(mallaChispas);
function chispa(x, y, z, color, n, fuerza = 1) {
  if (quieto) n = Math.min(n, 1);
  for (let i = 0; i < n; i++) {
    if (chispas.length >= MAXC) chispas.shift();
    chispas.push({ x, y, z, vx: (Math.random() - .5) * 5 * fuerza, vy: (2 + Math.random() * 4) * fuerza, vz: (Math.random() - .5) * 5 * fuerza, vida: .5 + Math.random() * .5 * fuerza, color });
  }
}

// ---------- Construcción del nivel ----------
let mundoObj = new THREE.Group();
escena.add(mundoObj);
const caja = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
function textura(w, h, pintar) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  pintar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Escribe centrado, achica si no entra y dibuja grandes los exponentes (en la tipografía salen muy chicos).
const EXP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function letra(c, txt, x, y, maxW, tam) {
  const partes = [...txt].reduce((l, q) => { const s = EXP.indexOf(q) >= 0, d = s ? String(EXP.indexOf(q)) : q; if (l.length && l[l.length - 1].s === s) l[l.length - 1].t += d; else l.push({ t: d, s }); return l; }, []);
  const fuente = (s) => { c.font = "900 " + (s ? tam * .62 : tam) + "px Cuentas, Rubik, Arial, sans-serif"; };
  let total;
  do { total = 0; for (const q of partes) { fuente(q.s); q.w = c.measureText(q.t).width; total += q.w; } tam -= 4; } while (total > maxW && tam > 20);
  tam += 4; c.textAlign = "left"; x -= total / 2;
  for (const q of partes) { fuente(q.s); c.fillText(q.t, x, q.s ? y - tam * .3 : y); x += q.w; }
}
// Lo mismo para los textos de la página. Solo recibe fórmulas propias.
function poner(e, txt) { e.textContent = txt; e.innerHTML = e.innerHTML.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (q) => "<sup>" + EXP.indexOf(q) + "</sup>"); }
const geoPanel = new THREE.PlaneGeometry(4.5, 3);
function puerta(op, lado) {
  const g = new THREE.Group(), fondo = lado < 0 ? "#0c6f7d" : "#7a3aa8";
  const t = textura(576, 384, (c, w, h) => {
    c.fillStyle = fondo; c.globalAlpha = .9; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    c.strokeStyle = "#fff"; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
    if (op.b) { letra(c, op.a, w / 2, h * .36, w - 60, 130); letra(c, op.b, w / 2, h * .74, w - 60, 72); }
    else letra(c, op.a, w / 2, h * .54, w - 60, 190);
  });
  const p = new THREE.Mesh(geoPanel, new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, fog: false }));
  p.position.y = 2; g.add(p);
  for (const s of [-1, 1]) { const q = caja(.22, 3.9, .22, mat(0xffffff)); q.position.set(s * 2.32, 1.95, 0); g.add(q); }
  g.position.x = lado * 2.5; g.userData.panel = p; return g;
}
function trampa(t) {
  const g = new THREE.Group(), rojo = mat(0xd9342b), gris = mat(0x8b93a8), amar = mat(0xffcf3f);
  if (t.clase === "sierra") {
    const r = new THREE.Group(), d = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, .14, 24).rotateX(Math.PI / 2), gris); r.add(d);
    for (let i = 0; i < 12; i++) { const k = new THREE.Mesh(new THREE.ConeGeometry(.2, .5, 4), rojo), a = i / 12 * 6.283; k.position.set(Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0); k.rotation.z = a - 1.571; r.add(k); }
    r.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .3, 12).rotateX(Math.PI / 2), amar));
    r.position.y = .7; g.add(r); g.userData.gira = r;
    const riel = caja(8.4, .06, .22, rojo); riel.position.y = .04; g.add(riel); g.userData.riel = riel;
  } else if (t.clase === "puas") {
    const b = caja(4.2, .25, 1.5, rojo); b.position.y = .12; g.add(b);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const k = new THREE.Mesh(new THREE.ConeGeometry(.22, .9, 5), gris); k.position.set(-1.8 + i * .6, .65, j * .7 - .35); g.add(k); }
    g.position.x = t.lado * 2.8;
  } else if (t.clase === "pozo") {
    const b = caja(4.4, .05, 4, new THREE.MeshBasicMaterial({ color: 0x15172e })); b.position.y = .02; g.add(b);
    for (const s of [-1, 1]) { const q = caja(4.4, .08, .25, amar); q.position.set(0, .04, s * 2.1); g.add(q); }
    g.position.x = t.lado * 2.8;
  } else {
    const r = new THREE.Group(), b = caja(8, .45, .45, rojo); b.position.y = .55; r.add(b);
    for (const s of [-1, 1]) { const q = caja(.6, .7, .7, amar); q.position.set(s * 3.8, .55, 0); r.add(q); }
    const e = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, 1.1, 14), gris); e.position.y = .55; g.add(e); g.add(r); g.userData.aspa = r;
  }
  g.position.z = -t.z; return g;
}
const SIGNOS = ["+", "×", "÷", "−", "=", "%", "√", "π", "²", "x", "n", "½"];
function vestir(m, largo) {
  const M = MUNDOS[m];
  mundoObj.traverse((o) => { if (o.geometry && o.geometry !== geoPanel) o.geometry.dispose(); const a = o.material && (Array.isArray(o.material) ? o.material : [o.material]); if (a) a.forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); }); });
  escena.remove(mundoObj); mundoObj = new THREE.Group(); escena.add(mundoObj);
  escena.background = new THREE.Color(M.cielo); escena.fog.color.set(M.cielo);
  const total = largo + 190, suelo = new THREE.Mesh(new THREE.PlaneGeometry(400, total + 100).rotateX(-Math.PI / 2), mat(M.suelo));
  suelo.position.set(0, -2.6, -total / 2 + 40); mundoObj.add(suelo);
  const pista = caja(ANCHO, .6, total, mat(M.pista)); pista.position.set(0, -.3, -total / 2 + 30); mundoObj.add(pista);
  // Franjas que hacen ver la velocidad
  const nf = Math.floor(total / 8), franjas = new THREE.InstancedMesh(new THREE.PlaneGeometry(ANCHO, 4).rotateX(-Math.PI / 2), mat(new THREE.Color(M.pista).offsetHSL(0, 0, -.07)), nf);
  for (let i = 0; i < nf; i++) { O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.position.set(0, .012, 26 - i * 8); O.updateMatrix(); franjas.setMatrixAt(i, O.matrix); }
  franjas.frustumCulled = false; mundoObj.add(franjas);
  for (const s of [-1, 1]) { const b = caja(.35, .85, total, mat(M.borde)); b.position.set(s * (ANCHO / 2 + .17), -.2, -total / 2 + 30); mundoObj.add(b); }
  // Bloques con signos y lomas a los costados
  const caras = SIGNOS.map((s, i) => mat(0xffffff, { map: textura(128, 128, (c) => {
    c.fillStyle = ["#e95648", "#f2c230", "#0c6f7d", "#7a3aa8", "#fffaf0"][i % 5]; c.fillRect(0, 0, 128, 128);
    c.fillStyle = i % 5 === 1 || i % 5 === 4 || i % 5 === 0 ? "#252a46" : "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 96px Cuentas, Rubik, Arial, sans-serif"; c.fillText(s, 64, 70);
  }) }));
  const loma = new THREE.SphereGeometry(1, 14, 8), claro = mat(new THREE.Color(M.suelo).offsetHSL(0, 0, .07));
  for (let z = 0, i = 0; z < largo + 90; z += 13, i++) for (const s of [-1, 1]) {
    const r = (Math.sin(i * 12.9 + s * 4.1) * 43758.5 % 1 + 1) % 1, t = 1.6 + r * 2.4;
    const b = caja(t, t, t, caras[(i * 2 + (s > 0 ? 5 : 0)) % caras.length]);
    b.position.set(s * (8.5 + r * 6), -2.6 + t / 2, -z - r * 6); b.rotation.y = (r - .5) * .9; mundoObj.add(b);
    const l = new THREE.Mesh(loma, claro); l.scale.set(6 + r * 7, 2 + r * 4, 6 + r * 4); l.position.set(s * (24 + r * 16), -2.8, -z); mundoObj.add(l);
  }
}

// ---------- Partida ----------
let P = null;             // partida en curso
let modo = "inicio";      // inicio, previa, juega, pausa, final
let reloj = 0;
const dorado = 2.39996;
function lugar(i, n) { const r = Math.min(.37, 3.1 / Math.sqrt(n)) * Math.sqrt(i); return [r * Math.cos(i * dorado), r * Math.sin(i * dorado)]; }
const radio = (n) => Math.min(.37, 3.1 / Math.sqrt(n)) * Math.sqrt(n) + .25;
function ajustar(p) {
  const v = Math.min(MAXV, p.n);
  while (p.gente.length > v) { const a = p.gente.pop(); chispa(a.x, .6, a.z, 0xe95648, 1); }
  while (p.gente.length < v) { const b = p.gente.length ? p.gente[azar(0, p.gente.length - 1)] : { x: p.x, z: -p.d }; p.gente.push({ x: b.x, z: b.z, y: 0, fase: Math.random() * 6 }); }
}
function nueva(mundo, nivel) {
  const N = armarNivel(mundo, nivel);
  vestir(mundo, N.largo);
  const p = { N, n: N.inicio, d: 0, x: 0, destino: 0, gente: [], i: 0, estado: "corre", repaso: [], bien: 0, perdidos: 0, t: 0, fin: 0 };
  for (const t of N.tramos) {
    if (t.tipo === "puerta") {
      t.g = new THREE.Group(); t.g.position.z = -t.z; t.lados = [puerta(t.op[0], -1), puerta(t.op[1], 1)]; t.g.add(...t.lados); mundoObj.add(t.g);
    } else if (t.tipo === "trampa") { t.g = trampa(t); mundoObj.add(t.g); t.tope = 0; }
    else if (t.tipo === "rivales") {
      t.gente = Array.from({ length: Math.min(MAXR, t.n) }, (_, i, k = Math.min(MAXR, t.n)) => { const [x, z] = lugar(i, k); return { x, z: -t.z + z, y: 0, fase: i }; });
    } else if (t.jefe) {
      t.vida = t.jefe; t.g = new THREE.Group(); const m = mat(0x39346a);
      const k = new THREE.Mesh(gTorso.clone(), m), a = new THREE.Mesh(gPierna.clone(), m), b = new THREE.Mesh(gPierna.clone(), m);
      a.position.set(.1, .4, 0); b.position.set(-.1, .4, 0); t.g.add(k, a, b);
      for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffcf3f })); o.position.set(s * .07, 1.1, .165); t.g.add(o); const c = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 8), mat(0xffcf3f)); c.position.set(s * .1, 1.27, 0); c.rotation.z = -s * .4; t.g.add(c); }
      t.g.scale.setScalar(4.6); t.g.position.z = -t.z - 3; mundoObj.add(t.g);
    } else {
      const col = [0xf2c230, 0xf2a541, 0x8fd6f0, 0x7a3aa8, 0x0c6f7d];
      for (let k = 0; k < 5; k++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, 7).rotateX(-Math.PI / 2), mat(0xffffff, { map: textura(512, 358, (c, w, h) => {
          c.fillStyle = "#" + col[k].toString(16).padStart(6, "0"); c.fillRect(0, 0, w, h); c.fillStyle = k > 2 ? "#fff" : "#252a46"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 210px Cuentas, Rubik, Arial, sans-serif"; c.fillText("× " + (k + 1), w / 2, h / 2 + 10);
        }) }));
        f.position.set(0, .03, -t.z - 3.5 - k * 7); mundoObj.add(f);
      }
    }
  }
  ajustar(p);
  p.gente.forEach((a, i) => { const [x, z] = lugar(i, p.gente.length); a.x = x; a.z = z; });
  return p;
}

// Saca de la pista a los que toque una trampa. Cada trampa se lleva, como mucho, un cuarto del grupo.
function barrer(p, t, toca) {
  if (!t.antes) { t.antes = p.n; t.saca = 0; }
  const peso = p.n / p.gente.length, max = Math.floor(t.antes * .25);
  for (let i = p.gente.length - 1; i >= 0; i--) {
    const a = p.gente[i];
    if (!toca(a.x, -a.z) || t.saca + peso > max || p.n <= 1) continue;
    const q = Math.max(1, Math.round(peso));
    p.gente.splice(i, 1); p.n = Math.max(1, p.n - q); t.saca += q; p.perdidos += q;
    chispa(a.x, .6, a.z, 0xe95648, 3);
    if (!p.ultimoGolpe || reloj - p.ultimoGolpe > .07) { nota(170, .08, "square", .05); p.ultimoGolpe = reloj; }
  }
  if (!p.gente.length) ajustar(p);
}
function cruzar(p, t) {
  const k = p.x < 0 ? 0 : 1, a = t.op[k], b = t.op[1 - k], n = p.n, ra = entero(a.f(n)), rb = entero(b.f(n)), ok = ra >= rb;
  p.repaso.push({ n, a, b, ra, rb, ok }); if (ok) p.bien++;
  p.n = ra; ajustar(p);
  t.lados[k].visible = false; t.lados[1 - k].userData.panel.material.opacity = .35;
  avisar(ok, ok ? (ra === rb ? "Las dos daban lo mismo" : "¡Bien elegida!") : "La otra daba " + rb, a.s(n));
  ok ? acorde([523, 659, 784]) : nota(220, .25, "sawtooth", .06);
  if (ra > n) for (let i = 0; i < 12; i++) chispa(p.x + (Math.random() - .5) * 3, 1, -p.d, 0xffcf3f, 1);
}
let avisoT = 0;
function avisar(ok, titulo, texto) {
  const e = $("aviso"); e.className = "si " + (ok ? "bien" : "mal"); e.innerHTML = "<strong></strong><span></span>";
  e.firstChild.textContent = titulo; poner(e.lastChild, texto); avisoT = 2.6;
}
// Dos grupos se enfrentan: por cada uno que cae de un lado, cae uno del otro.
function pelear(p, t, campo, dt) {
  if (!t.ritmo) { t.ritmo = Math.max(14, Math.min(p.n, t[campo]) / 1.5); t.resto = 0; }
  t.resto += t.ritmo * dt;
  const q = Math.min(Math.floor(t.resto), p.n, t[campo]); t.resto -= Math.floor(t.resto);
  if (q > 0) {
    p.n -= q; t[campo] -= q; ajustar(p);
    chispa(p.x + (Math.random() - .5) * 2, .8, -p.d - radio(Math.max(1, p.n)) - .5, 0x39346a, 3);
    nota(130 + Math.random() * 90, .05, "square", .035);
  }
}
function terminar(p, gano) {
  if (p.estado === "fin") return;
  p.estado = "fin"; p.gano = gano; p.fin = 0;
  if (gano) { acorde([523, 659, 784, 1047], .11); for (let i = 0; i < 40; i++) chispa(p.x + (Math.random() - .5) * 8, 2 + Math.random() * 3, -p.d + (Math.random() - .5) * 6, [0xffcf3f, 0xe95648, 0x0c6f7d, 0x7a3aa8][i % 4], 2, 1.5); }
  else acorde([330, 262, 196], .16);
}

const teclas = {};
function actualizar(dt) {
  const p = P; reloj += dt;
  const dtv = dt * (p.estado === "fin" ? 1 : RITMOS[guardado.ritmo]);
  p.t += dtv;
  const r = radio(Math.min(MAXV, Math.max(1, p.n))), lim = Math.max(1.7, ANCHO / 2 - r);
  const k = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
  p.destino = Math.max(-lim, Math.min(lim, p.destino + k * 9 * dt));
  if (p.estado === "corre" || p.estado === "sube") p.x += (p.destino - p.x) * Math.min(1, dt * 14);

  if (p.estado === "corre") {
    p.d += 9.5 * dtv;
    const t = p.N.tramos[p.i];
    if (t) {
      if (t.tipo === "puerta" && p.d >= t.z) { cruzar(p, t); p.i++; }
      else if (t.tipo === "rivales" && p.d >= t.z - r - radio(t.gente.length) + .5) { p.estado = "pelea"; p.rival = t; }
      else if (t.tipo === "trampa" && p.d > t.z + 5) p.i++;
      else if (t.tipo === "meta" && p.d >= t.z - (t.jefe ? r : 0)) {
        if (t.jefe) { p.estado = "jefe"; p.rival = t; }
        else { p.estado = "sube"; p.mult = Math.max(1, Math.min(5, Math.ceil(p.n / p.N.ideal * 5 - .25))); p.hasta = t.z + p.mult * 7 - 3.5; }
      }
    }
  } else if (p.estado === "pelea") {
    const t = p.rival; pelear(p, t, "n", dtv);
    while (t.gente.length > Math.min(MAXR, t.n)) { const a = t.gente.pop(); chispa(a.x, .6, a.z, 0x39346a, 1); }
    for (const a of t.gente) { a.x += (p.x - a.x) * dtv * .9; a.z += (-p.d - r * .4 - a.z) * dtv * .9; }
    if (p.n <= 0) terminar(p, false); else if (t.n <= 0) { p.estado = "corre"; p.i++; }
  } else if (p.estado === "jefe") {
    const t = p.rival; pelear(p, t, "vida", dtv);
    t.g.rotation.z = Math.sin(p.t * 22) * .05;
    if (p.n <= 0) terminar(p, false); else if (t.vida <= 0) { p.mult = 5; t.cae = 0; terminar(p, true); }
  } else if (p.estado === "sube") {
    p.d = Math.min(p.hasta, p.d + 12 * dtv); if (p.d >= p.hasta) terminar(p, true);
  } else {
    p.fin += dt; const t = p.rival;
    if (t && t.cae !== undefined) { t.cae = Math.min(1.5, t.cae + dt * 2.4); t.g.rotation.x = -t.cae; t.g.rotation.z = 0; }
    if (p.fin > 1.7 && modo === "juega") mostrarFinal();
  }

  // Trampas en movimiento
  for (const t of p.N.tramos) if (t.tipo === "trampa" && Math.abs(t.z - p.d) < 75) {
    let toca = null;
    if (t.clase === "sierra") {
      const x = Math.sin(p.t * 1.7 + t.z) * 3.4; t.g.userData.gira.position.x = x; t.g.userData.gira.rotation.z = -p.t * 9;
      toca = (ax, ad) => Math.abs(ad - t.z) < .45 && Math.abs(ax - x) < 1.45;
    } else if (t.clase === "aspa") {
      const g = p.t * 1.5; t.g.userData.aspa.rotation.y = g;
      toca = (ax, ad) => { const u = ax * Math.cos(g) + (ad - t.z) * Math.sin(g), w = -ax * Math.sin(g) + (ad - t.z) * Math.cos(g); return Math.abs(u) < 4 && Math.abs(w) < .4; };
    } else {
      const hz = t.clase === "pozo" ? 2 : .8;
      toca = (ax, ad) => Math.abs(ad - t.z) < hz && Math.abs(ax - t.lado * 2.8) < 2.15;
    }
    if (Math.abs(t.z - p.d) < 7 && p.estado === "corre") barrer(p, t, toca);
  }

  // Cada persona va a su lugar dentro del grupo
  const v = p.gente.length, f = Math.min(1, dt * 9), salta = p.estado === "fin" && p.gano;
  for (let i = 0; i < v; i++) {
    const a = p.gente[i], [lx, lz] = lugar(i, v);
    a.x += (Math.max(-4.75, Math.min(4.75, p.x + lx)) - a.x) * f;
    a.z += (-p.d + lz - a.z) * Math.min(1, dt * 20);
    a.y = salta ? Math.abs(Math.sin(p.fin * 7 + a.fase)) * .7 : 0;
  }
  if (avisoT > 0 && (avisoT -= dt) <= 0) $("aviso").className = "";
  for (let i = chispas.length - 1; i >= 0; i--) { const c = chispas[i]; c.vida -= dt; c.vy -= 13 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.vida <= 0 || c.y < 0) chispas.splice(i, 1); }
}

// ---------- Dibujo ----------
const V = new THREE.Vector3();
function globo(e, x, y, z, txt, tope = 0) {
  V.set(x, y, z).project(camara);
  const ver = V.z < 1 && (1 - V.y) / 2 * innerHeight > tope && Math.abs(V.x) < 1.1; e.hidden = !ver; if (!ver) return;
  if (e.textContent !== txt) e.textContent = txt;
  e.style.transform = "translate(" + ((V.x + 1) / 2 * innerWidth).toFixed(1) + "px," + ((1 - V.y) / 2 * innerHeight).toFixed(1) + "px) translate(-50%,-100%)";
}

function dibujar() {
  const p = P, asp = innerWidth / innerHeight, lejos = Math.max(1, .98 / asp * .82), enInicio = modo === "inicio";
  const x = p.x * .35;
  if (enInicio) { camara.position.set(4.5 * Math.min(1, asp), 4.2, -p.d + 8.5 * Math.max(1, .8 / asp)); camara.lookAt(asp > 1 ? -1.5 : 0, asp > 1 ? .6 : 1, -p.d - 2); }
  else { camara.position.set(x, 8.6 * lejos, -p.d + 10.2 * lejos); camara.lookAt(x, .5, -p.d - 7.5); }
  const corre = p.estado === "corre" || p.estado === "sube";
  mios.poner(p.gente, 0, p.t, p.estado === "fin" ? .2 : corre ? 1 : .7);
  const riv = []; for (const t of p.N.tramos) if (t.tipo === "rivales" && t.z - p.d < 95 && t.n > 0) riv.push(...t.gente);
  ellos.poner(riv, Math.PI, p.t, p.estado === "pelea" ? 1 : .15);
  chispas.forEach((c, i) => { O.rotation.set(c.x, c.y, c.z); O.scale.setScalar(Math.min(1, c.vida * 2.5)); O.position.set(c.x, c.y, c.z); O.updateMatrix(); mallaChispas.setMatrixAt(i, O.matrix); mallaChispas.setColorAt(i, C.set(c.color)); });
  O.scale.setScalar(1);
  mallaChispas.count = chispas.length; mallaChispas.instanceMatrix.needsUpdate = true; mallaChispas.instanceColor.needsUpdate = true;
  motor.render(escena, camara);
  if (enInicio) return;
  globo($("gGrupo"), p.x, 2.1, -p.d, String(Math.max(0, p.n))); if (p.n <= 0) $("gGrupo").hidden = true;
  const s = p.N.tramos.slice(p.i).find((t) => t.tipo === "rivales" || t.jefe);
  if (s && s.z - p.d < 60 && (s.vida ?? s.n) > 0) globo($("gRival"), s.jefe ? 0 : s.gente[0].x, s.jefe ? 6.6 : 2.1, s.jefe ? -s.z - 3 : s.gente[0].z, String(s.jefe ? s.vida : s.n), P.estado === "fin" || s.jefe && p.estado === "jefe" ? 0 : $("opciones").getBoundingClientRect().bottom + 40); else $("gRival").hidden = true;
  $("avance").firstChild.style.width = Math.min(100, p.d / p.N.largo * 100) + "%";
  mostrarOpciones(p);
}
const FIG = {
  rect: '<path d="M8 8h64v34H8z"/><text x="40" y="57">b</text><text x="82" y="30">h</text>',
  tri: '<path d="M6 44L34 6l44 38z"/><path d="M34 6v38" stroke-dasharray="4 3"/><text x="42" y="58">b</text><text x="42" y="35">h</text>',
  pita: '<path d="M14 6v38h58z"/><path d="M14 37h7v7"/><text x="5" y="30">a</text><text x="42" y="58">b</text><text x="52" y="21">c</text>',
  cubo: '<path d="M14 18h30v30H14zM14 18L28 6h30L44 18M58 6v30L44 48"/><text x="29" y="38">l</text>',
  circ: '<circle cx="42" cy="28" r="23"/><path d="M42 28h23"/><text x="53" y="23">r</text>',
  trap: '<path d="M22 8h32l20 34H6z"/><path d="M26 8v34" stroke-dasharray="4 3"/><text x="39" y="21">b</text><text x="40" y="57">B</text><text x="35" y="36">h</text>',
};
let opVista = null;
function mostrarOpciones(p) {
  const t = p.N.tramos.slice(p.i).find((q) => q.tipo === "puerta"), caja = $("opciones");
  caja.classList.toggle("no", !t || p.estado === "fin");
  if (!t) return;
  if (t !== opVista) {
    opVista = t;
    [...caja.children].forEach((e, i) => {
      const o = t.op[i]; e.innerHTML = (o.fig ? '<svg viewBox="0 0 92 62" fill="none" stroke="#fff" stroke-width="2.5" aria-hidden="true"><style>text{fill:#fff;stroke:none;font:700 15px Rubik,Arial,sans-serif;text-anchor:middle}</style>' + FIG[o.fig] + "</svg>" : "") + "<b></b><span></span>";
      poner(e.querySelector("b"), o.a); e.querySelector("b").className = o.a.length > 12 ? "larga" : ""; poner(e.querySelector("span"), o.b);
    });
  }
  [...caja.children].forEach((e, i) => e.classList.toggle("va", (p.x < 0 ? 0 : 1) === i));
}

// ---------- Pantallas ----------
const estrella = (si) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z" fill="' + (si ? "#ffcf3f" : "#d5cebf") + '" stroke="#252a46" stroke-width="' + (si ? 1.4 : 0) + '" stroke-linejoin="round"/></svg>';
function ver(m) {
  modo = m;
  for (const i of ["inicio", "previa", "pausa", "final"]) $(i).hidden = i !== m;
  $("hud").hidden = m !== "juega" && m !== "pausa";
  const h = m === "juega" ? lienzo : m !== "inicio" && document.querySelector("#" + m + " h2"); if (h) h.focus({ preventScroll: true });
}
let elegido = { mundo: 0, nivel: 0 };
const clave = (m, n) => m + "-" + n;
const abierto = (m, n) => n === 0 || guardado.estrellas[clave(m, n - 1)] > 0;
function irInicio() {
  P = nueva(0, 0); P.N.tramos.forEach((t) => { if (t.g) t.g.visible = false; }); P.N.tramos = []; P.n = 90; ajustar(P); chispas.length = 0;
  $("mundos").innerHTML = MUNDOS.map((M, m) => "<li><h2>" + M.nombre + '</h2><p class="m">' + M.muestra + '</p><div class="niv">' + [0, 1, 2, 3].map((n) => {
    const e = guardado.estrellas[clave(m, n)] || 0;
    return '<button data-m="' + m + '" data-n="' + n + '"' + (abierto(m, n) ? "" : " disabled") + ' aria-label="' + M.nombre + ", nivel " + (n + 1) + (abierto(m, n) ? ", " + e + " de 3 estrellas" : ", cerrado") + '">' + (n + 1) + '<span class="est">' + (abierto(m, n) ? [1, 2, 3].map((k) => estrella(k <= e)).join("") : "") + "</span></button>";
  }).join("") + "</div></li>").join("");
  ver("inicio");
}
function previa(m, n) {
  elegido = { mundo: m, nivel: n }; const M = MUNDOS[m];
  $("pvTitulo").textContent = M.nombre + ", nivel " + (n + 1); poner($("pvRegla"), M.regla); poner($("pvEjemplo"), M.ejemplo);
  ver("previa");
}
function empezar() {
  chispas.length = 0; avisoT = 0; $("aviso").className = ""; opVista = null;
  P = nueva(elegido.mundo, elegido.nivel);
  $("mano").hidden = false; setTimeout(() => { $("mano").hidden = true; }, 3200);
  ver("juega");
}
function mostrarFinal() {
  const p = P, { mundo, nivel } = elegido, tot = p.repaso.length, puntos = p.gano ? p.n * p.mult : 0;
  const e = !p.gano ? 0 : p.bien === tot ? 3 : p.bien / tot >= .6 ? 2 : 1, k = clave(mundo, nivel);
  const antes = guardado.record[k] || 0;
  if (p.gano) { guardado.estrellas[k] = Math.max(e, guardado.estrellas[k] || 0); guardado.record[k] = Math.max(antes, puntos); guardar(); }
  $("fTitulo").textContent = !p.gano ? (p.rival && p.rival.jefe ? "El gigante pudo más" : "Eran más que ustedes") : p.rival && p.rival.jefe ? "¡Vencieron al gigante!" : "¡Llegaron!";
  $("fEstrellas").innerHTML = [1, 2, 3].map((q) => estrella(q <= e)).join(""); $("fEstrellas").setAttribute("role", "img"); $("fEstrellas").setAttribute("aria-label", e + " de 3 estrellas");
  $("fTexto").textContent = "Elegiste la mejor puerta " + p.bien + " de " + tot + (tot === 1 ? " vez." : " veces.") + (e === 3 ? "" : p.gano ? " Con todas bien ganás las tres estrellas." : " Mirá el repaso y probá de nuevo: las fórmulas cambian en cada partida.");
  $("fTotal").textContent = p.gano ? p.n + " personas × " + p.mult + " = " + puntos + " puntos" + (antes && puntos > antes ? ". ¡Récord!" : "") : ""; $("fTotal").hidden = !p.gano;
  const l = $("repaso"); l.innerHTML = "";
  for (const r of p.repaso) {
    const li = document.createElement("li"); li.innerHTML = "<b></b><div></div><small></small>";
    li.children[0].className = r.ok ? "ok" : "er";
    const ver1 = (o) => o.a + (o.b ? " (" + o.b + ")" : "");
    poner(li.children[0], (r.ok ? "Bien: " : "No convenía: ") + ver1(r.a));
    poner(li.children[1], r.a.s(r.n)); poner(li.children[2], "La otra, " + ver1(r.b) + ": " + r.b.s(r.n)); l.append(li);
  }
  const sig = nivel < 3 ? [mundo, nivel + 1] : mundo < 5 ? [mundo + 1, 0] : null;
  $("bSiguiente").hidden = !p.gano || !sig; $("bSiguiente").onclick = () => sig && previa(...sig);
  ver("final"); l.scrollTop = 0;
}
function pausar() { if (modo === "juega" && P.estado !== "fin") ver("pausa"); }
function opcionesInicio() {
  $("ritmos").querySelectorAll("button").forEach((b) => b.remove());
  for (const r of Object.keys(RITMOS)) { const b = document.createElement("button"); b.textContent = r[0].toUpperCase() + r.slice(1); b.setAttribute("aria-pressed", guardado.ritmo === r); b.onclick = () => { guardado.ritmo = r; guardar(); [...$("ritmos").querySelectorAll("button")].forEach((q) => q.setAttribute("aria-pressed", q === b)); }; $("ritmos").append(b); }
  $("bSonido").textContent = guardado.sonido ? "Sonido: sí" : "Sonido: no";
}
$("bSonido").onclick = () => { guardado.sonido = !guardado.sonido; guardar(); $("bSonido").textContent = guardado.sonido ? "Sonido: sí" : "Sonido: no"; nota(660); };
$("mundos").onclick = (e) => { const b = e.target.closest("button"); if (b && !b.disabled) previa(+b.dataset.m, +b.dataset.n); };
$("bCorrer").onclick = empezar; $("bSeguir").onclick = () => ver("juega"); $("bPausa").onclick = pausar;
document.querySelectorAll("[data-ir]").forEach((b) => b.onclick = irInicio);
document.querySelectorAll("[data-re]").forEach((b) => b.onclick = empezar);

// ---------- Controles ----------
let dedo = null;
lienzo.addEventListener("pointerdown", (e) => { if (modo !== "juega") return; dedo = { id: e.pointerId, x: e.clientX, d: P.destino }; lienzo.setPointerCapture(e.pointerId); });
lienzo.addEventListener("pointermove", (e) => { if (!dedo || e.pointerId !== dedo.id || modo !== "juega") return; P.destino = Math.max(-5, Math.min(5, dedo.d + (e.clientX - dedo.x) / Math.min(innerWidth, 520) * 11)); });
for (const t of ["pointerup", "pointercancel"]) lienzo.addEventListener(t, () => { dedo = null; });
const TEC = { ArrowLeft: "izq", a: "izq", A: "izq", ArrowRight: "der", d: "der", D: "der" };
addEventListener("keydown", (e) => {
  if (TEC[e.key] && modo === "juega") { teclas[TEC[e.key]] = true; e.preventDefault(); }
  if (e.key === "Escape" || e.key === "p" || e.key === "P") modo === "pausa" ? ver("juega") : pausar();
});
addEventListener("keyup", (e) => { if (TEC[e.key]) teclas[TEC[e.key]] = false; });
addEventListener("blur", () => { teclas.izq = teclas.der = false; pausar(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pausar(); });
function medir() { motor.setSize(innerWidth, innerHeight, false); camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix(); }
addEventListener("resize", medir);

// ---------- Bucle ----------
let antes = 0, lentos = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro);
  const real = (t - antes) / 1000, dt = Math.min(.05, Math.max(0, real)); antes = t;
  // En equipos lentos baja la definición para que no se trabe.
  if (real > .034 && real < .5 && modo === "juega") { if (++lentos === 50 && motor.getPixelRatio() > .8) { motor.setPixelRatio(Math.max(.75, motor.getPixelRatio() * .7)); medir(); lentos = 0; } }
  if (modo === "juega") actualizar(dt);
  else if (modo === "inicio" && !quieto) { actualizar(dt); if (P.d > 110) { P.d -= 104; P.gente.forEach((a) => { a.z += 104; }); } }
  else if (modo === "final") { P.fin += dt; }
  dibujar();
}
medir(); opcionesInicio(); irInicio();
requestAnimationFrame(cuadro);
// Cuando llega la tipografía, se vuelven a pintar los carteles de la portada.
if (document.fonts && document.fonts.load) document.fonts.load("900 40px Cuentas").then(() => { if (modo === "inicio") irInicio(); }).catch(() => {});
window.__prueba = { get P() { return P; }, get modo() { return modo; }, actualizar, dibujar, empezar, elegir(m, n) { elegido = { mundo: m, nivel: n }; }, entero };
}
