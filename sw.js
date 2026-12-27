// Receives items shared to Dandy Minute from other apps. Nothing else is cached.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "POST" || !url.pathname.endsWith("/share")) return;
  event.respondWith((async () => {
    const form = await event.request.formData();
    const cache = await caches.open("dandy-shared");
    const file = form.get("media");
    if (file && file.size) {
      await cache.put("shared-file", new Response(file, {headers: {
        "Content-Type": file.type, "X-Name": encodeURIComponent(file.name)
      }}));
    }
    await cache.put("shared-text", new Response([form.get("url"), form.get("text")].filter(Boolean).join(" ")));
    return Response.redirect("./?shared=1", 303);
  })());
});
