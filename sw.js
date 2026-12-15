// Service worker: guarda o aplicativo para uso offline depois do primeiro acesso.
const CACHE = "dc-isps-v1";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./README.md"];

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) => Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;
  evento.respondWith(
    caches.match(evento.request).then((emCache) => {
      if (emCache) return emCache;
      return fetch(evento.request)
        .then((resp) => {
          if (resp.ok && resp.type === "basic") {
            const copia = resp.clone();
            caches.open(CACHE).then((c) => c.put(evento.request, copia));
          }
          return resp;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
