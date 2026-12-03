// Päckli Service Worker – automatisch erzeugt, Version 767364edac51
const CACHE = "paeckli-767364edac51";
const ASSETS = ["./","./assets/index-BRRr6TVO.js","./assets/AccessPage-BFDU7zxi.js","./assets/AccountsPage-BAsZI_2N.js","./assets/Dashboard-DR3WLV3H.js","./assets/GuestPage-ClzEmtHU.js","./assets/HistoryPage-p_ynjFac.js","./assets/InvitePage-DMw_pulh.js","./assets/ListForm-3HXiYJKY.js","./assets/ListPage-DJ7CCQkr.js","./assets/PullIndicator-BBPMUszh.js","./assets/RequestsPage-oyb6Ds8T.js","./assets/Settings-em_ZEcUd.js","./assets/SharePage-YN1vCEPv.js","./assets/Sheet-GiAs6PPj.js","./assets/Skeleton-BbzNxYN3.js","./assets/StatsPage-DhNRL7SI.js","./assets/TeamPage-4GvHiInP.js","./assets/WishRow-OnaU339v.js","./assets/cache-71IGlZhm.js","./assets/followed-DsTb-fur.js","./assets/format-9U--9_ni.js","./assets/gift-Bb_0Usjl.js","./assets/history--HiEIfSs.js","./assets/qrcode-BWtxdre_.js","./assets/rolldown-runtime-Bh1tDfsg.js","./assets/wishes-DDVOi4zK.js","./assets/atkinson-hyperlegible-latin-400-normal-BKTgBNmI.woff2","./assets/atkinson-hyperlegible-latin-700-normal-BriLmxM2.woff2","./assets/bricolage-grotesque-latin-opsz-normal-D7jwwtKK.woff2","./assets/index-DPSpG4CC.css","./manifest.webmanifest","./favicon.svg","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
const START = new URL("./", self.registration.scope).href;
// Kopfzeilen wie „Vary: Origin“ beim Nachschlagen ignorieren: Die Dateien ändern ihren Namen bei jeder
// Version, eine Verwechslung ist ausgeschlossen, und Server-Einstellungen können sonst den Offline-Start verhindern.
const MATCH = { ignoreVary: true };

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    // Die vorige Version noch behalten: bereits offene Seiten laden evtl. noch ihre Programmteile nach
    const old = (await caches.keys()).filter((k) => k.startsWith("paeckli-") && k !== CACHE).sort();
    for (const k of old.slice(0, -1)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase & Co.: nicht anfassen
  if (req.mode === "navigate") return e.respondWith(startPage(req));
  e.respondWith(fromCache(req));
});

async function startPage(req) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(req, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) (await caches.open(CACHE)).put(START, res.clone());
    return res;
  } catch {
    return (await caches.match(START, MATCH)) || (await caches.match(req, MATCH)) || Response.error();
  }
}

async function fromCache(req) {
  const hit = await caches.match(req, MATCH);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type === "basic") (await caches.open(CACHE)).put(req, res.clone());
  return res;
}
