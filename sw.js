
const CACHE_NAME = "myfichebilan-site-v5";
const ROOT = new URL("/", self.location.origin);

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith("myfichebilan-site-") &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }

        return response;
      } catch {
        const cached = await caches.match(request);

        if (cached) return cached;

        const fallbackPath = url.pathname.includes("/fiche-bilan/")
          ? "/fiche-bilan/index.html"
          : "/index.html";

        const fallback = await caches.match(
          new URL(fallbackPath, ROOT)
        );

        if (fallback) return fallback;

        return new Response("Page indisponible hors connexion.", {
          status: 503
        });
      }
    })());

    return;
  }

  event.respondWith((async () => {
    try {
      const response = await fetch(request);

      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }

      return response;
    } catch {
      const cached = await caches.match(request);

      if (cached) return cached;

      throw new Error("Ressource indisponible hors connexion");
    }
  })());
});
