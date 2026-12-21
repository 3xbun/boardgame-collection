const CACHE = "boardgame-shell-v2";

const cachePut = async (key, response) => {
  try {
    const cache = await caches.open(CACHE);
    await cache.put(key, response);
  } catch {
    /* ignore cache write errors */
  }
};

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Live data proxies always go to the network (offline falls back to localStorage in the app).
  if (url.pathname.startsWith("/noco-api") || url.pathname.startsWith("/bgg-api")) return;

  // App shell: network first, cache fallback (SPA routes all resolve to /index.html).
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) cachePut("/index.html", response.clone());
          return response;
        })
        .catch(async () => {
          const cached = (await caches.match("/index.html")) || (await caches.match("/"));
          return cached || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
        }),
    );
    return;
  }

  // Same-origin static assets: cache first, revalidate in background.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) cachePut(request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }

  // Cross-origin images (BGG covers, flags): cache first so the collection works offline.
  if (request.destination === "image") {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && (response.ok || response.type === "opaque")) cachePut(request, response.clone());
            return response;
          })
          .catch(() => cached);
      }),
    );
  }
});
