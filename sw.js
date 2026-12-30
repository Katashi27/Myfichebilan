const CACHE_NAME = "myfichebilan-site-v6";
const ROOT = new URL("/", self.location.origin);

// Installation
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

// Activation et nettoyage de l'ancien cache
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

// Réception des notifications RETEX
self.addEventListener("push", event => {
  event.waitUntil((async () => {
    let payload = {};

    try {
      payload = event.data ? event.data.json() : {};
    } catch {
      payload = {
        body: event.data ? event.data.text() : ""
      };
    }

    await self.registration.showNotification(
      payload.title || "Nouveau RETEX",
      {
        body: payload.body || "Un nouveau retour d'expérience a été envoyé sur My Fiche Bilan.",
        tag: payload.tag || "mfb-retex",
        renotify: true,
        data: {
          url: payload.url || "/developer/?tab=retex"
        }
      }
    );
  })());
});

// Clic sur la notification : ouverture de MFB DEV
self.addEventListener("notificationclick", event => {
  event.notification.close();

  event.waitUntil((async () => {
    const requestedUrl = new URL(
      event.notification.data?.url || "/developer/?tab=retex",
      self.location.origin
    );

    const targetUrl = requestedUrl.origin === self.location.origin
      ? requestedUrl.href
      : new URL("/developer/?tab=retex", self.location.origin).href;

    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if (client.url.startsWith(self.location.origin)) {
        if (typeof client.navigate === "function") {
          await client.navigate(targetUrl);
        }

        await client.focus();
        return;
      }
    }

    await self.clients.openWindow(targetUrl);
  })());
});

// Fonctionnement hors connexion conservé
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