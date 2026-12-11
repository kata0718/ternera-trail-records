// Plantilla del service worker. El build la convierte en /sw.js con la versión y la lista
// de archivos de la app, así cada publicación nueva se descarga completa y queda disponible sin red.
const VERSION = "__VERSION__";
const PRECACHE = __PRECACHE__;
const STATIC = `ternereras-static-${VERSION}`;
const PAGES = `ternereras-paginas-${VERSION}`;
const FUENTES = "ternereras-fuentes";
const PAGINAS_BASE = ["/", "/auth"];
const TIEMPO_RED_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const estaticos = await caches.open(STATIC);
      await Promise.allSettled(PRECACHE.map((u) => estaticos.add(u)));
      const paginas = await caches.open(PAGES);
      await Promise.allSettled(
        PAGINAS_BASE.map(async (u) => {
          const res = await fetch(u, { cache: "reload" });
          if (res.ok && !res.redirected) await paginas.put(u, res);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![STATIC, PAGES, FUENTES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    const p = url.pathname;
    if (p === "/version.json" || p === "/sw.js" || p.startsWith("/_") || p.startsWith("/api")) return;
    event.respondWith(req.mode === "navigate" ? paginaConRespaldo(req) : cachePrimero(req));
    return;
  }
  // Los datos de Supabase NO se interceptan: siempre van directo a la red.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(fuente(req));
  }
});

// Páginas: red primero (máx. 4 s); con señal mala o sin red, la última copia guardada.
async function paginaConRespaldo(req) {
  const paginas = await caches.open(PAGES);
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, rechazar) => setTimeout(() => rechazar(new Error("tiempo")), TIEMPO_RED_MS)),
    ]);
    if (res.ok && !res.redirected) paginas.put(req, res.clone());
    return res;
  } catch {
    return (await paginas.match(req)) || (await paginas.match("/")) || (await caches.match("/offline.html"));
  }
}

// Archivos de la app: desde el caché; si falta, red y se guarda.
async function cachePrimero(req) {
  const guardado = await caches.match(req);
  if (guardado) return guardado;
  const res = await fetch(req);
  if (res.ok) caches.open(STATIC).then((c) => c.put(req, res.clone()));
  return res;
}

// Fuentes de Google: usa la copia guardada y la renueva en segundo plano.
async function fuente(req) {
  const cache = await caches.open(FUENTES);
  const guardada = await cache.match(req);
  const red = fetch(req)
    .then((res) => {
      if (res.ok || res.type === "opaque") cache.put(req, res.clone());
      return res;
    })
    .catch(() => guardada);
  return guardada || red;
}
