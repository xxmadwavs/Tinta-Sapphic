/* Tinta Sapphic · Inicio común · service worker
   Está por encima de las carpetas «libros» y «mangas», que tienen el suyo, así que solo atiende lo del Inicio:
   · index.html, estilos.css, comun.css, comun.js y los dos catálogos: siempre lo nuevo; la copia guardada es solo para cuando no hay conexión.
   · iconos, letra y la librería de Supabase: copia guardada, que se renueva por detrás.
   Todo lo demás (Supabase, portadas, admins y las páginas de las otras dos webs) va directo a la red.
   Sube VERSION solo si cambias este archivo. */
'use strict';
const VERSION = '4';
const RAIZ = new URL('./', self.location).href, RUTA = new URL(RAIZ).pathname;
const PREFIJO = 'tsi:' + RUTA + ':', CACHE = PREFIJO + VERSION;
const CATALOGOS = [RUTA + 'libros/books_data.json', RUTA + 'mangas/manga_data.json'];
const FIJOS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(['./', 'estilos.css', 'comun.css', 'comun.js', 'manifest.webmanifest', 'icons/icon-192.png'].map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIJO) && k !== CACHE) await caches.delete(k); // solo las suyas
  await self.clients.claim();
})()));

const esInicio = u => { try { const p = new URL(u).pathname; return p === RUTA || p === RUTA + 'index.html'; } catch (e) { return false; } };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('authorization') || r.headers.has('range')) return;
  if (r.mode === 'navigate') { if (u.origin === location.origin && esInicio(r.url)) e.respondWith(red(e, r, RAIZ)); return; }
  if (!esInicio(r.referrer) && u.origin === location.origin && !u.pathname.startsWith(RUTA + 'icons/')) return;
  if (u.origin === location.origin) {
    if (CATALOGOS.includes(u.pathname) || [RUTA + 'estilos.css', RUTA + 'comun.css', RUTA + 'comun.js'].includes(u.pathname)) e.respondWith(red(e, r, u.origin + u.pathname));
    else if (u.pathname === RUTA + 'manifest.webmanifest' || u.pathname.startsWith(RUTA + 'icons/')) e.respondWith(copia(e, r));
  } else if (FIJOS.includes(u.hostname)) e.respondWith(copia(e, r));
});
async function red(e, r, clave) {
  const c = await caches.open(CACHE);
  try {
    const x = await fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache' });
    if (x.ok) e.waitUntil(c.put(clave, x.clone()).catch(() => {}));
    return x;
  } catch (err) {
    return (await c.match(clave)) || (r.mode === 'navigate' ? new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px;background:#FBF3F0;color:#33232B;font:16px/1.6 system-ui"><main><h1>Tinta Sapphic</h1><p>No hay conexión. Conéctate una vez y después podrás abrirla sin internet.</p></main>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }) : Response.error());
  }
}
async function copia(e, r) {
  const c = await caches.open(CACHE), v = await c.match(r);
  const n = fetch(r).then(x => { if (x.ok || x.type === 'opaque') c.put(r, x.clone()).catch(() => {}); return x; }).catch(() => null);
  if (v) { e.waitUntil(n); return v; }
  return (await n) || Response.error();
}
