// Keeps a copy of the game on the phone so it opens with no internet.
const CACHE = "spy-v1";

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.add(new Request("./index.html", { cache: "reload" }));
    await c.add("./icon.png").catch(() => {});
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "./index.html" : e.request;

  // Fetch a newer copy in the background for next time; ignore failures when offline.
  const update = fetch(key, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(update.catch(() => {}));
  e.respondWith(caches.match(key, { ignoreSearch: true }).then((hit) => hit || update));
});
