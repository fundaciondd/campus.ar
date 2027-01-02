/* Misión Colmena · app unificada · service worker · Versión 0.92
   Guarda la portada y los cinco juegos en el dispositivo la primera vez que se abre la app con conexión.
   En cada entrega nueva, build.py actualiza VERSION: así los teléfonos reemplazan la copia vieja. */

const VERSION = "0.93";
const PREFIJO = "mc-guardianes-del-microclima-";   /* propio de cada juego: en GitHub Pages comparten dominio */
const CACHE = PREFIJO + VERSION;

const PRECACHE = [
  "./",
  "./manifest.json",
  "../envios.js",
  "./og.jpg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

const ESPERA_RED_MS = 4000;   /* con señal débil, no esperar más que esto antes de usar la copia guardada */

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function conTiempoLimite(promesa, ms) {
  return new Promise((resolver, rechazar) => {
    const t = setTimeout(() => rechazar(new Error("sin respuesta de la red")), ms);
    promesa.then((r) => { clearTimeout(t); resolver(r); }, (err) => { clearTimeout(t); rechazar(err); });
  });
}

/* "juegos/3", "juegos/3/" y "juegos/3/index.html" son la misma página: se guarda como "juegos/3/" */
function clavePagina(url) {
  const u = new URL(url);
  let p = u.pathname;
  if (p.endsWith("/index.html")) p = p.slice(0, -10);
  if (!p.endsWith("/")) p += "/";
  return u.origin + p;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;

  /* Abrir una página: primero la red (trae la versión nueva si la hay); si no responde a tiempo, la copia guardada. */
  if (req.mode === "navigate") {
    const clave = clavePagina(req.url);
    e.respondWith(
      conTiempoLimite(fetch(req), ESPERA_RED_MS)
        .then((resp) => {
          if (resp && resp.ok && !resp.redirected) { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(clave, copia)); }
          return resp;
        })
        .catch(() => caches.open(CACHE).then((c) => c.match(clave)).then((hit) => hit || caches.match(self.registration.scope)))
    );
    return;
  }

  /* La dirección de la planilla: siempre la versión de la red; la copia guardada, solo sin conexión. */
  if (new URL(req.url).pathname.endsWith("/envios.js")) {
    e.respondWith(
      fetch(req).then((resp) => {
        if (resp && resp.ok) { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
        return resp;
      }).catch(() => caches.match(req))
    );
    return;
  }

  /* Todo lo demás (imágenes, manifest, sw): primero la copia guardada; si no está, la red, y se guarda. */
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((resp) => {
        if (resp && resp.ok) { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
        return resp;
      });
    })
  );
});
