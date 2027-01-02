// MUNDOS Y FÓRMULAS
// Cada puerta es { a, b, f, s, fig }:
//   a: la fórmula grande   b: el dato o la pista (renglón chico)
//   f: función que recibe n (la cantidad de tu grupo) y da el resultado
//   s: función que recibe n y muestra la cuenta resuelta
//   fig: dibujo opcional para geometría
// Si el resultado no es entero, se redondea para abajo.

const MUNDOS = [
  {
    nombre: "Sumar y multiplicar", muestra: "+ 12 o × 2",
    regla: "Sumar conviene cuando son pocos. Multiplicar conviene cuando son muchos.",
    ejemplo: "Con n = 8: + 12 da 20 y × 2 da 16. Con n = 30: + 12 da 42 y × 2 da 60.",
    cielo: 0x8fd6f0, suelo: 0x62b86a, pista: 0xfaf3e0, borde: 0xe95648, paso: 38,
  },
  {
    nombre: "Cuentas combinadas", muestra: "(n + 4) × 2",
    regla: "Primero va lo que está entre paréntesis. Después, multiplicar y dividir. Al final, sumar y restar.",
    ejemplo: "Con n = 10: (n + 4) × 2 = 28, pero n + 4 × 2 = 18.",
    cielo: 0xffdf9e, suelo: 0xe5a04a, pista: 0xfff6e2, borde: 0x0f7c8a, paso: 46,
  },
  {
    nombre: "Fracciones y porcentajes", muestra: "¾ de n",
    regla: "Para sacar ¾ de un número, dividilo por 4 y multiplicá por 3. El 50 % es la mitad, el 25 % es la cuarta parte y el 10 % es dividir por 10.",
    ejemplo: "Con n = 40: n + 25 % de n = 40 + 10 = 50.",
    cielo: 0xbdeee6, suelo: 0x2f9f9a, pista: 0xfdf7ea, borde: 0xf2a541, paso: 52,
  },
  {
    nombre: "Potencias y raíces", muestra: "n + 7²",
    regla: "Una potencia es multiplicar un número por sí mismo: 2⁴ = 2 × 2 × 2 × 2 = 16. La raíz es el camino inverso: √49 = 7, porque 7 × 7 = 49.",
    ejemplo: "Con n = 20: n + 3² = 29 y n + √81 = 29. ¡Dan lo mismo!",
    cielo: 0xd5caf7, suelo: 0x7c64c9, pista: 0xfbf5ff, borde: 0xf2c230, paso: 54,
  },
  {
    nombre: "Ecuaciones", muestra: "3x = 45",
    regla: "Averiguá cuánto vale x y después usalo en la puerta. Lo que suma pasa restando y lo que multiplica pasa dividiendo.",
    ejemplo: "Si 2x + 6 = 20, entonces 2x = 14 y x = 7.",
    cielo: 0x24386e, suelo: 0x35559b, pista: 0xeaf0ff, borde: 0xff8f6b, paso: 66,
  },
  {
    nombre: "Fórmulas", muestra: "b · h ÷ 2",
    regla: "Reemplazá cada letra por su valor y hacé la cuenta. Hay áreas, perímetros, Pitágoras, distancia y fuerza.",
    ejemplo: "El área de un triángulo es b · h ÷ 2. Con b = 8 y h = 5 da 20.",
    cielo: 0xd9ecdf, suelo: 0x23493f, pista: 0xf7f7ec, borde: 0xe95648, paso: 74,
  },
];

const azar = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const uno = (l) => l[azar(0, l.length - 1)];
const num = (v) => String(v).replace(".", ",");
const SUP = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
const entero = (v) => Math.max(1, Math.floor(v + 1e-9));

// Puertas que suman o restan un valor v que hay que calcular antes.
// expr: cómo se ve; paso: la cuenta que lleva a v; dato: el renglón chico.
function suma(sg, expr, v, paso, dato, fig) {
  const y = sg > 0 ? "+" : "−";
  return {
    a: "n " + y + " " + expr, b: dato || "", fig,
    f: (n) => n + sg * v,
    s: (n) => (paso ? paso + "; " : "") + n + " " + y + " " + v + " = " + entero(n + sg * v),
  };
}
const directa = (a, f, cuenta, b) => ({ a, b: b || "", f, s: (n) => cuenta(n) + " = " + entero(f(n)) });

// Plantillas por mundo. d es cuánto hay que sumar, más o menos, y sg el signo.
const PLANTILLAS = [
  // 1. Sumar y multiplicar
  [
    (d, sg) => { const v = azar(Math.ceil(d * .5), Math.ceil(d * 1.5)); return { a: (sg > 0 ? "+ " : "− ") + v, b: "", f: (n) => n + sg * v, s: (n) => n + (sg > 0 ? " + " : " − ") + v + " = " + entero(n + sg * v) }; },
    (d, sg) => { const k = sg > 0 ? azar(2, 4) : 2; return directa((sg > 0 ? "× " : "÷ ") + k, (n) => sg > 0 ? n * k : n / k, (n) => n + (sg > 0 ? " × " : " ÷ ") + k); },
  ],
  // 2. Cuentas combinadas
  [
    (d, sg) => { const a = azar(2, 12), b = azar(2, 12); return suma(sg, a + " × " + b, a * b, a + " × " + b + " = " + a * b); },
    () => { const a = azar(1, 20), k = azar(2, 3); return directa("(n + " + a + ") × " + k, (n) => (n + a) * k, (n) => "(" + n + " + " + a + ") × " + k); },
    () => { const a = azar(1, 15), k = azar(2, 3); return directa("(n − " + a + ") × " + k, (n) => (n - a) * k, (n) => "(" + n + " − " + a + ") × " + k); },
    () => { const a = azar(2, 40), k = azar(2, 4); return directa("n × " + k + " − " + a, (n) => n * k - a, (n) => n + " × " + k + " − " + a); },
    (d) => { const a = azar(2, 20) * uno([1, 2, 5]); return directa("n ÷ 2 + " + a, (n) => n / 2 + a, (n) => n + " ÷ 2 + " + a); },
  ],
  // 3. Fracciones y porcentajes
  [
    (d, sg) => { const p = uno(sg > 0 ? [10, 20, 25, 50, 75] : [10, 20, 25, 50]); return directa((sg > 0 ? "n + " : "n − ") + p + " % de n", (n) => n * (1 + sg * p / 100), (n) => n + (sg > 0 ? " + " : " − ") + num(+(n * p / 100).toFixed(2))); },
    (d, sg) => { const [t, a, b] = uno([["½", 1, 2], ["¼", 1, 4], ["¾", 3, 4], ["⅓", 1, 3], ["⅔", 2, 3], ["⅕", 1, 5], ["⅖", 2, 5]]), m = b * azar(2, 40), v = m / b * a; return suma(sg, t + " de " + m, v, t + " de " + m + " = " + v); },
    (d, sg) => { const p = uno([5, 10, 20, 25, 50, 75]), m = uno([20, 40, 60, 80, 100, 120, 160, 200, 300, 400]), v = m * p / 100; return suma(sg, p + " % de " + m, v, p + " % de " + m + " = " + v); },
    () => { const k = uno([1.25, 1.5, 2.5]); return directa("n × " + num(k), (n) => n * k, (n) => n + " × " + num(k)); },
    () => { const [t, a, b] = uno([["½", 1, 2], ["¾", 3, 4], ["⅔", 2, 3]]), c = azar(2, 30) * uno([1, 2, 5]); return directa(t + " de n + " + c, (n) => n * a / b + c, (n) => num(+(n * a / b).toFixed(2)) + " + " + c); },
  ],
  // 4. Potencias y raíces
  [
    (d, sg) => { const a = azar(2, 15); return suma(sg, a + "²", a * a, a + "² = " + a * a); },
    (d, sg) => { const [a, e] = uno([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [4, 3], [5, 3]]), v = a ** e; return suma(sg, a + SUP[e], v, a + SUP[e] + " = " + v); },
    (d, sg) => { const a = azar(3, 13), b = azar(2, a - 1), v = a * a - b * b; return sg > 0 ? directa("n + " + a + "² − " + b + "²", (n) => n + v, (n) => n + " + " + a * a + " − " + b * b) : suma(-1, a + "²", a * a, a + "² = " + a * a); },
    (d, sg) => { const r = azar(4, 15); return suma(sg, "√" + r * r, r, "√" + r * r + " = " + r); },
    (d, sg) => { const r = azar(3, 12), k = azar(2, 12); return suma(sg, k + " × √" + r * r, k * r, k + " × " + r + " = " + k * r); },
    () => { const r = azar(2, 3), a = azar(1, 9); return directa("n × √" + r * r + " − " + a + "²", (n) => n * r - a * a, (n) => n + " × " + r + " − " + a * a); },
  ],
  // 5. Ecuaciones
  [
    (d, sg) => { const x = azar(3, 60), k = azar(2, 6); return suma(sg, "x", x, "x = " + k * x + " ÷ " + k + " = " + x, k + "x = " + k * x); },
    (d, sg) => { const x = azar(3, 90), k = azar(4, 40); return suma(sg, "x", x, "x = " + (x + k) + " − " + k + " = " + x, "x + " + k + " = " + (x + k)); },
    (d, sg) => { const x = azar(3, 60), k = azar(2, 5), c = azar(1, 20); return suma(sg, "x", x, k + "x = " + k * x + ", x = " + x, k + "x + " + c + " = " + (k * x + c)); },
    (d, sg) => { const k = azar(2, 5), q = azar(2, 30), x = k * q; return suma(sg, "x", x, "x = " + q + " × " + k + " = " + x, "x ÷ " + k + " = " + q); },
    () => { const x = azar(2, 3), k = azar(3, 9), c = azar(1, 9); return directa("n · x", (n) => n * x, (n) => "x = " + x + "; " + n + " × " + x, k + "x − " + c + " = " + (k * x - c)); },
    (d, sg) => { const x = azar(3, 15); return suma(sg, "x²", x * x, "x = " + x + ", x² = " + x * x, "x + " + x + " = " + 2 * x); },
    (d, sg) => { const x = azar(4, 15), k = azar(2, 9); return suma(sg, k + "x", k * x, "x = " + x + ", " + k + " × " + x + " = " + k * x, "x² = " + x * x + " (x > 0)"); },
  ],
  // 6. Fórmulas
  [
    (d, sg) => { const b = azar(3, 20), h = azar(2, 15); return suma(sg, "b · h", b * h, b + " × " + h + " = " + b * h, "b = " + b + ", h = " + h, "rect"); },
    (d, sg) => { const b = 2 * azar(2, 12), h = azar(3, 20), v = b * h / 2; return suma(sg, "b · h ÷ 2", v, b + " × " + h + " ÷ 2 = " + v, "b = " + b + ", h = " + h, "tri"); },
    (d, sg) => { const b = azar(4, 40), h = azar(3, 30), v = 2 * (b + h); return suma(sg, "2 · (b + h)", v, "2 × " + (b + h) + " = " + v, "b = " + b + ", h = " + h, "rect"); },
    (d, sg) => { const [a, b, c] = uno([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [30, 40, 50]]); return suma(sg, "√(a² + b²)", c, "√(" + a * a + " + " + b * b + ") = " + c, "a = " + a + ", b = " + b, "pita"); },
    (d, sg) => { const l = azar(2, 6); return suma(sg, "l³", l ** 3, l + "³ = " + l ** 3, "l = " + l, "cubo"); },
    (d, sg) => { const r = azar(2, 9), v = 3 * r * r; return suma(sg, "π · r²", v, "3 × " + r * r + " = " + v, "r = " + r + ", π ≈ 3", "circ"); },
    (d, sg) => { const h = 2 * azar(1, 6), m = azar(2, 9), M = m + azar(2, 9), v = (M + m) * h / 2; return suma(sg, "(B + b) · h ÷ 2", v, (M + m) + " × " + h + " ÷ 2 = " + v, "B = " + M + ", b = " + m + ", h = " + h, "trap"); },
    (d, sg) => { const v = azar(4, 60), t = azar(2, 5); return suma(sg, "v · t", v * t, v + " × " + t + " = " + v * t, "v = " + v + " km/h, t = " + t + " h"); },
    (d, sg) => { const t = azar(2, 6), v = azar(4, 50); return suma(sg, "d ÷ t", v, v * t + " ÷ " + t + " = " + v, "d = " + v * t + " m, t = " + t + " s"); },
    (d, sg) => { const m = azar(3, 30), a = azar(2, 9); return suma(sg, "m · a", m * a, m + " × " + a + " = " + m * a, "m = " + m + " kg, a = " + a + " m/s²"); },
    (d, sg) => { const k = azar(4, 18), v = k * (k + 1) / 2; return suma(sg, "k · (k + 1) ÷ 2", v, k + " × " + (k + 1) + " ÷ 2 = " + v, "k = " + k); },
  ],
];

// Busca una puerta cuyo resultado, con n = p, caiga entre min y max.
function buscar(mundo, p, sg, min, max, distinta, soloPropias) {
  let cerca = null, falta = Infinity;
  for (let i = 0; i < 900; i++) {
    const m = mundo === 0 || soloPropias || Math.random() < .75 ? mundo : azar(0, mundo - 1);
    const k = azar(0, PLANTILLAS[m].length - 1);
    if (distinta === m + "-" + k) continue;
    const g = PLANTILLAS[m][k](Math.max(2, Math.abs((min + max) / 2 - p)), sg);
    const r = Math.floor(g.f(p) + 1e-9);
    if (r < 2) continue;
    g.tipo = m + "-" + k;
    if (r >= min && r <= max) return g;
    const e = r < min ? min - r : r - max;
    if (e < falta) { falta = e; cerca = g; }
  }
  return cerca;
}

// Un par de puertas: una conviene más que la otra, pero no por mucho.
function par(mundo, nivel, p) {
  if (mundo === 0) {
    // Suma contra multiplicación (o resta contra división): gana una u otra según cuántos sean.
    const baja = nivel > 0 && p > 50 && Math.random() < .2, k = !baja && p < 30 && Math.random() < .35 ? 3 : 2;
    const base = baja ? p / 2 : (k - 1) * p, f = Math.random() < .5 ? .5 + Math.random() * .35 : 1.18 + Math.random() * .3;
    const v = Math.max(1, Math.round(base * f) + (Math.round(base * f) === Math.round(base) ? 1 : 0)), y = baja ? "−" : "+", o = baja ? "÷" : "×";
    const l = [directa(y + " " + v, (n) => baja ? n - v : n + v, (n) => n + " " + y + " " + v), directa(o + " " + k, (n) => baja ? n / k : n * k, (n) => n + " " + o + " " + k)];
    return Math.random() < .5 ? l : l.reverse();
  }
  const resta = nivel > 0 && p > 50 && Math.random() < .16;
  const g = resta ? .8 : p > 330 ? 1.3 : p > 150 ? 1.6 : 2.05;
  const sg = resta ? -1 : 1, T = p * g;
  const mejor = buscar(mundo, p, sg, T * .82, T * 1.22, null, true);
  const r = entero(mejor.f(p));
  const techo = Math.min(r - 2, r * (nivel === 0 ? .82 : .92));
  let otra = buscar(mundo, p, sg, r * .55, techo, mejor.tipo, false);
  if (!otra || entero(otra.f(p)) >= r) otra = buscar(0, p, sg, 2, r - 1, null, true);
  return Math.random() < .5 ? [mejor, otra] : [otra, mejor];
}

// Un nivel: lista de tramos con su distancia, armada sobre el recorrido ideal.
function armarNivel(mundo, nivel) {
  const M = MUNDOS[mundo], inicio = [8, 10, 12, 15][nivel], puertas = [5, 6, 6, 7][nivel];
  const tramos = [], jefe = nivel === 3;
  let p = inicio, z = M.paso + 6;
  for (let i = 0; i < puertas; i++) {
    const op = par(mundo, nivel, p);
    tramos.push({ tipo: "puerta", z, op });
    p = Math.max(entero(op[0].f(p)), entero(op[1].f(p)));
    const medio = z + M.paso * .5;
    if (i % 2 === 1 && i < puertas - (jefe ? 1 : 0)) {
      const n = Math.max(2, Math.round(p * (.24 + .04 * nivel)));
      tramos.push({ tipo: "rivales", z: medio, n });
      p -= n;
    } else if (i < puertas - 1) {
      tramos.push({ tipo: "trampa", z: medio, clase: uno(nivel === 0 ? ["sierra", "puas"] : ["sierra", "puas", "pozo", "aspa"]), lado: uno([-1, 1]) });
      p = Math.max(3, Math.round(p * .88));
    }
    z += M.paso;
  }
  z += 4;
  tramos.push({ tipo: "meta", z, jefe: jefe ? Math.round(p * .5) : 0 });
  return { mundo, nivel, inicio, tramos, largo: z, ideal: p, puertas };
}
if (typeof module !== "undefined") module.exports = { MUNDOS, PLANTILLAS, armarNivel, entero, par };
