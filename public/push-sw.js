// Push-notification handlers, loaded into the Workbox service worker (see vite.config.js importScripts).
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "DM Astrology", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "DM Astrology";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "/pwa-192x192.png",
      badge: "/favicon-48x48.png",
      image: data.image,
      data: { url: data.url || "/" },
      tag: data.url || "dm-astrology",
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (w.url === url && "focus" in w) return w.focus();
      }
      return self.clients.openWindow(url);
    })()
  );
});
